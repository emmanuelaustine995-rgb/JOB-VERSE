# NextHorizon platform directory data

The online-work and paid-research directory is stored in `public/data/platforms.json` and loaded by `public/js/global.js`. Add or edit a record in the JSON file to expand the directory without rewriting the rendering code.

## Record fields

- `id`: stable lowercase slug; keep unique.
- `name`, `url`, `description`: public display data; use the provider's official website.
- `kind`: e.g. `remote-job-board`, `freelance-marketplace`, `ai-data`, `microtask`, `testing`, `transcription`, `translation`, `tutoring`, `survey-panel`, `research-panel`.
- `audience`: `worker` or `participant` (surveys/research).
- `regions`, `countries`: explicit ISO-3166-1 alpha-2 codes only when supported by evidence. Empty arrays mean unknown, not global.
- `countryAvailability`: `not-confirmed` until country support is independently checked.
- `availabilityStatus`: `needs-review`, `limited`, `confirmed`, or `closed`.
- `payoutMethods`, `fees`: state only what the provider confirms; otherwise leave empty or use `check-provider-terms`.
- `lastVerified`: ISO date of the last manual check, or `null`.
- `verificationSource`: URL supporting the entry's status or eligibility claim.
- `isFeatured`: whether the entry should be promoted in a future featured view.

## Review policy

Do not mark a platform worldwide merely because its website is accessible. Remote vacancies often have country, region, timezone, payroll or work-authorisation limits. Check the original vacancy and provider rules. Never promise earnings, survey volume or acceptance. Keep closed entries out of active audience lists and retain a clear audit trail when status changes.

## Add a platform

Append a JSON object to the `platforms` array. The page loads the file at runtime, so a data-only update can add providers without modifying the page renderer. Keep JSON valid and use HTTPS provider URLs.
