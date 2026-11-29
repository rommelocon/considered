#!/usr/bin/env node
// token-drift.mjs — compare DESIGN.md with the tokens and literal values actually in the code.
//
//   node token-drift.mjs [root] [--design <path>] [--json] [--limit <n>]
//   node token-drift.mjs [root] --harvest [--json]    inventory only, no DESIGN.md needed
//
// root defaults to the current directory; DESIGN.md is looked for at <root>/DESIGN.md, then
// <root>/docs/DESIGN.md. Reports:
//
//   inCodeNotDoc      custom properties defined in code that DESIGN.md never names
//   inDocNotCode      tokens DESIGN.md names that no code defines
//   docTokensUnused   tokens DESIGN.md names that are defined but never used via var()
//   usedUndefined     var(--x) with no definition anywhere (a bug, not just drift)
//   hardcoded         colour literals outside token definitions, grouped by value, with locations
//   frameworkPalette  Tailwind default-palette classes (bg-gray-500, text-blue-600 …)
//   notParsed         token sources this script can't read (tailwind.config.*, theme files)
//
// Custom properties (--name) cover plain CSS, Tailwind v4 @theme, and most token layers.
// Tailwind v3 config objects and JS theme files are listed under notParsed for a human read.
//
// --harvest lists every token (value, where defined, how often used), hard-coded colours and
// framework palette classes, for writing a first DESIGN.md.
//
// Exit codes: 0 no drift (or harvest done) · 1 bad input / no DESIGN.md · 2 drift found.

import { readdir, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative, resolve, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig, isIgnored } from './config.mjs';

export const CODE_EXT = new Set(['.css', '.scss', '.sass', '.less', '.html', '.vue', '.svelte', '.astro', '.jsx', '.tsx', '.js', '.ts', '.mjs', '.mdx']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', '.next', '.nuxt', '.svelte-kit', '.astro', 'coverage', 'vendor', '.turbo', '.cache', 'storybook-static']);
const PALETTE = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
export const PALETTE_RE = new RegExp(`\\b(?:bg|text|border|ring|outline|fill|stroke|from|via|to|divide|placeholder|accent|caret|decoration|shadow)-(?:${PALETTE})-(?:50|[1-9]00|950)\\b`, 'g');
export const DEF_RE = /(--[A-Za-z0-9_-]+)\s*:\s*([^;}{]*)/g;
const USE_RE = /var\(\s*(--[A-Za-z0-9_-]+)/g;
export const COLOR_RE = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\([^)]*\)/g;
const DOC_TOKEN_RE = /(?<![A-Za-z0-9_-])(--[A-Za-z][A-Za-z0-9_-]*)/g;

function fail(msg) {
  process.stderr.write(`token-drift: ${msg}\n`);
  process.exit(1);
}

function parseArgs(argv) {
  const o = { root: '.', design: null, json: false, limit: 20, harvest: false };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--design') o.design = argv[++i];
    else if (a === '--json') o.json = true;
    else if (a === '--harvest') o.harvest = true;
    else if (a === '--limit') o.limit = Number(argv[++i]);
    else if (a === '-h' || a === '--help') {
      process.stdout.write('usage: token-drift.mjs [root] [--design DESIGN.md | --harvest] [--json] [--limit n]\n');
      process.exit(0);
    } else rest.push(a);
  }
  if (rest.length > 1) fail('give at most one root folder');
  if (rest[0]) o.root = rest[0];
  return o;
}

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.name !== '.storybook') {
      if (entry.isDirectory()) continue;
    }
    const p = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(p);
    } else if (entry.isFile()) yield p;
  }
}

const isMinified = (text) => text.length > 2000 && text.split('\n').length < 5;

