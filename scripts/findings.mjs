#!/usr/bin/env node
// findings.mjs — validate Considered's JSON findings and convert them for CI.
//
//   node findings.mjs <findings.json | -> [--to json|sarif|github-review|markdown] [--fail-on-must-fix]
//
// Input is what `/ux-review --format json` and `/ux-audit --format json` write:
//   {
//     "tool": "considered", "command": "ux-review", "version": 1,
//     "base": "main",                                  // ux-review only
//     "findings": [{
//       "severity": "Blocker|Major|Minor|Polish",
//       "bucket": "must-fix|should-fix|nice-to-fix|pre-existing",   // ux-review; derived if missing
//       "file": "src/Invite.tsx", "line": 42,           // line optional (file-level finding)
//       "lens": "states|hierarchy|feedback|forms|navigation|data|copy|accessibility|responsive|design-system|flow|visual",
//       "element": "Send invite button", "issue": "…", "fix": "…"
//     }],
//     "notVerifiable": ["…"]
//   }
//
// --to sarif           SARIF 2.1.0 for github/codeql-action/upload-sarif (inline annotations)
// --to github-review   a pull request review body for `gh api …/pulls/N/reviews --input -`:
//                      inline comments for must-fix and should-fix findings that have a line
// --to markdown        a summary comment
// --fail-on-must-fix   exit 2 when any finding is must-fix (after applying review.block from
//                      .claude/considered.json when bucket is derived)
//
// Exit codes: 0 ok · 1 invalid input · 2 must-fix present (with --fail-on-must-fix)

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig } from './config.mjs';

const SEVERITIES = ['Blocker', 'Major', 'Minor', 'Polish'];
const BUCKETS = ['must-fix', 'should-fix', 'nice-to-fix', 'pre-existing'];
const SARIF_LEVEL = { Blocker: 'error', Major: 'error', Minor: 'warning', Polish: 'note' };

export function validate(doc) {
  const errors = [];
  if (!doc || typeof doc !== 'object') return ['not a JSON object'];
  if (doc.tool !== 'considered') errors.push('tool must be "considered"');
  if (!Array.isArray(doc.findings)) errors.push('findings must be an array');
  (doc.findings ?? []).forEach((f, i) => {
    const at = `findings[${i}]`;
    if (!SEVERITIES.includes(f.severity)) errors.push(`${at}.severity must be one of ${SEVERITIES.join(', ')}`);
    if (f.bucket !== undefined && !BUCKETS.includes(f.bucket)) errors.push(`${at}.bucket must be one of ${BUCKETS.join(', ')}`);
    if (typeof f.file !== 'string' || !f.file) errors.push(`${at}.file is required`);
    if (f.line !== undefined && !(Number.isInteger(f.line) && f.line > 0)) errors.push(`${at}.line must be a positive integer`);
    for (const k of ['issue', 'fix']) if (typeof f[k] !== 'string' || !f[k].trim()) errors.push(`${at}.${k} is required`);
  });
  return errors;
}

export function withBuckets(doc, block = ['Blocker', 'Major']) {
  return {
    ...doc,
    findings: doc.findings.map((f) => ({
      ...f,
      bucket: f.bucket ?? (block.includes(f.severity) ? 'must-fix' : f.severity === 'Polish' ? 'nice-to-fix' : 'should-fix'),
    })),
  };
}

const ruleId = (f) => `considered/${f.lens ?? 'ux'}/${f.severity.toLowerCase()}`;
const message = (f) => `${f.element ? `${f.element}: ` : ''}${f.issue}\nFix: ${f.fix}`;

