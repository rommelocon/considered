---
description: Map a multi-screen flow — sign-up, checkout, onboarding — from routes and links, then check what breaks between screens. Entry points, back and escape, state carried, progress, recovery from every error, dead ends.
argument-hint: "<flow name or starting route — e.g. checkout, /signup>"
---

# /ux-flow

**When:** a task spans several screens. The worst problems live between them: a form lost on Back, a dead end after an error, a sign-up with no way back to the cart.

Target: `$ARGUMENTS`. If it's empty, list the multi-step flows you can find (forms that lead to other forms, `step` params, wizard components, auth redirects) and ask which one, in one line.

## 1. Map the flow from the code
Find the steps and every edge between them. Don't guess from names.
- **Routes:** file routes (`app/`, `pages/`, `routes/`, `src/routes/`), router configs (`createBrowserRouter`, `<Route>`, Vue Router, Angular routes), or plain `.html` files.
- **Edges:** `href`, `<Link to>`, `router.push` / `navigate()` / `redirect()`, form `action`s, server redirects, auth guards and middleware, `returnTo` / `next` / `redirect` params, and steps driven by state (`step === 2`) inside one route.
- **For each edge**, note the kind: *forward*, *back*, *cancel/escape*, *error*, *redirect* (guard), or *external* (payment provider, email link).
- **Where state lives** for each step: URL (path or query), component state, a store, `sessionStorage`/`localStorage`, or the server (draft saved).

Draw it:
```
cart ──checkout──▶ sign-in ──▶ shipping ──▶ payment ──▶ done
  ▲                  │ ✗ no returnTo          │ error ──▶ /error  ✗ dead end
  └──────────────────┘ (goes to / instead)
```

## 2. Walk it (when it can be rendered)
With a browser tool, or a running dev server and `render-check.mjs` for layout, go through the flow for real. At each step, press **Back**, **refresh**, and open the step's URL directly in a new tab. Note what survives. If nothing can render the flow, say so under *Not verifiable* and judge from the code.

## 3. Check every step
| Check | What a pass looks like | Fail = |
|---|---|---|
| **Entry points** | Every way in (nav, deep link, email link, guard redirect) lands on a step that works. A deep link into step 3 either works or sends you to the first incomplete step with a reason | Major |
| **Return path** | A detour (sign in, create an account, add a card) returns to where the user was, via `returnTo`, with what they had | Major; **Blocker** if a cart or draft is lost |
| **Back** | Browser Back goes to the previous step with its inputs intact. It never re-submits, and never exits the flow unexpectedly | **Blocker** if input is lost |
| **Refresh / new tab** | Refreshing a step keeps entered data (URL, storage or server draft) or warns before leaving (`beforeunload` for long forms) | Major |
| **Escape** | Every step has a visible way out (cancel, close, back to …) that lands somewhere sensible, with a confirmation only if work would be lost | Major |
| **Progress** | 3 or more steps → "Step 2 of 4" plus step names, and completed steps are reachable to edit | Minor |
| **Errors** | Every failing call (validation, payment declined, network, session expired) keeps the user **on the step with their data**, says what happened and what to do (`ux-copy`), and offers retry | **Blocker** if it dead-ends or loses data |
| **Dead ends** | Every terminal screen (success, error, empty, "check your email") has a next action | **Blocker** for error screens, Major otherwise |
| **Final commit** | The irreversible step (pay, submit, delete) is guarded against double submit, shows a review of what will happen, and its success screen says what happened plus what's next | Major |
| **Session** | Expiry mid-flow re-authenticates and returns to the same step with the data kept | Major |
| **Consistency** | The same primary action is in the same place on every step (`information-hierarchy`), and a step's title matches the link that led to it | Minor |

Per-screen issues still count (`state-completeness`, `form-ux`, `ux-copy`), but keep this report to what happens *between* screens. Mention per-screen problems briefly and point at `/ux-audit` for them.

## Hand back

```
# UX flow — <flow>

## Map
<ASCII diagram: steps, edges, ✗ on broken edges>

| Step | Route / file | Entry points | State lives in | Back | Refresh | Escape |
|---|---|---|---|---|---|---|

## Findings
| # | Severity | Between | Issue | Fix | Where |
|---|---|---|---|---|---|
| 1 | Blocker | payment → error | Declined card goes to /error with no link back; cart is kept but unreachable | Show the decline inline on payment, keep the card form, offer retry | payment.tsx:57 |

## What already works
- ...

## Not verifiable
- <what wasn't walked in a browser, external steps like the payment provider or email link>
```

Every finding names the two screens it lives between (or the step and the edge) and a fix you can apply. Don't edit files. End by offering to fix the Blockers and Majors.
