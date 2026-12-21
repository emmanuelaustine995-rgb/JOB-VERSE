// Free, no key. Mostly Europe plus remote. https://www.arbeitnow.com/api/job-board-api
import { getJson } from '../http.js';
import { categorize, detectKind, makeId, safeUrl, snippet, toIso } from '../normalize.js';

export default {
  key: 'arbeitnow', name: 'Arbeitnow', mode: 'list', ttl: 60 * 60e3,
  enabled: () => true,
  async fetchAll() {
    const out = [];
    for (const page of [1, 2]) {
      const j = await getJson(`https://www.arbeitnow.com/api/job-board-api?page=${page}`);
      for (const x of j.data || []) {
        const url = safeUrl(x.url);
        if (!url || !x.title) continue;
        out.push({
          id: makeId('arbeitnow', x.slug || url),
          title: x.title, company: x.company_name || '', location: x.location || '',
          remote: !!x.remote,
          kind: detectKind({ title: x.title, type: (x.job_types || []).join(' '), remote: !!x.remote }),
          category: categorize(`${x.title} ${(x.tags || []).join(' ')}`),
          salary: '', posted: toIso(x.created_at), summary: snippet(x.description),
          url, source: 'Arbeitnow', via: '', tags: x.tags || [],
        });
      }
    }
    return out;
  },
};
