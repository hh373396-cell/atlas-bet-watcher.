# ATLAS BET WATCHER 2.0 — build status

Branch: v2-build
Entry file: v2/ATLAS_BET_WATCHER_2_PREVIEW_FINAL.html
This is a private development preview. It is not deployed to GitHub Pages and does not replace stable v1.3.3.

## Implemented in this build
- Mobile-first radar/event selection using the existing OddsPapi pre-match feed.
- Secure Worker adapter for OddsPapi and API-Football, with strict route/parameter allowlists, server-side API keys, timeouts, redaction and caching.
- API-Football football fixture matching and competition/season history retrieval with cached pagination (up to 25 pages).
- Experimental Atlas Poisson v0.2 forecast using prior completed league fixtures, home/away attack-defence rates and shrinkage toward league averages.
- 10,000 reproducible Monte Carlo scenarios per selected football event.
- Time-ordered historical backtest with Brier/log-loss comparison against a simple empirical league baseline.
- External API-Football forecast displayed separately and labelled as a provider benchmark.
- Exploratory price-outlier detector requiring three active and fresh comparable quotes.
- Floating Atlas Live mini-screen that records actual app operations and timestamps; no fabricated autonomous-agent messages.
- Tests for model reproducibility, probability totals, backtest availability, Worker auth, route validation and API key handling.

## Important limits
- Atlas Poisson v0.2 is experimental. It is not calibrated, and synthetic test fixtures are not evidence of real-world predictive performance.
- Backtest is an initial time-ordered diagnostic. It does not yet include a full rolling calibration study, competition-specific validation, confidence calibration, injury/lineup/player adjustments or a full audit for data leakage.
- Price outliers are possible anomalies, not confirmed bookmaker mistakes or arbitrage. Exact market mapping, period, line, settlement rules and simultaneous quote verification are still required before any opportunity status can be considered.
- Radar is user-triggered, not an always-on background scanner. Atlas Live reports real foreground operations only.
- API-Football free plan advertises 100 requests/day. Initial season-history pagination can consume multiple calls; Worker caching is enabled. Confirm your dashboard coverage/quota.
- No bet placement, no guarantee of profit, no automatic stake recommendations.

## Configuration still required
1. Create a free API-Football account if desired and store APISPORTS_KEY as a Cloudflare Worker Secret.
2. Keep ODDSPAPI_KEY and ATLAS_ACCESS_TOKEN as Worker Secrets.
3. Deploy worker/index-v2-paged.js to Cloudflare and configure all three secrets.
4. Open the preview HTML via HTTPS, enter only the Worker URL and Atlas access token.
5. Test account, fixtures, odds, history and prediction output on real supported events.

## Release gate
Do not replace stable GitHub Pages until the Worker tests run, a real supported competition is verified end-to-end, real historical backtests are reviewed, data quality gates are strengthened, security is checked, and the owner explicitly approves the production switch.
