---
name: information-hierarchy
description: Use whenever building or reviewing a screen with more than one action or content block. Ranks actions primary / secondary / tertiary, enforces one primary per view, sets the scanning pattern and density.
---

# Information Hierarchy

## 1. Rank every action
| Rank | Rule | Treatment |
|---|---|---|
| **Primary** | The one job from `intent-discovery`. **Exactly one per view.** | Filled accent button, the strongest contrast on the screen, the predictable spot (end of form, top-right of a header, sticky bottom bar on mobile). |
| **Secondary** | Useful, but not the job (Save draft, Export, Edit). | Outline or tonal button, same size as primary or smaller. |
| **Tertiary** | Rare or escape actions (Cancel, Learn more, Delete in a list). | Text button, link, or inside an overflow menu. |

Destructive actions are never styled primary unless destroying is the job (a "Delete account" page).
If two things look primary, demote one. If nothing looks primary, the screen has no job.

## 2. Rank the content
List what's on the screen and give each item a rank 1–3 by how often the user needs it to do the job. Rank 1 goes top-left (LTR) and largest; rank 3 can be collapsed, moved to a detail view, or removed.

## 3. Pick the scanning pattern
- **F-pattern** — text-heavy, lists, tables, settings. Left-aligned labels, strong left edge, front-loaded words.
- **Z-pattern** — sparse, marketing-like, one call to action. Headline → supporting point → CTA.
- **Single column** — forms and mobile. One thing after another; never two inputs side by side unless they're one value (city / postcode, expiry month / year).

## 4. Density
Set it from **who**: frequent experts get compact (row height 32–40 px, more columns); occasional users get comfortable (44–56 px, fewer columns, more explanation). Pick one per product and record it in DESIGN.md.

## 5. Signals of hierarchy (use at most two to separate any pair)
Size, weight, colour/contrast, position, space. Do not add boxes, borders and colour all at once to say "this is important".

## Checks
- [ ] One primary action per view
- [ ] Squint test: blurred, the first thing you see is the job
- [ ] Headings form a real outline (h1 → h2 → h3, none skipped)
- [ ] Numbers that are compared line up (tabular figures, right-aligned)
- [ ] Nothing at rank 3 is louder than anything at rank 1
