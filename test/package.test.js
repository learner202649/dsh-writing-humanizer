import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('./package.json', root), 'utf8'));

function readJson(relativePath) {
  return JSON.parse(readFileSync(new URL(relativePath, root), 'utf8'));
}

test('package manifest declares a DSH bundle without a hard DSH version gate', () => {
  assert.equal(pkg.name, 'dsh-writing-humanizer');
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(pkg.engines?.dsh, undefined);
  assert.equal(pkg.engines?.node, '>=20');
  assert.ok(pkg.exports['.']);
  assert.equal(pkg.exports['./audit'], './src/audit.js');
  assert.ok(pkg.exports['./locale/*.json']);
  assert.equal(pkg.exports['./icon'], './icon.svg');
  assert.ok(Array.isArray(pkg.files));
  for (const required of ['index.js', 'src', 'skills', 'cordis.patch.yml', 'locale/*.json', 'icon.svg', 'README.md', 'LICENSE']) {
    assert.ok(pkg.files.includes(required), `files should include ${required}`);
  }
});

test('bundle patch wires the package under a unique id and name', () => {
  const patch = readFileSync(new URL('./cordis.patch.yml', root), 'utf8');
  assert.match(patch, /^- insert:/m);
  assert.match(patch, /id: writing-humanizer/);
  assert.match(patch, /name: dsh-writing-humanizer/);
  assert.match(patch, /config: \{\}/);
});

test('locales carry display metadata and no detail path that would need an image', () => {
  for (const locale of ['en', 'zh']) {
    const data = readJson(`./locale/${locale}.json`);
    assert.ok(data.meta.title.length > 2 && data.meta.title.length < 80);
    assert.ok(data.meta.description.length > 40 && data.meta.description.length < 1200);
    assert.equal(data.meta.detail, undefined);
  }
  assert.notEqual(readJson('./locale/en.json').meta.title, readJson('./locale/zh.json').meta.title);
});

test('bundled skills, upstream licences, and pinned provenance are present', () => {
  for (const skill of ['writing-humanizer-zh', 'writing-humanizer-en']) {
    const text = readFileSync(new URL(`./skills/${skill}/SKILL.md`, root), 'utf8');
    assert.ok(text.startsWith('---\n'));
    assert.match(text, new RegExp(`name: "${skill}"`));
    assert.match(text, /license: "MIT"/);
    const upstream = readJson(`./skills/${skill}/UPSTREAM.json`);
    assert.match(upstream.commit, /^[0-9a-f]{40}$/);
    assert.match(upstream.repository, /^https:\/\/github\.com\//);
    assert.match(readFileSync(new URL(`./skills/${skill}/LICENSE`, root), 'utf8'), /MIT License/);
  }
  assert.match(readFileSync(new URL('./THIRD_PARTY_NOTICES.md', root), 'utf8'), /op7418\/Humanizer-zh/);
  assert.match(readFileSync(new URL('./LICENSE', root), 'utf8'), /MIT License/);
});

test('icon is a small self-contained SVG designed for the plugin row', () => {
  const url = new URL('./icon.svg', root);
  assert.ok(existsSync(fileURLToPath(url)));
  const svg = readFileSync(url, 'utf8');
  assert.ok(statSync(fileURLToPath(url)).size < 256 * 1024);
  assert.match(svg, /^<svg\b/);
  assert.match(svg, /width="36"/);
  assert.match(svg, /height="36"/);
  assert.match(svg, /viewBox="0 0 36 36"/);
  for (const forbidden of ['<script', '<style', '<text', '<image', '<foreignObject', 'onload=', 'href=']) {
    assert.ok(!svg.includes(forbidden), `icon must not contain ${forbidden}`);
  }
});
