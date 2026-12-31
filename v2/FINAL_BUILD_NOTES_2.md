# ATLAS BET WATCHER 2.0 — build status

Development branch: v2-build
Preview entry: v2/ATLAS_BET_WATCHER_2_RELEASE.html
Stable public app: v1.3.3 remains unchanged. This branch is not deployed to GitHub Pages.

## Implemented
- Mobile event radar using OddsPapi pre-match fixtures and a customer event selector.
- Secure Worker adapter for OddsPapi + API-Football, with strict routes/parameter validation, server-side secrets, timeouts, redaction and caching.
- API-Football date matching and full league-season history retrieval with cached pagination (up to 25 pages).
- Atlas football Poisson v0.2 model: home/away attack-defence rates, shrinkage toward league averages, 10,000 reproducible Monte Carlo scenarios and 1X2 / BTTS / over 2.5 probabilities.
- Time-ordered historical backtest with Brier/log-loss and a league-frequency baseline; same-day matches are excluded from training to reduce leakage.
- API-Football forecast displayed separately as external benchmark, not an Atlas prediction.
- Exploratory outlier detector for at least three active, fresh, same market/outcome quotes; labels findings as unconfirmed anomalies.
- Floating Atlas Live mini-screen with timestamped real foreground operations, not fabricated agent chatter.
- Node test files and GitHub Actions workflow for syntax and Worker/model checks.

## Not production-ready
- Atlas model is experimental and not calibrated. Synthetic tests validate code behaviour only, not real predictive accuracy.
- Backtest needs real competition data, a larger rolling-origin calibration study, calibration curves, stronger baselines and independent review before any selection can be considered.
- No injuries, lineups, referees or player-specific adjustments are yet used in Atlas's own forecast. API-Football endpoints exist in Worker but are not yet integrated into the forecast.
- Anomaly detection is exploratory; it cannot yet confirm bookmaker errors or arbitrage. Exact market mapping, period, handicap/line, settlement and simultaneous price checks need a dedicated validation layer.
- Radar is user-triggered, not a continuous background scan. Atlas Live reports real app actions only.
- API-Football free plan advertises 100 requests/day; initial league history pagination may consume multiple calls, cached for 12 hours. Confirm actual quota and competition coverage in the provider dashboard.
- No automatic bet placement, guaranteed-profit claims or stake recommendations.

## Required configuration
1. Create a free API-Football account if desired and store APISPORTS_KEY as a Cloudflare Worker Secret.
2. Keep ODDSPAPI_KEY and ATLAS_ACCESS_TOKEN as Worker Secrets.
3. Deploy worker/index-v2-paged.js to Cloudflare and configure all secrets.
4. Open the preview HTML via HTTPS, enter only the Worker URL and Atlas access token.
5. Verify a real event, fixture matching, league history, quote mapping, model output and backtest.

Do not switch production Pages from main until real-data end-to-end checks, Worker tests, security review, model validation and explicit owner approval are complete.
