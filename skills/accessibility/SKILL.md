---
name: accessibility
description: Use whenever UI markup is written or reviewed — pages, components, dialogs, menus, forms, anything async. Landmarks and headings, accessible names, native HTML before ARIA, focus order and focus return, no keyboard traps, live regions, reduced motion, contrast and WCAG 2.2 target size.
---

# Accessibility

Target: **WCAG 2.2 AA**. Anything here that fails is a **Blocker** in `ux-auditor` and a **Must fix** in `/ux-review` — a keyboard or screen-reader user can't finish the task. Contrast and target-size misses that only slow people down are **Major**.

## 1. Structure — the page has a shape without CSS
- **Landmarks:** one `<main>`; `<header>`, `<nav>`, `<footer>` where they exist; `<aside>` for side content. More than one `<nav>` → each gets an `aria-label` ("Primary", "Breadcrumb"). No content outside a landmark except skip links.
- **Skip link:** first focusable element is "Skip to content" → `#main`, visible on focus.
- **Headings:** exactly one `<h1>` per view naming it; levels don't skip (h2 → h4); headings describe the section, not its styling. Never pick a level for its size — style it with a class.
- **Lists and tables:** a group of like items is a `<ul>`/`<ol>`; tabular data is a `<table>` with `<th scope>` and a `<caption>` or `aria-labelledby`. Layout is never a table.
- **Page title:** `<title>` (or route title) changes per view: "Invoices · Atlas".
- **Language:** `<html lang>` set; inline other-language passages get `lang` too.

## 2. Names, roles, values — native first
**Rule 1: if an HTML element does it, use it.** ARIA only fills what HTML can't (tabs, comboboxes, tree views, `aria-expanded`, `aria-current`, live regions).

| Need | Use | Not |
|---|---|---|
| Does something | `<button type="button">` | `<div onClick>`, `<a href="#">` |
| Goes somewhere | `<a href>` | `<button onClick={navigate}>` |
| On/off setting | `<input type="checkbox">` or `<button aria-pressed>` / `role="switch"` | a styled `<div>` |
| Pick one of few | radio group in `<fieldset>` + `<legend>` | clickable cards with no input |
| Modal | `<dialog>` with `showModal()` (or a library that matches it) | a `div` overlay |
| Disclosure | `<details>/<summary>`, or button + `aria-expanded` + `aria-controls` | toggling `display` with no state |

- **Every interactive element has an accessible name** that matches its visible label (2.5.3 — the visible text is in the name). Icon-only: `aria-label` naming the action and object ("Delete invoice 1042", not "trash").
- **Images:** informative → `alt` saying what it conveys; decorative → `alt=""`; icon next to a text label → `aria-hidden="true"`. Charts get a text summary or a data table.
- **Inputs:** a real `<label for>` (placeholder is not a label); help and error text tied with `aria-describedby`; invalid fields get `aria-invalid="true"`. Rules for wording and timing live in `form-ux`.
- **Current item:** `aria-current="page"` on the active nav link, `aria-selected` in tabs, `aria-sort` on sorted columns.
- **A custom widget** (div-based combobox, menu, grid) must implement the full APG keyboard pattern — or be replaced by a native element or a tested library. Half a pattern is worse than none.
- Never `role="button"` on something that already has a role; never `aria-hidden="true"` on anything focusable.

## 3. Keyboard and focus
- **Everything that works with a pointer works with a keyboard:** Tab/Shift+Tab between controls, Enter/Space activate, Esc closes, arrows inside composite widgets (tabs, menus, radio groups, listboxes).
- **Focus order follows reading order.** DOM order = visual order; no positive `tabindex`. `tabindex="-1"` only for things you focus programmatically (headings after route change, error summaries).
- **Focus is visible** on every control — `:focus-visible`, ≥ 3:1 against adjacent colours (computed, see §5), never `outline: none` without a replacement, and not hidden under sticky headers (2.4.11).
- **Dialogs:** on open, focus moves inside (first field, or the least destructive button); Tab stays inside while open; Esc closes; on close, **focus returns to the control that opened it**. Background is `inert`.
- **No keyboard traps** (2.1.2): every place focus can enter, it can leave — embedded editors, maps, iframes, custom selects.
- **Route change (SPA):** move focus to the new view's `<h1>` (or main) and update the title, so screen readers announce the page.
- **Removing the focused element** (deleting a row, closing a toast) moves focus somewhere sensible — the next row, the list heading — never to `<body>`.
- **Hover-only content** (tooltips, menus) also opens on focus, stays while hovered, and dismisses with Esc (1.4.13).
- **Drag** always has a non-drag alternative: move buttons, a "Move to…" menu (2.5.7).

