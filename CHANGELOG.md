# Changelog

All notable changes to Considered. Versions follow [semantic versioning](https://semver.org): new commands, skills and options are minor; anything that changes a command's output shape or removes a feature is major.

## 1.1.0

Everything on the v1.0.0 roadmap.

### Commands (4 → 7)
- **`/ux-fix <target>`**: audit, then fix Blockers and Majors (Minors and Polish when local and safe). Re-verifies its own fixes and hands back Fixed / Verified / Open, with every finding in exactly one.
- **`/ux-flow <flow>`**: maps a multi-screen flow from routes, links, redirects and guards, and finds what breaks between screens (return paths, Back and refresh, escape, progress, error recovery, dead ends).
- **`/design-md [--check]`**: writes DESIGN.md from the tokens already in the code without touching components; `--check` reports drift.
- `/ux-review` and `/ux-audit`: **`--format json`** for CI.
- `/ux-review`: configurable base branch, blocking severities and ignored paths; native file types.
- `/restyle`: computed contrast, rendered checks, paired before/after screenshots (light and dark).
- `/ux-audit`: rendered checks for URLs; ends by offering `/ux-fix`.
- `/ux-design`: the `ux-designer` sub-agent now reads the skill files it applies (it has no Skill tool).

### Skills (9 → 13)
- **Accessibility** (WCAG 2.2 AA, native platforms), **UX Copy** (including i18n and RTL), **Navigation**, **Data Display**.
- Theming and dark mode (`visual-character`, `design-system`), Motion (`feedback-affordance`), first run (`state-completeness`), native platform notes (`responsive`, `form-ux`, `accessibility`).

### Scripts (new)
- `contrast.mjs`: WCAG ratios for hex, rgb, hsl and oklch. Never rounded up.
- `layout-probe.js` + `render-check.mjs`: overflow, clipped figures, small targets and small inputs at 360 / 375 / 1280 px, light or dark, with screenshots.
- `token-drift.mjs`: DESIGN.md vs code drift, and `--harvest`.
- `findings.mjs`: validates findings JSON, converts it to SARIF, a GitHub review or Markdown, and fails on must fix.
- `config.mjs`: reads `.claude/considered.json`.

### Hooks (new, opt-in)
- `SessionStart` loads DESIGN.md. `PostToolUse` flags raw colours, palette classes and unknown fonts in UI edits. Off unless `"guardrails": true`.

### Quality
- Plugin evals: 28 trigger cases (13 skills), 7 command cases on the Ledgerly fixture with golden findings.
- Script tests (`node --test "scripts/test/*.test.mjs"`), and CI in `.github/workflows/evals.yml`.
- `docs/examples/`: a finished DESIGN.md and a pull request workflow.

## 1.0.0

Initial release: `/restyle`, `/ux-audit`, `/ux-design`, `/ux-review`, nine skills and the `ux-designer` sub-agent.
