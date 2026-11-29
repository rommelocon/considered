---
description: Wireframe + spec before you implement — runs the ux-designer sub-agent. No code until you say go.
argument-hint: "<the screen or feature to design>"
---

# /ux-design

**When:** before you build a new screen or feature.

Feature: `$ARGUMENTS`

## Steps

1. **Check what the project already says.** Look for DESIGN.md, README, PRD/spec files, existing routes and components for this area. Note who the user is, what they're trying to do, and what can go wrong — if the project answers these, don't ask.

2. **Ask only the gaps** (the `intent-discovery` skill). At most three questions, in one message: who is this for, what is the one job, what's the worst thing that can happen. If everything is answered, skip straight to step 3 and say what you inferred.

3. **Hand off to the `ux-designer` sub-agent** with: the feature, the answers, the relevant file paths, DESIGN.md, and the skills folder: `${CLAUDE_PLUGIN_ROOT}/skills`. The sub-agent can't load skills itself, so it reads the `SKILL.md` files from that folder. It returns the design package.

4. **Present the package** exactly as the agent returns it:
   - ASCII wireframe (mobile and desktop if they differ)
   - Action hierarchy (primary / secondary / tertiary)
   - Component spec (each component, its props, which design token it uses)
   - State table (every state the screen can be in, what the user sees, how they get out)
   - Accessibility callouts
   - Open questions

5. **Stop.** End with: *"Say **go** to implement, or tell me what to change."* Write no implementation code in this command.
