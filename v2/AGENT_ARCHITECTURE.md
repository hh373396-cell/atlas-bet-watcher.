# ATLAS BET WATCHER 2.0 — Multi-agent review

## Purpose
Atlas runs a sequence of specialist reviewers for each event analysis. The reviewers are independent software modules with explicit inputs, outputs, evidence and veto rules. The supervisor never converts a forecast into an automatic bet.

## Current implementation (zero-cost deterministic agents)
The first agent layer is deliberately deterministic. It does not pretend to be a large language model and does not require a paid AI API.

1. **Data-integrity agent** — requires an event linked to an independent fixture, a usable historical sample and a recent enough season.
2. **Statistical agent** — checks that at least 1,000 reproducible simulations ran and that all 1X2 probabilities exist.
3. **Model-validation agent** — checks chronological backtest evidence and requires the model to beat a simple baseline before it can be considered validated.
4. **Market agent** — checks active/recent prices and comparable market metadata; missing metadata cannot be promoted into a confirmed market error.
5. **Risk/compliance agent** — prohibits automatic bet placement and keeps uncertainty and human oversight in the decision path.
6. **Supervisor** — aggregates the reviewers and returns only WATCH, PASS or INSUFFICIENT_DATA.

PASS means pass on the selection / do not pursue it; it does not mean a winning bet. WATCH means keep observing, not bet. There is intentionally no BET state.

## Important limits
- These are auditable specialist agents implemented as code, not independent LLM instances. This avoids inventing AI activity or creating API costs.
- The current football forecast is an experimental Poisson model. Ten thousand Monte Carlo draws reduce simulation noise; they do not make weak data or a weak model accurate.
- A single backtest is not enough for production calibration. Rolling, out-of-sample evaluation, league-by-league coverage, probability calibration and market settlement mapping remain release gates.
- Provider forecasts are shown as external benchmarks, never as Atlas predictions.
- No live data is implied by a session activity log. Refresh/streaming status must be explicit.
- No automated wagering, credential collection in the browser, or guaranteed returns.

## Next intelligence layer
When a suitable no-cost model runtime and data permissions are available, specialist language-model agents may be added behind a provider-neutral interface:
- event researcher: source-backed context and missing-data report;
- sport analyst: sport-specific tactical/statistical context;
- market analyst: line/period/settlement matching and price movement explanation;
- red-team auditor: attempts to falsify the forecast and identify leakage, stale data and overconfidence;
- calibration scientist: rolling Brier/log-loss/reliability analysis;
- supervisor: evidence-only synthesis with veto authority.

Any LLM output must be treated as untrusted commentary until verified by deterministic checks. LLMs must not invent facts, odds, injuries, lineups, referees or probabilities. If a model service needs a paid key or a subscription, it stays disabled until the user explicitly approves the cost.

## Acceptance criteria
- Every agent returns a machine-readable status, evidence and reason.
- A failed data or simulation gate yields INSUFFICIENT_DATA.
- A model that fails chronological validation yields PASS (do not pursue).
- Missing market metadata never produces a confirmed misprice.
- Supervisor cannot emit a bet instruction or trigger bookmaker actions.
- All gate outcomes have automated tests.
