import { $, h, api, renderChrome, t } from './common.js';
renderChrome('post');
document.title = t('postFreeTitle') + ' | NextHorizon';

const form = $('#form');
let moderation = true;
let categories = {};
const CATEGORY_TRANSLATIONS={agri:'industryAgriculture',agriculture:'industryAgriculture',finance:'industryFinance',business:'industryBusiness',creative:'industryCreative',health:'industryHealth',education:'industryEducation',tech:'industryTech',technology:'industryTech',engineering:'industryEngineering',ngo:'industryNgo',sales:'industrySales',logistics:'industryLogistics',hospitality:'industryHospitality',legal:'industryLegal',energy:'industryEnergy',science:'industryScience',public:'industryPublic',government:'industryPublic',manufacturing:'industryManufacturing',security:'industrySecurity'};
function refreshCategories(){
 const select=$('#category'),previous=select.value,first=select.querySelector('option[value=""]')?.cloneNode(true)||h('option',{value:''},t('chooseOne'));
 select.replaceChildren(first);
 for(const [key,label] of Object.entries(categories))select.append(h('option',{value:key},t(CATEGORY_TRANSLATIONS[key]||'',label)));
 select.value=previous;
}
function refreshContactHint() {
  const method = $('#contactMethod').value;
  const hints = {
    whatsapp: [t('contactWhatsApp', 'WhatsApp'), '+254 712 345 678'],
    phone: [t('phoneNumber', 'Phone number'), '+254 712 345 678'],
    email: [t('emailEmployer', 'Email'), 'you@example.com'],
    link: [t('applicationLink', 'Application link'), 'https://'],
  };
  const [label, placeholder] = hints[method] || [t('contactDetails', 'Contact details'), ''];
  $('#contactLabel').textContent = label;
  $('#contact').placeholder = placeholder;
}
function refreshCharacterCount() {
  $('#count').textContent = t('characters', '{count} of 2000 characters').replace('{count}', $('#description').value.length);
}

api('/api/meta').then((m) => {
  moderation = m.moderation;
  categories = m.categories || {};
  refreshCategories();
}).catch(() => {});

$('#contactMethod').addEventListener('change', (e) => {
  refreshContactHint();
});
$('#description').addEventListener('input', refreshCharacterCount);
window.addEventListener('nh-language-change', () => { document.title = t('postFreeTitle') + ' | NextHorizon'; refreshCategories(); refreshContactHint(); refreshCharacterCount(); });
refreshContactHint();
refreshCharacterCount();

const POST_ERROR_KEYS={
 'Give the job a clear title (at least 4 characters).':'jobTitleTooShort',
 'Add a town, neighbourhood or work location.':'addWorkLocation',
 'Choose the type of work.':'chooseWorkType',
 'Choose a sector.':'chooseSector',
 'Describe the work in at least 30 characters.':'jobDescriptionTooShort',
 'Enter a valid email address.':'validEmailRequired',
 'Enter a phone number with 7 to 15 digits.':'validPhoneRequired',
 'Enter a full link starting with https://':'httpsLinkRequired',
 'Choose how people should apply.':'chooseApplyMethod'
};
function showErrors(errors = {}) {
  form.querySelectorAll('.field').forEach((f) => f.classList.remove('bad'));
  form.querySelectorAll('.err[data-for]').forEach((s) => { s.textContent = ''; });
  let first = null;
  for (const [k, msg] of Object.entries(errors)) {
    const span = form.querySelector(`.err[data-for="${k}"]`);
    if (!span) continue;
    span.textContent = t(POST_ERROR_KEYS[msg]||'postError',msg);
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
    $('#formErr').textContent = t('postError', err.message);
    btn.disabled = false;
  }
});
