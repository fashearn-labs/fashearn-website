# Gold Live — isolated, local-only website integration review
21 December 2026. Owner approved the private visual design, observed a fast Biquote connection in Chrome, and confirmed two successful checks with automatic refresh enabled. The public website source is public; this review branch contains only the website UI and aggregate research, not raw broker candles, tokens, local paths, or private services. No live market data is embedded.

## Review scope
- Existing website production build, navigation and release folder remain untouched. The review builder copies the completed build, then adds the Gold Live route/navigation only to `work/gold-live-private-review`.
- The review connection is disabled when served from anything other than loopback or a local file. Branch preview hosts cannot connect to Biquote through this review. No automatic provider connection on page load. Open market data only after Connect. No new paid services.
- No deployment, production branch merge, CDN configuration change or live trading. Do not run a deployment against the review folder.
- Biquote's permission is qualified by upstream rights. Clear upstream rights and obtain owner approval before changing the local-only guard, adding a production route, or removing noindex. Privacy and website terms must be updated for the actual public implementation. Never expose raw feeds or private V22.1 data, tokens or collectors.
- 2026 research: 84/147, 15/96, 3/70, 0/23 by four distance bins, 102/336 overall. Historical broker-session counts are explicitly separate from Biquote's UTC daily bars, not live probabilities.
- Current market context uses provider completed candles; Asia fixed 00:00–08:00 UTC range and any subsequent observed breach/return are descriptive; no proprietary Gold Wave/Navigator parity is claimed.
- No changes to V22.1 or collectors. The existing user-approved automatic-refresh private HTML remains a separate backup.

## Local review only
Build the unchanged approved website:
```sh
node scripts/prepare-informational-release.cjs --require-business-details
node scripts/build-gold-live-review.cjs
python -m http.server 8765 --bind 127.0.0.1 --directory work/gold-live-private-review
```
Open `http://127.0.0.1:8765/`, then Market Intelligence → Gold Live. The builder deliberately refuses to overwrite an existing review directory; rename that directory if a second local build is required. Do not use the release folder or a public host for the review.
