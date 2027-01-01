# Brief (G0)

## Job

- Product / page: SilkPulse verified World Bank baseline ledger.
- Primary audience: Central Asia macro analysts, students, and strategy-game players; desktop-first with mobile inspection.
- Primary task: inspect real 2015-2025 baseline values, observation years, source URLs, and explicit data gaps for five countries.
- Success signal: within 10 seconds the reader can identify the latest year, value, source, and any N/A gap for a country metric.

## Mode and context

- Mode: `create`; the workspace had no existing product UI or tokens.
- Default context: `operate`.
- Region overrides: source notes and methodology use `read`.
- Locales: `en` for Day 1; Russian copy may be added later without U+2014.
- Themes: `dark` only.

## Content inventory

| Block | Real content source | Status |
|---|---|---|
| Headline | README.md product identity | have |
| Key figures | data/ca_baseline.json | have |
| Country and indicator labels | World Bank API metadata | have |
| Source links | Exact World Bank API URLs stored per metric | have |
| Testimonials / logos | None | none |

## Constraints

- Existing system to reuse: none.
- Brand locks: SilkPulse name; analytical dark theme; no invented baseline numbers.
- Tech stack: Vite, React, TypeScript, Tailwind CSS v4, Zod; ECharts reserved for later days.
- Performance budget: zero runtime API calls, no remote fonts, static JSON bundled at build time.
- Accessibility target: WCAG 2.2 AA plus APCA gate.

## Worker plan

- Builder model family: StepFun Step 5.
- Reviewer model family: unavailable in this session; no cross-family pass is claimed.
- Turn budget: 25 for the shell ticket.
- Fix passes allowed: 2.

## Contrast table

Measured with unmodified `apca-w3` 0.1.9; WCAG ratios use standard relative luminance.

| Pair (fg on bg) | Theme | Size / weight | WCAG | APCA Lc | Pass |
|---|---|---|---|---|---|
| `--text-1` on `--canvas` | dark | 16 / 400 | 16.02 | -97.9 | PASS |
| `--text-1` on `--surface` | dark | 16 / 400 | 15.09 | -97.3 | PASS |
| `--text-2` on `--surface` | dark | 15 / 400 | 11.45 | -78.8 | PASS |
| `--accent-text` on `--surface` | dark | 16 / 500 | 12.85 | -86.2 | PASS |
| `--on-accent` on `--accent` | dark | 16 / 600 | 11.56 | 75.2 | PASS |
| `--border-control` on `--surface` | dark | UI | 6.01 | -45.9 | PASS |
| `--focus` on `--canvas` | dark | UI | 9.05 | -63.1 | PASS |
| `--warning-text` on `--surface` | dark | 15 / 600 | 13.01 | -87.0 | PASS |
| `--success-text` on `--surface` | dark | 15 / 600 | 12.47 | -84.2 | PASS |
