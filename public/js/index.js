import { $, h, api, jobCard, renderChrome } from './common.js';
renderChrome('home');

const TILES = [
  ['regular', 't-regular', 'Office & regular jobs', 'Full-time and contract roles at companies and organisations.'],
  ['casual', 't-casual', 'Casual & small jobs', 'Part-time, one-off and local work: cleaning, delivery, shops, farms.'],
  ['online', 't-online', 'Online & remote', 'Work from anywhere: support, writing, design, software.'],
  ['internship', 't-intern', 'Internships & attachments', 'A first step for students and recent graduates.'],
];

function drawTiles(counts = {}) {
  const box = $('#tiles');
  box.replaceChildren(...TILES.map(([kind, cls, title, text]) =>
    h('a', { class: `tile ${cls}`, href: `/search.html?kind=${kind}` },
      h('h3', {}, title), h('p', {}, text),
      h('span', { class: 'count' }, counts[kind] ? `${counts[kind]} open now` : 'Browse jobs'))));
}
drawTiles();

(async () => {
  try {
    const [meta, data] = await Promise.all([api('/api/meta'), api('/api/search?pageSize=8')]);
    drawTiles(data.facets.kind);

    const latest = $('#latest');
    if (data.jobs.length) latest.replaceChildren(...data.jobs.map((j) => jobCard(j, meta)));
    else latest.replaceChildren(h('div', { class: 'empty' },
      h('h3', {}, 'No jobs are loading right now'),
      h('p', {}, 'Our job sources did not respond. Try again in a minute, or use the search above.')));

    const cats = Object.entries(data.facets.category).filter(([k]) => k !== 'other').sort((a, b) => b[1] - a[1]);
    const shown = cats.length ? cats : Object.keys(meta.categories).filter((k) => k !== 'other').map((k) => [k, 0]);
    $('#sectors').replaceChildren(...shown.map(([k, n]) =>
      h('a', { href: `/search.html?category=${k}` }, meta.categories[k], n ? h('span', {}, n) : null)));
  } catch {
    $('#latest').replaceChildren(h('div', { class: 'empty' }, h('h3', {}, 'Could not load jobs'), h('p', {}, 'Check your connection and refresh the page.')));
  }
})();

$('#heroForm').addEventListener('submit', (e) => {
  // Drop empty fields so the search URL stays clean.
  e.preventDefault();
  const p = new URLSearchParams();
  for (const [k, v] of new FormData(e.target)) if (String(v).trim()) p.set(k, String(v).trim());
  location.href = `/search.html${p.toString() ? `?${p}` : ''}`;
});
