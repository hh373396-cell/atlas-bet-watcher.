# ATLAS BET WATCHER 2.0 — Product Specification

Status: approved product direction from the owner on 2026-12-22.
Constraint: zero spend unless the owner explicitly approves it.
The current public v1.3.3 remains untouched while v2 is designed and tested.

## Product promise

The customer should only need to choose a sporting event. Atlas should collect the available evidence, evaluate the event, run the required simulations, compare its own forecast with available prices, and return a clear, auditable report. A separate Radar should scan the available event catalogue and surface events worth a closer look.

Atlas must never pretend to have analysed an event when required data is unavailable. It must not invent injuries, lineups, referees, odds, statistics, forecasts, or confidence values.

## Primary customer journey

1. Open Atlas and see a simple home screen, not a collection of calculators.
2. Browse a Radar of upcoming events, with sport filters and a search field.
3. Select an event (or search for a team/event).
4. Atlas automatically loads event metadata, recent results, relevant statistics, team/player context, market prices, timestamps, and source provenance where available.
5. Atlas runs the sport-specific forecast and at least 1,000 reproducible scenarios for each candidate market/selection that reaches evaluation.
6. Atlas compares its forecast to current available prices, calculates fair odds and expected value after a configurable uncertainty margin, and checks data quality.
7. The customer receives one of three clear statuses: WATCH, NO EDGE / PASS, or INSUFFICIENT DATA. A positive status is never a guarantee and never places a bet.
8. The customer can open a transparent report showing sources, timestamps, assumptions, model version, simulation count, calibration status, and reasons for rejection.

## Home screen / navigation

- Home / Radar: upcoming events Atlas can actually access. Show sport, competition, participants, start time with timezone, data freshness, and analysis status.
- Event analysis: one clear event selector and one primary action, "Analizar evento".
- My watchlist: events saved by the customer, with status changes and price movement.
- History: completed analyses and outcomes for model evaluation; keep prediction records immutable.
- Settings: data connections, privacy, notification preferences, bankroll limits, and responsible-play controls.
- Advanced diagnostics are hidden behind "Detalles técnicos"; ordinary customers should not need them.

## Automated Radar

- Fetch available fixtures on a schedule only when an authorised data source and an approved free quota are configured.
- Do not claim to scan all sports or all operators if the provider coverage is partial.
- Deduplicate events using provider IDs plus normalized participants, competition, and start time.
- Exclude cancelled, completed, suspended, ambiguous, stale, or malformed fixtures.
- Rank events for analysis by data completeness and model readiness, not by promised profitability.
- Radar must state last successful refresh, source, coverage, and any quota/connection error.
- No scraping behind logins, no bypassing access controls, no use of private betting accounts.

## Event analysis pipeline

1. Resolve event identity and sport-specific rules.
2. Fetch event details and source metadata.
3. Fetch relevant historical/performance data from permitted sources.
4. Fetch current odds/markets where available, recording operator, market, selection, line, period, status, changedAt, and retrieval time.
5. Validate completeness, freshness, event matching, market matching, and source consistency.
6. Build a sport-specific forecast independent of the target bookmaker price wherever the data permits.
7. Run at least 1,000 scenarios for each evaluated selection; use deterministic seeds for reproducibility and larger runs for final checks.
8. Compare against a simple baseline and historical out-of-sample calibration.
9. Calculate fair odds, uncertainty intervals, expected value and sensitivity to price movement.
10. Apply rejection gates and produce a human-readable report.

## Prediction models by sport

Models are not interchangeable. Each sport needs a separate model and validation dataset.

- Football: goals model (Poisson/Dixon-Coles or better if justified), attack/defence strength, home advantage, opponent strength, recent form with shrinkage, rest, confirmed lineups/injuries when sourced, competition context. Derive 1X2, totals, BTTS and scoreline distributions only when calibration supports them.
- Basketball: possession/pace and offensive/defensive efficiency, schedule/rest, player availability and minutes uncertainty, home court; score-margin and total distributions.
- Tennis: surface-specific player strength (Elo or equivalent), serve/return performance, fatigue/rest, format, injury status only when sourced; match and set probabilities.
- Combat sports: separate model; require reliable bout-level history, weight/class, rules, opponent quality and availability. If data is insufficient, mark unsupported rather than guess.
- Other sports: added only after a sport-specific data and validation plan exists.

No model is called "AI prediction" merely because it runs Monte Carlo. Forecasts must identify model version, features, training window, sample size, calibration and known limitations. If no independently sourced historical/performance data exists, show market consensus as a market reference only, not as Atlas's own independent prediction.

## Market comparison and candidate policy

- Match event, competition, start time, market type, period, line/handicap, settlement rules and selection definitions exactly.
- Never combine incompatible operators, periods, lines, overtime rules, or market definitions.
- Reject stale prices, suspended/inactive prices, incomplete outcome sets, missing timestamps, excessive timestamp skew, and unverified operator mappings.
- Compute implied probabilities with overround handling and a documented de-vig method; do not treat raw implied probabilities as true probabilities.
- Compare Atlas forecast with the best valid price and calculate fair odds and expected value.
- Apply uncertainty and model-error buffers. A tiny theoretical edge is not enough.
- If model calibration is poor, sample size is small, or uncertainty overlaps zero edge, status is WATCH or PASS.
- Do not recommend staking based solely on a positive point estimate.

