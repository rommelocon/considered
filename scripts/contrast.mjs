#!/usr/bin/env node
// contrast.mjs — WCAG 2.x contrast ratio for colour pairs.
//
//   node contrast.mjs <foreground> <background> [<fg> <bg> ...] [--json]
//
// Colours: #rgb #rgba #rrggbb #rrggbbaa · rgb()/rgba() · hsl()/hsla() · oklch() · black/white
// A translucent foreground is composited over its background first.
// The background must be opaque (composite it yourself over what's behind it).
//
// Thresholds (WCAG 2.2 AA): text 4.5:1 · large text 3:1 · UI components & focus 3:1.
// AAA (text 7:1, large 4.5:1) is reported too. Ratios are never rounded up:
// 4.499:1 fails 4.5:1.
//
// Exit codes: 0 done · 1 bad input · 2 a pair missed the --require threshold.
//   --require text|large|ui|aaa   exit 2 if any pair misses that threshold.

import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const THRESHOLDS = { text: 4.5, large: 3, ui: 3, aaa: 7, aaaLarge: 4.5 };

function fail(msg) {
  process.stderr.write(`contrast: ${msg}\n`);
  process.exit(1);
}

// ---- parsing -------------------------------------------------------------

function parseNumber(token, { percentOf = 1, allowPercent = true } = {}) {
  const t = token.trim();
  if (t === 'none') return 0;
  if (allowPercent && t.endsWith('%')) {
    const n = Number(t.slice(0, -1));
    if (Number.isNaN(n)) throw new Error(`not a number: ${token}`);
    return (n / 100) * percentOf;
  }
  const n = Number(t);
  if (Number.isNaN(n)) throw new Error(`not a number: ${token}`);
  return n;
}

function parseHue(token) {
  const t = token.trim();
  const m = t.match(/^(-?[\d.]+)(deg|rad|grad|turn)?$/);
  if (!m) throw new Error(`not a hue: ${token}`);
  const n = Number(m[1]);
  switch (m[2]) {
    case 'rad': return (n * 180) / Math.PI;
    case 'grad': return n * 0.9;
    case 'turn': return n * 360;
    default: return n;
  }
}

// Splits "a b c / d" or "a, b, c, d" into [channels..., alpha?]
function splitArgs(inner) {
  let alpha;
  let body = inner.trim();
  const slash = body.indexOf('/');
  if (slash !== -1) {
    alpha = body.slice(slash + 1).trim();
    body = body.slice(0, slash).trim();
  }
  const parts = body.includes(',') ? body.split(',').map((s) => s.trim()) : body.split(/\s+/);
  if (alpha === undefined && parts.length === 4) alpha = parts.pop();
  return { parts, alpha };
}

function parseAlpha(a) {
  if (a === undefined) return 1;
  return clamp01(parseNumber(a));
}

function clamp01(n) {
  return Math.min(1, Math.max(0, n));
}

function hexToRgb(hex) {
  let h = hex.slice(1);
  if (!/^[0-9a-f]+$/i.test(h) || ![3, 4, 6, 8].includes(h.length)) {
    throw new Error(`bad hex colour: ${hex}`);
  }
  if (h.length <= 4) h = [...h].map((c) => c + c).join('');
  const n = (i) => parseInt(h.slice(i, i + 2), 16) / 255;
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) : 1, inGamut: true };
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return { r: f(0), g: f(8), b: f(4) };
}

