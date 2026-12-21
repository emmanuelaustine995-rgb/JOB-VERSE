# NextHorizon

Brand: NextHorizon — Discover. Learn. Work. Grow. The global directory provides regional gateways and country-targeted discovery links; it does not claim to index every vacancy or verify every external listing. Government search links are discovery queries, not official endorsements. YouTube buttons open live searches rather than embedding unverified videos.

A job board that pulls openings from several job APIs, online-work feeds and community posts into one search.
Visitors never leave the site to see results. They open a job here, then apply on the original posting
(or contact the employer directly for community posts).

## Opportunity discovery expansion

NextHorizon now includes a curated scholarships directory (/scholarships.html) and free-learning directory (/courses.html), alongside the jobs experience. Each card is sourced from an official provider portal and opens in the in-site website viewer. Some providers deliberately block iframe embedding; the viewer then offers a safe “Open separately” fallback. A website cannot force every third-party provider to render inside a frame.

The catalogue is a verified-source starting directory, not a claim that every global scholarship or course has been indexed. Providers without an authorised public API are linked as discovery portals; their listings are not copied or scraped. Free course content may not include a free exam, certificate or academic credit.

## What is in it

| Page | What it does |
|------|--------------|
| `/` | Search, four kinds of work (office, casual and small, online, internship), newest jobs, sectors |
| `/search.html` | Filters for city, country, sector and kind of work, paging, links to other job sites |
| `/job.html` | Job summary, facts, apply button, safety note |
| `/scholarships.html` | Curated official scholarship and study-funding discovery portals |
| `/courses.html` | Free course and skills-provider discovery with cost/credential notes |
| `/post.html` | Free form for employers: casual, part-time, full-time, internship or online jobs |
| `/safety.html` | Scam-avoidance tips |
| `/admin.html` | Approve or delete community posts (needs `ADMIN_TOKEN`) |

## Job sources

| Source | Key needed? | Covers |
|--------|-------------|--------|
| Community posts | No | Small local jobs posted on your site, any country |
| Arbeitnow | No | Europe and remote |
| Remotive | Disabled by default | Only enable after written permission for third-party job aggregation |
| RemoteOK | No | Remote jobs |
| Jooble | Free key at https://jooble.org/api/about | Thousands of sites, 60+ countries, including Kenya |
| Adzuna | Free keys at https://developer.adzuna.com | gb, us, au, ca, de, fr, in, it, nl, nz, pl, sg, za, br, at, be, ch, es, mx (not Kenya) |

For Kenya and the rest of Africa, the best coverage is **Jooble + community posts + remote jobs open to Africa**.
Jobs from other sites are shown as a short summary with a link back, never copied in full. Remotive is disabled unless `REMOTIVE_AGGREGATION_APPROVED=true` is set after permission is obtained.
Provider terms differ. Remotive's API terms restrict redistribution to third-party job aggregators; do not enable its feed for public aggregation without written permission. Confirm every provider's current terms and attribution requirements before launch.

## Run it on your computer

Needs Node.js 18 or newer.

```bash
npm install
cp .env.example .env     # then add your keys and an ADMIN_TOKEN
npm start                # http://localhost:3000
npm test                 # runs the tests (they use fake data, no internet)
```

## Local development only

No Render deployment or hosting configuration is part of this project stage.

## Moderating community posts

New posts are **pending** until you approve them (`MODERATION=on`). Open `/admin.html`, paste your `ADMIN_TOKEN`,
then approve or delete. Posts disappear after `POST_EXPIRE_DAYS` (default 30). Spam is slowed by a hidden
bot trap field and a limit of 5 posts per hour per visitor.

## API

- `GET /api/search?q=&location=&country=KE&kind=casual|online|regular|internship&category=tech&page=1&pageSize=20`
- `GET /api/jobs/:id`
- `GET /api/meta`
- `POST /api/posts` (JSON body from the post form)
- `GET /api/admin/posts`, `POST /api/admin/posts/:id/approve`, `DELETE /api/admin/posts/:id` (header `x-admin-token`)

## Project layout

```
server.js            Express app, security headers, rate limits, routes
src/aggregate.js     Runs all sources at once, filters, removes duplicates, sorts
src/providers/       One small file per job source (add a new one here)
src/posts.js         Community posts: validation and storage
public/              The pages, styles and scripts (plain HTML, CSS, JS, no build step)
test/                Tests
```

## Known limits

- Jooble and Adzuna return their first page (about 20 jobs) per search. Other sources are filtered from their full lists.
- Country filtering on Arbeitnow, Remotive and RemoteOK matches the location text, so a "Germany" filter will not match a job that only says "Berlin".
- Nothing here can see jobs that live only inside Facebook groups, WhatsApp or sites that need a login.
- Fonts load from Google Fonts. Without internet the site falls back to system fonts.
