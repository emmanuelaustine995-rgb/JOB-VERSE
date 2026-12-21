// Needs free keys: https://developer.adzuna.com. Strong salary data. No Kenya coverage.
import { getJson } from '../http.js';
import { categorize, detectKind, makeId, safeUrl, snippet, toIso } from '../normalize.js';

const SUPPORTED = new Set(['gb', 'us', 'au', 'ca', 'de', 'fr', 'in', 'it', 'nl', 'nz', 'pl', 'sg', 'za', 'br', 'at', 'be', 'ch', 'es', 'mx']);

export default {
  key: 'adzuna', name: 'Adzuna', mode: 'query',
  enabled: () => !!(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY),
  async fetchQuery({ q, location, country }) {
    const cc = (country || process.env.ADZUNA_COUNTRY || 'gb').toLowerCase();
    if (!SUPPORTED.has(cc)) return [];
    const params = new URLSearchParams({
      app_id: process.env.ADZUNA_APP_ID, app_key: process.env.ADZUNA_APP_KEY,
      results_per_page: '20', 'content-type': 'application/json',
    });
    if (q) params.set('what', q);
    if (location) params.set('where', location);
    const j = await getJson(`https://api.adzuna.com/v1/api/jobs/${cc}/search/1?${params}`);
    return (j.results || []).map((x) => {
      const fmt = (n) => Math.round(n).toLocaleString('en-US');
      const salary = x.salary_min && x.salary_max ? `${fmt(x.salary_min)} to ${fmt(x.salary_max)}` : '';
      return {
        id: makeId('adzuna', x.id),
        title: x.title ? x.title.replace(/<[^>]+>/g, '') : '',
        company: x.company?.display_name || '', location: x.location?.display_name || '',
        remote: false, kind: detectKind({ title: x.title || '', type: x.contract_time || '' }),
        category: categorize(`${x.title} ${x.category?.label || ''}`), salary,
        posted: toIso(x.created), summary: snippet(x.description),
        url: safeUrl(x.redirect_url), source: 'Adzuna', via: '', tags: [],
      };
    }).filter((x) => x.url && x.title);
  },
};
