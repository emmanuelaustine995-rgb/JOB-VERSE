import { getJson } from '../http.js';

// Breezy exposes a public JSON representation on each employer's own career site.
// This is an employer-scoped feed, not a global ATS directory.
export async function fetchBreezyBoard(feed) {
  const response = await getJson('https://' + encodeURIComponent(feed.board) + '.breezy.hr/json', { timeout: 15000 });
  const rows = Array.isArray(response) ? response : Array.isArray(response.jobs) ? response.jobs : [];
  return rows.map(job => ({
    id: job.id || job._id,
    title: job.name || job.title,
    location: job.location,
    department: job.department,
    description: job.description || '',
    publishedAt: job.published_date || job.publishedAt,
    jobUrl: job.url || job.apply_url,
    is_remote: job.location?.is_remote ?? job.is_remote,
    type: job.type?.name || job.type || job.employment_type || ''
  }));
}
