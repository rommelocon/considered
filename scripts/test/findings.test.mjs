// node --test "scripts/test/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validate, withBuckets, toSarif, toGithubReview, toMarkdown } from '../findings.mjs';

const cli = fileURLToPath(new URL('../findings.mjs', import.meta.url));
const doc = {
  tool: 'considered',
  command: 'ux-review',
  version: 1,
  base: 'main',
  findings: [
    { severity: 'Blocker', file: 'reminder.html', line: 12, lens: 'accessibility', element: 'Remind', issue: 'div with onclick', fix: 'Use <button type="button">' },
    { severity: 'Major', file: 'reminder.js', line: 9, lens: 'states', issue: 'No error state', fix: 'Keep the dialog open and show the error' },
    { severity: 'Minor', file: 'styles.css', lens: 'design-system', issue: 'Hard-coded #a3a3a3', fix: 'Use --muted' },
    { severity: 'Polish', file: 'reminder.html', line: 18, lens: 'copy', issue: '"OK"', fix: '"Send reminder"' },
    { severity: 'Major', file: 'index.html', line: 4, bucket: 'pre-existing', issue: 'No h1', fix: 'Add <h1>' },
  ],
  notVerifiable: ['Rendered layout — no browser'],
};
const run = (args, input) => spawnSync('node', [cli, ...args], { input, encoding: 'utf8' });

test('validate catches missing and bad fields', () => {
  assert.deepEqual(validate(doc), []);
  const errs = validate({ tool: 'x', findings: [{ severity: 'Critical', line: 0, issue: '' }] });
  assert.ok(errs.some((e) => e.includes('tool')));
  assert.ok(errs.some((e) => e.includes('severity')));
  assert.ok(errs.some((e) => e.includes('file')));
  assert.ok(errs.some((e) => e.includes('line')));
  assert.ok(errs.some((e) => e.includes('issue')));
});

test('buckets follow review.block, explicit buckets win', () => {
  const b = withBuckets(doc).findings.map((f) => f.bucket);
  assert.deepEqual(b, ['must-fix', 'must-fix', 'should-fix', 'nice-to-fix', 'pre-existing']);
  const strict = withBuckets(doc, ['Blocker']).findings.map((f) => f.bucket);
  assert.deepEqual(strict.slice(0, 2), ['must-fix', 'should-fix']);
});

test('SARIF: valid shape, levels, regions, no pre-existing', () => {
  const s = toSarif(withBuckets(doc));
  assert.equal(s.version, '2.1.0');
  const r = s.runs[0].results;
  assert.equal(r.length, 4);
  assert.equal(r[0].level, 'error');
  assert.equal(r[0].locations[0].physicalLocation.region.startLine, 12);
  assert.equal(r[2].level, 'warning');
  assert.equal(r[2].locations[0].physicalLocation.region, undefined);
  assert.equal(r[3].level, 'note');
  const ids = new Set(s.runs[0].tool.driver.rules.map((x) => x.id));
  assert.ok(r.every((x) => ids.has(x.ruleId)));
});

test('GitHub review: inline must/should with lines, request changes on must-fix', () => {
  const g = toGithubReview(withBuckets(doc));
  assert.equal(g.event, 'REQUEST_CHANGES');
  assert.deepEqual(g.comments.map((c) => `${c.path}:${c.line}`), ['reminder.html:12', 'reminder.js:9']);
  assert.match(g.body, /### Must fix \(2\)/);
  const clean = toGithubReview(withBuckets({ ...doc, findings: [doc.findings[3]] }));
  assert.equal(clean.event, 'COMMENT');
});

test('markdown lists every bucket and not-verifiable', () => {
  const m = toMarkdown(withBuckets(doc));
  assert.match(m, /Pre-existing \(not from this change\) \(1\)/);
  assert.match(m, /Rendered layout — no browser/);
});

test('CLI: stdin, --to, exit codes', () => {
  const json = JSON.stringify(doc);
  assert.equal(run(['-', '--to', 'sarif'], json).status, 0);
  assert.equal(run(['-', '--fail-on-must-fix'], json).status, 2);
  assert.equal(run(['-', '--fail-on-must-fix'], JSON.stringify({ ...doc, findings: [doc.findings[3]] })).status, 0);
  assert.equal(run(['-'], '{"tool":"considered"}').status, 1);
  assert.equal(run(['-', '--to', 'xml'], json).status, 1);
});
