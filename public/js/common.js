export const $ = (sel, root = document) => root.querySelector(sel);

// Safe DOM builder: text is always inserted as text, never as HTML.
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

export async function api(path, opts) {
  const res = await fetch(path, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Something went wrong. Please try again.'), { status: res.status, data });
  return data;
}

export const KIND = {
  regular: { label: 'Office & regular', cls: 'k-regular' },
  casual: { label: 'Casual & small job', cls: 'k-casual' },
  online: { label: 'Online & remote', cls: 'k-online' },
  internship: { label: 'Internship', cls: 'k-intern' },
};

export function timeAgo(iso) {
  const t = Date.parse(iso);
  if (!t) return '';
  const d = Math.floor((Date.now() - t) / 864e5);
  if (d <= 0) return 'Today';
  if (d === 1) return 'Yesterday';
  if (d < 30) return `${d} days ago`;
  const m = Math.floor(d / 30);
  return m === 1 ? '1 month ago' : `${m} months ago`;
}

export function safeHref(u) {
  try {
    const x = new URL(u, location.origin);
    return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : '#';
  } catch { return '#'; }
}

export function jobCard(j, meta) {
  const k = KIND[j.kind] || KIND.regular;
  const cat = meta?.categories?.[j.category];
  return h('a', { class: 'job', href: `/job.html?id=${encodeURIComponent(j.id)}` },
    h('div', { class: 'chips' },
      h('span', { class: `chip ${k.cls}` }, k.label),
      cat && j.category !== 'other' ? h('span', { class: 'chip' }, cat) : null,
      h('span', { class: 'chip src' }, j.via ? `${j.source} · ${j.via}` : j.source)),
    h('h3', {}, j.title),
    h('div', { class: 'meta' }, [j.company, j.location].filter(Boolean).join(', ')),
    j.summary ? h('div', { class: 'sum' }, j.summary) : null,
    h('div', { class: 'foot' },
      h('span', { class: 'pay' }, j.salary || ''),
      h('span', {}, timeAgo(j.posted))));
}

const MARK = `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect x="1" y="1" width="28" height="28" rx="7" fill="#0A6B47" stroke="currentColor" stroke-width="2"/><circle cx="15" cy="16" r="6.5" fill="#F6C445"/><rect x="1" y="16" width="28" height="13" rx="6" fill="#0A6B47" stroke="currentColor" stroke-width="2"/><path d="M5 18h20" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;

export function renderChrome(active) {
  const link = (href, text, key, cls = '') =>
    h('a', { href, class: cls, 'aria-current': active === key ? 'page' : null }, text);
  const header = $('#site-header');
  if (header) {
    header.className = 'site-header';
    const brand = h('a', { class: 'brand', href: '/' });
    brand.innerHTML = MARK; // static, trusted markup
    brand.append('JobVerse');
    header.append(h('div', { class: 'wrap' }, brand,
      h('nav', { class: 'nav', 'aria-label': 'Main' },
        link('/search.html', 'Find jobs', 'search'),
        link('/safety.html', 'Safety tips', 'safety'),
        link('/post.html', 'Post a job', 'post', 'cta'))));
  }
  const footer = $('#site-footer');
  if (footer) {
    footer.className = 'site-footer';
    footer.append(h('div', { class: 'wrap' },
      h('div', {},
        h('p', {}, h('strong', {}, 'JobVerse'), ' brings jobs from several job sites, online work and small local jobs into one search.'),
        h('p', { style: 'margin-top:8px' }, 'Listings come from Arbeitnow, Remotive, RemoteOK, Jooble, Adzuna and employers who post here. We always send you to the original posting. Never pay money to get a job.')),
      h('ul', {},
        h('li', {}, h('a', { href: '/search.html' }, 'Find jobs')),
        h('li', {}, h('a', { href: '/post.html' }, 'Post a job for free')),
        h('li', {}, h('a', { href: '/safety.html' }, 'Stay safe and avoid scams')))));
  }
}
