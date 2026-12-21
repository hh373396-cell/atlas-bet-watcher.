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
