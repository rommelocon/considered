---
name: state-completeness
description: Use whenever a component fetches data, submits data, lists things or depends on permissions or network, and when designing first-run or onboarding. Covers every state it can actually be in — loading, empty, error, success, plus partial, offline, stale and permission-denied where they apply — and the empty product on first run.
---

# State Completeness

The happy path is one state out of many. A screen isn't designed until every state it can reach is.

## The states
| State | Applies when | Design it as |
|---|---|---|
| **Initial / idle** | Before the user does anything | What's pre-filled, what's focused |
| **Loading** | Any async wait | Skeleton matching the final layout for >300 ms waits; inline spinner on the control that triggered it; never a full-page spinner for a partial update. Keep layout stable (no jump when data arrives). |
| **Empty — first use** | No data yet, ever | Say what will appear here and give the one action that creates it |
| **Empty — no results** | A filter/search matched nothing | Echo the query, offer to clear filters |
| **Error — recoverable** | Network, validation, 5xx | What happened in plain words + what to do + a retry. Keep the user's input. |
| **Error — blocking** | 404, deleted, no access | Where to go instead |
| **Success** | After a mutation | Confirm in place (updated row, toast with Undo); don't navigate away silently |
| **Partial** | Some items loaded/failed, some fields saved | Show what worked, mark what didn't, retry just the failures |
| **Offline** | Network can drop (mobile, PWA, field use) | Banner, queued actions marked pending, disable only what truly needs the network |
| **Stale** | Data can change underneath (dashboards, shared records) | "Updated 4 min ago", refresh, conflict message on save |
| **Permission-denied** | Roles exist | Hide what they can never do; disable with a reason what they could do with access |
| **Overflow** | User content | Long names, 0 items, 1 item, 10 000 items, RTL text, big numbers, 40 % longer translations (`ux-copy` §7) |

## The empty product — first run
An empty list is one state. A brand-new account where *every* screen is empty is another, and it's where most users leave. Design it on purpose.
- **One step to value.** Find the smallest action that shows the product working (send one invoice, import one file, invite one teammate) and make it the first screen's single primary action. Everything else in setup (profile, preferences, integrations) waits until after the user has seen value.
- **Ask only what this step needs.** Don't front-load a multi-page setup wizard. Defer optional fields to when they matter, and prefill what's known (`form-ux` smart defaults).
- **Sample data vs blank slate:**
  - *Sample data* when the product only makes sense populated (dashboards, analytics, boards). Label it clearly ("Sample data"), keep it out of real totals and exports, and one click removes it.
  - *Blank slate* when the user's own data is quick to add, or sample data would be confused with real records (finance, health, anything sent to customers). It says what will appear and offers the one action that creates it (§ Empty — first use), plus import if they have data elsewhere.
- **Checklists** (3–5 items, each a real task with a link to do it) are fine for multi-step setup. They show progress, tick themselves off when the task is done anywhere in the app, can be dismissed, and **disappear when complete**. They never sit on the home screen forever.
- **No product tour before the user has done anything.** Teach in place, at the moment of need: an inline hint next to the empty state, or a one-time tip the first time a feature is reachable. Every hint can be dismissed and doesn't come back once it is.
- **The second session matters too.** On return, land on the next unfinished step or on the work they started, not back at the start.
- **Don't** use confetti or celebration for trivial steps, or block the app behind setup that could be skipped ("Skip for now" is always available unless the step is truly required, like verifying an email to send mail).

## Procedure
1. List the data each component depends on and every way it can resolve.
2. Fill the table above for the component — mark N/A rows with why.
3. Check the code has a branch for each non-N/A row (`isLoading`, `error`, `data.length === 0`, …). A missing branch is a **Must fix**.

## Copy
The wording for every state lives in `ux-copy`: errors say what happened and what to do (§2), empty states name the next action (§3), and success and loading text say what happened and what's loading (§4). Never "Something went wrong", "No data" or a raw error code on its own.
