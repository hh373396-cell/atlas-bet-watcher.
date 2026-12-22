# ATLAS BET WATCHER 2.0 — Data Source Review

Review date: 2026-12-22. No paid plan or service is approved.

## 1. OddsPapi v4 — existing odds source

Official docs: https://oddspapi.io/en/docs

Documented endpoint families include sports, bookmakers, markets, tournaments, participants, fixtures, fixture detail, odds, historical odds, scores, settlements and account/plan usage. The exact sports, bookmaker coverage, options and quota depend on the account; the /v4/account response must be checked before promising coverage.

Use for:
- Fixture/event discovery and event identity.
- Pre-match odds and available markets.
- Price timestamps and bookmaker freshness flags.
- Historical odds and settlement/result data where available.

Do not use as the only source for:
- Team/player performance history.
- Injuries, lineups, referee information or player availability.
- An independent event forecast.

Current Worker only proxies a subset of the documented endpoints. Extend it only after confirming the user's actual account coverage and preserving server-side secrets.

## 2. API-FOOTBALL / API-SPORTS — candidate football data source

Official site: https://www.api-football.com/
Documentation: https://www.api-football.com/documentation-v3

The official pricing page currently advertises a $0 Free plan with 100 requests/day and lists fixtures, head-to-head, events, lineups, players, injuries, statistics, pre-match/live odds and predictions. It says registration is required and no credit card is required. Coverage of seasons/competitions is limited on free plans.

Potential role:
- Football fixtures and event metadata.
- Team/league/season context and historical results where included in free coverage.
- Match statistics, lineups and injuries when the endpoint/competition is available.
- Provider predictions as a separate benchmark only, not Atlas's own independent forecast.

Before production use:
- Register a free account and inspect the actual dashboard quota and competition coverage.
- Verify current API terms, caching, attribution, and commercial-use permission for the intended product.
- Keep API key as Cloudflare secret APISPORTS_KEY.
- Respect the 100-request/day quota. Cache aggressively and avoid polling every event.
- Never claim injury/lineup/statistics coverage if the endpoint returns no data or the league is unsupported.

## 3. SportScore — no-key discovery candidate

Official developer page: https://sportscore.com/developers/

The published developer terms describe a CORS-open JSON API without an API key for open-source and attribution-tier projects, approximately 10,000 requests per 24 hours per IP, with live/recent matches, historical fixtures, standings, top scorers, player details and selected basketball statistics. In exchange, the app must display a visible dofollow "Powered by SportScore" attribution link. Commercial white-label terms are handled case-by-case.

Potential role:
- Secondary fixture discovery and basic context.
- Selected football/basketball/tennis match/team/player information.
- A fallback data source for prototyping, subject to terms and actual field validation.

Do not assume it provides full historical team-level data, injuries, referee data or all the inputs needed for a calibrated model. Confirm terms before commercial launch.

## Recommended zero-spend approach

1. Keep OddsPapi for odds and fixture cross-checking.
2. Evaluate API-FOOTBALL free tier as the first football performance-data adapter; user will need to create a free API key and configure it privately as APISPORTS_KEY.
3. Evaluate SportScore as a secondary no-key source only if its terms and data quality fit the product; show required attribution.
4. Start with one sport (football), one or two supported competitions and a small set of markets. Do not promise every league or sport until coverage is measured.
5. If any required source is missing, show INSUFFICIENT DATA instead of generating an invented forecast.
6. No paid upgrades, no bypassing rate limits, no scraping behind logins, and no commercial-use assumptions without checking terms.

## Source links
- OddsPapi v4 documentation: https://oddspapi.io/en/docs
- API-FOOTBALL official pricing and coverage: https://www.api-football.com/
- SportScore developer terms and API coverage: https://sportscore.com/developers/


## 4. OpenFootball — historical football results (CC0)
Repository: https://github.com/openfootball/football.json
License: CC0 1.0 Universal (public domain dedication). The v2 Worker fetches a pinned commit rather than a moving branch: `f27dcbef681db2c3195f9def62316ce497278781`, snapshot date 2026-05-26.

The current fallback includes only 2025/26 first-division results for Spain (`es.1.json`), England (`en.1.json`), Germany (`de.1.json`), Italy (`it.1.json`) and France (`fr.1.json`). Direct file inspection found 365, 353, 294, 344 and 282 completed results respectively. Unplayed/incomplete rows are ignored. The source has no player, injury, lineup or referee data. The 2026/27 files are not used as current evidence because their upstream snapshot is stale; the model only uses the pinned 2025/26 season as the immediately preceding season for 2026/27 events.

Use: historical team/competition results for the experimental football Poisson model when API-Football is unavailable or its free historical range is too old. The adapter requires an explicit supported competition and both selected teams in that same competition. It blocks other competitions rather than guessing. The dataset is not a live fixtures/odds source; OddsPapi remains required for event radar and prices.

Attribution: openfootball/football.json, CC0 1.0 Universal. Worker route is pinned to the source commit and cached for 24 hours.
