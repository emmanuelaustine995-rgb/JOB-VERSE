// Free, no key. Remote jobs. Please keep the "RemoteOK" credit and link visible.
import { getJson } from '../http.js';
import { categorize, makeId, safeUrl, snippet, toIso } from '../normalize.js';

export default {
  key: 'remoteok', name: 'RemoteOK', mode: 'list', ttl: 60 * 60e3,
  enabled: () => true,
  async fetchAll() {
    const arr = await getJson('https://remoteok.com/api');
    return (Array.isArray(arr) ? arr : []).filter((x) => x && x.position).map((x) => ({
      id: makeId('remoteok', x.id || x.url),
      title: x.position, company: x.company || '', location: x.location || 'Worldwide',
      remote: true, kind: 'online',
      category: categorize(`${x.position} ${(x.tags || []).join(' ')}`),
      salary: x.salary_min && x.salary_max ? `$${x.salary_min.toLocaleString('en-US')} to $${x.salary_max.toLocaleString('en-US')}` : '',
      posted: toIso(x.date || x.epoch), summary: snippet(x.description),
      url: safeUrl(x.url || x.apply_url), source: 'RemoteOK', via: '', tags: x.tags || [],
    })).filter((x) => x.url);
  },
};
