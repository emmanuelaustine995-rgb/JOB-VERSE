import { mkdir, writeFile } from 'node:fs/promises';
import { listEmployerVacancies } from '../src/employer-vacancies.js';

const result = await listEmployerVacancies();
const report = {
  checkedAt: result.updatedAt,
  summary: {
    feeds: result.feeds.length,
    reachable: result.feeds.filter(feed => feed.ok).length,
    failed: result.feeds.filter(feed => !feed.ok).length,
    vacancies: result.jobs.length
  },
  feeds: result.feeds
};
console.log(JSON.stringify(report, null, 2));
await mkdir('artifacts', { recursive: true });
await writeFile('artifacts/employer-feed-health.json', JSON.stringify(report, null, 2) + '\n');
if (!report.summary.reachable) {
  console.error('No configured employer vacancy feed responded successfully.');
  process.exitCode = 1;
}
