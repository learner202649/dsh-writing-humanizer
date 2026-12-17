/**
 * Local, deterministic writing audit for DSH Writing Humanizer.
 *
 * The audit reports candidate editing cues. It does not predict who wrote a
 * text, does not call a model or network, and does not assign an AI-probability
 * score. The rendering layer lives here too so library users and the DSH tool
 * share exactly the same behavior.
 */

import { AGGREGATE_RULES, EN_RULES, ZH_RULES } from './rules.js';

export const MAX_TEXT_LENGTH = 100000;
export const DEFAULT_MAX_FINDINGS = 25;

const SEVERITY_RANK = { high: 0, medium: 1, low: 2 };
const MAX_FINDINGS_PER_RULE = 250;

function countCjk(text) {
  return (text.match(/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/g) || []).length;
}

function countLatinWords(text) {
  return (text.match(/[A-Za-z]+(?:['’\-][A-Za-z]+)*/g) || []).length;
}

/**
 * Return both the report language and the rule sets that should run.
 * Explicit language options only run that language's rules. In auto mode, a
 * genuinely bilingual passage can run both sets while the report stays in the
 * dominant language.
 */
export function analyzeLanguages(text, requested = 'auto') {
  if (!['auto', 'zh', 'en'].includes(requested)) {
    throw new TypeError('language must be "auto", "zh", or "en"');
  }
  const cjk = countCjk(text);
  const latinWords = countLatinWords(text);
  let primary;
  if (requested !== 'auto') {
    primary = requested;
  } else if (cjk > 0 && cjk >= latinWords) {
    primary = 'zh';
  } else {
    primary = 'en';
  }

  let languages;
  if (requested !== 'auto') {
    languages = [requested];
  } else {
    languages = [];
    if (cjk >= 4) languages.push('zh');
    if (latinWords >= 4) languages.push('en');
    if (languages.length === 0) languages.push(primary);
  }
  return { primary, languages };
}

/**
 * Hide code, inline code, and bare URLs while preserving string length and
 * newlines, so indices still map to the original draft. Deliberate code
 * samples should not produce vocabulary findings.
 */
export function maskProtected(text) {
  const lines = text.split('\n');
  let fence = null;
  const maskedLines = lines.map((line) => {
    const marker = line.trimStart().match(/^(`{3,}|~{3,})/);
    if (fence !== null) {
      const closes = marker !== null && marker[1][0] === fence[0] && marker[1].length >= fence.length;
      if (closes) fence = null;
      return ' '.repeat(line.length);
    }
    if (marker !== null) {
      fence = marker[1];
      return ' '.repeat(line.length);
    }
    return line;
  });
  let masked = maskedLines.join('\n');
  masked = masked.replace(/`[^`\n]*`/g, (match) => ' '.repeat(match.length));
  masked = masked.replace(/https?:\/\/[^\s<>()]+/g, (match) => ' '.repeat(match.length));
  return masked;
}

function lineStartsOf(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\n') starts.push(i + 1);
  }
  return starts;
}

function positionAt(starts, index) {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (starts[mid] <= index) low = mid;
    else high = mid - 1;
  }
  return { line: low + 1, column: index - starts[low] + 1 };
}

function excerptOf(text, start, end) {
  const compacted = text.slice(start, end).replace(/\s+/g, ' ').trim();
  const points = Array.from(compacted);
  if (points.length <= 96) return compacted;
  return `${points.slice(0, 93).join('')}…`;
}

function collectMatches(text, masked, rules, reportLanguage, starts) {
  const findings = [];
  for (const rule of rules) {
    const flags = rule.regex.flags.includes('g') ? rule.regex.flags : `${rule.regex.flags}g`;
    const regex = new RegExp(rule.regex.source, flags);
    let match;
    let hits = 0;
    while ((match = regex.exec(masked)) !== null) {
      if (match[0].length === 0) {
        regex.lastIndex += 1;
        continue;
      }
      if (hits >= MAX_FINDINGS_PER_RULE) break;
      hits += 1;
      const start = match.index;
      const end = start + match[0].length;
      const position = positionAt(starts, start);
      findings.push({
        ruleId: rule.id,
        category: rule.category,
        severity: rule.severity,
        line: position.line,
        column: position.column,
        start,
        end,
        excerpt: excerptOf(text, start, end),
        message: rule.message[reportLanguage],
      });
    }
  }
  return findings;
}

function collectAggregate(text, masked, languages, reportLanguage, starts) {
  const findings = [];
  for (const rule of AGGREGATE_RULES) {
    if (!languages.includes(rule.language)) continue;
    const hit = rule.detect(masked);
    if (hit === null) continue;
    const position = positionAt(starts, hit.index);
    findings.push({
      ruleId: rule.id,
      category: rule.category,
      severity: rule.severity,
      line: position.line,
      column: position.column,
      start: hit.index,
      end: hit.index + hit.length,
      excerpt: excerptOf(text, hit.index, hit.index + hit.length),
      message: rule.messages[reportLanguage](hit.count),
    });
  }
  return findings;
}

function sentenceParts(text, language) {
  const body = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ');
  let parts;
  if (language === 'zh') {
    parts = body.split(/[。！？!?]+|\n+/);
  } else {
    parts = body.replace(/([.!?])\s+/g, '$1\n').split(/\n+/);
  }
  return parts.map((part) => part.trim()).filter((part) => /[A-Za-z0-9\u3400-\u9FFF]/.test(part));
}

function average(values) {
  return values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;
}

function round(value, digits) {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function computeMetrics(text, language) {
  const sentences = sentenceParts(text, language);
  const lengths = [];
  for (const sentence of sentences) {
    const length = language === 'zh'
      ? Array.from(sentence.replace(/\s+/g, '')).length
      : (sentence.match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g) || []).length;
    if (length > 0) lengths.push(length);
  }
  const mean = average(lengths);
  const variance = average(lengths.map((length) => (length - mean) ** 2));
  const standardDeviation = Math.sqrt(variance);
  return {
    characters: Array.from(text).length,
    lines: text.split('\n').length,
    paragraphs: text.split(/\n\s*\n/).filter((part) => part.trim().length > 0).length,
    sentences: lengths.length,
    avgSentenceLength: round(mean, 1),
    sentenceLengthUnit: language === 'zh' ? 'characters' : 'words',
    sentenceLengthCv: round(mean > 0 ? standardDeviation / mean : 0, 2),
  };
}

/**
 * Audit a passage and return a structured, serializable report.
 *
 * @param {string} text - the prose to inspect
 * @param {{language?: 'auto' | 'zh' | 'en'}} [options]
 * @returns {object} report with metrics, sorted findings, and counts
 */
export function auditText(text, options = {}) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  const normalized = text.replace(/\r\n?/g, '\n');
  if (normalized.trim().length === 0) throw new RangeError('text is empty');
  if (normalized.length > MAX_TEXT_LENGTH) {
    throw new RangeError(`text is too long; the limit is ${MAX_TEXT_LENGTH.toLocaleString('en-US')} characters per call`);
  }
  const requested = options.language ?? 'auto';
  const { primary, languages } = analyzeLanguages(normalized, requested);
  const masked = maskProtected(normalized);
  const starts = lineStartsOf(normalized);
  const rules = [];
  if (languages.includes('zh')) rules.push(...ZH_RULES);
  if (languages.includes('en')) rules.push(...EN_RULES);

  const findings = [
    ...collectMatches(normalized, masked, rules, primary, starts),
    ...collectAggregate(normalized, masked, languages, primary, starts),
  ];

  const seen = new Set();
  const unique = findings.filter((finding) => {
    const key = `${finding.ruleId}:${finding.start}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  unique.sort((a, b) => (
    SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]
    || a.start - b.start
    || a.ruleId.localeCompare(b.ruleId)
  ));

  const bySeverity = { high: 0, medium: 0, low: 0 };
  const byCategory = {};
  for (const finding of unique) {
    bySeverity[finding.severity] += 1;
    byCategory[finding.category] = (byCategory[finding.category] ?? 0) + 1;
  }

  return {
    language: primary,
    analyzedLanguages: languages,
    metrics: computeMetrics(normalized, primary),
    totalFindings: unique.length,
    counts: { bySeverity, byCategory },
    findings: unique,
  };
}

const COPY = {
  zh: {
    title: '写作审计（仅供参考）',
    language: '语言',
    characters: '字符',
    sentences: '句子',
    paragraphs: '段落',
    avg: '平均句长',
    cv: '句长变异系数',
    charUnit: '字',
    wordUnit: '词',
    candidates: '候选问题',
    byCategory: '分类',
    noFindings: '没有命中本工具的提示词表或启发式规则。这不等于“不是 AI 写的”，也不代表文风一定好。',
    more: (shown, total) => `仅显示前 ${shown} 条，共 ${total} 条候选；先处理 high / medium，改写后再运行一次。`,
    note: '说明：这是本地、确定性的文风筛查，不是 AI 检测器，也不对作者身份下结论。词表会有误伤；请结合语境、文体和作者意图取舍，不要为了“像人”而编造事实。',
  },
  en: {
    title: 'Writing audit (advisory)',
    language: 'Language',
    characters: 'characters',
    sentences: 'sentences',
    paragraphs: 'paragraphs',
    avg: 'Average sentence length',
    cv: 'Sentence-length variation (CV)',
    charUnit: 'characters',
    wordUnit: 'words',
    candidates: 'Candidate findings',
    byCategory: 'By category',
    noFindings: 'No rule in this local cue list fired. That does not mean the text is not AI-written, nor that the writing is good.',
    more: (shown, total) => `Showing ${shown} of ${total} candidate findings. Address high / medium first, then run the audit again after editing.`,
    note: 'Note: this is a local, deterministic style screen, not an AI detector, and it does not decide authorship. Cue lists produce false positives; judge every finding in context and do not invent facts just to sound human.',
  },
};

/**
 * Turn a structured audit report into a compact, model- and human-readable
 * string. Findings are sorted by severity before display.
 *
 * @param {object} report - result of auditText
 * @param {{maxFindings?: number}} [options]
 * @returns {string}
 */
export function formatAudit(report, options = {}) {
  const copy = COPY[report.language] ?? COPY.en;
  const limit = Number.isInteger(options.maxFindings) && options.maxFindings > 0
    ? options.maxFindings
    : DEFAULT_MAX_FINDINGS;
  const metrics = report.metrics;
  const unit = report.language === 'zh' ? copy.charUnit : copy.wordUnit;
  const lines = [];

  lines.push(copy.title);
  lines.push(
    `${copy.language}: ${report.language} | ${metrics.characters} ${copy.characters} | `
    + `${metrics.sentences} ${copy.sentences} | ${metrics.paragraphs} ${copy.paragraphs}`,
  );
  lines.push(
    `${copy.avg}: ${metrics.avgSentenceLength} ${unit} | ${copy.cv}: ${metrics.sentenceLengthCv}`,
  );

  if (report.totalFindings === 0) {
    lines.push('');
    lines.push(copy.noFindings);
  } else {
    const severity = report.counts.bySeverity;
    lines.push('');
    lines.push(
      `${copy.candidates}: ${report.totalFindings} `
      + `(high ${severity.high} / medium ${severity.medium} / low ${severity.low})`,
    );
    const categories = Object.entries(report.counts.byCategory)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => `${name} ${count}`)
      .join(', ');
    lines.push(`${copy.byCategory}: ${categories}`);
    lines.push('');
    const shown = report.findings.slice(0, limit);
    for (const finding of shown) {
      lines.push(`- [${finding.severity}] ${finding.ruleId} · L${finding.line}:${finding.column} “${finding.excerpt}”`);
      lines.push(`  ${finding.message}`);
    }
    if (report.totalFindings > shown.length) {
      lines.push(copy.more(shown.length, report.totalFindings));
    }
  }

  lines.push('');
  lines.push(copy.note);
  return lines.join('\n');
}

/** Convenience helper: audit and render in one call. */
export function auditToText(text, options = {}) {
  return formatAudit(auditText(text, { language: options.language }), options);
}
