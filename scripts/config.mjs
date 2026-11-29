// config.mjs — reads the project's Considered settings from .claude/considered.json.
//
//   {
//     "guardrails": true,                        // turn on the SessionStart + PostToolUse hooks (default false)
//     "review": {
//       "base": "develop",                       // /ux-review base branch (default: main, then master)
//       "block": ["Blocker", "Major"]            // severities that are Must fix / fail CI (default both)
//     },
//     "ignore": ["src/generated/**", "vendor/**"] // paths no command or hook reports on
//   }
//
// CLI: node config.mjs [root]   prints the effective config (defaults filled in) as JSON.

import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULTS = Object.freeze({
  guardrails: false,
  review: { base: null, block: ['Blocker', 'Major'] },
  ignore: [],
});

const SEVERITIES = ['Blocker', 'Major', 'Minor', 'Polish'];

export function loadConfig(root = process.cwd()) {
  const path = join(resolve(root), '.claude', 'considered.json');
  const config = structuredClone({ ...DEFAULTS, review: { ...DEFAULTS.review } });
  const problems = [];
  if (!existsSync(path)) return { config, path: null, problems };
  let raw;
  try {
    raw = JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    problems.push(`.claude/considered.json is not valid JSON (${e.message}); using defaults`);
    return { config, path, problems };
  }
  if (typeof raw.guardrails === 'boolean') config.guardrails = raw.guardrails;
  else if (raw.guardrails !== undefined) problems.push('guardrails must be true or false');
  if (raw.review?.base !== undefined) {
    if (typeof raw.review.base === 'string' && raw.review.base.trim()) config.review.base = raw.review.base.trim();
    else problems.push('review.base must be a branch name');
  }
  if (raw.review?.block !== undefined) {
    const ok = Array.isArray(raw.review.block) && raw.review.block.every((s) => SEVERITIES.includes(s));
    if (ok) config.review.block = raw.review.block;
    else problems.push(`review.block must be a list of ${SEVERITIES.join(', ')}`);
  }
  if (raw.ignore !== undefined) {
    if (Array.isArray(raw.ignore) && raw.ignore.every((g) => typeof g === 'string')) config.ignore = raw.ignore;
    else problems.push('ignore must be a list of path globs');
  }
  return { config, path, problems };
}

// Minimal glob: ** any depth, * within a segment, ? one char. Paths compared with forward slashes.
export function globToRegExp(glob) {
  let re = '^';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*') {
      if (glob[i + 1] === '*') {
        re += glob[i + 2] === '/' ? '(?:.*/)?' : '.*';
        i += glob[i + 2] === '/' ? 2 : 1;
      } else re += '[^/]*';
    } else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(re + '$');
}

export function isIgnored(filePath, config, root = process.cwd()) {
  const rel = relative(resolve(root), resolve(root, filePath)).replace(/\\/g, '/');
  return config.ignore.some((g) => globToRegExp(g).test(rel));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { config, path, problems } = loadConfig(process.argv[2] ?? process.cwd());
  process.stdout.write(JSON.stringify({ source: path ?? 'defaults', ...config, problems }, null, 2) + '\n');
}
