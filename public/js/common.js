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

// One in-site viewer for external job, course and scholarship destinations.
function installViewer(){
 if(document.getElementById('external-viewer')) return;
 const dialog=h('dialog',{id:'external-viewer',class:'external-viewer','aria-label':'External website viewer'},
  h('div',{class:'viewer-head'},h('strong',{id:'viewer-title'},'Opening website'),
   h('div',{class:'viewer-actions'},h('a',{id:'viewer-fallback',class:'btn small ghost',target:'_blank',rel:'noopener noreferrer'},'Open separately ↗'),h('button',{class:'btn small',type:'button','data-viewer-close':'1'},'Close ✕'))),
  h('div',{class:'viewer-message',id:'viewer-message'},'Loading the provider website…'),
  h('iframe',{id:'viewer-frame',title:'External provider website',referrerpolicy:'strict-origin-when-cross-origin',sandbox:'allow-forms allow-scripts allow-popups allow-popups-to-escape-sandbox'}));
 document.body.append(dialog);
 const close=()=>{dialog.close();$('#viewer-frame').src='about:blank'};
 dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('[data-viewer-close]'))close()});
 window.NextHorizonViewer={open(url,title='External website'){
  let u;try{u=new URL(url)}catch{return}if(!['https:','http:'].includes(u.protocol))return;
  $('#viewer-title').textContent=title;$('#viewer-fallback').href=u.href;$('#viewer-message').textContent='Some providers block embedded viewing. If the page stays blank, choose “Open separately”.';
  $('#viewer-frame').src=u.href;dialog.showModal();
 }};
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');
  if(!a||a.target==='_blank'||a.hasAttribute('download')||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  let u;try{u=new URL(a.href,location.href)}catch{return}
  if((u.protocol==='https:'||u.protocol==='http:')&&u.origin!==location.origin){e.preventDefault();window.NextHorizonViewer.open(u.href,a.textContent.trim()||'External website')}
 });
}

