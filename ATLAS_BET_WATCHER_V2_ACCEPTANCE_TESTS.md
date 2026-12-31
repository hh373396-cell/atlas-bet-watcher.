# ATLAS BET WATCHER 2.0 — Acceptance and QA Checklist

## Product UX
- [ ] Home screen presents Radar and event search as the primary action.
- [ ] No customer-facing manual probability entry.
- [ ] No customer-facing need to enter odds to get an event analysis.
- [ ] One tap selects an event; one tap starts the analysis.
- [ ] Loading state shows the actual pipeline stage and never fakes progress.
- [ ] Empty/error states explain whether feed, statistics, or model is unavailable.
- [ ] Layout tested on iPhone Safari and installed PWA at narrow widths.
- [ ] Main controls accessible by touch, readable, keyboard/screen-reader labels present.

## Data integrity
- [ ] Fixture identity, participants, competition and start time validated.
- [ ] Provider source, retrieval time and source timestamp preserved; malformed timestamps and timestamps more than five minutes in the future are rejected.
- [ ] Duplicate events merged without conflating different events.
- [ ] Odds match event, market, selection, period and line.
- [ ] Suspended/inactive prices and malformed or timestamp-less prices rejected; an old `changedAt` alone is not treated as stale when all OddsPapi active flags are true.
- [ ] Provider coverage and quota limitations visible.
- [ ] No unverified injury, lineup, referee or player information appears.

## Prediction quality
- [ ] Model is sport-specific and versioned.
- [ ] Model uses independent performance/history data, not only bookmaker odds.
- [ ] Baseline comparison and time-ordered backtest exist.
- [ ] Calibration metrics and uncertainty intervals reported.
- [ ] No data leakage from post-event information.
- [ ] Unsupported sports/markets return INSUFFICIENT DATA.
- [ ] Market consensus is labelled separately from Atlas forecast.

## Simulation
- [ ] At least 1,000 scenarios per evaluated selection.
- [ ] Reproducible seed and deterministic test fixture.
- [ ] Simulation draws from sport-specific model distribution.
- [ ] Model/parameter uncertainty included where supported.
- [ ] Wilson Monte Carlo sampling error is separated from seeded bootstrap parameter-variability intervals.
- [ ] Bootstrap intervals use 1,000 seeded resamples and require at least 800 valid samples; missing/invalid intervals block WATCH.
- [ ] Backtest and bootstrap exclude fixtures on or after the prediction cutoff.
- [ ] Output includes scenario count, version and uncertainty.
- [ ] Tests demonstrate that 1,000 simulations do not override poor data/model quality.

## Candidate gates
- [ ] All outcome definitions and settlement rules match.
- [ ] Odds freshness is determined from active bookmaker/market/selection flags and valid source timestamps; last-change age alone does not mark a quote stale.
- [ ] De-vig method documented.
- [ ] Expected value includes uncertainty/error buffer.
- [ ] WATCH/PASS/INSUFFICIENT DATA reason is recorded.
- [ ] No automatic bet placement or guaranteed-profit language.

## Security / release
- [ ] Provider secrets remain server-side.
- [ ] Access token never logged or returned.
- [ ] Rate limiting, timeout, validation and safe errors tested.
- [ ] User can clear local settings/history and export data.
- [ ] No paid dependency introduced without explicit approval.
- [ ] Existing v1.3.3 can be restored.
- [ ] Full regression suite passes before publishing.


## Detector de fallas / anomalías
- [ ] Detects price differences only for exactly matched event/market/period/line/selection definitions.
- [ ] Rejects suspended, inactive, malformed or incomplete quotes; accepts quiet active prices with older last-change timestamps.
- [ ] Distinguishes outlier/feed error from confirmed market discrepancy.
- [ ] Any arbitrage calculation includes all outcomes, rounding and known costs/limits.
- [ ] Every alert includes evidence, source, timestamp, calculation and status.
- [ ] Expired findings are removed from active list and retained in audit history.
- [ ] Duplicate alerts are deduplicated and re-opened only on material evidence change.

## Atlas Live mini-screen
- [ ] Compact panel is collapsible and usable on iPhone.
- [ ] Shows selected event and actual backend analysis stage.
- [ ] Timeline entries are timestamped and tied to real jobs/source results.
- [ ] Simulation progress reflects actual completed/total runs.
- [ ] Model revisions show model version and reason.
- [ ] Provider connection, quota, freshness and partial-data states are visible.
- [ ] Disconnection/paused state is explicit; no fake "live" animation.
- [ ] User can expand to detailed report and inspect audit trail.
- [ ] No secrets or unnecessary personal data exposed.


