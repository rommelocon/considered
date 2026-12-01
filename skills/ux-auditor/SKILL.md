---
name: ux-auditor
description: Use when pointed at any existing UI — a file, URL, component or screenshot — with "audit" (returns a severity-ranked fix list) or "fix" (returns the fixed code with the findings it addresses). Powers /ux-audit.
---

# UX Auditor

Two modes. Default is **audit** unless the user says fix.

## Audit mode
1. Establish intent (`intent-discovery`, inferred — don't ask unless the screen is meaningless without it).
2. Walk the screen through each lens and collect findings:
   - Hierarchy — `information-hierarchy`
   - States — `state-completeness`
   - Feedback & affordance — `feedback-affordance`
   - Copy — `ux-copy` (outcome-named actions, errors with a way forward, empty states with a next action, one term per concept; severities in its table)
   - Forms, responsive, navigation, data display, visual character, design system and accessibility — use the matching skill if it's installed (`form-ux`, `responsive`, `navigation`, `data-display`, `visual-character`, `design-system`, `accessibility`; they come with Considered Pro). If it isn't, report only problems you can point at and verify, such as an unlabeled input, a focus outline removed with nothing in its place, or a layout that overflows at 360 px. Never estimate a contrast ratio: compute it or list it under *Not verifiable*.
3. Every finding has: **severity**, **element** (selector, `file:line`, or a description precise enough to find it in the screenshot), **issue** (what goes wrong for whom), **fix** (concrete and applicable — a value, a component, a sentence of copy).
4. Rank by severity, then by how many users hit it. Pull the three highest-impact fixes into **Top 3**.
5. List **what already works** — specific, so fixes don't undo it.

### Severity
| Level | Meaning | Review bucket |
|---|---|---|
| **Blocker** | Can't finish the task, data loss, inaccessible to keyboard/screen-reader users, harmful worst case unguarded | Must fix |
| **Major** | Finishes with real friction or real error risk; missing state | Must fix / Should fix |
| **Minor** | Slows down or confuses | Should fix |
| **Polish** | Works, but reads as a default | Nice to fix |

### Not findings
Vague advice ("improve spacing"), personal taste without a reason, anything you can't point at. Drop them.

## Fix mode
1. Run audit mode silently.
2. Fix Blockers and Majors; fix Minors and Polish when the change is local and safe.
3. Don't change behaviour beyond what a finding requires. Reuse existing components and DESIGN.md tokens.
4. Return the changed code plus a table mapping each change to the finding it addresses, and the findings left open with why.

```
| Finding | Severity | Change | file:line |
```
