# Evals

Checks that each skill loads when it should (and stays out when it shouldn't), and that each command produces the right report on a known-flawed app. Run with `claude plugin eval`; CI runs both on every change to skills, commands, agents, scripts or evals (`.github/workflows/evals.yml`).

```
evals/
├── triggers/<skill>--should/       a prompt the skill covers → it must load (Skill called ≥ 1)
├── triggers/<skill>--should-not/   a near-miss prompt → it must not load (Skill called 0)
├── commands/<command>/             the command on the fixture, graded on shape, tool use and a golden list
└── fixtures/
    ├── ledgerly/                   a small invoicing app with planted problems
    ├── review-diff/                the flawed "send reminder" dialog /ux-review sees as a diff
    ├── stage-ledgerly.sh           copies ledgerly/ into the eval workspace
    └── stage-review.sh             …as a git repo with a feature branch carrying review-diff/
```

Each case's `stage.sh` calls one of the fixture scripts. The CLI only runs scaffold scripts that are inside the case folder, and only with `--scaffold`.

## Run

```bash
# skill triggering: 26 cases. The Skill call is what's being tested, so there's no without-plugin arm
claude plugin eval . --tag trigger --ablation none --scaffold --trust-plugin

# one skill
claude plugin eval . --case "trigger-form-ux--*" --ablation none --scaffold --trust-plugin --runs 1

# commands (need a shell: Linux/macOS with the sandbox backend, e.g. bubblewrap + socat)
claude plugin eval . --tag command --ablation none --scaffold --trust-plugin --allow-tools Bash Write Edit --runs 1
```

- `--case` takes one glob. Repeating the flag keeps only the last one.
- **Windows:** the eval runner won't grant Bash without a sandbox, so cases that use the bundled scripts (`/ux-audit`, `/ux-review`, `/restyle`) only run on Linux/macOS (CI). Trigger cases and `/ux-design` run anywhere.
- Results go to `evals/results/<timestamp>/` (git-ignored), with an HTML report.
- Cost per full run: triggers ≈ $0.10–0.25 per run × 78 runs; commands ≈ $1–4 each.

## What the planted problems are

The golden lists live in the `matches-golden` grader of each command case (`commands/*/case.yaml`). Every measured value in them (2.53:1, 296 px overflow, the clipped "€1,240,500.00") came from running `scripts/contrast.mjs` and `scripts/render-check.mjs` on the fixture. **If you change the fixture, re-measure and update the golden list.**

## Adding a skill

Add `triggers/<skill>--should/` and `triggers/<skill>--should-not/`. Copy an existing pair and write one realistic prompt the skill covers, plus one near-miss it shouldn't take: same vocabulary, wrong domain (a CLI table for `responsive`, a commit message for `ux-copy`). The grader matches the Skill call's input, `{"skill":"considered:<skill>"}`, so the regex needs to rule out other plugins' skills with the same suffix.

## Script tests

```bash
node --test "scripts/test/*.test.mjs"
```

Covers `contrast.mjs` (reference ratios, formats, OKLCH, alpha, exit codes), `token-drift.mjs` (each drift kind, harvest, exit codes) and `render-check.mjs` (CLI contract always; the planted Ledgerly problems when Playwright resolves from the current folder).
