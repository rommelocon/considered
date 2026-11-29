---
name: intent-discovery
description: Use before writing any new UI — a screen, page, modal, flow or component. Forces the who / what / worst-case questions first, and answers them from the project when it can instead of asking. Also used by /ux-design.
---

# Intent Discovery

No UI line is written until three things are known. Everything else (hierarchy, states, copy) is derived from them.

## The three questions
1. **Who** is on this screen? Role, expertise, device, how often they come here. ("Warehouse staff on a shared Android scanner, 40 times a shift" designs differently from "a first-time buyer on desktop".)
2. **What** is the one job? A verb phrase the user would say: "approve this week's timesheets". If you have two jobs, you have two screens or a primary and a secondary.
3. **Worst case** — what's the most expensive thing that can go wrong? Paying twice, deleting the wrong record, sending to the wrong person, losing a half-filled form, acting on stale data.

## Answer from the project first
Before asking, look in: DESIGN.md, README, PRD/spec/`docs/`, issue text the user pasted, route and component names, existing copy, data models (a `role` enum tells you who). Write what you inferred and where you found it.

## Ask only the gaps
- One message, at most three questions, each with your best guess so the user can just say "yes".
- If all three are answered, don't ask. State them and move on.

## Output
```
Who: …        (source: …)
Job: …        (source: …)
Worst case: … (source: …)
```

## How it constrains everything after
- **Who** → density, vocabulary, target size, whether shortcuts matter (`information-hierarchy`, `responsive`).
- **Job** → the single primary action.
- **Worst case** → which actions need confirmation or undo (`feedback-affordance`), which states must be designed first (`state-completeness`), which fields need validation (`form-ux`).
