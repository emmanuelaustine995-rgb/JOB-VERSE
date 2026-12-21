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

const CATEGORY_TERMS = {
  agri: 'farm worker harvest picker fruit picking livestock dairy greenhouse agronomy agricultural labour',
  finance: 'bank microfinance insurance accounting fintech',
  business: 'administration office operations business management',
  creative: 'arts media design photography writing film',
  health: 'nurse healthcare clinic pharmacy public health',
  education: 'teacher tutor training education',
  tech: 'IT software developer AI data cybersecurity',
  engineering: 'construction electrician plumber mason welder technician',
  ngo: 'NGO humanitarian community development field officer',
  sales: 'sales retail shop cashier marketing merchandising',
  logistics: 'driver delivery warehouse transport',
  hospitality: 'hotel restaurant catering waiter housekeeping tourism',
  legal: 'legal paralegal compliance governance',
  energy: 'renewable energy environment climate conservation',
  science: 'research laboratory field assistant science',
  public: 'government civil service public administration',
  manufacturing: 'factory production packaging quality control',
  security: 'security guard safety protection'
};

function boardLinks() {
  const country = state.location || meta?.countries?.[state.country] || '';
  const sectorTerms = state.q || CATEGORY_TERMS[state.category] || '';
  const kindTerms = state.kind === 'casual'
    ? 'casual part-time temporary seasonal daily paid day labour harvest farm picking cleaning construction delivery hospitality'
    : state.kind === 'online' ? 'remote online work from home freelance'
    : state.kind === 'internship' ? 'internship attachment trainee graduate' : '';
  const queryText = [sectorTerms, kindTerms, country].filter(Boolean).join(' ').trim() || 'jobs vacancies opportunities';
  const google = (terms) => 'https://www.google.com/search?q=' + encodeURIComponent(terms);
  const site = (domain) => google(queryText + ' jobs site:' + domain);
  const list = [
    ['Google Jobs', google(queryText + ' jobs')],
    ['Indeed', 'https://www.indeed.com/jobs?q=' + encodeURIComponent(queryText) + '&l=' + encodeURIComponent(country)],
    ['LinkedIn', 'https://www.linkedin.com/jobs/search/?keywords=' + encodeURIComponent(queryText) + '&location=' + encodeURIComponent(country)],
    ['Casual & seasonal work', google('casual daily seasonal part-time jobs ' + queryText)],
    ['Agriculture & farm work', google('farm worker harvest picker livestock greenhouse jobs ' + queryText)],
    ['BrighterMonday', site('brightermonday.co.ke')],
    ['Fuzu', site('fuzu.com')],
    ['MyJobMag', site('myjobmag.co.ke')],
    ['Jobberman', site('jobberman.com')],
    ['ReliefWeb', site('reliefweb.int')],
    ['UN Jobs', site('unjobs.org')],
    ['Impactpool', site('impactpool.org')],
    ['Find a job on Google', google(queryText + ' vacancies application')]
  ];
  $('#boards').replaceChildren(
    h('h3', {}, 'More opportunities beyond our live feeds'),
    h('p', {}, 'These country- and sector-targeted searches help discover vacancies on other job boards and official employer websites. Results open on the original provider site; availability and closing dates must be checked there.'),
    h('div', { class: 'row' }, list.map(([name, url]) =>
      h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name))));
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
        h('p', {}, 'Our connected feeds have no matching vacancy right now. Try the targeted discovery links below, broaden the location, or check official employer career pages.'),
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
