/**
 * DSH Writing Humanizer — native Host plugin entry.
 *
 * Delivers two editing skills through the DSH skills registry and one local,
 * zero-dependency screening tool through the DSH tools registry. The plugin
 * makes no network requests and requires no configuration.
 */

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { MAX_TEXT_LENGTH, auditText, formatAudit } from './src/audit.js';

/** Stable Cordis plugin name. */
export const name = 'writing-humanizer';

/** Services this Host plugin requires. */
export const inject = ['skills', 'tools'];

export const PROVIDER_NAME = 'writing-humanizer';

const SKILLS = [
  {
    name: 'writing-humanizer-zh',
    description:
      '编辑中文草稿：去除空话、重复、模板化句式、公式化对比和宣传腔，让表达自然，同时保留事实、确定程度与作者声音。用户要求润色中文、去 AI 味、改得像人写的、精简套话或审阅文风时使用。不用于判断作者身份，也不保证通过 AI 检测器。',
    file: new URL('./skills/writing-humanizer-zh/SKILL.md', import.meta.url),
  },
  {
    name: 'writing-humanizer-en',
    description:
      'Rewrite or review English prose to remove AI-ish tells (stock phrases, formulaic contrasts, forced rhythm, inflated claims, chatbot residue) while preserving meaning, facts, and the writer’s voice. Use for editing English prose. Not for judging authorship or guaranteeing AI-detector results.',
    file: new URL('./skills/writing-humanizer-en/SKILL.md', import.meta.url),
  },
];

export const SKILL_NAMES = SKILLS.map((skill) => skill.name);

const INVOCATION = { modelInvocable: true, userInvocable: true };

function summarize(skill) {
  return {
    name: skill.name,
    description: skill.description,
    invocation: INVOCATION,
    provider: PROVIDER_NAME,
    source: 'writing-humanizer',
    path: fileURLToPath(skill.file),
    rank: 650,
    locator: skill.name,
  };
}

const provider = {
  name: PROVIDER_NAME,
  list() {
    return Promise.resolve(SKILLS.map(summarize));
  },
  async get(candidate) {
    const skill = SKILLS.find((entry) => entry.name === candidate.name);
    if (skill === undefined) return undefined;
    return {
      name: skill.name,
      description: skill.description,
      invocation: INVOCATION,
      provider: PROVIDER_NAME,
      source: 'writing-humanizer',
      path: fileURLToPath(skill.file),
      content: await readFile(skill.file, 'utf8'),
    };
  },
};

/**
 * Advisory audit tool. It accepts only text + language, so callers can pass a
 * draft without granting filesystem or network access. Raw JSON Schema is used
 * deliberately: the plugin has no runtime dependencies on DSH packages and
 * therefore works with the Host's own tool registry.
 */
export const WRITING_AUDIT_TOOL = {
  name: 'writing_audit',
  description:
    'Run a local, deterministic style screen on a passage for candidate AI-writing tells: stock transitions, inflated claims, formulaic contrasts, vague attribution, chatbot residue, placeholders and simple sentence metrics. '
    + 'Use it after drafting or before delivering prose, then apply judgement and revise. It is advisory, not an authorship or AI-detector verdict, and it flags some deliberate or domain-specific usage. It does not rewrite text, read files, or call a network. '
    + 'Pass the prose as text; for long documents, audit sections separately.',
  parameters: {
    type: 'object',
    additionalProperties: false,
    properties: {
      text: {
        type: 'string',
        description: 'Prose to audit. May include Markdown; fenced code, inline code and bare URLs are ignored by the rules. Maximum 100,000 characters.',
      },
      language: {
        type: 'string',
        enum: ['auto', 'zh', 'en'],
        default: 'auto',
        description: 'Rule-set to use. "auto" detects Chinese vs English and runs both when a passage is genuinely bilingual. Defaults to "auto".',
      },
    },
    required: ['text'],
  },
  output: {
    schema: { type: 'string' },
    render(_args, value) {
      return [{ type: 'text', text: typeof value === 'string' ? value : String(value) }];
    },
  },
  isConcurrencySafe() {
    return true;
  },
  async execute(args) {
    if (args === null || typeof args !== 'object' || Array.isArray(args)) {
      throw new Error('writing_audit expects an object with a "text" string');
    }
    const unknown = Object.keys(args).filter((key) => !['text', 'language'].includes(key));
    if (unknown.length > 0) throw new Error(`writing_audit got unknown argument(s): ${unknown.join(', ')}`);
    if (typeof args.text !== 'string') throw new Error('writing_audit requires "text" to be a string');
    if (args.text.trim().length === 0) throw new Error('writing_audit requires non-empty "text"');
    if (args.text.length > MAX_TEXT_LENGTH) {
      throw new Error(`writing_audit accepts at most ${MAX_TEXT_LENGTH.toLocaleString('en-US')} characters per call; audit sections separately`);
    }
    const language = args.language ?? 'auto';
    if (!['auto', 'zh', 'en'].includes(language)) {
      throw new Error('writing_audit language must be "auto", "zh", or "en"');
    }
    return formatAudit(auditText(args.text, { language }));
  },
};

/**
 * Register the bundled skills and advisory audit tool. Disposers returned by
 * registry methods are owned by the Cordis plugin scope and cleaned up on
 * unload.
 *
 * @param {{ skills: { registerProvider: Function }, tools: { register: Function } }} ctx
 */
export function apply(ctx) {
  ctx.skills.registerProvider(() => provider);
  ctx.tools.register(WRITING_AUDIT_TOOL);
}
