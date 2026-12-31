# Atlas Bet Watcher 2.0 — build 4

This is a private development build on branch v2-build. Stable main / GitHub Pages v1.3.3 is untouched.

## Correctness fixes
- Worker league-fixtures route now has a single implementation, validates numeric season values, accepts pages 1–25 and includes the page number in the upstream query and cache key. This prevents returning page 1 repeatedly and inflating the training dataset with duplicates.
- Added league-seasons metadata endpoint so the client asks the provider which historical seasons and fixture coverage are actually available on the connected plan.
- Atlas selects the newest eligible historical season before the target fixture season. It blocks its own forecast when the available data is more than one season old; it does not pretend a stale 2024 dataset is current-form data for a 2026/27 match.
- Historical page calls are sequential and spaced to respect the documented free-plan 10 requests/minute limit. Page responses are cached for 12 hours.
- Worker redacts all configured secrets from upstream response bodies.
- CI syntax check now targets app-release4.js.

## Model limits
Atlas football model remains experimental Poisson v0.2 with 10,000 seeded Monte Carlo scenarios and a chronological backtest. It is not calibrated and cannot recommend bets. No predictions are emitted when data coverage is missing, old, or incomplete. Synthetic tests validate code behaviour, not accuracy.

## Free API facts checked 22 Dec 2026
API-Football advertises 100 requests/day and 10 requests/minute on Free; the Free plan restricts available seasons. Confirm exact league/season coverage in your dashboard. A free plan does not require a credit card according to its pricing page.
Sources: https://www.api-football.com/pricing ; https://www.api-football.com/news/post/how-ratelimit-works ; https://www.api-football.com/news/post/how-to-get-all-data-from-a-league-with-api-football

## Setup and production gate
Cloudflare Worker secrets required: ATLAS_ACCESS_TOKEN, ODDSPAPI_KEY, APISPORTS_KEY. Deploy worker/index-v2-paged.js, then configure the preview's Worker URL and Atlas token. No key should be put in browser code or shared in chat.
Do not merge to main or switch GitHub Pages until live end-to-end testing, real rolling backtests, calibration and independent security review pass.


## Deployment automation
- Added worker/wrangler.toml and a manual GitHub Actions deployment workflow restricted to branch v2-build.
- Deployment requires five GitHub Actions secrets and explicit typed confirmation DEPLOY-V2; no secret values are committed to the repository.
- iPhone setup instructions: v2/DEPLOY_FROM_IPHONE_ES.md.


## Multi-agent and market-audit hardening
- Added six deterministic, auditable reviewers: event/data provenance, statistical simulation, model validation/calibration, adversarial red-team, market integrity and risk/compliance, coordinated by a veto-capable supervisor.
- Supervisor requires at least 1,000 scenarios, valid normalized 1X2 probabilities, a chronological backtest of at least 100 cases, and improvement over the baseline on both Brier score and log-loss.
- Red-team rejects incoherent probability ranges, confidence intervals, expected-goal rates and missing validation metrics.
- Event matching now requires an exact normalized participant pair; fuzzy substring matching was removed to reduce false fixture links.
- Extracted a separately tested market-audit engine. It requires three distinct bookmakers, the same market/period/handicap/selection, active/fresh mapped prices and no more than 30 seconds timestamp skew. Duplicate prices from one bookmaker cannot satisfy the comparison.
- Quote rows and anomaly reports now expose source update timestamps. Outliers remain possible anomalies, never confirmed feed errors or guaranteed value.
- New automated tests cover agent vetoes, model calibration gates, market grouping, duplicate bookmakers, stale prices and timestamp skew.
- The model remains experimental; synthetic tests establish code behaviour, not betting accuracy.

- Extracted fixture matching into a separately tested module: exact normalized participant pair and kickoff within six hours; ambiguous/fuzzy matches are rejected.

- Added rolling-style reliability diagnostics to the chronological backtest: 10-bin expected calibration error (ECE), observed-vs-predicted bin rates and baseline ECE. A dedicated calibration agent vetoes materially worse calibration; report now shows Brier, log-loss and ECE against baseline.

- Radar date filters now convert the user's local calendar-day boundaries to UTC instants, while football fixture lookup derives the calendar date in Europe/Madrid. Worker validates ISO UTC instants and caps the search window at seven calendar days (with DST allowance).