## Multi-agent review and red-team controls
- [ ] Data agent requires exact independent fixture identity, sufficient prior matches and current-enough history.
- [ ] Statistical agent verifies at least 1,000 scenarios, bounded probabilities and 1X2 normalization.
- [ ] Model-validation agent requires at least 100 chronological cases and improvement on both Brier score and log-loss.
- [ ] Red-team agent rejects invalid confidence intervals, probability ranges, expected-goal rates and inconsistent metrics.
- [ ] Market agent requires at least three active and metadata-matched prices in the same OddsPapi response; quiet prices are not discarded only because their last change is old.
- [ ] Missing market coverage cannot be described as a confirmed price error or betting edge.
- [ ] Supervisor returns only WATCH, PASS or INSUFFICIENT_DATA; there is no BET state.
- [ ] Any failed evidence gate is visible with its reason and cannot be bypassed by an LLM.
- [ ] Agent activity reflects executed checks only; no fabricated autonomous/background activity.
- [ ] Agent unit tests and the complete CI suite pass before release.

- [ ] Event identity requires exact normalized participant pair and kickoff time within six hours; fuzzy matches are rejected.

- [ ] Backtest reports probability calibration (ECE) and reliability bins alongside Brier/log-loss.
- [ ] Calibration agent rejects missing ECE or materially worse calibration than baseline.

- [ ] Radar date range respects local calendar days and converts boundaries to UTC; fixture lookup uses Europe/Madrid date and kickoff identity.

- [ ] Market audit rejects blank bookmaker/market/period/outcome identifiers, case/whitespace duplicate bookmaker labels and same-timestamp conflicting prices; only the newest unambiguous quote per bookmaker counts.


## Comparación Atlas vs mercado (valor teórico 1X2)
- [ ] Solo compara el mercado de fútbol 1X2 a tiempo reglamentario (`marketType=1x2`, `period=fulltime`, línea 0, sin prop de jugador).
- [ ] Las tres selecciones local/empate/visitante deben proceder del mismo operador y del mismo ID de mercado.
- [ ] Las tres cuotas deben estar activas y mapeadas, proceder de la misma respuesta OddsPapi y tener `changedAt` válido; se rechazan marcas temporales más de cinco minutos en el futuro. No se descartan cuotas activas solo por llevar horas sin cambiar.
- [ ] Rechaza resultados desconocidos, incompletos, duplicados conflictivos o probabilidades Atlas inválidas.
- [ ] Calcula cuota justa como `1 / probabilidad Atlas` y EV bruto como `(probabilidad Atlas × cuota decimal − 1) × 100`.
- [ ] Expone margen implícito y hora de cada selección; no mezcla operadores para construir una terna artificial.
- [ ] Solo muestra la comparación cuando el supervisor devuelve WATCH; cualquier otro veredicto bloquea el cálculo.
- [ ] La salida es un indicador experimental, no una recomendación ni garantía; muestra limitaciones de calibración, liquidación, costes y límites.


## Multi-sport discovery preview 5
- [ ] Sport selector is populated from OddsPapi's live sport catalogue.
- [ ] Only sport IDs in the active subscription's `sport_ids` are queried.
- [ ] Discovery rotates across entitled sports and scans no more than two per device-local day.
- [ ] Account request usage is checked before discovery; insufficient remaining quota stops the scan before billable requests.
- [ ] Catalog caching and sequential requests respect provider rate limits.
- [ ] Fixture scan uses a UTC window under 48 hours when filtering by sport and dates.
- [ ] Each scanned sport returns only real upcoming fixtures with `hasOdds=true`.
- [ ] One candidate per scanned sport is checked against current prices and exact market metadata.
- [ ] Only comparable groups with at least three active, mapped quotes returned in the same OddsPapi response contribute to the watchlist; last-change age/skew is not used as a stale signal.
- [ ] Price outliers are review-only, never called confirmed bookmaker errors or positive expected value.
- [ ] Non-football sports remain unmodelled until independent sport-specific historical data and validation exist.
- [ ] Scanner output is a watchlist, never a bet instruction or stake recommendation.
- [ ] Device-local daily cap, quota-exhausted and provider-restricted states are tested on iPhone Safari.
- [ ] Preview 5 does not replace BUILD4 or production v1.3.3 before acceptance.


## Preview hosting and release gate
- [ ] A separate HTTPS preview host is configured for the v2 branch; do not switch the existing production GitHub Pages source.
- [ ] Release 5 HTML and its local dependencies load from that preview host.
- [ ] Preview Worker CORS origin matches the actual preview hostname before connection testing.
- [ ] Real API smoke tests, quota checks and iPhone Safari/PWA layout tests pass before any production merge or Pages change.
