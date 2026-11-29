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
Neutrals ramp, one accent, semantic (success / warning / danger / info), each as a named token with light and dark values and the contrast pairs that are verified.

## Space
Base unit and scale, layout widths, gutters, density (compact / comfortable), section rhythm.

## Finish
Radius scale, border widths and colours, elevation/shadow (or "none — we use borders"), motion durations and easing, texture.

## Components
For each shared component: variants, sizes, and states (default, hover, active, focus, disabled, loading, selected, error).

## Patterns
Action hierarchy rules, empty/error/loading conventions, form validation strategy, destructive-action rule, toast vs inline feedback.

## Responsive
Breakpoints and what tables, amounts, inputs, nav and bottom bars become under 640 px.

## Voice
Tone, capitalisation (sentence case?), terms we use and don't.

## Don'ts
Specific things this product never does.
```

## 4. Keep it true
- Tokens in code and DESIGN.md use the same names.
- When a screen needs a value that isn't in DESIGN.md, add the token to DESIGN.md first, then use it.
- Hard-coded colours, font stacks or one-off spacing in components are review findings.