## 4. Announce what changes
Screen-reader users can't see a spinner stop or a toast appear.
- **Async results** (saved, search results count, "3 items added") → a polite live region: `role="status"` / `aria-live="polite"`, present in the DOM **before** the message is inserted.
- **Errors that block** → `role="alert"` (assertive) — sparingly.
- **Form submit with errors** → focus moves to an error summary or the first invalid field; don't rely on red alone.
- **Loading** → `aria-busy="true"` on the region updating; a button that's loading keeps its name ("Saving…" visible text, not just a spinner).
- Toasts that carry an action (Undo) must stay ≥ 5 s, pause on hover/focus, and be reachable by keyboard.

## 5. Perception
- **Contrast is computed, never estimated:** run `node "${CLAUDE_PLUGIN_ROOT}/scripts/contrast.mjs" <fg> <bg>` (rules and which pairs in `design-system` §5). Text 4.5:1, large text 3:1, UI parts and focus rings 3:1 (1.4.11). Findings quote the printed ratio.
- **Colour is never the only signal** (1.4.1): errors have an icon and text, links in body text are underlined, chart series differ by shape or label, status pills have words.
- **Text resizes:** layout holds at 200 % zoom and reflows at 320 CSS px with no horizontal scroll (1.4.10); type in `rem`, no fixed heights on text containers; text spacing overrides don't clip (1.4.12).
- **Orientation** isn't locked.

## 6. Motion
- Wrap non-essential animation in `@media (prefers-reduced-motion: no-preference)` — or provide a `reduce` override that removes parallax, large slides, zooms and auto-scroll, keeping opacity fades and state changes.
- Nothing flashes more than 3 times per second.
- Anything that moves, blinks or auto-updates for > 5 s (carousels, tickers) has pause/stop (2.2.2). No autoplay with sound.

## 7. Targets (2.5.8)
- Every pointer target is **≥ 24 × 24 CSS px**, or has 24 px of clear spacing around it (the circle test). Inline links in a sentence are exempt.
- Aim for 44 × 44 on touch-first screens (`responsive`); the 24 px rule is the floor, not the goal.
- Increase the hit area with padding or a pseudo-element, not just the icon size.

## 8. Native apps
Same outcomes, different APIs. Each web rule maps to:
- **Names and roles:** SwiftUI `.accessibilityLabel` / `.accessibilityAddTraits(.isButton)`, Compose `Modifier.semantics { contentDescription; role = Role.Button }`, React Native `accessibilityLabel` + `accessibilityRole`, Flutter `Semantics(label:, button: true)`. Icon-only controls need a label, and decorative images are hidden (`.accessibilityHidden(true)`, `contentDescription = null`, `importantForAccessibility="no"`, `ExcludeSemantics`).
- **Grouping:** a list row reads as one item (`.accessibilityElement(children: .combine)`, `Modifier.semantics(mergeDescendants = true)`, `MergeSemantics`).
- **Announcements:** `AccessibilityNotification.Announcement`, `Modifier.semantics { liveRegion = LiveRegionMode.Polite }`, RN `AccessibilityInfo.announceForAccessibility`, Flutter `SemanticsService.announce`.
- **Text size:** Dynamic Type (`.font(.body)`, never fixed sizes) and Android `sp` units, tested at the largest sizes with no truncated controls.
- **Targets:** 44 × 44 pt (iOS) and 48 × 48 dp (Android).
- **Reduced motion:** `@Environment(\.accessibilityReduceMotion)`, `Settings.Global.ANIMATOR_DURATION_SCALE` / `LocalReduceMotion`, RN `AccessibilityInfo.isReduceMotionEnabled`, Flutter `MediaQuery.disableAnimations`.
- Test with VoiceOver and TalkBack. Their output can't be proven from source, so list it under *Not verifiable* when it hasn't been run.

## 9. What source can and can't prove
From source you can verify structure, names, roles, ARIA wiring, tabindex, focus management code, motion queries and (with the script) contrast. You **can't** verify actual tab order after CSS reordering, what a screen reader announces, or zoom/reflow without rendering. When a browser tool is available, tab through the flow and check zoom at 200 %; otherwise list those under *Not verifiable* — don't claim them.

## Checks
- [ ] One `<main>`, labelled navs, one `<h1>`, no skipped heading levels
- [ ] Every control is a native element (or a complete APG pattern) with a name matching its visible label
- [ ] Every image is `alt`-described or `alt=""`; every input has a `<label>`; errors tied with `aria-describedby`
- [ ] Every flow completes by keyboard; focus visible everywhere; no positive `tabindex`; no traps
- [ ] Dialogs move focus in, contain it, close on Esc, return it to the opener
- [ ] Async results and errors are announced through a live region that exists before the message
- [ ] Contrast pairs computed with `contrast.mjs`, light and dark; nothing relies on colour alone
- [ ] Non-essential motion respects `prefers-reduced-motion`; moving content can be paused
- [ ] Targets ≥ 24 × 24 px or spaced; drag has an alternative
