# JobVerse

A job board that pulls openings from several job APIs, online-work feeds and community posts into one search.
Visitors never leave the site to see results. They open a job here, then apply on the original posting
(or contact the employer directly for community posts).

## What is in it

| Page | What it does |
|------|--------------|
| `/` | Search, four kinds of work (office, casual and small, online, internship), newest jobs, sectors |
| `/search.html` | Filters for city, country, sector and kind of work, paging, links to other job sites |
| `/job.html` | Job summary, facts, apply button, safety note |
| `/post.html` | Free form for employers: casual, part-time, full-time, internship or online jobs |
| `/safety.html` | Scam-avoidance tips |
| `/admin.html` | Approve or delete community posts (needs `ADMIN_TOKEN`) |

## Job sources

| Source | Key needed? | Covers |
|--------|-------------|--------|
| Community posts | No | Small local jobs posted on your site, any country |
| Arbeitnow | No | Europe and remote |
| Remotive | No | Remote and online jobs (cached 6 hours to respect their limits) |
| RemoteOK | No | Remote jobs |
| Jooble | Free key at https://jooble.org/api/about | Thousands of sites, 60+ countries, including Kenya |
| Adzuna | Free keys at https://developer.adzuna.com | gb, us, au, ca, de, fr, in, it, nl, nz, pl, sg, za, br, at, be, ch, es, mx (not Kenya) |

For Kenya and the rest of Africa, the best coverage is **Jooble + community posts + remote jobs open to Africa**.
Jobs from other sites are shown as a short summary with a link back, never copied in full.
Check each provider's terms (Remotive and RemoteOK ask for a visible credit and link back, which the site already shows).

## Run it on your computer

Needs Node.js 18 or newer.

```bash
npm install
cp .env.example .env     # then add your keys and an ADMIN_TOKEN
npm start                # http://localhost:3000
npm test                 # runs the tests (they use fake data, no internet)
```

## Put it online (Render, free tier)

1. Push this folder to a GitHub repository.
2. On https://render.com choose **New, Web Service**, and pick the repository.
3. Build command: `npm install`. Start command: `npm start`.
4. Under **Environment**, add `JOOBLE_API_KEY`, `ADMIN_TOKEN` (a long random string), and optionally the Adzuna keys.
5. Community posts are saved in `data/posts.json`. On free hosting the disk is wiped on redeploy, so add a
   persistent disk (mount it, then set `DATA_DIR` to its path) or move posts to a database when you grow.

A `Dockerfile` is included for Railway, Fly.io or any Docker host.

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
