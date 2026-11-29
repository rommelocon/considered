<p align="center"><img src="assets/mark.svg" width="64" alt=""></p>

<h1 align="center">Considered</h1>
<p align="center"><b>7 commands you type. 13 skills that decide.</b><br>UX that was decided, not defaulted. A Claude Code plugin.</p>

---

## The 7 commands

| Command | What it does | When |
|---|---|---|
| **`/restyle`** | Reads the screen axis by axis (type, colour, space, finish) and says what's a decision and what's a default. Then applies your DESIGN.md, writing one first if you have none, and hands back the before and after. Logic and structure stay untouched. | The UI works but looks like every other AI-built app. |
| **`/ux-audit <file\|url\|screenshot>`** | Issues ranked by severity, each tied to a specific element with a fix you can apply, the top three first, and what already works. | On a screen already shipped, yours or anyone's. |
| **`/ux-fix <file\|folder\|route\|url>`** | The audit, then the fixes: Blockers and Majors always, Minors and Polish when local and safe. Every change is mapped to its finding and re-verified (contrast, rendered widths, your tests). Anything that needs a product decision or a backend change is listed as open, with why. | When you want the audit fixed, not listed. |
| **`/ux-design <feature>`** | Asks who the screen is for and what can go wrong, but only if your project doesn't already say. Then gives you a wireframe, the component spec, every state the screen can be in, and the accessibility callouts, via the `ux-designer` sub-agent. No code until you say go. | Before you build a new screen or feature. |
| **`/ux-review [base]`** | Reads the UI files in your diff and checks states, hierarchy, feedback, forms, copy and accessibility. Findings come as must fix, should fix and nice to fix, each with its file and line. | On your diff, before you merge it. |
| **`/ux-flow <flow>`** | Maps a multi-screen flow (sign-up, checkout, onboarding) from routes and links, then checks what breaks between screens: entry points, return paths, Back and refresh, escape, progress, recovery from every error, dead ends. | When a task spans more than one screen. |
| **`/design-md [--check]`** | Writes DESIGN.md from the tokens already in your code plus a direction for the product, without touching a component. With `--check`, it reports drift instead: tokens in code but not in the doc, doc tokens never used, hard-coded colours that bypass both, and contrast claims that are out of date. | At the start of a project, or when the doc and the code have drifted apart. |

## The 13 skills underneath

The commands run them on demand. Claude also loads them by itself whenever it touches UI.

1. **Intent Discovery.** Forces the who / what / worst-case questions before a single line of UI is written.
2. **Information Hierarchy.** Ranks actions primary / secondary / tertiary and enforces scanning patterns and density.
3. **State Completeness.** Loading, empty, error, success, plus partial and offline where they apply.
4. **Form UX.** Field grouping, label placement, validation strategy, smart defaults, progressive disclosure.
5. **Feedback & Affordance.** Feedback under 100 ms, confirmation on destructive actions, clickable looks clickable.
6. **UX Auditor.** "Audit" returns a severity-ranked fix list; "fix" returns the fixed code with the findings it addresses.
7. **Design System.** Makes sure DESIGN.md exists and is complete before the first screen, then every screen and session follows it.
8. **Visual Character.** A look taken from what your product is about, with a font that actually loads. Decided as tokens before the markup, never the framework palette.
9. **Responsive.** What tables, amounts, inputs, touch targets and bottom bars become under 640 px.
10. **Accessibility.** Landmarks, accessible names, native HTML before ARIA, focus that returns after dialogs, live regions, reduced motion, computed contrast, 24 px targets.
11. **UX Copy.** Actions named by outcome, errors that say what happened and what to do, empty states that name the next step, one term per concept, sentence case.
12. **Navigation.** What goes in the nav and how deep it goes, where you are (current item, breadcrumbs, titles that agree), and filters, tabs and records in the URL.
13. **Data Display.** Tables ordered by rank with numbers that line up, visible filters with "x of y", bulk actions with a selection count, chart vs table, KPIs compared to something.

## Install

From GitHub:

```bash
/plugin marketplace add rommelocon/considered
/plugin install considered@considered
```

From a local clone, use `./considered` in place of `rommelocon/considered`.

Or for one session without installing:

```bash
claude --plugin-dir ./considered
```

Commands work as `/restyle` or, if another plugin uses the same name, `/considered:restyle`.

## Configuration (optional)

`.claude/considered.json` in your project:

```json
{
  "guardrails": true,
  "review": { "base": "develop", "block": ["Blocker"] },
  "ignore": ["src/generated/**", "vendor/**"]
}
```

| Key | Default | What it does |
|---|---|---|
| `guardrails` | `false` | Turns on the hooks. At session start DESIGN.md is loaded into context, and after every edit to a UI file Claude is told about raw colours, `gray-*`/`blue-500`-style palette classes and fonts DESIGN.md doesn't name. They never block. `CONSIDERED_GUARDRAILS=1` turns them on for one session. |
| `review.base` | `main`, then `master` | The branch `/ux-review` compares against. |
| `review.block` | `["Blocker", "Major"]` | Which severities count as **Must fix** in `/ux-review`. |
| `ignore` | none | Path globs no command, script or hook reports on: generated code, vendored UI kits. |

`node scripts/config.mjs` prints the effective settings and flags invalid values.

## Layout

```
considered/
├── .claude-plugin/
│   ├── plugin.json
│   └── marketplace.json
├── commands/         restyle · ux-audit · ux-fix · ux-design · ux-review · ux-flow · design-md
├── agents/           ux-designer
├── skills/           the 13 skills, one SKILL.md each
├── hooks/            hooks.json · guardrails.mjs (opt-in)
├── scripts/          contrast.mjs · layout-probe.js · render-check.mjs · token-drift.mjs · config.mjs · findings.mjs · test/
├── evals/            trigger + command evals on a fixture app (see evals/README.md)
├── assets/           mark.svg · icon.svg
├── site/             landing page
├── docs/             features · roadmap · examples/ (DESIGN.md, ux-review.yml)
├── BRAND.md · CHANGELOG.md · CONTRIBUTING.md
└── README.md
```

## Severity, everywhere

| Audit | Review | Means |
|---|---|---|
| Blocker | Must fix | Can't finish, data loss, inaccessible |
| Major | Must / Should fix | Real friction or error risk, missing state |
| Minor | Should fix | Slows or confuses |
| Polish | Nice to fix | Works, but reads as a default |

MIT licensed.
