// Needs a free key: https://jooble.org/api/about. Searches thousands of sites in 60+ countries.
import { getJson } from '../http.js';
import { categorize, detectKind, makeId, safeUrl, snippet, stripHtml, toIso } from '../normalize.js';

export default {
  key: 'jooble', name: 'Jooble', mode: 'query',
  enabled: () => !!process.env.JOOBLE_API_KEY,
  async fetchQuery({ q, location, cname }) {
    const j = await getJson(`https://jooble.org/api/${process.env.JOOBLE_API_KEY}`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: { keywords: q || '', location: location || cname || '', page: '1' },
    });
    return (j.jobs || []).map((x) => {
      const title = stripHtml(x.title || '');
      return {
        id: makeId('jooble', x.id || x.link),
        title, company: x.company || '', location: x.location || '',
        remote: false, kind: detectKind({ title, type: x.type || '' }),
        category: categorize(title), salary: x.salary || '', posted: toIso(x.updated),
        summary: snippet(x.snippet), url: safeUrl(x.link), source: 'Jooble',
        via: x.source || '', tags: [],
      };
    }).filter((x) => x.url && x.title);
  },
};