export function toSarif(doc) {
  const rules = new Map();
  for (const f of doc.findings) {
    const id = ruleId(f);
    if (!rules.has(id)) {
      rules.set(id, {
        id,
        name: `${f.lens ?? 'ux'}-${f.severity}`.replace(/[^A-Za-z0-9]+/g, ''),
        shortDescription: { text: `${f.severity} ${f.lens ?? 'UX'} finding` },
        defaultConfiguration: { level: SARIF_LEVEL[f.severity] },
        properties: { tags: ['ux', f.lens ?? 'ux'] },
      });
    }
  }
  return {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [
      {
        tool: { driver: { name: 'Considered', informationUri: 'https://github.com/rommelocon/considered', rules: [...rules.values()] } },
        results: doc.findings
          .filter((f) => f.bucket !== 'pre-existing')
          .map((f) => ({
            ruleId: ruleId(f),
            level: SARIF_LEVEL[f.severity],
            message: { text: message(f) },
            locations: [
              {
                physicalLocation: {
                  artifactLocation: { uri: f.file.replace(/\\/g, '/') },
                  ...(f.line ? { region: { startLine: f.line } } : {}),
                },
              },
            ],
            properties: { severity: f.severity, bucket: f.bucket },
          })),
      },
    ],
  };
}

const count = (doc, b) => doc.findings.filter((f) => f.bucket === b).length;

export function toMarkdown(doc) {
  const out = [`## Considered — ${doc.command ?? 'UX'}${doc.base ? ` vs \`${doc.base}\`` : ''}`, ''];
  const sections = [['must-fix', 'Must fix'], ['should-fix', 'Should fix'], ['nice-to-fix', 'Nice to fix'], ['pre-existing', 'Pre-existing (not from this change)']];
  for (const [b, title] of sections) {
    const items = doc.findings.filter((f) => f.bucket === b);
    out.push(`### ${title} (${items.length})`);
    if (!items.length) out.push('None.');
    for (const f of items) out.push(`- \`${f.file}${f.line ? `:${f.line}` : ''}\` — **${f.severity}** — ${f.issue} — *${f.fix}*`);
    out.push('');
  }
  if (doc.notVerifiable?.length) out.push('### Not verifiable', ...doc.notVerifiable.map((n) => `- ${n}`), '');
  return out.join('\n');
}

export function toGithubReview(doc) {
  const inline = doc.findings.filter((f) => f.line && (f.bucket === 'must-fix' || f.bucket === 'should-fix'));
  const must = count(doc, 'must-fix');
  return {
    event: must > 0 ? 'REQUEST_CHANGES' : 'COMMENT',
    body: toMarkdown(doc),
    comments: inline.map((f) => ({
      path: f.file.replace(/\\/g, '/'),
      line: f.line,
      side: 'RIGHT',
      body: `**${f.bucket === 'must-fix' ? 'Must fix' : 'Should fix'} · ${f.severity}**${f.element ? ` — ${f.element}` : ''}\n\n${f.issue}\n\n**Fix:** ${f.fix}`,
    })),
  };
}

function main(argv) {
  let to = 'json';
  let failOnMust = false;
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--to') to = argv[++i];
    else if (argv[i] === '--fail-on-must-fix') failOnMust = true;
    else rest.push(argv[i]);
  }
  if (rest.length !== 1) {
    process.stderr.write('usage: findings.mjs <findings.json | -> [--to json|sarif|github-review|markdown] [--fail-on-must-fix]\n');
    return 1;
  }
  let doc;
  try {
    doc = JSON.parse(readFileSync(rest[0] === '-' ? 0 : rest[0], 'utf8'));
  } catch (e) {
    process.stderr.write(`findings: can't read JSON (${e.message})\n`);
    return 1;
  }
  const errors = validate(doc);
  if (errors.length) {
    process.stderr.write(`findings: invalid input\n${errors.map((e) => `  - ${e}`).join('\n')}\n`);
    return 1;
  }
  doc = withBuckets(doc, loadConfig().config.review.block);
  const render = { json: (d) => d, sarif: toSarif, 'github-review': toGithubReview, markdown: toMarkdown }[to];
  if (!render) {
    process.stderr.write(`findings: --to must be json, sarif, github-review or markdown\n`);
    return 1;
  }
  const out = render(doc);
  process.stdout.write((typeof out === 'string' ? out : JSON.stringify(out, null, 2)) + '\n');
  return failOnMust && count(doc, 'must-fix') > 0 ? 2 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
