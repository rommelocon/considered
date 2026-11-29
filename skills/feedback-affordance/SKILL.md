---
name: feedback-affordance
description: Use whenever a UI has interactive elements — buttons, links, toggles, drag, menus, destructive actions. Feedback under 100 ms, confirmation or undo on destructive actions, clickable looks clickable and non-clickable doesn't.
---

# Feedback & Affordance

## Response time budget
| Time | User perceives | Required feedback |
|---|---|---|
| < 100 ms | Instant | Visual press/active state on every control. Optimistic UI where safe. |
| 100 ms – 1 s | A pause | Inline indicator on the control (spinner in button, row shimmer). Disable to prevent double action. |
| 1 – 10 s | Waiting | Skeleton or progress with a label of what's happening. |
| > 10 s | Leaving | Determinate progress, the ability to cancel or leave and come back, notify on completion. |

Every action produces a visible result. If the result is off-screen (a saved setting, an item added to a cart in the header), confirm it where the user is looking.

## Destructive actions
Pick by cost and reversibility:
- **Reversible → Undo** (preferred). Do it immediately, toast "Deleted 3 invoices · Undo" for ≥5 s.
- **Irreversible, low frequency → confirm dialog.** Title names the action and the object ("Delete project 'Atlas'?"), body states the consequence, the confirm button repeats the verb ("Delete project"), Cancel is the default focus.
- **Irreversible, high stakes → typed confirmation** (type the name).
- Never confirm routine actions; confirmation fatigue makes the real ones get clicked through.

## Affordance
- **Clickable looks clickable:** buttons look like buttons, links are distinguishable without colour alone (underline or weight), cursor changes, a hover state exists on pointer devices.
- **Non-clickable doesn't:** no hover effect, pointer cursor or link colour on static text and cards that aren't links. If a whole card is clickable, make it one link with a clear target, not nested interactive elements.
- **Disabled has a reason:** tooltip or helper text saying why and how to enable it. Prefer showing an enabled control that explains on use.
- **Icon-only controls** have an accessible name and, for anything not universal, a visible label or tooltip.
- **Every interactive element has a visible `:focus-visible` style** with ≥3:1 contrast. Keyboard, focus and screen-reader rules live in `accessibility`.
- **States:** default, hover, active/pressed, focus, disabled, loading, selected — designed for each control type, recorded in DESIGN.md.

## Checks
- [ ] Every control has a pressed state
- [ ] No action can be triggered twice by double-click
- [ ] Every destructive action has undo or a specific confirmation
- [ ] Nothing static wears link or button styling
- [ ] Focus is visible on every interactive element and moves sensibly after dialogs close