const NH_LANGUAGES=[['auto','🌐 Auto'],['en','English'],['sw','Kiswahili'],['fr','Français'],['ar','العربية'],['es','Español'],['pt','Português'],['de','Deutsch'],['zh','中文'],['hi','हिन्दी'],['bn','বাংলা'],['ur','اردو'],['am','አማርኛ'],['ha','Hausa'],['yo','Yorùbá'],['rw','Ikinyarwanda'],['so','Soomaali'],['ja','日本語'],['ko','한국어'],['it','Italiano'],['nl','Nederlands'],['ru','Русский'],['tr','Türkçe'],['id','Bahasa Indonesia'],['ms','Bahasa Melayu'],['vi','Tiếng Việt'],['th','ไทย'],['uk','Українська'],['pl','Polski'],['sv','Svenska'],['da','Dansk'],['fi','Suomi'],['no','Norsk'],['el','Ελληνικά'],['he','עברית'],['ro','Română'],['hu','Magyar'],['cs','Čeština'],['sk','Slovenčina'],['sr','Српски'],['hr','Hrvatski'],['bg','Български'],['ta','தமிழ்'],['te','తెలుగు'],['mr','मराठी'],['pa','ਪੰਜਾਬੀ'],['gu','ગુજરાતી'],['ne','नेपाली'],['si','සිංහල'],['my','မြန်မာ'],['km','ខ្មែរ'],['lo','ລາວ'],['fil','Filipino'],['zu','isiZulu'],['xh','isiXhosa']];
const NH_UI={
en:{jobs:'Explore opportunities',employers:'Employers',global:'Global directory',scholarships:'Scholarships',courses:'Free courses',safety:'Safety tips',post:'Post a job',find:'Find jobs',footer:'NextHorizon brings jobs, scholarships, free courses and global opportunity directories together.',language:'Language'},
sw:{jobs:'Chunguza fursa',employers:'Waajiri',global:'Saraka ya kimataifa',scholarships:'Masomo na ufadhili',courses:'Kozi za bure',safety:'Vidokezo vya usalama',post:'Chapisha kazi',find:'Tafuta kazi',footer:'NextHorizon huleta pamoja kazi, ufadhili wa masomo, kozi za bure na fursa za kimataifa.',language:'Lugha'},
fr:{jobs:'Explorer les opportunités',employers:'Employeurs',global:'Annuaire mondial',scholarships:'Bourses',courses:'Cours gratuits',safety:'Conseils de sécurité',post:'Publier une offre',find:'Trouver un emploi',footer:'NextHorizon rassemble emplois, bourses, cours gratuits et opportunités internationales.',language:'Langue'},
ar:{jobs:'استكشف الفرص',employers:'أصحاب العمل',global:'الدليل العالمي',scholarships:'المنح الدراسية',courses:'دورات مجانية',safety:'نصائح السلامة',post:'انشر وظيفة',find:'ابحث عن وظائف',footer:'يجمع NextHorizon الوظائف والمنح والدورات المجانية والفرص العالمية.',language:'اللغة'},
es:{jobs:'Explorar oportunidades',employers:'Empleadores',global:'Directorio global',scholarships:'Becas',courses:'Cursos gratuitos',safety:'Consejos de seguridad',post:'Publicar empleo',find:'Buscar empleos',footer:'NextHorizon reúne empleos, becas, cursos gratuitos y oportunidades internacionales.',language:'Idioma'},
pt:{jobs:'Explorar oportunidades',employers:'Empregadores',global:'Diretório global',scholarships:'Bolsas de estudo',courses:'Cursos gratuitos',safety:'Dicas de segurança',post:'Publicar vaga',find:'Encontrar empregos',footer:'NextHorizon reúne empregos, bolsas, cursos gratuitos e oportunidades globais.',language:'Idioma'},
de:{jobs:'Möglichkeiten entdecken',employers:'Arbeitgeber',global:'Globales Verzeichnis',scholarships:'Stipendien',courses:'Kostenlose Kurse',safety:'Sicherheitstipps',post:'Stelle veröffentlichen',find:'Jobs finden',footer:'NextHorizon vereint Jobs, Stipendien, kostenlose Kurse und weltweite Chancen.',language:'Sprache'},
zh:{jobs:'探索机会',employers:'雇主',global:'全球目录',scholarships:'奖学金',courses:'免费课程',safety:'安全提示',post:'发布职位',find:'寻找工作',footer:'NextHorizon 汇集工作、奖学金、免费课程和全球机会。',language:'语言'},
hi:{jobs:'अवसर खोजें',employers:'नियोक्ता',global:'वैश्विक निर्देशिका',scholarships:'छात्रवृत्तियाँ',courses:'मुफ़्त पाठ्यक्रम',safety:'सुरक्षा सुझाव',post:'नौकरी पोस्ट करें',find:'नौकरी खोजें',footer:'NextHorizon नौकरियों, छात्रवृत्तियों, मुफ़्त पाठ्यक्रमों और वैश्विक अवसरों को एक जगह लाता है।',language:'भाषा'},
bn:{jobs:'সুযোগ খুঁজুন',employers:'নিয়োগকর্তা',global:'বিশ্বব্যাপী ডিরেক্টরি',scholarships:'বৃত্তি',courses:'বিনামূল্যে কোর্স',safety:'নিরাপত্তা পরামর্শ',post:'চাকরি পোস্ট করুন',find:'চাকরি খুঁজুন',footer:'NextHorizon চাকরি, বৃত্তি, বিনামূল্যের কোর্স এবং বৈশ্বিক সুযোগ একত্র করে।',language:'ভাষা'},
ur:{jobs:'مواقع تلاش کریں',employers:'آجر',global:'عالمی ڈائریکٹری',scholarships:'وظائف',courses:'مفت کورسز',safety:'حفاظتی مشورے',post:'ملازمت شائع کریں',find:'ملازمت تلاش کریں',footer:'NextHorizon ملازمتوں، وظائف، مفت کورسز اور عالمی مواقع کو یکجا کرتا ہے۔',language:'زبان'},
am:{jobs:'እድሎችን ያስሱ',employers:'አሰሪዎች',global:'ዓለም አቀፍ ማውጫ',scholarships:'ስኮላርሺፖች',courses:'ነፃ ኮርሶች',safety:'የደህንነት ምክሮች',post:'ሥራ ያስታውቁ',find:'ሥራ ፈልግ',footer:'NextHorizon ሥራዎችን፣ ስኮላርሺፖችን፣ ነፃ ኮርሶችን እና ዓለም አቀፍ እድሎችን ያገናኛል።',language:'ቋንቋ'},
ha:{jobs:'Bincika damarmaki',employers:'Masu daukar aiki',global:'Jerin duniya',scholarships:'Tallafin karatu',courses:'Darussa kyauta',safety:'Shawarwarin tsaro',post:'Sanya aikin yi',find:'Nemo aiki',footer:'NextHorizon yana haɗa ayyuka, tallafin karatu, darussa kyauta da damarmaki na duniya.',language:'Harshe'},
yo:{jobs:'Ṣàwárí àǹfààní',employers:'Àwọn agbanisíṣẹ́',global:'Àkójọ àgbáyé',scholarships:'Ìrànlọ́wọ́ ẹ̀kọ́',courses:'Ẹ̀kọ́ ọ̀fẹ́',safety:'Àwọn ìmọ̀ràn ààbò',post:'Fi iṣẹ́ síta',find:'Wá iṣẹ́',footer:'NextHorizon so iṣẹ́, ìrànlọ́wọ́ ẹ̀kọ́, ẹ̀kọ́ ọ̀fẹ́ àti àǹfààní àgbáyé pọ̀.',language:'Èdè'},
rw:{jobs:'Shakisha amahirwe',employers:'Abakoresha',global:'Urutonde mpuzamahanga',scholarships:'Buruse',courses:"Amasomo y'ubuntu",safety:"Inama z'umutekano",post:'Tangaza akazi',find:'Shakisha akazi',footer:"NextHorizon ihuriza hamwe akazi, buruse, amasomo y'ubuntu n'amahirwe mpuzamahanga.",language:'Ururimi'},
so:{jobs:'Raadi fursado',employers:'Loo-shaqeeyayaasha',global:'Tusmo caalami ah',scholarships:'Deeqo waxbarasho',courses:'Koorsooyin bilaash ah',safety:'Talooyin ammaan',post:'Shaqo soo bandhig',find:'Shaqo raadi',footer:'NextHorizon wuxuu isku keenaa shaqooyin, deeqo waxbarasho, koorsooyin bilaash ah iyo fursado caalami ah.',language:'Luqad'}
};
function currentLanguage(){return localStorage.getItem('nh-language')||'auto'}
function applyLanguage(code){
 const lang=code==='auto'?'en':code,dict=NH_UI[lang]||NH_UI.en;
 document.documentElement.lang=lang;
 document.documentElement.dir=['ar','ur','fa','he'].includes(lang)?'rtl':'ltr';
 document.querySelectorAll('[data-nh-i18n]').forEach(el=>{const key=el.getAttribute('data-nh-i18n');if(dict[key])el.textContent=dict[key]});
 document.querySelectorAll('[data-nh-placeholder]').forEach(el=>{const key=el.getAttribute('data-nh-placeholder');if(dict[key])el.setAttribute('placeholder',dict[key])});
 document.querySelectorAll('.nh-language-select').forEach(sel=>{sel.value=code});
 window.dispatchEvent(new CustomEvent('nh-language-change',{detail:{language:code,activeLanguage:lang}}));
}
function makeLanguageSelect(){
 const select=h('select',{class:'nh-language-select','aria-label':'Website language',title:'Choose website language'});
 for(const [code,label] of NH_LANGUAGES)select.append(h('option',{value:code},label));
 select.value=currentLanguage();
 select.addEventListener('change',()=>{localStorage.setItem('nh-language',select.value);applyLanguage(select.value)});
 return select;
}
export function renderChrome(active) {
  installViewer();
  const link = (href, text, key, cls = '') =>
    h('a', { href, class: cls, 'aria-current': active === key ? 'page' : null, 'data-nh-i18n': ({search:'jobs',employers:'employers',global:'global',scholarships:'scholarships',courses:'courses',safety:'safety',post:'post'})[key] || null }, text);
  const header = $('#site-header');
  if (header) {
    header.className = 'site-header';
    const brand = h('a', { class: 'brand', href: '/' });
    brand.innerHTML = MARK; // static, trusted markup
    brand.append('NextHorizon');
    header.append(h('div', { class: 'wrap' }, brand,
      h('nav', { class: 'nav', 'aria-label': 'Main' },
        link('/search.html', 'Explore opportunities', 'search'),
        link('/employers.html', 'Employers', 'employers'),
        link('/global.html', 'Global directory', 'global'),
        link('/scholarships.html', 'Scholarships', 'scholarships'),
        link('/courses.html', 'Free courses', 'courses'),
        link('/safety.html', 'Safety tips', 'safety'),
        link('/post.html', 'Post a job', 'post', 'cta'),
        h('label',{class:'nh-language-control'},h('span',{'data-nh-i18n':'language'},'Language'),makeLanguageSelect()))));
  }
  applyLanguage(currentLanguage());
  const footer = $('#site-footer');
  if (footer) {
    footer.className = 'site-footer';
    footer.append(h('div', { class: 'wrap' },
      h('div', {},
        h('p', {'data-nh-i18n':'footer'}, h('strong', {}, 'NextHorizon'), ' brings job boards, public-sector portals, scholarships, free courses and global opportunity directories into one discovery space.'),
        h('p', { style: 'margin-top:8px' }, 'External websites remain the source of truth. Select a destination to preview it here where embedding is permitted, or open the original site separately. Verify every employer, recruiter and opportunity before applying. We always send you to the original posting. Never pay money to get a job.')),
      h('ul', {},
        h('li', {}, h('a', { href: '/search.html' }, 'Find jobs')),
        h('li', {}, h('a', { href: '/post.html' }, 'Post a job for free')),
        h('li', {}, h('a', { href: '/safety.html' }, 'Stay safe and avoid scams')))));
  }
}
