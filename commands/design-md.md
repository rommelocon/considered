---
description: Write DESIGN.md on purpose, from the tokens already in the code plus a visual direction, without touching a single component. With --check, report drift between DESIGN.md and the code instead.
argument-hint: "[--check] [folder — defaults to the project root]"
---

# /design-md

**When:** at the start of a project, before the first screen, or when DESIGN.md and the code have drifted apart. `/restyle` also writes DESIGN.md, but it changes your code. This command only writes the doc.

Arguments: `$ARGUMENTS`. If it contains `--check`, run **Check**; otherwise run **Write**. Any other argument is the folder to treat as the project root (default: the current one).

## Write

1. **Look first.** If DESIGN.md exists (root or `docs/`), say so and switch to **Check**. Then offer to fill the sections it's missing. Never overwrite it silently.

2. **Harvest** what's already decided, following `design-system` §2: custom properties, `@theme`, `tailwind.config.*`, theme files (MUI, Chakra, styled-components), font imports, and the most repeated literal values. `node "${CLAUDE_PLUGIN_ROOT}/scripts/token-drift.mjs" [folder] --harvest` lists every custom property with its value and use count, every hard-coded colour with its count and locations, Tailwind default-palette classes, and the token files it can't parse (read those yourself). Mark each value **keep** (consistent, chosen) or **default** (framework palette, system stack, one-offs).

3. **Find the direction** with `visual-character`: three nouns, a feeling, an outside reference. Derive the missing and *default* values from it. Learn what the product is from the README, routes and copy, and from `intent-discovery` if that isn't enough.

4. **Write DESIGN.md** with every section in `design-system` §3:
   - Character, Type, Colour, Space, Finish, Components, Patterns, Responsive, Voice (with Glossary), Don'ts.
   - Name tokens as the code names them. For a value the code doesn't have yet, propose a name in the project's style and mark it *new*.
   - Fill the Colour contrast table with ratios computed by `contrast.mjs` (`design-system` §5), light and dark.
   - Include in Voice the terms the product already uses (`ux-copy` §5), with synonyms flagged.

5. **Touch nothing else.** No component, stylesheet or config changes. If adopting the doc needs code changes (a new token layer, replacing defaults), list them under *Next steps* and point to `/restyle`.

### Hand back
```
# DESIGN.md written — <path>

## Harvested (kept)
| Token / value | From | Used × |

## Decided (new or replacing a default)
| Token | Value | Replaces | Why |

## Contrast (computed)
| Pair | Theme | Ratio | Passes |

## Next steps
- <code changes needed to follow the doc; run /restyle to apply>
```

## Check (`--check`)

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/token-drift.mjs" [folder]`. Exit 1 means there is no DESIGN.md: say so and offer **Write**. Exit 2 means drift was found.
2. Read every file it lists under *Token sources not parsed* (e.g. a Tailwind v3 config) and compare those tokens with DESIGN.md by hand.
3. Re-compute the contrast pairs DESIGN.md claims, using `contrast.mjs` on the current values. A ratio that no longer matches is drift.
4. Report. Don't fix anything unless asked.

```
# DESIGN.md drift — <path>

## In code, not in DESIGN.md
- `--token` — file:line — add to the doc, or remove if unused
## In DESIGN.md, not in code
- `--token` — define it, or delete it from the doc
## In DESIGN.md but never used
- `--token`
## Used but never defined (bug)
- `--token` — file:line
## Hard-coded values that bypass both
| Value | × | Where | Nearest token |
## Framework default palette
| Class | × | Where |
## Contrast claims that are out of date
| Pair | Doc says | Now |
## Not checked
- <token sources read by hand, or not readable>
```

Group the hard-coded values by the token they should use (nearest colour in the doc), so the fix list is short. If there is no drift, say "No drift." and stop.
