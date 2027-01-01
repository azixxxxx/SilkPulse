# SilkPulse: Complete 0-to-100% StepCode `/goal` Prompt Suite (macOS)

Agreed by Root Architect + Astra High (`codex/gpt-6.3-astra`, `reasoningEffort: high`) after auditing Day 1 in `C:\Users\Азим\Documents\Projects\SIlkPulse` (`37/37` Vitest pass, `tsc --noEmit` exit 0, `vite build` exit 0).

## Execution Order & Operating Rules
- **Authoring:** Run Goals `1 -> 5` sequentially in **StepCode (`step-5`)** on macOS.
- **UI Strictly Last:** Goals `1 -> 4` MUST NOT touch `web/`, CSS, or `.frontcraft/`. Run **Goal 5** only after Goals `1 -> 4` pass T3 review AND your updated `frontcraft` skill is installed on macOS.
- **Between Every Goal:** Stop and run a read-only T3 verification review (`Astra Medium`) before starting the next `/goal`.
- **Tariff Window:** Jan 2-3 (Sat-Sun) are 24/7 off-peak 1x for `step-5`. On weekdays avoid Mon-Fri `09:00-12:00` and `14:00-18:00 UTC+8` (`04:00-07:00` and `09:00-13:00 MSK`).

---

## Mac Transfer Checklist (Before Goal 1)
1. Push clean `SIlkPulse` sources (excluding `node_modules/` and `dist/`) from Windows to `https://github.com/azixxxxx/SilkPulse`.
2. On macOS:
   ```bash
   git clone https://github.com/azixxxxx/SilkPulse.git
   cd SilkPulse
   node -v          # v24+
   pnpm -v          # 11.28.5 (matches packageManager)
   python3 --version
   step --version
   pnpm install --frozen-lockfile
   pnpm exec vitest run && pnpm exec tsc --noEmit && pnpm run build
   ```

---

## `/goal 1` — Typed Domain Contracts, Imputation Provenance & macOS/StepPage Portability

**Purpose:** Lock every P0/P1 contract before writing equations so engine, game, compiler, and UI share one canonical model.

