# Contributing

Considered is a Claude Code plugin made of Markdown (commands, skills, one sub-agent), a few dependency-free Node scripts, and an eval suite. Most changes are writing. The bar: every rule tells Claude **what to do**, concretely enough to check.

## Run it locally

```bash
claude --plugin-dir .                         # load this checkout as the plugin
node --test "scripts/test/*.test.mjs"         # script and hook tests (Node 22+)
claude plugin eval . --case "trigger-<skill>--*" --ablation none --scaffold --trust-plugin --runs 1
```

See [evals/README.md](evals/README.md) for the full suite and what runs where. On Windows, cases that need Bash only run in CI.

## Adding a skill

1. **`skills/<name>/SKILL.md`** with frontmatter:
   ```markdown
   ---
   name: <name>
   description: Use whenever <the situations, in the words a user would type: screens, components, tasks>. <One sentence on what it decides.>
   ---
   ```
   The `description` is the only thing Claude sees when it decides whether to load the skill. Start with "Use whenever…", name concrete triggers (tables, dialogs, translations…), and keep it to two sentences.
2. **Body:** rules a reviewer could check, with numbers where possible (≤ 7 items, ≥ 4.5:1, 200–250 ms). Use tables for "if X, do Y". Point at other skills by name instead of repeating them.
3. **End with `## Checks`**: a short checklist, one line per rule that matters most.
4. **Wire it in:** add it as a lens in `skills/ux-auditor`, `commands/ux-review.md` (with "only if the diff touches …") and `agents/ux-designer.md` where it applies.
5. **Evals:** add `evals/triggers/<name>--should/` (with `stage.sh` if the prompt needs the fixture app) and `evals/triggers/<name>--should-not/`, copied from an existing pair. The should-not prompt is a near miss: same vocabulary, wrong job. Run both once.
6. **Docs:** README skill list and count, `docs/features.md` table, `site/index.html` grid, `plugin.json` and `marketplace.json` descriptions, CHANGELOG.

## Adding a command

`commands/<name>.md` with `description` and `argument-hint` frontmatter (and `allowed-tools` if it should be restricted). Include:
- **When:** one line.
- **Steps:** which skills it loads, and what it measures with the scripts.
- **Hand back:** the exact output shape in a code block.

Add an eval case in `evals/commands/<name>/` that grades the shape (`regex`), tool use (`tool_used`) and quality against a golden list (`llm`) on the Ledgerly fixture. Then update the same docs as above.

## Scripts

- Node 22+, **no dependencies**. Playwright is optional and resolved from the user's project.
- Each script documents its usage and exit codes at the top, works as a CLI and exports its logic for tests.
- Add tests in `scripts/test/` for every behaviour a skill or command relies on.
- Any number that appears in docs, the site or an eval golden list must come from running a script, not from memory.

## Before opening a pull request

- [ ] `node --test "scripts/test/*.test.mjs"` passes
- [ ] New or changed skills have trigger evals, and you ran them once
- [ ] Counts and lists updated (README, features, site, manifests)
- [ ] CHANGELOG entry under the next version
