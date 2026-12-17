import assert from 'node:assert/strict';
import test from 'node:test';

import {
  MAX_TEXT_LENGTH,
  analyzeLanguages,
  auditText,
  auditToText,
  formatAudit,
  maskProtected,
} from '../src/audit.js';

const AI_ISH_ZH = [
  '在当今这个快速发展的时代，人工智能正以前所未有的速度发展。',
  '值得注意的是，赋能千行百业不是一句口号，而是实实在在的行动。',
  '综上所述，未来可期。',
  '希望以上内容对你有所帮助。',
].join('');

const AI_ISH_EN = [
  "In today's rapidly evolving landscape, we delve into the tapestry of modern collaboration.",
  'It is worth noting that this is not just a tool, but a partner.',
  'Research shows that experts agree it plays a crucial role in unlocking the full potential of teams.',
  "It's not just about software, it's about people.",
  'In conclusion, I hope this helps!',
].join(' ');

const CLEAN_ZH =
  '今天上午我们把测试环境的数据库迁到新机器。迁移后首屏从 2.1 秒降到 1.4 秒，但登录偶发超时，原因还没查清。先记录在这里。';

const CLEAN_EN =
  'The migration finished at 14:20. Login latency fell from 2.1 s to 1.4 s, though one timeout remains unexplained. I will log the trace ID before changing anything else.';

test('Chinese AI-ish draft produces candidate cues and renders a Chinese advisory', () => {
  const report = auditText(AI_ISH_ZH);
  const ids = new Set(report.findings.map((finding) => finding.ruleId));
  assert.equal(report.language, 'zh');
  assert.deepEqual(report.analyzedLanguages, ['zh']);
  assert.ok(ids.has('zh/chat-residue'));
  assert.ok(ids.has('zh/generic-opener'));
  assert.ok(ids.has('zh/empty-transition'));
  assert.ok(ids.has('zh/contrast-formula'));
  assert.ok(ids.has('zh/promotional-puffery'));
  assert.ok(ids.has('zh/business-jargon'));
  assert.ok(report.counts.bySeverity.high >= 1);
  const rendered = formatAudit(report);
  assert.match(rendered, /写作审计（仅供参考）/);
  assert.match(rendered, /不是 AI 检测器/);
  assert.match(rendered, /zh\/chat-residue/);
  assert.doesNotMatch(rendered, /【AI 检测结果】|\bAI probability\b/i);
});

test('English AI-ish draft produces candidate cues and renders an English advisory', () => {
  const report = auditText(AI_ISH_EN);
  const ids = new Set(report.findings.map((finding) => finding.ruleId));
  assert.equal(report.language, 'en');
  for (const expected of [
    'en/chat-residue',
    'en/generic-opener',
    'en/empty-transition',
    'en/ai-vocabulary',
    'en/not-just-but',
    'en/not-x-it-is-y',
    'en/vague-attribution',
    'en/puffery',
  ]) {
    assert.ok(ids.has(expected), `expected ${expected}`);
  }
  const rendered = formatAudit(report);
  assert.match(rendered, /Writing audit \(advisory\)/);
  assert.match(rendered, /not an AI detector/);
  assert.match(rendered, /en\/not-just-but/);
});

test('clean human-written samples do not trigger high or medium cues', () => {
  const zh = auditText(CLEAN_ZH);
  assert.equal(zh.counts.bySeverity.high, 0);
  assert.equal(zh.counts.bySeverity.medium, 0);
  assert.match(formatAudit(zh), /没有命中/);

  const en = auditText(CLEAN_EN);
  assert.equal(en.totalFindings, 0);
  assert.match(formatAudit(en), /No rule in this local cue list fired/);
});

test('findings carry one-based line and column positions and the matched excerpt', () => {
  const text = '第一行没有命中。\n值得注意的是，第二行有一个提示。';
  const report = auditText(text, { language: 'zh' });
  const finding = report.findings.find((item) => item.ruleId === 'zh/empty-transition');
  assert.ok(finding);
  assert.equal(finding.line, 2);
  assert.equal(finding.column, 1);
  assert.equal(finding.excerpt, '值得注意的是');

  const indented = auditText('  值得注意的是，这里有缩进。', { language: 'zh' });
  const second = indented.findings.find((item) => item.ruleId === 'zh/empty-transition');
  assert.equal(second.column, 3);
});

test('fenced code, inline code and bare URLs are ignored without shifting positions', () => {
  const original = [
    'The report is short.',
    '',
    '```js',
    'const phrase = "let us delve into the tapestry";',
    '```',
    '',
    'Use `delve` only as a test token. See https://example.com/delve for details.',
  ].join('\n');
  assert.equal(maskProtected(original).length, original.length);
  assert.equal(maskProtected(original).split('\n').length, original.split('\n').length);
  const report = auditText(original, { language: 'en' });
  assert.equal(report.totalFindings, 0);
});