```text
/goal Establish the complete typed domain foundation for SilkPulse on macOS using step-5.

First read AGENTS.md, README.md, docs/SPEC.md, docs/ROADMAP.md, HANDOFF.md, and all existing files in engine/, data/SOURCES.md, package.json, tsconfig.json, vite.config.ts, and vitest.config.ts.
Check the active git branch and preserve unrelated changes.
Write failing deterministic tests first. Do NOT modify or refresh data/ca_baseline.json. Do NOT edit web/, CSS, page layouts, or .frontcraft/. Do NOT run git commit, git push, or deploy.

Owned scope:
- engine/{types,schemas,initialize,policy,assumptions,index}.ts
- engine/__tests__/*
- package.json, tsconfig.json, tsconfig.engine.json (pure-engine typecheck with no DOM/Node lib), vite.config.ts, vitest.config.ts, .gitattributes, .gitignore
- docs/SPEC.md (sync updated contracts), HANDOFF.md

Required contracts and fixes:
1. Five-country canonical policies (`engine/policy.ts`, `engine/types.ts`, `engine/schemas.ts`):
   - Define `Policies = Readonly<Record<CountryCode, PolicyLevers>>` plus `DEFAULT_POLICY_LEVERS`, `createDefaultPolicies()`, and `broadcastPolicy(levers: PolicyLevers): Policies`.
   - Tighten `PolicyLeversSchema.educationItSpend` to `0..15` (% of GDP, documented as a model bound) while keeping the other 5 SPEC bounds (`taxRateDelta: -5..5`, `energyCapexMix: hydro|gas|nuclear|renewables`, `transitCustomsReform: 0..100`, `waterCooperation: 0..100`, `policyRateDelta: -4..6`).
   - Implement `resolvePolicies(base: Policies, patch: ScenarioPatch, year: number): Policies` that applies active `leverDeltas` + optional `energyCapexMix`, clamps/validates resulting policies, and never mutates inputs.
2. Closed strict schemas for shocks and Step 5 patches (`engine/schemas.ts`):
   - Define closed `ShockChannelSchema` union:
     `"syrDaryaFlow" | "amuDaryaFlow" | "irrigationWater" | "oilPrice" | "gasPrice" | "goldPrice" | "uraniumPrice" | "cottonPrice" | "transitDemand" | "remittances" | "winterPowerDemand" | "exportDemand" | "fdiDemand"`.
   - Lock `LeverDeltasSchema` (closed keys = numeric levers only, strict delta bounds: `taxRateDelta` ±5, `transitCustomsReform` ±100, `waterCooperation` ±100, `policyRateDelta` ±6, `educationItSpend` ±15) and `ShockMultipliersSchema` (closed `ShockChannel` keys, finite range `0..3`, neutral `1.0`).
   - Update `ScenarioCountryPatchSchema` to allow `leverDeltas`, optional categorical `energyCapexMix`, and `shockMultipliers`; reject empty patches (at least one change required), unknown keys, duplicate countries, non-finite values, or horizon past 2040.
   - Share `ShockMultipliersSchema` with `ShockCardSchema.multipliers` (keep existing `irrigationWater: 1.1` valid).
3. Cross-border CausalEdge & per-metric bounds (`engine/types.ts`, `engine/assumptions.ts`):
   - Upgrade `CausalEdge` to `{ year, fromCountry, toCountry, fromNode, toNode, delta, unit, chainId, order: 1 | 2 | 3, explanation }`.
   - Define an explicit `METRIC_BOUNDS` and unit registry in `engine/assumptions.ts` with per-metric physical bounds (CRITICAL: `waterStress` real baseline is `123.03%` in UZ and `135.21%` in TM, and `fdi` in KZ is `-0.31%` — NEVER enforce a blanket `0..100` clamp across metrics!).
   - Document an explicit reconciliation rule for `hydroShare` (2024) vs `renewablesShare` (2021) so they are never naively summed or subtracted.
4. Immutable baseline initialization with provenance (`engine/initialize.ts`):
   - Implement `initialize(baseline: BaselineData): InitialState` that preserves frozen `BaselineData` untouched (deep-read-only, keeping all 5 real World Bank `null` gaps: TM inflation/debt/remittances, UZ debt, TJ debt).
   - Inside `InitialState` ONLY, impute the 5 missing values using the cross-country median of the latest non-null observations from donor countries, recording full provenance `{ value, origin: "observed" | "imputed", method, donorCountries, donorYears, uncertainty: "low" | "medium" | "high" }` for every metric.
   - Add Zod refinements checking ISO3-to-CountryCode match, latest history year match, and unique `gaps`.
5. Portability & build hygiene:
   - Add `.gitattributes` enforcing LF line endings for text/JSON/TS/MD files.
   - Update `vite.config.ts` to include `base: "./"` for subpath-safe static hosting on StepPage.
   - Update `package.json` `data:fetch` to use `python3` (or portable script) and add `"typecheck:engine": "tsc -p tsconfig.engine.json --noEmit"` enforcing zero DOM/Node types inside `engine/`.
   - Expand `vitest.config.ts` include globs to `["engine/__tests__/**/*.test.ts", "compiler/__tests__/**/*.test.ts", "geo/__tests__/**/*.test.ts"]`.
   - Update `engine/index.ts` stub signature to `simulate(baseline, policies: Policies, shocks?, patches?)` (still throwing explicit Day 2 stub error — zero fake forecasts yet!).

Acceptance gate (run with explicit timeouts and report verbatim output):
- `pnpm exec vitest run` (all 37 original tests preserved + new negative & provenance tests passing)
- `pnpm exec tsc --noEmit` and `pnpm run typecheck:engine` (exit 0)
- `pnpm run build` (exit 0, verify `dist/index.html` uses relative `./assets/` paths)
- Verify `git status` shows zero edits in `web/` and `data/ca_baseline.json`.
Update `HANDOFF.md` (`<= 80` lines) with the accepted public API and stop for T3 review.
```

---

## `/goal 2` — Deterministic 5-Country Causal Simulation Engine (`40+` Tests + `< 15ms`)

**Purpose:** Build the single shared pure-TS annual transition reducer (`stepYear`) and `simulate()` engine powering Sandbox, Game, and Step 5 Scenario Lab.

