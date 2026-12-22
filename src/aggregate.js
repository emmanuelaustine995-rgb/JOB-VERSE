import { cached } from './cache.js';
import { COUNTRIES } from './countries.js';
import { CATEGORIES } from './normalize.js';
import local from './providers/local.js';
import arbeitnow from './providers/arbeitnow.js';
import remotive from './providers/remotive.js';
import remoteok from './providers/remoteok.js';
import jooble from './providers/jooble.js';
import adzuna from './providers/adzuna.js';
import { findPublic, toJob } from './posts.js';

const providers = [local, arbeitnow, remotive, remoteok, jooble, adzuna];
export const providerInfo = () => providers.map((p) => ({ key: p.key, name: p.name, enabled: p.enabled() }));

const index = new Map();
const remember = (j) => { index.set(j.id, j); if (index.size > 8000) index.delete(index.keys().next().value); };

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function textMatch(job, terms) {
  if (!terms.length) return true;
  const hay = norm([job.title, job.company, job.location, (job.tags || []).join(' '), job.summary, CATEGORIES[job.category]].join(' '));
  return terms.every((t) => hay.includes(t));
}

function locationMatch(job, loc, kind) {
  if (!loc) return true;
  const l = norm(loc), jl = norm(job.location);
  if (jl.includes(l)) return true;
  // Keep remote roles in the Online & remote search; never mix them into
  // ordinary country or town searches unless the user explicitly selects online.
  return kind === 'online' && job.kind === 'online' && /(worldwide|anywhere|global|africa|remote|^$)/.test(jl);
}

function countryMatch(job, countryName, kind) {
  if (!countryName) return true;
  // Online work is intentionally worldwide and is not restricted to a country.
  if (kind === 'online' && job.kind === 'online') return true;
  const wanted = norm(countryName);
  const place = norm([job.location, job.country, job.countryName].filter(Boolean).join(' '));
  return place.split(' ').some((_, index, words) => words.slice(index, index + wanted.split(' ').length).join(' ') === wanted);
}

export const publicJob = ({ contact, fullDescription, ...rest }) => rest;

export async function search({ q = '', location = '', country = '', kind = '', category = '', source = '', page = 1, pageSize = 20 } = {}) {
  q = String(q).trim().slice(0, 80);
  location = String(location).trim().slice(0, 80);
  const cname = COUNTRIES[country] || '';
  if (!cname) country = '';
  const effLoc = location || cname;
  const terms = norm(q).split(' ').filter(Boolean);
  const active = providers.filter((p) => p.enabled() && (!source || p.key === source));
  const status = [];
  const all = [];

  await Promise.all(active.map(async (p) => {
    try {
      let jobs;
      if (p.mode === 'list') {
        jobs = p.live ? await p.fetchAll() : await cached(`list:${p.key}`, p.ttl, () => p.fetchAll());
        jobs = jobs.filter((j) => textMatch(j, terms) && locationMatch(j, effLoc, kind));
      } else {
        if (!q && !effLoc) { status.push({ key: p.key, name: p.name, ok: true, count: 0, skipped: true }); return; }
        jobs = await cached(`q:${p.key}:${JSON.stringify([q, location, country])}`, 15 * 60e3,
          () => p.fetchQuery({ q, location, country, cname }));
      }
      // Apply the same work-type boundary to every provider, including
      // search-based APIs. Some providers return remote roles for country queries.
      jobs = jobs.filter((job) => {
        if (!countryMatch(job, cname, kind)) return false;
        if (kind) return kind === 'regular' ? job.kind !== 'online' && job.kind !== 'casual' : job.kind === kind;
        return job.kind !== 'online';
      });
      status.push({ key: p.key, name: p.name, ok: true, count: jobs.length });
      all.push(...jobs);
    } catch (e) {
      status.push({ key: p.key, name: p.name, ok: false, error: String(e.message || e).slice(0, 80) });
    }
  }));

  const seen = new Set();
  const unique = [];
  for (const j of all) {
    const k = `${norm(j.title)}|${norm(j.company)}`;
    if (seen.has(k)) continue;
    seen.add(k);
    unique.push(j);
  }

  const facets = { kind: {}, category: {} };
  for (const j of unique) facets.kind[j.kind] = (facets.kind[j.kind] || 0) + 1;
  const byKind = kind ? unique.filter((j) => j.kind === kind) : unique;
  for (const j of byKind) facets.category[j.category] = (facets.category[j.category] || 0) + 1;
  const filtered = category ? byKind.filter((j) => j.category === category) : byKind;

  filtered.sort((a, b) => (Date.parse(b.posted) || 0) - (Date.parse(a.posted) || 0));
  filtered.forEach(remember);

  pageSize = Math.min(Math.max(Number(pageSize) || 20, 1), 50);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  page = Math.min(Math.max(Number(page) || 1, 1), pages);
  const jobs = filtered.slice((page - 1) * pageSize, page * pageSize).map(publicJob);
  return { total: filtered.length, page, pages, jobs, facets, providers: status };
}

export async function getJob(id) {
  if (id.startsWith('post-')) { const p = findPublic(id); return p ? toJob(p) : null; }
  if (!index.has(id)) await search({ pageSize: 1 }).catch(() => {}); // warm the index after a restart
  const j = index.get(id);
  return j ? publicJob(j) : null;
}
