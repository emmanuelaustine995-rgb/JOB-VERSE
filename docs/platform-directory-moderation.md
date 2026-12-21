# NextHorizon directory administrator workspace

## Admin access
Set a strong `ADMIN_TOKEN` secret in the server environment. Open `/platform-admin.html`, enter the token, and unlock the workspace. The token is kept in sessionStorage for the current browser tab and sent in the `x-admin-token` header. Do not put the token in frontend source code.

## Platform management
Administrators can edit name, HTTPS URL, description, category, featured state, eligibility status, country codes, last verification date and evidence URL. Country codes are ISO-style two-letter codes. A platform can only be marked `confirmed` when at least one country, a verification date and an HTTPS evidence URL are supplied. Suggested countries from community submissions are not copied into verified country coverage.

## Verification reminders
Verification is current for 180 days. The workspace marks records due-soon in the final 30 days and expired after 180 days. These are computed reminders; no email or background scheduler is configured. Refreshing the workspace recalculates them. Expired records remain listed but should be rechecked before being represented as current.

## Broken-link reporting
Public platform cards include a report action. Reports are rate-limited and stored in `DATA_DIR/platform-link-reports.json`. Admins can resolve or dismiss them. The report form does not collect reporter identity.

## Analytics
The workspace shows directory totals, active and featured records, verification freshness, open reports, pending submissions, platform types and country coverage. These are aggregate counts, not visitor tracking.

## Persistence and deployment
The current implementation stores directory, submission and report data in JSON files. Configure a persistent writable disk and `DATA_DIR` on an Express host. This filesystem implementation is not Cloudflare Workers compatible; migrate these stores to Cloudflare D1 before deploying there. No email reminders are sent. No browser QA or production deployment is implied by the Git commit.
