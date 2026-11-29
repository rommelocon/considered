# Considered — brand

## Name
**Considered.** As in "a considered choice": something someone thought about before choosing. The whole product checks for one thing on every screen: was this **decided**, or did it fall out of a **default**?

## Line
> **7 commands you type. 13 skills that decide.**

Secondary: *UX that was decided, not defaulted.*

## The idea, in one paragraph
AI-built apps look the same because nobody decided anything: the framework palette, the system font, `rounded-xl shadow-lg`, three feature cards. Considered sits between Claude and your UI and makes the decisions explicit. It asks who the screen is for before writing it, designs every state before shipping it, and checks the diff before merging it. Everything it decides goes into one file, DESIGN.md, so the next session follows it too.

## Mark
`assets/mark.svg`: a square frame with one vermilion dot placed off-centre. The frame is the default. The dot is the decision, put in a specific place on purpose.
- Minimum size 16 px. Clear space = the dot's diameter on all sides.
- The frame is always ink; the dot is always Signal. Don't rotate, outline or gradient it.

## Colour
| Token | Light | Dark | Use |
|---|---|---|---|
| `ink` | `#1B1814` | `#EEE8DD` | Text, the mark's frame |
| `paper` | `#F3EEE4` | `#15130F` | Background |
| `paper-2` | `#E9E2D5` | `#1F1C17` | Raised surfaces, code |
| `rule` | `#CFC6B6` | `#3A352D` | Hairlines, borders |
| `muted` | `#6B6358` | `#A39A8C` | Secondary text |
| `signal` | `#D2451E` | `#F0643A` | The one accent: the decision, primary actions |

Warm paper and ink, like a design review printed out and marked up in red pen. Signal is used sparingly: one thing per view.

## Type
- **Display:** Fraunces (Google Fonts), soft serif, optical sizes, for headlines.
- **Text:** Instrument Sans (Google Fonts) for body and UI.
- **Mono:** JetBrains Mono (Google Fonts) for commands, file:line, tokens.

Commands are always set in mono: `/restyle`, `/ux-audit`, `/ux-design`, `/ux-review`.

## Finish
Sharp corners (radius 0–2 px). Hairline rules instead of shadows. Annotation marks (a red underline, a margin note) are the only ornament.

## Voice
- Plain and decisive. "Do this", not "consider possibly".
- Concrete: name the element, the file, the line, the value.
- No hype words: *seamless, effortless, magic, supercharge, delightful.*
- Sentence case everywhere.
- We say **decision / default**, **must fix / should fix / nice to fix**, **Blocker / Major / Minor / Polish**, **states**, **DESIGN.md**.

## Naming
- Product: Considered (capitalised, no "the").
- Plugin id: `considered`. Commands: `/restyle` `/ux-audit` `/ux-design` `/ux-review` (namespaced form: `/considered:restyle`).
- Skills (title case in prose, kebab in code): Intent Discovery, Information Hierarchy, State Completeness, Form UX, Feedback & Affordance, UX Auditor, Design System, Visual Character, Responsive.