// OKLCH → linear sRGB (Björn Ottosson's matrices), then gamma-encode.
function oklchToRgb(L, C, H) {
  const hr = (H * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const eps = 1e-4;
  const inGamut = lin.every((v) => v >= -eps && v <= 1 + eps);
  const enc = (v) => {
    const c = clamp01(v);
    return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  };
  return { r: enc(lin[0]), g: enc(lin[1]), b: enc(lin[2]), inGamut };
}

export function parseColor(input) {
  const s = String(input).trim().toLowerCase();
  if (s === 'black') return { r: 0, g: 0, b: 0, a: 1, inGamut: true };
  if (s === 'white') return { r: 1, g: 1, b: 1, a: 1, inGamut: true };
  if (s.startsWith('#')) return hexToRgb(s);

  const m = s.match(/^([a-z]+)\((.*)\)$/);
  if (!m) throw new Error(`unrecognised colour: ${input}`);
  const [, fn, inner] = m;
  const { parts, alpha } = splitArgs(inner);
  if (parts.length !== 3) throw new Error(`expected 3 channels in ${input}`);

  if (fn === 'rgb' || fn === 'rgba') {
    const [r, g, b] = parts.map((p) => clamp01(parseNumber(p, { percentOf: 255 }) / 255));
    return { r, g, b, a: parseAlpha(alpha), inGamut: true };
  }
  if (fn === 'hsl' || fn === 'hsla') {
    const h = parseHue(parts[0]);
    const sat = clamp01(parseNumber(parts[1], { percentOf: 100 }) / 100);
    const lig = clamp01(parseNumber(parts[2], { percentOf: 100 }) / 100);
    return { ...hslToRgb(h, sat, lig), a: parseAlpha(alpha), inGamut: true };
  }
  if (fn === 'oklch') {
    const L = parseNumber(parts[0], { percentOf: 1 });
    const C = parseNumber(parts[1], { percentOf: 0.4 });
    const H = parts[2] === 'none' ? 0 : parseHue(parts[2]);
    return { ...oklchToRgb(L, C, H), a: parseAlpha(alpha) };
  }
  throw new Error(`unsupported colour function: ${fn}()`);
}

// ---- WCAG ----------------------------------------------------------------

function luminance({ r, g, b }) {
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function composite(fg, bg) {
  const a = fg.a;
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
  };
}

const toHex = ({ r, g, b }) =>
  '#' + [r, g, b].map((c) => Math.round(clamp01(c) * 255).toString(16).padStart(2, '0')).join('');

export function contrast(fgInput, bgInput) {
  const fg = parseColor(fgInput);
  const bg = parseColor(bgInput);
  if (bg.a < 1) {
    throw new Error(`background ${bgInput} is translucent — composite it over the surface behind it first`);
  }
  const fgFlat = composite(fg, bg);
  const L1 = luminance(fgFlat);
  const L2 = luminance(bg);
  const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
  const warnings = [];
  if (!fg.inGamut) warnings.push(`${fgInput} is outside sRGB; clipped to ${toHex(fgFlat)}`);
  if (!bg.inGamut) warnings.push(`${bgInput} is outside sRGB; clipped to ${toHex(bg)}`);
  if (fg.a < 1) warnings.push(`${fgInput} composited over background → ${toHex(fgFlat)}`);
  return {
    foreground: fgInput,
    background: bgInput,
    foregroundHex: toHex(fgFlat),
    backgroundHex: toHex(bg),
    ratio,
    display: `${(Math.floor(ratio * 100) / 100).toFixed(2)}:1`,
    pass: {
      text: ratio >= THRESHOLDS.text,
      large: ratio >= THRESHOLDS.large,
      ui: ratio >= THRESHOLDS.ui,
      aaa: ratio >= THRESHOLDS.aaa,
      aaaLarge: ratio >= THRESHOLDS.aaaLarge,
    },
    warnings,
  };
}

// ---- CLI -----------------------------------------------------------------

function main(argv) {
  const args = [];
  let json = false;
  let require;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') json = true;
    else if (a === '--require') require = argv[++i];
    else if (a.startsWith('--require=')) require = a.slice('--require='.length);
    else if (a === '-h' || a === '--help') {
      process.stdout.write(
        'usage: contrast.mjs <fg> <bg> [<fg> <bg> ...] [--json] [--require text|large|ui|aaa]\n',
      );
      return 0;
    } else args.push(a);
  }
  if (require && !['text', 'large', 'ui', 'aaa'].includes(require)) {
    fail(`--require must be text, large, ui or aaa (got ${require})`);
  }
  if (args.length === 0 || args.length % 2 !== 0) {
    fail('give colours in pairs: <foreground> <background> — quote functional colours, e.g. "oklch(0.6 0.1 250)"');
  }

  const results = [];
  for (let i = 0; i < args.length; i += 2) {
    try {
      results.push(contrast(args[i], args[i + 1]));
    } catch (e) {
      fail(e.message);
    }
  }

  if (json) {
    process.stdout.write(JSON.stringify(results.length === 1 ? results[0] : results, null, 2) + '\n');
  } else {
    const mark = (ok) => (ok ? 'pass' : 'FAIL');
    for (const r of results) {
      process.stdout.write(
        `${r.foreground} on ${r.background}  ${r.display}  ` +
          `text ${mark(r.pass.text)} · large ${mark(r.pass.large)} · ui ${mark(r.pass.ui)} · aaa ${mark(r.pass.aaa)}\n`,
      );
      for (const w of r.warnings) process.stdout.write(`  note: ${w}\n`);
    }
  }

  if (require && results.some((r) => !r.pass[require])) return 2;
  return 0;
}

const isCli = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());
if (isCli) process.exitCode = main(process.argv.slice(2));
