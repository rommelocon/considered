---
name: state-completeness
description: Use whenever a component fetches data, submits data, lists things or depends on permissions or network. Covers every state it can actually be in — loading, empty, error, success, plus partial, offline, stale and permission-denied where they apply.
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
| **Overflow** | User content | Long names, 0 items, 1 item, 10 000 items, RTL text, big numbers |

## Procedure
1. List the data each component depends on and every way it can resolve.
2. Fill the table above for the component — mark N/A rows with why.
3. Check the code has a branch for each non-N/A row (`isLoading`, `error`, `data.length === 0`, …). A missing branch is a **Must fix**.

## Copy
The wording for every state lives in `ux-copy`: errors say what happened and what to do (§2), empty states name the next action (§3), and success and loading text say what happened and what's loading (§4). Never "Something went wrong", "No data" or a raw error code on its own.
