// node --test "scripts/test/*.test.mjs"
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadConfig, isIgnored, globToRegExp } from '../config.mjs';
import { checkEdit } from '../../hooks/guardrails.mjs';

const hook = fileURLToPath(new URL('../../hooks/guardrails.mjs', import.meta.url));
let on, off, nodoc;

const project = (files) => {
  const dir = mkdtempSync(join(tmpdir(), 'considered-'));
  for (const [p, s] of Object.entries(files)) {
    mkdirSync(join(dir, p, '..'), { recursive: true });
    writeFileSync(join(dir, p), s);
  }
  return dir;
};
const run = (cwd, payload, env = {}) =>
  spawnSync('node', [hook], { input: JSON.stringify({ cwd, ...payload }), encoding: 'utf8', env: { ...process.env, ...env } });

before(() => {
  const design = '# DESIGN.md\n## Type\nFraunces for display, Instrument Sans for text.\n## Colour\n`--ink` #1c1917\n';
  on = project({ 'DESIGN.md': design, '.claude/considered.json': JSON.stringify({ guardrails: true, ignore: ['src/generated/**'] }) });
  off = project({ 'DESIGN.md': design });
  nodoc = project({ '.claude/considered.json': '{"guardrails": true}' });
});
after(() => [on, off, nodoc].forEach((d) => rmSync(d, { recursive: true, force: true })));

test('config: defaults, overrides and bad values', () => {
  assert.deepEqual(loadConfig(off).config, { guardrails: false, review: { base: null, block: ['Blocker', 'Major'] }, ignore: [] });
  const bad = project({ '.claude/considered.json': '{"guardrails":"yes","review":{"block":["Critical"]}}' });
  const r = loadConfig(bad);
  assert.equal(r.config.guardrails, false);
  assert.equal(r.problems.length, 2);
  const broken = project({ '.claude/considered.json': '{not json' });
  assert.match(loadConfig(broken).problems[0], /not valid JSON/);
  [bad, broken].forEach((d) => rmSync(d, { recursive: true, force: true }));
});

test('config: ignore globs', () => {
  assert.ok(globToRegExp('src/generated/**').test('src/generated/a/b.tsx'));
  assert.ok(globToRegExp('**/*.gen.ts').test('a/b/c.gen.ts'));
  assert.ok(!globToRegExp('vendor/*').test('vendor/a/b.css'));
  assert.ok(isIgnored('src/generated/x.tsx', loadConfig(on).config, on));
  assert.ok(!isIgnored('src/App.tsx', loadConfig(on).config, on));
});

test('checkEdit flags raw colours, palette classes and unknown fonts — not token definitions', () => {
  const doc = 'Fraunces · Instrument Sans';
  const f = checkEdit(
    [
      ':root { --accent: #b45309; }',
      '.a { color: #3b82f6; font-family: Inter, sans-serif; }',
      '<div className="bg-gray-100 p-4">',
      '.b { font-family: "Instrument Sans", system-ui; color: var(--ink); }',
    ].join('\n'),
    doc,
  );
  assert.deepEqual(
    f.map((x) => `${x.n}:${x.kind}:${x.value}`),
    ['2:colour:#3b82f6', '2:font:Inter', '3:palette:bg-gray-100'],
  );
});

test('hook is silent when guardrails are off', () => {
  const r = run(off, { hook_event_name: 'SessionStart' });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, '');
});

test('SessionStart loads DESIGN.md; env var turns it on too', () => {
  const r = JSON.parse(run(on, { hook_event_name: 'SessionStart' }).stdout);
  assert.equal(r.hookSpecificOutput.hookEventName, 'SessionStart');
  assert.match(r.hookSpecificOutput.additionalContext, /Fraunces/);
  const viaEnv = run(off, { hook_event_name: 'SessionStart' }, { CONSIDERED_GUARDRAILS: '1' });
  assert.match(viaEnv.stdout, /Fraunces/);
  const missing = JSON.parse(run(nodoc, { hook_event_name: 'SessionStart' }).stdout);
  assert.match(missing.hookSpecificOutput.additionalContext, /no DESIGN\.md yet/);
});

test('PostToolUse flags a bad edit, ignores clean edits, non-UI files and ignored paths', () => {
  const edit = (file_path, new_string) =>
    run(on, { hook_event_name: 'PostToolUse', tool_name: 'Edit', tool_input: { file_path: join(on, file_path), old_string: 'x', new_string } });
  const bad = JSON.parse(edit('src/App.tsx', '<p className="text-blue-600" style={{ color: "#ff0000" }}>').stdout);
  assert.match(bad.hookSpecificOutput.additionalContext, /text-blue-600/);
  assert.match(bad.hookSpecificOutput.additionalContext, /#ff0000/);
  assert.equal(edit('src/App.tsx', '<p style={{ color: "var(--ink)" }}>').stdout, '');
  assert.equal(edit('README.md', 'color #ff0000').stdout, '');
  assert.equal(edit('src/generated/x.tsx', 'color: #ff0000').stdout, '');
  const write = run(on, { hook_event_name: 'PostToolUse', tool_name: 'Write', tool_input: { file_path: join(on, 'a.css'), content: '.x{color:#abc}' } });
  assert.match(write.stdout, /#abc/);
});

test('a malformed payload never fails the hook', () => {
  const r = spawnSync('node', [hook], { input: 'not json', encoding: 'utf8', cwd: on });
  assert.equal(r.status, 0);
});
