import { $, h, api, renderChrome, KIND, timeAgo, safeHref } from './common.js';
renderChrome('search');

$('#back').addEventListener('click', (e) => {
  if (history.length > 1 && document.referrer.startsWith(location.origin)) { e.preventDefault(); history.back(); }
});

function contactAction(c) {
  const v = c.value;
  if (c.method === 'phone') return { label: `Call ${v}`, href: `tel:${v.replace(/[^\d+]/g, '')}` };
  if (c.method === 'whatsapp') return { label: `WhatsApp ${v}`, href: `https://wa.me/${v.replace(/\D/g, '')}` };
  if (c.method === 'email') return { label: `Email ${v}`, href: `mailto:${v}` };
  return { label: 'Open the application link', href: safeHref(v) };
}

(async () => {
  const id = new URLSearchParams(location.search).get('id') || '';
  const box = $('#detail');
  try {
    const [j, meta] = await Promise.all([api(`/api/jobs/${encodeURIComponent(id)}`), api('/api/meta').catch(() => ({ categories: {} }))]);
    const k = KIND[j.kind] || KIND.regular;
    document.title = `${j.title}${j.company ? ` at ${j.company}` : ''} | JobVerse`;
    const community = !!j.contact;
    const action = community ? contactAction(j.contact) : { label: `Apply on ${j.via || j.source}`, href: safeHref(j.url) };

    const facts = h('dl', { class: 'facts' },
      j.location ? [h('div', {}, h('dt', {}, 'Where'), h('dd', {}, j.location))] : null,
      j.salary ? [h('div', {}, h('dt', {}, 'Pay'), h('dd', {}, j.salary))] : null,
      h('div', {}, h('dt', {}, 'Posted'), h('dd', {}, timeAgo(j.posted) || 'Recently')),
      h('div', {}, h('dt', {}, 'Listed by'), h('dd', {}, j.via ? `${j.source}, from ${j.via}` : j.source)));

    box.replaceChildren(h('div', { class: 'detail' },
      h('article', {},
        h('div', { class: 'chips', style: 'display:flex;gap:6px;flex-wrap:wrap' },
          h('span', { class: `chip ${k.cls}` }, k.label),
          meta.categories?.[j.category] && j.category !== 'other' ? h('span', { class: 'chip' }, meta.categories[j.category]) : null),
        h('h1', {}, j.title),
        j.company ? h('p', { class: 'who' }, j.company) : null,
        h('h2', { style: 'font-size:1.3rem;margin:28px 0 10px' }, community ? 'About this job' : 'Summary'),
        h('div', { class: 'prose' }, j.fullDescription || j.summary || 'No description was provided.'),
        community ? null : h('p', { class: 'status', style: 'margin-top:14px' }, `This is a short summary from ${j.via || j.source}. Read the full posting on their site before you apply.`)),
      h('aside', {},
        h('div', { class: 'panel' }, facts,
          h('a', { class: 'btn', style: 'width:100%', href: action.href, target: community && j.contact.method !== 'link' ? null : '_blank', rel: 'noopener noreferrer nofollow' }, action.label),
          h('p', { class: 'status', style: 'margin-top:10px' }, community ? 'You are contacting the employer directly.' : 'You will leave JobVerse and go to the original posting.')),
        h('div', { class: 'panel warn' }, h('strong', {}, 'Stay safe. '), 'A real employer never asks you to pay to get a job. ', h('a', { href: '/safety.html' }, 'Read the safety tips')))));
  } catch (e) {
    box.replaceChildren(h('div', { class: 'empty', style: 'margin-top:26px' }, h('h3', {}, 'This job is not available'), h('p', {}, e.message),
      h('p', { style: 'margin-top:14px' }, h('a', { class: 'btn small', href: '/search.html' }, 'Search jobs'))));
  }
})();
