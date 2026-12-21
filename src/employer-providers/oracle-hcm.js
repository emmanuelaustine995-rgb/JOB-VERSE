import { getJson } from '../http.js';

const RESOURCE = '/hcmRestApi/resources/11.13.18.05/recruitingJobSitePostedJobs';

// Oracle documents this Job Site Posted Jobs resource for approved Oracle Cloud
// Marketplace partners only. Never probe Candidate Experience's internal APIs.
// Callers must supply a partner-issued OAuth bearer token and a tenant base URL.
export async function fetchOracleHcmBoard(feed, { token = '' } = {}) {
  if (!token) throw new Error('Oracle HCM requires an approved Marketplace partner access token');
  const base = new URL(feed.baseUrl);
  if (base.protocol !== 'https:' || !base.hostname.endsWith('.oraclecloud.com')) {
    throw new Error('Oracle HCM base URL must be an HTTPS Oracle Cloud tenant');
  }
  const rows = [];
  let offset = 0;
  let hasMore = true;
  while (hasMore && offset < 1000) {
    const query = new URLSearchParams({ limit: '100', offset: String(offset), totalResults: 'true' });
    const page = await getJson(base.origin + RESOURCE + '?' + query.toString(), {
      timeout: 15000,
      headers: { authorization: 'Bearer ' + token, accept: 'application/json' }
    });
    const items = Array.isArray(page.items) ? page.items : [];
    rows.push(...items);
    hasMore = page.hasMore === true && items.length > 0;
    offset += items.length;
  }
  return rows.map(item => ({
    id: item.RequisitionId || item.RequisitionNumber,
    title: item.Title || item.RequisitionTitle || item.JobTitle,
    location: item.PrimaryWorkLocationName || item.PrimaryLocationLevelTwoCode || '',
    department: item.JobFunction || '',
    description: item.ExternalDescription || '',
    publishedAt: item.PublishedJobLastUpdateDate || item.ExternalPublishedJobStartDate,
    jobUrl: item.ExternalPostedJobUrl || item.ExternalJobUrl || item.JobURL || feed.careerUrl,
    employmentType: item.FullTimeOrPartTime || item.WorkerType || item.JobType || '',
    workplaceType: item.WorkplaceTypeCode || ''
  }));
}
