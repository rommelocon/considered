# Features (v1.0.0)

Everything Considered ships today. For what's next, see [roadmap.md](roadmap.md).

- [Commands](#commands) — the 7 you type
- [Skills](#skills) — the 13 that decide
- [Sub-agent](#sub-agent)
- [DESIGN.md](#designmd)
- [Severity scale](#severity-scale)
- [Configuration and guardrails](#configuration-and-guardrails)
- [Evals and tests](#evals-and-tests)
- [Install and invocation](#install-and-invocation)

---

## Commands

### `/restyle [file | folder | route]`
**When:** the UI works but looks like every other AI-built app.

- Diagnoses the target on 4 axes — **type, colour, space, finish** — and marks each value as a **decision** or a **default**, with `file:line` evidence.
- Ends the diagnosis with one sentence: *"This reads as ___ because ___."*
- Makes sure `DESIGN.md` exists and is complete; writes one from existing tokens plus a visual-character direction if there is none, and shows it before applying.
- Replaces every default with a DESIGN.md token, centralised in the project's token layer (CSS custom properties, Tailwind theme, etc.). Checks every named font actually loads.
- Checks contrast (text ≥ 4.5:1, large text and UI ≥ 3:1) with the bundled `scripts/contrast.mjs` and reports computed ratios, light and dark; also visible focus rings.
- Renders the page at 360, 375 and 1280 px, before and after, using a browser tool or `scripts/render-check.mjs`. It measures overflow, clipped text and numbers, small targets and small inputs with `scripts/layout-probe.js`, and hands back **paired before / after screenshots** per width (and per theme when DESIGN.md has dark values). When nothing can render the page, the hand-back says so under *Not verifiable*.
- **Presentation only.** Logic, data flow, props, routes, DOM order and copy meaning stay untouched; anything structural goes under *Out of scope*.
- Hands back: before → after table per axis, computed contrast, files changed, out of scope, how to see it, before / after screenshots, not verifiable.
- With no argument, finds the main UI entry points and confirms scope in one line first.

Skills: `design-system`, `visual-character`, `responsive`.

### `/ux-audit <file | URL | screenshot>`
**When:** on a screen already shipped, yours or anyone's.

- Accepts a source file (and the components it renders), a URL (rendered with a browser tool when available), or a screenshot.
- For URLs, and files with a dev server, it runs the rendered check at 360, 375 and 1280 px: a measured overflow probe plus screenshots, reported in a *Rendered* table.
- For screenshots, says what can't be verified from pixels (focus order, screen-reader labels, hover).
- Returns **Top 3** highest-impact fixes, then every finding as *severity · element · issue · fix*, then **what already works** so fixes don't undo it, then what wasn't verifiable.
- Asks for a target in one line if none was given.

Skills: `ux-auditor` in audit mode, pulling in `information-hierarchy`, `state-completeness`, `form-ux`, `feedback-affordance`, `responsive`, `accessibility`, `ux-copy` as the screen needs.

### `/ux-fix <file | folder | route | URL>`
**When:** you want the audit fixed, not listed.

- Maps the target to source: a URL or route is traced to its files in the project. A screenshot or a page outside the project can't be fixed, so it runs `/ux-audit` instead and says so.
- Audits silently with every lens, measuring contrast with `contrast.mjs` and layout with the rendered check.
- Fixes Blockers and Majors always, and Minors and Polish only when the change is local and safe. Reuses components and DESIGN.md tokens, makes no drive-by refactors, and keeps behaviour the same (a `<div onclick>` becomes a `<button>` with the same handler).
- Leaves open anything that needs a product decision, a backend change, a new dependency, a shared component's API, or a token DESIGN.md doesn't have yet.
- Re-verifies: computed contrast before → after, rendered 360 / 375 / 1280 px, and the project's own type-check, lint and tests. A fix that fails goes back to *Open*.
- Hands back: *Fixed* (finding · severity · change · `file:line`), *Verified*, *Open* (why, and what it needs), *Not verifiable*. Every finding lands in exactly one of Fixed or Open.
- Warns in one line when the target files have uncommitted changes.

Skills: `ux-auditor` (audit, then fix mode), plus the lenses it pulls in, `design-system` when values are needed, `ux-copy`, `accessibility`.

### `/ux-design <feature>`
**When:** before you build a new screen or feature.

- Reads DESIGN.md, README, specs, routes and components first; asks at most 3 questions (who, the one job, worst case) and only for what the project doesn't answer.
- Hands off to the `ux-designer` sub-agent, which returns the design package:
  - ASCII wireframe, desktop and ≤ 640 px if it differs
  - Action hierarchy (primary / secondary / tertiary)
  - Component spec — reuse vs new, props, tokens
  - State table — trigger, what the user sees, way out
  - Accessibility callouts
  - Open questions
- **Writes no code.** Ends with *"Say go to implement, or tell me what to change."*

### `/ux-review [base]`
**When:** on your diff, before you merge it.

- Base defaults to `git merge-base HEAD main`, falling back to `master`, then to the working-tree diff. Includes staged and unstaged changes.
- Keeps UI files only: web (`.tsx .jsx .vue .svelte .astro .html .css .scss`), native (`.swift`, Compose `.kt`, Flutter `.dart`, React Native, Android layouts) and string files and reads each in full, since a missing state lives outside the changed lines.
- Checks, in order: states, hierarchy, feedback & affordance, forms, copy (the `ux-copy` skill, string files included), accessibility (the `accessibility` skill), responsive, DESIGN.md token bypasses.
- Reports only what the diff adds or makes worse, as **must fix / should fix / nice to fix** with `path:line`; older problems go in a short *Pre-existing* list.
- When the diff touches layout and the screen can be rendered, runs the rendered check at 360, 375 and 1280 px. Overflow or a clipped figure that the diff introduces is a must fix.
- Tools: `git diff/merge-base/status/log`, `node` (for the bundled contrast and render scripts), `Read`, `Grep`, `Glob`. Edits nothing unless asked.
- **`--format json`** (also on `/ux-audit`): the final message is only a findings JSON. `scripts/findings.mjs` validates it and converts it to SARIF (code-scanning annotations), a GitHub pull request review with inline must/should-fix comments, or Markdown, and `--fail-on-must-fix` exits 2. A ready-to-copy workflow is in [`docs/examples/ux-review.yml`](examples/ux-review.yml).

### `/ux-flow <flow | starting route>`
**When:** a task spans several screens, such as sign-up, checkout or onboarding.

- Maps the flow from the code: file routes and router configs, every edge (`href`, `Link`, `navigate`/`redirect`, form actions, guards, `returnTo` params, state-driven steps), and where each step's state lives (URL, component, store, storage, server).
- Walks it in a browser when it can, pressing Back, refreshing and deep-linking at every step. Otherwise it judges from the code and says so.
- Checks entry points, return paths after detours, Back, refresh and new tab, escape, progress, error recovery, dead ends, the final irreversible step (review plus double-submit guard), session expiry mid-flow, and consistency.
- Severities: lost input on Back, a cart lost on a detour and dead-end error screens are Blockers.
- Hands back an ASCII map with broken edges marked, a per-step table (entry · state · Back · refresh · escape), findings placed *between* two screens with a fix, what works, and what wasn't verifiable. Edits nothing.

Skills: `state-completeness`, `form-ux`, `ux-copy`, `information-hierarchy` (per step), plus the rendered check when available.

### `/design-md [--check] [folder]`
**When:** at the start of a project, or when DESIGN.md and the code have drifted apart.

- **Write:** harvests what's already decided with `scripts/token-drift.mjs --harvest` (every custom property with its value and use count, hard-coded colours by count, Tailwind default-palette classes, token files it can't parse), marks each as kept or default, takes a direction from `visual-character`, and writes every DESIGN.md section with computed contrast and a Glossary.
- Touches **nothing but DESIGN.md**. The code changes needed to follow the doc are listed under *Next steps* and handed to `/restyle`.
- If DESIGN.md already exists, it switches to check and offers to fill missing sections. It never overwrites silently.
- **`--check`:** runs `token-drift.mjs`, which reports tokens in code but not in the doc, doc tokens never defined or never used, `var()`s with no definition, hard-coded colours grouped by value, and default-palette classes. It also reads unparsed token files by hand and re-computes the contrast claims in the doc. Exits 2 on drift. Reports only, and fixes nothing unless asked.

Skills: `design-system`, `visual-character`, `intent-discovery` (when the product isn't clear), `ux-copy` (Glossary).

---

## Skills

The commands run these on demand. Claude also loads them by itself whenever it touches UI.

| # | Skill | Covers | Hands back |
|---|---|---|---|
| 1 | **Intent Discovery** | Who is on the screen, the one job, the worst case. Answers from the project first, asks only gaps (≤ 3 questions, each with a best guess). | `Who / Job / Worst case`, each with its source |
| 2 | **Information Hierarchy** | Ranks actions primary / secondary / tertiary — exactly one primary per view. Ranks content 1–3, picks F / Z / single-column scanning, sets density from the user. | Squint test, heading outline, tabular numbers |
| 3 | **State Completeness** | Initial, loading, empty (first use / no results), error (recoverable / blocking), success, partial, offline, stale, permission-denied, overflow. | A state table; a missing code branch is a must fix. Plus **first run**: one step to value, sample data vs blank slate, checklists that disappear, no tour before the user has done anything |
| 4 | **Form UX** | Ask less, grouping, one column, visible labels, right input types and `autocomplete`, blur/submit validation, error summary, smart defaults, progressive disclosure, outcome-named submit. | Field-by-field rules |
| 5 | **Feedback & Affordance** | Response-time budget (< 100 ms → > 10 s), undo vs confirm vs typed confirm, clickable looks clickable, disabled has a reason, visible `:focus-visible`. | Per-control state checklist. Plus **motion**: what animates and what doesn't, a 3-step duration scale, enter/exit/move easing, reduced-motion fallbacks |
| 6 | **UX Auditor** | *Audit* mode: severity-ranked findings through every lens. *Fix* mode: fixes Blockers and Majors (and safe Minors/Polish) and maps each change to its finding. | Findings or fixed code + mapping |
| 7 | **Design System** | Finds or writes `DESIGN.md` (root or `docs/`) from tokens already in the code, completes missing sections, keeps code and doc names in sync. | A complete DESIGN.md. **Themes**: system + manual toggle without a flash, tokens only, contrast and a dark render (`render-check.mjs --scheme dark`) for both |
| 8 | **Visual Character** | Derives a look from the product's subject (3 nouns + 1 feeling + an outside reference). Decides type, colour, space, finish as tokens before markup. Fonts named only with how they load. Lists the generic-AI-app tells. | Character paragraph + token set, light and dark. **Dark derived, not inverted**: surfaces lift with elevation, accent and semantic colours desaturate and lighten |
| 9 | **Responsive** | What tables, amounts, inputs, touch targets, primary actions, bottom bars, nav, filters, modals and hover-only UI become under 640 px. `dvh`, safe areas, reduced motion. | 360 px checks |
| 10 | **Accessibility** | WCAG 2.2 AA: landmarks and heading outline, accessible names matching visible labels, native HTML before ARIA, keyboard paths with no traps, focus into and back out of dialogs, live regions for async results, colour never the only signal, reflow at 320 px, `prefers-reduced-motion`, 24 × 24 px targets (2.5.8). Contrast via `contrast.mjs`. Says what source can't prove. | Checklist; failures are Blockers |
| 11 | **UX Copy** | Actions named by outcome (verb + object, same verb from button to toast), errors as *what happened + what to do* with a real control, empty states by kind (first use / no results / done / no permission), success and loading text, one term per concept via a DESIGN.md **Glossary**, sentence case, second person, real plurals, no concatenated strings. Ships a grep for the usual suspects. | Before → after copy; severity table |
| 12 | **Navigation** | Top-level destinations from user jobs (≤ 7, named for what's there, ordered by use), ≤ 2 levels deep, current location with `aria-current` + a non-colour cue, breadcrumbs for deep records, `<title>` = `<h1>` = nav label, tabs/filters/sort/search/page/record in the URL with `replace` vs `push`, Back that restores the list. | Checklist |
| 13 | **Data Display** | Column order by rank, right-aligned tabular numbers with consistent units, no truncated figures, meaningful empty cells, default sort that answers the job, visible filters with "x of y" and Clear all, pagination vs infinite scroll, bulk actions with a count, chart-vs-table table, chart labelling, KPIs compared to a period, target or benchmark, dashboards built from decisions. | Checklist |

---

## Sub-agent

**`ux-designer`** — tools: `Read`, `Grep`, `Glob` only, so it can't write code.
Works through intent → hierarchy → forms → states → feedback → responsive → design-system, each constraining the next. Reuses existing components before inventing new ones. Uses real labels and example data in wireframes — no "Lorem ipsum", no "Button". Missing tokens become open questions, never invented values.

---

## DESIGN.md

One file at the project root (or `docs/DESIGN.md`) that holds every visual and interaction decision. Required sections:

Character · Type · Colour · Space · Finish · Components · Patterns · Don'ts

Rules: token names match between code and doc; a new value is added to DESIGN.md before it's used; hard-coded colours, font stacks and one-off spacing are review findings.

---

## Severity scale

The same scale across every command.

| Audit | Review | Means |
|---|---|---|
| Blocker | Must fix | Can't finish, data loss, inaccessible |
| Major | Must / should fix | Real friction or error risk, missing state |
| Minor | Should fix | Slows or confuses |
| Polish | Nice to fix | Works, but reads as a default |

---

## Configuration and guardrails

Optional `.claude/considered.json` (see the README for the table). `scripts/config.mjs` reads it, fills in defaults and reports invalid values.

- **`guardrails`** (opt-in): plugin hooks in `hooks/hooks.json`.
  - `SessionStart` adds DESIGN.md (root or `docs/`, up to 12k characters) to context, or says there is none and points to `/design-md`.
  - `PostToolUse` on `Edit|Write|MultiEdit` to UI files checks only the text the edit added. It reports raw colour literals outside token definitions, Tailwind default-palette classes, and font stacks whose first family DESIGN.md doesn't name.
  - The findings come back as context for Claude. They never block, and the hook exits silently on any error.
- **`review.base` / `review.block`:** `/ux-review`'s base branch and which severities are Must fix.
- **`ignore`:** globs respected by `/ux-review`, `token-drift.mjs` (so `/design-md --check`) and the guardrail hook.

---

## Evals and tests

- **Trigger evals:** 28 cases, a should-load and a should-not-load prompt for each of the 13 skills. They check each skill loads from its description alone, and stays out of near-miss prompts like a CLI table or a commit message.
- **Command evals:** `/ux-audit`, `/ux-fix`, `/ux-review`, `/restyle`, `/ux-design`, `/ux-flow` and `/design-md` run on **Ledgerly**, a small fixture app with planted problems. They're graded on report shape, tool use (e.g. contrast computed with the script, no edits from review commands) and a golden list of findings.
- **Script tests:** `node --test "scripts/test/*.test.mjs"` covers the contrast, render, token-drift, config and findings scripts and the guardrail hook.
- **CI:** `.github/workflows/evals.yml` runs the script tests on every change, and the evals too when `ANTHROPIC_API_KEY` is set. See [evals/README.md](../evals/README.md).

---

## Install and invocation

```bash
/plugin marketplace add rommelocon/considered
/plugin install considered@considered
```

Or for one session: `claude --plugin-dir ./considered`.
Commands run as `/restyle` or, when another plugin claims the name, `/considered:restyle`.