export async function analyse(rootArg, designArg, { harvest = false } = {}) {
  const root = resolve(rootArg);
  if (!existsSync(root) || !(await stat(root)).isDirectory()) throw new Error(`not a folder: ${rootArg}`);
  const designPath = designArg
    ? resolve(designArg)
    : [join(root, 'DESIGN.md'), join(root, 'docs', 'DESIGN.md')].find((p) => existsSync(p));
  if (!harvest && (!designPath || !existsSync(designPath))) throw new Error('no DESIGN.md found (looked in ./ and docs/) — run /design-md to write one');

  const defined = new Map(); // token -> [loc]
  const values = new Map(); // token -> first value seen
  const used = new Map();
  const hardcoded = new Map(); // value -> [loc]
  const framework = new Map(); // class -> [loc]
  const notParsed = [];
  const { config } = loadConfig(root); // .claude/considered.json "ignore" globs

  for await (const file of walk(root)) {
    const name = basename(file);
    const rel = relative(root, file).replace(/\\/g, '/');
    if (isIgnored(rel, config, root)) continue;
    if (/^tailwind\.config\.|^theme\.(js|ts|mjs|cjs)$|tokens?\.(js|ts|json)$/.test(name)) notParsed.push(rel);
    if (!CODE_EXT.has(extname(file)) || resolve(file) === designPath) continue;
    const text = await readFile(file, 'utf8');
    if (isMinified(text)) continue;
    const lines = text.split(/\r?\n/);
    lines.forEach((line, i) => {
      const loc = `${rel}:${i + 1}`;
      const defMatches = [...line.matchAll(DEF_RE)];
      for (const m of defMatches) if (!values.has(m[1])) values.set(m[1], m[2].trim());
      const defsHere = defMatches.map((m) => m[1]);
      for (const t of defsHere) (defined.get(t) ?? defined.set(t, []).get(t)).push(loc);
      for (const m of line.matchAll(USE_RE)) (used.get(m[1]) ?? used.set(m[1], []).get(m[1])).push(loc);
      // literals on a line that defines a token are the token's value — that's the point of tokens
      if (defsHere.length === 0) {
        for (const m of line.matchAll(COLOR_RE)) {
          const v = m[0].toLowerCase().replace(/\s+/g, ' ');
          (hardcoded.get(v) ?? hardcoded.set(v, []).get(v)).push(loc);
        }
      }
      for (const m of line.matchAll(PALETTE_RE)) (framework.get(m[0]) ?? framework.set(m[0], []).get(m[0])).push(loc);
    });
  }

  const sortByCount = (map) =>
    [...map.entries()].sort((a, b) => b[1].length - a[1].length).map(([value, locs]) => ({ value, count: locs.length, locations: locs }));

  if (harvest) {
    return {
      root,
      harvest: true,
      tokens: [...defined.keys()].sort().map((t) => ({ token: t, value: values.get(t), definedAt: defined.get(t), uses: used.get(t)?.length ?? 0 })),
      usedUndefined: [...used.keys()].filter((t) => !defined.has(t)).sort().map((t) => ({ token: t, usedAt: used.get(t)[0] })),
      hardcoded: sortByCount(hardcoded),
      frameworkPalette: sortByCount(framework),
      notParsed,
    };
  }

  const doc = await readFile(designPath, 'utf8');
  const docTokens = new Set([...doc.matchAll(DOC_TOKEN_RE)].map((m) => m[1]));

  const report = {
    root,
    design: relative(root, designPath).replace(/\\/g, '/') || designPath,
    counts: { definedInCode: defined.size, namedInDoc: docTokens.size, used: used.size },
    inCodeNotDoc: [...defined.keys()].filter((t) => !docTokens.has(t)).sort().map((t) => ({ token: t, definedAt: defined.get(t)[0] })),
    inDocNotCode: [...docTokens].filter((t) => !defined.has(t)).sort(),
    docTokensUnused: [...docTokens].filter((t) => defined.has(t) && !used.has(t)).sort(),
    usedUndefined: [...used.keys()].filter((t) => !defined.has(t)).sort().map((t) => ({ token: t, usedAt: used.get(t)[0] })),
    hardcoded: sortByCount(hardcoded),
    frameworkPalette: sortByCount(framework),
    notParsed,
  };
  report.drift =
    report.inCodeNotDoc.length + report.inDocNotCode.length + report.docTokensUnused.length +
    report.usedUndefined.length + report.hardcoded.length + report.frameworkPalette.length > 0;
  return report;
}

