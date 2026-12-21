# Platform directory moderation

- Public API: GET /api/platforms; submit: POST /api/platform-submissions.
- Admin: open /platform-admin.html and enter the server-side ADMIN_TOKEN.
- Set ADMIN_TOKEN to a long random secret in the hosting environment; never commit it or put it in browser code.
- Pending queue: DATA_DIR/platform-submissions.json (default ./data/platform-submissions.json).
- Published directory: PLATFORM_DATA_FILE (default ./public/data/platforms.json).
- Configure persistent storage for both files. This Express filesystem implementation must be migrated to Cloudflare D1 before Workers deployment.
- Submission input is validated server-side, HTTPS URLs are required, duplicates are rejected, rate limiting and a honeypot are enabled.
- Suggested country codes are stored as unverified suggestions only. Approval publishes with empty verified country coverage and availabilityStatus=needs-review. Moderation approval is not verification.
- Review provider terms, signup availability, location eligibility and payout evidence before changing country or verification fields.
- OWASP recommends server-side allowlist validation: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html