```text
/goal Replace the simulate() stub with the complete deterministic five-country annual causal engine for SilkPulse (2026-2040) on macOS using step-5.

First read AGENTS.md, README.md, docs/SPEC.md, HANDOFF.md, and all files in engine/.
Write failing deterministic tests first. No placeholders, fake constant trajectories, TODOs, weakened tests, or web/ changes. Never modify data/ca_baseline.json. Do NOT edit web/, CSS, or .frontcraft/. Do NOT commit, push, or deploy.

Owned scope:
- engine/{step,simulate,macro,water,energy,trade,social,trace,calibration,coefficients,index}.ts
- engine/__tests__/{engine-invariants,engine-nexus,engine-shocks,engine-calibration,engine-bench}.test.ts
- docs/MODEL.md, HANDOFF.md

Required architecture & domain mechanics:
1. Single synchronous reducer shared by all modes (`engine/step.ts`, `engine/simulate.ts`):
   - Export `stepYear(state: ModelState, input: YearInput): YearResult` and `simulate(baseline: BaselineData, policies: Policies, shocks?: readonly ShockCard[], patches?: readonly ScenarioPatch[]): SimulationResult`.
   - Simultaneous annual state transition across all 5 countries (`KZ`, `UZ`, `KG`, `TJ`, `TM`) computed strictly from the immutable previous year's state (zero iteration-order dependency!).
   - Produce all 25 `SimulationMetricKey` trajectories x 5 countries x 15 years (`2026..2040`) = 1,875 finite numeric points, strictly validated by `SimulationResultSchema` and per-metric bounds from `engine/assumptions.ts`.
2. Coupled domain subsystems (documented in `docs/MODEL.md` with exact equations, units, and coefficients):
   - **Macro & Fiscal (`macro.ts`):** Historical 2015-2025 population & trend calibration (no future look-ahead), consistent real growth vs nominal USD GDP (`gdpPerCapita === gdp / population`), tax revenue/policy spend/capex cost -> `fiscalBalance` -> `debtToGdp` with consistent interest-rate dynamics; `policyRateDelta` dampens inflation with growth drag.
   - **Water-Energy Nexus (`water.ts`, `energy.ts`) — Signature Regional Mechanic:** Separate **Syr Darya** (`KG -> UZ, KZ`) and **Amu Darya** (`TJ -> UZ, TM`) basins. Upstream winter hydro release creates an explicit trade-off between upstream winter `powerBalance` / `electricityDeficit` and downstream summer `irrigationWater`. Downstream water deficit transmits to `agricultureGdp`, `foodInflation`, headline `inflation`, and `stabilityIndex`. Raising `waterCooperation` (joint water-energy treaty) measurably reduces BOTH upstream winter deficit AND downstream drought penalty simultaneously. Energy capex mix (`hydro | gas | nuclear | renewables`) carries realistic fiscal cost and construction lead time (nuclear/hydro slower than solar/gas).
   - **Trade, Commodities & Remittances (`trade.ts`):** Explicit Middle Corridor transit channel boosted by `transitCustomsReform` (with KZ/UZ/TM corridor synergy); country-specific commodity exposures (KZ oil/uranium, TM gas, UZ/KG gold/cotton, TJ/KG/UZ remittances).
   - **Structural & Social (`social.ts`):** `educationItSpend` builds `humanCapitalIndex` and TFP growth with an explicit 3-5 year lag; `stabilityIndex` responds to inflation, food inflation, electricity deficit, and real GDP/capita momentum.
3. Causal Trace Attribution (`trace.ts`):
   - Every year records genuine causal edges `{ year, fromCountry, toCountry, fromNode, toNode, delta, unit, chainId, order, explanation }` capturing 1st, 2nd, and 3rd-order cross-border ripples (e.g., Syr Darya drought -> KG hydro -> UZ irrigation -> UZ foodInflation -> UZ stabilityIndex).
   - Select top-5 edges per year by normalized contribution magnitude with deterministic tie-breaking.
4. Verification Suite (`40+` substantive engine tests BEYOND the Day 1/Goal 1 suite):
   - Structural invariants: 1,875 finite values, zero `NaN`/`Infinity`, `gdpPerCapita === gdp / population`, per-metric bounds respected, exact byte-identical determinism across repeated runs, order-invariance.
   - Sign, monotonicity & lag tests (counterfactual vs neutral baseline):
     - Syr Darya `-25%` drought lowers downstream UZ/KZ `irrigationWater`, raises `foodInflation`, lowers `stabilityIndex`
     - Raising `waterCooperation` mitigates both upstream winter deficit and downstream drought penalty
     - Raising `transitCustomsReform` increases `transitVolume` & exports
     - Raising `policyRateDelta` reduces `inflation` with near-term `gdpGrowth` drag
     - Raising `educationItSpend` shows stronger growth impact in years `t+3..t+5` than year `t+0`
     - Sensitivity check confirming imputation uncertainty on the 5 baseline gaps stays bounded and explicit
   - **15 named macro-shock stress scenarios** (Syr Darya `-25%` drought, Amu Darya `-25%` drought, oil `$45` with explicit reference price, Middle Corridor `+40%`, winter power spike, remittances `-25%`, gold boom, uranium boom, gas price drop, joint KZ-UZ nuclear + digital customs pact, etc.) — all finite, sign-verified, non-degenerate.
   - **Reproducible benchmark:** 100 warmup + 1,000 timed full 15-year `simulate()` runs (including trajectory assembly + causal traces); report `p50`, `p95`, `max` in ms (target `p50 < 10ms`, hard gate `p95 < 15ms`).

Acceptance gate:
- `pnpm exec vitest run` (all prior tests + 40+ new engine tests PASS)
- `pnpm exec tsc --noEmit` and `pnpm run typecheck:engine` (exit 0)
- `pnpm run build` (exit 0)
- Report benchmark `p50`/`p95`/`max` and zero edits in `web/`.
Update `HANDOFF.md` (`<= 80` lines) and stop for T3 review.
```

