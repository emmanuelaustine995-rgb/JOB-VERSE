// Disabled by default: Remotive's terms restrict third-party job aggregation. Obtain written permission first.
import { getJson } from '../http.js';
import { categorize, makeId, safeUrl, snippet, toIso } from '../normalize.js';

export default {
  key: 'remotive', name: 'Remotive', mode: 'list', ttl: 6 * 60 * 60e3,
  enabled: () => process.env.REMOTIVE_AGGREGATION_APPROVED === 'true',
  async fetchAll() {
    const j = await getJson('https://remotive.com/api/remote-jobs');
    return (j.jobs || []).map((x) => ({
      id: makeId('remotive', x.id),
      title: x.title, company: x.company_name || '',
      location: x.candidate_required_location || 'Worldwide',
      remote: true, kind: 'online',
      category: categorize(`${x.title} ${x.category || ''}`),
      salary: x.salary || '', posted: toIso(x.publication_date), summary: snippet(x.description),
      url: safeUrl(x.url), source: 'Remotive', via: '', tags: x.tags || [],
    })).filter((x) => x.url && x.title);
  },
};