function printHarvest(r, limit) {
  const out = [`Tokens defined in code (${r.tokens.length})`];
  r.tokens.forEach((t) => out.push(`  ${t.token}: ${t.value}  (${t.definedAt[0]}; used ×${t.uses})`));
  out.push(`\nHard-coded colours (${r.hardcoded.length})`);
  r.hardcoded.slice(0, limit).forEach((h) => out.push(`  ${h.value} ×${h.count}  ${h.locations.slice(0, 3).join(', ')}${h.count > 3 ? ', …' : ''}`));
  out.push(`\nFramework default palette classes (${r.frameworkPalette.length})`);
  r.frameworkPalette.slice(0, limit).forEach((h) => out.push(`  ${h.value} ×${h.count}`));
  if (r.notParsed.length) out.push('\nToken sources not parsed — read these by hand', ...r.notParsed.map((p) => `  ${p}`));
  process.stdout.write(out.join('\n') + '\n');
}

function printText(r, limit) {
  const out = [];
  const head = (title, n) => out.push(`\n${title} (${n})`);
  const more = (n) => n > limit && out.push(`  … ${n - limit} more (--json for all)`);
  out.push(`DESIGN.md: ${r.design}   tokens defined in code: ${r.counts.definedInCode} · named in doc: ${r.counts.namedInDoc}`);
  head('In code, not in DESIGN.md', r.inCodeNotDoc.length);
  r.inCodeNotDoc.slice(0, limit).forEach((t) => out.push(`  ${t.token}  ${t.definedAt}`));
  more(r.inCodeNotDoc.length);
  head('In DESIGN.md, not defined in code', r.inDocNotCode.length);
  r.inDocNotCode.slice(0, limit).forEach((t) => out.push(`  ${t}`));
  more(r.inDocNotCode.length);
  head('In DESIGN.md and defined, but never used', r.docTokensUnused.length);
  r.docTokensUnused.slice(0, limit).forEach((t) => out.push(`  ${t}`));
  more(r.docTokensUnused.length);
  head('Used but never defined (bug)', r.usedUndefined.length);
  r.usedUndefined.slice(0, limit).forEach((t) => out.push(`  ${t.token}  ${t.usedAt}`));
  more(r.usedUndefined.length);
  head('Hard-coded colours (bypass both)', r.hardcoded.length);
  r.hardcoded.slice(0, limit).forEach((h) => out.push(`  ${h.value} ×${h.count}  ${h.locations.slice(0, 3).join(', ')}${h.count > 3 ? ', …' : ''}`));
  more(r.hardcoded.length);
  head('Framework default palette classes', r.frameworkPalette.length);
  r.frameworkPalette.slice(0, limit).forEach((h) => out.push(`  ${h.value} ×${h.count}  ${h.locations.slice(0, 3).join(', ')}${h.count > 3 ? ', …' : ''}`));
  more(r.frameworkPalette.length);
  if (r.notParsed.length) {
    head('Token sources not parsed — read these by hand', r.notParsed.length);
    r.notParsed.forEach((p) => out.push(`  ${p}`));
  }
  out.push(`\n${r.drift ? 'Drift found.' : 'No drift.'}`);
  process.stdout.write(out.join('\n') + '\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const o = parseArgs(process.argv.slice(2));
  analyse(o.root, o.design, { harvest: o.harvest })
    .then((r) => {
      if (o.json) process.stdout.write(JSON.stringify(r, null, 2) + '\n');
      else if (r.harvest) printHarvest(r, o.limit);
      else printText(r, o.limit);
      process.exit(r.drift ? 2 : 0);
    })
    .catch((e) => fail(e.message));
}