---

## `/goal 3` — Complete Headless 10-Turn Crisis Game («Council of Central Asia»)

**Purpose:** Implement and verify the entire 10-turn game state machine, 15 crisis cards, resource constraints, scoring, archetypes, and deterministic replay using the exact `stepYear` reducer — zero UI yet.

```text
/goal Build the complete headless 10-turn crisis game "Council of Central Asia" (engine/game/) on macOS using step-5.

First read AGENTS.md, docs/SPEC.md, docs/MODEL.md, HANDOFF.md, and engine/.
Reuse the existing `stepYear` reducer strictly — NEVER duplicate economic formulas.
Write failing deterministic tests first. No React, DOM, network, localStorage, map, or web/ changes. Never modify data/ca_baseline.json. Do NOT commit, push, or deploy.

Owned scope:
- engine/game/{types,cards,actions,reducer,resources,score,replay,index}.ts
- engine/index.ts (re-export public game API cleanly)
- engine/__tests__/game*.test.ts
- docs/GAME.md, HANDOFF.md

Required public API & mechanics:
1. Public API:
   - `createGame(initial: InitialState, config: GameConfig): GameState` (supports playing as any single country `KZ | UZ | KG | TJ | TM` OR regional `"COUNCIL"` mode, with explicit deterministic `seed`).
   - `legalActions(game: GameState): readonly GameAction[]`
   - `playTurn(game: GameState, actions: readonly GameAction[]): TurnResult`
   - `scoreGame(game: GameState): ScoreBreakdown`
   - `replayGame(initial: InitialState, replay: GameReplay): GameState`
2. Exact 10-turn calendar semantics (tested explicitly):
   - 10 annual turns covering decisions for years `2026..2035`, advancing state from start of `2026` to end-of-horizon `2036` (turn 11 strictly rejected).
3. 15 distinct deterministic Crisis Event Cards (`cards.ts`):
   - Bilingual metadata (RU + EN titles/descriptions; ZERO em-dash `U+2014` in Russian text, use Russian guillemets `«...»`), exact `ShockCard` payloads covering regional crises (Syr Darya drought `-25%`, Amu Darya drought, Middle Corridor boom `+40%`, Oil `$45`, Winter energy deficit, Remittance drop `-20%`, EAEU/EU tariff reform, Uranium demand boom, Gold rally, Cotton shock, Grid cascade, Regional water treaty summit, Tech FDI wave, Food price spike, Sovereign rate tightening).
   - Seeded deck draw with zero duplicate cards in a single 10-turn game; multi-year shock effects persist correctly across subsequent turns.
4. Actions, resources & anti-deadlock guarantee (`actions.ts`, `resources.ts`):
   - Player chooses 1-2 compatible policy actions per turn within per-turn `fiscalBudget` points and `politicalCapital` (`0..100`).
   - Reject illegal/incompatible/over-budget actions cleanly WITHOUT mutating `GameState`.
   - Always include at least one zero-cost fallback / stabilization action so a player can NEVER deadlock even at low budget/capital.
5. Composite endgame scoring & 5 Policy Archetypes (`score.ts`):
   - Transparent weighted breakdown across: GDP/capita growth, inflation control, water-energy resilience, debt discipline, and regional stability.
   - Map outcomes to 5 distinct bilingual archetypes (`Транзитный тигр`, `Водный дипломат`, `Ресурсная ловушка`, `Технологический рывок`, `Хрупкий баланс` + EN equivalents), provably reachable via distinct strategies.
6. Verification Suite (`engine/__tests__/game*.test.ts`):
   - Dedicated test for each of the 15 crisis cards verifying distinct macro/cross-border impact.
   - 100 fixed seeds x all 6 roles (`KZ`, `UZ`, `KG`, `TJ`, `TM`, `COUNCIL`) full 10-turn simulation test: zero deadlocks, zero negative budget, `politicalCapital` bounded `0..100`, turn 11 rejected.
   - Exact equivalence test verifying game turn transitions match direct `stepYear` execution.
   - Exact deterministic `replayGame` test producing byte-identical final `GameState` & `ScoreBreakdown`.
   - Strategy differentiation test confirming opposite strategies yield materially different scores & archetypes.

Acceptance gate:
- `pnpm exec vitest run`, `pnpm exec tsc --noEmit`, `pnpm run typecheck:engine`, `pnpm run build` all exit 0.
- Zero edits in `web/` and `data/ca_baseline.json`.
Update `HANDOFF.md` (`<= 80` lines) and stop for T3 review.
```

