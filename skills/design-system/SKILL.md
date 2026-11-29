---
name: design-system
description: Use before building the first screen in a project and whenever UI is written or restyled. Makes sure DESIGN.md exists and is complete — written from the tokens already in the codebase, completed when sections are missing — then followed by every screen and every later session.
---

# Design System (DESIGN.md)

DESIGN.md at the project root is the single source of visual and interaction decisions. Every screen follows it. Every session reads it first.

## 1. Find it
Look for `DESIGN.md` at the root (also check `docs/DESIGN.md`). If it exists, read it fully before writing UI and follow it. Don't overrule it with your own taste; if it's wrong, propose an edit.

## 2. If it's missing, write it from what's there
Harvest existing tokens before inventing any: CSS custom properties, `tailwind.config.*` / `@theme`, theme files (MUI, Chakra, styled-components), `globals.css`, font imports, the most repeated literal values (`grep` for hex colours, `px`, `rem`, `rounded-`, `shadow-`). Keep values that are consistent; flag ones that are framework defaults (see `visual-character`) and replace them with decided values.

## 3. Required sections (complete any that are missing)
```markdown
# DESIGN.md — <product>

## Character
One paragraph: what the product is about and how that shows up visually. (from visual-character)

## Type
Families (with how they load), scale (name → size/line-height), weights in use, numeric style (tabular?), max line length.

## Colour
Neutrals ramp, one accent, semantic (success / warning / danger / info), each as a named token with light and dark values (dark derived per `visual-character` §5). Theme switching: system preference + manual toggle (§6).

| Pair (fg on bg) | Theme | Ratio | Use | Passes |
|---|---|---|---|---|
| `--text` (#1c1917) on `--surface` (#fafaf9) | light | 16.74:1 | body text | text, aaa |
(every ratio computed with `scripts/contrast.mjs` — see §5)

## Space
Base unit and scale, layout widths, gutters, density (compact / comfortable), section rhythm.

## Finish
Radius scale, border widths and colours, elevation/shadow (or "none — we use borders"), texture. Motion: `--motion-fast / -base / -slow` durations, enter / exit / move easing, what animates and the reduced-motion fallback (`feedback-affordance` → Motion).

## Components
For each shared component: variants, sizes, and states (default, hover, active, focus, disabled, loading, selected, error).

## Patterns
Action hierarchy rules, empty/error/loading conventions, form validation strategy, destructive-action rule, toast vs inline feedback.

## Responsive
Breakpoints and what tables, amounts, inputs, nav and bottom bars become under 640 px.

## Voice
Tone, capitalisation (sentence case by default), person (you / your), and the error / empty / success patterns. Rules are in `ux-copy`.

### Glossary
| Use | Not | Means |
|---|---|---|
| Sign in | Log in, Login | Starting a session |
(one term per concept the user sees; `ux-copy` §5)

## Don'ts
Specific things this product never does.
```

## 4. Keep it true
- Tokens in code and DESIGN.md use the same names.
- When a screen needs a value that isn't in DESIGN.md, add the token to DESIGN.md first, then use it.
- Hard-coded colours, font stacks or one-off spacing in components are review findings.
- To measure drift, run `node "${CLAUDE_PLUGIN_ROOT}/scripts/token-drift.mjs"`. It lists tokens in code but not in the doc, doc tokens never defined or used, `var()`s with no definition, and hard-coded colours with their locations. `--harvest` gives the same inventory without a DESIGN.md, for writing the first one. `/design-md --check` runs the whole check.

## 5. Verify contrast — compute, never estimate
A ratio judged by eye is how a 4.2:1 pair gets reported as passing. Every contrast claim — in DESIGN.md, a `/restyle` hand-back, an audit finding — comes from the bundled script:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/contrast.mjs" "#5f6b7a" "#fafaf9" "oklch(0.55 0.15 250)" "#ffffff"
# #5f6b7a on #fafaf9  5.19:1  text pass · large pass · ui pass · aaa FAIL
# oklch(0.55 0.15 250) on #ffffff  4.85:1  text pass · large pass · ui pass · aaa FAIL
```

- Pass colours in pairs, foreground first. Accepts hex, `rgb()`, `hsl()`, `oklch()`. Resolve tokens to their literal values first (`var(--x)` and Tailwind names aren't understood).
- A translucent foreground is composited over its background; a translucent background must be flattened over the surface behind it first.
- Thresholds (WCAG 2.2 AA): body text 4.5:1 · large text (≥ 24 px, or ≥ 18.66 px bold) 3:1 · UI parts, borders that identify a control, and focus rings 3:1 against what's next to them. Ratios are never rounded up — 4.49:1 fails.
- Which pairs to check: every text token on every surface it sits on, accent text and filled-button label, each semantic colour as text and as a fill, placeholder and disabled text (report it, even though disabled is exempt), input borders and focus rings against the page. Light **and** dark.
- Record the printed ratio in the Colour table. If the script can't run (no Node), write *unverified* in the Ratio column — never an estimate.
- `--require text` exits non-zero if any pair misses 4.5:1; `--json` for structured output.

## 6. Themes — build both, verify both
When DESIGN.md has dark values, dark mode is a feature and is held to the same bar as light.

**Mechanics** (adapt to the project's token layer):
```css
:root { color-scheme: light; --surface: …; --text: …; }                 /* light values */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { color-scheme: dark; --surface: …; --text: …; }
}
:root[data-theme="dark"] { color-scheme: dark; --surface: …; --text: …; }
```
- **Components use tokens only.** A hard-coded colour in a component is a dark-mode bug waiting to happen. Find them with `token-drift.mjs`.
- **`color-scheme`** is set per theme, so form controls, scrollbars and the canvas follow.
- **The toggle has three options: System · Light · Dark.** Store the choice (`localStorage` is fine) and apply it with a tiny inline script in `<head>` before first paint, so there's no white flash. "System" removes `data-theme`.
- Tailwind: `darkMode: 'class'` (v3) or `@custom-variant dark` (v4) pointed at the same `data-theme` attribute. `dark:` variants reference tokens, not palette names.

**Verify:**
- Compute contrast for every pair in **both** themes (§5), and record both rows in the Colour table.
- Render it: `node "${CLAUDE_PLUGIN_ROOT}/scripts/render-check.mjs" <url> --scheme dark` emulates `prefers-color-scheme: dark`, then compare screenshots with light. With a browser tool, toggle the theme and look. Check for surfaces that stay white, text that disappears, invisible borders and focus rings, white-boxed images, and a flash on load.
- A dark value in DESIGN.md that the code never applies is drift. Say so rather than claiming dark mode exists.
