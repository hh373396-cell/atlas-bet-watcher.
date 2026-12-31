# ATLAS BET WATCHER 2.0 — Multi-agent review

## Purpose
Atlas runs specialist reviewers for each event analysis. Every reviewer has explicit inputs, a machine-readable result, evidence and veto rules. The supervisor never converts a forecast into an automatic bet.

## Current implementation (zero-cost deterministic agents)
These are auditable software agents, not independent LLM instances. They need no paid AI API and do not simulate background work.

1. **Data integrity and provenance** — requires an exact normalized team-pair match plus kickoff within six hours against an independent fixture, at least 30 prior matches and a historical season no more than one season behind the event.
2. **Statistical reviewer** — requires at least 1,000 reproducible scenarios, probabilities in [0,1] and a coherent 1X2 total.
3. **Model validation reviewer** — requires at least 100 chronological backtest cases and improvement over a simple historical-frequency baseline on both Brier score and log-loss.
4. **Probability calibration reviewer** — reports expected calibration error (ECE) against the historical-frequency baseline and blocks a materially worse calibration profile.
5. **Adversarial red-team auditor** — tries to falsify the forecast by checking probability ranges, confidence intervals, expected-goal rates and backtest metric integrity.
6. **Market integrity reviewer** — requires at least one group of three or more active prices with valid source timestamps, mapped to the same market, period, line/handicap and selection, from one OddsPapi odds response, with active bookmaker, market and selection flags and valid source timestamps. A quiet price may be hours old without being stale.
7. **Risk and compliance reviewer** — prohibits automated bet placement, guaranteed-return language and bypassing failed gates.
8. **Supervisor** — aggregates the seven specialist reviewers and returns only WATCH, PASS or INSUFFICIENT_DATA.

PASS means do not pursue the selection; it does not mean a winning bet. WATCH means continue observing, not bet. INSUFFICIENT_DATA means a required evidence gate failed. There is intentionally no BET state.

## Model validation policy
- The Monte Carlo run count measures simulation stability only; it does not establish predictive skill.
- The model must beat the baseline on both Brier and log-loss over at least 100 time-ordered observations to pass the initial skill gate.
- The calibration reviewer additionally checks 10-bin expected calibration error (ECE) and compares it with the baseline.
- Even a passing initial gate is not production calibration. Rolling out-of-sample evaluation, reliability curves, league-specific evaluation, uncertainty analysis and settlement mapping remain required before any recommendation is considered.
- An adversarial failure, stale or mismatched fixture, incomplete simulation, or non-comparable market data blocks the analysis.
- Event matching deliberately avoids fuzzy substring matches. If normalized team identities or kickoff proximity do not match, Atlas blocks the forecast rather than risk analysing the wrong fixture.

## Important limits
- The current football forecast is an experimental Poisson model. Ten thousand Monte Carlo draws reduce simulation noise; they do not make weak data or a weak model accurate.
- Provider forecasts are shown separately as external benchmarks, never as Atlas predictions.
- A session activity log is not a live stream. The UI must report refresh/connection status accurately.
- No automated wagering, no bookmaker credentials in the browser, and no guaranteed returns.

## Future language-model layer
When a verified no-cost model runtime and data permissions are available, specialist language-model agents may be added behind a provider-neutral interface:
- event researcher: source-backed context and missing-data report;
- sport analyst: sport-specific tactical/statistical context;
- market analyst: line/period/settlement matching and price movement explanation;
- independent red-team: challenge every conclusion and seek counter-evidence;
- calibration scientist: rolling Brier/log-loss/reliability analysis;
- supervisor: evidence-only synthesis with veto authority.

LLM output is untrusted commentary until verified by deterministic checks. LLMs must not invent facts, odds, injuries, lineups, referees or probabilities, and must never override a deterministic veto. If a model service needs a paid key or subscription, it stays disabled until the user explicitly approves the cost.

## Acceptance criteria
- Every agent returns a machine-readable status, evidence and reason.
- Failed data, simulation, red-team or market comparability gates yield INSUFFICIENT_DATA.
- A model that fails the initial chronological Brier/log-loss gate yields PASS (do not pursue).
- Missing market metadata never produces a confirmed misprice.
- Supervisor cannot emit a bet instruction or trigger bookmaker actions.
- All gate outcomes have automated tests.


## Multi-sport discovery layer (Preview 5)

A separate deterministic discovery team now complements the football event reviewers:

- **SCOUT** checks that the fixture ID, sport, participants, start time and provider odds flag are present.
- **DATA AUDITOR** checks that actual quote rows were returned.
- **ODDS HUNTER** ranks market coverage only when the market audit finds comparable groups with at least three active, correctly mapped prices with valid timestamps from one OddsPapi odds response; last-change timestamps are not treated as freshness because unchanged active prices can legitimately be old.
- **ANOMALY DETECTOR** flags possible price outliers for review; it does not call them confirmed mistakes or positive expected value.
- **SPORT ANALYST** identifies whether a sport has a model path. The current independently researched forecast path is football only; other sports remain unmodelled and cannot be promoted to a bet candidate.
- **RISK MANAGER** always returns NO_BET for the discovery scan. Its output is a watchlist for subsequent individual analysis, not a wagering instruction.

The scan rotates through the sport IDs included in the active OddsPapi subscription, at most two sports per day on this device. It reads the account quota before querying and uses a conservative request budget. The free OddsPapi plan currently documents 250 billable requests per month; account and historical-odds endpoints are non-billable, while sports, markets, fixtures and odds endpoints consume quota. Catalog responses are cached by the Worker. A scan is skipped when the remaining budget is insufficient. A device-local daily cap is a UX safeguard, not a shared account-wide lock.

This is user-triggered discovery, not a background service. Cloudflare Cron, durable scan history and push notifications are not yet enabled. No agent claims to be continuously working when no scan is running.


## Bookmaker identity and clone-aware evidence

The Worker exposes the OddsPapi `/v4/bookmakers` catalogue through a server-side `/api/bookmakers` route. The catalogue is cached for 24 hours; the provider API key never reaches the browser.

Release 5 resolves each bookmaker's `cloneOf` relation to its canonical ancestor, including multi-hop chains. The market audit groups clone skins under that canonical source before applying the three-source minimum. Conflicting same-timestamp prices anywhere inside one clone family invalidate that canonical source for the affected selection. The audit reports raw provider quote rows separately from canonicalized eligible quote rows; discovery ranking uses the canonicalized count so clone-heavy events do not gain artificial coverage.

This is a best-effort identity control based on OddsPapi's published clone metadata. It reduces known duplicate feeds but does not prove that every remaining bookmaker is an independent upstream data source. Any detected outlier remains a review signal, not a confirmed pricing error or betting edge.


The bookmaker identity resolver is fail-closed. It accepts a canonical source only when the bookmaker is present in the official catalogue and every `cloneOf` link resolves to a catalogue entry ending at a non-clone root. Missing parents and cyclic clone metadata produce no canonical identity; those quote rows remain visible as raw provider data but are excluded from independent-source counts, comparable groups, anomaly flags and discovery ranking.


## ATLAS MINI

The in-app mini panel displays only the latest verified connection, discovery, or event-analysis result. It summarizes canonical verified bookmaker coverage, comparable market groups and possible anomalies. It is not an operating-system overlay, does not monitor other apps, and does not run in the background. The activity log records actual operations from the current app session.
