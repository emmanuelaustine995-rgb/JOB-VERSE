import { getJson } from '../http.js';

// Breezy exposes a public JSON representation on each employer's own career site.
// This is an employer-scoped feed, not a global ATS directory.
export async function fetchBreezyBoard(feed) {
  const response = await getJson('https://' + encodeURIComponent(feed.board) + '.breezy.hr/json', { timeout: 15000 });
  const rows = Array.isArray(response) ? response : Array.isArray(response.jobs) ? response.jobs : [];
  return rows;
}
