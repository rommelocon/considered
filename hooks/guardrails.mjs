#!/usr/bin/env node
// guardrails.mjs — Considered's opt-in hooks. Off unless .claude/considered.json has "guardrails": true.
//
//   SessionStart  → adds DESIGN.md (root or docs/) to Claude's context, so every session starts from it.
//   PostToolUse   → after an Edit / Write / MultiEdit to a UI file, flags what the edit introduced:
//                   raw colour literals outside token definitions, Tailwind default-palette classes,
//                   and font-family stacks whose first family DESIGN.md doesn't name.
//
// Never blocks: findings come back as additionalContext for Claude to act on. Any error exits 0
// silently, so a broken hook never gets in the way of work.

import { readFileSync, existsSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { loadConfig, isIgnored } from '../scripts/config.mjs';
import { CODE_EXT, COLOR_RE, PALETTE_RE, DEF_RE } from '../scripts/token-drift.mjs';

const MAX_DOC = 12000;

function readStdin() {
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}');
  } catch {
    return {};
  }
}

function findDesign(root) {
  return [join(root, 'DESIGN.md'), join(root, 'docs', 'DESIGN.md')].find((p) => existsSync(p)) ?? null;
}

function respond(event, additionalContext) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext } }));
}

export function sessionStart(root) {
  const path = findDesign(root);
  if (!path) return 'Considered guardrails are on, but this project has no DESIGN.md yet. Before writing UI, run /design-md (or the design-system skill) to create one.';
  let doc = readFileSync(path, 'utf8');
  const truncated = doc.length > MAX_DOC;
  if (truncated) doc = doc.slice(0, MAX_DOC);
  return `DESIGN.md for this project (${path.slice(root.length + 1).replace(/\\/g, '/')}) — follow it for every UI change; propose an edit to it rather than overruling it.${truncated ? ' (Truncated; read the file for the rest.)' : ''}\n\n${doc}`;
}

// The text the edit added. Only that is checked, so pre-existing problems aren't re-reported on every edit.
function addedText(toolName, input) {
  if (toolName === 'Write') return input.content ?? '';
  if (toolName === 'Edit') return input.new_string ?? '';
  if (toolName === 'MultiEdit') return (input.edits ?? []).map((e) => e.new_string ?? '').join('\n');
  return '';
}

export function checkEdit(text, designDoc) {
  const findings = [];
  const docLower = (designDoc ?? '').toLowerCase();
  text.split(/\r?\n/).forEach((line, i) => {
    const n = i + 1;
    const isDefinition = [...line.matchAll(DEF_RE)].length > 0;
    if (!isDefinition) {
      for (const m of line.matchAll(COLOR_RE)) findings.push({ n, kind: 'colour', value: m[0] });
    }
    for (const m of line.matchAll(PALETTE_RE)) findings.push({ n, kind: 'palette', value: m[0] });
    const font = line.match(/font-family\s*:\s*([^;}"']+|["'][^"']+["'][^;}]*)/i) ?? line.match(/fontFamily\s*:\s*["'`]([^"'`]+)/);
    if (font && !isDefinition) {
      const first = font[1].split(',')[0].trim().replace(/^["']|["']$/g, '');
      const generic = /^(inherit|initial|unset|serif|sans-serif|monospace|system-ui|var\()/i.test(first);
      if (!generic && !docLower.includes(first.toLowerCase())) findings.push({ n, kind: 'font', value: first });
    }
  });
  return findings;
}

export function postToolUse(root, payload, config) {
  const toolName = payload.tool_name;
  const input = payload.tool_input ?? {};
  const file = input.file_path ?? '';
  if (!file || !CODE_EXT.has(extname(file).toLowerCase())) return null;
  if (isIgnored(file, config, root)) return null;
  const designPath = findDesign(root);
  if (designPath && resolve(file) === resolve(designPath)) return null;
  const findings = checkEdit(addedText(toolName, input), designPath ? readFileSync(designPath, 'utf8') : '');
  if (findings.length === 0) return null;

  const label = { colour: 'raw colour', palette: 'framework palette class', font: 'font not in DESIGN.md' };
  const lines = findings.slice(0, 12).map((f) => `- ${label[f.kind]}: \`${f.value}\` (line ${f.n} of the inserted text)`);
  if (findings.length > 12) lines.push(`- … ${findings.length - 12} more`);
  return [
    `Considered guardrails: this edit to ${file.replace(/\\/g, '/')} bypasses DESIGN.md.`,
    ...lines,
    designPath
      ? 'Use the DESIGN.md token instead (var(--…) / the theme key). If no token fits, add one to DESIGN.md first, then use it.'
      : 'There is no DESIGN.md yet — run /design-md so these values become named tokens.',
  ].join('\n');
}

function main() {
  const payload = readStdin();
  const root = payload.cwd ?? process.cwd();
  const { config } = loadConfig(root);
  if (!config.guardrails && process.env.CONSIDERED_GUARDRAILS !== '1') return;
  const event = payload.hook_event_name;
  if (event === 'SessionStart') respond('SessionStart', sessionStart(root));
  else if (event === 'PostToolUse') {
    const ctx = postToolUse(root, payload, config);
    if (ctx) respond('PostToolUse', ctx);
  }
}

if (process.argv[1] && resolve(process.argv[1]).endsWith('guardrails.mjs')) {
  try {
    main();
  } catch {
    // never get in the way
  }
}
