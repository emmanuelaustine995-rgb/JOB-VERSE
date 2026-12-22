import { $, h, api, renderChrome, t } from './common.js';
renderChrome('post');

const form = $('#form');
let moderation = true;
const HINTS = {
  whatsapp: ['WhatsApp number', '+254 712 345 678'], phone: ['Phone number', '+254 712 345 678'],
  email: ['Email address', 'you@example.com'], link: ['Application link', 'https://'],
};

api('/api/meta').then((m) => {
  moderation = m.moderation;
  for (const [k, v] of Object.entries(m.categories)) $('#category').append(h('option', { value: k }, v));
}).catch(() => {});

$('#contactMethod').addEventListener('change', (e) => {
  const [label, ph] = HINTS[e.target.value] || ['Contact details', ''];
  $('#contactLabel').textContent = label;
  $('#contact').placeholder = ph;
});
$('#description').addEventListener('input', (e) => { $('#count').textContent = `${e.target.value.length} of 2000 characters`; });

function showErrors(errors = {}) {
  form.querySelectorAll('.field').forEach((f) => f.classList.remove('bad'));
  form.querySelectorAll('.err[data-for]').forEach((s) => { s.textContent = ''; });
  let first = null;
  for (const [k, msg] of Object.entries(errors)) {
    const span = form.querySelector(`.err[data-for="${k}"]`);
    if (!span) continue;
    span.textContent = msg;
    span.closest('.field').classList.add('bad');
    first = first || span.closest('.field').querySelector('input,select,textarea');
  }
  if (first) first.focus();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('#submit');
  btn.disabled = true; $('#formErr').textContent = ''; showErrors();
  try {
    const body = Object.fromEntries(new FormData(form));
    const r = await api('/api/posts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    $('#card').replaceChildren(h('div', { class: 'ok' },
      h('h2', { 'data-nh-i18n': r.status === 'pending' ? 'thanksJob' : 'jobLive' }, t(r.status === 'pending' ? 'thanksJob' : 'jobLive')),
      h('p', { style: 'color:var(--mute);margin:0 auto 20px;max-width:46ch', 'data-nh-i18n': r.status === 'pending' ? 'pendingInfo' : 'liveInfo' },
        t(r.status === 'pending' ? 'pendingInfo' : 'liveInfo')),
      h('a', { class: 'btn', href: '/local-work.html', 'data-nh-i18n': 'browseLocal' }, t('browseLocal'))));
  } catch (err) {
    if (err.data?.errors) showErrors(err.data.errors);
    $('#formErr').textContent = err.message;
    btn.disabled = false;
  }
});