---

## `/goal 4` — 12 Offline Scenario Presets, Step 5 NL Compiler & Real Natural Earth Geo Data

**Purpose:** Close every integration and geographic asset risk BEFORE touching website UI. After Goal 4, the entire product works end-to-end headlessly in TypeScript.

```text
/goal Build the headless Scenario Presets, Bilingual Step 5 NL Scenario Compiler, and Reproducible Natural Earth 5-Country TopoJSON Asset Pipeline for SilkPulse on macOS using step-5.

First read AGENTS.md, docs/SPEC.md, docs/MODEL.md, docs/GAME.md, HANDOFF.md, engine/, and vitest.config.ts.
Write failing deterministic tests first. Keep engine/ 100% pure (compiler HTTP transport and geo scripts live outside engine/ in compiler/, geo/, scripts/). No React, SVG rendering, or web/ changes. Never modify data/ca_baseline.json. No embedded API keys or secrets. Do NOT commit, push, or deploy.

Owned scope:
- engine/scenarios/{presets,apply,briefing,index}.ts
- compiler/{contract,prompt,parse,compile,transport,index}.ts and compiler/__tests__/*
- geo/{types,schema,load,flows,index}.ts and geo/__tests__/*
- scripts/prepare-map.ts (reproducible Natural Earth fetcher/builder)
- data/geo/central-asia.topo.json and data/geo/SOURCES.md
- package.json (add topojson-client + @types/topojson-client + d3-geo if helpful for pure projection validation), HANDOFF.md

Required deliverables:
1. 12 Pre-Compiled Offline Scenario Presets + Deterministic Briefing (`engine/scenarios/`):
   - 12 distinct, high-impact regional scenarios (RU + EN titles/summaries, zero `U+2014`, guillemets `«...»`), each stored as a strictly validated `ScenarioPatch` (e.g., Syr Darya `-25%` drought + Middle Corridor tariff cut; Joint KZ-UZ nuclear + digital customs; Amu Darya water-energy treaty; Oil `$45` stress; Winter power crunch; Remittance shock `-25%`; Regional green hydro-solar pact; Uranium + transit corridor boom; etc.).
   - `applyScenario(baseline: BaselineData, policies: Policies, patch: ScenarioPatch): SimulationResult` using the single shared engine.
   - `buildBriefing(reference: SimulationResult, scenario: SimulationResult, lang: "ru" | "en"): Briefing` computing deterministic headline deltas, top cross-border causal chains, and winners/losers strictly from actual engine trajectory differences (never hallucinated numbers!).
   - Test all 12/12 presets through `ScenarioPatchSchema` + `applyScenario` + `buildBriefing`, verifying expected sign/direction of impacts.
2. Bilingual Step 5 NL Scenario Compiler (`compiler/`):
   - Target `POST https://api.stepfun.ai/v1/chat/completions`, model `step-5`, JSON Mode (`response_format: { type: "json_object" }`), `stream: false`, strict input length limit `<= 300` chars (RU or EN).
   - Pure dependency-injected `Step5Transport` interface so unit tests run 100% offline with fixtures and browser UI can swap between BYOK direct fetch, optional proxy URL, or offline preset matcher (offline mode MUST explicitly report `mode: "offline_preset"` and NEVER pretend an LLM call succeeded!).
   - Strict two-layer validation: validate HTTP/OpenAI envelope first, then strictly parse JSON payload with `ScenarioPatchSchema`; reject arbitrary keys, code, NaN, out-of-range deltas, or malformed JSON with typed error codes (`INVALID_INPUT`, `UNAUTHORIZED`, `RATE_LIMITED`, `CORS_OR_NETWORK`, `TIMEOUT`, `INVALID_SCHEMA`, `ABORTED`).
   - Support `AbortSignal` and explicit timeout.
   - Comprehensive unit tests (`compiler/__tests__/*`): valid RU/EN fixtures, malformed JSON, adversarial prompt-injection payloads with extra keys/extreme multipliers, 401/429/500/timeout/CORS/abort handling, and explicit verification that unrelated nonsense input fails safely instead of silently mutating policies.
