---
description: A prioritized, actionable UX audit of a file, URL, or screenshot — issues ranked by severity, each tied to an element with a fix.
argument-hint: "<file | URL | screenshot path>"
---

# /ux-audit

**When:** on a screen already shipped, yours or anyone's.

Target: `$ARGUMENTS`. If it is empty, ask for a file, URL or screenshot in one line and stop.

## Steps

1. **Get the screen.**
   - *File:* read it and the components it renders.
   - *URL:* fetch or open it (use a browser tool if one is available, so you see the rendered page, not just markup).
   - *Screenshot:* read the image. Say what you can't verify from pixels alone (focus order, screen-reader labels, hover states).

2. **Run the `ux-auditor` skill in `audit` mode.** It pulls in `information-hierarchy`, `state-completeness`, `form-ux`, `feedback-affordance` and `responsive` as the screen requires.

3. **Report** in exactly this shape:

```
# UX audit — <screen name>

## Top 3
1. <the single change with the biggest effect> — <element> — <fix>
2. ...
3. ...

## All findings
| # | Severity | Element | Issue | Fix |
|---|---|---|---|---|
| 1 | Blocker | `Pay now` button (checkout.tsx:88) | ... | ... |

## What already works
- <specific things to keep, so a fix doesn't undo them>

## Not verifiable from this input
- ...
```

Severity: **Blocker** (someone can't finish the task or is harmed), **Major** (finishes with real friction or error risk), **Minor** (slows or confuses), **Polish** (looks unconsidered).

Every finding names a **specific element** and a **fix you can apply**. "Improve hierarchy" is not a finding. Do not edit files — offer `fix` mode at the end.
