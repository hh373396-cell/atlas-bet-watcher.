# ATLAS BET WATCHER 2.0 — SAFE PREVIEW BUILD

Branch: v2-build
Entry file: v2/ATLAS_BET_WATCHER_2_RELEASE_SAFE.html
Stable public v1.3.3 is unchanged. This preview is not deployed to GitHub Pages.

## Included
- Mobile radar and customer event selector using OddsPapi pre-match fixtures.
- Private Worker adapter for OddsPapi + API-Football, strict route allowlists, server-side secrets, timeout, key redaction and caching.
- API-Football fixture matching, league-season historical fixture pages (up to 25, cached 12h).
- Atlas Poisson v0.2 experimental football model with league home/away averages, team home/away attack-defence rates, shrinkage, 10,000 reproducible Monte Carlo scenarios and a chronological backtest against an empirical baseline.
- External API-Football forecast shown separately from Atlas's own forecast.
- Anomaly detector now requires OddsPapi market metadata and groups only by matching market ID, period, handicap/line, outcome and player; it requires three active and fresh prices. If metadata is unavailable, the detector pauses rather than guessing.
- Floating Atlas Live mini-screen logs actual app actions and timestamps.

## Limits
- The model is experimental, not calibrated; synthetic tests only verify code behaviour, not real-world predictive accuracy. It does not yet include injury, lineup, referee or player-specific adjustments.
- Backtest is an initial chronological diagnostic, not a full rolling calibration study.
- Anomalies are possible outliers, not confirmed bookmaker mistakes or arbitrage. Settlement definitions, operator identity and simultaneous quote verification remain required.
- Radar is user-triggered, not continuous background scanning. Live mini-screen records foreground operations only.
- API-Football Free advertises 100 requests/day and has season/competition coverage limits; verify dashboard. Historical pagination can use several calls but is cached.
- No bet placement, guaranteed-profit claims or automatic staking.

## To enable real data
1. Add APISPORTS_KEY as a Cloudflare Worker Secret after creating a free API-Football account.
2. Keep ODDSPAPI_KEY and ATLAS_ACCESS_TOKEN as Cloudflare Secrets.
3. Deploy worker/index-v2-paged.js to Cloudflare.
4. Open this preview through HTTPS and enter only Worker URL + ATLAS_ACCESS_TOKEN.
5. Test real fixture matching, league history, quotes and backtest before any production release.

Do not switch GitHub Pages from main until end-to-end tests, real-data backtesting, calibration, market mapping/security review and explicit owner approval are complete.
