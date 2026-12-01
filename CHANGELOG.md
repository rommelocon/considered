# Changelog

Versions follow [semantic versioning](https://semver.org).

## 2.0.0

Considered is now two editions.

- **Free (this repo):** `/ux-audit` plus six skills: Intent Discovery, Information Hierarchy, State Completeness, Feedback & Affordance, UX Copy and UX Auditor.
- **Considered Pro (on [Agensi](https://www.agensi.io)):** everything else. That's `/restyle`, `/ux-fix`, `/ux-design`, `/ux-review`, `/ux-flow` and `/design-md`, seven more skills, the contrast, render and token-drift scripts, and the guardrail hooks.
- When a URL is audited, `/ux-audit` checks the rendered layout with a browser tool, so it no longer needs the bundled scripts. It also offers to fix the top three findings itself.
- If Pro skills are installed, the UX Auditor uses them. If they aren't, it reports only what it can verify.
