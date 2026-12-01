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

## Motion
Motion explains a change. It never decorates or delays.

**What animates:**
- **State change feedback:** press, toggle, a selection appearing, a saved checkmark.
- **Spatial continuity:** a panel slides from the edge it lives on, a dialog grows from its trigger, a row collapses where it was deleted, a reordered item moves to its new place.
- **Drawing attention to a change** the user didn't make: a new row highlights briefly, and a count ticks over.

**What doesn't:** page-load entrances, content fading in on scroll, decorative loops, parallax, hover effects that move layout, and anything the user has to wait for before they can act.

**Duration scale** (record it as tokens in DESIGN.md → Finish):
| Token | Duration | For |
|---|---|---|
| `--motion-fast` | 100–150 ms | Press and hover states, toggles, small fades |
| `--motion-base` | 200–250 ms | Dropdowns, tooltips, toasts, row expand/collapse |
| `--motion-slow` | 300–400 ms | Dialogs, side panels, page-level transitions |
Nothing in the UI takes longer than ~500 ms. Larger distances take longer, within the scale.

**Easing:**
- **Enter:** decelerate (`cubic-bezier(0, 0, 0.2, 1)`, ease-out). The thing arrives and settles.
- **Exit:** accelerate (`cubic-bezier(0.4, 0, 1, 1)`, ease-in), and about 25 % shorter than its entrance. Leaving should get out of the way.
- **Move on screen:** standard (`cubic-bezier(0.2, 0, 0, 1)`, ease-in-out). Linear only for progress and spinners.

**Rules:**
- Animate `transform` and `opacity`, not `width`/`height`/`top`/`left` (layout jank). Use `grid-template-rows: 0fr → 1fr` for height reveals.
- Animations are **interruptible**: a second click reverses from where it is, and input is never blocked waiting for one to finish.
- **Reduced motion** (`accessibility` §6): under `prefers-reduced-motion: reduce`, replace movement with an opacity fade at `--motion-fast`, or no transition. Keep the state change itself visible.

## Checks
- [ ] Every control has a pressed state
- [ ] No action can be triggered twice by double-click
- [ ] Every destructive action has undo or a specific confirmation
- [ ] Nothing static wears link or button styling
- [ ] Focus is visible on every interactive element and moves sensibly after dialogs close
- [ ] Motion only for state change, spatial continuity or attention; durations from the 3-step scale; reduced-motion fallback
