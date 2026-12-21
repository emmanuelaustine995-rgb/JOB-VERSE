import { $, h, api, renderChrome, timeAgo } from './common.js';
renderChrome('admin');

const tokenEl = $('#token');
tokenEl.value = sessionStorage.getItem('jv-admin') || '';
const headers = () => ({ 'x-admin-token': tokenEl.value });

async function load() {
  $('#msg').textContent = 'Loading…';
  try {
    const { posts } = await api('/api/admin/posts', { headers: headers() });
    sessionStorage.setItem('jv-admin', tokenEl.value);
    $('#msg').textContent = `${posts.length} posts, ${posts.filter((p) => p.status === 'pending').length} waiting for review.`;
    $('#list').replaceChildren(...posts.map((p) => h('div', { class: 'panel' },
      h('div', { class: 'row-between' }, h('strong', {}, p.title), h('span', { class: `chip ${p.status === 'pending' ? 'k-casual' : 'k-online'}` }, p.status)),
      h('p', { class: 'status', style: 'margin:6px 0' }, `${p.company}, ${p.location}, ${p.kind}, ${timeAgo(p.createdAt)}`),
      h('p', { style: 'white-space:pre-wrap;margin-bottom:8px' }, p.description),
      h('p', { class: 'status', style: 'margin-bottom:12px' }, `Apply by ${p.contactMethod}: ${p.contact}`),
      h('div', { style: 'display:flex;gap:8px' },
        p.status === 'pending' ? h('button', { class: 'btn small', onclick: async () => { await api(`/api/admin/posts/${p.id}/approve`, { method: 'POST', headers: headers() }); load(); } }, 'Approve') : null,
        h('button', { class: 'btn small danger', onclick: async () => { if (confirm('Delete this post for good?')) { await api(`/api/admin/posts/${p.id}`, { method: 'DELETE', headers: headers() }); load(); } } }, 'Delete')))));
  } catch (e) { $('#msg').textContent = e.message; $('#list').replaceChildren(); }
}
$('#login').addEventListener('submit', (e) => { e.preventDefault(); load(); });
if (tokenEl.value) load();
