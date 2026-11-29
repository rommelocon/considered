---
name: responsive
description: Use whenever building or reviewing app screens that will be used on phones. Decides what tables, amounts, inputs, touch targets, navigation and bottom bars become under 640 px so app screens hold on a phone.
---

# Responsive

Design the ≤640 px version on purpose; don't let it be whatever the desktop layout collapses into. Test at **360 px and 375 px** wide (rendered, see *Rendered check*), and with the on-screen keyboard open.

## What things become under 640 px
| Element | Becomes |
|---|---|
| **Data tables** | Stacked cards: the row's identity as the title, the 2–3 fields that matter, the rest behind a tap. Or keep a table with the first column sticky and horizontal scroll *inside the table only* — never page-level horizontal scroll. Drop columns by rank (`information-hierarchy`); table rules in `data-display`. |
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

## Rendered check — render it, don't guess from source
Overflow and clipped numbers can't be proven by reading code. Render the page at **360, 375 and 1280 px** and measure. Use the first route that's available:

1. **A browser tool in this session** (Claude in Chrome, the built-in browser, a Playwright MCP). For each width: set the viewport (or resize the window), reload, evaluate the whole of `${CLAUDE_PLUGIN_ROOT}/scripts/layout-probe.js` in the page, and take a screenshot. Check the returned `viewport.width` is the width you asked for. If the tool can't get the window that narrow, say so and don't report that width as checked.
2. **No browser tool, but there's a URL or an HTML file:** `node "${CLAUDE_PLUGIN_ROOT}/scripts/render-check.mjs" <url | file>`. It runs the same probe at all three widths, saves full-page screenshots to a temp folder (the paths are in the JSON) and exits `0` if every width holds, `2` if one doesn't, and `3` if no browser is available. It needs Playwright in the project (`npm i -D playwright`). Don't install it without asking.
3. **Neither** → list "Rendered layout at 360 / 375 / 1280 px" under *Not verifiable*. Never write "holds at 375 px" from reading source.

**Getting a URL for source files:** use a dev server that's already running, or start the project's own `dev` script in the background, check, and stop it afterwards. If it needs secrets or a backend you don't have, it's *Not verifiable*.

**Reading the probe:**
| Field | Finding |
|---|---|
| `pageOverflow` true, or `offenders` non-empty (even when `pageClipsX` hides the scrollbar) | **Major**: page scrolls sideways, or content is cut off. Name each offender's selector and how many px it sticks out (`past`). |
| `clipped` with `hasNumber` and no `fullValueAvailable` | **Major**: a figure is cut off (an amount, a date, an ID) |
| `clipped` text without numbers | **Minor** if the full value is reachable some other way, **Major** if not |
| `smallTargets` | `accessibility` §7: under 24 px with no spacing exemption is **Major** |
| `under44` at phone widths | Polish or Minor, depending on how often the control is used |
| `smallInputs` at phone widths | **Minor**: iOS zooms the page when the input is focused |

Attach or link the screenshots in the report, labelled by width. Wide content that scrolls inside its own container (a table wrapper with `overflow-x: auto`) is deliberate and isn't flagged.

## Native apps (React Native, SwiftUI, Jetpack Compose, Flutter)
The rules above hold. The units and mechanisms change:
| Web | iOS (SwiftUI / RN) | Android (Compose / RN) | Flutter |
|---|---|---|---|
| CSS px | points (pt) | dp; text in **sp** so it follows the user's font size | logical pixels |
| 360 / 375 px checks | smallest supported iPhone (375 pt wide, SE) plus Dynamic Type at the largest accessibility size | 360 dp wide plus font scale 200 % | `MediaQuery` textScaler at 2.0 |
| `env(safe-area-inset-*)` | `.safeAreaInset`, `ignoresSafeArea` only for backgrounds | `WindowInsets` / edge-to-edge with `Modifier.windowInsetsPadding` | `SafeArea` |
| Keyboard pushes the bottom bar | `.scrollDismissesKeyboard`, keyboard avoidance (`KeyboardAvoidingView` in RN) | `imePadding()` | `resizeToAvoidBottomInset` |
| ≥ 44 px targets | ≥ **44 × 44 pt** (HIG) | ≥ **48 × 48 dp** (Material) | ≥ 48 × 48 (`MaterialTapTargetSize.padded`) |
| Tab bar for ≤ 5 destinations | `TabView` at the bottom | `NavigationBar` at the bottom (≥ 600 dp wide: `NavigationRail`) | `NavigationBar` / `NavigationRail` |
| Modals become sheets | `.sheet` with detents | `ModalBottomSheet` | `showModalBottomSheet` |
| Back | edge-swipe back, never blocked without a reason | system Back (gesture or button) must work everywhere; `BackHandler` only to confirm data loss | `PopScope` likewise |
- Follow the platform where HIG and Material differ (navigation placement, back, date pickers, alerts). In a cross-platform codebase, branch on platform for those few cases rather than shipping iOS patterns to Android or the other way round.
- Test both orientations if the app doesn't lock one, and tablet widths if it ships to tablets.

## Checks
- [ ] 360 px: no horizontal page scroll, no clipped numbers (rendered, or listed as not verifiable)
- [ ] Every tap target ≥44 px
- [ ] Primary action reachable with the keyboard open
- [ ] Bottom bar clears the home indicator
- [ ] Tables have a deliberate mobile form
