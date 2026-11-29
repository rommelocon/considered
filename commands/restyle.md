---
description: Diagnose an existing UI axis by axis, apply DESIGN.md, hand back a before/after. Logic and structure stay untouched.
argument-hint: "[file, folder, or route — defaults to the UI in the current project]"
---

# /restyle

**When:** the UI works but looks like every other AI-built app.

Target: `$ARGUMENTS` (if empty, find the main UI entry points in this project and confirm the scope in one line before touching anything).

## Contract
- You change **presentation only**: tokens, class names, style values, font loading, spacing, surface treatment.
- You do **not** change logic, data flow, component structure, props, routes, copy meaning, or DOM order. If a fix would need a structural change, list it under "Out of scope" instead of making it.

## Steps

1. **Load skills:** `design-system`, `visual-character`, `responsive`.

2. **Diagnose axis by axis.** Read the target and fill this table. For every row, decide whether the current value is a **Decision** (chosen for this product, consistent, named as a token) or a **Default** (framework palette, system font stack, Tailwind `gray-*`/`blue-500`, `rounded-lg shadow-md` everywhere, spacing picked per element).

   | Axis | What's there now | Decision or default | Evidence (file:line) |
   |---|---|---|---|
   | Type: families, scale, weights, line length | | | |
   | Colour: neutrals, accent, semantic, contrast | | | |
   | Space: scale, rhythm, density, alignment | | | |
   | Finish: radius, borders, shadow, motion, texture | | | |

   End with one sentence: *"This reads as \_\_\_ because \_\_\_."*

3. **Make sure DESIGN.md exists and is complete** (the `design-system` skill). If there is none, write one from the tokens already in the codebase plus the `visual-character` direction, and show it before applying. If one exists, follow it — do not invent a new direction over it.

4. **Apply.** Replace every *Default* row with the DESIGN.md token. Centralise values as tokens (CSS custom properties, Tailwind theme, or the project's existing token layer) rather than hard-coding. Make sure every font you name actually loads.

5. **Check** contrast (text ≥ 4.5:1, large text and UI ≥ 3:1) by running `node "${CLAUDE_PLUGIN_ROOT}/scripts/contrast.mjs"` on every changed pair, light and dark (`design-system` §5) — report the printed ratios, never estimates. Also check that focus rings are still visible.

6. **Render it** at 360, 375 and 1280 px, before and after your changes, using the `responsive` *Rendered check*. A restyle that adds overflow or clips a number isn't finished, so fix it before you hand back. If nothing can render the page, say so under *Not verifiable* rather than claiming it holds.
   - **Capture "before" before the first edit.** With `render-check.mjs`, use `--out <tmp>/before` before step 4 and `--out <tmp>/after` after it. Add `--scheme dark` runs when DESIGN.md has dark values. With a browser tool, take the same shots at the same widths and scroll position.
   - Pair them by width (and theme) in the hand-back so a reviewer sees the change instead of imagining it from the token table. Where the tool can show images, show them side by side; otherwise list the paths.

## Hand back

```
## Before → After
| Axis | Before | After | Token |
...
## Contrast (computed)
| Pair | Theme | Ratio | Passes |
## Files changed
- path — what changed (presentation only)
## Out of scope (needs a structural change)
- ...
## How to see it
<the command or route to view it>
## Before / after (rendered)
| Width | Theme | Before | After | Holds? | Offenders / clipped |
|---|---|---|---|---|---|
| 360 | light | before/360-light.png | after/360-light.png | yes | — |
## Not verifiable
- <what couldn't be rendered or checked, and why>; write "None." if everything was checked
```
