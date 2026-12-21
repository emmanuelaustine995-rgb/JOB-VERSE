import { $, h, api, jobCard, renderChrome, KIND } from './common.js';
renderChrome('search');

const state = Object.fromEntries(new URLSearchParams(location.search));
let meta = null, reqId = 0, timer = null;
const fields = ['q', 'location', 'country', 'category'];

if (matchMedia('(min-width:861px)').matches) $('#filtersBox').open = true;
else if (!location.search) $('#filtersBox').open = false;

function syncUrl() {
  const p = new URLSearchParams();
  for (const k of [...fields, 'kind', 'page']) if (state[k]) p.set(k, state[k]);
  history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname);
}

function boardLinks() {
  const q = encodeURIComponent([state.q, state.location, meta?.countries?.[state.country]].filter(Boolean).join(' ').trim());
  const site = (d) => `https://www.google.com/search?q=${encodeURIComponent(`${state.q || ''} jobs ${state.location || meta?.countries?.[state.country] || ''} site:${d}`.replace(/\s+/g, ' ').trim())}`;
  const list = [
    ['Google Jobs', `https://www.google.com/search?q=${q}+jobs&ibp=htl;jobs`],\n    ['Indeed search', `https://www.indeed.com/jobs?q=${encodeURIComponent(queryText)}&l=${encodeURIComponent(country)}`],\n    ['LinkedIn search', `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(queryText)}&location=${encodeURIComponent(country)}`],
    ['LinkedIn', `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(state.q || '')}&location=${encodeURIComponent(state.location || meta?.countries?.[state.country] || '')}`],
    ['Casual & seasonal work', `https://www.google.com/search?q=${encodeURIComponent('casual daily seasonal farm harvest picker part-time jobs '+country)}`],\n    ['Agriculture & farm work', `https://www.google.com/search?q=${encodeURIComponent('farm worker harvest picker livestock greenhouse jobs '+country)}`],
    ['BrighterMonday', site('brightermonday.co.ke')], ['Fuzu', site('fuzu.com')],
    ['MyJobMag', site('myjobmag.co.ke')], ['Jobberman', site('jobberman.com')], ['Bayt', site('bayt.com')],
  ];
  $('#boards').replaceChildren(
    h('h3', {}, 'Also search these sites'),
    h('p', {}, 'Some listings only exist on a single site. These links open the same search there.'),
    h('div', { class: 'row' }, list.map(([n, u]) => h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, n))));
}

function drawKinds(counts = {}) {
  $('#kinds').replaceChildren(...Object.keys(KIND).map((k) =>
    h('button', {
      type: 'button', 'aria-pressed': state.kind === k ? 'true' : 'false',
      onclick: () => { state.kind = state.kind === k ? '' : k; state.page = ''; run(); },
    }, KIND[k].label, h('small', {}, counts[k] ?? ''))));
}

function drawPager(data) {
  const go = (p) => { state.page = String(p); run(true); };
  $('#pager').replaceChildren(
    data.pages > 1 && data.page > 1 ? h('button', { class: 'btn ghost small', onclick: () => go(data.page - 1) }, 'Previous') : h('span'),
    data.pages > 1 ? h('span', { class: 'status' }, `Page ${data.page} of ${data.pages}`) : h('span'),
    data.pages > 1 && data.page < data.pages ? h('button', { class: 'btn ghost small', onclick: () => go(data.page + 1) }, 'Next') : h('span'));
}

async function run(scroll) {
  const id = ++reqId;
  syncUrl();
  boardLinks();
  $('#results').replaceChildren(h('div', { class: 'skel' }), h('div', { class: 'skel' }), h('div', { class: 'skel' }));
  $('#pager').replaceChildren();
  const p = new URLSearchParams();
  for (const k of [...fields, 'kind', 'page']) if (state[k]) p.set(k, state[k]);
  try {
    const data = await api(`/api/search?${p}`);
    if (id !== reqId) return; // a newer search replaced this one
    drawKinds(data.facets.kind);
    const where = state.location || meta?.countries?.[state.country];
    $('#count').textContent = `${data.total} ${data.total === 1 ? 'job' : 'jobs'}${state.q ? ` for “${state.q}”` : ''}${where ? ` in ${where}` : ''}`;
    const failed = data.providers.filter((s) => !s.ok).length;
    const used = data.providers.filter((s) => s.ok && !s.skipped).length;
    $('#status').textContent = `${used} sources searched${failed ? `, ${failed} did not respond` : ''}`;
    $('#results').replaceChildren(...(data.jobs.length ? data.jobs.map((j) => jobCard(j, meta)) : [
      h('div', { class: 'empty' }, h('h3', {}, 'No matching jobs yet'),
        h('p', {}, 'Try a shorter title, remove the city, or search the sites listed below.'),
        h('p', { style: 'margin-top:14px' }, h('a', { class: 'btn small', href: '/post.html' }, 'Post a job instead')))]));
    drawPager(data);
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (e) {
    if (id !== reqId) return;
    $('#count').textContent = 'Search paused';
    $('#results').replaceChildren(h('div', { class: 'empty' }, h('h3', {}, 'We could not load jobs'), h('p', {}, e.message)));
  }
}

(async () => {
  try { meta = await api('/api/meta'); } catch { meta = { categories: {}, countries: {} }; }
  for (const [c, n] of Object.entries(meta.countries)) $('#country').append(h('option', { value: c }, n));
  for (const [c, n] of Object.entries(meta.categories)) $('#category').append(h('option', { value: c }, n));
  for (const k of fields) $(`#${k}`).value = state[k] || '';
  for (const k of fields) {
    $(`#${k}`).addEventListener('input', (e) => {
      state[k] = e.target.value.trim(); state.page = '';
      clearTimeout(timer);
      timer = setTimeout(run, e.target.tagName === 'SELECT' ? 0 : 450);
    });
  }
  $('#filters').addEventListener('submit', (e) => { e.preventDefault(); run(); });
  drawKinds();
  run();
})();
