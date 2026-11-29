# Roadmap

What was planned after v1.0.0, and the gap each item closes. Everything below shipped in **v1.1.0** (see [CHANGELOG.md](../CHANGELOG.md)); new items get added here first. Nothing here ships until it's in [features.md](features.md).

Priority:
- **Now** — closes a gap that makes v1.0.0 findings wrong or unverifiable.
- **Next** — a new capability people will reach for in the first month.
- **Later** — widens where Considered works.

Status: `planned` · `in progress` · `shipped`

---

## Now — make v1.0.0 findings verifiable

### Contrast checker script — `shipped`
**Gap:** `/restyle`, `design-system` and `visual-character` all require "verified contrast pairs", but nothing computes them. Claude estimates ratios by eye, which is how a 4.2:1 pair gets reported as passing.
**Ships as:** a small bundled script (`scripts/contrast.mjs`) that takes two colours (hex, rgb, oklch) and prints the WCAG ratio and pass/fail for text, large text and UI. Skills call it instead of estimating, and DESIGN.md records the computed number.

### Rendered checks at 360 / 375 px — `shipped`
**Gap:** `responsive` says "test at 360 px and 375 px" and `/restyle` says "the layout still holds at 375 px", but neither renders anything. Overflow and clipped numbers are only guessed from source.
**Ships as:** when a browser tool is available, `/restyle`, `/ux-audit <url>` and `/ux-review` open the page at 360, 375 and 1280 px, check `scrollWidth > clientWidth`, and attach screenshots. When none is available, the report says so under *Not verifiable*.

### Accessibility as its own skill — `shipped`
**Gap:** accessibility is one bullet line inside `ux-auditor`, `ux-review` and `ux-designer` — names, roles, focus, contrast, target size — with no rules behind it. It's the only Blocker category without a skill.
**Ships as:** an **Accessibility** skill: landmarks, heading outline, accessible names, ARIA only where native HTML can't, focus order and focus return after dialogs, keyboard traps, `prefers-reduced-motion`, live regions for async results, WCAG 2.2 target size (2.5.8). The other skills point at it instead of repeating a line.

### UX Copy as its own skill — `shipped`
**Gap:** copy rules are split across `state-completeness` (errors, empty), `form-ux` (labels, submit) and `ux-review` (one line). There's no single place for button verbs, terminology consistency, or tone.
**Ships as:** a **UX Copy** skill: outcome-named actions, error = what happened + what to do, empty states that name the next action, one term per concept (a glossary section in DESIGN.md), sentence case, no blame.

### Plugin evals — `shipped`
**Gap:** skills trigger from their `description` alone. Nothing checks that `form-ux` loads on a settings page or that `responsive` doesn't load on a CLI.
**Ships as:** a `claude plugin eval` suite per skill — should-trigger and should-not-trigger prompts — plus golden outputs for each command on a fixture app (`evals/fixtures/`), run in CI on every change.

---

## Next — new commands and skills

### `/ux-fix <file | URL>` — `shipped`
**Gap:** `ux-auditor` already has a *fix* mode, but no command exposes it. Today you run `/ux-audit`, then ask in prose for the fixes.
**Ships as:** a command that runs fix mode: fixes Blockers and Majors, safe Minors and Polish, returns the changes mapped to findings and lists what's left open with why.

### `/design-md` — `shipped`
**Gap:** the only way to create DESIGN.md on purpose is `/restyle`, which also changes your code. Teams starting a new project want the file first.
**Ships as:** a command that harvests tokens, runs `visual-character`, and writes DESIGN.md without touching components. With `--check`, it reports drift instead: tokens in code but not in the doc, doc tokens unused in code, hard-coded values that bypass both.

### `/ux-flow <flow>` — `shipped`
**Gap:** every command looks at one screen or one diff. Many of the worst problems live between screens: a lost form on back-navigation, a dead end after an error, a sign-up with no way back to the cart.
**Ships as:** a command that maps a multi-screen flow (sign-up, checkout, onboarding) from routes and links, then checks entry points, back/escape on every step, state carried between steps, progress, and recovery from each error.