test('placeholder and chatbot leftovers are high-severity cues', () => {
  const zh = auditText('TODO：补充数据。希望以上内容对你有所帮助。', { language: 'zh' });
  const zhIds = new Set(zh.findings.map((item) => item.ruleId));
  assert.ok(zhIds.has('zh/placeholder'));
  assert.ok(zhIds.has('zh/chat-residue'));
  assert.ok(zh.counts.bySeverity.high >= 2);

  const en = auditText('TODO: add the sample size. [Company Name] will send the file. I hope this helps.', { language: 'en' });
  const enIds = new Set(en.findings.map((item) => item.ruleId));
  assert.ok(enIds.has('en/placeholder'));
  assert.ok(enIds.has('en/chat-residue'));
});

test('passage-level dash and ordinal heuristics fire only after their thresholds', () => {
  const zh = auditText('首先，我们准备数据。其次，我们训练模型。最后，我们评估结果。这里有破折号——第一处——第二处——第三处。', { language: 'zh' });
  const zhIds = new Set(zh.findings.map((item) => item.ruleId));
  assert.ok(zhIds.has('zh/ordinal-chain'));
  assert.ok(zhIds.has('zh/dash-density'));

  const en = auditText('First, we collect the logs. Second, we compare them. Finally, we write the note. A — B — C — D.', { language: 'en' });
  const enIds = new Set(en.findings.map((item) => item.ruleId));
  assert.ok(enIds.has('en/ordinal-chain'));
  assert.ok(enIds.has('en/dash-density'));

  const belowThreshold = auditText('Only one — dash here.', { language: 'en' });
  assert.ok(!belowThreshold.findings.some((item) => item.ruleId === 'en/dash-density'));
});

test('auto detection picks a report language and can run both rule sets for bilingual text', () => {
  assert.deepEqual(analyzeLanguages('这是一段中文草稿。'), { primary: 'zh', languages: ['zh'] });
  assert.deepEqual(analyzeLanguages('This is an English draft.'), { primary: 'en', languages: ['en'] });

  const bilingual = [
    '这是一段中文草稿，其中引用了英文原文。',
    '值得注意的是，this is not just a tool, but a partner. In today’s fast-paced world, that matters.',
  ].join('\n');
  const report = auditText(bilingual);
  assert.equal(report.language, 'zh');
  assert.deepEqual(report.analyzedLanguages, ['zh', 'en']);
  const ids = new Set(report.findings.map((item) => item.ruleId));
  assert.ok(ids.has('zh/empty-transition'));
  assert.ok(ids.has('en/not-just-but'));
  assert.ok(report.findings.every((item) => /[一-龥]/.test(item.message)), 'report-language messages are Chinese');
});

test('sentence metrics are calculated as documented', () => {
  const en = auditText('One two three. Four five. Six.', { language: 'en' });
  assert.equal(en.metrics.sentences, 3);
  assert.equal(en.metrics.avgSentenceLength, 2);
  assert.equal(en.metrics.sentenceLengthUnit, 'words');
  assert.equal(en.metrics.sentenceLengthCv, 0.41);
  assert.equal(en.metrics.paragraphs, 1);

  const zh = auditText('一二三。四五六七八。\n\n新段落。', { language: 'zh' });
  assert.equal(zh.metrics.sentences, 3);
  assert.equal(zh.metrics.avgSentenceLength, 3.7);
  assert.equal(zh.metrics.sentenceLengthUnit, 'characters');
  assert.equal(zh.metrics.paragraphs, 2);
});

test('formatAudit limits output and counts every finding', () => {
  const repeated = '值得注意的是，'.repeat(40);
  const report = auditText(repeated, { language: 'zh' });
  assert.equal(report.totalFindings, 40);
  const rendered = formatAudit(report, { maxFindings: 5 });
  assert.match(rendered, /仅显示前 5 条，共 40 条候选/);
  assert.equal((rendered.match(/^- \[/gm) || []).length, 5);
});

test('invalid inputs fail with clear errors', () => {
  assert.throws(() => auditText(''), /text is empty/);
  assert.throws(() => auditText('   \n'), /text is empty/);
  assert.throws(() => auditText(42), /text must be a string/);
  assert.throws(() => auditText('hello', { language: 'fr' }), /language must be/);
  assert.throws(() => auditText('a'.repeat(MAX_TEXT_LENGTH + 1)), /too long/);
  assert.doesNotThrow(() => auditText('a'.repeat(MAX_TEXT_LENGTH), { language: 'en' }));
});

test('auditToText is a convenience wrapper that does not mutate input text', () => {
  const input = '您好，这是一段普通的说明。\n\n第二段。';
  const before = input;
  const output = auditToText(input);
  assert.equal(input, before);
  assert.match(output, /写作审计（仅供参考）/);
});
