# Fashearn Labs website — current public direction

**Updated 8 December 2026.** The public website showcases Strategy Studio, our independent evidence reports and other preserved company resources.

- Production: https://fashearn.io/
- Strategy Studio: https://fashearn.io/strategy-studio.html
- Free Windows app: https://apps.microsoft.com/detail/9N9ZDQQ6VQWB
- Tested Strategies library: https://fashearn.io/tested-strategies.html
- Current research article: [Case 002 — 15-minute gold opening range breakout](https://fashearn.io/tested-strategies/002-gold-opening-range-breakout.html).

## Publishing standard
Use Strategy Studio evidence to develop useful research articles, then original narrated videos and social content. Preserve established site branding. Identify original sources, clearly separate illustrations, assumptions and independent results, and avoid unsupported profitability claims. Keep full transcripts, private research data, credentials and business planning out of this public repository. Verify published images, charts and links. No new application development is implied.

## Build and production safeguards
Cloudflare Pages builds from main using `node scripts/prepare-informational-release.cjs --require-business-details`, with output `dist-release`. Do not publish the old root index or staging directly. Preserve functions, protected baseline manifest, approved artwork and enquiry routing. Source edits require appropriate approval; a successful build does not establish that visual checks passed. Older product billing and release HOLDs remain unchanged.

## Historical website baseline and technical references
The November website baseline below is retained for its protected paths, enquiry forms and previous owner approval. It is not the current commercial content or page count.

---

# Historical website handover

**HISTORICAL OWNER-APPROVED BASELINE — 1 November 2026**

- Production site: https://fashearn.io/
- GitHub source: `fashearn-labs/fashearn-website`, default branch `main`.
- Last owner-approved website functional/visual commit: **`953602077968c56af03a228c748f75b54a23d826`**. Cloudflare Pages reported **Deployed successfully** for that commit on 1 November 2026.
- **19 generated pages**. Home, Website Services, Custom Systems, Our Work, RouteOps Pilot, and both enquiry journeys were reviewed by the owner. No Contact menu item, no obsolete announcement strip, compact legal footer; header/footer share the transparent arrow-only brand mark.
- **Website enquiries:** `/website-enquiry/` → `POST /api/website-enquiry` (Turnstile + independent Make/Outlook path).
- **Dashboard pilot enquiries:** `/pilot-enquiry/` → `POST /api/trial` (original protected Turnstile + Make path). Old `/contact/` redirects here.
- **General enquiries and custom-system project discussions:** `info@fashearn.io` by email; do not use the Dashboard form for these.
- **Dashboard enrolment, paid Checkout and live billing remain OFF.** Website publication does not lift application safety/recovery/tenant HOLDs.

## Mandatory read-first references

1. **[Final owner-approved website handover, forms, assets and verification](docs/LIVE-WEBSITE-OWNER-APPROVAL-2026-11-01.md)** — historical approved site state and asset-first policy.
2. [Project baseline / preservation rules](PROJECT-BASELINE.md).
3. Private `fashearn-labs/fashearn-labs-operating-plan/WEBSITE-ROADMAP.md` — cross-project priority and commercial follow-up.
4. Older [24 October published handover](docs/INFORMATIONAL-RELEASE-HANDOVER-2026-10-24.md), [commercial review](docs/COMMERCIAL-SERVICES-AND-PILOT-REVIEW-2026-11-01.md), and [early enquiry prep](docs/WEBSITE-ENQUIRIES-BACKEND-PRIVATE-2026-11-01.md) are **historical evidence**, not current release blockers or routes.

## Build / protections

Cloudflare Pages project `fashearn-website`: build command `node scripts/prepare-informational-release.cjs --require-business-details`; output directory **`dist-release`**. Keep project-root `functions/`, Cloudflare secrets, `release/baseline-manifest.json`, approved staging references and assets intact. Do not deploy root `index.html` or `staging/` directly.

Offline validation: `python scripts/check-informational-release.py` and `node scripts/check-protected-handlers.cjs` (plus website form checker when changing it). Existing validated screenshots are in `assets/` or `assets/images/` and must be reused/self-hosted. Upload owner-provided pictures to the repo, verify actual image paths and correct proportions; never rely on links to private image repositories. Preserve the 27-page guide, actual Route Operations Dashboard v1.1 images, and correct two-form routing.

**Preserve the fully approved website; new changes require a clear owner instruction.** Historical docs may describe the prior 13/14/15-page stage, but are superseded by later owner-approved changes.
