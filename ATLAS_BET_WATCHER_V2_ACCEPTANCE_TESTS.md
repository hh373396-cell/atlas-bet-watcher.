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
- [ ] Provider source, retrievedAt and source timestamp preserved.
- [ ] Duplicate events merged without conflating different events.
- [ ] Odds match event, market, selection, period and line.
- [ ] Suspended, inactive, stale, malformed or timestamp-less prices rejected.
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
- [ ] Output includes scenario count, version and uncertainty.
- [ ] Tests demonstrate that 1,000 simulations do not override poor data/model quality.

## Candidate gates
- [ ] All outcome definitions and settlement rules match.
- [ ] Odds freshness and cross-outcome timestamp skew validated.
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
