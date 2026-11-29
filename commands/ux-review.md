---
description: A UX pass on your current diff before merge — state gaps, hierarchy, affordance, copy. Must fix / should fix / nice to fix, with file and line.
argument-hint: "[base branch or ref] [--format json]"
allowed-tools: Bash(git diff:*), Bash(git merge-base:*), Bash(git status:*), Bash(git log:*), Bash(node:*), Read, Grep, Glob
---

# /ux-review

**When:** on your diff, before you merge it.

## Steps

0. **Read the project's settings:** `node "${CLAUDE_PLUGIN_ROOT}/scripts/config.mjs"` prints `.claude/considered.json` with the defaults filled in: `review.base`, `review.block`, `ignore`. Mention any `problems` it reports in one line.

1. **Get the diff.** Base = `$ARGUMENTS` without any `--format …` flag, if given, otherwise `review.base` from the settings, otherwise `git merge-base HEAD main` (fall back to `master`, then to the working-tree diff `git diff HEAD`). Include unstaged and staged changes.

2. **Drop ignored paths** (the settings' `ignore` globs: generated code, vendored UI kits), then **keep the UI files only:** components, pages, templates, styles, copy/i18n files (web: `.tsx .jsx .vue .svelte .astro .html .css .scss`; native: `.swift` SwiftUI views, `.kt` Compose files (`@Composable`), `.dart` Flutter widgets, React Native `.tsx/.jsx`, plus `.xml` Android layouts and `.xcstrings`/`strings.xml`/`.arb` string files). If there are none, say "No UI in this diff" and stop.
   For native files, apply the platform notes in `responsive`, `form-ux` and `accessibility` (points vs px, safe areas, platform input types, HIG vs Material) instead of web advice. The rendered check is web-only, so list native layout under *Not verifiable* unless a simulator screenshot is available.

3. **Read each changed file in full** — a missing state lives outside the changed lines.

4. **Check, in this order**, loading the matching skill for each:
   - **States** — `state-completeness`
   - **Hierarchy** — `information-hierarchy`
   - **Feedback & affordance** — `feedback-affordance`
   - **Forms** — `form-ux` (only if the diff has inputs)
   - **Navigation** — `navigation` (only if the diff touches nav, routes, tabs, filters or page titles)
   - **Data display** — `data-display` (only if the diff touches tables, charts, KPIs or bulk actions)
   - **Copy** — `ux-copy` (on every string the diff adds or changes, including string/i18n files; new terms checked against the DESIGN.md Glossary)
   - **Accessibility** — `accessibility` (run `node "${CLAUDE_PLUGIN_ROOT}/scripts/contrast.mjs"` on any colour pair the diff adds or changes and quote the ratio; a new dialog, menu or custom widget gets the full focus and keyboard check)
   - **Responsive** — `responsive` (only if the diff touches layout). If it does and the changed screen can be rendered (a running dev server, or a browser tool), run the `responsive` *Rendered check* at 360, 375 and 1280 px on the routes the diff changes. Overflow or a clipped figure that this diff introduces is a **Must fix**. If it can't be rendered, list it under *Not verifiable*.
   - **DESIGN.md** — new hard-coded colours, fonts or spacing that bypass tokens

5. **Report only on what the diff adds or makes worse.** Put problems that were already there in a short "Pre-existing" list at the end.

```
# UX review — <branch> vs <base>

## Must fix (blocks merge)
- `path:line` — issue — fix

## Should fix
- `path:line` — issue — fix

## Nice to fix
- `path:line` — issue — fix

## Pre-existing (not from this diff)
- ...

## Not verifiable
- ...
```

Bucket by severity (the `ux-auditor` scale): a finding is **Must fix** when its severity is in `review.block` (default: Blocker and Major, meaning a user gets stuck, loses data, can't use it with a keyboard or screen reader, a state is missing, or real error risk). The rest of Blocker/Major/Minor is **Should fix** (real friction, a token bypassed), and Polish is **Nice to fix**. If `review.block` is narrower (e.g. only Blocker), say so in the report's first line. If a section is empty, write "None." Don't edit files unless asked.

## `--format json` (for CI)
When `$ARGUMENTS` contains `--format json`, do the same review, but make your **final message only this JSON**: no prose and no code fence.
```
{"tool":"considered","command":"ux-review","version":1,"base":"<base>",
 "findings":[{"severity":"Blocker|Major|Minor|Polish","bucket":"must-fix|should-fix|nice-to-fix|pre-existing",
   "file":"path/from/repo/root","line":42,"lens":"states|hierarchy|feedback|forms|navigation|data|copy|accessibility|responsive|design-system",
   "element":"…","issue":"…","fix":"…"}],
 "notVerifiable":["…"]}
```
Use repo-relative paths and the line in the **new** version of the file. Every finding needs severity, file, issue and fix. CI validates the JSON with `scripts/findings.mjs` and fails the run if it's malformed. CI turns this into SARIF or a pull request review with `scripts/findings.mjs --to sarif|github-review` (see `docs/examples/ux-review.yml`).
