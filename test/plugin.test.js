import assert from 'node:assert/strict';
import test from 'node:test';

import {
  PROVIDER_NAME,
  SKILL_NAMES,
  WRITING_AUDIT_TOOL,
  apply,
  inject,
  name,
} from '../index.js';

function setup() {
  let providerFactory;
  let tool;
  const ctx = {
    skills: {
      registerProvider(factory) {
        providerFactory = factory;
      },
    },
    tools: {
      register(value) {
        tool = value;
      },
    },
  };
  apply(ctx);
  return { provider: providerFactory(), tool };
}

test('plugin declares stable identity and the services it needs', () => {
  assert.equal(name, 'writing-humanizer');
  assert.deepEqual(inject, ['skills', 'tools']);
});

test('apply registers two model- and user-invocable skills with bundled content', async () => {
  const { provider, tool } = setup();
  assert.equal(provider.name, PROVIDER_NAME);
  const candidates = await provider.list();
  assert.deepEqual(candidates.map((candidate) => candidate.name), SKILL_NAMES);
  assert.deepEqual(SKILL_NAMES, ['writing-humanizer-zh', 'writing-humanizer-en']);
  for (const candidate of candidates) {
    assert.equal(candidate.provider, PROVIDER_NAME);
    assert.equal(candidate.invocation.modelInvocable, true);
    assert.equal(candidate.invocation.userInvocable, true);
    assert.ok(candidate.description.length < 500, 'description fits the DSH skill catalog cap');
    assert.ok(candidate.description.length > 40);
  }

  const zh = await provider.get(candidates[0]);
  assert.match(zh.content, /# Humanizer-zh/);
  assert.match(zh.content, /保留信息和确定程度/);
  assert.match(zh.content, /name: "writing-humanizer-zh"/);
  assert.match(zh.content, /upstream:/);
  assert.equal(zh.name, 'writing-humanizer-zh');
  assert.equal(zh.provider, PROVIDER_NAME);
  assert.equal(zh.description, candidates[0].description);

  const en = await provider.get(candidates[1]);
  assert.match(en.content, /# Humanizer/);
  assert.match(en.content, /What to protect/);
  assert.match(en.content, /name: "writing-humanizer-en"/);
  assert.equal((await provider.get({ name: 'not-a-skill' })), undefined);
  assert.equal(tool.name, 'writing_audit');
});

test('writing_audit tool exposes a strict schema and returns an advisory report', async () => {
  const { tool } = setup();
  assert.equal(tool.name, 'writing_audit');
  assert.equal(tool.parameters.type, 'object');
  assert.equal(tool.parameters.additionalProperties, false);
  assert.deepEqual(tool.parameters.required, ['text']);
  assert.deepEqual(tool.parameters.properties.language.enum, ['auto', 'zh', 'en']);
  assert.equal(tool.parameters.properties.language.default, 'auto');
  assert.deepEqual(tool.output.schema, { type: 'string' });
  assert.equal(tool.isConcurrencySafe(), true);
  assert.equal(typeof tool.execute, 'function');

  const report = await tool.execute({ text: '综上所述，未来可期。', language: 'auto' });
  assert.equal(typeof report, 'string');
  assert.match(report, /写作审计（仅供参考）/);
  assert.match(report, /zh\/empty-transition/);
  assert.match(report, /zh\/promotional-puffery/);
  assert.match(report, /不是 AI 检测器/);
  assert.deepEqual(tool.output.render({}, report), [{ type: 'text', text: report }]);

  const english = await tool.execute({ text: 'We built it. It works.' });
  assert.match(english, /Writing audit \(advisory\)/);
});

test('writing_audit rejects malformed arguments before running rules', async () => {
  const { tool } = setup();
  await assert.rejects(() => tool.execute(null), /expects an object/);
  await assert.rejects(() => tool.execute({}), /requires "text"/);
  await assert.rejects(() => tool.execute({ text: 42 }), /requires "text"/);
  await assert.rejects(() => tool.execute({ text: '   ' }), /non-empty/);
  await assert.rejects(() => tool.execute({ text: 'hello', language: 'fr' }), /language must be/);
  await assert.rejects(() => tool.execute({ text: 'hello', extra: true }), /unknown argument/);
  await assert.rejects(() => tool.execute({ text: 'a'.repeat(100001) }), /at most/);
});

test('module-level tool export is the same object registered by apply', () => {
  const { tool } = setup();
  assert.equal(tool, WRITING_AUDIT_TOOL);
});
