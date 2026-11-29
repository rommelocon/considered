---
name: visual-character
description: Use when a product needs a look, when UI reads as generic or AI-built, or before writing DESIGN.md. Derives type, colour, space and finish from what the product is about, picks a font that actually loads, and decides everything as tokens before the markup — never the framework palette.
---

# Visual Character

A look comes from the product's subject, not from the framework's defaults.

## 1. Find the subject
Write three nouns from the product's world and one feeling it should leave. *A dairy herd monitor:* barn, ledger, morning; feeling — steady. *A karaoke app:* stage, neon, crowd; feeling — loose.
Then pick a reference outside software that shares that world (a field notebook, a railway timetable, a concert poster, a lab report). Borrow from it.

## 2. Decide each axis as tokens — before markup
| Axis | Decide | Default to avoid |
|---|---|---|
| **Type** | A display face with character and a text face that's readable at 14–16 px. Scale with a clear ratio. Tabular figures where numbers matter. | System stack / Inter everywhere, one weight, `text-sm` for everything |
| **Colour** | Neutrals tinted toward the subject (warm paper, cool slate, green-grey), **one** accent with meaning, semantic colours tuned to sit with them. | Tailwind `gray-*` + `blue-500`, purple→pink gradients, pure `#000` on `#fff` |
| **Space** | A base unit, a rhythm, a density chosen for the user. Generous where the content is the point, tight where the user scans. | Same padding on everything, `p-4` by habit |
| **Finish** | One radius family (sharp, soft, or round — not all), borders *or* shadows as the main separator, motion with a purpose. | `rounded-xl shadow-lg` on every card, glassmorphism, gratuitous gradients, emoji as icons |

## 3. Fonts that actually load
- Name a font only together with how it's loaded: Google Fonts `<link>` / `@import`, `next/font`, `@fontsource/*`, or a self-hosted `@font-face` with the file present in the repo.
- Always give a fallback stack with similar metrics, and `font-display: swap`.
- Verify: the family string in CSS matches the loaded family exactly; the weights you use are the weights you load.

## 4. The generic-AI-app tells (each one is a Polish finding)
Centered hero with gradient text · three feature cards with icons in tinted circles · indigo/violet accent · `rounded-2xl` + soft shadow on every surface · Inter + gray-500 body · sparkles emoji · "Get started" + "Learn more" twins · every section the same height and padding.

## 5. Derive the dark theme — don't invert
Dark is a second set of values for the same tokens, chosen with the same care as light. It is never `filter: invert()`, and never light colours swapped end for end.
- **Surfaces get lighter as they rise.** Base background is the darkest (not pure `#000`; a near-black tinted like the light neutrals, e.g. oklch L 0.16–0.20). Raised surfaces (cards, menus, dialogs) step *up* in lightness by ~0.03–0.05 L each. In the dark, elevation is lightness, because shadows barely show.
- **Text isn't pure white:** body text at L ≈ 0.90–0.93, muted text at ≈ 0.70–0.75. Re-check both against every surface they sit on, since raised surfaces lower the contrast.
- **Desaturate and lighten the accent.** Keep its hue, cut chroma by roughly a third, and raise lightness until accent text passes 4.5:1 on the base. A fully saturated accent vibrates on dark. A filled button may need a darker label than in light.
- **Semantic colours** follow the accent rule: same hue, less chroma, lighter. A danger red that works on white usually fails on near-black.
- **Borders** carry more of the separation work than shadows. Use a lighter hairline (L +0.08 over its surface) rather than a heavier shadow.
- **Images and illustrations:** no white-boxed images. Use transparent assets or a surface-coloured plate, and dim large photos slightly (`filter: brightness(.9)`) when they dominate.
- Keep the **character**. The dark theme is the same product at night, not a generic "dark mode".

## 6. Output
A **Character** paragraph and the token set for DESIGN.md (`design-system`), with light and dark values and contrast pairs computed with `scripts/contrast.mjs` (`design-system` §5 — never estimated). If a chosen accent or tinted neutral misses its threshold, adjust lightness until the script passes it, rather than reporting it close enough. Then — and only then — markup.
