# Production directory storage and verification notifications

## Architecture
The Express website can use a dedicated Cloudflare Worker API backed by Cloudflare D1. The Worker accesses D1 through its native binding (not the Cloudflare account-level D1 REST API). The website connects to the Worker using a private bearer token. Local JSON storage remains available only as a development fallback.

## Create and configure D1
1. In Cloudflare, create a D1 database named `next-horizon-directory`.
2. Copy its database ID into `wrangler.toml` in place of `REPLACE_WITH_YOUR_D1_DATABASE_ID`.
3. Install Wrangler and authenticate with your Cloudflare account.
4. Apply schema: `npx wrangler d1 migrations apply next-horizon-directory --remote`.
5. Set Worker secrets: `npx wrangler secret put DIRECTORY_SERVICE_TOKEN`, `RESEND_API_KEY`, `ADMIN_NOTIFICATION_EMAIL`, and `EMAIL_FROM`.
6. Deploy the Worker: `npx wrangler deploy`.
7. Configure the Express host with `DIRECTORY_API_URL=https://next-horizon-directory.<your-subdomain>.workers.dev` and the exact same `DIRECTORY_SERVICE_TOKEN`.
8. Run `npm run migrate:directory` from a trusted environment with access to the existing JSON data and those two variables. The script refuses to migrate over a non-empty D1 platform table. Verify counts before routing live traffic.

The D1 Worker exposes only fixed collection operations and uses prepared statements. It does not accept arbitrary SQL. Keep the service token private and rotate it if exposed.

## Automated reminders
A Cloudflare Cron Trigger runs daily at 08:00 UTC. It checks verification age, sends one digest for newly due-soon (150–180 days) and expired (>180 days) platform records, and records notification keys in D1 to avoid repeat alerts for the same platform, state and verification date. It intentionally excludes records with no verification date from email to avoid noisy alerts; those remain visible in the admin workspace.

## Email provider
Email is sent with the Resend REST API. Configure a verified sending domain and set `EMAIL_FROM` to an address on that domain. `ADMIN_NOTIFICATION_EMAIL` receives the digest. No email is sent until these secrets are configured. Resend idempotency keys protect retries from sending duplicate digests.

## Local development
Without both `DIRECTORY_API_URL` and `DIRECTORY_SERVICE_TOKEN`, the Express app uses the existing JSON files. Do not use this fallback for a multi-instance production deployment. Set both variables together when switching to D1. Keep a backup of the original JSON files until the migration is checked.

## Rollback
To roll back, remove both D1 connection variables from the Express host and restore the JSON data backup. Do not switch storage back after live writes have occurred unless those writes have first been exported from D1.

## Operational notes
- D1 is authoritative after the Express host is configured to use the Worker.
- The D1 database schema is in `migrations/0001_directory.sql`.
- Cron runs inside the Worker. The GitHub Actions workflow is a manual health check only and does not send reminders. CI runs unit tests and syntax checks on pushes and pull requests.
- This commit does not create a Cloudflare account, D1 database, API token, Resend account, or host secrets on your behalf.
