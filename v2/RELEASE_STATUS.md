# ATLAS BET WATCHER 2.0 — Release status

Last updated: 2026-12-31

## Completed and verified

- Release 5 discovery UI and multi-sport scan, constrained by the active OddsPapi sport entitlements and a conservative request budget.
- OddsPapi bookmaker catalogue proxy at `/api/bookmakers`, cached for 24 hours; provider credentials remain server-side.
- Canonical bookmaker identity resolver with fail-closed behavior for unknown entries, missing clone parents and cyclic `cloneOf` metadata.
- Market audit counts canonical sources rather than clone rows; raw provider rows and canonicalized rows are tracked separately.
- Discovery score uses canonicalized evidence, not clone-inflated quote counts.
- ATLAS MINI shows the latest verified connection, discovery or event-analysis summary. It is an in-app panel, not an operating-system overlay; it does not monitor other apps or run in the background.
- Latest CI run after the simple-first UI changes: [52988611495](https://github.com/hh373396-cell/atlas-bet-watcher./actions/runs/52988611495) — **151 tests passed, 0 failed**, all JavaScript syntax checks passed.
- Authenticated OddsPapi coverage check: [52986190403](https://github.com/hh373396-cell/atlas-bet-watcher./actions/runs/52986190403). The active subscription included 366 bookmaker slugs; the provider catalogue returned 327 entries; bet365 and Winamax (`winamax.es`) were entitled. A sampled Ice Hockey fixture returned 187 bookmaker entries and 10,852 active valid prices. Of the 187 entries, 71 were identified as clones; the catalogue's `cloneOf` graph resolved to 116 canonical groups for that fixture.

## Simplicity and automation requirements\n\n- The release 5 mobile-first UI now puts one clear action first: **Buscar oportunidades**. Manual event selection is tucked under an advanced-tools disclosure, and technical agent review is collapsed by default.\n- The user-facing flow is intended to be: open app → run the radar → review only evidence-gated findings → decide independently whether to place a bet.\n- The current radar is still user-triggered and quota-limited; automatic scheduled/background discovery is not yet deployed. Do not describe this preview as fully automated until a hosted scheduler, live Worker, and end-to-end iPhone checks exist.\n\n## Evidence limitations

- The 116 canonical groups are based on the provider's published `cloneOf` metadata. This does not prove that every remaining feed is technically independent; unmarked upstream duplicates may exist.
- The live API test verifies authentication, subscription access and data retrieval, not predictive accuracy or profitable opportunities.
- Outliers are review signals only. The discovery scan always returns `NO_BET`; it is not an instruction to wager.
- Football forecasting remains experimental; other sports do not have validated predictive models.

## Release blockers

1. Cloudflare account access for the ATLAS Worker is still blocked by the account verification email/PIN issue. Do not use the separate DOBLE Cloudflare account or its Account ID.
2. Required Cloudflare deployment secrets are not yet all configured in GitHub: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and `ATLAS_ACCESS_TOKEN`. Never place these values in chat or source code. `ODDSPAPI_KEY` is already stored as a GitHub secret.
3. The v2 Worker has not been deployed and the release 5 app has not been connected to a live Worker.
4. A separate HTTPS preview host and iPhone Safari/PWA acceptance test remain pending.
5. No Cron Trigger, persistent cross-device scan history, push notifications, or background agent execution is enabled.

## Release safety

- PR #1 remains open and draft: https://github.com/hh373396-cell/atlas-bet-watcher./pull/1
- `main` and the current production app remain unchanged.
- No production merge, Pages switch or Worker deployment has been performed.
- Temporary validation PRs were closed without merging.