## Simulation requirements

- Minimum 1,000 scenarios per selection that is actually evaluated; normally 10,000+ for final candidate checks when computationally practical.
- Simulate from the sport-specific predictive distribution, not from a user-entered arbitrary probability.
- Include uncertainty in model parameters and relevant player/team availability where data supports it.
- Reproducible seed, code/model version, scenario count and summary statistics must be stored.
- Report estimated outcome probabilities and uncertainty intervals; do not imply simulation count guarantees accuracy.
- Backtests must use time-ordered splits and avoid leakage from future information.

## Customer-facing result

Each event report should answer, in plain Spanish:
- ¿Qué cree Atlas que puede ocurrir?
- ¿Qué probabilidades estima y con qué incertidumbre?
- ¿Qué datos y fuentes ha utilizado, y cuándo se actualizaron?
- ¿Qué cuotas válidas encontró y en qué operadores?
- ¿Existe una diferencia suficiente entre estimación y precio?
- ¿Qué factores podrían invalidar el análisis?
- ¿Por qué recomienda vigilar, pasar o considerar?
- ¿Qué mercados no pudo analizar y por qué?

Use three statuses only:
- WATCH: interesting, but price/data/uncertainty needs another check.
- PASS: no sufficiently robust edge or a risk/rejection rule triggered.
- INSUFFICIENT DATA: do not forecast or recommend.

Avoid green "sure bet" styling, certainty language, guaranteed returns, and pressure to bet.

## Bankroll and responsible-play controls

- No automatic bet placement and no login to bookmaker accounts.
- Default to no stake suggestion until the forecast and price pass all validation gates.
- If a stake calculator is later included, use conservative fractional Kelly with strict user-defined caps and a clear option to disable it; never encourage chasing losses.
- Provide session/deposit/loss limits and cool-off reminders where legally appropriate.
- Keep the product informational, age-gated as required, and aligned with applicable Spanish gambling regulation. Verify legal requirements before public commercial launch.

## Data architecture and provider constraints

- The existing OddsPapi connector supplies pre-match fixtures/odds/markets only within the configured account's actual coverage. It is not evidence of injuries, lineups, referees, player form, or historical performance.
- Keep provider API keys server-side as secrets. Never place secrets in frontend code, Git history, screenshots, or chat.
- The current Worker routes (/api/account, /api/sports, /api/markets, /api/fixtures, /api/odds) are a starting point for event discovery and prices, not a complete prediction data layer.
- Add a separate sports-data adapter per provider, with source attribution, quotas, caching, schema validation and graceful degradation.
- Free tiers may be limited, require registration/API keys, have delayed coverage, or prohibit some uses. Do not promise zero-cost full coverage until verified.
- No paid service, subscription, API plan, domain, or hosting upgrade without explicit owner approval.
- Never scrape authenticated areas or circumvent provider limits.

## Technical and security requirements

- Keep frontend simple, responsive, accessible, and usable one-handed on iPhone.
- Backend is responsible for data normalization, model execution, simulations, caching and audit logs.
- Do not expose provider keys. Use scoped access tokens, rate limiting, input validation, timeouts, safe error messages and minimal CORS origins.
- Store only necessary customer data. Explain local vs server storage and offer export/delete controls.
- Separate UI state from model calculations. Add automated unit, integration, and regression tests.
- Preserve the current v1.3.3 release and create a recoverable v2 branch/release before replacing the live site.

## Release gates

### Gate 0 — Product and data audit
- Confirm all existing v1.3.3 code and tests.
- Inventory actual provider endpoints, coverage, quotas and legal terms.
- Identify which sports have a usable independent historical/performance dataset.
- No fabricated data or placeholder predictions in production.

### Gate 1 — UX prototype
- Replace manual-tool-first layout with Radar, event selection, analysis status and report.
- Mobile usability test with a customer who has no technical knowledge.
- Empty states clearly explain when data connection is not configured.

### Gate 2 — Data and prediction engine
- Implement one sport end-to-end first (football is the default starting candidate), only after data source is verified.
- Build baseline and model, time-split backtest, calibration and uncertainty.
- Run reproducible simulations and rejection rules.
- Add other sports only after the first sport passes validation.

### Gate 3 — Automated Radar
- Scheduled refresh within free quotas, clear coverage/freshness, deduplication and watchlist.
- Graceful failure and no hidden background claims if the hosting platform cannot schedule jobs.

### Gate 4 — Public release
- Regression, security, accessibility, mobile and source-attribution checks.
- Publish v2 only after acceptance tests pass; preserve v1.3.3 rollback.
- Publish a truthful release note with known limitations.

## Acceptance criteria

- A customer can open the app, select an event, and request analysis without manually entering probabilities or odds.
- Radar shows only real fixtures from connected sources and identifies source/time/freshness.
- Analysis never invents missing context or presents market consensus as independent model output.
- Every reported prediction links to its model version, data snapshot, simulation count and validation state.
- Every evaluated selection has at least 1,000 reproducible scenarios.
- Stale/incomplete/mismatched prices and poorly calibrated forecasts are rejected.
- The app explains WATCH/PASS/INSUFFICIENT DATA in plain Spanish.
- No bet is placed automatically.
- The app is usable on iPhone and the v1.3.3 release can be restored.
