// node --test "scripts/test/*.test.mjs"
// The browser part runs only when Playwright resolves from the current project; the CLI
// contract (exit codes, bad input) is always checked.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const cli = fileURLToPath(new URL('../render-check.mjs', import.meta.url));
const fixture = fileURLToPath(new URL('../../evals/fixtures/ledgerly/index.html', import.meta.url));
const run = (...args) => spawnSync('node', [cli, ...args], { encoding: 'utf8' });

let hasPlaywright = false;
try {
  createRequire(join(process.cwd(), 'package.json')).resolve('playwright');
  hasPlaywright = true;
} catch {}

test('rejects missing URL, missing file and bad widths', () => {
  assert.equal(run().status, 1);
  assert.equal(run('no-such-file.html').status, 1);
  assert.equal(run(fixture, '--widths', '100').status, 1);
});

test('exits 3 when no browser is available', { skip: hasPlaywright && 'Playwright installed' }, () => {
  const r = run(fixture, '--widths', '360');
  assert.equal(r.status, 3);
  assert.match(r.stderr, /no browser available/);
});

test('finds the planted Ledgerly problems at 360 px', { skip: !hasPlaywright && 'Playwright not installed' }, () => {
  const r = run(fixture, '--widths', '360,1280');
  assert.equal(r.status, 2);
  const [phone, desktop] = JSON.parse(r.stdout);
  assert.equal(phone.pageOverflow, true);
  assert.ok(phone.offenders.some((o) => o.selector.includes('summary')));
  assert.ok(phone.clipped.some((c) => c.hasNumber && c.text.startsWith('€1,240')));
  assert.ok(phone.smallTargets.some((t) => t.selector.includes('icon-btn')));
  assert.ok(phone.smallInputs.length === 0); // index.html has no text inputs
  assert.equal(desktop.pageOverflow, false);
});
