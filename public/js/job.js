import { $, h, api, renderChrome, KIND, timeAgo, safeHref, t } from './common.js';
renderChrome('search');

$('#back').addEventListener('click', (e) => {
  if (history.length > 1 && document.referrer.startsWith(location.origin)) { e.preventDefault(); history.back(); }
});

function contactAction(c) {
  const v = c.value;
  if (c.method === 'phone') return { label: t('callEmployer','Call') + ' ' + v, href: 'tel:' + v.replace(/[^\d+]/g, '') };
  if (c.method === 'whatsapp') return { label: t('contactWhatsApp','WhatsApp') + ' ' + v, href: 'https://wa.me/' + v.replace(/\D/g, '') };
  if (c.method === 'email') return { label: t('emailEmployer','Email') + ' ' + v, href: 'mailto:' + v };
  return { label: t('detailOpenApplication'), href: safeHref(v) };
}

let currentJob = null;
let currentMeta = { categories: {} };

// Employer feeds often provide full descriptions as HTML. Convert them to
// readable plain text before inserting them into the page.
function cleanDescription(value = '') {
  const source = String(value ?? '');
  if (!source) return '';
  const doc = new DOMParser().parseFromString(source, 'text/html');
  doc.querySelectorAll('script,style,noscript,iframe,object,svg').forEach((node) => node.remove());
  const textContent = doc.body.textContent || '';
  return textContent
    .replace(/\\u00a0/g, ' ')
    .replace(/[ \\t]+/g, ' ')
    .replace(/ *\\n */g, '\\n')
    .replace(/\\n{3,}/g, '\\n\\n')
    .trim();
}

function renderDetail() {
  const j = currentJob;
  if (!j) return;
  const box = $('#detail');
  const k = KIND[j.kind] || KIND.regular;
  const kindKey = ({ regular:'kindRegular', casual:'kindCasual', online:'kindOnline', internship:'kindInternship' })[j.kind] || 'kindRegular';
  document.title = j.title + ' | NextHorizon';
  const rawLanguage=String(j.language||j.sourceLanguage||j.lang||'').trim().toLowerCase().split(/[-_]/)[0];
  const sourceLanguage=['en','sw','fr','de','es','pt','ar','hi','zh','bn','ur','am','ha','yo','rw','so'].includes(rawLanguage)?rawLanguage:null;
  const originalDescription=cleanDescription(j.fullDescription||j.summary);
  const categoryKeys={tech:'industryTech',engineering:'industryEngineering',health:'industryHealth',finance:'industryFinance',education:'industryEducation',ngo:'industryNgo',hospitality:'industryHospitality',creative:'industryCreative',sales:'industrySales',logistics:'industryLogistics',agri:'industryAgriculture',legal:'industryLegal',admin:'industryAdmin',other:'industryOther'};
  const community = !!j.contact;
  const action = community ? contactAction(j.contact) : { label: t('detailApply') + ' ' + (j.via || j.source), href: safeHref(j.url) };
  const facts = h('dl', { class: 'facts' },
    j.location ? [h('div', {}, h('dt', {}, t('detailWhere')), h('dd', {}, j.location))] : null,
    j.salary ? [h('div', {}, h('dt', {}, t('detailPay')), h('dd', {}, j.salary))] : null,
    h('div', {}, h('dt', {}, t('detailPosted')), h('dd', {}, timeAgo(j.posted) || t('recently'))),
    h('div', {}, h('dt', {}, t('detailListedBy')), h('dd', {}, j.via ? j.source + ', ' + t('fromSource') + ' ' + j.via : j.source)));
  box.replaceChildren(h('div', { class: 'detail' },
    h('article', {},
      h('div', { class: 'chips', style: 'display:flex;gap:6px;flex-wrap:wrap' },
        h('span', { class: 'chip ' + k.cls }, t(kindKey, k.label)),
        currentMeta.categories?.[j.category] && j.category !== 'other' ? h('span', { class: 'chip' }, t(categoryKeys[j.category]||'industryOther',currentMeta.categories[j.category])) : null),
      h('h1', { ...(sourceLanguage?{lang:sourceLanguage}:{}) }, j.title),
      j.company ? h('p', { class: 'who', ...(sourceLanguage?{lang:sourceLanguage}:{}) }, j.company) : null,
      h('h2', { style: 'font-size:1.3rem;margin:28px 0 10px' }, t(community ? 'detailAbout' : 'detailSummary')),
      h('div', { class: 'prose', ...(originalDescription&&sourceLanguage?{lang:sourceLanguage}:{}) }, originalDescription || t('detailNoDescription')),
      community ? null : h('p', { class: 'status', style: 'margin-top:14px' }, t('detailShortSummary') + ' ' + (j.via || j.source) + '. ' + t('detailReadFull'))),
    h('aside', {},
      h('div', { class: 'panel' }, facts,
        h('a', { class: 'btn', style: 'width:100%', href: action.href, target: community && j.contact.method !== 'link' ? null : '_blank', rel: 'noopener noreferrer nofollow' }, action.label),
        h('p', { class: 'status', style: 'margin-top:10px' }, t(community ? 'detailContactDirect' : 'detailLeaveSite'))),
      h('div', { class: 'panel warn' }, h('strong', {}, t('detailStaySafe') + ' '), t('detailNeverPay') + ' ',
        h('a', { href: '/safety.html' }, t('detailSafetyTips'))))));
}

let loadError = '';
async function loadJob() {
  const id = new URLSearchParams(location.search).get('id') || '';
  try {
    if (!currentJob) {
      const [j, meta] = await Promise.all([api('/api/jobs/' + encodeURIComponent(id)), api('/api/meta').catch(() => ({ categories: {} }))]);
      currentJob = j; currentMeta = meta;
    }
    renderDetail();
  } catch (e) {
    console.error('Job detail load failed', e);
    loadError = true;
    $('#detail').replaceChildren(h('div', { class: 'empty', style: 'margin-top:26px' },
      h('h3', {}, t('detailUnavailable')), h('p', {}, t('detailLoadError')),
      h('p', { style: 'margin-top:14px' }, h('a', { class: 'btn small', href: '/search.html' }, t('detailSearchJobs')))));
  }
}
window.addEventListener('nh-language-change', () => { if (currentJob) renderDetail(); else if (loadError) loadJob(); });
loadJob();
