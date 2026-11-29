---
description: Audit a screen and fix it — Blockers and Majors always, Minors and Polish when the change is local and safe. Hands back every change mapped to its finding, re-verified, and what's left open and why.
argument-hint: "<file | folder | route | URL>"
---

# /ux-fix

**When:** you've seen the audit (or trust it) and want the problems fixed, not listed.

Target: `$ARGUMENTS`. If it is empty, ask for a file, folder, route or URL in one line and stop.

## Get to source
- *File / folder:* fix those files and the components they render.
- *Route:* find the page and its components in the project.
- *URL:* find the source that serves it in this project (route files, templates). If it isn't in this project, run `/ux-audit` instead and say so. A page you can't edit can't be fixed.
- *Screenshot:* can't be fixed. Run `/ux-audit` on it and stop.

Before editing, run `git status`. If the target files have uncommitted changes, say so in one line. Your edits will mix with them.

## Steps

1. **Audit silently.** Run the `ux-auditor` skill in `audit` mode on the target, with every lens it needs. Keep the full findings list with severities. Measure what can be measured: contrast with `node "${CLAUDE_PLUGIN_ROOT}/scripts/contrast.mjs"`, and layout with the `responsive` *Rendered check* when the page can be rendered.

2. **Decide what to fix.**
   | Severity | Fix? |
   |---|---|
   | Blocker, Major | Always, unless the fix needs something you don't have (see *Leave open*) |
   | Minor, Polish | Only when the change is **local** (within the target's files) and **safe** (no behaviour change for anyone already using it) |

   **Leave open** (list it, don't do it) anything that needs:
   - a product decision: which action is primary, whether delete needs undo or a confirmation, copy that changes what's promised;
   - a backend or API change: an endpoint for undo, error codes the UI can tell apart;
   - a new dependency, or a change outside the target that other screens use (a shared component's API). Changing a shared component's *styles* through DESIGN.md tokens is fine;
   - a value DESIGN.md doesn't have yet. Propose the token instead of hard-coding one.

3. **Fix.** Follow `ux-auditor` fix mode, plus:
   - Reuse existing components and DESIGN.md tokens. If there's no DESIGN.md and the fixes need visual values, run the `design-system` skill first, or keep to fixes that need no new values.
   - Change only what each finding needs: no drive-by refactors, renames or reformatting.
   - Keep behaviour intact: same routes, same data sent, same handlers. A `<div onclick>` becomes a `<button type="button">` with the same handler.
   - Copy follows `ux-copy`, and accessible markup follows `accessibility`.

4. **Verify.** Re-run what measured the problems: contrast pairs you changed, the rendered check at 360 / 375 / 1280 px, and the project's own type-check, lint and tests if it has them (`package.json` scripts). A fix that fails verification gets fixed or moved back to *Open*. Never report it as done.

## Hand back

```
# UX fix — <target>

## Fixed
| # | Finding | Severity | Change | file:line |
|---|---|---|---|---|
| 1 | Delete icon is a div: no name, no keyboard | Blocker | `<button type="button" aria-label="Delete invoice INV-1042">` | index.html:41 |

## Verified
- Contrast: <pair> <before> → <after> (computed)
- Rendered 360 / 375 / 1280 px: <holds / what still overflows>
- <type-check / lint / tests>: <pass / fail / none in project>

## Open (not fixed)
| # | Finding | Severity | Why it's open | What it needs |
|---|---|---|---|---|
| 1 | Deletes have no undo | Blocker | Needs an undo endpoint | Backend: soft delete + restore |

## Not verifiable
- ...
```

Every finding from step 1 appears in exactly one of *Fixed* or *Open*. Nothing is dropped silently. If a section is empty, write "None."