3. Reproducible Natural Earth 1:50m 5-Country Map Geometry (`scripts/prepare-map.ts`, `data/geo/`, `geo/`):
   - Fetch real Natural Earth Admin 0 Countries 1:50m (`50m-admin-0-countries`, filtered strictly to `ADM0_A3` in `KAZ, UZB, KGZ, TJK, TKM`) and build a compact, clean, shared-border local `data/geo/central-asia.topo.json` preserving Polygon/MultiPolygon rings and enclaves (e.g., Fergana Valley).
   - Document exact source URL, release version, SHA-256 checksum, and build command in `data/geo/SOURCES.md`.
   - Implement `loadRegionGeometry(input: unknown): RegionGeometry` (`geo/load.ts`) with Zod validation + typed cross-border flow anchors (`geo/flows.ts`: Syr Darya, Amu Darya, Middle Corridor transit route, Central Asia power grid, remittance corridors — clearly tagged as `schematic_flow` vs `admin_boundary`).
   - Unit tests (`geo/__tests__/*`): exactly 5 valid geometries (`KZ`, `UZ`, `KG`, `TJ`, `TM`), finite lon/lat bounding boxes inside Central Asia (`45..88°E`, `35..56°N`), non-empty valid rings, zero runtime network access.

Acceptance gate:
- `pnpm exec vitest run` (all engine + game + scenario + compiler + geo tests PASS)
- `pnpm exec tsc --noEmit`, `pnpm run typecheck:engine`, `pnpm run build` all exit 0.
- Zero edits in `web/` and `data/ca_baseline.json`. Zero hardcoded keys/secrets.
Update `HANDOFF.md` (`<= 80` lines) and stop for T3 review.
```

---

## `/goal 5` — Complete SilkPulse Website, Updated `frontcraft` QA & `StepPage` Release (RUN LAST!)

**Prerequisite:** Goals `1 -> 4` accepted via T3 review, AND your **updated `frontcraft` skill** is installed on macOS!

```text
/goal Build, verify, and prepare the complete SilkPulse web application (web/) for StepPage release on macOS using step-5.

CRITICAL FIRST STEP:
Locate and read the user's UPDATED `frontcraft` SKILL.md and its `references/floor.md` (check `~/.agents/skills/frontcraft/`, `~/.stepcode/`, and local `frontcraft` repo). Follow that installed version's exact workflow, gates, tokens, and artifacts strictly.

Also read AGENTS.md, README.md, docs/SPEC.md, docs/MODEL.md, docs/GAME.md, HANDOFF.md, and the public APIs of engine/, compiler/, and geo/.
Do NOT duplicate or modify any economic equations in web/. Do NOT modify data/ca_baseline.json. Do NOT embed any API keys or `VITE_*` secrets. Do NOT deploy or git push until explicit release approval.

