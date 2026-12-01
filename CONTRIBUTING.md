# Contributing

Considered is a Claude Code plugin made of Markdown: one command and six skills. Most changes are writing. The bar is that every rule tells Claude **what to do**, concretely enough to check.

## Run it locally

```bash
claude --plugin-dir .
```

## Changing a skill

- Keep the frontmatter `name` the same as the folder name. The `description` says when the skill applies.
- Write rules as instructions you can check. "Use good spacing" is not a rule.
- End the skill with `## Checks`: a short checklist with one line per rule that matters most.
- When behaviour changes, update the README and CHANGELOG.

## Issues and pull requests

Open an issue for bugs in the free edition: a skill that loads when it shouldn't, a finding that's wrong, or a missing state. Pull requests are welcome for this repo's command and skills.
