---
description: A prioritized, actionable UX audit of a file, URL, or screenshot — issues ranked by severity, each tied to an element with a fix.
argument-hint: "<file | URL | screenshot path> [--format json]"
---

# /ux-audit

**When:** on a screen already shipped, yours or anyone's.

Target: `$ARGUMENTS` without any `--format …` flag. If it is empty, ask for a file, URL or screenshot in one line and stop.

## Steps

1. **Get the screen.**
   - *File:* read it and the components it renders.
   - *URL:* open it in a browser tool if one is available, so you see the rendered page and not just the markup. Then run the `responsive` *Rendered check* at 360, 375 and 1280 px: the layout probe at each width, plus screenshots. With no browser tool, use `render-check.mjs`. If neither works, fetch the markup and list the rendered layout under *Not verifiable*.
   - *File* in a project with a running or startable dev server: do the rendered check on its route too.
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

## Rendered (360 / 375 / 1280 px)
| Width | Holds? | Offenders / clipped | Screenshot |
(omit for screenshots and for files that couldn't be rendered; say why under Not verifiable)

## What already works
- <specific things to keep, so a fix doesn't undo them>

## Not verifiable from this input
- ...
```

Severity: **Blocker** (someone can't finish the task or is harmed), **Major** (finishes with real friction or error risk), **Minor** (slows or confuses), **Polish** (looks unconsidered).

Every finding names a **specific element** and a **fix you can apply**. "Improve hierarchy" is not a finding. Do not edit files — end by offering `/ux-fix <target>` to fix what you found.

## `--format json` (for CI)
When `$ARGUMENTS` contains `--format json`, do the same audit, but make your **final message only this JSON**: no prose and no code fence.
```
{"tool":"considered","command":"ux-audit","version":1,"target":"<target>",
 "top3":[0,3,5],
 "findings":[{"severity":"Blocker|Major|Minor|Polish","file":"path/or/url","line":88,
   "lens":"…","element":"…","issue":"…","fix":"…"}],
 "worksWell":["…"],"notVerifiable":["…"]}
```
`top3` holds indexes into `findings`. For a URL or screenshot with no source file, put the URL or the screenshot path in `file` and leave out `line`. `scripts/findings.mjs` converts this to SARIF or Markdown.