Owned scope:
- web/**, .frontcraft/**, e2e/**, playwright.config.ts, vite.config.ts (if needed), README.md, docs/DEMO.md, docs/DEPLOY.md, HANDOFF.md

Required screens & UX (consuming ONLY accepted public APIs):
1. Shell & Theme:
   - Single analytical dark theme (`conform` mode / `operate` context), bilingual RU/EN toggle (strictly ZERO em-dash `U+2014` in Russian copy; use Russian guillemets `«...»`), `tabular-nums` for all numeric figures, `<= 2` font families, zero nested card clutter, zero emoji icons, hash-based navigation (safe under static subpath hosting with Vite `base: "./"`).
   - Move baseline JSON parsing out of React render (`App.tsx`) into a module-level singleton loader; remove any developer Python error instructions from user-facing UI.
2. Primary View — Policy Sandbox (immediately live on landing, zero marketing fluff):
   - Interactive projected SVG map of all 5 countries rendered from local `data/geo/central-asia.topo.json` (real Natural Earth borders!) with hover/select state, choropleth metric selector, and animated schematic cross-border flow lines (Syr Darya, Amu Darya, Middle Corridor, Power Grid).
   - Country selector (`KZ | UZ | KG | TJ | TM` or Regional broadcast), Year scrubber (`2026..2040`), and the 6 bounded policy lever controls updating 60fps (`< 15ms` engine run).
   - ECharts multi-country comparison charts (baseline vs active policy) with explicit visual separation between observed World Bank history (`2015-2025`) and model simulation (`2026-2040`).
   - Interactive Causal Trace Drawer showing top-5 cross-border ripples (`fromCountry -> toCountry`, 1st/2nd/3rd order, delta + unit + explanation).
3. Mode 2 — «Council of Central Asia» (10-Turn Crisis Game):
   - Role selector (any country or Regional Council) + deterministic seed display/input.
   - Budget & Political Capital (`0..100`) HUD, current Crisis Event Card (15 cards), 1-2 action selection with legal/cost validation, turn-by-turn cross-border ripple summary, and end-of-game Scorecard + Policy Archetype badge + deterministic Replay viewer.
4. Mode 3 — Step 5 Scenario Lab:
   - 12 one-click offline scenario presets working 100% standalone with ZERO API key.
   - Free-text RU/EN scenario input (`<= 300` chars) with optional BYOK StepFun API key (kept strictly in React in-memory state ONLY — NEVER saved to `localStorage`, URL, or logs!) + optional custom proxy URL field.
   - Displays the exact Zod-validated `ScenarioPatch` JSON returned by Step 5 (or selected preset), live engine trajectory diff, and deterministic `buildBriefing()` summary, plus clear actionable error states for CORS/auth/quota/invalid JSON without crashing.
5. Mode 4 — Source & Assumptions Inspector:
   - Preserves the verified Day 1 World Bank baseline table (`75` cells, `5` explicit `N/A` badges, exact indicator codes & API links) PLUS a dedicated «Model Imputations & Assumptions» tab showing provenance for the 5 imputed initial values (`method`, donor countries, uncertainty).

Verification & Anti-Loop QA Gate:
1. Run `pnpm exec vitest run`, `pnpm exec tsc --noEmit`, `pnpm run typecheck:engine`, `pnpm run build`, and re-verify `< 15ms` benchmark.
2. Run Playwright E2E tests (`e2e/`) against built `dist/` served under BOTH root `/` and nested subpath `/silkpulse/`:
   - Full 10-turn game completion -> scorecard & archetype
   - Sandbox slider change -> map & chart update + causal trace visible
   - All 12 offline scenario presets load & compute diffs with zero network/API key
   - Mocked Step 5 valid compile, invalid schema error, missing key fallback, and offline/network failure handling
   - Zero console errors, zero uncaught page errors, zero secrets in `dist/`.
3. Run the installed `frontcraft` QA floor (`320 / 390 / 768 / 1280 / 1440`, keyboard nav, 200% zoom, `prefers-reduced-motion`, WCAG AA + APCA contrast, zero horizontal page overflow, zero RU `U+2014`).
4. **Hard UI Stop-Rule:** At most **2 batched visual fix passes**, each tied strictly to failing rule IDs or review findings. After pass 2, stop and document any remaining minor tickets.
5. Prepare release docs:
   - Update `README.md` with architecture, verified test counts, live demo instructions, and StepCode/Step 5 workflow summary.
   - Write `docs/DEPLOY.md` (exact `StepPage` publish steps for `dist/` + clean-browser verification checklist + CORS check notes) and `docs/DEMO.md` (tight 2-minute hackathon demo script showcasing: 1) Syr Darya drought -> cross-border ripple -> water treaty fix, 2) Step 5 NL scenario -> validated JSON patch -> engine diff, 3) 10-turn crisis game -> archetype scorecard).

Update `HANDOFF.md` (`<= 80` lines) and stop for final T3 review before StepPage publish.
```
