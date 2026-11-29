// node --test "scripts/test/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { contrast, parseColor } from '../contrast.mjs';

const cli = fileURLToPath(new URL('../contrast.mjs', import.meta.url));
const ratio = (fg, bg) => Math.floor(contrast(fg, bg).ratio * 100) / 100;

test('known WCAG reference pairs', () => {
  assert.equal(ratio('#000', '#fff'), 21);
  assert.equal(ratio('#fff', '#fff'), 1);
  assert.equal(ratio('#767676', '#ffffff'), 4.54); // the classic lightest AA grey on white
  assert.equal(ratio('#9ca3af', '#ffffff'), 2.53);
});

test('never rounds up across a threshold', () => {
  const r = contrast('#777', '#fff'); // 4.4776…
  assert.ok(r.ratio < 4.5);
  assert.equal(r.pass.text, false);
  assert.equal(r.display, '4.47:1');
});

test('formats agree with each other', () => {
  const hex = ratio('#3b82f6', '#fff');
  assert.equal(ratio('rgb(59 130 246)', '#fff'), hex);
  assert.equal(ratio('rgb(59, 130, 246)', 'white'), hex);
  assert.equal(ratio('hsl(0 0% 0%)', '#fff'), 21);
});

test('oklch converts to the right sRGB', () => {
  assert.equal(contrast('oklch(62.8% 0.2577 29.23)', '#fff').foregroundHex, '#ff0000');
  assert.equal(contrast('oklch(1 0 0)', '#000').foregroundHex, '#ffffff');
  const out = contrast('oklch(0.7 0.4 150)', '#000');
  assert.match(out.warnings[0], /outside sRGB/);
});

test('translucent foreground is composited, translucent background rejected', () => {
  const r = contrast('rgb(0 0 0 / 50%)', '#ffffff');
  assert.equal(r.foregroundHex, '#808080');
  assert.throws(() => contrast('#fff', 'rgb(0 0 0 / .5)'), /translucent/);
});

test('bad input is rejected', () => {
  assert.throws(() => parseColor('#12'), /bad hex/);
  assert.throws(() => parseColor('blue'), /unrecognised/);
  assert.throws(() => parseColor('lab(50 0 0)'), /unsupported/);
});

test('CLI: output, --require exit code, odd args', () => {
  const out = execFileSync('node', [cli, '#000', '#fff'], { encoding: 'utf8' });
  assert.match(out, /21\.00:1 {2}text pass/);
  assert.equal(spawnSync('node', [cli, '#949494', '#fff', '--require', 'text']).status, 2);
  assert.equal(spawnSync('node', [cli, '#000', '#fff', '--require', 'text']).status, 0);
  assert.equal(spawnSync('node', [cli, '#000']).status, 1);
  const json = JSON.parse(execFileSync('node', [cli, '#000', '#fff', '--json'], { encoding: 'utf8' }));
  assert.equal(json.pass.aaa, true);
});
