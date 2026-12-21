# Employer recruitment integrations

NextHorizon ingests only employer-scoped vacancy interfaces that are publicly exposed by the employer's own careers site or documented by the ATS. Each board is configured explicitly; the project does not guess tenant names or crawl private recruiting endpoints.

## Provider coverage

| Provider | Interface | Access model | Implementation |
| --- | --- | --- | --- |
| Greenhouse | `boards-api.greenhouse.io/v1/boards/{board}/jobs` | Public job-board API | Existing adapter |
| Lever | `api.lever.co/v0/postings/{board}?mode=json` | Public postings API | Existing adapter |
| Ashby | `api.ashbyhq.com/posting-api/job-board/{board}` | Public job-board API | Existing adapter |
| SmartRecruiters | `api.smartrecruiters.com/v1/companies/{board}/postings` | Public postings API | Existing adapter |
| Workable | Employer public account feed | Public career-board feed | Existing adapter |
| Recruitee | `{board}.recruitee.com/api/offers/` | Public careers-site API | Existing adapter |
| Personio | Employer XML career feed | Employer-enabled public feed | Existing adapter |
| Teamtailor | Employer `jobs.rss` | Public RSS feed | Existing adapter |
| Breezy HR | `https://{board}.breezy.hr/json` | Public employer career-board JSON; not a documented general-purpose ATS API | New modular adapter in `src/employer-providers/breezy.js` |
| Oracle Fusion HCM | `/hcmRestApi/resources/11.13.18.05/recruitingJobSitePostedJobs` | **Approved Oracle Cloud Marketplace partners only** | New gated adapter in `src/employer-providers/oracle-hcm.js` |

Breezy's JSON feed contains listing-level fields. Descriptions and other details may not be present in that feed; NextHorizon does not fabricate them.

## Oracle HCM: authorization required

Oracle's own REST documentation explicitly says that the Job Site Posted Jobs resource is restricted to approved Oracle Cloud Marketplace partners. The Candidate Experience site's browser-facing endpoints are not treated as a generally supported public API. NextHorizon therefore does not probe those internal endpoints or activate an Oracle feed merely because a public career portal exists.

After the required partner authorization and employer permission have been obtained, configure:

- GitHub Actions secret `ORACLE_HCM_PARTNER_TOKEN`: short-lived or managed OAuth bearer access token issued for the approved integration.
- GitHub Actions variable `ORACLE_HCM_FEEDS`: JSON array describing only authorized employer tenants.

Example variable value (replace values with the employer-approved tenant/site details):

```json
[
  {
    "employerId": "mtn-group",
    "employer": "MTN Group",
    "baseUrl": "https://ehle.fa.em2.oraclecloud.com",
    "siteNumber": "CX_1",
    "scope": "Africa",
    "careerUrl": "https://ehle.fa.em2.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX_1/jobs"
  }
]
```

The adapter validates HTTPS Oracle Cloud tenant hosts, requires the partner token, requests the documented posted-jobs resource, and follows Oracle's `hasMore` pagination. No Oracle feed is enabled by default because this repository does not yet hold partner authorization or an employer-approved API configuration. A public Candidate Experience portal remains linked in the employer directory in the meantime.

## Add another employer board

1. Confirm the official employer career page and identify the ATS from its published link or documented board identifier.
2. Confirm the provider's public endpoint and terms/authorization conditions.
3. Add an explicit board configuration; never derive or guess a board slug from the employer's name.
4. Add a mocked adapter test and verify the real feed with `npm run verify:employer-feeds`.
5. Treat HTTP success with zero jobs as a reachable feed, not as evidence that the employer has no vacancies.

The feed verifier reports configured, reachable, failed, and returned-vacancy totals separately. A failed provider never prevents other employers' feeds from loading.
