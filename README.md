<p align="center"><img src="assets/mark.svg" width="64" alt=""></p>

<h1 align="center">Considered</h1>
<p align="center"><b>UX that was decided, not defaulted.</b><br>A free Claude Code plugin: one audit command and six skills Claude loads whenever it touches UI.</p>

---

## What's in the free edition

| | What it does |
|---|---|
| **`/ux-audit <file\|url\|screenshot>`** | Issues ranked by severity, each tied to a specific element with a fix you can apply, the top three first, and what already works. Use it on any screen that's already shipped, yours or anyone's. `--format json` gives you output for CI. |
| **Intent Discovery** | Asks who the screen is for, what their one job is and what the worst case is before any UI gets written. |
| **Information Hierarchy** | Ranks actions as primary, secondary or tertiary, allows one primary per view, and sets the scanning pattern and density. |
| **State Completeness** | Covers loading, empty, error and success, plus partial, offline and first-run where they apply. |
| **Feedback & Affordance** | Feedback within 100 ms, confirmation or undo on destructive actions, and things that look clickable only when they are. |
| **UX Copy** | Actions named by their outcome, errors that say what happened and what to do next, and empty states that name the next step. |
| **UX Auditor** | The engine behind `/ux-audit`: findings ranked by severity, each with an element and a fix. |

## Considered Pro

Pro is the full toolkit, sold on [Agensi](https://www.agensi.io). It adds:

- **6 more commands:**
  - `/restyle` gives a generic AI-built UI its own look.
  - `/ux-fix` applies the fixes from an audit and re-checks them.
  - `/ux-design` produces a wireframe and spec before you build.
  - `/ux-review` reviews UI changes in your diff before you merge.
  - `/ux-flow` checks multi-screen flows.
  - `/design-md` writes DESIGN.md and checks it for drift.
- **7 more skills:** Form UX, Responsive, Accessibility (WCAG 2.2), Navigation, Data Display, Visual Character and Design System.
- **Measured checks:** computed contrast ratios, rendered layout at 360, 375 and 1280 px, and a token-drift report.
- **Guardrail hooks:** load DESIGN.md at the start of every session and flag raw colours, palette classes and unknown fonts as Claude edits.

The free skills work on their own, and Pro adds to them. Once Pro is installed, `/ux-audit` automatically uses the extra lenses.

## Install

```bash
/plugin marketplace add rommelocon/considered
/plugin install considered@considered
```

From a local clone, use `./considered` in place of `rommelocon/considered`. For one session without installing:

```bash
claude --plugin-dir ./considered
```

## Severity

| Level | Means |
|---|---|
| Blocker | Can't finish, data loss, inaccessible |
| Major | Real friction or error risk, missing state |
| Minor | Slows or confuses |
| Polish | Works, but reads as a default |

## License

The free edition is MIT licensed. Considered Pro is sold separately on Agensi under its own terms.