### Navigation & IA skill — `shipped`
**Gap:** `responsive` decides tab bar vs menu, but nothing decides what goes in the nav, how deep it goes, or how a user knows where they are.
**Ships as:** a **Navigation** skill: top-level destinations from user jobs, ≤ 2 levels deep where possible, current-location indicators, breadcrumbs for deep records, deep-linkable state (filters, tabs in the URL), consistent page titles.

### Data-dense screens skill — `shipped`
**Gap:** dashboards, admin tables and reports are the most common AI-built screens and get the least guidance — only a mobile-table row in `responsive`.
**Ships as:** a **Data Display** skill: table column order by rank, sort/filter/pagination conventions, number formatting and alignment, bulk actions with selection count, chart vs table choice, KPI tiles that say compared to what.

### Theming & dark mode — `shipped`
**Gap:** DESIGN.md asks for "light and dark values" but nothing explains how to derive dark from light, or checks that dark mode was actually built.
**Ships as:** rules in `visual-character` and `design-system` for deriving a dark ramp (lift surfaces, don't invert; desaturate the accent), `prefers-color-scheme` plus a manual toggle, and a contrast check run on both themes.

### Motion — `shipped`
**Gap:** "motion with a purpose" is one cell in a table. There's no duration scale, no easing guidance, no list of what should move.
**Ships as:** a Motion section in `feedback-affordance` and DESIGN.md: a 3-step duration scale, enter vs exit easing, what animates (state change, spatial continuity) and what doesn't (page load decoration), reduced-motion fallbacks.

### Onboarding & first-run — `shipped`
**Gap:** `state-completeness` covers an empty list, not an empty product. First-run is where most users leave.
**Ships as:** rules for first-run screens: one setup step that gets to value, sample data vs blank slate, checklists that disappear, no product tour before the user has done anything.

---

## Later — wider reach

### Hooks for automatic guardrails — `shipped`
**Gap:** skills only apply when Claude remembers to load them. A hard-coded `#3b82f6` written mid-session is caught at review, not when it's typed.
**Ships as:** opt-in plugin hooks: a `SessionStart` hook that loads DESIGN.md into context when it exists, and a `PostToolUse` hook on edits to UI files that flags raw hex colours, framework palette classes (`gray-*`, `blue-500`) and font stacks not in DESIGN.md.

### CI and pull request output — `shipped`
**Gap:** `/ux-review` output lives in the terminal. Teams want it on the pull request.
**Ships as:** `--format json` and `--format sarif` on `/ux-review` and `/ux-audit`, and a sample GitHub Actions workflow that posts must-fix findings as inline review comments and fails the check on any must fix.

### Before / after visual diff — `shipped`
**Gap:** `/restyle` hands back a table of values. A reviewer has to imagine what changed.
**Ships as:** paired screenshots at mobile and desktop width, before and after, when a browser tool is available.

### Native platforms — `shipped`
**Gap:** `responsive`, `form-ux` and the review file filter assume the web (`px`, `inputmode`, `.tsx`). React Native, SwiftUI, Jetpack Compose and Flutter projects get web advice.
**Ships as:** platform notes per skill (points vs px, safe areas, platform input types, HIG and Material conventions where they differ), and `/ux-review` file filters for `.swift`, `.kt`, `.dart` and React Native.

### Internationalisation & RTL — `shipped`
**Gap:** RTL text is one word in the overflow row of `state-completeness`.
**Ships as:** checks for logical CSS properties (`margin-inline-start`), 30–40 % text expansion, locale-aware number, date and currency formatting, mirrored icons, and strings kept out of components.

### Configurable base branch and severity — `shipped`
**Gap:** `/ux-review` assumes `main` then `master`. Teams on `develop` or trunk with release branches have to pass the base every time, and can't tune what blocks merge.
**Ships as:** a `considered` section in DESIGN.md (or `.claude/considered.json`) for base branch, which severities block, and ignored paths (generated code, vendored UI kits).

---

## Housekeeping — done in v1.1.0

- `CHANGELOG.md` and semantic version bumps in `.claude-plugin/plugin.json` per release.
- `CONTRIBUTING.md`: how to add a skill (frontmatter, description that triggers, a Checks list, an eval).
- An example DESIGN.md in `docs/examples/` so people can see the finished shape before running `/restyle`.