## Uncertainty and backtest hardening (22 Dec 2026)
- The football forecast now reports Wilson intervals only as Monte Carlo sampling error, plus a separate seeded 300-resample bootstrap interval for parameter variability. Bootstrap resamples only completed fixtures strictly before the target kickoff and requires at least 240 valid resamples; otherwise the supervisor blocks WATCH.
- The chronological backtest now accepts the target cutoff and excludes every completed fixture at or after that date, preventing post-cutoff leakage if a broader fixture dataset is supplied.
- The supervisor's adversarial reviewer validates bootstrap intervals and minimum valid-resample count in addition to Monte Carlo intervals.
- These bootstrap ranges quantify sampling variability under the current model/data assumptions; they do not capture model misspecification, source bias, or missing player/context factors. The Poisson model remains experimental and cannot recommend bets.

- Frontend connection settings now reject arbitrary HTTPS hosts, URL credentials, custom paths, query strings and fragments; the Atlas token is sent only to a root `*.workers.dev` URL.
- Worker CORS is restricted to `https://hh373396-cell.github.io` rather than `*`; the deployed PWA shares this origin. Regression tests cover the allowlist and CORS response.
- Test runner uses sequential file execution to reduce resource contention from seeded bootstrap/backtest tests.

- Aumentado el bootstrap de incertidumbre de parámetros de 300 a 1.000 remuestreos por predicción. Se requieren al menos 800 válidos para mostrar el intervalo percentil del 95%; de lo contrario queda como no estimable y el supervisor debe bloquear WATCH.


## Historical data fallback — OpenFootball CC0 (22 Dec 2026)
- Added a no-key Worker route for the pinned OpenFootball `2025-26` JSON datasets. The source repository is CC0 1.0 and the snapshot is pinned to commit `f27dcbef681db2c3195f9def62316ce497278781` (2026-05-26) for reproducibility.
- Supported first divisions only: Spain Primera División, English Premier League, Bundesliga, Serie A and Ligue 1. Verified completed-result counts in the pinned files: 380/380, 380/380, 306/306, 380/380 and 305/306 respectively. Incomplete fixtures are excluded by the adapter.
- The client requires an explicit competition-country match and exact normalized team presence in that competition dataset; it never chooses a league merely because both club names happen to appear in a different league. Unsupported competitions or ambiguous names return INSUFFICIENT_DATA.
- Target events must be in 2026/27 (one season after the 2025/26 history). Events outside that freshness window are blocked. The adapter handles both object-shaped `score.ft` and array-shaped final scores.
- OpenFootball is historical results data, not a live fixture/odds feed and not a source for injuries, lineups, referees or player metrics. OddsPapi remains required for Radar/quotes. API-Football key is now optional for the open-data fallback; when configured, API-Football remains a separate source/benchmark.
- Attribution: openfootball/football.json, CC0 1.0 Universal. Raw source is pinned by commit in the Worker; cache TTL is 24 hours.

- Market-audit hardening: bookmaker IDs are normalized before distinct-source counting; blank identity metadata is rejected; conflicting same-time prices from one bookmaker exclude that bookmaker from the comparison, while a later timestamp supersedes an older quote.


## Model integrity and market value comparison — 22 Dec 2026
- Regulation-time football training/backtests now accept only fixtures marked `FT`; extra-time (`AET`) and penalty-shootout (`PEN`) results are excluded so they cannot contaminate 90-minute 1X2 probabilities.
- Cross-provider fixture matching now preserves the documented home/away participant order. A reversed pair is rejected rather than silently swapping local and visitor probabilities.
- Added `value-audit.js`: it compares Atlas probabilities with a complete 1X2 fulltime market only when all three outcomes come from the same bookmaker and market ID, are active/fresh/mapped, and have no more than 30 seconds timestamp skew. It reports model fair odds, gross theoretical EV and bookmaker overround; it never creates a BET state and explicitly discloses costs, settlement and calibration limitations.
- The comparison is displayed only when the supervisor returns WATCH. Missing, stale, incomplete or mismatched markets produce no value calculation.
- GitHub Actions exact-head validation: 104 tests passed, 0 failed; all JavaScript syntax checks passed on `0fb366ce0e5934ae8b88c1974e8a7e35a30e406e`.
