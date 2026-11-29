// node --test "scripts/test/*.test.mjs"
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { analyse } from '../token-drift.mjs';

const cli = fileURLToPath(new URL('../token-drift.mjs', import.meta.url));
const ledgerly = fileURLToPath(new URL('../../evals/fixtures/ledgerly', import.meta.url));
let dir;

before(() => {
  dir = mkdtempSync(join(tmpdir(), 'token-drift-'));
  const w = (p, s) => {
    mkdirSync(join(dir, p, '..'), { recursive: true });
    writeFileSync(join(dir, p), s);
  };
  w('DESIGN.md', '| `--ink` | #1c1917 |\n| `--paper` | #fafaf9 |\n| `--accent` | #b45309 |\n| `--danger` | #b91c1c |\n');
  w('src/tokens.css', ':root { --ink: #1c1917; --paper: #fafaf9; --accent: #b45309; --radius-2: 6px; }\n');
  w('src/App.tsx', `export const App = () => <div className="bg-gray-100 text-blue-600" style={{ color: 'var(--ink)', border: '1px solid #e5e7eb' }}>\n  <p style={{ color: 'var(--muted)' }}>hi</p><a href="#main">skip</a></div>;\n`);
  w('src/b.css', '.card { background: var(--paper); color: rgb(17 24 39); }\n');
  w('node_modules/x/s.css', 'a { color: #123456 }\n');
  w('tailwind.config.js', 'module.exports = {}\n');
});
after(() => rmSync(dir, { recursive: true, force: true }));

test('reports each kind of drift', async () => {
  const r = await analyse(dir);
  assert.deepEqual(r.inCodeNotDoc.map((t) => t.token), ['--radius-2']);
  assert.deepEqual(r.inDocNotCode, ['--danger']);
  assert.deepEqual(r.docTokensUnused, ['--accent']);
  assert.deepEqual(r.usedUndefined.map((t) => t.token), ['--muted']);
  assert.deepEqual(r.hardcoded.map((h) => h.value).sort(), ['#e5e7eb', 'rgb(17 24 39)']);
  assert.deepEqual(r.frameworkPalette.map((h) => h.value).sort(), ['bg-gray-100', 'text-blue-600']);
  assert.deepEqual(r.notParsed, ['tailwind.config.js']);
  assert.equal(r.drift, true);
});

test('skips node_modules, token definitions and non-colour hashes', async () => {
  const r = await analyse(dir);
  const values = r.hardcoded.map((h) => h.value);
  assert.ok(!values.includes('#123456'));
  assert.ok(!values.includes('#1c1917')); // only appears as a token value
  assert.ok(!values.some((v) => v.startsWith('#mai')));
});

test('harvest needs no DESIGN.md and returns token values', async () => {
  const r = await analyse(ledgerly, null, { harvest: true });
  assert.equal(r.tokens.length, 0);
  const grey = r.hardcoded.find((h) => h.value === '#9ca3af');
  assert.equal(grey.count, 2);
  const withTokens = await analyse(dir, null, { harvest: true });
  assert.deepEqual(withTokens.tokens.find((t) => t.token === '--ink'), { token: '--ink', value: '#1c1917', definedAt: ['src/tokens.css:1'], uses: 1 });
});

test('respects ignore globs from .claude/considered.json', async () => {
  mkdirSync(join(dir, '.claude'), { recursive: true });
  writeFileSync(join(dir, '.claude', 'considered.json'), JSON.stringify({ ignore: ['src/b.css'] }));
  try {
    const r = await analyse(dir);
    assert.ok(!r.hardcoded.some((h) => h.value === 'rgb(17 24 39)'));
    assert.ok(r.hardcoded.some((h) => h.value === '#e5e7eb'));
  } finally {
    rmSync(join(dir, '.claude'), { recursive: true, force: true });
  }
});

test('CLI exit codes', () => {
  assert.equal(spawnSync('node', [cli, dir]).status, 2);
  assert.equal(spawnSync('node', [cli, ledgerly]).status, 1); // no DESIGN.md
  assert.equal(spawnSync('node', [cli, ledgerly, '--harvest']).status, 0);
  assert.equal(spawnSync('node', [cli, 'no-such-dir']).status, 1);
});
