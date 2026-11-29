# Considered docs

| Doc | What's in it |
|---|---|
| [features.md](features.md) | Everything Considered does today (v1.0.0): the 6 commands, the 11 skills, the sub-agent, and what each one hands back. |
| [roadmap.md](roadmap.md) | What's planned next, why each item is needed, and the gaps in v1.0.0 it closes. |

New here? Start with the [README](../README.md) for install, then [features.md](features.md).

## How the pieces fit

```
you type             runs                          hands back
─────────────        ──────────────────────        ─────────────────────────────
/ux-design     ──▶   intent-discovery              wireframe, components,
                     └▶ ux-designer sub-agent      states, a11y callouts
                        (hierarchy, forms, states,
                         feedback, responsive,
                         design-system)

/restyle       ──▶   design-system                 before → after table,
                     visual-character              DESIGN.md, presentation-only
                     responsive                    file changes

/ux-audit      ──▶   ux-auditor (audit mode)       Top 3, severity-ranked
                     + the lenses the screen needs findings, what works

/ux-review     ──▶   the lenses, on the diff only  must fix / should fix /
                                                   nice to fix, file:line
```

Outside the commands, Claude loads the skills on its own whenever it writes or changes UI. Every decision lands in one file, `DESIGN.md`, so the next session follows it too.
