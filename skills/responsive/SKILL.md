---
name: responsive
description: Use whenever building or reviewing app screens that will be used on phones. Decides what tables, amounts, inputs, touch targets, navigation and bottom bars become under 640 px so app screens hold on a phone.
---

# Responsive

Design the ≤640 px version on purpose; don't let it be whatever the desktop layout collapses into. Test at **360 px and 375 px** wide, and with the on-screen keyboard open.

## What things become under 640 px
| Element | Becomes |
|---|---|
| **Data tables** | Stacked cards: the row's identity as the title, the 2–3 fields that matter, the rest behind a tap. Or keep a table with the first column sticky and horizontal scroll *inside the table only* — never page-level horizontal scroll. Drop columns by rank (`information-hierarchy`). |
| **Amounts / numbers** | Never truncated or wrapped mid-number. Tabular figures, right-aligned in lists, currency symbol attached. Large totals scale down a step rather than overflow; abbreviate (12.4k) only where precision isn't the point. |
| **Inputs** | Full width, ≥16 px font (prevents iOS zoom), correct `inputmode` / `type` / `autocomplete`, labels above, never side by side unless one value. |
| **Touch targets** | ≥44×44 px (≥24 px absolute minimum with spacing), ≥8 px between adjacent targets. Expand the hit area with padding, not the visual. |
| **Primary action** | In a sticky bottom bar within thumb reach when the screen is a task (checkout, form, compose). |
| **Bottom bars** | Respect `env(safe-area-inset-bottom)`; add bottom padding to the content so nothing hides behind the bar; hide or lift when the keyboard opens. |
| **Navigation** | ≤5 top destinations → bottom tab bar; more → a menu. Keep the current location visible. |
| **Sidebars / filters** | A sheet or a full-screen panel opened by a button that shows the active filter count. |
| **Modals** | Full-screen or bottom sheet, with the close/confirm reachable. |
| **Hover-only things** | Need a tap equivalent — tooltips, row actions, previews. |
| **Long text / names** | Wrap or truncate with the full value available; test a 40-character name. |

## Rules
- Use `min-width` breakpoints from DESIGN.md; container queries for components that live in different widths.
- Use `dvh`/`svh` for full-height layouts, not `100vh`.
- Respect `prefers-reduced-motion`; mobile is where motion sickness and battery cost bite.
- Page must never scroll horizontally at 360 px.

## Checks
- [ ] 360 px: no horizontal page scroll, no clipped numbers
- [ ] Every tap target ≥44 px
- [ ] Primary action reachable with the keyboard open
- [ ] Bottom bar clears the home indicator
- [ ] Tables have a deliberate mobile form
