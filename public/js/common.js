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
  const timestamp = Date.parse(iso);
  if (!timestamp) return '';
  const d = Math.floor((Date.now() - timestamp) / 864e5);
  if (d <= 0) return t('today');
  if (d === 1) return t('yesterday');
  if (d < 30) return `${d} ${t('daysAgo')}`;
  const m = Math.floor(d / 30);
  return m === 1 ? t('monthAgo') : `${m} ${t('monthsAgo')}`;
}

export function safeHref(u) {
  try {
    const x = new URL(u, location.origin);
    return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : '#';
  } catch { return '#'; }
}

export function jobCard(j, meta) {
  const k = KIND[j.kind] || KIND.regular;
  const kindLabel=t(({regular:'kindRegular',casual:'kindCasual',online:'kindOnline',internship:'kindInternship'})[j.kind]||'kindRegular',k.label);
  const cat = meta?.categories?.[j.category];
  const catKeys={tech:'industryTech',engineering:'industryEngineering',health:'industryHealth',finance:'industryFinance',education:'industryEducation',ngo:'industryNgo',hospitality:'industryHospitality',creative:'industryCreative',sales:'industrySales',logistics:'industryLogistics',agri:'industryAgriculture',legal:'industryLegal',admin:'industryAdmin',other:'industryOther'};
  const catLabel=cat?t(catKeys[j.category]||'industryOther',cat):'';
  const rawLanguage=String(j.language||j.sourceLanguage||j.lang||'').trim().toLowerCase().split(/[-_]/)[0];
  const sourceLanguage=NH_UI[rawLanguage]?rawLanguage:null;
  return h('a', { class: 'job', href: `/job.html?id=${encodeURIComponent(j.id)}` },
    h('div', { class: 'chips' },
      h('span', { class: `chip ${k.cls}` }, kindLabel),
      cat && j.category !== 'other' ? h('span', { class: 'chip' }, catLabel) : null,
      h('span', { class: 'chip src' }, j.via ? `${j.source} · ${j.via}` : j.source)),
    h('div', { class: 'job-source-content', ...(sourceLanguage?{lang:sourceLanguage}:{}) },
      h('h3', {}, j.title),
      h('div', { class: 'meta' }, [j.company, j.location].filter(Boolean).join(', ')),
      j.summary ? h('div', { class: 'sum' }, j.summary) : null),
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

const NH_LANGUAGES=[['auto','🌐 Auto'],['en','English'],['sw','Kiswahili'],['fr','Français'],['de','Deutsch'],['es','Español'],['pt','Português'],['ar','العربية'],['hi','हिन्दी'],['zh','中文'],['bn','বাংলা'],['ur','اردو'],['am','አማርኛ'],['ha','Hausa'],['yo','Yorùbá'],['rw','Ikinyarwanda'],['so','Soomaali']];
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

const NH_PAGE_WORDS={
 en:{searchTitle:'Find jobs',filterTitle:'Search and filters',jobTitle:'Job title or skill',city:'City',country:'Country',anyCountry:'Any country',sector:'Sector',allSectors:'All sectors',workType:'Kind of work',searchPlaceholder:'Search jobs, skills or employers',searchSites:'Search websites and opportunities',platformType:'Platform type',eligibility:'Eligibility status',category:'Category',searchPlatforms:'Search platforms',employerSearch:'Search employers',industry:'Industry',region:'Region / market',previous:'Previous',next:'Next',close:'Close',submit:'Submit for review'},
 sw:{searchTitle:'Tafuta kazi',filterTitle:'Tafuta na uchuje',jobTitle:'Jina la kazi au ujuzi',city:'Jiji',country:'Nchi',anyCountry:'Nchi yoyote',sector:'Sekta',allSectors:'Sekta zote',workType:'Aina ya kazi',searchPlaceholder:'Tafuta kazi, ujuzi au waajiri',searchSites:'Tafuta tovuti na fursa',platformType:'Aina ya jukwaa',eligibility:'Hali ya ustahiki',category:'Kategoria',searchPlatforms:'Tafuta majukwaa',employerSearch:'Tafuta waajiri',industry:'Sekta ya kazi',region:'Eneo / soko',previous:'Iliyotangulia',next:'Inayofuata',close:'Funga',submit:'Wasilisha ikaguliwe'},
 fr:{searchTitle:'Trouver un emploi',filterTitle:'Recherche et filtres',jobTitle:'Intitulé du poste ou compétence',city:'Ville',country:'Pays',anyCountry:'Tous les pays',sector:'Secteur',allSectors:'Tous les secteurs',workType:'Type de travail',searchPlaceholder:'Rechercher emplois, compétences ou employeurs',searchSites:'Rechercher sites et opportunités',platformType:'Type de plateforme',eligibility:'Statut d’éligibilité',category:'Catégorie',searchPlatforms:'Rechercher des plateformes',employerSearch:'Rechercher des employeurs',industry:'Secteur',region:'Région / marché',previous:'Précédent',next:'Suivant',close:'Fermer',submit:'Envoyer pour examen'},
 de:{searchTitle:'Jobs finden',filterTitle:'Suche und Filter',jobTitle:'Stellenbezeichnung oder Fähigkeit',city:'Stadt',country:'Land',anyCountry:'Alle Länder',sector:'Branche',allSectors:'Alle Branchen',workType:'Art der Arbeit',searchPlaceholder:'Jobs, Fähigkeiten oder Arbeitgeber suchen',searchSites:'Websites und Chancen suchen',platformType:'Plattformtyp',eligibility:'Teilnahmestatus',category:'Kategorie',searchPlatforms:'Plattformen suchen',employerSearch:'Arbeitgeber suchen',industry:'Branche',region:'Region / Markt',previous:'Zurück',next:'Weiter',close:'Schließen',submit:'Zur Prüfung senden'},
 es:{searchTitle:'Buscar empleo',filterTitle:'Búsqueda y filtros',jobTitle:'Puesto o habilidad',city:'Ciudad',country:'País',anyCountry:'Cualquier país',sector:'Sector',allSectors:'Todos los sectores',workType:'Tipo de trabajo',searchPlaceholder:'Buscar empleos, habilidades o empresas',searchSites:'Buscar sitios y oportunidades',platformType:'Tipo de plataforma',eligibility:'Estado de elegibilidad',category:'Categoría',searchPlatforms:'Buscar plataformas',employerSearch:'Buscar empleadores',industry:'Industria',region:'Región / mercado',previous:'Anterior',next:'Siguiente',close:'Cerrar',submit:'Enviar para revisión'},
 pt:{searchTitle:'Encontrar empregos',filterTitle:'Pesquisa e filtros',jobTitle:'Cargo ou competência',city:'Cidade',country:'País',anyCountry:'Qualquer país',sector:'Setor',allSectors:'Todos os setores',workType:'Tipo de trabalho',searchPlaceholder:'Pesquisar empregos, competências ou empregadores',searchSites:'Pesquisar sites e oportunidades',platformType:'Tipo de plataforma',eligibility:'Estado de elegibilidade',category:'Categoria',searchPlatforms:'Pesquisar plataformas',employerSearch:'Pesquisar empregadores',industry:'Setor',region:'Região / mercado',previous:'Anterior',next:'Seguinte',close:'Fechar',submit:'Enviar para análise'},
 ar:{searchTitle:'ابحث عن وظائف',filterTitle:'البحث والتصفية',jobTitle:'المسمى الوظيفي أو المهارة',city:'المدينة',country:'الدولة',anyCountry:'كل الدول',sector:'القطاع',allSectors:'جميع القطاعات',workType:'نوع العمل',searchPlaceholder:'ابحث عن وظائف أو مهارات أو أصحاب عمل',searchSites:'ابحث في المواقع والفرص',platformType:'نوع المنصة',eligibility:'حالة الأهلية',category:'الفئة',searchPlatforms:'ابحث عن المنصات',employerSearch:'ابحث عن أصحاب العمل',industry:'الصناعة',region:'المنطقة / السوق',previous:'السابق',next:'التالي',close:'إغلاق',submit:'إرسال للمراجعة'},
 hi:{searchTitle:'नौकरियाँ खोजें',filterTitle:'खोज और फ़िल्टर',jobTitle:'पद या कौशल',city:'शहर',country:'देश',anyCountry:'कोई भी देश',sector:'क्षेत्र',allSectors:'सभी क्षेत्र',workType:'काम का प्रकार',searchPlaceholder:'नौकरी, कौशल या नियोक्ता खोजें',searchSites:'वेबसाइट और अवसर खोजें',platformType:'प्लेटफ़ॉर्म प्रकार',eligibility:'पात्रता स्थिति',category:'श्रेणी',searchPlatforms:'प्लेटफ़ॉर्म खोजें',employerSearch:'नियोक्ता खोजें',industry:'उद्योग',region:'क्षेत्र / बाज़ार',previous:'पिछला',next:'अगला',close:'बंद करें',submit:'समीक्षा के लिए भेजें'},
 zh:{searchTitle:'查找工作',filterTitle:'搜索和筛选',jobTitle:'职位或技能',city:'城市',country:'国家',anyCountry:'所有国家',sector:'行业',allSectors:'所有行业',workType:'工作类型',searchPlaceholder:'搜索职位、技能或雇主',searchSites:'搜索网站和机会',platformType:'平台类型',eligibility:'资格状态',category:'类别',searchPlatforms:'搜索平台',employerSearch:'搜索雇主',industry:'行业',region:'地区 / 市场',previous:'上一页',next:'下一页',close:'关闭',submit:'提交审核'},
 bn:{searchTitle:'চাকরি খুঁজুন',filterTitle:'অনুসন্ধান ও ফিল্টার',jobTitle:'পদের নাম বা দক্ষতা',city:'শহর',country:'দেশ',anyCountry:'যেকোনো দেশ',sector:'খাত',allSectors:'সব খাত',workType:'কাজের ধরন',searchPlaceholder:'চাকরি, দক্ষতা বা নিয়োগকর্তা খুঁজুন',searchSites:'ওয়েবসাইট ও সুযোগ খুঁজুন',platformType:'প্ল্যাটফর্মের ধরন',eligibility:'যোগ্যতার অবস্থা',category:'বিভাগ',searchPlatforms:'প্ল্যাটফর্ম খুঁজুন',employerSearch:'নিয়োগকর্তা খুঁজুন',industry:'শিল্প',region:'অঞ্চল / বাজার',previous:'আগের',next:'পরবর্তী',close:'বন্ধ',submit:'পর্যালোচনার জন্য জমা দিন'},
 ur:{searchTitle:'ملازمتیں تلاش کریں',filterTitle:'تلاش اور فلٹرز',jobTitle:'عہدہ یا مہارت',city:'شہر',country:'ملک',anyCountry:'کوئی بھی ملک',sector:'شعبہ',allSectors:'تمام شعبے',workType:'کام کی قسم',searchPlaceholder:'ملازمت، مہارت یا آجر تلاش کریں',searchSites:'ویب سائٹس اور مواقع تلاش کریں',platformType:'پلیٹ فارم کی قسم',eligibility:'اہلیت کی حالت',category:'زمرہ',searchPlatforms:'پلیٹ فارم تلاش کریں',employerSearch:'آجر تلاش کریں',industry:'صنعت',region:'علاقہ / مارکیٹ',previous:'پچھلا',next:'اگلا',close:'بند کریں',submit:'جائزے کے لیے جمع کریں'},
 am:{searchTitle:'ሥራዎችን ፈልግ',filterTitle:'ፍለጋ እና ማጣሪያ',jobTitle:'የሥራ ርዕስ ወይም ችሎታ',city:'ከተማ',country:'አገር',anyCountry:'ማንኛውም አገር',sector:'ዘርፍ',allSectors:'ሁሉም ዘርፎች',workType:'የሥራ አይነት',searchPlaceholder:'ሥራ፣ ችሎታ ወይም አሰሪ ፈልግ',searchSites:'ድረ-ገጾችን እና እድሎችን ፈልግ',platformType:'የመድረክ አይነት',eligibility:'የብቁነት ሁኔታ',category:'ምድብ',searchPlatforms:'መድረኮችን ፈልግ',employerSearch:'አሰሪዎችን ፈልግ',industry:'ኢንዱስትሪ',region:'ክልል / ገበያ',previous:'ቀዳሚ',next:'ቀጣይ',close:'ዝጋ',submit:'ለግምገማ አስገባ'},
 ha:{searchTitle:'Nemo ayyuka',filterTitle:'Bincike da tacewa',jobTitle:'Sunan aiki ko ƙwarewa',city:'Birni',country:'Ƙasa',anyCountry:'Duk ƙasashe',sector:'Fanni',allSectors:'Dukkan fannoni',workType:'Nau’in aiki',searchPlaceholder:'Nemo ayyuka, ƙwarewa ko masu ɗaukar aiki',searchSites:'Nemo shafuka da damarmaki',platformType:'Nau’in dandali',eligibility:'Matsayin cancanta',category:'Rukuni',searchPlatforms:'Nemo dandamali',employerSearch:'Nemo masu ɗaukar aiki',industry:'Masana’antu',region:'Yanki / kasuwa',previous:'Na baya',next:'Na gaba',close:'Rufe',submit:'Aika don dubawa'},
 yo:{searchTitle:'Wá iṣẹ́',filterTitle:'Ìwádìí àti àlẹ̀mọ́',jobTitle:'Orúkọ iṣẹ́ tàbí ọgbọ́n',city:'Ìlú',country:'Orílẹ̀-èdè',anyCountry:'Gbogbo orílẹ̀-èdè',sector:'Ẹ̀ka',allSectors:'Gbogbo ẹ̀ka',workType:'Irú iṣẹ́',searchPlaceholder:'Wá iṣẹ́, ọgbọ́n tàbí agbanisíṣẹ́',searchSites:'Wá àwọn ojúlé àti àǹfààní',platformType:'Irú pẹpẹ',eligibility:'Ipò yíyẹ',category:'Ẹ̀ka',searchPlatforms:'Wá àwọn pẹpẹ',employerSearch:'Wá àwọn agbanisíṣẹ́',industry:'Iṣẹ́-ọnà',region:'Agbègbè / ọjà',previous:'Tẹ́lẹ̀',next:'Tókàn',close:'Pàdé',submit:'Fi ránṣẹ́ fún àyẹ̀wò'},
 rw:{searchTitle:'Shakisha akazi',filterTitle:'Shakisha kandi uyungurure',jobTitle:'Izina ry’akazi cyangwa ubumenyi',city:'Umujyi',country:'Igihugu',anyCountry:'Igihugu icyo ari cyo cyose',sector:'Urwego',allSectors:'Inzego zose',workType:'Ubwoko bw’akazi',searchPlaceholder:'Shakisha akazi, ubumenyi cyangwa umukoresha',searchSites:'Shakisha imbuga n’amahirwe',platformType:'Ubwoko bw’urubuga',eligibility:'Imiterere y’uburenganzira',category:'Icyiciro',searchPlatforms:'Shakisha imbuga',employerSearch:'Shakisha abakoresha',industry:'Inganda',region:'Akarere / isoko',previous:'Ibanjirije',next:'Ikurikira',close:'Funga',submit:'Ohereza gusuzumwa'},
 so:{searchTitle:'Raadi shaqooyin',filterTitle:'Raadi oo shaandhee',jobTitle:'Magaca shaqada ama xirfadda',city:'Magaalo',country:'Dal',anyCountry:'Dal kasta',sector:'Qayb',allSectors:'Dhammaan qaybaha',workType:'Nooca shaqada',searchPlaceholder:'Raadi shaqo, xirfad ama shaqo-bixiye',searchSites:'Raadi bogag iyo fursado',platformType:'Nooca madasha',eligibility:'Xaaladda u-qalmitaanka',category:'Qaybta',searchPlatforms:'Raadi madal',employerSearch:'Raadi shaqo-bixiyeyaal',industry:'Warshad',region:'Gobol / suuq',previous:'Hore',next:'Xiga',close:'Xir',submit:'U gudbi dib-u-eegis'}
};
for(const [code,words] of Object.entries(NH_PAGE_WORDS))Object.assign(NH_UI[code]||(NH_UI[code]={}),words);

const NH_EXTRA_WORDS={
 en:{localListings:'approved local listings',oneLocal:'approved local listing',noLocal:'No approved local listings match yet',broader:'Try a wider area or different occupation. Employers can also post a local opportunity for review.',postLocal:'Post a local job',searchingLocal:'Searching approved local jobs…',showingLocal:'Showing reviewed community listings. Listings expire automatically after 30 days.',localUnavailable:'Local work search is temporarily unavailable. Please try again.',loadLocalError:'Could not load local listings.',posted:'Posted',recently:'recently',communityReviewed:'Community listing · reviewed',contactWhatsApp:'Contact on WhatsApp ↗',emailEmployer:'Email employer ↗',callEmployer:'Call employer',apply:'Apply ↗',noResults:'No matching results',broaderSearch:'Try a broader search or remove the filter.',learningTag:'LEARNING',scholarshipTag:'SCHOLARSHIP',openCourse:'Open original course website ↗',openScholarship:'Open original scholarship website ↗',officialLearning:'official learning providers',fundingOpps:'funding opportunities',previous:'Previous',next:'Next',page:'Page',of:'of'},
 sw:{localListings:'matangazo ya kazi za karibu yaliyoidhinishwa',oneLocal:'tangazo la kazi za karibu lililoidhinishwa',noLocal:'Hakuna matangazo ya kazi za karibu yaliyoidhinishwa yanayolingana',broader:'Jaribu eneo pana au kazi tofauti. Waajiri wanaweza pia kutuma nafasi ya kazi ya karibu ikaguliwe.',postLocal:'Chapisha kazi ya karibu',searchingLocal:'Inatafuta kazi za karibu zilizoidhinishwa…',showingLocal:'Inaonyesha matangazo ya jamii yaliyokaguliwa. Matangazo huisha baada ya siku 30.',localUnavailable:'Utafutaji wa kazi za karibu haupatikani kwa sasa. Jaribu tena.',loadLocalError:'Imeshindwa kupakia matangazo ya karibu.',posted:'Imetangazwa',recently:'hivi karibuni',communityReviewed:'Tangazo la jamii · limekaguliwa',contactWhatsApp:'Wasiliana WhatsApp ↗',emailEmployer:'Mtumie mwajiri barua pepe ↗',callEmployer:'Piga simu mwajiri',apply:'Omba ↗',noResults:'Hakuna matokeo yanayolingana',broaderSearch:'Jaribu utafutaji mpana au ondoa kichujio.',learningTag:'KUJIFUNZA',scholarshipTag:'UFADHILI',openCourse:'Fungua tovuti ya kozi ↗',openScholarship:'Fungua tovuti ya ufadhili ↗',officialLearning:'watoa mafunzo rasmi',fundingOpps:'fursa za ufadhili',page:'Ukurasa',of:'kati ya'},
 fr:{localListings:'annonces locales approuvées',oneLocal:'annonce locale approuvée',noLocal:'Aucune annonce locale approuvée ne correspond',broader:'Essayez une zone plus large ou un autre métier. Les employeurs peuvent aussi proposer une annonce à examiner.',postLocal:'Publier une offre locale',searchingLocal:'Recherche des emplois locaux approuvés…',showingLocal:'Annonces communautaires vérifiées. Elles expirent après 30 jours.',localUnavailable:'La recherche locale est temporairement indisponible. Réessayez.',loadLocalError:'Impossible de charger les annonces locales.',posted:'Publié',recently:'récemment',communityReviewed:'Annonce communautaire · vérifiée',contactWhatsApp:'Contacter sur WhatsApp ↗',emailEmployer:'Envoyer un e-mail ↗',callEmployer:'Appeler l’employeur',apply:'Postuler ↗',noResults:'Aucun résultat correspondant',broaderSearch:'Élargissez la recherche ou retirez le filtre.',learningTag:'FORMATION',scholarshipTag:'BOURSE',openCourse:'Ouvrir le site du cours ↗',openScholarship:'Ouvrir le site de la bourse ↗',officialLearning:'organismes de formation officiels',fundingOpps:'opportunités de financement',page:'Page',of:'sur'},
 de:{localListings:'genehmigte lokale Stellenanzeigen',oneLocal:'genehmigte lokale Stellenanzeige',noLocal:'Keine genehmigten lokalen Anzeigen passen',broader:'Versuchen Sie ein größeres Gebiet oder einen anderen Beruf. Arbeitgeber können auch lokale Stellen zur Prüfung einreichen.',postLocal:'Lokale Stelle veröffentlichen',searchingLocal:'Suche genehmigte lokale Stellen…',showingLocal:'Geprüfte Community-Anzeigen. Sie laufen nach 30 Tagen ab.',localUnavailable:'Die lokale Suche ist vorübergehend nicht verfügbar. Bitte versuchen Sie es erneut.',loadLocalError:'Lokale Anzeigen konnten nicht geladen werden.',posted:'Veröffentlicht',recently:'kürzlich',communityReviewed:'Community-Anzeige · geprüft',contactWhatsApp:'Auf WhatsApp kontaktieren ↗',emailEmployer:'Arbeitgeber mailen ↗',callEmployer:'Arbeitgeber anrufen',apply:'Bewerben ↗',noResults:'Keine passenden Ergebnisse',broaderSearch:'Erweitern Sie die Suche oder entfernen Sie den Filter.',learningTag:'LERNEN',scholarshipTag:'STIPENDIUM',openCourse:'Original-Kurswebsite öffnen ↗',openScholarship:'Original-Stipendienwebsite öffnen ↗',officialLearning:'offizielle Lernanbieter',fundingOpps:'Fördermöglichkeiten',page:'Seite',of:'von'},
 es:{localListings:'anuncios locales aprobados',oneLocal:'anuncio local aprobado',noLocal:'No hay anuncios locales aprobados que coincidan',broader:'Prueba una zona más amplia u otra ocupación. Los empleadores también pueden publicar una oportunidad local para revisión.',postLocal:'Publicar empleo local',searchingLocal:'Buscando empleos locales aprobados…',showingLocal:'Anuncios comunitarios revisados. Caducan automáticamente después de 30 días.',localUnavailable:'La búsqueda local no está disponible temporalmente. Inténtalo de nuevo.',loadLocalError:'No se pudieron cargar los anuncios locales.',posted:'Publicado',recently:'recientemente',communityReviewed:'Anuncio comunitario · revisado',contactWhatsApp:'Contactar por WhatsApp ↗',emailEmployer:'Enviar correo al empleador ↗',callEmployer:'Llamar al empleador',apply:'Solicitar ↗',noResults:'No hay resultados coincidentes',broaderSearch:'Amplía la búsqueda o elimina el filtro.',learningTag:'APRENDIZAJE',scholarshipTag:'BECA',openCourse:'Abrir el sitio original del curso ↗',openScholarship:'Abrir el sitio original de la beca ↗',officialLearning:'proveedores oficiales de aprendizaje',fundingOpps:'oportunidades de financiación',page:'Página',of:'de'},
 pt:{localListings:'anúncios locais aprovados',oneLocal:'anúncio local aprovado',noLocal:'Nenhum anúncio local aprovado corresponde',broader:'Tente uma área maior ou outra ocupação. Os empregadores também podem publicar uma oportunidade local para análise.',postLocal:'Publicar emprego local',searchingLocal:'A procurar empregos locais aprovados…',showingLocal:'Anúncios comunitários revistos. Expiram após 30 dias.',localUnavailable:'A pesquisa local está temporariamente indisponível. Tente novamente.',loadLocalError:'Não foi possível carregar os anúncios locais.',posted:'Publicado',recently:'recentemente',communityReviewed:'Anúncio comunitário · revisto',contactWhatsApp:'Contactar no WhatsApp ↗',emailEmployer:'Enviar e-mail ao empregador ↗',callEmployer:'Ligar ao empregador',apply:'Candidatar-se ↗',noResults:'Não há resultados correspondentes',broaderSearch:'Alargue a pesquisa ou remova o filtro.',learningTag:'APRENDIZAGEM',scholarshipTag:'BOLSA',openCourse:'Abrir o site original do curso ↗',openScholarship:'Abrir o site original da bolsa ↗',officialLearning:'fornecedores oficiais de aprendizagem',fundingOpps:'oportunidades de financiamento',page:'Página',of:'de'},
 ar:{localListings:'إعلانات محلية معتمدة',oneLocal:'إعلان محلي معتمد',noLocal:'لا توجد إعلانات محلية معتمدة مطابقة',broader:'جرّب منطقة أوسع أو مهنة مختلفة. يمكن لأصحاب العمل أيضًا نشر فرصة محلية للمراجعة.',postLocal:'انشر وظيفة محلية',searchingLocal:'جارٍ البحث عن وظائف محلية معتمدة…',showingLocal:'إعلانات مجتمعية تمت مراجعتها. تنتهي صلاحيتها بعد 30 يومًا.',localUnavailable:'البحث المحلي غير متاح مؤقتًا. حاول مرة أخرى.',loadLocalError:'تعذر تحميل الإعلانات المحلية.',posted:'نُشر',recently:'مؤخرًا',communityReviewed:'إعلان مجتمعي · تمت مراجعته',contactWhatsApp:'تواصل عبر واتساب ↗',emailEmployer:'راسل صاحب العمل ↗',callEmployer:'اتصل بصاحب العمل',apply:'تقدّم ↗',noResults:'لا توجد نتائج مطابقة',broaderSearch:'وسّع البحث أو أزل عامل التصفية.',learningTag:'التعلّم',scholarshipTag:'منحة',openCourse:'افتح موقع الدورة الأصلي ↗',openScholarship:'افتح موقع المنحة الأصلي ↗',officialLearning:'جهات التعلّم الرسمية',fundingOpps:'فرص التمويل',page:'صفحة',of:'من'},
 hi:{localListings:'स्वीकृत स्थानीय नौकरी सूचनाएँ',oneLocal:'स्वीकृत स्थानीय नौकरी सूचना',noLocal:'कोई स्वीकृत स्थानीय सूचना मेल नहीं खाती',broader:'बड़ा क्षेत्र या अलग काम आज़माएँ। नियोक्ता समीक्षा के लिए स्थानीय अवसर भी पोस्ट कर सकते हैं।',postLocal:'स्थानीय नौकरी पोस्ट करें',searchingLocal:'स्वीकृत स्थानीय नौकरियाँ खोज रहे हैं…',showingLocal:'समीक्षित सामुदायिक सूचनाएँ। ये 30 दिनों बाद समाप्त हो जाती हैं।',localUnavailable:'स्थानीय खोज अभी उपलब्ध नहीं है। फिर कोशिश करें।',loadLocalError:'स्थानीय सूचनाएँ लोड नहीं हो सकीं।',posted:'पोस्ट किया',recently:'हाल ही में',communityReviewed:'सामुदायिक सूचना · समीक्षित',contactWhatsApp:'WhatsApp पर संपर्क करें ↗',emailEmployer:'नियोक्ता को ईमेल करें ↗',callEmployer:'नियोक्ता को कॉल करें',apply:'आवेदन करें ↗',noResults:'कोई मेल खाते परिणाम नहीं',broaderSearch:'खोज व्यापक करें या फ़िल्टर हटाएँ।',learningTag:'सीखना',scholarshipTag:'छात्रवृत्ति',openCourse:'मूल पाठ्यक्रम वेबसाइट खोलें ↗',openScholarship:'मूल छात्रवृत्ति वेबसाइट खोलें ↗',officialLearning:'आधिकारिक शिक्षण प्रदाता',fundingOpps:'वित्तीय सहायता के अवसर',page:'पृष्ठ',of:'में से'},
 zh:{localListings:'已审核的本地职位',oneLocal:'条已审核的本地职位',noLocal:'没有符合条件的已审核本地职位',broader:'请尝试扩大地区或更换职业。雇主也可以提交本地职位供审核。',postLocal:'发布本地职位',searchingLocal:'正在搜索已审核的本地职位…',showingLocal:'显示已审核的社区职位。职位将在 30 天后自动过期。',localUnavailable:'本地职位搜索暂时不可用，请重试。',loadLocalError:'无法加载本地职位。',posted:'发布于',recently:'最近',communityReviewed:'社区职位 · 已审核',contactWhatsApp:'通过 WhatsApp 联系 ↗',emailEmployer:'给雇主发邮件 ↗',callEmployer:'致电雇主',apply:'申请 ↗',noResults:'没有匹配结果',broaderSearch:'请扩大搜索范围或移除筛选条件。',learningTag:'学习',scholarshipTag:'奖学金',openCourse:'打开课程原网站 ↗',openScholarship:'打开奖学金原网站 ↗',officialLearning:'官方学习机构',fundingOpps:'资助机会',page:'页',of:'共'},
 bn:{localListings:'অনুমোদিত স্থানীয় চাকরির বিজ্ঞপ্তি',oneLocal:'অনুমোদিত স্থানীয় চাকরির বিজ্ঞপ্তি',noLocal:'মিলছে এমন অনুমোদিত স্থানীয় বিজ্ঞপ্তি নেই',broader:'বড় এলাকা বা অন্য পেশা চেষ্টা করুন। নিয়োগকর্তারাও পর্যালোচনার জন্য স্থানীয় কাজ দিতে পারেন।',postLocal:'স্থানীয় চাকরি পোস্ট করুন',searchingLocal:'অনুমোদিত স্থানীয় কাজ খোঁজা হচ্ছে…',showingLocal:'পর্যালোচিত কমিউনিটি বিজ্ঞপ্তি দেখানো হচ্ছে। ৩০ দিন পরে মেয়াদ শেষ হবে।',localUnavailable:'স্থানীয় অনুসন্ধান সাময়িকভাবে অনুপলব্ধ। আবার চেষ্টা করুন।',loadLocalError:'স্থানীয় বিজ্ঞপ্তি লোড করা যায়নি।',posted:'প্রকাশিত',recently:'সম্প্রতি',communityReviewed:'কমিউনিটি বিজ্ঞপ্তি · পর্যালোচিত',contactWhatsApp:'WhatsApp-এ যোগাযোগ ↗',emailEmployer:'নিয়োগকর্তাকে ইমেল ↗',callEmployer:'নিয়োগকর্তাকে কল',apply:'আবেদন করুন ↗',noResults:'মিল পাওয়া যায়নি',broaderSearch:'অনুসন্ধান বাড়ান বা ফিল্টার সরান।',learningTag:'শেখা',scholarshipTag:'বৃত্তি',openCourse:'মূল কোর্সের ওয়েবসাইট খুলুন ↗',openScholarship:'মূল বৃত্তির ওয়েবসাইট খুলুন ↗',officialLearning:'সরকারি/আনুষ্ঠানিক শিক্ষাপ্রদানকারী',fundingOpps:'অর্থায়নের সুযোগ',page:'পৃষ্ঠা',of:'এর'},
 ur:{localListings:'منظور شدہ مقامی ملازمتوں کے اشتہارات',oneLocal:'منظور شدہ مقامی اشتہار',noLocal:'کوئی منظور شدہ مقامی اشتہار مماثل نہیں',broader:'وسیع علاقہ یا دوسرا پیشہ آزمائیں۔ آجر جائزے کے لیے مقامی کام بھی پوسٹ کر سکتے ہیں۔',postLocal:'مقامی ملازمت شائع کریں',searchingLocal:'منظور شدہ مقامی ملازمتیں تلاش ہو رہی ہیں…',showingLocal:'جائزہ شدہ کمیونٹی اشتہارات دکھائے جا رہے ہیں۔ یہ 30 دن بعد ختم ہو جاتے ہیں۔',localUnavailable:'مقامی تلاش عارضی طور پر دستیاب نہیں۔ دوبارہ کوشش کریں۔',loadLocalError:'مقامی اشتہارات لوڈ نہیں ہو سکے۔',posted:'شائع شدہ',recently:'حال ہی میں',communityReviewed:'کمیونٹی اشتہار · جائزہ شدہ',contactWhatsApp:'WhatsApp پر رابطہ کریں ↗',emailEmployer:'آجر کو ای میل کریں ↗',callEmployer:'آجر کو فون کریں',apply:'درخواست دیں ↗',noResults:'کوئی مماثل نتیجہ نہیں',broaderSearch:'تلاش وسیع کریں یا فلٹر ہٹائیں۔',learningTag:'سیکھنا',scholarshipTag:'وظیفہ',openCourse:'اصل کورس ویب سائٹ کھولیں ↗',openScholarship:'اصل وظیفہ ویب سائٹ کھولیں ↗',officialLearning:'سرکاری تعلیمی فراہم کنندگان',fundingOpps:'مالی معاونت کے مواقع',page:'صفحہ',of:'میں سے'},
 am:{localListings:'የተፈቀዱ የአካባቢ የሥራ ማስታወቂያዎች',oneLocal:'የተፈቀደ የአካባቢ ማስታወቂያ',noLocal:'የሚዛመድ የተፈቀደ የአካባቢ ማስታወቂያ የለም',broader:'ሰፊ አካባቢ ወይም ሌላ ሙያ ይሞክሩ። አሰሪዎችም የአካባቢ ሥራ ለግምገማ ማቅረብ ይችላሉ።',postLocal:'የአካባቢ ሥራ ያስታውቁ',searchingLocal:'የተፈቀዱ የአካባቢ ሥራዎችን በመፈለግ ላይ…',showingLocal:'የተገመገሙ የማህበረሰብ ማስታወቂያዎች። ከ30 ቀናት በኋላ ያበቃሉ።',localUnavailable:'የአካባቢ ፍለጋ ለጊዜው አይገኝም። እንደገና ይሞክሩ።',loadLocalError:'የአካባቢ ማስታወቂያዎችን መጫን አልተቻለም።',posted:'ተለጥፏል',recently:'በቅርቡ',communityReviewed:'የማህበረሰብ ማስታወቂያ · ተገምግሟል',contactWhatsApp:'በWhatsApp ያግኙ ↗',emailEmployer:'ለአሰሪው ኢሜይል ይላኩ ↗',callEmployer:'አሰሪውን ይደውሉ',apply:'ያመልክቱ ↗',noResults:'ተዛማጅ ውጤት የለም',broaderSearch:'ፍለጋውን ያስፉ ወይም ማጣሪያውን ያስወግዱ።',learningTag:'መማር',scholarshipTag:'ስኮላርሺፕ',openCourse:'የኮርሱን ዋና ድረ-ገጽ ክፈት ↗',openScholarship:'የስኮላርሺፕ ዋና ድረ-ገጽ ክፈት ↗',officialLearning:'ይፋዊ የትምህርት አቅራቢዎች',fundingOpps:'የገንዘብ ድጋፍ እድሎች',page:'ገጽ',of:'ከ'},
 ha:{localListings:'ingantattun sanarwar ayyukan gida',oneLocal:'sanarwar aikin gida da aka amince da ita',noLocal:'Babu sanarwar aikin gida da ta dace',broader:'Gwada yanki mafi faɗi ko wani aiki. Masu ɗaukar aiki na iya aika aikin gida don dubawa.',postLocal:'Sanya aikin gida',searchingLocal:'Ana neman ingantattun ayyukan gida…',showingLocal:'Ana nuna sanarwar al’umma da aka duba. Za su ƙare bayan kwanaki 30.',localUnavailable:'Binciken ayyukan gida bai samuwa yanzu. A sake gwadawa.',loadLocalError:'An kasa loda sanarwar ayyukan gida.',posted:'An wallafa',recently:'kwanan nan',communityReviewed:'Sanarwar al’umma · an duba',contactWhatsApp:'Tuntuɓa ta WhatsApp ↗',emailEmployer:'Aika wa mai aiki imel ↗',callEmployer:'Kira mai aiki',apply:'Nema ↗',noResults:'Babu sakamakon da ya dace',broaderSearch:'Faɗaɗa bincike ko cire matatar.',learningTag:'KOYON ILIMI',scholarshipTag:'TALLAFIN KARATU',openCourse:'Buɗe shafin kwas na asali ↗',openScholarship:'Buɗe shafin tallafin karatu na asali ↗',officialLearning:'masu koyarwa na hukuma',fundingOpps:'damar samun tallafi',page:'Shafi',of:'na'},
 yo:{localListings:'àwọn ìkéde iṣẹ́ agbègbè tí a fọwọ́ sí',oneLocal:'ìkéde iṣẹ́ agbègbè tí a fọwọ́ sí',noLocal:'Kò sí ìkéde iṣẹ́ agbègbè tí a fọwọ́ sí tó bá mu',broader:'Gbìyànjú agbègbè tó tóbi tàbí iṣẹ́ mìíràn. Àwọn agbanisíṣẹ́ tún lè fi iṣẹ́ agbègbè ránṣẹ́ fún àyẹ̀wò.',postLocal:'Fi iṣẹ́ agbègbè síta',searchingLocal:'A ń wá àwọn iṣẹ́ agbègbè tí a fọwọ́ sí…',showingLocal:'Àwọn ìkéde àwùjọ tí a ṣe àyẹ̀wò. Wọn yóò parí lẹ́yìn ọjọ́ 30.',localUnavailable:'Ìwádìí iṣẹ́ agbègbè kò sí fún ìgbà díẹ̀. Gbìyànjú lẹ́ẹ̀kansi.',loadLocalError:'A kò lè kó àwọn ìkéde agbègbè wọlé.',posted:'A tẹ̀ jáde',recently:'láìpẹ́',communityReviewed:'Ìkéde àwùjọ · a ṣe àyẹ̀wò',contactWhatsApp:'Kàn sí wọn lórí WhatsApp ↗',emailEmployer:'Fi í-meèlì ránṣẹ́ sí agbanisíṣẹ́ ↗',callEmployer:'Pe agbanisíṣẹ́',apply:'Bẹ̀rẹ̀ ìbéèrè ↗',noResults:'Kò sí èsì tó bá mu',broaderSearch:'Mú ìwádìí gbòòrò sí i tàbí yọ àlẹ̀mọ́ kúrò.',learningTag:'Ẹ̀KỌ́',scholarshipTag:'ÌRÀNLỌ́WỌ́ Ẹ̀KỌ́',openCourse:'Ṣí ojúlé ẹ̀kọ́ àtilẹ̀ba ↗',openScholarship:'Ṣí ojúlé ìrànlọ́wọ́ àtilẹ̀ba ↗',officialLearning:'àwọn olùpèsè ẹ̀kọ́ òṣìṣẹ́',fundingOpps:'àǹfààní ìnáwó',page:'Ojú ìwé',of:'nínú'},
 rw:{localListings:'amatangazo y’akazi yo mu gace yemejwe',oneLocal:'itangazo ry’akazi ryo mu gace ryemejwe',noLocal:'Nta tangazo ry’akazi ryemejwe rihuye n’ibyo ushaka',broader:'Gerageza ahantu hanini cyangwa undi mwuga. Abakoresha bashobora no gutanga akazi ko mu gace kugira ngo gasuzumwe.',postLocal:'Tangaza akazi ko mu gace',searchingLocal:'Turimo gushakisha akazi ko mu gace kemejwe…',showingLocal:'Amatangazo y’abaturage yasuzumwe. Arangira nyuma y’iminsi 30.',localUnavailable:'Gushakisha akazi ko mu gace ntibiboneka ubu. Ongera ugerageze.',loadLocalError:'Ntibyashobotse gushyiraho amatangazo y’akazi.',posted:'Byashyizweho',recently:'vuba aha',communityReviewed:'Itangazo ry’abaturage · ryasuzumwe',contactWhatsApp:'Vugana kuri WhatsApp ↗',emailEmployer:'Ohereza umukoresha imeri ↗',callEmployer:'Hamagara umukoresha',apply:'Saba akazi ↗',noResults:'Nta bisubizo bihuye',broaderSearch:'Shakisha ahantu hanini cyangwa ukureho akayunguruzo.',learningTag:'KWIGA',scholarshipTag:'BURUSE',openCourse:'Fungura urubuga rw’amasomo ↗',openScholarship:'Fungura urubuga rwa buruse ↗',officialLearning:'abatanga amasomo bemewe',fundingOpps:'amahirwe y’inkunga',page:'Urupapuro',of:'kuri'},
 so:{localListings:'xayeysiisyada shaqooyinka deegaanka ee la ansixiyey',oneLocal:'xayeysiis shaqo deegaan oo la ansixiyey',noLocal:'Ma jiro xayeysiis shaqo deegaan oo la ansixiyey oo ku habboon',broader:'Isku day deegaan ballaaran ama xirfad kale. Loo-shaqeeyayaashu sidoo kale waxay soo gudbin karaan shaqo deegaan si loo eego.',postLocal:'Soo bandhig shaqo deegaan',searchingLocal:'Raadinta shaqooyinka deegaanka ee la ansixiyey…',showingLocal:'Xayeysiisyada bulshada ee la hubiyey. Waxay dhacayaan 30 maalmood kadib.',localUnavailable:'Raadinta shaqada deegaanka si ku-meel-gaar ah uma shaqaynayso. Mar kale isku day.',loadLocalError:'Lama soo dejin karin xayeysiisyada deegaanka.',posted:'La dhajiyey',recently:'dhowaan',communityReviewed:'Xayeysiis bulsho · la hubiyey',contactWhatsApp:'Kala xiriir WhatsApp ↗',emailEmployer:'U dir loo-shaqeeyaha iimayl ↗',callEmployer:'Wac loo-shaqeeyaha',apply:'Codso ↗',noResults:'Natiijo ku habboon ma jirto',broaderSearch:'Ballaari raadinta ama ka saar shaandhada.',learningTag:'BARASHO',scholarshipTag:'DEEQ',openCourse:'Fur bogga koorsada asalka ah ↗',openScholarship:'Fur bogga deeqda asalka ah ↗',officialLearning:'bixiyeyaasha waxbarashada rasmiga ah',fundingOpps:'fursadaha maalgelinta',page:'Bogga',of:'ka'}
};
for(const [code,words] of Object.entries(NH_EXTRA_WORDS))Object.assign(NH_UI[code],words);

const NH_LOCAL_PAGE_WORDS={
 en:{localIntro:'Search for cleaners, gardeners, house helps, cyber attendants, shop assistants, drivers, casual workers and many more. Local listings are reviewed before they appear.',searchLocal:'Search local work →',clearFilters:'Clear filters',localSafety:'Safety: confirm the employer, exact duties, location, pay and working hours before accepting. Never pay a person to secure a job. Do not share identity documents or sensitive details with an unverified poster.',localSearchPlaceholder:'Cleaner, gardener, cyber attendant…',neighbourhood:'Estate / neighbourhood'},
 sw:{localIntro:'Tafuta wasafishaji, watunza bustani, wasaidizi wa nyumbani, wahudumu wa cyber, wasaidizi wa maduka, madereva, vibarua na kazi nyingine. Matangazo hukaguliwa kabla ya kuonekana.',searchLocal:'Tafuta kazi za karibu →',clearFilters:'Ondoa vichujio',localSafety:'Usalama: thibitisha mwajiri, majukumu, eneo, malipo na saa za kazi kabla ya kukubali. Usilipe mtu ili upate kazi. Usishiriki vitambulisho au taarifa nyeti na mtu ambaye hajathibitishwa.',localSearchPlaceholder:'Msafishaji, mtunza bustani, mhudumu wa cyber…',neighbourhood:'Mtaa / kitongoji'},
 fr:{localIntro:'Recherchez des agents d’entretien, jardiniers, aides à domicile, assistants informatiques, vendeurs, chauffeurs et autres emplois. Les annonces sont vérifiées avant publication.',searchLocal:'Rechercher un emploi local →',clearFilters:'Effacer les filtres',localSafety:'Sécurité : vérifiez l’employeur, les tâches, le lieu, le salaire et les horaires avant d’accepter. Ne payez jamais pour obtenir un emploi. Ne partagez pas de documents d’identité ni de données sensibles avec un annonceur non vérifié.',localSearchPlaceholder:'Agent d’entretien, jardinier, assistant informatique…',neighbourhood:'Quartier / voisinage'},
 de:{localIntro:'Suchen Sie Reinigungs- und Gartenarbeiten, Haushaltshilfen, Cyber-Assistenten, Verkaufskräfte, Fahrer und weitere Tätigkeiten. Anzeigen werden vor der Veröffentlichung geprüft.',searchLocal:'Lokale Arbeit suchen →',clearFilters:'Filter löschen',localSafety:'Sicherheit: Prüfen Sie Arbeitgeber, Aufgaben, Ort, Bezahlung und Arbeitszeiten vor der Annahme. Zahlen Sie niemals für eine Stelle. Teilen Sie Ausweisdokumente oder sensible Daten nicht mit ungeprüften Anbietern.',localSearchPlaceholder:'Reinigungskraft, Gärtner, Cyber-Assistent…',neighbourhood:'Wohnviertel / Nachbarschaft'},
 es:{localIntro:'Busca personal de limpieza, jardineros, asistentes del hogar, auxiliares informáticos, dependientes, conductores y muchos otros trabajos. Los anuncios se revisan antes de publicarse.',searchLocal:'Buscar trabajo local →',clearFilters:'Borrar filtros',localSafety:'Seguridad: verifica al empleador, las tareas, el lugar, el pago y el horario antes de aceptar. Nunca pagues para conseguir un empleo. No compartas documentos de identidad ni datos sensibles con anunciantes no verificados.',localSearchPlaceholder:'Limpiador, jardinero, auxiliar informático…',neighbourhood:'Barrio / vecindario'},
 pt:{localIntro:'Procure profissionais de limpeza, jardineiros, ajudantes domésticos, assistentes de informática, vendedores, motoristas e muitos outros trabalhos. Os anúncios são revistos antes de aparecerem.',searchLocal:'Pesquisar trabalho local →',clearFilters:'Limpar filtros',localSafety:'Segurança: confirme o empregador, as tarefas, o local, o pagamento e o horário antes de aceitar. Nunca pague para conseguir um emprego. Não partilhe documentos de identificação nem dados sensíveis com anunciantes não verificados.',localSearchPlaceholder:'Limpeza, jardineiro, assistente de informática…',neighbourhood:'Bairro / vizinhança'},
 ar:{localIntro:'ابحث عن عمال النظافة والبستانيين ومساعدي المنازل ومساعدي الحاسوب وبائعي المتاجر والسائقين وغيرهم. تتم مراجعة الإعلانات قبل ظهورها.',searchLocal:'ابحث عن عمل محلي ←',clearFilters:'مسح عوامل التصفية',localSafety:'السلامة: تحقق من صاحب العمل والمهام والموقع والأجر وساعات العمل قبل القبول. لا تدفع أبدًا للحصول على وظيفة. لا تشارك وثائق الهوية أو البيانات الحساسة مع معلن غير موثوق.',localSearchPlaceholder:'عامل نظافة، بستاني، مساعد حاسوب…',neighbourhood:'الحي / المنطقة السكنية'},
 hi:{localIntro:'सफाईकर्मी, माली, घरेलू सहायक, साइबर सहायक, दुकान कर्मचारी, ड्राइवर और कई अन्य काम खोजें। प्रकाशित होने से पहले स्थानीय सूचनाओं की समीक्षा की जाती है।',searchLocal:'स्थानीय काम खोजें →',clearFilters:'फ़िल्टर साफ़ करें',localSafety:'सुरक्षा: स्वीकार करने से पहले नियोक्ता, काम, स्थान, वेतन और काम के घंटे सत्यापित करें। नौकरी पाने के लिए कभी पैसे न दें। अप्रमाणित व्यक्ति के साथ पहचान दस्तावेज़ या संवेदनशील जानकारी साझा न करें।',localSearchPlaceholder:'सफाईकर्मी, माली, साइबर सहायक…',neighbourhood:'इलाका / पड़ोस'},
 zh:{localIntro:'搜索清洁工、园丁、家政帮手、电脑服务助理、店员、司机及其他工作。所有本地职位在展示前都会经过审核。',searchLocal:'搜索本地工作 →',clearFilters:'清除筛选',localSafety:'安全提示：接受工作前，请确认雇主、职责、地点、薪酬和工作时间。不要为获得工作而付费。不要向未经核实的发布者提供身份证件或敏感信息。',localSearchPlaceholder:'清洁工、园丁、电脑服务助理…',neighbourhood:'社区 / 街区'},
 bn:{localIntro:'পরিচ্ছন্নতাকর্মী, মালী, গৃহসহায়ক, সাইবার সহকারী, দোকানকর্মী, চালক এবং আরও অনেক কাজ খুঁজুন। প্রকাশের আগে স্থানীয় বিজ্ঞপ্তি পর্যালোচনা করা হয়।',searchLocal:'স্থানীয় কাজ খুঁজুন →',clearFilters:'ফিল্টার মুছুন',localSafety:'নিরাপত্তা: কাজ গ্রহণের আগে নিয়োগকর্তা, দায়িত্ব, স্থান, বেতন ও সময় যাচাই করুন। চাকরি পেতে কখনো টাকা দেবেন না। যাচাই না করা বিজ্ঞাপনদাতাকে পরিচয়পত্র বা সংবেদনশীল তথ্য দেবেন না।',localSearchPlaceholder:'পরিচ্ছন্নতাকর্মী, মালী, সাইবার সহকারী…',neighbourhood:'এলাকা / পাড়া'},
 ur:{localIntro:'صفائی کارکن، مالی، گھریلو معاون، سائبر معاون، دکان کے ملازم، ڈرائیور اور دیگر کام تلاش کریں۔ مقامی اشتہارات دکھانے سے پہلے ان کا جائزہ لیا جاتا ہے۔',searchLocal:'مقامی کام تلاش کریں ←',clearFilters:'فلٹر صاف کریں',localSafety:'حفاظت: قبول کرنے سے پہلے آجر، فرائض، مقام، اجرت اور اوقات کی تصدیق کریں۔ ملازمت حاصل کرنے کے لیے کبھی رقم ادا نہ کریں۔ غیر تصدیق شدہ اشتہار دینے والے کے ساتھ شناختی دستاویزات یا حساس معلومات شیئر نہ کریں۔',localSearchPlaceholder:'صفائی کارکن، مالی، سائبر معاون…',neighbourhood:'محلہ / رہائشی علاقہ'},
 am:{localIntro:'የጽዳት ሰራተኞችን፣ አትክልተኞችን፣ የቤት ረዳቶችን፣ የሳይበር ረዳቶችን፣ የሱቅ ሰራተኞችን፣ ሾፌሮችን እና ሌሎች ሥራዎችን ይፈልጉ። ማስታወቂያዎች ከመታየታቸው በፊት ይገመገማሉ።',searchLocal:'የአካባቢ ሥራ ፈልግ →',clearFilters:'ማጣሪያዎችን አጽዳ',localSafety:'ደህንነት፡ ከመቀበልዎ በፊት አሰሪውን፣ ተግባሮቹን፣ ቦታውን፣ ክፍያውን እና የሥራ ሰዓቱን ያረጋግጡ። ሥራ ለማግኘት ገንዘብ ፈጽሞ አይክፈሉ። ያልተረጋገጠ አስታዋቂ ጋር የመታወቂያ ሰነዶችን ወይም ሚስጥራዊ መረጃን አያጋሩ።',localSearchPlaceholder:'የጽዳት ሰራተኛ፣ አትክልተኛ፣ የሳይበር ረዳት…',neighbourhood:'ሰፈር / አካባቢ'},
 ha:{localIntro:'Nemo masu tsaftace gida, masu lambu, masu taimakon gida, masu taimakon kwamfuta, ma’aikatan shago, direbobi da sauran ayyuka. Ana duba sanarwar kafin a nuna su.',searchLocal:'Nemo aikin gida →',clearFilters:'Share matattara',localSafety:'Tsaro: tabbatar da mai ɗaukar aiki, ayyuka, wuri, kuɗi da lokutan aiki kafin karɓa. Kada ka taɓa biyan kuɗi don samun aiki. Kada ka raba takardun shaida ko bayanan sirri da wanda ba a tantance ba.',localSearchPlaceholder:'Mai tsaftace gida, mai lambu, mai taimakon kwamfuta…',neighbourhood:'Unguwa / maƙwabta'},
 yo:{localIntro:'Wá àwọn olùṣọ́ ilé, àwọn olùtọ́jú ọgbà, olùrànlọ́wọ́ ilé, olùrànlọ́wọ́ kọ̀mpútà, àwọn òṣìṣẹ́ ṣọ́ọ̀bù, awakọ̀ àti ọ̀pọ̀ iṣẹ́ mìíràn. A máa ń ṣàyẹ̀wò ìkéde kí wọ́n tó hàn.',searchLocal:'Wá iṣẹ́ agbègbè →',clearFilters:'Pa àwọn àlẹ̀mọ́ rẹ́',localSafety:'Ààbò: ṣàyẹ̀wò agbanisíṣẹ́, ojúṣe, ibi iṣẹ́, owó oṣù àti àkókò iṣẹ́ kí o tó gbà. Má ṣe san owó láti rí iṣẹ́. Má ṣe pín ìwé ìdánimọ̀ tàbí àlàyé àṣírí pẹ̀lú ẹni tí a kò fìdí rẹ̀ múlẹ̀.',localSearchPlaceholder:'Olùṣọ́ ilé, olùtọ́jú ọgbà, olùrànlọ́wọ́ kọ̀mpútà…',neighbourhood:'Àdúgbò / agbègbè'},
 rw:{localIntro:'Shakisha abakozi b’isuku, abita ku busitani, abafasha mu rugo, abafasha mu ikoranabuhanga, abakozi bo mu maduka, abashoferi n’indi mirimo myinshi. Amatangazo arasuzumwa mbere yo kugaragara.',searchLocal:'Shakisha akazi ko mu gace →',clearFilters:'Siba utuyunguruzo',localSafety:'Umutekano: genzura umukoresha, inshingano, aho akazi kazakorerwa, umushahara n’amasaha mbere yo kwemera. Ntuzigere wishyura kugira ngo ubone akazi. Ntugire uwo uha ibyangombwa cyangwa amakuru y’ibanga utabanje kumugenzura.',localSearchPlaceholder:'Umukozi w’isuku, umurimyi, umufasha wa mudasobwa…',neighbourhood:'Umudugudu / agace'},
 so:{localIntro:'Raadi shaqaalaha nadaafadda, beeraleyda jardiinka, caawiyeyaasha guriga, kaaliyeyaasha kombiyuutarka, shaqaalaha dukaanka, darawallada iyo shaqooyin kale. Xayeysiisyada waa la hubiyaa ka hor inta aan la soo bandhigin.',searchLocal:'Raadi shaqo deegaanka →',clearFilters:'Nadiifi shaandhooyinka',localSafety:'Badbaado: xaqiiji loo-shaqeeyaha, waajibaadka, goobta, mushaharka iyo saacadaha ka hor aqbalidda. Waligaa lacag ha bixin si aad shaqo u hesho. Ha la wadaagin dukumentiyada aqoonsiga ama xogta xasaasiga ah qof aan la xaqiijin.',localSearchPlaceholder:'Shaqaale nadaafadeed, beeraley, kaaliye kombiyuutar…',neighbourhood:'Xaafad / deegaan'}
};
for(const [code,words] of Object.entries(NH_LOCAL_PAGE_WORDS))Object.assign(NH_UI[code],words);

const NH_NAV_WORDS={
en:{regular:'Office & regular',online:'Online & remote',casual:'Casual & seasonal',internship:'Internships',local:'Local & household',menu:'Menu',quickSearch:'Quick search'},
sw:{regular:'Ofisini na ajira za kawaida',online:'Kazi za mtandaoni',casual:'Kazi za muda na msimu',internship:'Mafunzo kazini',local:'Kazi za karibu na nyumbani',menu:'Menyu',quickSearch:'Tafuta kazi haraka'},
fr:{regular:'Bureau et emplois réguliers',online:'En ligne et à distance',casual:'Emplois occasionnels et saisonniers',internship:'Stages',local:'Emplois locaux et à domicile',menu:'Menu',quickSearch:'Recherche rapide'},
de:{regular:'Büro- und reguläre Jobs',online:'Online und remote',casual:'Gelegenheits- und Saisonarbeit',internship:'Praktika',local:'Lokale Arbeit und Haushalt',menu:'Menü',quickSearch:'Schnellsuche'},
es:{regular:'Oficina y empleos regulares',online:'En línea y remoto',casual:'Trabajos ocasionales y temporales',internship:'Prácticas',local:'Trabajo local y doméstico',menu:'Menú',quickSearch:'Búsqueda rápida'},
pt:{regular:'Escritório e empregos regulares',online:'Online e remoto',casual:'Trabalho ocasional e sazonal',internship:'Estágios',local:'Trabalho local e doméstico',menu:'Menu',quickSearch:'Pesquisa rápida'},
ar:{regular:'وظائف مكتبية ومنتظمة',online:'عمل عبر الإنترنت وعن بُعد',casual:'عمل مؤقت وموسمي',internship:'تدريب عملي',local:'عمل محلي ومنزلي',menu:'القائمة',quickSearch:'بحث سريع'},
hi:{regular:'कार्यालय और नियमित नौकरियाँ',online:'ऑनलाइन और रिमोट',casual:'अस्थायी और मौसमी काम',internship:'इंटर्नशिप',local:'स्थानीय और घरेलू काम',menu:'मेनू',quickSearch:'त्वरित खोज'},
zh:{regular:'办公室及常规工作',online:'在线与远程工作',casual:'临时及季节性工作',internship:'实习',local:'本地及家政工作',menu:'菜单',quickSearch:'快速搜索'},
bn:{regular:'অফিস ও নিয়মিত চাকরি',online:'অনলাইন ও দূরবর্তী কাজ',casual:'অস্থায়ী ও মৌসুমি কাজ',internship:'ইন্টার্নশিপ',local:'স্থানীয় ও গৃহস্থালি কাজ',menu:'মেনু',quickSearch:'দ্রুত অনুসন্ধান'},
ur:{regular:'دفتری اور باقاعدہ ملازمتیں',online:'آن لائن اور دور سے کام',casual:'عارضی اور موسمی کام',internship:'انٹرن شپ',local:'مقامی اور گھریلو کام',menu:'مینو',quickSearch:'فوری تلاش'},
am:{regular:'የቢሮ እና መደበኛ ሥራዎች',online:'የመስመር ላይ እና የርቀት ሥራ',casual:'ጊዜያዊ እና ወቅታዊ ሥራ',internship:'ልምምድ',local:'የአካባቢ እና የቤት ሥራ',menu:'ምናሌ',quickSearch:'ፈጣን ፍለጋ'},
ha:{regular:'Aikin ofis da na yau da kullum',online:'Aikin intanet da na nesa',casual:'Aikin wucin gadi da na yanayi',internship:'Horon aiki',local:'Aikin gida da na kusa',menu:'Menu',quickSearch:'Bincike da sauri'},
yo:{regular:'Iṣẹ́ ọ́fíìsì àti iṣẹ́ déédéé',online:'Iṣẹ́ orí ayélujára àti ti ọ̀nà jíjìn',casual:'Iṣẹ́ àkókò díẹ̀ àti ti àsìkò',internship:'Ìdánilẹ́kọ̀ọ́ iṣẹ́',local:'Iṣẹ́ agbègbè àti ilé',menu:'Àkójọ',quickSearch:'Ìwádìí kíákíá'},
rw:{regular:'Akazi ko mu biro n’akazi gasanzwe',online:'Akazi ko kuri murandasi no kure',casual:'Akazi k’igihe gito n’ibihe by’isarura',internship:'Imenyerezamwuga',local:'Akazi ko mu gace no mu rugo',menu:'Ibikubiyemo',quickSearch:'Shakisha vuba'},
so:{regular:'Shaqooyinka xafiiska iyo joogtada ah',online:'Shaqooyinka internetka iyo fogaan',casual:'Shaqooyinka ku-meelgaarka iyo xilliyada',internship:'Tababar shaqo',local:'Shaqooyinka deegaanka iyo guriga',menu:'Liiska',quickSearch:'Raadin degdeg ah'}
};
for(const [code,words] of Object.entries(NH_NAV_WORDS))Object.assign(NH_UI[code],words);

const NH_KIND_WORDS={
en:{kindRegular:'Office & regular',kindCasual:'Casual & small job',kindOnline:'Online & remote',kindInternship:'Internship'},
sw:{kindRegular:'Ofisini na ajira za kawaida',kindCasual:'Kazi za muda na ndogo',kindOnline:'Kazi za mtandaoni',kindInternship:'Mafunzo kazini'},
fr:{kindRegular:'Bureau et emploi régulier',kindCasual:'Emploi occasionnel et petits travaux',kindOnline:'En ligne et à distance',kindInternship:'Stage'},
de:{kindRegular:'Büro- und reguläre Arbeit',kindCasual:'Gelegenheits- und kleine Jobs',kindOnline:'Online und remote',kindInternship:'Praktikum'},
es:{kindRegular:'Oficina y empleo regular',kindCasual:'Trabajo ocasional y pequeño',kindOnline:'En línea y remoto',kindInternship:'Prácticas'},
pt:{kindRegular:'Escritório e emprego regular',kindCasual:'Trabalho ocasional e pequenos serviços',kindOnline:'Online e remoto',kindInternship:'Estágio'},
ar:{kindRegular:'وظائف مكتبية ومنتظمة',kindCasual:'أعمال مؤقتة وصغيرة',kindOnline:'عمل عبر الإنترنت وعن بُعد',kindInternship:'تدريب عملي'},
hi:{kindRegular:'कार्यालय और नियमित काम',kindCasual:'अस्थायी और छोटे काम',kindOnline:'ऑनलाइन और रिमोट',kindInternship:'इंटर्नशिप'},
zh:{kindRegular:'办公室及常规工作',kindCasual:'临时及零工',kindOnline:'在线与远程工作',kindInternship:'实习'},
bn:{kindRegular:'অফিস ও নিয়মিত কাজ',kindCasual:'অস্থায়ী ও ছোট কাজ',kindOnline:'অনলাইন ও দূরবর্তী কাজ',kindInternship:'ইন্টার্নশিপ'},
ur:{kindRegular:'دفتری اور باقاعدہ کام',kindCasual:'عارضی اور چھوٹے کام',kindOnline:'آن لائن اور دور سے کام',kindInternship:'انٹرن شپ'},
am:{kindRegular:'የቢሮ እና መደበኛ ሥራ',kindCasual:'ጊዜያዊ እና አነስተኛ ሥራ',kindOnline:'የመስመር ላይ እና የርቀት ሥራ',kindInternship:'ልምምድ'},
ha:{kindRegular:'Aikin ofis da na yau da kullum',kindCasual:'Ƙananan ayyuka na wucin gadi',kindOnline:'Aikin intanet da na nesa',kindInternship:'Horon aiki'},
yo:{kindRegular:'Iṣẹ́ ọ́fíìsì àti déédéé',kindCasual:'Iṣẹ́ kékeré àti ti àkókò díẹ̀',kindOnline:'Iṣẹ́ orí ayélujára àti jíjìn',kindInternship:'Ìdánilẹ́kọ̀ọ́'},
rw:{kindRegular:'Akazi ko mu biro n’akazi gasanzwe',kindCasual:'Akazi k’igihe gito n’utundi duto',kindOnline:'Akazi ko kuri murandasi no kure',kindInternship:'Imenyerezamwuga'},
so:{kindRegular:'Shaqooyinka xafiiska iyo joogtada ah',kindCasual:'Shaqooyinka yaryar iyo ku-meelgaarka',kindOnline:'Shaqooyinka internetka iyo fogaan',kindInternship:'Tababar shaqo'}
};
for(const [code,words] of Object.entries(NH_KIND_WORDS))Object.assign(NH_UI[code],words);

const NH_HOME_WORDS={
en:{homeHero:'Find work, funding and skills in one place.',smartFinder:'OPPORTUNITY SEARCH',nextChapter:'Start with what you need.'},
sw:{homeHero:'Tafuta kazi, ufadhili na ujuzi sehemu moja.',smartFinder:'TAFUTA FURSA',nextChapter:'Anza na unachohitaji.'},
fr:{homeHero:'Trouvez un emploi, un financement et des formations au même endroit.',smartFinder:'RECHERCHE D’OPPORTUNITÉS',nextChapter:'Commencez par ce dont vous avez besoin.'},
de:{homeHero:'Finden Sie Arbeit, Förderung und Weiterbildung an einem Ort.',smartFinder:'CHANCEN SUCHEN',nextChapter:'Beginnen Sie mit dem, was Sie brauchen.'},
es:{homeHero:'Encuentra empleo, financiación y formación en un solo lugar.',smartFinder:'BUSCAR OPORTUNIDADES',nextChapter:'Empieza por lo que necesitas.'},
pt:{homeHero:'Encontre emprego, financiamento e formação num só lugar.',smartFinder:'PESQUISAR OPORTUNIDADES',nextChapter:'Comece pelo que precisa.'},
ar:{homeHero:'اعثر على العمل والتمويل والتدريب في مكان واحد.',smartFinder:'البحث عن الفرص',nextChapter:'ابدأ بما تحتاج إليه.'},
hi:{homeHero:'नौकरी, वित्तपोषण और कौशल प्रशिक्षण एक ही जगह खोजें।',smartFinder:'अवसर खोजें',nextChapter:'जिस चीज़ की ज़रूरत है, उससे शुरुआत करें।'},
zh:{homeHero:'在一个地方查找工作、资助和技能培训。',smartFinder:'查找机会',nextChapter:'从您需要的内容开始。'},
bn:{homeHero:'এক জায়গায় চাকরি, অর্থায়ন ও দক্ষতা প্রশিক্ষণ খুঁজুন।',smartFinder:'সুযোগ খুঁজুন',nextChapter:'আপনার প্রয়োজনীয় বিষয় দিয়ে শুরু করুন।'},
ur:{homeHero:'ملازمت، مالی معاونت اور مہارت کی تربیت ایک جگہ تلاش کریں۔',smartFinder:'مواقع تلاش کریں',nextChapter:'اپنی ضرورت سے آغاز کریں۔'},
am:{homeHero:'ሥራ፣ የትምህርት ድጋፍና የክህሎት ስልጠናን በአንድ ቦታ ያግኙ።',smartFinder:'እድሎችን ይፈልጉ',nextChapter:'የሚፈልጉትን በመጀመር ይጀምሩ።'},
ha:{homeHero:'Nemo aiki, tallafi da horar da ƙwarewa a wuri guda.',smartFinder:'NEMO DAMARMaki',nextChapter:'Fara da abin da kake bukata.'},
yo:{homeHero:'Wá iṣẹ́, ìrànlọ́wọ́ owó àti ìdánilẹ́kọ̀ọ́ ọgbọ́n ní ibi kan.',smartFinder:'WÁ ÀǸFÀÀNÍ',nextChapter:'Bẹ̀rẹ̀ pẹ̀lú ohun tí o nílò.'},
rw:{homeHero:'Shakisha akazi, inkunga n’amahugurwa y’ubumenyi ahantu hamwe.',smartFinder:'SHAKISHA AMAHIRWE',nextChapter:'Tangira ku byo ukeneye.'},
so:{homeHero:'Hal meel ka raadi shaqo, maalgelin iyo tababar xirfadeed.',smartFinder:'RAADI FURSADO',nextChapter:'Ka bilow waxa aad u baahan tahay.'}
};
for(const [code,words] of Object.entries(NH_HOME_WORDS))Object.assign(NH_UI[code],words);

const NH_SAFETY_WORDS={
en:{safetyTitle:'Stay safe while you look for work',safetyIntro:'Most employers are honest. A few people use fake jobs to take money or personal details. These habits protect you.',neverPay:'Never pay to get a job',checkHiring:'Check who is hiring',tooGood:'Be careful with offers that sound too good',meetPublic:'Meet in public for local work',protectDocs:'Protect your documents',reportPosts:'Report suspicious posts'},
sw:{safetyTitle:'Kuwa salama unapotafuta kazi',safetyIntro:'Waajiri wengi ni waaminifu. Baadhi ya watu hutumia kazi bandia kuchukua pesa au taarifa binafsi. Tabia hizi zinakulinda.',neverPay:'Usilipe ili upate kazi',checkHiring:'Thibitisha mwajiri',tooGood:'Jihadhari na ofa zinazoonekana nzuri kupita kiasi',meetPublic:'Kutana mahali pa wazi kwa kazi za karibu',protectDocs:'Linda nyaraka zako',reportPosts:'Ripoti matangazo yanayotiliwa shaka'},
fr:{safetyTitle:'Protégez-vous pendant votre recherche d’emploi',safetyIntro:'La plupart des employeurs sont honnêtes. Certains utilisent de fausses offres pour voler de l’argent ou des données personnelles. Ces conseils vous protègent.',neverPay:'Ne payez jamais pour obtenir un emploi',checkHiring:'Vérifiez qui recrute',tooGood:'Méfiez-vous des offres trop belles pour être vraies',meetPublic:'Rencontrez-vous dans un lieu public pour un travail local',protectDocs:'Protégez vos documents',reportPosts:'Signalez les annonces suspectes'},
de:{safetyTitle:'Bleiben Sie bei der Jobsuche sicher',safetyIntro:'Die meisten Arbeitgeber sind ehrlich. Einige nutzen gefälschte Stellen, um Geld oder persönliche Daten zu stehlen. Diese Hinweise schützen Sie.',neverPay:'Zahlen Sie niemals für einen Job',checkHiring:'Prüfen Sie, wer einstellt',tooGood:'Vorsicht bei Angeboten, die zu gut klingen',meetPublic:'Treffen Sie sich für lokale Arbeit an öffentlichen Orten',protectDocs:'Schützen Sie Ihre Dokumente',reportPosts:'Verdächtige Anzeigen melden'},
es:{safetyTitle:'Mantente seguro mientras buscas trabajo',safetyIntro:'La mayoría de los empleadores son honestos. Algunos usan ofertas falsas para obtener dinero o datos personales. Estos hábitos te protegen.',neverPay:'Nunca pagues para conseguir un empleo',checkHiring:'Comprueba quién contrata',tooGood:'Desconfía de ofertas demasiado buenas',meetPublic:'Reúnete en lugares públicos para trabajos locales',protectDocs:'Protege tus documentos',reportPosts:'Denuncia anuncios sospechosos'},
pt:{safetyTitle:'Mantenha-se seguro enquanto procura trabalho',safetyIntro:'A maioria dos empregadores é honesta. Alguns usam ofertas falsas para obter dinheiro ou dados pessoais. Estas práticas protegem-no.',neverPay:'Nunca pague para conseguir um emprego',checkHiring:'Verifique quem está a contratar',tooGood:'Desconfie de ofertas boas demais para ser verdade',meetPublic:'Encontre-se em locais públicos para trabalhos locais',protectDocs:'Proteja os seus documentos',reportPosts:'Denuncie anúncios suspeitos'},
ar:{safetyTitle:'حافظ على سلامتك أثناء البحث عن عمل',safetyIntro:'معظم أصحاب العمل صادقون. يستخدم بعض الأشخاص وظائف وهمية لسرقة المال أو البيانات الشخصية. هذه العادات تحميك.',neverPay:'لا تدفع أبدًا للحصول على وظيفة',checkHiring:'تحقق ممن يوظف',tooGood:'احذر العروض التي تبدو جيدة أكثر من اللازم',meetPublic:'قابل الآخرين في مكان عام للعمل المحلي',protectDocs:'احمِ مستنداتك',reportPosts:'أبلغ عن الإعلانات المشبوهة'},
hi:{safetyTitle:'नौकरी खोजते समय सुरक्षित रहें',safetyIntro:'अधिकांश नियोक्ता ईमानदार होते हैं। कुछ लोग पैसे या निजी जानकारी लेने के लिए नकली नौकरियाँ दिखाते हैं। ये आदतें आपकी रक्षा करती हैं।',neverPay:'नौकरी पाने के लिए कभी पैसे न दें',checkHiring:'जाँचें कि भर्ती कौन कर रहा है',tooGood:'बहुत अच्छे लगने वाले प्रस्तावों से सावधान रहें',meetPublic:'स्थानीय काम के लिए सार्वजनिक स्थान पर मिलें',protectDocs:'अपने दस्तावेज़ सुरक्षित रखें',reportPosts:'संदिग्ध पोस्ट की रिपोर्ट करें'},
zh:{safetyTitle:'求职时请注意安全',safetyIntro:'大多数雇主是诚实的，但有人会利用虚假职位骗取钱财或个人信息。以下习惯可以保护你。',neverPay:'不要为获得工作而付费',checkHiring:'核实招聘方身份',tooGood:'警惕好得令人难以置信的工作机会',meetPublic:'本地工作请在公共场所会面',protectDocs:'保护你的证件',reportPosts:'举报可疑职位'},
bn:{safetyTitle:'চাকরি খোঁজার সময় নিরাপদ থাকুন',safetyIntro:'অধিকাংশ নিয়োগকর্তা সৎ। কিছু মানুষ টাকা বা ব্যক্তিগত তথ্য নেওয়ার জন্য ভুয়া চাকরি ব্যবহার করে। এই অভ্যাসগুলো আপনাকে সুরক্ষিত রাখে।',neverPay:'চাকরি পেতে কখনো টাকা দেবেন না',checkHiring:'কে নিয়োগ দিচ্ছে যাচাই করুন',tooGood:'অতিরিক্ত ভালো মনে হওয়া প্রস্তাবে সতর্ক থাকুন',meetPublic:'স্থানীয় কাজের জন্য জনসমাগমস্থলে দেখা করুন',protectDocs:'আপনার নথি সুরক্ষিত রাখুন',reportPosts:'সন্দেহজনক বিজ্ঞপ্তি রিপোর্ট করুন'},
ur:{safetyTitle:'ملازمت تلاش کرتے وقت محفوظ رہیں',safetyIntro:'زیادہ تر آجر ایماندار ہوتے ہیں۔ کچھ لوگ پیسے یا ذاتی معلومات لینے کے لیے جعلی ملازمتیں دکھاتے ہیں۔ یہ عادات آپ کی حفاظت کرتی ہیں۔',neverPay:'ملازمت حاصل کرنے کے لیے کبھی رقم ادا نہ کریں',checkHiring:'تصدیق کریں کہ بھرتی کون کر رہا ہے',tooGood:'غیر معمولی اچھی پیشکشوں سے محتاط رہیں',meetPublic:'مقامی کام کے لیے عوامی جگہ پر ملاقات کریں',protectDocs:'اپنی دستاویزات محفوظ رکھیں',reportPosts:'مشکوک اشتہارات کی اطلاع دیں'},
am:{safetyTitle:'ሥራ ሲፈልጉ ደህንነትዎን ይጠብቁ',safetyIntro:'አብዛኞቹ አሰሪዎች ታማኝ ናቸው። አንዳንዶች ገንዘብ ወይም የግል መረጃ ለመውሰድ የሐሰት ሥራዎችን ይጠቀማሉ። እነዚህ ልምዶች ይጠብቁዎታል።',neverPay:'ሥራ ለማግኘት ፈጽሞ ገንዘብ አይክፈሉ',checkHiring:'ማን እየቀጠረ እንደሆነ ያረጋግጡ',tooGood:'እውነት ለመሆን በጣም ጥሩ የሚመስሉ ቅናሾችን ይጠንቀቁ',meetPublic:'ለአካባቢ ሥራ በሕዝብ ቦታ ይገናኙ',protectDocs:'ሰነዶችዎን ይጠብቁ',reportPosts:'አጠራጣሪ ማስታወቂያዎችን ያሳውቁ'},
ha:{safetyTitle:'Kasance cikin tsaro yayin neman aiki',safetyIntro:'Yawancin masu ɗaukar aiki masu gaskiya ne. Wasu suna amfani da ayyukan bogi don karɓar kuɗi ko bayanan sirri. Waɗannan halaye za su kare ka.',neverPay:'Kada ka biya kuɗi don samun aiki',checkHiring:'Tabbatar da wanda ke ɗaukar ma’aikata',tooGood:'Yi hattara da tayin da ya yi kyau fiye da kima',meetPublic:'Haɗu a wurin jama’a don aikin gida',protectDocs:'Kare takardunka',reportPosts:'Kai rahoton sanarwar da ake zargi'},
yo:{safetyTitle:'Dáàbò bo ara rẹ nígbà tí o bá ń wá iṣẹ́',safetyIntro:'Ọ̀pọ̀ agbanisíṣẹ́ jẹ́ olóòótọ́. Àwọn kan máa ń lo iṣẹ́ èké láti gba owó tàbí àlàyé ara ẹni. Àwọn ìṣe wọ̀nyí yóò dáàbò bò ọ́.',neverPay:'Má ṣe san owó láti rí iṣẹ́',checkHiring:'Ṣàyẹ̀wò ẹni tó ń gba òṣìṣẹ́',tooGood:'Ṣọ́ra fún àwọn ìpèsè tó dára jù láti jẹ́ òótọ́',meetPublic:'Pàdé níbi gbogbo ènìyàn fún iṣẹ́ agbègbè',protectDocs:'Dáàbò bo àwọn ìwé rẹ',reportPosts:'Ròyìn àwọn ìkéde tó ń ṣiyèméjì'},
rw:{safetyTitle:'Gumana umutekano igihe ushaka akazi',safetyIntro:'Abakoresha benshi ni inyangamugayo. Hari abatanga akazi k’ibinyoma kugira ngo babone amafaranga cyangwa amakuru bwite. Izi nama zirakurinda.',neverPay:'Ntuzigere wishyura kugira ngo ubone akazi',checkHiring:'Menya neza ugutanga akazi',tooGood:'Irinde amatangazo asa n’aho ari meza cyane',meetPublic:'Muhurire ahantu hahurira abantu benshi ku kazi ko mu gace',protectDocs:'Rinda ibyangombwa byawe',reportPosts:'Menyesha amatangazo akemangwa'},
so:{safetyTitle:'Badbaado ku joog marka aad shaqo raadinayso',safetyIntro:'Loo-shaqeeyayaasha badankoodu waa daacad. Qaar waxay adeegsadaan shaqooyin been ah si ay lacag ama xog gaar ah u qaataan. Caadooyinkan ayaa ku ilaalinaya.',neverPay:'Waligaa lacag ha bixin si aad shaqo u hesho',checkHiring:'Hubi cidda shaqaaleysiinaysa',tooGood:'Ka digtoonow dalabyada u muuqda kuwo aad u wanaagsan',meetPublic:'Shaqooyinka deegaanka kula kulan meel dadweyne',protectDocs:'Ilaali dukumentiyadaada',reportPosts:'Soo sheeg xayeysiisyada laga shakiyo'}
};
for(const [code,words] of Object.entries(NH_SAFETY_WORDS))Object.assign(NH_UI[code],words);

const NH_POST_WORDS={
en:{thanksJob:'Thanks, we have your job',jobLive:'Your job is live',pendingInfo:'We check every post to keep scams out. It usually goes live within a day.',liveInfo:'People can find it in search now.',browseLocal:'Browse local work',postError:'Could not submit your job. Please try again.'},
sw:{thanksJob:'Asante, tumepokea tangazo lako',jobLive:'Tangazo lako limechapishwa',pendingInfo:'Tunakagua kila tangazo kuzuia utapeli. Kwa kawaida huchapishwa ndani ya siku moja.',liveInfo:'Watu wanaweza kulipata kwenye utafutaji sasa.',browseLocal:'Tazama kazi za karibu',postError:'Imeshindwa kutuma tangazo lako. Jaribu tena.'},
fr:{thanksJob:'Merci, nous avons reçu votre offre',jobLive:'Votre offre est publiée',pendingInfo:'Nous vérifions chaque annonce pour éviter les arnaques. Elle est généralement publiée sous un jour.',liveInfo:'Les utilisateurs peuvent maintenant la trouver dans la recherche.',browseLocal:'Voir les emplois locaux',postError:'Impossible d’envoyer votre offre. Réessayez.'},
de:{thanksJob:'Vielen Dank, wir haben Ihre Stelle erhalten',jobLive:'Ihre Stelle ist veröffentlicht',pendingInfo:'Wir prüfen jede Anzeige, um Betrug zu verhindern. Normalerweise wird sie innerhalb eines Tages veröffentlicht.',liveInfo:'Die Stelle ist jetzt über die Suche auffindbar.',browseLocal:'Lokale Arbeit ansehen',postError:'Ihre Stelle konnte nicht übermittelt werden. Bitte versuchen Sie es erneut.'},
es:{thanksJob:'Gracias, hemos recibido tu oferta',jobLive:'Tu oferta está publicada',pendingInfo:'Revisamos cada anuncio para evitar estafas. Normalmente se publica en un día.',liveInfo:'Ahora se puede encontrar en la búsqueda.',browseLocal:'Ver trabajo local',postError:'No se pudo enviar tu oferta. Inténtalo de nuevo.'},
pt:{thanksJob:'Obrigado, recebemos a sua oferta',jobLive:'A sua oferta está publicada',pendingInfo:'Analisamos cada anúncio para evitar fraudes. Normalmente é publicado em um dia.',liveInfo:'As pessoas já podem encontrá-la na pesquisa.',browseLocal:'Ver trabalho local',postError:'Não foi possível enviar a oferta. Tente novamente.'},
ar:{thanksJob:'شكرًا، لقد استلمنا إعلانك',jobLive:'تم نشر وظيفتك',pendingInfo:'نراجع كل إعلان لمنع الاحتيال. عادةً ما يُنشر خلال يوم واحد.',liveInfo:'يمكن للباحثين العثور عليه الآن في البحث.',browseLocal:'تصفح الوظائف المحلية',postError:'تعذر إرسال إعلانك. حاول مرة أخرى.'},
hi:{thanksJob:'धन्यवाद, हमें आपकी नौकरी मिल गई है',jobLive:'आपकी नौकरी प्रकाशित हो गई है',pendingInfo:'धोखाधड़ी रोकने के लिए हम हर पोस्ट की जाँच करते हैं। आमतौर पर यह एक दिन में प्रकाशित हो जाती है।',liveInfo:'लोग अब इसे खोज में देख सकते हैं।',browseLocal:'स्थानीय काम देखें',postError:'आपकी नौकरी जमा नहीं हो सकी। फिर कोशिश करें।'},
zh:{thanksJob:'谢谢，我们已收到你的职位信息',jobLive:'你的职位已发布',pendingInfo:'我们会审核每条信息以防止诈骗，通常会在一天内发布。',liveInfo:'现在人们可以通过搜索找到该职位。',browseLocal:'浏览本地工作',postError:'无法提交职位信息，请重试。'},
bn:{thanksJob:'ধন্যবাদ, আপনার চাকরির বিজ্ঞপ্তি আমরা পেয়েছি',jobLive:'আপনার চাকরি প্রকাশিত হয়েছে',pendingInfo:'প্রতারণা ঠেকাতে প্রতিটি পোস্ট যাচাই করা হয়। সাধারণত এক দিনের মধ্যে প্রকাশিত হয়।',liveInfo:'এখন অনুসন্ধানে এটি পাওয়া যাবে।',browseLocal:'স্থানীয় কাজ দেখুন',postError:'চাকরির বিজ্ঞপ্তি জমা দেওয়া যায়নি। আবার চেষ্টা করুন।'},
ur:{thanksJob:'شکریہ، ہمیں آپ کی ملازمت موصول ہو گئی ہے',jobLive:'آپ کی ملازمت شائع ہو گئی ہے',pendingInfo:'دھوکہ دہی روکنے کے لیے ہر اشتہار کا جائزہ لیا جاتا ہے۔ عموماً ایک دن میں شائع ہو جاتا ہے۔',liveInfo:'لوگ اب اسے تلاش میں دیکھ سکتے ہیں۔',browseLocal:'مقامی کام دیکھیں',postError:'آپ کی ملازمت جمع نہیں ہو سکی۔ دوبارہ کوشش کریں۔'},
am:{thanksJob:'እናመሰግናለን፣ የሥራ ማስታወቂያዎን ተቀብለናል',jobLive:'የሥራ ማስታወቂያዎ ታትሟል',pendingInfo:'ማጭበርበርን ለመከላከል እያንዳንዱን ማስታወቂያ እንመረምራለን። ብዙውን ጊዜ በአንድ ቀን ውስጥ ይታተማል።',liveInfo:'ሰዎች አሁን በፍለጋ ሊያገኙት ይችላሉ።',browseLocal:'የአካባቢ ሥራዎችን ይመልከቱ',postError:'የሥራ ማስታወቂያዎን ማስገባት አልተቻለም። እንደገና ይሞክሩ።'},
ha:{thanksJob:'Na gode, mun karɓi sanarwar aikinka',jobLive:'An wallafa aikinka',pendingInfo:'Muna duba kowane sanarwa don hana zamba. Yawanci ana wallafa shi cikin kwana ɗaya.',liveInfo:'Mutane za su iya samunsa a bincike yanzu.',browseLocal:'Duba ayyukan gida',postError:'An kasa aika sanarwar aikinka. A sake gwadawa.'},
yo:{thanksJob:'Ẹ ṣé, a ti gba ìkéde iṣẹ́ rẹ',jobLive:'A ti tẹ iṣẹ́ rẹ jáde',pendingInfo:'A máa ń ṣàyẹ̀wò gbogbo ìkéde láti dènà jìbìtì. Ó sábà máa ń jáde láàárín ọjọ́ kan.',liveInfo:'Àwọn ènìyàn lè rí i nínú ìwádìí báyìí.',browseLocal:'Wo iṣẹ́ agbègbè',postError:'A kò lè fi ìkéde iṣẹ́ rẹ ránṣẹ́. Gbìyànjú lẹ́ẹ̀kansi.'},
rw:{thanksJob:'Murakoze, twakiriye itangazo ry’akazi',jobLive:'Akazi kawe kamaze gutangazwa',pendingInfo:'Dusuzuma buri tangazo kugira ngo twirinde uburiganya. Akenshi ritangazwa mu munsi umwe.',liveInfo:'Abantu bashobora kukabona mu bushakashatsi ubu.',browseLocal:'Reba akazi ko mu gace',postError:'Ntibyashobotse kohereza itangazo ryawe. Ongera ugerageze.'},
so:{thanksJob:'Mahadsanid, waan helnay xayeysiiska shaqadaada',jobLive:'Shaqadaada waa la daabacay',pendingInfo:'Waxaan hubinnaa xayeysiis kasta si looga hortago khiyaano. Badanaa waxaa la daabacaa maalin gudaheed.',liveInfo:'Dadku hadda waxay ka heli karaan raadinta.',browseLocal:'Eeg shaqooyinka deegaanka',postError:'Lama gudbin karin shaqadaada. Mar kale isku day.'}
};
for(const [code,words] of Object.entries(NH_POST_WORDS))Object.assign(NH_UI[code],words);

const NH_EMPLOYER_WORDS={
en:{employerNoVacancies:'No vacancies match these filters',employerNoMatch:'No employers match those filters',tryAnother:'Try another search or select all employers. Employers may still advertise on their official websites.',tryEmployerFilters:'Try another industry, region or search term.',officialCareerLink:'Official website / careers ↗',openDirectory:'Open directory ↗',viewVacancy:'View vacancy & apply ↗',allEmployers:'All employers',noClosingDate:'No closing date stated',employerCount:'employers',employerOne:'employer'},
sw:{employerNoVacancies:'Hakuna nafasi zinazolingana na vichujio hivi',employerNoMatch:'Hakuna waajiri wanaolingana na vichujio hivi',tryAnother:'Jaribu utafutaji mwingine au chagua waajiri wote. Waajiri wanaweza kutangaza kwenye tovuti zao rasmi.',tryEmployerFilters:'Jaribu sekta, eneo au neno tofauti.',officialCareerLink:'Tovuti rasmi / ajira ↗',openDirectory:'Fungua saraka ↗',viewVacancy:'Tazama nafasi na utume ombi ↗',allEmployers:'Waajiri wote',noClosingDate:'Tarehe ya mwisho haijaelezwa',employerCount:'waajiri',employerOne:'mwajiri'},
fr:{employerNoVacancies:'Aucune offre ne correspond à ces filtres',employerNoMatch:'Aucun employeur ne correspond à ces filtres',tryAnother:'Essayez une autre recherche ou sélectionnez tous les employeurs. Consultez aussi leurs sites officiels.',tryEmployerFilters:'Essayez un autre secteur, une région ou un terme.',officialCareerLink:'Site officiel / carrières ↗',openDirectory:'Ouvrir l’annuaire ↗',viewVacancy:'Voir l’offre et postuler ↗',allEmployers:'Tous les employeurs',noClosingDate:'Aucune date limite indiquée',employerCount:'employeurs',employerOne:'employeur'},
de:{employerNoVacancies:'Keine Stellen passen zu diesen Filtern',employerNoMatch:'Keine Arbeitgeber passen zu diesen Filtern',tryAnother:'Versuchen Sie eine andere Suche oder wählen Sie alle Arbeitgeber. Prüfen Sie auch deren offizielle Websites.',tryEmployerFilters:'Versuchen Sie eine andere Branche, Region oder Suchbegriff.',officialCareerLink:'Offizielle Website / Karriere ↗',openDirectory:'Verzeichnis öffnen ↗',viewVacancy:'Stelle ansehen und bewerben ↗',allEmployers:'Alle Arbeitgeber',noClosingDate:'Keine Bewerbungsfrist angegeben',employerCount:'Arbeitgeber',employerOne:'Arbeitgeber'},
es:{employerNoVacancies:'Ninguna vacante coincide con estos filtros',employerNoMatch:'Ningún empleador coincide con esos filtros',tryAnother:'Prueba otra búsqueda o selecciona todos los empleadores. También pueden publicar en sus sitios oficiales.',tryEmployerFilters:'Prueba otro sector, región o término.',officialCareerLink:'Sitio oficial / carreras ↗',openDirectory:'Abrir directorio ↗',viewVacancy:'Ver vacante y solicitar ↗',allEmployers:'Todos los empleadores',noClosingDate:'No se indica fecha límite',employerCount:'empleadores',employerOne:'empleador'},
pt:{employerNoVacancies:'Nenhuma vaga corresponde a estes filtros',employerNoMatch:'Nenhum empregador corresponde a estes filtros',tryAnother:'Tente outra pesquisa ou selecione todos os empregadores. Consulte também os sites oficiais.',tryEmployerFilters:'Tente outro setor, região ou termo.',officialCareerLink:'Site oficial / carreiras ↗',openDirectory:'Abrir diretório ↗',viewVacancy:'Ver vaga e candidatar-se ↗',allEmployers:'Todos os empregadores',noClosingDate:'Nenhuma data limite informada',employerCount:'empregadores',employerOne:'empregador'},
ar:{employerNoVacancies:'لا توجد وظائف تطابق عوامل التصفية هذه',employerNoMatch:'لا يوجد أصحاب عمل يطابقون عوامل التصفية',tryAnother:'جرّب بحثًا آخر أو اختر جميع أصحاب العمل. قد يعلن أصحاب العمل أيضًا على مواقعهم الرسمية.',tryEmployerFilters:'جرّب قطاعًا أو منطقة أو عبارة بحث أخرى.',officialCareerLink:'الموقع الرسمي / الوظائف ↗',openDirectory:'افتح الدليل ↗',viewVacancy:'عرض الوظيفة والتقديم ↗',allEmployers:'جميع أصحاب العمل',noClosingDate:'لم يُذكر موعد نهائي',employerCount:'أصحاب العمل',employerOne:'صاحب عمل'},
hi:{employerNoVacancies:'इन फ़िल्टर से कोई नौकरी मेल नहीं खाती',employerNoMatch:'इन फ़िल्टर से कोई नियोक्ता मेल नहीं खाता',tryAnother:'दूसरी खोज करें या सभी नियोक्ता चुनें। नियोक्ता अपनी आधिकारिक वेबसाइटों पर भी भर्ती कर सकते हैं।',tryEmployerFilters:'दूसरा उद्योग, क्षेत्र या खोज शब्द आज़माएँ।',officialCareerLink:'आधिकारिक वेबसाइट / करियर ↗',openDirectory:'निर्देशिका खोलें ↗',viewVacancy:'नौकरी देखें और आवेदन करें ↗',allEmployers:'सभी नियोक्ता',noClosingDate:'अंतिम तिथि नहीं दी गई',employerCount:'नियोक्ता',employerOne:'नियोक्ता'},
zh:{employerNoVacancies:'没有职位符合这些筛选条件',employerNoMatch:'没有雇主符合这些筛选条件',tryAnother:'请尝试其他搜索或选择所有雇主。雇主也可能在其官方网站发布职位。',tryEmployerFilters:'请尝试其他行业、地区或搜索词。',officialCareerLink:'官方网站 / 招聘 ↗',openDirectory:'打开目录 ↗',viewVacancy:'查看职位并申请 ↗',allEmployers:'所有雇主',noClosingDate:'未注明截止日期',employerCount:'家雇主',employerOne:'家雇主'},
bn:{employerNoVacancies:'এই ফিল্টারে কোনো চাকরি মেলেনি',employerNoMatch:'এই ফিল্টারে কোনো নিয়োগকর্তা মেলেনি',tryAnother:'অন্য অনুসন্ধান করুন বা সব নিয়োগকর্তা নির্বাচন করুন। নিয়োগকর্তারা তাঁদের অফিসিয়াল ওয়েবসাইটেও বিজ্ঞপ্তি দিতে পারেন।',tryEmployerFilters:'অন্য খাত, অঞ্চল বা অনুসন্ধানের শব্দ চেষ্টা করুন।',officialCareerLink:'অফিসিয়াল ওয়েবসাইট / ক্যারিয়ার ↗',openDirectory:'ডিরেক্টরি খুলুন ↗',viewVacancy:'চাকরি দেখুন ও আবেদন করুন ↗',allEmployers:'সব নিয়োগকর্তা',noClosingDate:'শেষ তারিখ উল্লেখ নেই',employerCount:'নিয়োগকর্তা',employerOne:'নিয়োগকর্তা'},
ur:{employerNoVacancies:'ان فلٹرز سے کوئی ملازمت مطابقت نہیں رکھتی',employerNoMatch:'ان فلٹرز سے کوئی آجر مطابقت نہیں رکھتا',tryAnother:'دوسری تلاش کریں یا تمام آجروں کو منتخب کریں۔ آجر اپنی سرکاری ویب سائٹس پر بھی ملازمتیں دے سکتے ہیں۔',tryEmployerFilters:'دوسرا شعبہ، علاقہ یا تلاش کا لفظ آزمائیں۔',officialCareerLink:'سرکاری ویب سائٹ / کیریئر ↗',openDirectory:'ڈائریکٹری کھولیں ↗',viewVacancy:'ملازمت دیکھیں اور درخواست دیں ↗',allEmployers:'تمام آجر',noClosingDate:'آخری تاریخ درج نہیں',employerCount:'آجر',employerOne:'آجر'},
am:{employerNoVacancies:'ከእነዚህ ማጣሪያዎች ጋር የሚዛመድ ሥራ የለም',employerNoMatch:'ከእነዚህ ማጣሪያዎች ጋር የሚዛመድ አሰሪ የለም',tryAnother:'ሌላ ፍለጋ ይሞክሩ ወይም ሁሉንም አሰሪዎች ይምረጡ። አሰሪዎች በይፋዊ ድረ-ገጻቸውም ሊያስታውቁ ይችላሉ።',tryEmployerFilters:'ሌላ ዘርፍ፣ ክልል ወይም የፍለጋ ቃል ይሞክሩ።',officialCareerLink:'ይፋዊ ድረ-ገጽ / ሥራ ↗',openDirectory:'ማውጫውን ክፈት ↗',viewVacancy:'ሥራውን ይመልከቱ እና ያመልክቱ ↗',allEmployers:'ሁሉም አሰሪዎች',noClosingDate:'የመዝጊያ ቀን አልተገለጸም',employerCount:'አሰሪዎች',employerOne:'አሰሪ'},
ha:{employerNoVacancies:'Babu guraben aiki da suka dace da waɗannan matattara',employerNoMatch:'Babu masu ɗaukar aiki da suka dace da waɗannan matattara',tryAnother:'Gwada wani bincike ko zaɓi duk masu ɗaukar aiki. Za su iya wallafa ayyuka a shafukansu na hukuma.',tryEmployerFilters:'Gwada wani fanni, yanki ko kalmar bincike.',officialCareerLink:'Shafin hukuma / ayyuka ↗',openDirectory:'Buɗe kundin adireshi ↗',viewVacancy:'Duba gurbin aiki kuma nema ↗',allEmployers:'Dukkan masu ɗaukar aiki',noClosingDate:'Ba a bayyana ranar rufewa ba',employerCount:'masu ɗaukar aiki',employerOne:'mai ɗaukar aiki'},
yo:{employerNoVacancies:'Kò sí iṣẹ́ tó bá àwọn àlẹ̀mọ́ wọ̀nyí mu',employerNoMatch:'Kò sí agbanisíṣẹ́ tó bá àwọn àlẹ̀mọ́ wọ̀nyí mu',tryAnother:'Gbìyànjú ìwádìí mìíràn tàbí yan gbogbo àwọn agbanisíṣẹ́. Wọ́n tún lè kéde iṣẹ́ lórí ojúlé wọn.',tryEmployerFilters:'Gbìyànjú ẹ̀ka, agbègbè tàbí ọ̀rọ̀ ìwádìí mìíràn.',officialCareerLink:'Ojúlé òṣìṣẹ́ / iṣẹ́ ↗',openDirectory:'Ṣí àkójọ ↗',viewVacancy:'Wo iṣẹ́ kí o sì béèrè ↗',allEmployers:'Gbogbo àwọn agbanisíṣẹ́',noClosingDate:'A kò sọ ọjọ́ ìparí',employerCount:'àwọn agbanisíṣẹ́',employerOne:'agbanisíṣẹ́'},
rw:{employerNoVacancies:'Nta myanya y’akazi ihuye n’ibi byatoranyijwe',employerNoMatch:'Nta mukoresha uhuye n’ibi byatoranyijwe',tryAnother:'Gerageza ubundi bushakashatsi cyangwa uhitemo abakoresha bose. Bashobora no gutangaza akazi ku mbuga zabo.',tryEmployerFilters:'Gerageza urwego, akarere cyangwa ijambo rindi.',officialCareerLink:'Urubuga rwemewe / imirimo ↗',openDirectory:'Fungura urutonde ↗',viewVacancy:'Reba umwanya w’akazi usabe ↗',allEmployers:'Abakoresha bose',noClosingDate:'Nta tariki ntarengwa yatangajwe',employerCount:'abakoresha',employerOne:'umukoresha'},
so:{employerNoVacancies:'Ma jiraan shaqooyin la jaanqaadaya shaandhooyinkan',employerNoMatch:'Ma jiraan loo-shaqeeyayaal la jaanqaadaya shaandhooyinkan',tryAnother:'Isku day raadis kale ama dooro dhammaan loo-shaqeeyayaasha. Waxay sidoo kale shaqooyin ku shaacin karaan bogaggooda rasmiga ah.',tryEmployerFilters:'Isku day qayb, gobol ama eray raadis kale.',officialCareerLink:'Bogga rasmiga ah / shaqooyinka ↗',openDirectory:'Fur tusmada ↗',viewVacancy:'Eeg booska shaqada oo codso ↗',allEmployers:'Dhammaan loo-shaqeeyayaasha',noClosingDate:'Taariikh xiritaan lama sheegin',employerCount:'loo-shaqeeyayaal',employerOne:'loo-shaqeeye'}
};
for(const [code,words] of Object.entries(NH_EMPLOYER_WORDS))Object.assign(NH_UI[code],words);

const NH_DETAIL_WORDS={
en:{detailWhere:'Where',detailPay:'Pay',detailPosted:'Posted',detailListedBy:'Listed by',detailAbout:'About this job',detailSummary:'Summary',detailNoDescription:'No description was provided.',detailShortSummary:'This is a short summary from',detailReadFull:'Read the full posting on their site before you apply.',detailContactDirect:'You are contacting the employer directly.',detailLeaveSite:'You will leave NextHorizon and go to the original posting.',detailStaySafe:'Stay safe.',detailNeverPay:'A real employer never asks you to pay to get a job.',detailSafetyTips:'Read the safety tips',detailUnavailable:'This job is not available',detailSearchJobs:'Search jobs',detailApply:'Apply on',detailOpenApplication:'Open the application link'},
sw:{detailWhere:'Mahali',detailPay:'Malipo',detailPosted:'Imetangazwa',detailListedBy:'Imetolewa na',detailAbout:'Kuhusu kazi hii',detailSummary:'Muhtasari',detailNoDescription:'Hakuna maelezo yaliyotolewa.',detailShortSummary:'Huu ni muhtasari mfupi kutoka',detailReadFull:'Soma tangazo kamili kwenye tovuti yao kabla ya kutuma ombi.',detailContactDirect:'Unawasiliana moja kwa moja na mwajiri.',detailLeaveSite:'Utaondoka NextHorizon na kwenda kwenye tangazo asili.',detailStaySafe:'Kuwa salama.',detailNeverPay:'Mwajiri halisi hatakuomba ulipe ili upate kazi.',detailSafetyTips:'Soma vidokezo vya usalama',detailUnavailable:'Kazi hii haipatikani',detailSearchJobs:'Tafuta kazi',detailApply:'Tuma ombi kupitia',detailOpenApplication:'Fungua kiungo cha maombi'},
fr:{detailWhere:'Lieu',detailPay:'Rémunération',detailPosted:'Publié',detailListedBy:'Publié par',detailAbout:'À propos de ce poste',detailSummary:'Résumé',detailNoDescription:'Aucune description n’a été fournie.',detailShortSummary:'Ce résumé provient de',detailReadFull:'Lisez l’annonce complète sur leur site avant de postuler.',detailContactDirect:'Vous contactez directement l’employeur.',detailLeaveSite:'Vous allez quitter NextHorizon pour consulter l’annonce originale.',detailStaySafe:'Restez prudent.',detailNeverPay:'Un véritable employeur ne vous demande jamais de payer pour obtenir un emploi.',detailSafetyTips:'Lire les conseils de sécurité',detailUnavailable:'Cette offre est indisponible',detailSearchJobs:'Rechercher des emplois',detailApply:'Postuler sur',detailOpenApplication:'Ouvrir le lien de candidature'},
de:{detailWhere:'Ort',detailPay:'Bezahlung',detailPosted:'Veröffentlicht',detailListedBy:'Anbieter',detailAbout:'Über diese Stelle',detailSummary:'Zusammenfassung',detailNoDescription:'Es wurde keine Beschreibung bereitgestellt.',detailShortSummary:'Diese Kurzbeschreibung stammt von',detailReadFull:'Lesen Sie vor der Bewerbung die vollständige Anzeige auf der Website.',detailContactDirect:'Sie kontaktieren den Arbeitgeber direkt.',detailLeaveSite:'Sie verlassen NextHorizon und öffnen die ursprüngliche Anzeige.',detailStaySafe:'Bleiben Sie sicher.',detailNeverPay:'Ein seriöser Arbeitgeber verlangt niemals Geld für eine Stelle.',detailSafetyTips:'Sicherheitshinweise lesen',detailUnavailable:'Diese Stelle ist nicht verfügbar',detailSearchJobs:'Jobs suchen',detailApply:'Bewerben über',detailOpenApplication:'Bewerbungslink öffnen'},
es:{detailWhere:'Lugar',detailPay:'Pago',detailPosted:'Publicado',detailListedBy:'Publicado por',detailAbout:'Sobre este empleo',detailSummary:'Resumen',detailNoDescription:'No se proporcionó ninguna descripción.',detailShortSummary:'Este es un breve resumen de',detailReadFull:'Lee la oferta completa en su sitio antes de solicitarla.',detailContactDirect:'Estás contactando directamente con el empleador.',detailLeaveSite:'Saldrás de NextHorizon para abrir la publicación original.',detailStaySafe:'Mantente seguro.',detailNeverPay:'Un empleador legítimo nunca te pide dinero para conseguir un trabajo.',detailSafetyTips:'Leer consejos de seguridad',detailUnavailable:'Este empleo no está disponible',detailSearchJobs:'Buscar empleos',detailApply:'Solicitar en',detailOpenApplication:'Abrir enlace de solicitud'},
pt:{detailWhere:'Local',detailPay:'Pagamento',detailPosted:'Publicado',detailListedBy:'Publicado por',detailAbout:'Sobre esta vaga',detailSummary:'Resumo',detailNoDescription:'Não foi fornecida uma descrição.',detailShortSummary:'Este é um breve resumo de',detailReadFull:'Leia o anúncio completo no site antes de se candidatar.',detailContactDirect:'Está a contactar diretamente o empregador.',detailLeaveSite:'Irá sair do NextHorizon para abrir o anúncio original.',detailStaySafe:'Mantenha-se seguro.',detailNeverPay:'Um empregador legítimo nunca pede dinheiro para oferecer um emprego.',detailSafetyTips:'Ler dicas de segurança',detailUnavailable:'Esta vaga não está disponível',detailSearchJobs:'Pesquisar empregos',detailApply:'Candidatar-se em',detailOpenApplication:'Abrir link de candidatura'},
ar:{detailWhere:'الموقع',detailPay:'الأجر',detailPosted:'تاريخ النشر',detailListedBy:'نُشر بواسطة',detailAbout:'حول هذه الوظيفة',detailSummary:'ملخص',detailNoDescription:'لم يتم تقديم وصف.',detailShortSummary:'هذا ملخص قصير من',detailReadFull:'اقرأ الإعلان الكامل على موقعهم قبل التقديم.',detailContactDirect:'أنت تتواصل مع صاحب العمل مباشرةً.',detailLeaveSite:'ستغادر NextHorizon للانتقال إلى الإعلان الأصلي.',detailStaySafe:'حافظ على سلامتك.',detailNeverPay:'صاحب العمل الحقيقي لا يطلب منك دفع المال للحصول على وظيفة.',detailSafetyTips:'اقرأ نصائح السلامة',detailUnavailable:'هذه الوظيفة غير متاحة',detailSearchJobs:'ابحث عن وظائف',detailApply:'قدّم عبر',detailOpenApplication:'افتح رابط التقديم'},
hi:{detailWhere:'स्थान',detailPay:'वेतन',detailPosted:'पोस्ट किया गया',detailListedBy:'सूचीबद्धकर्ता',detailAbout:'इस नौकरी के बारे में',detailSummary:'सारांश',detailNoDescription:'कोई विवरण उपलब्ध नहीं कराया गया।',detailShortSummary:'यह संक्षिप्त सारांश यहाँ से है:',detailReadFull:'आवेदन करने से पहले उनकी वेबसाइट पर पूरा विज्ञापन पढ़ें।',detailContactDirect:'आप सीधे नियोक्ता से संपर्क कर रहे हैं।',detailLeaveSite:'आप NextHorizon छोड़कर मूल नौकरी पोस्टिंग पर जाएँगे।',detailStaySafe:'सुरक्षित रहें।',detailNeverPay:'वास्तविक नियोक्ता नौकरी पाने के लिए आपसे पैसे नहीं माँगता।',detailSafetyTips:'सुरक्षा सुझाव पढ़ें',detailUnavailable:'यह नौकरी उपलब्ध नहीं है',detailSearchJobs:'नौकरियाँ खोजें',detailApply:'यहाँ आवेदन करें:',detailOpenApplication:'आवेदन लिंक खोलें'},
zh:{detailWhere:'工作地点',detailPay:'薪酬',detailPosted:'发布时间',detailListedBy:'发布方',detailAbout:'职位介绍',detailSummary:'摘要',detailNoDescription:'未提供职位描述。',detailShortSummary:'此内容为以下来源的简要摘要：',detailReadFull:'申请前请先阅读其网站上的完整职位信息。',detailContactDirect:'你正在直接联系雇主。',detailLeaveSite:'你将离开 NextHorizon 并前往原始招聘页面。',detailStaySafe:'注意安全。',detailNeverPay:'正规雇主不会要求你付费才能获得工作。',detailSafetyTips:'阅读安全提示',detailUnavailable:'此职位已不可用',detailSearchJobs:'搜索工作',detailApply:'前往申请：',detailOpenApplication:'打开申请链接'},
bn:{detailWhere:'কর্মস্থল',detailPay:'বেতন',detailPosted:'প্রকাশিত',detailListedBy:'প্রকাশক',detailAbout:'এই চাকরি সম্পর্কে',detailSummary:'সারাংশ',detailNoDescription:'কোনো বিবরণ দেওয়া হয়নি।',detailShortSummary:'এটি সংক্ষিপ্ত সারাংশ, উৎস:',detailReadFull:'আবেদন করার আগে তাদের ওয়েবসাইটে সম্পূর্ণ বিজ্ঞপ্তি পড়ুন।',detailContactDirect:'আপনি সরাসরি নিয়োগকর্তার সঙ্গে যোগাযোগ করছেন।',detailLeaveSite:'আপনি NextHorizon ছেড়ে মূল বিজ্ঞপ্তিতে যাবেন।',detailStaySafe:'সতর্ক থাকুন।',detailNeverPay:'প্রকৃত নিয়োগকর্তা চাকরি দেওয়ার জন্য কখনো টাকা চান না।',detailSafetyTips:'নিরাপত্তা পরামর্শ পড়ুন',detailUnavailable:'এই চাকরিটি পাওয়া যাচ্ছে না',detailSearchJobs:'চাকরি খুঁজুন',detailApply:'আবেদন করুন:',detailOpenApplication:'আবেদনের লিংক খুলুন'},
ur:{detailWhere:'مقام',detailPay:'تنخواہ',detailPosted:'شائع شدہ',detailListedBy:'درج کنندہ',detailAbout:'اس ملازمت کے بارے میں',detailSummary:'خلاصہ',detailNoDescription:'کوئی تفصیل فراہم نہیں کی گئی۔',detailShortSummary:'یہ مختصر خلاصہ یہاں سے ہے:',detailReadFull:'درخواست دینے سے پہلے ان کی ویب سائٹ پر مکمل اشتہار پڑھیں۔',detailContactDirect:'آپ براہِ راست آجر سے رابطہ کر رہے ہیں۔',detailLeaveSite:'آپ NextHorizon چھوڑ کر اصل اشتہار پر جائیں گے۔',detailStaySafe:'محفوظ رہیں۔',detailNeverPay:'حقیقی آجر ملازمت دینے کے لیے کبھی رقم نہیں مانگتا۔',detailSafetyTips:'حفاظتی مشورے پڑھیں',detailUnavailable:'یہ ملازمت دستیاب نہیں',detailSearchJobs:'ملازمتیں تلاش کریں',detailApply:'درخواست دیں:',detailOpenApplication:'درخواست کا لنک کھولیں'},
am:{detailWhere:'ቦታ',detailPay:'ክፍያ',detailPosted:'የተለጠፈበት',detailListedBy:'የዘረዘረው',detailAbout:'ስለዚህ ሥራ',detailSummary:'ማጠቃለያ',detailNoDescription:'ምንም መግለጫ አልተሰጠም።',detailShortSummary:'ይህ አጭር ማጠቃለያ ከዚህ ነው፦',detailReadFull:'ከማመልከትዎ በፊት ሙሉውን ማስታወቂያ በድረ-ገጻቸው ያንብቡ።',detailContactDirect:'ከአሰሪው ጋር በቀጥታ እየተገናኙ ነው።',detailLeaveSite:'NextHorizonን ትተው ወደ ዋናው ማስታወቂያ ይሄዳሉ።',detailStaySafe:'ደህንነትዎን ይጠብቁ።',detailNeverPay:'እውነተኛ አሰሪ ሥራ ለማግኘት ገንዘብ አይጠይቅም።',detailSafetyTips:'የደህንነት ምክሮችን ያንብቡ',detailUnavailable:'ይህ ሥራ አይገኝም',detailSearchJobs:'ሥራዎችን ይፈልጉ',detailApply:'በዚህ ያመልክቱ፦',detailOpenApplication:'የማመልከቻ ማገናኛን ይክፈቱ'},
ha:{detailWhere:'Wuri',detailPay:'Albashi',detailPosted:'An wallafa',detailListedBy:'Wanda ya wallafa',detailAbout:'Game da wannan aiki',detailSummary:'Taƙaitaccen bayani',detailNoDescription:'Ba a bayar da bayanin aiki ba.',detailShortSummary:'Wannan taƙaitaccen bayani daga',detailReadFull:'Karanta cikakken sanarwar a shafinsu kafin nema.',detailContactDirect:'Kana tuntuɓar mai ɗaukar aikin kai tsaye.',detailLeaveSite:'Za ka bar NextHorizon zuwa asalin sanarwar aikin.',detailStaySafe:'Kasance cikin tsaro.',detailNeverPay:'Mai ɗaukar aiki na gaskiya ba ya neman kuɗi don ba da aiki.',detailSafetyTips:'Karanta shawarwarin tsaro',detailUnavailable:'Ba a samun wannan aikin',detailSearchJobs:'Nemi ayyuka',detailApply:'Nema ta',detailOpenApplication:'Buɗe hanyar neman aiki'},
yo:{detailWhere:'Ibi',detailPay:'Owó iṣẹ́',detailPosted:'A tẹ̀ jáde',detailListedBy:'Ẹni tó tẹ̀ jáde',detailAbout:'Nípa iṣẹ́ yìí',detailSummary:'Àkótán',detailNoDescription:'A kò pèsè àpèjúwe kankan.',detailShortSummary:'Àkótán kúkúrú yìí wá láti ọ̀dọ̀',detailReadFull:'Ka ìkéde pípé lórí ojúlé wọn kí o tó béèrè.',detailContactDirect:'O ń bá agbanisíṣẹ́ sọ̀rọ̀ tààrà.',detailLeaveSite:'O máa kúrò ní NextHorizon sí ìkéde àtilẹ̀wá.',detailStaySafe:'Dáàbò bo ara rẹ.',detailNeverPay:'Agbanisíṣẹ́ gidi kì í béèrè owó kí o tó rí iṣẹ́.',detailSafetyTips:'Ka ìmọ̀ràn ààbò',detailUnavailable:'Iṣẹ́ yìí kò sí mọ́',detailSearchJobs:'Wá iṣẹ́',detailApply:'Bẹ̀rẹ̀ ní',detailOpenApplication:'Ṣí ọ̀nà ìbéèrè iṣẹ́'},
rw:{detailWhere:'Aho akazi kari',detailPay:'Umushahara',detailPosted:'Byatangajwe',detailListedBy:'Byashyizweho na',detailAbout:'Ibyerekeye aka kazi',detailSummary:'Incamake',detailNoDescription:'Nta bisobanuro byatanzwe.',detailShortSummary:'Iyi ni incamake ngufi yavuye kuri',detailReadFull:'Soma itangazo ryose ku rubuga rwabo mbere yo gusaba.',detailContactDirect:'Urimo kuvugana n’umukoresha mu buryo butaziguye.',detailLeaveSite:'Ugiye kuva kuri NextHorizon ujya ku itangazo ry’umwimerere.',detailStaySafe:'Gumana umutekano.',detailNeverPay:'Umukoresha w’ukuri ntagusaba amafaranga kugira ngo aguhe akazi.',detailSafetyTips:'Soma inama z’umutekano',detailUnavailable:'Aka kazi ntikakiboneka',detailSearchJobs:'Shakisha akazi',detailApply:'Saba ukoresheje',detailOpenApplication:'Fungura umurongo wo gusaba'},
so:{detailWhere:'Goobta',detailPay:'Mushahar',detailPosted:'La daabacay',detailListedBy:'Waxaa qoray',detailAbout:'Ku saabsan shaqadan',detailSummary:'Soo koobid',detailNoDescription:'Sharaxaad lama bixin.',detailShortSummary:'Tani waa soo koobid kooban oo ka timid',detailReadFull:'Akhri xayeysiiska oo dhan boggooda ka hor intaadan codsan.',detailContactDirect:'Waxaad si toos ah ula xiriiraysaa loo-shaqeeyaha.',detailLeaveSite:'Waxaad ka tagaysaa NextHorizon oo aad aadaysaa xayeysiiska asalka ah.',detailStaySafe:'Badbaado ku joog.',detailNeverPay:'Loo-shaqeeye dhab ah lacag kuguma weydiiyo si aad shaqo u hesho.',detailSafetyTips:'Akhri talooyinka badbaadada',detailUnavailable:'Shaqadan lama heli karo',detailSearchJobs:'Raadi shaqooyin',detailApply:'Ka codso',detailOpenApplication:'Fur xiriirka codsiga'}
};
for(const [code,words] of Object.entries(NH_DETAIL_WORDS))Object.assign(NH_UI[code],words);

const NH_SAFETY_DETAIL={
en:{safetyPayDetail:'A real employer does not charge for interviews, uniforms, training, visas or registration. If someone asks for money first, walk away.',safetyVerifyDetail:'Search the company name. Look for a real website, office address and reviews. Be careful with free email addresses pretending to be big companies.',safetyOfferDetail:'High pay for easy work, no interview, or messages saying “start today” are common scam warning signs.',safetyMeetDetail:'For casual jobs at someone’s home, tell a friend where you are going and who you are meeting. Agree on pay before you start.',safetyDocsDetail:'Share your ID, bank or M-Pesa details only after you have a real, verified contract. Never share your PIN or passwords.',safetyReportDetail:'If a job on NextHorizon looks like a scam, tell us so we can remove it. Report posts from other sites to those sites.',safetySourcesTitle:'Where jobs come from.',safetySourcesDetail:'NextHorizon shows listings from job boards and jobs posted directly by employers. We link to the original posting each time. We cannot check every listing, so use these tips on every application.'},
sw:{safetyPayDetail:'Mwajiri halisi hatozi pesa kwa mahojiano, sare, mafunzo, visa au usajili. Mtu akiomba pesa kwanza, ondoka.',safetyVerifyDetail:'Tafuta jina la kampuni. Angalia tovuti halisi, anwani ya ofisi na maoni. Jihadhari na barua pepe za bure zinazojifanya kampuni kubwa.',safetyOfferDetail:'Malipo makubwa kwa kazi rahisi, kutokuwepo kwa mahojiano au ujumbe wa “anza leo” ni ishara za utapeli.',safetyMeetDetail:'Kwa kazi za muda nyumbani kwa mtu, mwambie rafiki unakoenda na utakayekutana naye. Kubaliana kuhusu malipo kabla ya kuanza.',safetyDocsDetail:'Toa kitambulisho au taarifa za benki/M-Pesa baada tu ya kupata mkataba halisi uliothibitishwa. Usitoe PIN au nywila.',safetyReportDetail:'Ukiona tangazo la utapeli kwenye NextHorizon, tujulishe tuliondoe. Ripoti matangazo ya tovuti nyingine kwa tovuti hizo.',safetySourcesTitle:'Kazi zinatoka wapi.',safetySourcesDetail:'NextHorizon huonyesha matangazo kutoka tovuti za ajira na kazi zilizowekwa moja kwa moja na waajiri. Tunaunganisha tangazo asili. Hatuwezi kuthibitisha kila tangazo, kwa hivyo tumia vidokezo hivi kila unapotuma ombi.'},
fr:{safetyPayDetail:'Un employeur sérieux ne facture ni entretien, ni uniforme, ni formation, ni visa, ni inscription. Si quelqu’un demande de l’argent d’abord, partez.',safetyVerifyDetail:'Recherchez le nom de l’entreprise. Vérifiez son site, son adresse et les avis. Méfiez-vous des adresses e-mail gratuites qui imitent de grandes entreprises.',safetyOfferDetail:'Un salaire élevé pour un travail facile, aucune entrevue ou un message « commencez aujourd’hui » sont des signaux d’alerte.',safetyMeetDetail:'Pour un travail occasionnel chez quelqu’un, informez un proche du lieu et de la personne rencontrée. Convenez du salaire avant de commencer.',safetyDocsDetail:'Ne partagez votre pièce d’identité ou vos coordonnées bancaires qu’après un contrat vérifié. Ne communiquez jamais votre code PIN ni vos mots de passe.',safetyReportDetail:'Signalez-nous toute offre suspecte sur NextHorizon afin que nous puissions la retirer. Signalez les annonces externes sur leurs sites respectifs.',safetySourcesTitle:'Origine des offres.',safetySourcesDetail:'NextHorizon affiche des offres provenant de sites d’emploi et des annonces publiées directement par les employeurs. Nous renvoyons à l’annonce originale. Nous ne pouvons pas vérifier chaque offre : appliquez ces conseils à chaque candidature.'},
de:{safetyPayDetail:'Ein seriöser Arbeitgeber verlangt keine Gebühren für Gespräche, Uniformen, Schulungen, Visa oder Registrierung. Wer zuerst Geld fordert, ist zu meiden.',safetyVerifyDetail:'Suchen Sie nach dem Firmennamen. Prüfen Sie Website, Geschäftsadresse und Bewertungen. Seien Sie vorsichtig bei kostenlosen E-Mail-Adressen, die große Unternehmen imitieren.',safetyOfferDetail:'Hohe Bezahlung für einfache Arbeit, kein Vorstellungsgespräch oder „heute anfangen“ sind typische Warnzeichen für Betrug.',safetyMeetDetail:'Informieren Sie bei Gelegenheitsarbeit in fremden Wohnungen eine Vertrauensperson über Ort und Kontakt. Vereinbaren Sie den Lohn vor Arbeitsbeginn.',safetyDocsDetail:'Geben Sie Ausweis- oder Bankdaten erst nach einem echten, geprüften Vertrag weiter. PIN und Passwörter bleiben geheim.',safetyReportDetail:'Melden Sie verdächtige NextHorizon-Anzeigen, damit wir sie entfernen können. Externe Anzeigen melden Sie bitte auf der jeweiligen Website.',safetySourcesTitle:'Woher die Stellen kommen.',safetySourcesDetail:'NextHorizon zeigt Stellen von Jobbörsen und direkt von Arbeitgebern veröffentlichte Anzeigen. Wir verlinken jeweils zum Original. Da wir nicht jede Anzeige prüfen können, beachten Sie diese Hinweise bei jeder Bewerbung.'},
es:{safetyPayDetail:'Un empleador legítimo no cobra por entrevistas, uniformes, formación, visados ni registros. Si alguien pide dinero primero, aléjate.',safetyVerifyDetail:'Busca el nombre de la empresa. Comprueba su sitio web, dirección y opiniones. Desconfía de correos gratuitos que se hacen pasar por grandes empresas.',safetyOfferDetail:'Un sueldo alto por tareas fáciles, ninguna entrevista o mensajes de «empieza hoy» son señales habituales de estafa.',safetyMeetDetail:'Para trabajos ocasionales en una casa, informa a alguien de confianza dónde vas y con quién te reunirás. Acuerda el pago antes de empezar.',safetyDocsDetail:'Comparte tu documento o datos bancarios/M-Pesa solo después de verificar un contrato real. Nunca compartas tu PIN ni contraseñas.',safetyReportDetail:'Avísanos si una oferta de NextHorizon parece fraudulenta para poder retirarla. Denuncia las ofertas externas en sus propios sitios.',safetySourcesTitle:'De dónde proceden las ofertas.',safetySourcesDetail:'NextHorizon muestra ofertas de portales de empleo y publicaciones directas de empleadores. Enlazamos al anuncio original. No podemos verificar cada oferta; aplica estos consejos siempre.'},
pt:{safetyPayDetail:'Um empregador legítimo não cobra por entrevistas, uniformes, formação, vistos ou registos. Se alguém pedir dinheiro primeiro, afaste-se.',safetyVerifyDetail:'Pesquise o nome da empresa. Verifique o site, a morada e as avaliações. Desconfie de endereços de e-mail gratuitos que imitam grandes empresas.',safetyOfferDetail:'Salário elevado por trabalho fácil, ausência de entrevista ou mensagens como «comece hoje» são sinais comuns de fraude.',safetyMeetDetail:'Para trabalhos ocasionais em casa de alguém, informe uma pessoa de confiança sobre o local e a pessoa que vai encontrar. Combine o pagamento antes de começar.',safetyDocsDetail:'Partilhe documentos ou dados bancários/M-Pesa apenas depois de confirmar um contrato verdadeiro. Nunca partilhe o PIN ou palavras-passe.',safetyReportDetail:'Avise-nos se uma oferta no NextHorizon parecer fraudulenta para podermos removê-la. Denuncie ofertas externas nos respetivos sites.',safetySourcesTitle:'De onde vêm as ofertas.',safetySourcesDetail:'O NextHorizon apresenta anúncios de portais de emprego e publicações diretas de empregadores. Ligamos sempre ao anúncio original. Não podemos verificar todas as ofertas; use estes conselhos em cada candidatura.'},
ar:{safetyPayDetail:'لا يفرض صاحب العمل الحقيقي رسومًا للمقابلات أو الزي أو التدريب أو التأشيرة أو التسجيل. إذا طلب أحدهم المال أولًا، ابتعد.',safetyVerifyDetail:'ابحث عن اسم الشركة وتحقق من موقعها وعنوان مكتبها والتقييمات. احذر عناوين البريد المجانية التي تنتحل اسم شركات كبيرة.',safetyOfferDetail:'الأجر المرتفع مقابل عمل سهل، أو عدم وجود مقابلة، أو رسائل «ابدأ اليوم» علامات شائعة للاحتيال.',safetyMeetDetail:'للعمل المؤقت في منزل شخص ما، أخبر صديقًا بالمكان وبالشخص الذي ستقابله. اتفق على الأجر قبل البدء.',safetyDocsDetail:'لا تشارك هويتك أو بيانات البنك أو M-Pesa إلا بعد عقد حقيقي تم التحقق منه. لا تشارك رقم PIN أو كلمات المرور مطلقًا.',safetyReportDetail:'أبلغنا عن أي إعلان مشبوه على NextHorizon لنتمكن من إزالته. أبلغ عن إعلانات المواقع الأخرى لديها مباشرة.',safetySourcesTitle:'مصادر الوظائف.',safetySourcesDetail:'يعرض NextHorizon وظائف من منصات التوظيف وإعلانات ينشرها أصحاب العمل مباشرة. نربطك بالإعلان الأصلي. لا يمكننا التحقق من كل إعلان، لذا اتبع هذه النصائح عند كل تقديم.'},
hi:{safetyPayDetail:'वास्तविक नियोक्ता साक्षात्कार, वर्दी, प्रशिक्षण, वीज़ा या पंजीकरण के लिए शुल्क नहीं लेता। कोई पहले पैसे माँगे तो वहाँ से हट जाएँ।',safetyVerifyDetail:'कंपनी का नाम खोजें। उसकी असली वेबसाइट, कार्यालय का पता और समीक्षाएँ देखें। बड़ी कंपनियों का रूप धारण करने वाले मुफ़्त ईमेल पतों से सावधान रहें।',safetyOfferDetail:'आसान काम के लिए बहुत अधिक वेतन, बिना साक्षात्कार या “आज ही शुरू करें” संदेश धोखाधड़ी के संकेत हैं।',safetyMeetDetail:'किसी के घर पर अस्थायी काम के लिए मित्र को बताएँ कि आप कहाँ और किससे मिलने जा रहे हैं। काम शुरू करने से पहले भुगतान तय करें।',safetyDocsDetail:'असली और सत्यापित अनुबंध मिलने के बाद ही पहचान या बैंक/M-Pesa विवरण साझा करें। PIN और पासवर्ड कभी न दें।',safetyReportDetail:'NextHorizon पर संदिग्ध नौकरी दिखे तो हमें बताएँ ताकि हम उसे हटा सकें। अन्य वेबसाइटों की पोस्ट की रिपोर्ट वहीं करें।',safetySourcesTitle:'नौकरियाँ कहाँ से आती हैं।',safetySourcesDetail:'NextHorizon नौकरी पोर्टलों और नियोक्ताओं द्वारा सीधे पोस्ट की गई नौकरियाँ दिखाता है। हम मूल पोस्ट का लिंक देते हैं। हर सूची की जाँच संभव नहीं, इसलिए हर आवेदन में इन सुझावों का पालन करें।'},
zh:{safetyPayDetail:'正规雇主不会收取面试、制服、培训、签证或注册费用。如果有人先要钱，请立即离开。',safetyVerifyDetail:'搜索公司名称，核实其官方网站、办公地址和评价。谨防冒充大公司的免费邮箱地址。',safetyOfferDetail:'轻松工作却高薪、无需面试或要求“今天就开始”的信息，都是常见诈骗警示。',safetyMeetDetail:'去别人家做临时工作时，告诉朋友你的去向和会面对象。开始工作前先谈妥报酬。',safetyDocsDetail:'只有在确认真实合同后才分享身份证件或银行/M-Pesa 信息。切勿透露 PIN 或密码。',safetyReportDetail:'如果 NextHorizon 上的职位疑似诈骗，请告诉我们以便移除。其他网站的职位请向对应网站举报。',safetySourcesTitle:'职位信息来源。',safetySourcesDetail:'NextHorizon 汇集招聘网站和雇主直接发布的职位，并链接至原始招聘信息。我们无法核查每条信息，请在每次申请时都遵循这些安全建议。'},
bn:{safetyPayDetail:'প্রকৃত নিয়োগকর্তা সাক্ষাৎকার, ইউনিফর্ম, প্রশিক্ষণ, ভিসা বা নিবন্ধনের জন্য টাকা নেন না। কেউ আগে টাকা চাইলে সরে যান।',safetyVerifyDetail:'কোম্পানির নাম খুঁজুন। আসল ওয়েবসাইট, অফিসের ঠিকানা ও পর্যালোচনা দেখুন। বড় কোম্পানির পরিচয় দেওয়া বিনামূল্যের ইমেইল থেকে সতর্ক থাকুন।',safetyOfferDetail:'সহজ কাজের জন্য বেশি বেতন, সাক্ষাৎকার ছাড়া নিয়োগ বা “আজই শুরু করুন” বার্তা প্রতারণার লক্ষণ।',safetyMeetDetail:'কারও বাড়িতে অস্থায়ী কাজের জন্য কোথায় যাচ্ছেন এবং কার সঙ্গে দেখা করবেন তা বন্ধুকে জানান। কাজ শুরুর আগে পারিশ্রমিক ঠিক করুন।',safetyDocsDetail:'যাচাইকৃত প্রকৃত চুক্তির পরেই পরিচয়পত্র বা ব্যাংক/M-Pesa তথ্য দিন। PIN বা পাসওয়ার্ড কখনো দেবেন না।',safetyReportDetail:'NextHorizon-এ সন্দেহজনক চাকরি দেখলে আমাদের জানান, আমরা সরিয়ে দেব। অন্য সাইটের বিজ্ঞপ্তি সেই সাইটেই রিপোর্ট করুন।',safetySourcesTitle:'চাকরির উৎস।',safetySourcesDetail:'NextHorizon চাকরির সাইট এবং নিয়োগকর্তাদের সরাসরি প্রকাশিত বিজ্ঞপ্তি দেখায়। আমরা মূল বিজ্ঞপ্তির লিংক দিই। সব বিজ্ঞপ্তি যাচাই করা সম্ভব নয়, তাই প্রতিটি আবেদনে এই পরামর্শ অনুসরণ করুন।'},
ur:{safetyPayDetail:'حقیقی آجر انٹرویو، یونیفارم، تربیت، ویزا یا رجسٹریشن کے لیے رقم نہیں لیتا۔ اگر کوئی پہلے پیسے مانگے تو وہاں سے چلے جائیں۔',safetyVerifyDetail:'کمپنی کا نام تلاش کریں۔ اس کی اصل ویب سائٹ، دفتر کا پتہ اور جائزے دیکھیں۔ بڑی کمپنیوں کی نقل کرنے والے مفت ای میل پتوں سے محتاط رہیں۔',safetyOfferDetail:'آسان کام کے لیے زیادہ تنخواہ، انٹرویو کے بغیر ملازمت یا “آج ہی شروع کریں” جیسے پیغامات دھوکے کی نشانیاں ہیں۔',safetyMeetDetail:'کسی کے گھر عارضی کام کے لیے جائیں تو دوست کو بتائیں کہ کہاں اور کس سے مل رہے ہیں۔ کام شروع کرنے سے پہلے اجرت طے کریں۔',safetyDocsDetail:'شناختی یا بینک/M-Pesa معلومات صرف تصدیق شدہ حقیقی معاہدے کے بعد دیں۔ PIN یا پاس ورڈ کبھی نہ دیں۔',safetyReportDetail:'NextHorizon پر مشکوک ملازمت دیکھیں تو ہمیں بتائیں تاکہ اسے ہٹایا جا سکے۔ دوسری ویب سائٹس کی پوسٹس وہیں رپورٹ کریں۔',safetySourcesTitle:'ملازمتوں کے ذرائع۔',safetySourcesDetail:'NextHorizon جاب بورڈز اور آجروں کی براہِ راست پوسٹس دکھاتا ہے اور اصل اشتہار سے جوڑتا ہے۔ ہم ہر اشتہار کی جانچ نہیں کر سکتے، اس لیے ہر درخواست میں ان ہدایات پر عمل کریں۔'},
am:{safetyPayDetail:'እውነተኛ አሰሪ ለቃለ መጠይቅ፣ ዩኒፎርም፣ ስልጠና፣ ቪዛ ወይም ምዝገባ ክፍያ አይጠይቅም። መጀመሪያ ገንዘብ ከጠየቁ ይራቁ።',safetyVerifyDetail:'የኩባንያውን ስም ይፈልጉ። እውነተኛ ድረ-ገጽ፣ የቢሮ አድራሻ እና ግምገማዎችን ያረጋግጡ። ትላልቅ ኩባንያዎችን የሚመስሉ ነፃ ኢሜይሎችን ይጠንቀቁ።',safetyOfferDetail:'ለቀላል ሥራ ከፍተኛ ክፍያ፣ ያለ ቃለ መጠይቅ ቅጥር ወይም “ዛሬ ጀምር” የሚሉ መልዕክቶች የማጭበርበር ምልክቶች ናቸው።',safetyMeetDetail:'በሌላ ሰው ቤት ጊዜያዊ ሥራ ሲሰሩ ወዳጅዎን የት እንደሚሄዱና ማንን እንደሚያገኙ ይንገሩ። ከመጀመርዎ በፊት ክፍያውን ይስማሙ።',safetyDocsDetail:'እውነተኛ እና የተረጋገጠ ውል ካገኙ በኋላ ብቻ መታወቂያ ወይም የባንክ መረጃ ያጋሩ። PIN ወይም የይለፍ ቃል ፈጽሞ አያጋሩ።',safetyReportDetail:'በNextHorizon ላይ አጠራጣሪ ሥራ ካዩ እንድናስወግደው ያሳውቁን። የሌሎች ድረ-ገጾችን ማስታወቂያ በዚያው ድረ-ገጽ ያሳውቁ።',safetySourcesTitle:'ሥራዎች ከየት ይመጣሉ።',safetySourcesDetail:'NextHorizon ከሥራ መፈለጊያ ድረ-ገጾች እና ከአሰሪዎች በቀጥታ የተለጠፉ ማስታወቂያዎችን ያሳያል። ወደ ዋናው ማስታወቂያ እናገናኛለን። ሁሉንም ማረጋገጥ አንችልም፣ ስለዚህ ሁልጊዜ እነዚህን ምክሮች ይከተሉ።'},
ha:{safetyPayDetail:'Mai ɗaukar aiki na gaskiya ba ya karɓar kuɗin hira, kaya, horo, biza ko rajista. Idan wani ya nemi kuɗi tun farko, ka ƙi.',safetyVerifyDetail:'Nemi sunan kamfanin. Duba sahihin shafi, adireshin ofis da ra’ayoyin mutane. Yi hattara da imel na kyauta masu kwaikwayon manyan kamfanoni.',safetyOfferDetail:'Babban albashi don aiki mai sauƙi, babu hira, ko saƙon “fara yau” alamun zamba ne.',safetyMeetDetail:'Idan za ka yi aiki a gidan wani, gaya wa aboki inda za ka je da wanda za ka haɗu da shi. Ku amince da albashi kafin farawa.',safetyDocsDetail:'Ka bayar da bayanan shaida ko banki/M-Pesa bayan ingantaccen kwangila kawai. Kada ka taɓa bayar da PIN ko kalmar sirri.',safetyReportDetail:'Idan ka ga aikin bogi a NextHorizon, sanar da mu mu cire shi. Kai rahoton sanarwar wasu shafuka a shafukan nasu.',safetySourcesTitle:'Inda ayyuka ke fitowa.',safetySourcesDetail:'NextHorizon yana nuna ayyukan daga shafukan neman aiki da waɗanda masu ɗaukar aiki suka wallafa kai tsaye. Muna haɗa ka da asalin sanarwar. Ba za mu iya bincika duka ba, don haka bi waɗannan shawarwari a kowane nema.'},
yo:{safetyPayDetail:'Agbanisíṣẹ́ gidi kì í gba owó fún ìfọ̀rọ̀wánilẹ́nuwò, aṣọ iṣẹ́, ìkẹ́kọ̀ọ́, fisa tàbí ìforúkọsílẹ̀. Bí ẹnikẹ́ni bá kọ́kọ́ béèrè owó, kúrò níbẹ̀.',safetyVerifyDetail:'Ṣàwárí orúkọ ilé-iṣẹ́ náà. Wo ojúlé gidi, àdírẹ́sì ọ́fíìsì àti àgbéyẹ̀wò. Ṣọ́ra fún àwọn ímeèlì ọ̀fẹ́ tó ń ṣe bí ilé-iṣẹ́ ńlá.',safetyOfferDetail:'Owó oṣù gíga fún iṣẹ́ rọrùn, àìsí ìfọ̀rọ̀wánilẹ́nuwò tàbí ìránṣẹ́ “bẹ̀rẹ̀ lónìí” jẹ́ àmì jìbìtì.',safetyMeetDetail:'Fún iṣẹ́ àkókò díẹ̀ ní ilé ẹlòmíràn, sọ fún ọ̀rẹ́ ibi tí o ń lọ àti ẹni tí o máa pàdé. Ẹ gbà lórí owó kí o tó bẹ̀rẹ̀.',safetyDocsDetail:'Pín ìwé ìdánimọ̀ tàbí àlàyé báńkì/M-Pesa lẹ́yìn tí o bá ti rí àdéhùn gidi tí a ti jẹ́rìí. Má ṣe pín PIN tàbí ọ̀rọ̀ aṣínà.',safetyReportDetail:'Bí iṣẹ́ kan lórí NextHorizon bá dà bí jìbìtì, sọ fún wa kí a lè yọ ọ́ kúrò. Ròyìn àwọn ìkéde ojúlé mìíràn sí ojúlé wọn.',safetySourcesTitle:'Ibi tí àwọn iṣẹ́ ti ń wá.',safetySourcesDetail:'NextHorizon ń fi àwọn iṣẹ́ láti ojúlé iṣẹ́ àti àwọn tí agbanisíṣẹ́ tẹ̀ jáde hàn. A so ọ́ mọ́ ìkéde àtilẹ̀wá. A kò lè ṣàyẹ̀wò gbogbo wọn, nítorí náà tẹ̀lé ìmọ̀ràn wọ̀nyí ní gbogbo ìgbà.'},
rw:{safetyPayDetail:'Umukoresha nyawe ntasaba amafaranga y’ikiganiro, imyenda y’akazi, amahugurwa, visa cyangwa kwiyandikisha. Nagusaba amafaranga mbere, wivaneho.',safetyVerifyDetail:'Shakisha izina ry’ikigo. Reba urubuga rwacyo, aderesi y’ibiro n’ibitekerezo by’abandi. Witondere imeri z’ubuntu zigana ibigo bikomeye.',safetyOfferDetail:'Umushahara munini ku kazi koroshye, kutagira ikiganiro cyangwa ubutumwa bugira buti “tangira uyu munsi” ni ibimenyetso by’uburiganya.',safetyMeetDetail:'Ku kazi ko mu rugo rw’undi muntu, bwira inshuti aho ugiye n’uwo ugiye guhura na we. Mwumvikane ku mushahara mbere yo gutangira.',safetyDocsDetail:'Tanga indangamuntu cyangwa amakuru ya banki/M-Pesa ari uko ufite amasezerano nyayo yagenzuwe. Ntuzigere utanga PIN cyangwa ijambo ry’ibanga.',safetyReportDetail:'Nubona akazi gakekwa kuri NextHorizon, tubwire tugakuraho. Amatangazo yo ku zindi mbuga uyamenyeshe izo mbuga.',safetySourcesTitle:'Aho akazi gaturuka.',safetySourcesDetail:'NextHorizon yerekana amatangazo yo ku mbuga z’akazi n’ayo abakoresha bashyiraho ubwabo. Tuguhuza n’itangazo ry’umwimerere. Ntitubasha kugenzura yose, bityo kurikiza izi nama igihe cyose usaba akazi.'},
so:{safetyPayDetail:'Loo-shaqeeye dhab ah lacag kama qaado wareysiga, lebiska, tababarka, fiisaha ama diiwaangelinta. Haddii lacag lagaa dalbado marka hore, ka tag.',safetyVerifyDetail:'Raadi magaca shirkadda. Hubi boggeeda rasmiga ah, cinwaanka xafiiska iyo faallooyinka. Ka digtoonow iimayllo bilaash ah oo iska dhigaya shirkado waaweyn.',safetyOfferDetail:'Mushahar badan oo shaqo fudud ah, wareysi la’aan ama farriimo leh “maanta bilow” waa calaamado khiyaano.',safetyMeetDetail:'Shaqo ku meel gaar ah oo guri qof kale ah, saaxiib u sheeg meesha aad aadayso iyo qofka aad la kulmayso. Mushaharka ku heshiiya ka hor bilowga.',safetyDocsDetail:'La wadaag aqoonsiga ama xogta bangiga/M-Pesa kaddib marka heshiis dhab ah la xaqiijiyo. Waligaa ha bixin PIN ama furaha sirta ah.',safetyReportDetail:'Haddii shaqo ku taal NextHorizon ay u muuqato khiyaano, noo sheeg si aan uga saarno. Shaqooyinka bogagga kale uga warran bogaggaas.',safetySourcesTitle:'Meesha shaqooyinku ka yimaadaan.',safetySourcesDetail:'NextHorizon wuxuu muujiyaa shaqooyin ka yimaada bogagga shaqooyinka iyo kuwa loo-shaqeeyayaashu si toos ah u soo geliyaan. Waxaan ku xireynaa xayeysiiska asalka ah. Dhammaan ma xaqiijin karno, sidaas darteed raac talooyinkan mar kasta.'}
};
for(const [code,words] of Object.entries(NH_SAFETY_DETAIL))Object.assign(NH_UI[code],words);

const NH_TIME_WORDS={
en:{today:'Today',yesterday:'Yesterday',daysAgo:'days ago',monthAgo:'1 month ago',monthsAgo:'months ago'},
sw:{today:'Leo',yesterday:'Jana',daysAgo:'siku zilizopita',monthAgo:'mwezi 1 uliopita',monthsAgo:'miezi iliyopita'},
fr:{today:'Aujourd’hui',yesterday:'Hier',daysAgo:'jours auparavant',monthAgo:'Il y a 1 mois',monthsAgo:'mois auparavant'},
de:{today:'Heute',yesterday:'Gestern',daysAgo:'Tage zuvor',monthAgo:'vor 1 Monat',monthsAgo:'Monate zuvor'},
es:{today:'Hoy',yesterday:'Ayer',daysAgo:'días atrás',monthAgo:'hace 1 mes',monthsAgo:'meses atrás'},
pt:{today:'Hoje',yesterday:'Ontem',daysAgo:'dias atrás',monthAgo:'há 1 mês',monthsAgo:'meses atrás'},
ar:{today:'اليوم',yesterday:'أمس',daysAgo:'أيام مضت',monthAgo:'قبل شهر واحد',monthsAgo:'أشهر مضت'},
hi:{today:'आज',yesterday:'कल',daysAgo:'दिन पहले',monthAgo:'1 महीने पहले',monthsAgo:'महीने पहले'},
zh:{today:'今天',yesterday:'昨天',daysAgo:'天前',monthAgo:'1个月前',monthsAgo:'个月前'},
bn:{today:'আজ',yesterday:'গতকাল',daysAgo:'দিন আগে',monthAgo:'১ মাস আগে',monthsAgo:'মাস আগে'},
ur:{today:'آج',yesterday:'کل',daysAgo:'دن پہلے',monthAgo:'1 ماہ پہلے',monthsAgo:'ماہ پہلے'},
am:{today:'ዛሬ',yesterday:'ትናንት',daysAgo:'ቀናት በፊት',monthAgo:'ከ1 ወር በፊት',monthsAgo:'ወራት በፊት'},
ha:{today:'Yau',yesterday:'Jiya',daysAgo:'kwanaki da suka wuce',monthAgo:'wata 1 da ya wuce',monthsAgo:'watanni da suka wuce'},
yo:{today:'Lónìí',yesterday:'Àná',daysAgo:'ọjọ́ sẹ́yìn',monthAgo:'oṣù 1 sẹ́yìn',monthsAgo:'oṣù sẹ́yìn'},
rw:{today:'Uyu munsi',yesterday:'Ejo',daysAgo:'iminsi ishize',monthAgo:'ukwezi 1 gushize',monthsAgo:'amezi ashize'},
so:{today:'Maanta',yesterday:'Shalay',daysAgo:'maalmood ka hor',monthAgo:'1 bilood ka hor',monthsAgo:'bilood ka hor'}
};
for(const [code,words] of Object.entries(NH_TIME_WORDS))Object.assign(NH_UI[code],words);












const NH_POST_FORM_WORDS={
  "en": {
    "postIntro": "Hiring locally or online? Describe the work and how applicants can reach you.",
    "employerName": "Your name or business",
    "occupation": "Occupation / worker needed",
    "occupationHint": "Use a familiar job title so workers can find this post.",
    "employerType": "Who is hiring?",
    "individualEmployer": "Individual employer",
    "householdEmployer": "Household or family",
    "smallBusiness": "Small business or shop",
    "companyEmployer": "Company",
    "recruitmentAgency": "Recruitment agency",
    "communityOrg": "Community organisation",
    "chooseOne": "Choose one",
    "partTime": "Part-time",
    "fullTime": "Full-time",
    "payLabel": "Pay (optional)",
    "payHint": "Include the amount and pay period where possible.",
    "jobDescription": "What does the work involve?",
    "descriptionHint": "Describe the tasks, schedule, useful skills and expected start date.",
    "howApply": "How should people apply?",
    "privacyNotice": "Your contact details will be visible to people viewing this post. Never ask applicants to pay to apply.",
    "characters": "{count} of 2000 characters"
  },
  "sw": {
    "postIntro": "Unaajiri eneo lako au mtandaoni? Eleza kazi na jinsi waombaji wanaweza kukufikia.",
    "employerName": "Jina lako au biashara",
    "occupation": "Kazi / mfanyakazi unayehitaji",
    "occupationHint": "Tumia jina la kazi linalojulikana ili watu waweze kupata tangazo hili.",
    "employerType": "Nani anaajiri?",
    "individualEmployer": "Mwajiri binafsi",
    "householdEmployer": "Kaya au familia",
    "smallBusiness": "Biashara ndogo au duka",
    "companyEmployer": "Kampuni",
    "recruitmentAgency": "Wakala wa ajira",
    "communityOrg": "Shirika la jamii",
    "chooseOne": "Chagua moja",
    "partTime": "Muda wa sehemu",
    "fullTime": "Muda wote",
    "payLabel": "Malipo (hiari)",
    "payHint": "Ikiwezekana, taja kiasi na kipindi cha malipo.",
    "jobDescription": "Kazi inahusisha nini?",
    "descriptionHint": "Eleza majukumu, ratiba, ujuzi unaohitajika na tarehe ya kuanza.",
    "howApply": "Watu waombeje?",
    "privacyNotice": "Maelezo yako ya mawasiliano yataonekana kwa wanaofungua tangazo hili. Usiwaombe waombaji pesa ili waombe kazi.",
    "characters": "Herufi {count} kati ya 2000"
  },
  "fr": {
    "postIntro": "Vous recrutez localement ou en ligne ? Décrivez le travail et indiquez comment vous contacter.",
    "employerName": "Votre nom ou entreprise",
    "occupation": "Métier / personne recherchée",
    "occupationHint": "Utilisez un intitulé courant pour faciliter la recherche.",
    "employerType": "Qui recrute ?",
    "individualEmployer": "Particulier",
    "householdEmployer": "Ménage ou famille",
    "smallBusiness": "Petite entreprise ou commerce",
    "companyEmployer": "Entreprise",
    "recruitmentAgency": "Agence de recrutement",
    "communityOrg": "Organisation communautaire",
    "chooseOne": "Choisir",
    "partTime": "Temps partiel",
    "fullTime": "Temps plein",
    "payLabel": "Rémunération (facultatif)",
    "payHint": "Indiquez si possible le montant et la période de paiement.",
    "jobDescription": "En quoi consiste le travail ?",
    "descriptionHint": "Décrivez les tâches, les horaires, les compétences utiles et la date de début.",
    "howApply": "Comment postuler ?",
    "privacyNotice": "Vos coordonnées seront visibles par les personnes qui consultent cette annonce. Ne demandez jamais de frais aux candidats.",
    "characters": "{count} caractères sur 2000"
  },
  "de": {
    "postIntro": "Sie suchen lokal oder online Mitarbeitende? Beschreiben Sie die Arbeit und Ihre Kontaktmöglichkeit.",
    "employerName": "Ihr Name oder Unternehmen",
    "occupation": "Beruf / gesuchte Arbeitskraft",
    "occupationHint": "Verwenden Sie eine geläufige Berufsbezeichnung.",
    "employerType": "Wer stellt ein?",
    "individualEmployer": "Privatperson",
    "householdEmployer": "Haushalt oder Familie",
    "smallBusiness": "Kleinunternehmen oder Geschäft",
    "companyEmployer": "Unternehmen",
    "recruitmentAgency": "Personalvermittlung",
    "communityOrg": "Gemeinnützige Organisation",
    "chooseOne": "Bitte wählen",
    "partTime": "Teilzeit",
    "fullTime": "Vollzeit",
    "payLabel": "Bezahlung (optional)",
    "payHint": "Nennen Sie nach Möglichkeit Betrag und Zahlungszeitraum.",
    "jobDescription": "Worum geht es bei der Arbeit?",
    "descriptionHint": "Beschreiben Sie Aufgaben, Arbeitszeiten, hilfreiche Fähigkeiten und Starttermin.",
    "howApply": "Wie können sich Interessierte bewerben?",
    "privacyNotice": "Ihre Kontaktdaten sind für Besucher dieser Anzeige sichtbar. Verlangen Sie niemals Geld für eine Bewerbung.",
    "characters": "{count} von 2000 Zeichen"
  },
  "es": {
    "postIntro": "¿Contratas en tu zona o por internet? Describe el trabajo y cómo pueden contactarte.",
    "employerName": "Tu nombre o negocio",
    "occupation": "Ocupación / persona que necesitas",
    "occupationHint": "Usa un nombre de puesto habitual para que puedan encontrar el anuncio.",
    "employerType": "¿Quién contrata?",
    "individualEmployer": "Empleador particular",
    "householdEmployer": "Hogar o familia",
    "smallBusiness": "Pequeño negocio o tienda",
    "companyEmployer": "Empresa",
    "recruitmentAgency": "Agencia de empleo",
    "communityOrg": "Organización comunitaria",
    "chooseOne": "Elige una opción",
    "partTime": "Media jornada",
    "fullTime": "Jornada completa",
    "payLabel": "Pago (opcional)",
    "payHint": "Indica el importe y el periodo de pago si es posible.",
    "jobDescription": "¿En qué consiste el trabajo?",
    "descriptionHint": "Describe las tareas, el horario, las habilidades útiles y la fecha de inicio.",
    "howApply": "¿Cómo pueden postularse?",
    "privacyNotice": "Tus datos de contacto serán visibles para quienes abran el anuncio. Nunca cobres por postularse.",
    "characters": "{count} de 2000 caracteres"
  },
  "pt": {
    "postIntro": "Está a contratar localmente ou online? Descreva o trabalho e como entrar em contacto.",
    "employerName": "O seu nome ou negócio",
    "occupation": "Ocupação / pessoa pretendida",
    "occupationHint": "Use um título de função comum para facilitar a pesquisa.",
    "employerType": "Quem está a contratar?",
    "individualEmployer": "Empregador particular",
    "householdEmployer": "Casa ou família",
    "smallBusiness": "Pequena empresa ou loja",
    "companyEmployer": "Empresa",
    "recruitmentAgency": "Agência de recrutamento",
    "communityOrg": "Organização comunitária",
    "chooseOne": "Escolha uma opção",
    "partTime": "Tempo parcial",
    "fullTime": "Tempo inteiro",
    "payLabel": "Pagamento (opcional)",
    "payHint": "Indique, se possível, o valor e a periodicidade do pagamento.",
    "jobDescription": "Em que consiste o trabalho?",
    "descriptionHint": "Descreva tarefas, horário, competências úteis e data prevista de início.",
    "howApply": "Como podem candidatar-se?",
    "privacyNotice": "Os seus contactos serão visíveis para quem abrir o anúncio. Nunca cobre aos candidatos para se candidatarem.",
    "characters": "{count} de 2000 caracteres"
  },
  "ar": {
    "postIntro": "هل توظف محليًا أو عبر الإنترنت؟ صف العمل وكيفية التواصل معك.",
    "employerName": "اسمك أو اسم نشاطك التجاري",
    "occupation": "المهنة / العامل المطلوب",
    "occupationHint": "استخدم مسمى وظيفيًا شائعًا ليسهل العثور على الإعلان.",
    "employerType": "من جهة التوظيف؟",
    "individualEmployer": "صاحب عمل فردي",
    "householdEmployer": "أسرة أو منزل",
    "smallBusiness": "مشروع صغير أو متجر",
    "companyEmployer": "شركة",
    "recruitmentAgency": "وكالة توظيف",
    "communityOrg": "منظمة مجتمعية",
    "chooseOne": "اختر واحدًا",
    "partTime": "دوام جزئي",
    "fullTime": "دوام كامل",
    "payLabel": "الأجر (اختياري)",
    "payHint": "اذكر المبلغ وفترة الدفع إن أمكن.",
    "jobDescription": "ما طبيعة العمل؟",
    "descriptionHint": "اشرح المهام والجدول والمهارات المفيدة وموعد البدء المتوقع.",
    "howApply": "كيف يمكن التقديم؟",
    "privacyNotice": "ستظهر بيانات الاتصال للأشخاص الذين يفتحون الإعلان. لا تطلب المال من المتقدمين أبدًا.",
    "characters": "{count} من 2000 حرف"
  },
  "hi": {
    "postIntro": "स्थानीय या ऑनलाइन भर्ती कर रहे हैं? काम और संपर्क करने का तरीका बताएँ।",
    "employerName": "आपका नाम या व्यवसाय",
    "occupation": "पेशा / आवश्यक कर्मचारी",
    "occupationHint": "ऐसा सामान्य पदनाम लिखें जिसे लोग आसानी से खोज सकें।",
    "employerType": "कौन भर्ती कर रहा है?",
    "individualEmployer": "व्यक्तिगत नियोक्ता",
    "householdEmployer": "घर या परिवार",
    "smallBusiness": "छोटा व्यवसाय या दुकान",
    "companyEmployer": "कंपनी",
    "recruitmentAgency": "भर्ती एजेंसी",
    "communityOrg": "सामुदायिक संगठन",
    "chooseOne": "एक चुनें",
    "partTime": "अंशकालिक",
    "fullTime": "पूर्णकालिक",
    "payLabel": "वेतन (वैकल्पिक)",
    "payHint": "संभव हो तो राशि और भुगतान अवधि बताएँ।",
    "jobDescription": "काम में क्या करना होगा?",
    "descriptionHint": "काम, समय-सारणी, उपयोगी कौशल और शुरू करने की तारीख बताएँ।",
    "howApply": "लोग आवेदन कैसे करें?",
    "privacyNotice": "आपकी संपर्क जानकारी यह विज्ञापन खोलने वालों को दिखाई देगी। आवेदन के लिए कभी पैसे न माँगें।",
    "characters": "2000 में से {count} अक्षर"
  },
  "zh": {
    "postIntro": "您正在招聘本地或远程人员吗？请说明工作内容和联系方式。",
    "employerName": "您的姓名或企业名称",
    "occupation": "职业 / 所需人员",
    "occupationHint": "使用常见职位名称，方便求职者搜索。",
    "employerType": "招聘方类型",
    "individualEmployer": "个人雇主",
    "householdEmployer": "家庭",
    "smallBusiness": "小型企业或商店",
    "companyEmployer": "公司",
    "recruitmentAgency": "招聘机构",
    "communityOrg": "社区组织",
    "chooseOne": "请选择",
    "partTime": "兼职",
    "fullTime": "全职",
    "payLabel": "薪酬（选填）",
    "payHint": "请尽可能注明金额和支付周期。",
    "jobDescription": "工作内容是什么？",
    "descriptionHint": "说明工作任务、时间安排、所需技能和预计开始日期。",
    "howApply": "如何申请？",
    "privacyNotice": "查看此职位的人可以看到您的联系方式。请勿向求职者收取申请费用。",
    "characters": "已输入 {count}/2000 个字符"
  },
  "bn": {
    "postIntro": "স্থানীয় বা অনলাইনে নিয়োগ দিচ্ছেন? কাজের বিবরণ ও যোগাযোগের উপায় লিখুন।",
    "employerName": "আপনার নাম বা ব্যবসা",
    "occupation": "পেশা / প্রয়োজনীয় কর্মী",
    "occupationHint": "সহজে খুঁজে পাওয়ার জন্য পরিচিত পদের নাম ব্যবহার করুন।",
    "employerType": "কে নিয়োগ দিচ্ছেন?",
    "individualEmployer": "ব্যক্তিগত নিয়োগকর্তা",
    "householdEmployer": "পরিবার বা বাসা",
    "smallBusiness": "ছোট ব্যবসা বা দোকান",
    "companyEmployer": "কোম্পানি",
    "recruitmentAgency": "নিয়োগ সংস্থা",
    "communityOrg": "কমিউনিটি সংস্থা",
    "chooseOne": "একটি বেছে নিন",
    "partTime": "খণ্ডকালীন",
    "fullTime": "পূর্ণকালীন",
    "payLabel": "বেতন (ঐচ্ছিক)",
    "payHint": "সম্ভব হলে পরিমাণ ও পরিশোধের সময় উল্লেখ করুন।",
    "jobDescription": "কাজের বিবরণ কী?",
    "descriptionHint": "কাজ, সময়সূচি, দরকারি দক্ষতা ও শুরুর সম্ভাব্য তারিখ লিখুন।",
    "howApply": "কীভাবে আবেদন করবেন?",
    "privacyNotice": "এই বিজ্ঞাপন খোলা ব্যক্তিরা আপনার যোগাযোগের তথ্য দেখতে পাবেন। আবেদন করার জন্য কখনো টাকা চাইবেন না।",
    "characters": "২০০০টির মধ্যে {count} অক্ষর"
  },
  "ur": {
    "postIntro": "کیا آپ مقامی یا آن لائن بھرتی کر رہے ہیں؟ کام اور رابطے کا طریقہ بیان کریں۔",
    "employerName": "آپ کا نام یا کاروبار",
    "occupation": "پیشہ / مطلوبہ کارکن",
    "occupationHint": "عام عہدے کا نام استعمال کریں تاکہ لوگ اسے تلاش کر سکیں۔",
    "employerType": "کون بھرتی کر رہا ہے؟",
    "individualEmployer": "انفرادی آجر",
    "householdEmployer": "گھرانہ یا خاندان",
    "smallBusiness": "چھوٹا کاروبار یا دکان",
    "companyEmployer": "کمپنی",
    "recruitmentAgency": "بھرتی ایجنسی",
    "communityOrg": "کمیونٹی تنظیم",
    "chooseOne": "ایک منتخب کریں",
    "partTime": "جزوقتی",
    "fullTime": "کل وقتی",
    "payLabel": "اجرت (اختیاری)",
    "payHint": "ممکن ہو تو رقم اور ادائیگی کی مدت بتائیں۔",
    "jobDescription": "کام میں کیا شامل ہے؟",
    "descriptionHint": "ذمہ داریاں، اوقات، مفید مہارتیں اور متوقع آغاز کی تاریخ بتائیں۔",
    "howApply": "لوگ درخواست کیسے دیں؟",
    "privacyNotice": "آپ کی رابطے کی تفصیلات یہ اشتہار کھولنے والوں کو نظر آئیں گی۔ درخواست دینے کے لیے کبھی رقم نہ مانگیں۔",
    "characters": "2000 میں سے {count} حروف"
  },
  "am": {
    "postIntro": "በአካባቢዎ ወይም በመስመር ላይ ሰው ይቀጥራሉ? ሥራውንና የመገናኛ መንገዱን ይግለጹ።",
    "employerName": "ስምዎ ወይም የንግድ ስም",
    "occupation": "ሙያ / የሚፈለገው ሠራተኛ",
    "occupationHint": "ሰዎች በቀላሉ እንዲፈልጉት የተለመደ የሥራ ስም ይጠቀሙ።",
    "employerType": "ማን እየቀጠረ ነው?",
    "individualEmployer": "ግለሰብ ቀጣሪ",
    "householdEmployer": "ቤተሰብ",
    "smallBusiness": "አነስተኛ ንግድ ወይም ሱቅ",
    "companyEmployer": "ኩባንያ",
    "recruitmentAgency": "የቅጥር ድርጅት",
    "communityOrg": "የማህበረሰብ ድርጅት",
    "chooseOne": "አንዱን ይምረጡ",
    "partTime": "የትርፍ ጊዜ",
    "fullTime": "የሙሉ ጊዜ",
    "payLabel": "ክፍያ (አማራጭ)",
    "payHint": "ከተቻለ መጠኑንና የክፍያ ጊዜውን ይግለጹ።",
    "jobDescription": "ሥራው ምንን ያካትታል?",
    "descriptionHint": "ተግባራትን፣ የሥራ ሰዓትን፣ የሚረዱ ክህሎቶችንና የመጀመሪያ ቀንን ይግለጹ።",
    "howApply": "ሰዎች እንዴት ያመልክቱ?",
    "privacyNotice": "የመገናኛ መረጃዎን ይህን ማስታወቂያ የሚከፍቱ ሰዎች ያያሉ። ለማመልከት ገንዘብ ፈጽሞ አይጠይቁ።",
    "characters": "ከ2000 ውስጥ {count} ቁምፊዎች"
  },
  "ha": {
    "postIntro": "Kana ɗaukar ma’aikata a yankinka ko ta intanet? Bayyana aikin da yadda za a tuntube ka.",
    "employerName": "Sunanka ko kasuwancinka",
    "occupation": "Sana’a / ma’aikacin da ake buƙata",
    "occupationHint": "Yi amfani da sanannen sunan aiki domin a iya samun sanarwar.",
    "employerType": "Wa ke ɗaukar aiki?",
    "individualEmployer": "Mutum mai ɗaukar aiki",
    "householdEmployer": "Gida ko iyali",
    "smallBusiness": "Ƙaramin kasuwanci ko shago",
    "companyEmployer": "Kamfani",
    "recruitmentAgency": "Hukumar daukar ma’aikata",
    "communityOrg": "Ƙungiyar al’umma",
    "chooseOne": "Zaɓi ɗaya",
    "partTime": "Rabin lokaci",
    "fullTime": "Cikakken lokaci",
    "payLabel": "Albashi (na zaɓi)",
    "payHint": "Idan zai yiwu, bayyana adadin da lokacin biya.",
    "jobDescription": "Me aikin ya ƙunsa?",
    "descriptionHint": "Bayyana ayyuka, jadawali, ƙwarewar da ake buƙata da ranar farawa.",
    "howApply": "Ta yaya mutane za su nema?",
    "privacyNotice": "Mutanen da suka buɗe sanarwar za su ga bayanan tuntuɓarka. Kada ka nemi kuɗin neman aiki.",
    "characters": "Haruffa {count} cikin 2000"
  },
  "yo": {
    "postIntro": "Ṣé o ń gba ènìyàn síṣẹ́ ní agbègbè rẹ tàbí lórí ayélujára? Ṣàlàyé iṣẹ́ àti bí a ṣe lè kàn sí ọ.",
    "employerName": "Orúkọ rẹ tàbí ilé-iṣẹ́ rẹ",
    "occupation": "Iṣẹ́ / òṣìṣẹ́ tí o nílò",
    "occupationHint": "Lo orúkọ iṣẹ́ tí gbogbo ènìyàn mọ̀ kí wọ́n lè rí ìkéde náà.",
    "employerType": "Ta ni ó ń gba ènìyàn síṣẹ́?",
    "individualEmployer": "Agbanisíṣẹ́ ẹni-kọọkan",
    "householdEmployer": "Ilé tàbí ẹbí",
    "smallBusiness": "Iṣòwò kékeré tàbí ṣọ́ọ̀bù",
    "companyEmployer": "Ilé-iṣẹ́",
    "recruitmentAgency": "Ilé-iṣẹ́ ìgbaniṣẹ́",
    "communityOrg": "Àjọ àwùjọ",
    "chooseOne": "Yan ọ̀kan",
    "partTime": "Àkókò díẹ̀",
    "fullTime": "Àkókò kíkún",
    "payLabel": "Owó iṣẹ́ (àṣàyàn)",
    "payHint": "Tí ó bá ṣeé ṣe, sọ iye owó àti ìgbà tí a ó san án.",
    "jobDescription": "Kí ni iṣẹ́ náà ní nínú?",
    "descriptionHint": "Ṣàlàyé iṣẹ́, àkókò, ọgbọ́n tó yẹ àti ọjọ́ tí iṣẹ́ yóò bẹ̀rẹ̀.",
    "howApply": "Báwo ni àwọn ènìyàn ṣe lè béèrè?",
    "privacyNotice": "Àwọn tó ṣí ìkéde yìí yóò rí àlàyé ìbánisọ̀rọ̀ rẹ. Má ṣe gba owó lọ́wọ́ àwọn tó ń béèrè iṣẹ́.",
    "characters": "Àwọn àmì {count} nínú 2000"
  },
  "rw": {
    "postIntro": "Urashaka abakozi hafi yawe cyangwa kuri interineti? Sobanura akazi n’uko bakugeraho.",
    "employerName": "Amazina yawe cyangwa izina ry’ubucuruzi",
    "occupation": "Umwuga / umukozi ukeneye",
    "occupationHint": "Koresha izina risanzwe ry’akazi kugira ngo abantu babone iri tangazo.",
    "employerType": "Ni nde utanga akazi?",
    "individualEmployer": "Umuntu ku giti cye",
    "householdEmployer": "Urugo cyangwa umuryango",
    "smallBusiness": "Ubucuruzi buto cyangwa iduka",
    "companyEmployer": "Ikigo",
    "recruitmentAgency": "Ikigo gishakira abantu akazi",
    "communityOrg": "Umuryango w’abaturage",
    "chooseOne": "Hitamo kimwe",
    "partTime": "Igice cy’igihe",
    "fullTime": "Igihe cyose",
    "payLabel": "Umushahara (si ngombwa)",
    "payHint": "Niba bishoboka, vuga amafaranga n’igihe azishyurirwa.",
    "jobDescription": "Akazi karimo iki?",
    "descriptionHint": "Sobanura inshingano, amasaha, ubumenyi bukenewe n’igihe kazatangirira.",
    "howApply": "Abantu basaba bate?",
    "privacyNotice": "Amakuru yawe yo kuguhamagara azagaragara ku bafungura iri tangazo. Ntugasabe abashaka akazi amafaranga.",
    "characters": "Inyuguti {count} kuri 2000"
  },
  "so": {
    "postIntro": "Ma shaqaaleysiinaysaa dad deegaankaaga ama internetka? Sharax shaqada iyo sida lagula soo xiriirayo.",
    "employerName": "Magacaaga ama ganacsigaaga",
    "occupation": "Xirfad / shaqaalaha loo baahan yahay",
    "occupationHint": "Isticmaal magaca shaqo ee caanka ah si dadka u heli karaan xayeysiiska.",
    "employerType": "Yaa shaqaaleysiinaya?",
    "individualEmployer": "Loo-shaqeeye qof ah",
    "householdEmployer": "Qoys ama guri",
    "smallBusiness": "Ganacsi yar ama dukaan",
    "companyEmployer": "Shirkad",
    "recruitmentAgency": "Wakaalad shaqaaleysiin",
    "communityOrg": "Urur bulsho",
    "chooseOne": "Dooro mid",
    "partTime": "Waqti-dhiman",
    "fullTime": "Waqti-buuxa",
    "payLabel": "Mushahar (ikhtiyaari)",
    "payHint": "Haddii ay suurtagal tahay, sheeg lacagta iyo muddada bixinta.",
    "jobDescription": "Maxay shaqadu ka kooban tahay?",
    "descriptionHint": "Sharax hawlaha, jadwalka, xirfadaha waxtarka leh iyo taariikhda bilowga.",
    "howApply": "Sidee loo codsan karaa?",
    "privacyNotice": "Xogtaada xiriirka waxaa arki doona dadka furta xayeysiiskan. Waligaa lacag ha ka qaadin codsadayaasha.",
    "characters": "{count} xaraf oo ka mid ah 2000"
  }
};
for(const [code,words] of Object.entries(NH_POST_FORM_WORDS))Object.assign(NH_UI[code],words);

const NH_POST_CONTACT_WORDS={
  "en": {
    "contactDetails": "Contact details",
    "applicationLink": "Application link",
    "phoneNumber": "Phone number"
  },
  "sw": {
    "contactDetails": "Maelezo ya mawasiliano",
    "applicationLink": "Kiungo cha kutuma ombi",
    "phoneNumber": "Nambari ya simu"
  },
  "fr": {
    "contactDetails": "Coordonnées",
    "applicationLink": "Lien de candidature",
    "phoneNumber": "Numéro de téléphone"
  },
  "de": {
    "contactDetails": "Kontaktdaten",
    "applicationLink": "Bewerbungslink",
    "phoneNumber": "Telefonnummer"
  },
  "es": {
    "contactDetails": "Datos de contacto",
    "applicationLink": "Enlace de solicitud",
    "phoneNumber": "Número de teléfono"
  },
  "pt": {
    "contactDetails": "Dados de contacto",
    "applicationLink": "Link de candidatura",
    "phoneNumber": "Número de telefone"
  },
  "ar": {
    "contactDetails": "بيانات الاتصال",
    "applicationLink": "رابط التقديم",
    "phoneNumber": "رقم الهاتف"
  },
  "hi": {
    "contactDetails": "संपर्क विवरण",
    "applicationLink": "आवेदन लिंक",
    "phoneNumber": "फ़ोन नंबर"
  },
  "zh": {
    "contactDetails": "联系方式",
    "applicationLink": "申请链接",
    "phoneNumber": "电话号码"
  },
  "bn": {
    "contactDetails": "যোগাযোগের তথ্য",
    "applicationLink": "আবেদনের লিংক",
    "phoneNumber": "ফোন নম্বর"
  },
  "ur": {
    "contactDetails": "رابطے کی تفصیلات",
    "applicationLink": "درخواست کا لنک",
    "phoneNumber": "فون نمبر"
  },
  "am": {
    "contactDetails": "የመገናኛ መረጃ",
    "applicationLink": "የማመልከቻ አገናኝ",
    "phoneNumber": "ስልክ ቁጥር"
  },
  "ha": {
    "contactDetails": "Bayanan tuntuɓa",
    "applicationLink": "Hanyar neman aiki",
    "phoneNumber": "Lambar waya"
  },
  "yo": {
    "contactDetails": "Àlàyé ìbánisọ̀rọ̀",
    "applicationLink": "Ọ̀nà ìbéèrè iṣẹ́",
    "phoneNumber": "Nọ́mbà fóònù"
  },
  "rw": {
    "contactDetails": "Amakuru yo kuguhamagara",
    "applicationLink": "Ihuza ryo gusaba akazi",
    "phoneNumber": "Nimero ya telefoni"
  },
  "so": {
    "contactDetails": "Xogta xiriirka",
    "applicationLink": "Xiriirka codsiga",
    "phoneNumber": "Lambarka telefoonka"
  }
};
for(const [code,words] of Object.entries(NH_POST_CONTACT_WORDS))Object.assign(NH_UI[code],words);

const NH_LOCAL_CARD_WORDS={
  "en": {
    "localEmployer": "Local employer",
    "occupationLabel": "Occupation",
    "locationUnspecified": "Location not specified",
    "kindPartTime": "Part-time",
    "anyArrangement": "Any arrangement"
  },
  "sw": {
    "localEmployer": "Mwajiri wa eneo",
    "occupationLabel": "Kazi",
    "locationUnspecified": "Eneo halijabainishwa",
    "kindPartTime": "Muda wa sehemu",
    "anyArrangement": "Mpangilio wowote"
  },
  "fr": {
    "localEmployer": "Employeur local",
    "occupationLabel": "Métier",
    "locationUnspecified": "Lieu non précisé",
    "kindPartTime": "Temps partiel",
    "anyArrangement": "Tout type de contrat"
  },
  "de": {
    "localEmployer": "Lokaler Arbeitgeber",
    "occupationLabel": "Beruf",
    "locationUnspecified": "Ort nicht angegeben",
    "kindPartTime": "Teilzeit",
    "anyArrangement": "Alle Arbeitsformen"
  },
  "es": {
    "localEmployer": "Empleador local",
    "occupationLabel": "Ocupación",
    "locationUnspecified": "Ubicación no indicada",
    "kindPartTime": "Media jornada",
    "anyArrangement": "Cualquier modalidad"
  },
  "pt": {
    "localEmployer": "Empregador local",
    "occupationLabel": "Ocupação",
    "locationUnspecified": "Local não indicado",
    "kindPartTime": "Tempo parcial",
    "anyArrangement": "Qualquer modalidade"
  },
  "ar": {
    "localEmployer": "صاحب عمل محلي",
    "occupationLabel": "المهنة",
    "locationUnspecified": "الموقع غير محدد",
    "kindPartTime": "دوام جزئي",
    "anyArrangement": "أي ترتيب عمل"
  },
  "hi": {
    "localEmployer": "स्थानीय नियोक्ता",
    "occupationLabel": "पेशा",
    "locationUnspecified": "स्थान निर्दिष्ट नहीं",
    "kindPartTime": "अंशकालिक",
    "anyArrangement": "कोई भी व्यवस्था"
  },
  "zh": {
    "localEmployer": "本地雇主",
    "occupationLabel": "职业",
    "locationUnspecified": "未注明地点",
    "kindPartTime": "兼职",
    "anyArrangement": "任何工作安排"
  },
  "bn": {
    "localEmployer": "স্থানীয় নিয়োগকর্তা",
    "occupationLabel": "পেশা",
    "locationUnspecified": "স্থান উল্লেখ নেই",
    "kindPartTime": "খণ্ডকালীন",
    "anyArrangement": "যেকোনো ব্যবস্থা"
  },
  "ur": {
    "localEmployer": "مقامی آجر",
    "occupationLabel": "پیشہ",
    "locationUnspecified": "مقام درج نہیں",
    "kindPartTime": "جزوقتی",
    "anyArrangement": "کوئی بھی انتظام"
  },
  "am": {
    "localEmployer": "የአካባቢ ቀጣሪ",
    "occupationLabel": "ሙያ",
    "locationUnspecified": "ቦታ አልተገለጸም",
    "kindPartTime": "የትርፍ ጊዜ",
    "anyArrangement": "ማንኛውም የሥራ ዝግጅት"
  },
  "ha": {
    "localEmployer": "Mai ɗaukar aiki na yankin",
    "occupationLabel": "Sana’a",
    "locationUnspecified": "Ba a bayyana wurin ba",
    "kindPartTime": "Rabin lokaci",
    "anyArrangement": "Kowane tsarin aiki"
  },
  "yo": {
    "localEmployer": "Agbanisíṣẹ́ agbègbè",
    "occupationLabel": "Iṣẹ́",
    "locationUnspecified": "A kò sọ ibi iṣẹ́",
    "kindPartTime": "Àkókò díẹ̀",
    "anyArrangement": "Ètò iṣẹ́ èyíkéyìí"
  },
  "rw": {
    "localEmployer": "Umukoresha wo hafi",
    "occupationLabel": "Umwuga",
    "locationUnspecified": "Aho akazi kari ntihagaragajwe",
    "kindPartTime": "Igice cy’igihe",
    "anyArrangement": "Uburyo ubwo ari bwo bwose"
  },
  "so": {
    "localEmployer": "Loo-shaqeeye maxalli ah",
    "occupationLabel": "Xirfad",
    "locationUnspecified": "Goobta lama sheegin",
    "kindPartTime": "Waqti-dhiman",
    "anyArrangement": "Hab shaqo kasta"
  }
};
for(const [code,words] of Object.entries(NH_LOCAL_CARD_WORDS))Object.assign(NH_UI[code],words);

const NH_OPPORTUNITY_PAGE_WORDS={
  "en": {
    "courseIntro": "Find free online learning from universities, international organisations and training providers. Search by subject or provider.",
    "scholarshipIntro": "Explore official scholarship and study-funding portals. Check each provider’s current deadlines and eligibility before applying.",
    "courseDisclosure": "Course content may be free while certificates, exams or academic credit cost extra. Check the provider’s pricing before enrolling.",
    "scholarshipDisclosure": "Eligibility depends on citizenship, destination, study level, subject and experience. Confirm the current rules with the official provider.",
    "courseNoteTitle": "Know what is free",
    "scholarshipNoteTitle": "Check eligibility before applying",
    "everySubject": "Every subject",
    "everyDestination": "Every destination",
    "featuredLearning": "Featured learning providers",
    "courseSearchLabel": "Search a skill, course or provider",
    "scholarshipSearchLabel": "Search scholarships, field or provider"
  },
  "sw": {
    "courseIntro": "Pata mafunzo ya mtandaoni bila malipo kutoka vyuo vikuu, mashirika ya kimataifa na watoa mafunzo. Tafuta kwa somo au mtoa huduma.",
    "scholarshipIntro": "Chunguza tovuti rasmi za ufadhili wa masomo. Hakikisha tarehe za mwisho na masharti ya sasa kabla ya kutuma ombi.",
    "courseDisclosure": "Maudhui ya kozi yanaweza kuwa bure lakini vyeti, mitihani au alama za kitaaluma zikahitaji malipo. Angalia bei kabla ya kujiandikisha.",
    "scholarshipDisclosure": "Masharti hutegemea uraia, nchi, kiwango cha masomo, somo na uzoefu. Thibitisha kanuni za sasa kwa mtoa huduma rasmi.",
    "courseNoteTitle": "Jua kilicho bure",
    "scholarshipNoteTitle": "Thibitisha masharti kabla ya kutuma ombi",
    "everySubject": "Masomo yote",
    "everyDestination": "Maeneo yote",
    "featuredLearning": "Watoa mafunzo waliopendekezwa",
    "courseSearchLabel": "Tafuta ujuzi, kozi au mtoa huduma",
    "scholarshipSearchLabel": "Tafuta ufadhili, eneo la masomo au mtoa huduma"
  },
  "fr": {
    "courseIntro": "Trouvez des cours en ligne gratuits proposés par des universités, organisations internationales et organismes de formation.",
    "scholarshipIntro": "Consultez les portails officiels de bourses et de financement des études. Vérifiez les dates limites et les critères avant de postuler.",
    "courseDisclosure": "Les cours peuvent être gratuits, tandis que les certificats, examens ou crédits universitaires sont payants. Vérifiez les tarifs.",
    "scholarshipDisclosure": "Les critères dépendent de la nationalité, du pays, du niveau, du domaine et de l’expérience. Confirmez les règles auprès de l’organisme officiel.",
    "courseNoteTitle": "Vérifiez ce qui est gratuit",
    "scholarshipNoteTitle": "Vérifiez votre admissibilité",
    "everySubject": "Toutes les matières",
    "everyDestination": "Toutes les destinations",
    "featuredLearning": "Organismes de formation à découvrir",
    "courseSearchLabel": "Rechercher une compétence, un cours ou un organisme",
    "scholarshipSearchLabel": "Rechercher une bourse, un domaine ou un organisme"
  },
  "de": {
    "courseIntro": "Finden Sie kostenlose Onlinekurse von Universitäten, internationalen Organisationen und Bildungsanbietern.",
    "scholarshipIntro": "Entdecken Sie offizielle Stipendien- und Studienfinanzierungsportale. Prüfen Sie Fristen und Voraussetzungen vor der Bewerbung.",
    "courseDisclosure": "Kursinhalte können kostenlos sein, während Zertifikate, Prüfungen oder Studienleistungen kostenpflichtig sind. Prüfen Sie die Preise.",
    "scholarshipDisclosure": "Die Voraussetzungen hängen von Staatsangehörigkeit, Zielland, Studienniveau, Fach und Erfahrung ab. Prüfen Sie die offiziellen Regeln.",
    "courseNoteTitle": "Was ist kostenlos?",
    "scholarshipNoteTitle": "Voraussetzungen prüfen",
    "everySubject": "Alle Fachgebiete",
    "everyDestination": "Alle Ziele",
    "featuredLearning": "Ausgewählte Lernanbieter",
    "courseSearchLabel": "Fähigkeit, Kurs oder Anbieter suchen",
    "scholarshipSearchLabel": "Stipendium, Fach oder Anbieter suchen"
  },
  "es": {
    "courseIntro": "Encuentra cursos gratuitos en línea de universidades, organizaciones internacionales y centros de formación.",
    "scholarshipIntro": "Consulta portales oficiales de becas y financiación de estudios. Comprueba los plazos y requisitos vigentes antes de solicitar.",
    "courseDisclosure": "El contenido puede ser gratuito, pero los certificados, exámenes o créditos académicos pueden tener coste. Consulta los precios.",
    "scholarshipDisclosure": "Los requisitos dependen de la nacionalidad, destino, nivel, materia y experiencia. Confirma las normas con la entidad oficial.",
    "courseNoteTitle": "Comprueba qué es gratuito",
    "scholarshipNoteTitle": "Comprueba los requisitos",
    "everySubject": "Todas las materias",
    "everyDestination": "Todos los destinos",
    "featuredLearning": "Proveedores de formación destacados",
    "courseSearchLabel": "Buscar una habilidad, curso o proveedor",
    "scholarshipSearchLabel": "Buscar becas, área o proveedor"
  },
  "pt": {
    "courseIntro": "Encontre cursos online gratuitos de universidades, organizações internacionais e entidades de formação.",
    "scholarshipIntro": "Explore portais oficiais de bolsas e financiamento de estudos. Confirme prazos e requisitos atuais antes de se candidatar.",
    "courseDisclosure": "O conteúdo pode ser gratuito, mas certificados, exames ou créditos académicos podem ter custos. Consulte os preços.",
    "scholarshipDisclosure": "Os requisitos dependem da nacionalidade, destino, nível de estudo, área e experiência. Confirme as regras junto da entidade oficial.",
    "courseNoteTitle": "Confirme o que é gratuito",
    "scholarshipNoteTitle": "Verifique os requisitos",
    "everySubject": "Todas as áreas",
    "everyDestination": "Todos os destinos",
    "featuredLearning": "Entidades de formação em destaque",
    "courseSearchLabel": "Pesquisar competência, curso ou entidade",
    "scholarshipSearchLabel": "Pesquisar bolsas, área ou entidade"
  },
  "ar": {
    "courseIntro": "اكتشف دورات مجانية عبر الإنترنت من الجامعات والمنظمات الدولية ومقدمي التدريب.",
    "scholarshipIntro": "استكشف البوابات الرسمية للمنح وتمويل الدراسة. تحقق من المواعيد النهائية والشروط الحالية قبل التقديم.",
    "courseDisclosure": "قد يكون محتوى الدورة مجانيًا بينما تتطلب الشهادات أو الاختبارات أو الساعات الأكاديمية رسومًا. تحقق من الأسعار.",
    "scholarshipDisclosure": "تعتمد الشروط على الجنسية والوجهة والمرحلة الدراسية والتخصص والخبرة. تحقق من القواعد لدى الجهة الرسمية.",
    "courseNoteTitle": "تحقق مما هو مجاني",
    "scholarshipNoteTitle": "تحقق من شروط الأهلية",
    "everySubject": "كل المواد",
    "everyDestination": "كل الوجهات",
    "featuredLearning": "جهات تعليمية مميزة",
    "courseSearchLabel": "ابحث عن مهارة أو دورة أو جهة",
    "scholarshipSearchLabel": "ابحث عن منحة أو تخصص أو جهة"
  },
  "hi": {
    "courseIntro": "विश्वविद्यालयों, अंतरराष्ट्रीय संगठनों और प्रशिक्षण संस्थानों के मुफ़्त ऑनलाइन पाठ्यक्रम खोजें।",
    "scholarshipIntro": "आधिकारिक छात्रवृत्ति और अध्ययन-वित्त पोषण पोर्टल देखें। आवेदन से पहले समय-सीमा और पात्रता जाँचें।",
    "courseDisclosure": "पाठ्यक्रम सामग्री मुफ़्त हो सकती है, लेकिन प्रमाणपत्र, परीक्षा या शैक्षणिक क्रेडिट के लिए शुल्क लग सकता है।",
    "scholarshipDisclosure": "पात्रता नागरिकता, देश, अध्ययन स्तर, विषय और अनुभव पर निर्भर करती है। आधिकारिक संस्था से नियमों की पुष्टि करें।",
    "courseNoteTitle": "क्या मुफ़्त है, जाँचें",
    "scholarshipNoteTitle": "आवेदन से पहले पात्रता जाँचें",
    "everySubject": "सभी विषय",
    "everyDestination": "सभी गंतव्य",
    "featuredLearning": "प्रमुख शिक्षण प्रदाता",
    "courseSearchLabel": "कौशल, पाठ्यक्रम या प्रदाता खोजें",
    "scholarshipSearchLabel": "छात्रवृत्ति, विषय या प्रदाता खोजें"
  },
  "zh": {
    "courseIntro": "查找大学、国际组织和培训机构提供的免费在线课程。可按学科或机构搜索。",
    "scholarshipIntro": "浏览官方奖学金和留学资助门户。申请前请核实最新截止日期和资格条件。",
    "courseDisclosure": "课程内容可能免费，但证书、考试或学分可能收费。报名之前请查看提供方的价格。",
    "scholarshipDisclosure": "资格取决于国籍、目的地、学习阶段、专业和经验。请向官方机构确认最新规定。",
    "courseNoteTitle": "确认免费范围",
    "scholarshipNoteTitle": "申请前确认资格",
    "everySubject": "所有学科",
    "everyDestination": "所有目的地",
    "featuredLearning": "精选学习机构",
    "courseSearchLabel": "搜索技能、课程或机构",
    "scholarshipSearchLabel": "搜索奖学金、领域或机构"
  },
  "bn": {
    "courseIntro": "বিশ্ববিদ্যালয়, আন্তর্জাতিক সংস্থা ও প্রশিক্ষণ প্রতিষ্ঠানের বিনামূল্যের অনলাইন কোর্স খুঁজুন।",
    "scholarshipIntro": "বৃত্তি ও শিক্ষার অর্থায়নের সরকারি পোর্টাল দেখুন। আবেদনের আগে সময়সীমা ও যোগ্যতা যাচাই করুন।",
    "courseDisclosure": "কোর্সের বিষয়বস্তু বিনামূল্যে হলেও সনদ, পরীক্ষা বা একাডেমিক ক্রেডিটের জন্য খরচ হতে পারে।",
    "scholarshipDisclosure": "যোগ্যতা নাগরিকত্ব, গন্তব্য, শিক্ষার স্তর, বিষয় ও অভিজ্ঞতার ওপর নির্ভর করে। সরকারি প্রতিষ্ঠানে নিয়ম নিশ্চিত করুন।",
    "courseNoteTitle": "কোনটি বিনামূল্যে দেখুন",
    "scholarshipNoteTitle": "আবেদনের আগে যোগ্যতা যাচাই করুন",
    "everySubject": "সব বিষয়",
    "everyDestination": "সব গন্তব্য",
    "featuredLearning": "নির্বাচিত শিক্ষাপ্রতিষ্ঠান",
    "courseSearchLabel": "দক্ষতা, কোর্স বা প্রতিষ্ঠান খুঁজুন",
    "scholarshipSearchLabel": "বৃত্তি, বিষয় বা প্রতিষ্ঠান খুঁজুন"
  },
  "ur": {
    "courseIntro": "جامعات، بین الاقوامی اداروں اور تربیتی مراکز کے مفت آن لائن کورسز تلاش کریں۔",
    "scholarshipIntro": "وظائف اور تعلیمی مالی معاونت کے سرکاری پورٹل دیکھیں۔ درخواست سے پہلے آخری تاریخ اور اہلیت کی تصدیق کریں۔",
    "courseDisclosure": "کورس کا مواد مفت ہو سکتا ہے، مگر سرٹیفکیٹ، امتحان یا تعلیمی کریڈٹ کی فیس ہو سکتی ہے۔",
    "scholarshipDisclosure": "اہلیت شہریت، منزل، تعلیمی سطح، مضمون اور تجربے پر منحصر ہے۔ سرکاری ادارے سے قواعد کی تصدیق کریں۔",
    "courseNoteTitle": "مفت ہونے کی تصدیق کریں",
    "scholarshipNoteTitle": "درخواست سے پہلے اہلیت دیکھیں",
    "everySubject": "تمام مضامین",
    "everyDestination": "تمام منزلیں",
    "featuredLearning": "نمایاں تعلیمی ادارے",
    "courseSearchLabel": "مہارت، کورس یا ادارہ تلاش کریں",
    "scholarshipSearchLabel": "وظیفہ، شعبہ یا ادارہ تلاش کریں"
  },
  "am": {
    "courseIntro": "ከዩኒቨርሲቲዎች፣ ከዓለም አቀፍ ድርጅቶችና ከስልጠና አቅራቢዎች ነፃ የመስመር ላይ ኮርሶችን ያግኙ።",
    "scholarshipIntro": "የስኮላርሺፕና የትምህርት ድጋፍ ኦፊሴላዊ መግቢያዎችን ይመልከቱ። ከማመልከትዎ በፊት ቀኖችንና መስፈርቶችን ያረጋግጡ።",
    "courseDisclosure": "የኮርስ ይዘት ነፃ ሊሆን ይችላል፣ ሰርቲፊኬት፣ ፈተና ወይም የትምህርት ክሬዲት ግን ክፍያ ሊኖረው ይችላል።",
    "scholarshipDisclosure": "ብቁነት በዜግነት፣ በመዳረሻ፣ በትምህርት ደረጃ፣ በዘርፍና በልምድ ይወሰናል።",
    "courseNoteTitle": "ነፃ የሆነውን ያረጋግጡ",
    "scholarshipNoteTitle": "ከማመልከትዎ በፊት ብቁነትን ያረጋግጡ",
    "everySubject": "ሁሉም ትምህርቶች",
    "everyDestination": "ሁሉም መዳረሻዎች",
    "featuredLearning": "ተመራጭ የትምህርት አቅራቢዎች",
    "courseSearchLabel": "ክህሎት፣ ኮርስ ወይም አቅራቢ ይፈልጉ",
    "scholarshipSearchLabel": "ስኮላርሺፕ፣ ዘርፍ ወይም አቅራቢ ይፈልጉ"
  },
  "ha": {
    "courseIntro": "Nemo darussan yanar gizo kyauta daga jami’o’i, ƙungiyoyin duniya da masu horarwa.",
    "scholarshipIntro": "Duba shafukan hukuma na tallafin karatu. Tabbatar da ranar ƙarshe da sharudda kafin nema.",
    "courseDisclosure": "Darasin na iya zama kyauta amma takardar shaida, jarabawa ko ƙimar karatu na iya da kuɗi.",
    "scholarshipDisclosure": "Cancanta ta danganta da ƙasa, wurin karatu, mataki, fanni da ƙwarewa. Tabbatar da ƙa’idoji daga hukuma.",
    "courseNoteTitle": "Tabbatar da abin da yake kyauta",
    "scholarshipNoteTitle": "Duba cancanta kafin nema",
    "everySubject": "Duk fannoni",
    "everyDestination": "Duk wurare",
    "featuredLearning": "Fitattun masu koyarwa",
    "courseSearchLabel": "Nemo ƙwarewa, darasi ko mai bayarwa",
    "scholarshipSearchLabel": "Nemo tallafi, fanni ko mai bayarwa"
  },
  "yo": {
    "courseIntro": "Wá àwọn ẹ̀kọ́ lórí ayélujára ọ̀fẹ́ láti ọ̀dọ̀ àwọn yunifásítì, àjọ àgbáyé àti ilé-ẹ̀kọ́ iṣẹ́.",
    "scholarshipIntro": "Ṣàyẹ̀wò àwọn ojúlé ìjọba fún ìrànlọ́wọ́ ẹ̀kọ́. Jẹ́rìí ọjọ́ ìparí àti àdéhùn kí o tó béèrè.",
    "courseDisclosure": "Àkóónú ẹ̀kọ́ lè jẹ́ ọ̀fẹ́, ṣùgbọ́n ìwé-ẹ̀rí, ìdánwò tàbí kírẹ́dítì ẹ̀kọ́ lè ní owó.",
    "scholarshipDisclosure": "Àwọn àdéhùn dá lórí orílẹ̀-èdè, ibi ẹ̀kọ́, ìpele, ẹ̀ka àti ìrírí. Jẹ́rìí àwọn òfin lọ́dọ̀ àjọ òfin.",
    "courseNoteTitle": "Mọ ohun tí ó jẹ́ ọ̀fẹ́",
    "scholarshipNoteTitle": "Jẹ́rìí pé o péye kí o tó béèrè",
    "everySubject": "Gbogbo ẹ̀ka",
    "everyDestination": "Gbogbo ibi",
    "featuredLearning": "Àwọn olùkọ́ tó ṣe pàtàkì",
    "courseSearchLabel": "Wá ọgbọ́n, ẹ̀kọ́ tàbí olùpèsè",
    "scholarshipSearchLabel": "Wá ìrànlọ́wọ́, ẹ̀ka tàbí olùpèsè"
  },
  "rw": {
    "courseIntro": "Shakisha amasomo yo kuri interineti y’ubuntu atangwa na kaminuza, imiryango mpuzamahanga n’ibigo by’amahugurwa.",
    "scholarshipIntro": "Reba imbuga zemewe zitanga buruse n’inkunga y’amasomo. Emeza igihe ntarengwa n’ibisabwa mbere yo gusaba.",
    "courseDisclosure": "Amasomo ashobora kuba ubuntu ariko impamyabumenyi, ibizamini cyangwa amanota y’amasomo bikishyurwa.",
    "scholarshipDisclosure": "Ibisabwa biterwa n’ubwenegihugu, igihugu, urwego rw’amasomo, ishami n’uburambe. Emeza amategeko ku rwego rwemewe.",
    "courseNoteTitle": "Menya ibiri ubuntu",
    "scholarshipNoteTitle": "Emeza ibisabwa mbere yo gusaba",
    "everySubject": "Amasomo yose",
    "everyDestination": "Ibihugu byose",
    "featuredLearning": "Abatanga amasomo batoranyijwe",
    "courseSearchLabel": "Shakisha ubumenyi, isomo cyangwa utanga amahugurwa",
    "scholarshipSearchLabel": "Shakisha buruse, ishami cyangwa utanga inkunga"
  },
  "so": {
    "courseIntro": "Raadi koorsooyin internet oo bilaash ah oo ay bixiyaan jaamacado, hay’ado caalami ah iyo xarumo tababar.",
    "scholarshipIntro": "Eeg bogagga rasmiga ah ee deeqaha waxbarasho. Hubi waqtiga kama dambaysta ah iyo shuruudaha ka hor codsiga.",
    "courseDisclosure": "Casharradu waxay noqon karaan bilaash, balse shahaadooyinka, imtixaannada ama dhibcaha waxbarasho lacag bay yeelan karaan.",
    "scholarshipDisclosure": "U-qalmitaanku wuxuu ku xiran yahay jinsiyadda, dalka, heerka waxbarasho, maaddada iyo waayo-aragnimada. Ka xaqiiji hay’adda rasmiga ah.",
    "courseNoteTitle": "Ogow waxa bilaashka ah",
    "scholarshipNoteTitle": "Hubi u-qalmitaanka ka hor codsiga",
    "everySubject": "Dhammaan maaddooyinka",
    "everyDestination": "Dhammaan meelaha",
    "featuredLearning": "Goobaha waxbarasho ee la xushay",
    "courseSearchLabel": "Raadi xirfad, koorso ama bixiye",
    "scholarshipSearchLabel": "Raadi deeq, maaddo ama bixiye"
  }
};
for(const [code,words] of Object.entries(NH_OPPORTUNITY_PAGE_WORDS))Object.assign(NH_UI[code],words);

const NH_DETAIL_NAV_WORDS={
  "en": {
    "backToResults": "Back to results"
  },
  "sw": {
    "backToResults": "Rudi kwenye matokeo"
  },
  "fr": {
    "backToResults": "Retour aux résultats"
  },
  "de": {
    "backToResults": "Zurück zu den Ergebnissen"
  },
  "es": {
    "backToResults": "Volver a los resultados"
  },
  "pt": {
    "backToResults": "Voltar aos resultados"
  },
  "ar": {
    "backToResults": "العودة إلى النتائج"
  },
  "hi": {
    "backToResults": "परिणामों पर वापस जाएँ"
  },
  "zh": {
    "backToResults": "返回结果"
  },
  "bn": {
    "backToResults": "ফলাফলে ফিরে যান"
  },
  "ur": {
    "backToResults": "نتائج پر واپس جائیں"
  },
  "am": {
    "backToResults": "ወደ ውጤቶች ተመለስ"
  },
  "ha": {
    "backToResults": "Koma zuwa sakamako"
  },
  "yo": {
    "backToResults": "Padà sí àbájáde"
  },
  "rw": {
    "backToResults": "Subira ku bisubizo"
  },
  "so": {
    "backToResults": "Ku noqo natiijooyinka"
  }
};
for(const [code,words] of Object.entries(NH_DETAIL_NAV_WORDS))Object.assign(NH_UI[code],words);

const NH_GLOBAL_PAGE_WORDS={
  "en": {
    "globalExplore": "Explore opportunities",
    "globalAround": "around the world.",
    "globalIntro": "Choose a region or country to find public-sector portals, employment networks, overseas work guidance and study opportunities. Open each destination to check its current information.",
    "chooseCountry": "Choose a country or territory",
    "preferredLanguage": "Preferred job-search language",
    "opportunityType": "Opportunity type",
    "regionFilterLabel": "Region",
    "featuredWebsitesTitle": "Featured opportunity websites",
    "continentsTitle": "Explore by continent",
    "countryPathwaysTitle": "Country pathways"
  },
  "sw": {
    "globalExplore": "Chunguza fursa",
    "globalAround": "duniani kote.",
    "globalIntro": "Chagua eneo au nchi ili kupata tovuti za ajira za umma, mitandao ya ajira, mwongozo wa kazi za nje na fursa za masomo. Fungua kila tovuti ili kuthibitisha taarifa za sasa.",
    "chooseCountry": "Chagua nchi au eneo",
    "preferredLanguage": "Lugha unayopendelea kutafuta kazi",
    "opportunityType": "Aina ya fursa",
    "regionFilterLabel": "Eneo",
    "featuredWebsitesTitle": "Tovuti za fursa zilizochaguliwa",
    "continentsTitle": "Chunguza kwa bara",
    "countryPathwaysTitle": "Fursa kwa nchi"
  },
  "fr": {
    "globalExplore": "Découvrez les opportunités",
    "globalAround": "dans le monde entier.",
    "globalIntro": "Choisissez une région ou un pays pour trouver des portails publics, des réseaux d’emploi, des conseils pour travailler à l’étranger et des possibilités d’études. Vérifiez les informations actuelles sur chaque site.",
    "chooseCountry": "Choisir un pays ou territoire",
    "preferredLanguage": "Langue de recherche d’emploi",
    "opportunityType": "Type d’opportunité",
    "regionFilterLabel": "Région",
    "featuredWebsitesTitle": "Sites d’opportunités sélectionnés",
    "continentsTitle": "Explorer par continent",
    "countryPathwaysTitle": "Parcours par pays"
  },
  "de": {
    "globalExplore": "Entdecken Sie Möglichkeiten",
    "globalAround": "auf der ganzen Welt.",
    "globalIntro": "Wählen Sie eine Region oder ein Land, um öffentliche Stellenportale, Jobnetzwerke, Hinweise zur Arbeit im Ausland und Studienmöglichkeiten zu finden. Prüfen Sie die aktuellen Angaben auf jeder Website.",
    "chooseCountry": "Land oder Gebiet auswählen",
    "preferredLanguage": "Bevorzugte Sprache für die Jobsuche",
    "opportunityType": "Art der Möglichkeit",
    "regionFilterLabel": "Region",
    "featuredWebsitesTitle": "Ausgewählte Opportunity-Websites",
    "continentsTitle": "Nach Kontinent erkunden",
    "countryPathwaysTitle": "Möglichkeiten nach Ländern"
  },
  "es": {
    "globalExplore": "Explora oportunidades",
    "globalAround": "en todo el mundo.",
    "globalIntro": "Elige una región o país para encontrar portales públicos, redes de empleo, orientación para trabajar en el extranjero y oportunidades de estudio. Comprueba la información vigente en cada sitio.",
    "chooseCountry": "Elige un país o territorio",
    "preferredLanguage": "Idioma preferido para buscar empleo",
    "opportunityType": "Tipo de oportunidad",
    "regionFilterLabel": "Región",
    "featuredWebsitesTitle": "Sitios de oportunidades destacados",
    "continentsTitle": "Explorar por continente",
    "countryPathwaysTitle": "Oportunidades por país"
  },
  "pt": {
    "globalExplore": "Explore oportunidades",
    "globalAround": "em todo o mundo.",
    "globalIntro": "Escolha uma região ou país para encontrar portais públicos, redes de emprego, orientação para trabalhar no estrangeiro e oportunidades de estudo. Confirme as informações atuais em cada site.",
    "chooseCountry": "Escolha um país ou território",
    "preferredLanguage": "Idioma preferido para procurar emprego",
    "opportunityType": "Tipo de oportunidade",
    "regionFilterLabel": "Região",
    "featuredWebsitesTitle": "Sites de oportunidades em destaque",
    "continentsTitle": "Explorar por continente",
    "countryPathwaysTitle": "Oportunidades por país"
  },
  "ar": {
    "globalExplore": "استكشف الفرص",
    "globalAround": "في جميع أنحاء العالم.",
    "globalIntro": "اختر منطقة أو بلدًا للعثور على بوابات التوظيف العامة وشبكات العمل وإرشادات العمل بالخارج وفرص الدراسة. تحقق من المعلومات الحالية في كل موقع.",
    "chooseCountry": "اختر بلدًا أو إقليمًا",
    "preferredLanguage": "لغة البحث عن الوظائف المفضلة",
    "opportunityType": "نوع الفرصة",
    "regionFilterLabel": "المنطقة",
    "featuredWebsitesTitle": "مواقع فرص مختارة",
    "continentsTitle": "استكشف حسب القارة",
    "countryPathwaysTitle": "فرص حسب البلد"
  },
  "hi": {
    "globalExplore": "अवसर खोजें",
    "globalAround": "दुनिया भर में।",
    "globalIntro": "सरकारी नौकरी पोर्टल, रोजगार नेटवर्क, विदेश में काम की जानकारी और अध्ययन के अवसर खोजने के लिए क्षेत्र या देश चुनें। हर वेबसाइट पर नवीनतम जानकारी जाँचें।",
    "chooseCountry": "देश या क्षेत्र चुनें",
    "preferredLanguage": "नौकरी खोजने की पसंदीदा भाषा",
    "opportunityType": "अवसर का प्रकार",
    "regionFilterLabel": "क्षेत्र",
    "featuredWebsitesTitle": "चुनिंदा अवसर वेबसाइटें",
    "continentsTitle": "महाद्वीप के अनुसार खोजें",
    "countryPathwaysTitle": "देश के अनुसार अवसर"
  },
  "zh": {
    "globalExplore": "探索机会",
    "globalAround": "遍布世界各地。",
    "globalIntro": "选择地区或国家，查找公共部门招聘门户、就业网络、海外工作指南和学习机会。请在各网站核实最新信息。",
    "chooseCountry": "选择国家或地区",
    "preferredLanguage": "偏好的求职语言",
    "opportunityType": "机会类型",
    "regionFilterLabel": "地区",
    "featuredWebsitesTitle": "精选机会网站",
    "continentsTitle": "按大洲探索",
    "countryPathwaysTitle": "各国机会"
  },
  "bn": {
    "globalExplore": "সুযোগ খুঁজুন",
    "globalAround": "বিশ্বজুড়ে।",
    "globalIntro": "সরকারি চাকরির পোর্টাল, কর্মসংস্থান নেটওয়ার্ক, বিদেশে কাজের নির্দেশনা ও পড়াশোনার সুযোগ পেতে অঞ্চল বা দেশ বেছে নিন। প্রতিটি সাইটে সর্বশেষ তথ্য যাচাই করুন।",
    "chooseCountry": "দেশ বা অঞ্চল বেছে নিন",
    "preferredLanguage": "চাকরি খোঁজার পছন্দের ভাষা",
    "opportunityType": "সুযোগের ধরন",
    "regionFilterLabel": "অঞ্চল",
    "featuredWebsitesTitle": "নির্বাচিত সুযোগের ওয়েবসাইট",
    "continentsTitle": "মহাদেশ অনুযায়ী খুঁজুন",
    "countryPathwaysTitle": "দেশভিত্তিক সুযোগ"
  },
  "ur": {
    "globalExplore": "مواقع تلاش کریں",
    "globalAround": "دنیا بھر میں۔",
    "globalIntro": "سرکاری ملازمت کے پورٹل، روزگار کے نیٹ ورک، بیرونِ ملک کام کی رہنمائی اور تعلیمی مواقع تلاش کرنے کے لیے خطہ یا ملک منتخب کریں۔ ہر ویب سائٹ پر تازہ معلومات کی تصدیق کریں۔",
    "chooseCountry": "ملک یا علاقہ منتخب کریں",
    "preferredLanguage": "ملازمت تلاش کرنے کی پسندیدہ زبان",
    "opportunityType": "مواقع کی قسم",
    "regionFilterLabel": "خطہ",
    "featuredWebsitesTitle": "منتخب مواقع کی ویب سائٹس",
    "continentsTitle": "براعظم کے لحاظ سے تلاش کریں",
    "countryPathwaysTitle": "ملک کے لحاظ سے مواقع"
  },
  "am": {
    "globalExplore": "እድሎችን ያስሱ",
    "globalAround": "በዓለም ዙሪያ።",
    "globalIntro": "የመንግሥት የሥራ መግቢያዎችን፣ የቅጥር አውታረ መረቦችን፣ የውጭ ሀገር ሥራ መመሪያዎችንና የትምህርት እድሎችን ለማግኘት ክልል ወይም ሀገር ይምረጡ።",
    "chooseCountry": "ሀገር ወይም ግዛት ይምረጡ",
    "preferredLanguage": "ለሥራ ፍለጋ የሚመርጡት ቋንቋ",
    "opportunityType": "የእድል አይነት",
    "regionFilterLabel": "ክልል",
    "featuredWebsitesTitle": "የተመረጡ የእድል ድረ-ገጾች",
    "continentsTitle": "በአህጉር ያስሱ",
    "countryPathwaysTitle": "በሀገር የተደራጁ እድሎች"
  },
  "ha": {
    "globalExplore": "Bincika damarmaki",
    "globalAround": "a duk faɗin duniya.",
    "globalIntro": "Zaɓi yanki ko ƙasa don nemo shafukan ayyukan gwamnati, hanyoyin neman aiki, jagorar aikin ƙasashen waje da damar karatu. Duba sabbin bayanai a kowane shafi.",
    "chooseCountry": "Zaɓi ƙasa ko yanki",
    "preferredLanguage": "Harshen neman aiki da ka fi so",
    "opportunityType": "Nau’in dama",
    "regionFilterLabel": "Yanki",
    "featuredWebsitesTitle": "Fitattun shafukan damarmaki",
    "continentsTitle": "Bincika ta nahiya",
    "countryPathwaysTitle": "Damarmaki ta ƙasa"
  },
  "yo": {
    "globalExplore": "Ṣàwárí àǹfààní",
    "globalAround": "kárí ayé.",
    "globalIntro": "Yan agbègbè tàbí orílẹ̀-èdè láti rí àwọn ojúlé iṣẹ́ ìjọba, àwọn nẹ́tíwọ́ọ̀kì iṣẹ́, ìtọ́sọ́nà iṣẹ́ òkèèrè àti àǹfààní ẹ̀kọ́. Jẹ́rìí ìsọfúnni tuntun lórí ojúlé kọ̀ọ̀kan.",
    "chooseCountry": "Yan orílẹ̀-èdè tàbí agbègbè",
    "preferredLanguage": "Èdè tí o fẹ́ fún wíwá iṣẹ́",
    "opportunityType": "Irú àǹfààní",
    "regionFilterLabel": "Agbègbè",
    "featuredWebsitesTitle": "Àwọn ojúlé àǹfààní pàtàkì",
    "continentsTitle": "Ṣàwárí nípasẹ̀ kọ́ńtínẹ́ǹtì",
    "countryPathwaysTitle": "Àǹfààní ní orílẹ̀-èdè kọ̀ọ̀kan"
  },
  "rw": {
    "globalExplore": "Shakisha amahirwe",
    "globalAround": "hirya no hino ku isi.",
    "globalIntro": "Hitamo akarere cyangwa igihugu kugira ngo ubone imbuga za leta z’akazi, imiyoboro y’akazi, ubuyobozi ku kazi ko mu mahanga n’amahirwe yo kwiga. Emeza amakuru mashya kuri buri rubuga.",
    "chooseCountry": "Hitamo igihugu cyangwa agace",
    "preferredLanguage": "Ururimi ukunda gushakiramo akazi",
    "opportunityType": "Ubwoko bw’amahirwe",
    "regionFilterLabel": "Akarere",
    "featuredWebsitesTitle": "Imbuga z’amahirwe zatoranyijwe",
    "continentsTitle": "Shakisha ukurikije umugabane",
    "countryPathwaysTitle": "Amahirwe ukurikije igihugu"
  },
  "so": {
    "globalExplore": "Raadi fursado",
    "globalAround": "adduunka oo dhan.",
    "globalIntro": "Dooro gobol ama dal si aad u hesho bogagga shaqooyinka dowladda, shabakadaha shaqada, hagidda shaqada dibadda iyo fursadaha waxbarasho. Xaqiiji xogta cusub ee bog kasta.",
    "chooseCountry": "Dooro dal ama dhul",
    "preferredLanguage": "Luqadda aad doorbidayso raadinta shaqada",
    "opportunityType": "Nooca fursadda",
    "regionFilterLabel": "Gobol",
    "featuredWebsitesTitle": "Bogagga fursadaha ee la xushay",
    "continentsTitle": "Ku raadi qaarad",
    "countryPathwaysTitle": "Fursadaha dal kasta"
  }
};
for(const [code,words] of Object.entries(NH_GLOBAL_PAGE_WORDS))Object.assign(NH_UI[code],words);

const NH_OPTIONAL_WORDS={
  "en": {
    "optional": "optional"
  },
  "sw": {
    "optional": "hiari"
  },
  "fr": {
    "optional": "facultatif"
  },
  "de": {
    "optional": "optional"
  },
  "es": {
    "optional": "opcional"
  },
  "pt": {
    "optional": "opcional"
  },
  "ar": {
    "optional": "اختياري"
  },
  "hi": {
    "optional": "वैकल्पिक"
  },
  "zh": {
    "optional": "选填"
  },
  "bn": {
    "optional": "ঐচ্ছিক"
  },
  "ur": {
    "optional": "اختیاری"
  },
  "am": {
    "optional": "አማራጭ"
  },
  "ha": {
    "optional": "na zaɓi"
  },
  "yo": {
    "optional": "àṣàyàn"
  },
  "rw": {
    "optional": "si ngombwa"
  },
  "so": {
    "optional": "ikhtiyaari"
  }
};
for(const [code,words] of Object.entries(NH_OPTIONAL_WORDS))Object.assign(NH_UI[code],words);

const NH_EMPLOYER_PAGE_WORDS={
  "en": {
    "employerHeroKicker": "Career opportunities",
    "employerHeroTitle": "Find your next move",
    "employerHeroEmphasis": "by sector, then location.",
    "employerHeroIntro": "Choose the kind of work you want first. Then explore employers and opportunities in a country or across the world.",
    "localWorkStepTitle": "Looking for nearby practical work?",
    "localWorkStepIntro": "Find cleaners, gardeners, house helps, cyber attendants, shop assistants, drivers and other local opportunities by town and neighbourhood.",
    "exploreLocalWork": "Explore local work",
    "postLocalJob": "Post a local job",
    "sectorStepTitle": "What kind of work are you looking for?",
    "sectorStepIntro": "Start with an industry. You can narrow it down by country or explore opportunities worldwide next.",
    "vacancySectionTitle": "Current vacancies from connected employer feeds",
    "watchlistTitle": "Watch an employer for new listings",
    "watchlistIntro": "Save an employer on this device. Keep this page open for periodic checks and browser alerts. Alerts are best-effort and may not include every vacancy.",
    "enableAlert": "Enable employer alert",
    "removeWatchlist": "Remove watchlist",
    "officialVacancyNote": "Confirm every vacancy on the employer’s official website."
  },
  "sw": {
    "employerHeroKicker": "Fursa za ajira",
    "employerHeroTitle": "Panga hatua yako inayofuata",
    "employerHeroEmphasis": "kwa sekta, kisha eneo.",
    "employerHeroIntro": "Chagua kwanza aina ya kazi unayotaka. Kisha chunguza waajiri na fursa katika nchi moja au duniani kote.",
    "localWorkStepTitle": "Unatafuta kazi za karibu?",
    "localWorkStepIntro": "Pata kazi za usafi, bustani, wasaidizi wa nyumbani, wahudumu wa cyber, wauzaji, madereva na kazi nyingine kwa mji na kitongoji.",
    "exploreLocalWork": "Chunguza kazi za karibu",
    "postLocalJob": "Chapisha kazi ya karibu",
    "sectorStepTitle": "Unatafuta kazi ya aina gani?",
    "sectorStepIntro": "Anza na sekta. Kisha punguza utafutaji kwa nchi au chunguza fursa duniani kote.",
    "vacancySectionTitle": "Nafasi za sasa kutoka kwa waajiri waliounganishwa",
    "watchlistTitle": "Fuatilia mwajiri kwa nafasi mpya",
    "watchlistIntro": "Hifadhi mwajiri kwenye kifaa hiki. Acha ukurasa wazi kwa ukaguzi wa mara kwa mara na arifa za kivinjari. Arifa zinaweza zisijumuishe kila nafasi.",
    "enableAlert": "Washa arifa za mwajiri",
    "removeWatchlist": "Ondoa orodha ya ufuatiliaji",
    "officialVacancyNote": "Thibitisha kila nafasi kwenye tovuti rasmi ya mwajiri."
  },
  "fr": {
    "employerHeroKicker": "Offres de carrière",
    "employerHeroTitle": "Trouvez votre prochaine étape",
    "employerHeroEmphasis": "par secteur, puis par lieu.",
    "employerHeroIntro": "Choisissez d’abord le type de travail recherché. Explorez ensuite les employeurs et les possibilités dans un pays ou dans le monde entier.",
    "localWorkStepTitle": "Vous cherchez un travail près de chez vous ?",
    "localWorkStepIntro": "Trouvez des emplois de nettoyage, jardinage, aide à domicile, assistance informatique, vente, conduite et autres activités locales par ville et quartier.",
    "exploreLocalWork": "Explorer les emplois locaux",
    "postLocalJob": "Publier un emploi local",
    "sectorStepTitle": "Quel type de travail recherchez-vous ?",
    "sectorStepIntro": "Commencez par un secteur, puis filtrez par pays ou explorez les possibilités dans le monde entier.",
    "vacancySectionTitle": "Offres actuelles des employeurs connectés",
    "watchlistTitle": "Suivre un employeur pour ses nouvelles offres",
    "watchlistIntro": "Enregistrez un employeur sur cet appareil. Gardez cette page ouverte pour les vérifications et notifications. Les alertes peuvent ne pas couvrir toutes les offres.",
    "enableAlert": "Activer l’alerte employeur",
    "removeWatchlist": "Supprimer la liste de suivi",
    "officialVacancyNote": "Vérifiez chaque offre sur le site officiel de l’employeur."
  },
  "de": {
    "employerHeroKicker": "Karrieremöglichkeiten",
    "employerHeroTitle": "Finden Sie Ihren nächsten Schritt",
    "employerHeroEmphasis": "nach Branche und Standort.",
    "employerHeroIntro": "Wählen Sie zuerst die gewünschte Tätigkeit. Entdecken Sie anschließend Arbeitgeber und Möglichkeiten in einem Land oder weltweit.",
    "localWorkStepTitle": "Suchen Sie Arbeit in Ihrer Nähe?",
    "localWorkStepIntro": "Finden Sie lokale Tätigkeiten in Reinigung, Gartenarbeit, Haushalt, Computerhilfe, Verkauf, Fahrdienst und mehr nach Ort und Stadtteil.",
    "exploreLocalWork": "Lokale Arbeit entdecken",
    "postLocalJob": "Lokale Stelle veröffentlichen",
    "sectorStepTitle": "Welche Art von Arbeit suchen Sie?",
    "sectorStepIntro": "Beginnen Sie mit einer Branche. Filtern Sie anschließend nach Land oder entdecken Sie weltweite Möglichkeiten.",
    "vacancySectionTitle": "Aktuelle Stellen aus verbundenen Arbeitgeber-Feeds",
    "watchlistTitle": "Arbeitgeber auf neue Stellen beobachten",
    "watchlistIntro": "Speichern Sie einen Arbeitgeber auf diesem Gerät. Lassen Sie diese Seite für regelmäßige Prüfungen und Browsermeldungen geöffnet. Die Hinweise erfassen möglicherweise nicht alle Stellen.",
    "enableAlert": "Arbeitgeber-Benachrichtigung aktivieren",
    "removeWatchlist": "Beobachtung entfernen",
    "officialVacancyNote": "Prüfen Sie jede Stelle auf der offiziellen Website des Arbeitgebers."
  },
  "es": {
    "employerHeroKicker": "Oportunidades profesionales",
    "employerHeroTitle": "Encuentra tu próximo paso",
    "employerHeroEmphasis": "por sector y ubicación.",
    "employerHeroIntro": "Elige primero el tipo de trabajo que buscas. Después explora empleadores y oportunidades en un país o en todo el mundo.",
    "localWorkStepTitle": "¿Buscas trabajo práctico cerca de ti?",
    "localWorkStepIntro": "Encuentra trabajos locales de limpieza, jardinería, ayuda doméstica, asistencia informática, tiendas, conducción y más por ciudad y barrio.",
    "exploreLocalWork": "Explorar trabajo local",
    "postLocalJob": "Publicar un empleo local",
    "sectorStepTitle": "¿Qué tipo de trabajo buscas?",
    "sectorStepIntro": "Empieza por un sector. Después filtra por país o explora oportunidades en todo el mundo.",
    "vacancySectionTitle": "Vacantes actuales de empleadores conectados",
    "watchlistTitle": "Sigue a un empleador para ver nuevas ofertas",
    "watchlistIntro": "Guarda un empleador en este dispositivo. Mantén esta página abierta para comprobaciones y avisos del navegador. Las alertas pueden no incluir todas las vacantes.",
    "enableAlert": "Activar alerta del empleador",
    "removeWatchlist": "Eliminar seguimiento",
    "officialVacancyNote": "Confirma cada vacante en el sitio oficial del empleador."
  },
  "pt": {
    "employerHeroKicker": "Oportunidades de carreira",
    "employerHeroTitle": "Encontre o seu próximo passo",
    "employerHeroEmphasis": "por setor e localização.",
    "employerHeroIntro": "Escolha primeiro o tipo de trabalho que procura. Depois explore empregadores e oportunidades num país ou em todo o mundo.",
    "localWorkStepTitle": "Procura trabalho prático perto de si?",
    "localWorkStepIntro": "Encontre trabalhos locais de limpeza, jardinagem, apoio doméstico, assistência informática, lojas, condução e outros por cidade e bairro.",
    "exploreLocalWork": "Explorar trabalho local",
    "postLocalJob": "Publicar trabalho local",
    "sectorStepTitle": "Que tipo de trabalho procura?",
    "sectorStepIntro": "Comece por um setor. Depois filtre por país ou explore oportunidades em todo o mundo.",
    "vacancySectionTitle": "Vagas atuais de empregadores ligados",
    "watchlistTitle": "Acompanhe um empregador para novas vagas",
    "watchlistIntro": "Guarde um empregador neste dispositivo. Mantenha esta página aberta para verificações e notificações. Os alertas podem não incluir todas as vagas.",
    "enableAlert": "Ativar alerta do empregador",
    "removeWatchlist": "Remover acompanhamento",
    "officialVacancyNote": "Confirme cada vaga no site oficial do empregador."
  },
  "ar": {
    "employerHeroKicker": "فرص مهنية",
    "employerHeroTitle": "اكتشف خطوتك المهنية التالية",
    "employerHeroEmphasis": "حسب القطاع ثم الموقع.",
    "employerHeroIntro": "اختر نوع العمل الذي تبحث عنه أولًا، ثم استكشف أصحاب العمل والفرص في بلد واحد أو حول العالم.",
    "localWorkStepTitle": "هل تبحث عن عمل عملي قريب منك؟",
    "localWorkStepIntro": "ابحث عن أعمال التنظيف والبستنة والمساعدة المنزلية وخدمات الحاسوب والمتاجر والقيادة وغيرها حسب المدينة والحي.",
    "exploreLocalWork": "استكشف الأعمال المحلية",
    "postLocalJob": "انشر وظيفة محلية",
    "sectorStepTitle": "ما نوع العمل الذي تبحث عنه؟",
    "sectorStepIntro": "ابدأ باختيار قطاع، ثم حدد البلد أو استكشف الفرص حول العالم.",
    "vacancySectionTitle": "الوظائف الحالية من أصحاب العمل المتصلين",
    "watchlistTitle": "تابع صاحب عمل لمعرفة الوظائف الجديدة",
    "watchlistIntro": "احفظ صاحب العمل على هذا الجهاز واترك الصفحة مفتوحة للتحقق الدوري والتنبيهات. قد لا تشمل التنبيهات كل الوظائف.",
    "enableAlert": "تفعيل تنبيه صاحب العمل",
    "removeWatchlist": "إزالة قائمة المتابعة",
    "officialVacancyNote": "تحقق من كل وظيفة على الموقع الرسمي لصاحب العمل."
  },
  "hi": {
    "employerHeroKicker": "करियर के अवसर",
    "employerHeroTitle": "अपना अगला कदम खोजें",
    "employerHeroEmphasis": "पहले क्षेत्र, फिर स्थान चुनें।",
    "employerHeroIntro": "पहले अपनी पसंद का काम चुनें। फिर किसी देश या दुनिया भर के नियोक्ताओं और अवसरों को देखें।",
    "localWorkStepTitle": "क्या आप पास में व्यावहारिक काम खोज रहे हैं?",
    "localWorkStepIntro": "शहर और मोहल्ले के अनुसार सफाई, बागवानी, घरेलू सहायता, कंप्यूटर सहायक, दुकान, ड्राइविंग और अन्य स्थानीय काम खोजें।",
    "exploreLocalWork": "स्थानीय काम देखें",
    "postLocalJob": "स्थानीय नौकरी पोस्ट करें",
    "sectorStepTitle": "आप किस तरह का काम खोज रहे हैं?",
    "sectorStepIntro": "किसी उद्योग से शुरुआत करें। फिर देश के अनुसार फ़िल्टर करें या दुनिया भर के अवसर देखें।",
    "vacancySectionTitle": "जुड़े हुए नियोक्ताओं की वर्तमान रिक्तियाँ",
    "watchlistTitle": "नई रिक्तियों के लिए नियोक्ता पर नज़र रखें",
    "watchlistIntro": "इस डिवाइस पर नियोक्ता सहेजें। समय-समय पर जाँच और ब्राउज़र सूचनाओं के लिए यह पृष्ठ खुला रखें। सभी रिक्तियों की सूचना मिलना सुनिश्चित नहीं है।",
    "enableAlert": "नियोक्ता अलर्ट चालू करें",
    "removeWatchlist": "वॉचलिस्ट हटाएँ",
    "officialVacancyNote": "हर रिक्ति की पुष्टि नियोक्ता की आधिकारिक वेबसाइट पर करें।"
  },
  "zh": {
    "employerHeroKicker": "职业机会",
    "employerHeroTitle": "寻找职业发展的下一步",
    "employerHeroEmphasis": "先选行业，再选地点。",
    "employerHeroIntro": "先选择您希望从事的工作类型，再按国家或全球范围查找雇主和机会。",
    "localWorkStepTitle": "寻找附近的实用工作？",
    "localWorkStepIntro": "按城镇和社区查找清洁、园艺、家政、电脑服务、店员、司机及其他本地工作。",
    "exploreLocalWork": "探索本地工作",
    "postLocalJob": "发布本地职位",
    "sectorStepTitle": "您正在寻找哪类工作？",
    "sectorStepIntro": "从行业开始，然后按国家筛选或浏览全球机会。",
    "vacancySectionTitle": "已连接雇主发布的当前职位",
    "watchlistTitle": "关注雇主以获取新职位",
    "watchlistIntro": "在此设备上保存雇主。保持此页面打开，以便定期检查并接收浏览器通知。提醒可能无法涵盖所有职位。",
    "enableAlert": "启用雇主提醒",
    "removeWatchlist": "移除关注列表",
    "officialVacancyNote": "请在雇主官方网站核实每个职位。"
  },
  "bn": {
    "employerHeroKicker": "ক্যারিয়ারের সুযোগ",
    "employerHeroTitle": "আপনার পরবর্তী পদক্ষেপ খুঁজুন",
    "employerHeroEmphasis": "আগে খাত, তারপর অবস্থান।",
    "employerHeroIntro": "প্রথমে আপনার পছন্দের কাজ বেছে নিন। এরপর দেশ বা বিশ্বজুড়ে নিয়োগকর্তা ও সুযোগ দেখুন।",
    "localWorkStepTitle": "কাছাকাছি ব্যবহারিক কাজ খুঁজছেন?",
    "localWorkStepIntro": "শহর ও এলাকাভিত্তিক পরিচ্ছন্নতা, বাগান, গৃহসহায়তা, কম্পিউটার সহায়তা, দোকান, চালকসহ স্থানীয় কাজ খুঁজুন।",
    "exploreLocalWork": "স্থানীয় কাজ দেখুন",
    "postLocalJob": "স্থানীয় চাকরি পোস্ট করুন",
    "sectorStepTitle": "আপনি কী ধরনের কাজ খুঁজছেন?",
    "sectorStepIntro": "একটি খাত দিয়ে শুরু করুন। এরপর দেশ অনুযায়ী বাছাই করুন বা বিশ্বব্যাপী সুযোগ দেখুন।",
    "vacancySectionTitle": "সংযুক্ত নিয়োগকর্তাদের বর্তমান শূন্যপদ",
    "watchlistTitle": "নতুন বিজ্ঞপ্তির জন্য নিয়োগকর্তাকে অনুসরণ করুন",
    "watchlistIntro": "এই ডিভাইসে নিয়োগকর্তাকে সংরক্ষণ করুন। নিয়মিত পরীক্ষা ও ব্রাউজার সতর্কতার জন্য পৃষ্ঠাটি খোলা রাখুন। সব শূন্যপদের সতর্কতা নাও আসতে পারে।",
    "enableAlert": "নিয়োগকর্তার সতর্কতা চালু করুন",
    "removeWatchlist": "অনুসরণ তালিকা সরান",
    "officialVacancyNote": "প্রতিটি শূন্যপদ নিয়োগকর্তার সরকারি ওয়েবসাইটে যাচাই করুন।"
  },
  "ur": {
    "employerHeroKicker": "کیریئر کے مواقع",
    "employerHeroTitle": "اپنا اگلا قدم تلاش کریں",
    "employerHeroEmphasis": "پہلے شعبہ، پھر مقام۔",
    "employerHeroIntro": "پہلے اپنی پسند کا کام منتخب کریں، پھر کسی ملک یا دنیا بھر میں آجروں اور مواقع کو دیکھیں۔",
    "localWorkStepTitle": "کیا آپ قریب عملی کام تلاش کر رہے ہیں؟",
    "localWorkStepIntro": "شہر اور محلے کے لحاظ سے صفائی، باغبانی، گھریلو مدد، کمپیوٹر معاونت، دکان، ڈرائیونگ اور دیگر مقامی کام تلاش کریں۔",
    "exploreLocalWork": "مقامی کام دیکھیں",
    "postLocalJob": "مقامی ملازمت شائع کریں",
    "sectorStepTitle": "آپ کس قسم کا کام تلاش کر رہے ہیں؟",
    "sectorStepIntro": "کسی شعبے سے آغاز کریں، پھر ملک کے لحاظ سے فلٹر کریں یا عالمی مواقع دیکھیں۔",
    "vacancySectionTitle": "منسلک آجروں کی موجودہ آسامیاں",
    "watchlistTitle": "نئی آسامیوں کے لیے آجر کو فالو کریں",
    "watchlistIntro": "اس آلے پر آجر محفوظ کریں۔ وقتاً فوقتاً جانچ اور براؤزر الرٹس کے لیے یہ صفحہ کھلا رکھیں۔ ہر آسامی کا الرٹ ملنا یقینی نہیں۔",
    "enableAlert": "آجر کا الرٹ فعال کریں",
    "removeWatchlist": "فالو لسٹ ہٹائیں",
    "officialVacancyNote": "ہر آسامی کی تصدیق آجر کی سرکاری ویب سائٹ پر کریں۔"
  },
  "am": {
    "employerHeroKicker": "የሙያ እድሎች",
    "employerHeroTitle": "ቀጣዩን እርምጃዎን ያግኙ",
    "employerHeroEmphasis": "በዘርፍ ከዚያ በቦታ።",
    "employerHeroIntro": "መጀመሪያ የሚፈልጉትን የሥራ አይነት ይምረጡ። ከዚያ በአንድ ሀገር ወይም በዓለም ዙሪያ አሰሪዎችንና እድሎችን ያስሱ።",
    "localWorkStepTitle": "በአቅራቢያዎ ተግባራዊ ሥራ ይፈልጋሉ?",
    "localWorkStepIntro": "በከተማና በሰፈር መሠረት የጽዳት፣ የአትክልት፣ የቤት እርዳታ፣ የኮምፒውተር፣ የሱቅ፣ የመንዳትና ሌሎች ሥራዎችን ያግኙ።",
    "exploreLocalWork": "የአካባቢ ሥራን ያስሱ",
    "postLocalJob": "የአካባቢ ሥራ ያስታውቁ",
    "sectorStepTitle": "ምን ዓይነት ሥራ ይፈልጋሉ?",
    "sectorStepIntro": "በዘርፍ ይጀምሩ። ከዚያ በሀገር ያጣሩ ወይም ዓለም አቀፍ እድሎችን ያስሱ።",
    "vacancySectionTitle": "ከተገናኙ አሰሪዎች የተገኙ የአሁኑ ክፍት ቦታዎች",
    "watchlistTitle": "አዲስ ሥራዎችን ለማየት አሰሪን ይከታተሉ",
    "watchlistIntro": "አሰሪን በዚህ መሣሪያ ላይ ያስቀምጡ። ለወቅታዊ ምርመራና የአሳሽ ማሳወቂያ ይህን ገጽ ክፍት ያድርጉ። ሁሉም ክፍት ቦታዎች ላይ ማሳወቂያ ላይደርስ ይችላል።",
    "enableAlert": "የአሰሪ ማሳወቂያ ያብሩ",
    "removeWatchlist": "የክትትል ዝርዝርን ያስወግዱ",
    "officialVacancyNote": "እያንዳንዱን ሥራ በአሰሪው ኦፊሴላዊ ድረ-ገጽ ያረጋግጡ።"
  },
  "ha": {
    "employerHeroKicker": "Damarmakin sana’a",
    "employerHeroTitle": "Nemo mataki na gaba",
    "employerHeroEmphasis": "ta fanni, sannan wuri.",
    "employerHeroIntro": "Da farko zaɓi irin aikin da kake so. Sannan bincika masu ɗaukar aiki da damarmaki a ƙasa ɗaya ko a duniya.",
    "localWorkStepTitle": "Kana neman aikin hannu kusa da kai?",
    "localWorkStepIntro": "Nemo ayyukan tsaftacewa, lambu, taimakon gida, kwamfuta, shago, tuƙi da sauran ayyukan yankin ta gari da unguwa.",
    "exploreLocalWork": "Bincika aikin yankin",
    "postLocalJob": "Sanya aikin yankin",
    "sectorStepTitle": "Wane irin aiki kake nema?",
    "sectorStepIntro": "Fara da fanni. Sannan tace ta ƙasa ko bincika damarmaki a duniya.",
    "vacancySectionTitle": "Ayyukan yanzu daga masu ɗaukar aiki da aka haɗa",
    "watchlistTitle": "Bibiyi mai ɗaukar aiki don sabbin guraben aiki",
    "watchlistIntro": "Ajiye mai ɗaukar aiki a wannan na’ura. Bar shafin a buɗe don duba lokaci-lokaci da sanarwar burauza. Ba lallai sanarwar ta ƙunshi dukkan guraben ba.",
    "enableAlert": "Kunna sanarwar mai ɗaukar aiki",
    "removeWatchlist": "Cire jerin bibiyar",
    "officialVacancyNote": "Tabbatar da kowane gurbin aiki a shafin hukuma na mai ɗaukar aikin."
  },
  "yo": {
    "employerHeroKicker": "Àǹfààní iṣẹ́",
    "employerHeroTitle": "Wá ìgbésẹ̀ rẹ tó kàn",
    "employerHeroEmphasis": "nípasẹ̀ ẹ̀ka, lẹ́yìn náà ibi.",
    "employerHeroIntro": "Yan irú iṣẹ́ tí o fẹ́ kọ́kọ́. Lẹ́yìn náà ṣàwárí àwọn agbanisíṣẹ́ àti àǹfààní ní orílẹ̀-èdè kan tàbí káàkiri ayé.",
    "localWorkStepTitle": "Ṣé o ń wá iṣẹ́ ọwọ́ nítòsí rẹ?",
    "localWorkStepIntro": "Wá iṣẹ́ ìmọ́tótó, ọgbà, ìrànlọ́wọ́ ilé, kọ̀mpútà, ṣọ́ọ̀bù, awakọ̀ àti iṣẹ́ agbègbè mìíràn nípasẹ̀ ìlú àti àdúgbò.",
    "exploreLocalWork": "Ṣàwárí iṣẹ́ agbègbè",
    "postLocalJob": "Fi iṣẹ́ agbègbè síta",
    "sectorStepTitle": "Irú iṣẹ́ wo ni o ń wá?",
    "sectorStepIntro": "Bẹ̀rẹ̀ pẹ̀lú ẹ̀ka kan. Lẹ́yìn náà ṣe àlẹ̀mọ́ nípasẹ̀ orílẹ̀-èdè tàbí ṣàwárí àǹfààní káàkiri ayé.",
    "vacancySectionTitle": "Àwọn iṣẹ́ òfo lọ́wọ́lọ́wọ́ láti ọ̀dọ̀ àwọn agbanisíṣẹ́ tó so pọ̀",
    "watchlistTitle": "Tọ́pinpin agbanisíṣẹ́ fún àwọn iṣẹ́ tuntun",
    "watchlistIntro": "Fi agbanisíṣẹ́ pamọ́ sórí ẹ̀rọ yìí. Jẹ́ kí ojú-ìwé yìí ṣí sílẹ̀ fún àyẹ̀wò àti ìfitónilétí. Ìfitónilétí lè má bo gbogbo iṣẹ́.",
    "enableAlert": "Tan ìfitónilétí agbanisíṣẹ́",
    "removeWatchlist": "Yọ àkójọ ìtọ́pinpin kúrò",
    "officialVacancyNote": "Jẹ́rìí gbogbo iṣẹ́ lórí ojúlé òfin agbanisíṣẹ́."
  },
  "rw": {
    "employerHeroKicker": "Amahirwe y’akazi",
    "employerHeroTitle": "Shaka intambwe yawe ikurikira",
    "employerHeroEmphasis": "ukurikije urwego n’aho uri.",
    "employerHeroIntro": "Banza uhitemo ubwoko bw’akazi ushaka. Hanyuma urebe abakoresha n’amahirwe mu gihugu kimwe cyangwa ku isi hose.",
    "localWorkStepTitle": "Urashaka akazi koroheje hafi yawe?",
    "localWorkStepIntro": "Shakisha akazi ko gusukura, kwita ku busitani, gufasha mu rugo, mudasobwa, amaduka, gutwara imodoka n’indi mirimo yo hafi yawe.",
    "exploreLocalWork": "Reba akazi ko hafi",
    "postLocalJob": "Tangaza akazi ko hafi",
    "sectorStepTitle": "Ni akahe kazi ushaka?",
    "sectorStepIntro": "Tangira uhitamo urwego. Hanyuma ushakishe ukurikije igihugu cyangwa urebe amahirwe ku isi hose.",
    "vacancySectionTitle": "Imyanya y’akazi iriho ubu ituruka ku bakoresha bahujwe",
    "watchlistTitle": "Kurikirana umukoresha kugira ngo umenye akazi gashya",
    "watchlistIntro": "Bika umukoresha kuri iki gikoresho. Komeza uru rubuga rufunguye kugira ngo rukore igenzura n’imenyesha. Ntibishoboka ko imenyesha rigaragaza imyanya yose.",
    "enableAlert": "Fungura imenyesha ry’umukoresha",
    "removeWatchlist": "Kuraho urutonde rw’abo ukurikirana",
    "officialVacancyNote": "Emeza buri mwanya ku rubuga rwemewe rw’umukoresha."
  },
  "so": {
    "employerHeroKicker": "Fursadaha xirfadeed",
    "employerHeroTitle": "Raadi tallaabadaada xigta",
    "employerHeroEmphasis": "qaybta, dabadeed goobta.",
    "employerHeroIntro": "Marka hore dooro nooca shaqada aad rabto. Kadib sahami loo-shaqeeyayaasha iyo fursadaha dal ama adduunka oo dhan.",
    "localWorkStepTitle": "Ma raadineysaa shaqo gacanta ah oo kuu dhow?",
    "localWorkStepIntro": "Ka raadi nadaafad, beer-fal, caawinta guriga, kombiyuutar, dukaan, wadis iyo shaqooyin kale oo maxalli ah adigoo adeegsanaya magaalo iyo xaafad.",
    "exploreLocalWork": "Sahami shaqada deegaanka",
    "postLocalJob": "Soo bandhig shaqo maxalli ah",
    "sectorStepTitle": "Shaqo noocee ah ayaad raadineysaa?",
    "sectorStepIntro": "Ka bilow qayb shaqo. Kadib ku shaandhee dal ama sahami fursadaha adduunka.",
    "vacancySectionTitle": "Shaqooyinka hadda ka jira loo-shaqeeyayaasha ku xiran",
    "watchlistTitle": "La soco loo-shaqeeye si aad u hesho shaqooyin cusub",
    "watchlistIntro": "Ku kaydi loo-shaqeeye qalabkan. Boggan furnow si loo sameeyo hubin iyo digniino browser. Digniinuhu ma dabooli karaan dhammaan shaqooyinka.",
    "enableAlert": "Daar digniinta loo-shaqeeyaha",
    "removeWatchlist": "Ka saar liiska la socodka",
    "officialVacancyNote": "Shaqo kasta ka xaqiiji bogga rasmiga ah ee loo-shaqeeyaha."
  }
};
for(const [code,words] of Object.entries(NH_EMPLOYER_PAGE_WORDS))Object.assign(NH_UI[code],words);

const NH_EMPLOYER_STATUS_WORDS={
  "en": {
    "watchChooseEmployer": "Choose an employer first.",
    "watchNoNotifications": "This browser does not support notifications.",
    "watchAllowNotifications": "Allow notifications in your browser settings to enable this alert.",
    "watchActive": "Watching {name} on this device.",
    "watchKeepOpen": "Keep this page open for periodic checks.",
    "watchRemoved": "Employer watchlist removed from this device.",
    "liveFeedUnavailable": "Live feed temporarily unavailable",
    "liveFeedRetry": "We could not retrieve the connected employer feed. Please try again later.",
    "closingLabel": "Closes",
    "openPosition": "Open position",
    "sourceLabel": "Source",
    "checkedLabel": "checked",
    "previousListing": "Previous listing retained — recheck employer site",
    "newListing": "New listing"
  },
  "sw": {
    "watchChooseEmployer": "Chagua mwajiri kwanza.",
    "watchNoNotifications": "Kivinjari hiki hakiungi arifa.",
    "watchAllowNotifications": "Ruhusu arifa katika mipangilio ya kivinjari ili kuwasha tahadhari hii.",
    "watchActive": "Unamfuatilia {name} kwenye kifaa hiki.",
    "watchKeepOpen": "Acha ukurasa huu wazi kwa ukaguzi wa mara kwa mara.",
    "watchRemoved": "Orodha ya ufuatiliaji wa mwajiri imeondolewa kwenye kifaa hiki.",
    "liveFeedUnavailable": "Mtiririko wa nafasi haupatikani kwa sasa",
    "liveFeedRetry": "Hatukuweza kupata nafasi kutoka kwa mwajiri aliyeunganishwa. Jaribu tena baadaye.",
    "closingLabel": "Mwisho wa maombi",
    "openPosition": "Nafasi wazi",
    "sourceLabel": "Chanzo",
    "checkedLabel": "imekaguliwa",
    "previousListing": "Tangazo la awali limehifadhiwa — thibitisha kwenye tovuti ya mwajiri",
    "newListing": "Nafasi mpya"
  },
  "fr": {
    "watchChooseEmployer": "Choisissez d’abord un employeur.",
    "watchNoNotifications": "Ce navigateur ne prend pas en charge les notifications.",
    "watchAllowNotifications": "Autorisez les notifications dans les paramètres du navigateur.",
    "watchActive": "Suivi de {name} sur cet appareil.",
    "watchKeepOpen": "Gardez cette page ouverte pour les vérifications périodiques.",
    "watchRemoved": "La liste de suivi a été supprimée de cet appareil.",
    "liveFeedUnavailable": "Flux en direct temporairement indisponible",
    "liveFeedRetry": "Impossible de récupérer les offres connectées. Réessayez plus tard.",
    "closingLabel": "Clôture",
    "openPosition": "Poste ouvert",
    "sourceLabel": "Source",
    "checkedLabel": "vérifié",
    "previousListing": "Ancienne annonce conservée — vérifiez le site employeur",
    "newListing": "Nouvelle offre"
  },
  "de": {
    "watchChooseEmployer": "Wählen Sie zuerst einen Arbeitgeber.",
    "watchNoNotifications": "Dieser Browser unterstützt keine Benachrichtigungen.",
    "watchAllowNotifications": "Erlauben Sie Benachrichtigungen in den Browsereinstellungen.",
    "watchActive": "{name} wird auf diesem Gerät beobachtet.",
    "watchKeepOpen": "Lassen Sie diese Seite für regelmäßige Prüfungen geöffnet.",
    "watchRemoved": "Die Arbeitgeber-Beobachtung wurde von diesem Gerät entfernt.",
    "liveFeedUnavailable": "Live-Feed vorübergehend nicht verfügbar",
    "liveFeedRetry": "Die verbundenen Stellen konnten nicht abgerufen werden. Bitte versuchen Sie es später erneut.",
    "closingLabel": "Bewerbungsfrist",
    "openPosition": "Offene Stelle",
    "sourceLabel": "Quelle",
    "checkedLabel": "geprüft",
    "previousListing": "Frühere Anzeige gespeichert — Arbeitgeberseite erneut prüfen",
    "newListing": "Neue Stelle"
  },
  "es": {
    "watchChooseEmployer": "Elige primero un empleador.",
    "watchNoNotifications": "Este navegador no admite notificaciones.",
    "watchAllowNotifications": "Permite las notificaciones en la configuración del navegador.",
    "watchActive": "Siguiendo a {name} en este dispositivo.",
    "watchKeepOpen": "Mantén esta página abierta para las comprobaciones periódicas.",
    "watchRemoved": "Se eliminó el seguimiento de este dispositivo.",
    "liveFeedUnavailable": "El feed de vacantes no está disponible temporalmente",
    "liveFeedRetry": "No se pudieron recuperar las vacantes conectadas. Inténtalo más tarde.",
    "closingLabel": "Cierra",
    "openPosition": "Puesto abierto",
    "sourceLabel": "Fuente",
    "checkedLabel": "verificado",
    "previousListing": "Anuncio anterior conservado; vuelve a comprobar la web del empleador",
    "newListing": "Nueva oferta"
  },
  "pt": {
    "watchChooseEmployer": "Escolha primeiro um empregador.",
    "watchNoNotifications": "Este navegador não suporta notificações.",
    "watchAllowNotifications": "Permita notificações nas definições do navegador.",
    "watchActive": "A acompanhar {name} neste dispositivo.",
    "watchKeepOpen": "Mantenha esta página aberta para verificações periódicas.",
    "watchRemoved": "A lista de acompanhamento foi removida deste dispositivo.",
    "liveFeedUnavailable": "Feed de vagas temporariamente indisponível",
    "liveFeedRetry": "Não foi possível obter as vagas ligadas. Tente novamente mais tarde.",
    "closingLabel": "Termina",
    "openPosition": "Vaga aberta",
    "sourceLabel": "Fonte",
    "checkedLabel": "verificado",
    "previousListing": "Anúncio anterior mantido — confirme no site do empregador",
    "newListing": "Nova vaga"
  },
  "ar": {
    "watchChooseEmployer": "اختر صاحب العمل أولًا.",
    "watchNoNotifications": "هذا المتصفح لا يدعم الإشعارات.",
    "watchAllowNotifications": "اسمح بالإشعارات من إعدادات المتصفح لتفعيل التنبيه.",
    "watchActive": "تتم متابعة {name} على هذا الجهاز.",
    "watchKeepOpen": "اترك هذه الصفحة مفتوحة لإجراء الفحوصات الدورية.",
    "watchRemoved": "تمت إزالة قائمة المتابعة من هذا الجهاز.",
    "liveFeedUnavailable": "التحديث المباشر غير متاح مؤقتًا",
    "liveFeedRetry": "تعذر استرداد الوظائف من أصحاب العمل المتصلين. حاول لاحقًا.",
    "closingLabel": "آخر موعد",
    "openPosition": "وظيفة شاغرة",
    "sourceLabel": "المصدر",
    "checkedLabel": "تم التحقق",
    "previousListing": "تم الاحتفاظ بالإعلان السابق — تحقق من موقع صاحب العمل",
    "newListing": "وظيفة جديدة"
  },
  "hi": {
    "watchChooseEmployer": "पहले नियोक्ता चुनें।",
    "watchNoNotifications": "यह ब्राउज़र सूचनाओं का समर्थन नहीं करता।",
    "watchAllowNotifications": "इस अलर्ट को चालू करने के लिए ब्राउज़र सेटिंग में सूचनाओं की अनुमति दें।",
    "watchActive": "इस डिवाइस पर {name} पर नज़र रखी जा रही है।",
    "watchKeepOpen": "समय-समय पर जाँच के लिए यह पृष्ठ खुला रखें।",
    "watchRemoved": "इस डिवाइस से नियोक्ता वॉचलिस्ट हटा दी गई।",
    "liveFeedUnavailable": "लाइव फ़ीड अस्थायी रूप से उपलब्ध नहीं है",
    "liveFeedRetry": "जुड़े हुए नियोक्ता की रिक्तियाँ नहीं मिल सकीं। बाद में फिर प्रयास करें।",
    "closingLabel": "अंतिम तिथि",
    "openPosition": "खुला पद",
    "sourceLabel": "स्रोत",
    "checkedLabel": "जाँचा गया",
    "previousListing": "पुरानी सूची सुरक्षित है — नियोक्ता की वेबसाइट फिर जाँचें",
    "newListing": "नई रिक्ति"
  },
  "zh": {
    "watchChooseEmployer": "请先选择雇主。",
    "watchNoNotifications": "此浏览器不支持通知。",
    "watchAllowNotifications": "请在浏览器设置中允许通知以启用提醒。",
    "watchActive": "正在此设备上关注 {name}。",
    "watchKeepOpen": "请保持此页面打开以进行定期检查。",
    "watchRemoved": "已从此设备移除雇主关注列表。",
    "liveFeedUnavailable": "实时职位信息暂时不可用",
    "liveFeedRetry": "无法获取已连接雇主的职位，请稍后重试。",
    "closingLabel": "截止日期",
    "openPosition": "空缺职位",
    "sourceLabel": "来源",
    "checkedLabel": "已核实",
    "previousListing": "保留了旧职位信息，请重新核实雇主网站",
    "newListing": "新职位"
  },
  "bn": {
    "watchChooseEmployer": "প্রথমে একজন নিয়োগকর্তা বেছে নিন।",
    "watchNoNotifications": "এই ব্রাউজার বিজ্ঞপ্তি সমর্থন করে না।",
    "watchAllowNotifications": "সতর্কতা চালু করতে ব্রাউজার সেটিংসে বিজ্ঞপ্তির অনুমতি দিন।",
    "watchActive": "এই ডিভাইসে {name} অনুসরণ করা হচ্ছে।",
    "watchKeepOpen": "নিয়মিত পরীক্ষা করার জন্য এই পৃষ্ঠা খোলা রাখুন।",
    "watchRemoved": "এই ডিভাইস থেকে নিয়োগকর্তার অনুসরণ তালিকা সরানো হয়েছে।",
    "liveFeedUnavailable": "লাইভ ফিড সাময়িকভাবে অনুপলব্ধ",
    "liveFeedRetry": "সংযুক্ত নিয়োগকর্তার পদ পাওয়া যায়নি। পরে আবার চেষ্টা করুন।",
    "closingLabel": "শেষ তারিখ",
    "openPosition": "শূন্য পদ",
    "sourceLabel": "উৎস",
    "checkedLabel": "যাচাই করা হয়েছে",
    "previousListing": "আগের বিজ্ঞপ্তি রাখা হয়েছে — নিয়োগকর্তার সাইট আবার দেখুন",
    "newListing": "নতুন পদ"
  },
  "ur": {
    "watchChooseEmployer": "پہلے آجر منتخب کریں۔",
    "watchNoNotifications": "یہ براؤزر اطلاعات کی حمایت نہیں کرتا۔",
    "watchAllowNotifications": "اس الرٹ کو فعال کرنے کے لیے براؤزر کی ترتیبات میں اطلاعات کی اجازت دیں۔",
    "watchActive": "اس آلے پر {name} کی نگرانی جاری ہے۔",
    "watchKeepOpen": "باقاعدہ جانچ کے لیے یہ صفحہ کھلا رکھیں۔",
    "watchRemoved": "اس آلے سے آجر کی فہرست ہٹا دی گئی۔",
    "liveFeedUnavailable": "لائیو فیڈ عارضی طور پر دستیاب نہیں",
    "liveFeedRetry": "منسلک آجر کی آسامیاں حاصل نہیں ہو سکیں۔ بعد میں دوبارہ کوشش کریں۔",
    "closingLabel": "آخری تاریخ",
    "openPosition": "خالی آسامی",
    "sourceLabel": "ذریعہ",
    "checkedLabel": "تصدیق شدہ",
    "previousListing": "پچھلا اشتہار محفوظ ہے — آجر کی ویب سائٹ دوبارہ دیکھیں",
    "newListing": "نئی آسامی"
  },
  "am": {
    "watchChooseEmployer": "መጀመሪያ አሰሪ ይምረጡ።",
    "watchNoNotifications": "ይህ አሳሽ ማሳወቂያዎችን አይደግፍም።",
    "watchAllowNotifications": "ይህን ማሳወቂያ ለማብራት በአሳሽ ቅንብሮች ውስጥ ማሳወቂያዎችን ይፍቀዱ።",
    "watchActive": "{name} በዚህ መሣሪያ ላይ እየተከታተሉ ነው።",
    "watchKeepOpen": "ለወቅታዊ ምርመራ ይህን ገጽ ክፍት ያድርጉ።",
    "watchRemoved": "የአሰሪ ክትትል ዝርዝር ከዚህ መሣሪያ ተወግዷል።",
    "liveFeedUnavailable": "ቀጥታ የሥራ ዝርዝር ለጊዜው አይገኝም",
    "liveFeedRetry": "የተገናኘውን የአሰሪ ሥራ ማግኘት አልቻልንም። ቆይተው ይሞክሩ።",
    "closingLabel": "የመጨረሻ ቀን",
    "openPosition": "ክፍት የሥራ ቦታ",
    "sourceLabel": "ምንጭ",
    "checkedLabel": "ተረጋግጧል",
    "previousListing": "የቀድሞ ማስታወቂያ ተቀምጧል — የአሰሪውን ድረ-ገጽ እንደገና ያረጋግጡ",
    "newListing": "አዲስ ሥራ"
  },
  "ha": {
    "watchChooseEmployer": "Da farko zaɓi mai ɗaukar aiki.",
    "watchNoNotifications": "Wannan burauzar ba ta tallafa wa sanarwa.",
    "watchAllowNotifications": "Ba da izinin sanarwa a saitunan burauza domin kunna wannan faɗakarwa.",
    "watchActive": "Ana bibiyar {name} a wannan na’ura.",
    "watchKeepOpen": "Bar wannan shafi a buɗe don dubawa lokaci-lokaci.",
    "watchRemoved": "An cire jerin bibiyar mai ɗaukar aiki daga wannan na’ura.",
    "liveFeedUnavailable": "Ba a samun sabbin ayyuka na ɗan lokaci",
    "liveFeedRetry": "Ba mu iya samo ayyukan masu ɗaukar aiki da aka haɗa ba. Sake gwadawa daga baya.",
    "closingLabel": "Ranar ƙarshe",
    "openPosition": "Gurbin aiki a buɗe",
    "sourceLabel": "Tushe",
    "checkedLabel": "an duba",
    "previousListing": "An ajiye tsohuwar sanarwa — sake duba shafin mai ɗaukar aiki",
    "newListing": "Sabon gurbin aiki"
  },
  "yo": {
    "watchChooseEmployer": "Yan agbanisíṣẹ́ kọ́kọ́.",
    "watchNoNotifications": "Ẹ̀rọ aṣàwákiri yìí kò ṣe àtìlẹ́yìn ìfitónilétí.",
    "watchAllowNotifications": "Fún ìfitónilétí ní àṣẹ nínú ètò aṣàwákiri láti tan ìkìlọ̀ yìí.",
    "watchActive": "A ń tọ́pinpin {name} lórí ẹ̀rọ yìí.",
    "watchKeepOpen": "Jẹ́ kí ojú-ìwé yìí ṣí sílẹ̀ fún àyẹ̀wò déédéé.",
    "watchRemoved": "A ti yọ àkójọ ìtọ́pinpin agbanisíṣẹ́ kúrò lórí ẹ̀rọ yìí.",
    "liveFeedUnavailable": "Ìkó àwọn iṣẹ́ tuntun kò sí fún ìgbà díẹ̀",
    "liveFeedRetry": "A kò lè gba àwọn iṣẹ́ láti ọ̀dọ̀ àwọn agbanisíṣẹ́ tó so pọ̀. Gbìyànjú lẹ́ẹ̀kansi lẹ́yìn náà.",
    "closingLabel": "Ọjọ́ ìparí",
    "openPosition": "Iṣẹ́ tó ṣí sílẹ̀",
    "sourceLabel": "Orísun",
    "checkedLabel": "a ti ṣàyẹ̀wò",
    "previousListing": "A pa ìkéde àtijọ́ mọ́ — tún ṣàyẹ̀wò ojúlé agbanisíṣẹ́",
    "newListing": "Iṣẹ́ tuntun"
  },
  "rw": {
    "watchChooseEmployer": "Banza uhitemo umukoresha.",
    "watchNoNotifications": "Uru rubuga ntirushyigikira imenyesha.",
    "watchAllowNotifications": "Emera imenyesha mu miterere y’urubuga kugira ngo ukore iri menyesha.",
    "watchActive": "Urimo gukurikirana {name} kuri iki gikoresho.",
    "watchKeepOpen": "Komeza uru rubuga rufunguye kugira ngo rugenzure buri gihe.",
    "watchRemoved": "Urutonde rw’umukoresha ukurikirana rwakuwe kuri iki gikoresho.",
    "liveFeedUnavailable": "Amakuru y’akazi mashya ntabonetse by’agateganyo",
    "liveFeedRetry": "Ntitwabashije kubona imyanya y’abakoresha bahujwe. Ongera ugerageze nyuma.",
    "closingLabel": "Itariki ntarengwa",
    "openPosition": "Umwanya w’akazi ufunguye",
    "sourceLabel": "Inkomoko",
    "checkedLabel": "byagenzuwe",
    "previousListing": "Itangazo rya kera ryasigaye — ongera ugenzure urubuga rw’umukoresha",
    "newListing": "Akazi gashya"
  },
  "so": {
    "watchChooseEmployer": "Marka hore dooro loo-shaqeeye.",
    "watchNoNotifications": "Browser-kan ma taageero ogeysiisyada.",
    "watchAllowNotifications": "Oggolow ogeysiisyada dejimaha browser-ka si digniintan loo hawlgeliyo.",
    "watchActive": "{name} ayaa qalabkan lagula socdaa.",
    "watchKeepOpen": "Boggan furnow si loo sameeyo hubin joogto ah.",
    "watchRemoved": "Liiska loo-shaqeeyaha laga la socday waa laga saaray qalabkan.",
    "liveFeedUnavailable": "Xogta shaqooyinka tooska ah si ku meel gaar ah uma jirto",
    "liveFeedRetry": "Ma soo heli karno shaqooyinka loo-shaqeeyaha ku xiran. Mar kale isku day goor dambe.",
    "closingLabel": "Waqtiga kama dambaysta ah",
    "openPosition": "Shaqo bannaan",
    "sourceLabel": "Isha",
    "checkedLabel": "la hubiyey",
    "previousListing": "Xayeysiis hore waa la hayey — mar kale ka hubi bogga loo-shaqeeyaha",
    "newListing": "Shaqo cusub"
  }
};
for(const [code,words] of Object.entries(NH_EMPLOYER_STATUS_WORDS))Object.assign(NH_UI[code],words);

const NH_EMPLOYER_FEED_COUNT_WORDS={
  "en": {
    "listedVacancies": "listed vacancies",
    "feedsRefreshed": "feeds refreshed",
    "feedsUnavailable": "temporarily unavailable",
    "snapshotStale": "snapshot is stale"
  },
  "sw": {
    "listedVacancies": "nafasi zilizoorodheshwa",
    "feedsRefreshed": "mitiririko imesasishwa",
    "feedsUnavailable": "hazipatikani kwa sasa",
    "snapshotStale": "taarifa zilizohifadhiwa zimepitwa na wakati"
  },
  "fr": {
    "listedVacancies": "offres répertoriées",
    "feedsRefreshed": "flux actualisés",
    "feedsUnavailable": "temporairement indisponibles",
    "snapshotStale": "données en cache anciennes"
  },
  "de": {
    "listedVacancies": "aufgeführte Stellen",
    "feedsRefreshed": "Feeds aktualisiert",
    "feedsUnavailable": "vorübergehend nicht verfügbar",
    "snapshotStale": "Datenstand ist veraltet"
  },
  "es": {
    "listedVacancies": "vacantes publicadas",
    "feedsRefreshed": "fuentes actualizadas",
    "feedsUnavailable": "temporalmente no disponibles",
    "snapshotStale": "datos desactualizados"
  },
  "pt": {
    "listedVacancies": "vagas listadas",
    "feedsRefreshed": "feeds atualizados",
    "feedsUnavailable": "temporariamente indisponíveis",
    "snapshotStale": "dados desatualizados"
  },
  "ar": {
    "listedVacancies": "وظائف مدرجة",
    "feedsRefreshed": "مصادر تم تحديثها",
    "feedsUnavailable": "غير متاحة مؤقتًا",
    "snapshotStale": "البيانات قديمة"
  },
  "hi": {
    "listedVacancies": "सूचीबद्ध रिक्तियाँ",
    "feedsRefreshed": "फ़ीड अपडेट हुए",
    "feedsUnavailable": "अस्थायी रूप से अनुपलब्ध",
    "snapshotStale": "डेटा पुराना है"
  },
  "zh": {
    "listedVacancies": "个已列出的职位",
    "feedsRefreshed": "个信息源已刷新",
    "feedsUnavailable": "暂时不可用",
    "snapshotStale": "数据快照已过期"
  },
  "bn": {
    "listedVacancies": "টি তালিকাভুক্ত পদ",
    "feedsRefreshed": "টি ফিড হালনাগাদ হয়েছে",
    "feedsUnavailable": "সাময়িকভাবে অনুপলব্ধ",
    "snapshotStale": "তথ্য পুরোনো"
  },
  "ur": {
    "listedVacancies": "درج شدہ آسامیاں",
    "feedsRefreshed": "فیڈز تازہ ہوئیں",
    "feedsUnavailable": "عارضی طور پر دستیاب نہیں",
    "snapshotStale": "ڈیٹا پرانا ہے"
  },
  "am": {
    "listedVacancies": "የተዘረዘሩ ክፍት ቦታዎች",
    "feedsRefreshed": "ምንጮች ታድሰዋል",
    "feedsUnavailable": "ለጊዜው አይገኙም",
    "snapshotStale": "የተቀመጠው መረጃ ያረጀ ነው"
  },
  "ha": {
    "listedVacancies": "guraben aiki da aka jera",
    "feedsRefreshed": "an sabunta hanyoyin bayanai",
    "feedsUnavailable": "ba sa samuwa na ɗan lokaci",
    "snapshotStale": "bayanan da aka ajiye sun tsufa"
  },
  "yo": {
    "listedVacancies": "àwọn iṣẹ́ tí a ṣe àkójọ",
    "feedsRefreshed": "àwọn orísun ti tún ṣe àtúnṣe",
    "feedsUnavailable": "kò sí fún ìgbà díẹ̀",
    "snapshotStale": "àwòrán dátà ti di àtijọ́"
  },
  "rw": {
    "listedVacancies": "imyanya y’akazi yagaragajwe",
    "feedsRefreshed": "amakuru mashya yabonetse",
    "feedsUnavailable": "ntiboneka by’agateganyo",
    "snapshotStale": "amakuru yabitswe yarashaje"
  },
  "so": {
    "listedVacancies": "shaqooyin la taxay",
    "feedsRefreshed": "xogaha waa la cusboonaysiiyey",
    "feedsUnavailable": "si ku meel gaar ah lama heli karo",
    "snapshotStale": "xogtii kaydsanayd waa duugowday"
  }
};
for(const [code,words] of Object.entries(NH_EMPLOYER_FEED_COUNT_WORDS))Object.assign(NH_UI[code],words);

const NH_HOME_PAGE_WORDS={
  "en": {
    "homeKicker": "JOBS · LEARNING · FUNDING",
    "homeIntro": "Find work, fund your studies and build new skills — from your neighbourhood to anywhere in the world.",
    "homeLiveDiscovery": "LIVE DISCOVERY",
    "homeSmartIntro": "One search brings together work, learning and opportunities from around the world.",
    "homeLiveVacancies": "Live vacancies",
    "homeFundStudy": "Fund your study",
    "homeGrowSkills": "Grow your skills",
    "homeLocalGlobal": "Local to global",
    "homeBuiltForEveryone": "Built for everyone",
    "homeExploreAll": "Explore all opportunities"
  },
  "sw": {
    "homeKicker": "KAZI · MAFUNZO · UFADHILI",
    "homeIntro": "Tafuta kazi, pata ufadhili wa masomo na jenga ujuzi mpya — kutoka mtaani kwako hadi popote duniani.",
    "homeLiveDiscovery": "FURSA MPYA",
    "homeSmartIntro": "Utafutaji mmoja unakusanya kazi, masomo na fursa kutoka kote duniani.",
    "homeLiveVacancies": "Nafasi za kazi zilizopo",
    "homeFundStudy": "Pata ufadhili wa masomo",
    "homeGrowSkills": "Ongeza ujuzi wako",
    "homeLocalGlobal": "Kutoka eneo lako hadi dunia",
    "homeBuiltForEveryone": "Kwa kila mtu",
    "homeExploreAll": "Chunguza fursa zote"
  },
  "fr": {
    "homeKicker": "EMPLOI · FORMATION · FINANCEMENT",
    "homeIntro": "Trouvez un emploi, financez vos études et développez vos compétences, de votre quartier au reste du monde.",
    "homeLiveDiscovery": "NOUVELLES OPPORTUNITÉS",
    "homeSmartIntro": "Une recherche rassemble emplois, formations et opportunités du monde entier.",
    "homeLiveVacancies": "Offres en cours",
    "homeFundStudy": "Financer vos études",
    "homeGrowSkills": "Développer vos compétences",
    "homeLocalGlobal": "Du local au mondial",
    "homeBuiltForEveryone": "Conçu pour tous",
    "homeExploreAll": "Explorer toutes les opportunités"
  },
  "de": {
    "homeKicker": "JOBS · LERNEN · FÖRDERUNG",
    "homeIntro": "Finden Sie Arbeit, finanzieren Sie Ihr Studium und entwickeln Sie neue Fähigkeiten – von Ihrer Nachbarschaft bis weltweit.",
    "homeLiveDiscovery": "AKTUELLE ENTDECKUNGEN",
    "homeSmartIntro": "Eine Suche bündelt Arbeit, Lernen und Möglichkeiten aus aller Welt.",
    "homeLiveVacancies": "Aktuelle Stellen",
    "homeFundStudy": "Studium finanzieren",
    "homeGrowSkills": "Fähigkeiten ausbauen",
    "homeLocalGlobal": "Lokal bis global",
    "homeBuiltForEveryone": "Für alle gemacht",
    "homeExploreAll": "Alle Möglichkeiten entdecken"
  },
  "es": {
    "homeKicker": "EMPLEO · FORMACIÓN · FINANCIACIÓN",
    "homeIntro": "Encuentra trabajo, financia tus estudios y desarrolla nuevas habilidades, desde tu barrio hasta cualquier lugar del mundo.",
    "homeLiveDiscovery": "NUEVAS OPORTUNIDADES",
    "homeSmartIntro": "Una búsqueda reúne empleo, aprendizaje y oportunidades de todo el mundo.",
    "homeLiveVacancies": "Vacantes activas",
    "homeFundStudy": "Financia tus estudios",
    "homeGrowSkills": "Desarrolla tus habilidades",
    "homeLocalGlobal": "De lo local a lo global",
    "homeBuiltForEveryone": "Pensado para todos",
    "homeExploreAll": "Explorar todas las oportunidades"
  },
  "pt": {
    "homeKicker": "EMPREGO · APRENDIZAGEM · FINANCIAMENTO",
    "homeIntro": "Encontre trabalho, financie os seus estudos e desenvolva novas competências — do seu bairro a qualquer lugar do mundo.",
    "homeLiveDiscovery": "NOVAS OPORTUNIDADES",
    "homeSmartIntro": "Uma pesquisa reúne trabalho, aprendizagem e oportunidades de todo o mundo.",
    "homeLiveVacancies": "Vagas ativas",
    "homeFundStudy": "Financie os seus estudos",
    "homeGrowSkills": "Desenvolva competências",
    "homeLocalGlobal": "Do local ao global",
    "homeBuiltForEveryone": "Feito para todos",
    "homeExploreAll": "Explorar todas as oportunidades"
  },
  "ar": {
    "homeKicker": "وظائف · تعلم · تمويل",
    "homeIntro": "اعثر على عمل ومصادر لتمويل دراستك وطوّر مهارات جديدة، من منطقتك إلى أي مكان في العالم.",
    "homeLiveDiscovery": "فرص جديدة",
    "homeSmartIntro": "يجمع بحث واحد الوظائف والتعلم والفرص من جميع أنحاء العالم.",
    "homeLiveVacancies": "وظائف متاحة الآن",
    "homeFundStudy": "موّل دراستك",
    "homeGrowSkills": "طوّر مهاراتك",
    "homeLocalGlobal": "من المحلي إلى العالمي",
    "homeBuiltForEveryone": "مصمم للجميع",
    "homeExploreAll": "استكشف جميع الفرص"
  },
  "hi": {
    "homeKicker": "नौकरी · सीखना · वित्तपोषण",
    "homeIntro": "अपने इलाके से लेकर दुनिया में कहीं भी नौकरी खोजें, पढ़ाई के लिए सहायता पाएँ और नए कौशल विकसित करें।",
    "homeLiveDiscovery": "नए अवसर",
    "homeSmartIntro": "एक खोज दुनिया भर की नौकरियों, सीखने और अवसरों को एक जगह लाती है।",
    "homeLiveVacancies": "उपलब्ध नौकरियाँ",
    "homeFundStudy": "पढ़ाई के लिए सहायता पाएँ",
    "homeGrowSkills": "अपने कौशल बढ़ाएँ",
    "homeLocalGlobal": "स्थानीय से वैश्विक",
    "homeBuiltForEveryone": "सभी के लिए",
    "homeExploreAll": "सभी अवसर देखें"
  },
  "zh": {
    "homeKicker": "工作 · 学习 · 资助",
    "homeIntro": "寻找工作、获得学习资助并培养新技能，从社区附近到世界各地。",
    "homeLiveDiscovery": "最新机会",
    "homeSmartIntro": "一次搜索即可汇集来自世界各地的工作、学习和发展机会。",
    "homeLiveVacancies": "当前职位",
    "homeFundStudy": "为学习筹集资金",
    "homeGrowSkills": "提升技能",
    "homeLocalGlobal": "从本地走向全球",
    "homeBuiltForEveryone": "面向所有人",
    "homeExploreAll": "探索全部机会"
  },
  "bn": {
    "homeKicker": "চাকরি · শেখা · অর্থায়ন",
    "homeIntro": "আপনার এলাকা থেকে বিশ্বের যেকোনো স্থানে কাজ খুঁজুন, পড়াশোনার অর্থায়ন পান এবং নতুন দক্ষতা গড়ুন।",
    "homeLiveDiscovery": "নতুন সুযোগ",
    "homeSmartIntro": "একটি অনুসন্ধানে সারা বিশ্বের কাজ, শেখা ও সুযোগ একত্রে পাওয়া যায়।",
    "homeLiveVacancies": "বর্তমান চাকরি",
    "homeFundStudy": "পড়াশোনার অর্থায়ন করুন",
    "homeGrowSkills": "দক্ষতা বাড়ান",
    "homeLocalGlobal": "স্থানীয় থেকে বৈশ্বিক",
    "homeBuiltForEveryone": "সবার জন্য তৈরি",
    "homeExploreAll": "সব সুযোগ দেখুন"
  },
  "ur": {
    "homeKicker": "ملازمت · سیکھنا · مالی معاونت",
    "homeIntro": "اپنے محلے سے دنیا کے کسی بھی حصے تک ملازمت تلاش کریں، تعلیم کے لیے مالی مدد حاصل کریں اور نئی مہارتیں سیکھیں۔",
    "homeLiveDiscovery": "نئے مواقع",
    "homeSmartIntro": "ایک تلاش دنیا بھر کی ملازمتوں، تعلیم اور مواقع کو یکجا کرتی ہے۔",
    "homeLiveVacancies": "موجودہ آسامیاں",
    "homeFundStudy": "تعلیم کے لیے مالی مدد",
    "homeGrowSkills": "اپنی مہارتیں بڑھائیں",
    "homeLocalGlobal": "مقامی سے عالمی",
    "homeBuiltForEveryone": "سب کے لیے",
    "homeExploreAll": "تمام مواقع دیکھیں"
  },
  "am": {
    "homeKicker": "ሥራ · ትምህርት · ድጋፍ",
    "homeIntro": "ከአካባቢዎ እስከ ዓለም ድረስ ሥራ ያግኙ፣ የትምህርት ድጋፍ ይፈልጉ እና አዲስ ክህሎቶችን ያዳብሩ።",
    "homeLiveDiscovery": "አዳዲስ እድሎች",
    "homeSmartIntro": "አንድ ፍለጋ ከዓለም ዙሪያ ሥራዎችን፣ ትምህርትንና እድሎችን ያገናኛል።",
    "homeLiveVacancies": "አሁን ያሉ ሥራዎች",
    "homeFundStudy": "ትምህርትዎን ያስደግፉ",
    "homeGrowSkills": "ክህሎቶችዎን ያሳድጉ",
    "homeLocalGlobal": "ከአካባቢ እስከ ዓለም",
    "homeBuiltForEveryone": "ለሁሉም የተዘጋጀ",
    "homeExploreAll": "ሁሉንም እድሎች ያስሱ"
  },
  "ha": {
    "homeKicker": "AIKI · KOYO · TALLAFI",
    "homeIntro": "Nemo aiki, tallafa wa karatunka da gina sabbin ƙwarewa — daga unguwarka zuwa ko’ina a duniya.",
    "homeLiveDiscovery": "SABABIN DAMARMAKI",
    "homeSmartIntro": "Bincike guda yana haɗa ayyuka, koyo da damarmaki daga ko’ina a duniya.",
    "homeLiveVacancies": "Guraben aiki a yanzu",
    "homeFundStudy": "Tallafa wa karatunka",
    "homeGrowSkills": "Ƙara ƙwarewarka",
    "homeLocalGlobal": "Daga yanki zuwa duniya",
    "homeBuiltForEveryone": "An yi wa kowa",
    "homeExploreAll": "Bincika duk damarmaki"
  },
  "yo": {
    "homeKicker": "IṢẸ́ · Ẹ̀KỌ́ · ÌRÀNLỌ́WỌ́",
    "homeIntro": "Wá iṣẹ́, rí ìrànlọ́wọ́ fún ẹ̀kọ́ rẹ, kí o sì kọ́ ọgbọ́n tuntun — láti àdúgbò rẹ dé ibikíbi káàkiri ayé.",
    "homeLiveDiscovery": "ÀǸFÀÀNÍ TUNTUN",
    "homeSmartIntro": "Ìwádìí kan so iṣẹ́, ẹ̀kọ́ àti àǹfààní káàkiri ayé pọ̀.",
    "homeLiveVacancies": "Àwọn iṣẹ́ tó wà lọ́wọ́lọ́wọ́",
    "homeFundStudy": "Pèsè owó fún ẹ̀kọ́ rẹ",
    "homeGrowSkills": "Mú ọgbọ́n rẹ pọ̀ sí i",
    "homeLocalGlobal": "Láti agbègbè dé àgbáyé",
    "homeBuiltForEveryone": "Fún gbogbo ènìyàn",
    "homeExploreAll": "Ṣàwárí gbogbo àǹfààní"
  },
  "rw": {
    "homeKicker": "AKAZI · KWIGA · INKUNGA",
    "homeIntro": "Shakisha akazi, ubone inkunga y’amasomo kandi wunguke ubumenyi bushya — uhereye aho utuye kugeza ku isi hose.",
    "homeLiveDiscovery": "AMAHIRWE MASHYA",
    "homeSmartIntro": "Ishakisha rimwe rihuza akazi, kwiga n’amahirwe aturutse ku isi hose.",
    "homeLiveVacancies": "Imyanya y’akazi ihari",
    "homeFundStudy": "Shaka inkunga y’amasomo",
    "homeGrowSkills": "Ongera ubumenyi bwawe",
    "homeLocalGlobal": "Kuva hafi kugera ku isi",
    "homeBuiltForEveryone": "Byagenewe bose",
    "homeExploreAll": "Shakisha amahirwe yose"
  },
  "so": {
    "homeKicker": "SHAQO · WAXBARASHO · MAALGELIN",
    "homeIntro": "Raadi shaqo, hel maalgelin waxbarasho oo dhis xirfado cusub — laga bilaabo xaafaddaada ilaa meel kasta oo adduunka ah.",
    "homeLiveDiscovery": "FURSADO CUSUB",
    "homeSmartIntro": "Hal raadis ayaa isku keena shaqo, waxbarasho iyo fursado ka kala yimaada adduunka.",
    "homeLiveVacancies": "Shaqooyinka hadda bannaan",
    "homeFundStudy": "Maalgeli waxbarashadaada",
    "homeGrowSkills": "Kobci xirfadahaaga",
    "homeLocalGlobal": "Deegaanka ilaa adduunka",
    "homeBuiltForEveryone": "Qof walba loogu talagalay",
    "homeExploreAll": "Sahami dhammaan fursadaha"
  }
};
for(const [code,words] of Object.entries(NH_HOME_PAGE_WORDS))Object.assign(NH_UI[code],words);

const NH_HOME_TONE_WORDS={
  "en": {
    "homeKicker": "WORK. LEARN. GROW.",
    "homeHero": "Find work, build skills and explore opportunities.",
    "homeIntro": "Explore job listings, local work, scholarships and courses from sources around the world.",
    "smartFinder": "OPPORTUNITY SEARCH",
    "nextChapter": "Start with what you need.",
    "homeLiveDiscovery": "SEARCH OPPORTUNITIES",
    "homeSmartIntro": "Search for jobs, learning and funding in one place.",
    "homeLocalGlobal": "From nearby jobs to global opportunities",
    "homeBuiltForEveryone": "Jobs, study and skills in one place."
  },
  "sw": {
    "homeKicker": "FANYA KAZI. JIFUNZE. KUA.",
    "homeHero": "Tafuta kazi, jenga ujuzi na chunguza fursa.",
    "homeIntro": "Chunguza matangazo ya kazi, kazi za karibu, ufadhili wa masomo na kozi kutoka vyanzo duniani kote.",
    "smartFinder": "TAFUTA FURSA",
    "nextChapter": "Anza na unachohitaji.",
    "homeLiveDiscovery": "CHUNGUZA FURSA",
    "homeSmartIntro": "Tafuta kazi, masomo na ufadhili katika sehemu moja.",
    "homeLocalGlobal": "Kutoka kazi za karibu hadi fursa za kimataifa",
    "homeBuiltForEveryone": "Kazi, masomo na ujuzi sehemu moja."
  },
  "fr": {
    "homeKicker": "TRAVAILLER. APPRENDRE. ÉVOLUER.",
    "homeHero": "Trouvez un emploi, développez vos compétences et explorez les opportunités.",
    "homeIntro": "Consultez des offres d’emploi, des emplois locaux, des bourses et des cours provenant de sources du monde entier.",
    "smartFinder": "RECHERCHE D’OPPORTUNITÉS",
    "nextChapter": "Commencez par ce dont vous avez besoin.",
    "homeLiveDiscovery": "RECHERCHER DES OPPORTUNITÉS",
    "homeSmartIntro": "Recherchez emplois, formations et financements au même endroit.",
    "homeLocalGlobal": "Des emplois près de chez vous aux opportunités mondiales",
    "homeBuiltForEveryone": "Emploi, études et compétences au même endroit."
  },
  "de": {
    "homeKicker": "ARBEITEN. LERNEN. WACHSEN.",
    "homeHero": "Finden Sie Arbeit, bauen Sie Fähigkeiten auf und entdecken Sie Möglichkeiten.",
    "homeIntro": "Entdecken Sie Stellenangebote, lokale Arbeit, Stipendien und Kurse aus Quellen weltweit.",
    "smartFinder": "MÖGLICHKEITEN SUCHEN",
    "nextChapter": "Beginnen Sie mit Ihrem Bedarf.",
    "homeLiveDiscovery": "MÖGLICHKEITEN SUCHEN",
    "homeSmartIntro": "Suchen Sie Jobs, Lernangebote und Förderungen an einem Ort.",
    "homeLocalGlobal": "Von Jobs in Ihrer Nähe bis zu weltweiten Möglichkeiten",
    "homeBuiltForEveryone": "Arbeit, Studium und Fähigkeiten an einem Ort."
  },
  "es": {
    "homeKicker": "TRABAJA. APRENDE. CRECE.",
    "homeHero": "Encuentra trabajo, desarrolla habilidades y explora oportunidades.",
    "homeIntro": "Consulta ofertas de empleo, trabajo local, becas y cursos de fuentes de todo el mundo.",
    "smartFinder": "BUSCAR OPORTUNIDADES",
    "nextChapter": "Empieza por lo que necesitas.",
    "homeLiveDiscovery": "BUSCAR OPORTUNIDADES",
    "homeSmartIntro": "Busca empleo, formación y financiación en un solo lugar.",
    "homeLocalGlobal": "De los empleos cercanos a las oportunidades globales",
    "homeBuiltForEveryone": "Empleo, estudios y habilidades en un solo lugar."
  },
  "pt": {
    "homeKicker": "TRABALHE. APRENDA. CRESÇA.",
    "homeHero": "Encontre trabalho, desenvolva competências e explore oportunidades.",
    "homeIntro": "Consulte ofertas de emprego, trabalho local, bolsas e cursos de fontes de todo o mundo.",
    "smartFinder": "PESQUISAR OPORTUNIDADES",
    "nextChapter": "Comece pelo que procura.",
    "homeLiveDiscovery": "PESQUISAR OPORTUNIDADES",
    "homeSmartIntro": "Pesquise empregos, aprendizagem e financiamento num só lugar.",
    "homeLocalGlobal": "De empregos próximos a oportunidades globais",
    "homeBuiltForEveryone": "Emprego, estudos e competências num só lugar."
  },
  "ar": {
    "homeKicker": "اعمل. تعلّم. تطوّر.",
    "homeHero": "اعثر على عمل وطوّر مهاراتك واستكشف الفرص.",
    "homeIntro": "استكشف الوظائف والأعمال المحلية والمنح والدورات من مصادر حول العالم.",
    "smartFinder": "البحث عن الفرص",
    "nextChapter": "ابدأ بما تحتاج إليه.",
    "homeLiveDiscovery": "استكشف الفرص",
    "homeSmartIntro": "ابحث عن الوظائف والتعلم والتمويل في مكان واحد.",
    "homeLocalGlobal": "من الوظائف القريبة إلى الفرص العالمية",
    "homeBuiltForEveryone": "العمل والدراسة والمهارات في مكان واحد."
  },
  "hi": {
    "homeKicker": "काम करें। सीखें। आगे बढ़ें।",
    "homeHero": "नौकरी खोजें, कौशल विकसित करें और अवसर देखें।",
    "homeIntro": "दुनिया भर के स्रोतों से नौकरी, स्थानीय काम, छात्रवृत्ति और पाठ्यक्रम खोजें।",
    "smartFinder": "अवसर खोजें",
    "nextChapter": "अपनी ज़रूरत से शुरुआत करें।",
    "homeLiveDiscovery": "अवसर खोजें",
    "homeSmartIntro": "नौकरी, सीखने और वित्तीय सहायता एक जगह खोजें।",
    "homeLocalGlobal": "पास की नौकरियों से वैश्विक अवसरों तक",
    "homeBuiltForEveryone": "नौकरी, पढ़ाई और कौशल एक जगह।"
  },
  "zh": {
    "homeKicker": "工作。学习。成长。",
    "homeHero": "寻找工作、提升技能并探索机会。",
    "homeIntro": "查找来自世界各地的职位、本地工作、奖学金和课程。",
    "smartFinder": "机会搜索",
    "nextChapter": "从您的实际需求开始。",
    "homeLiveDiscovery": "搜索机会",
    "homeSmartIntro": "在一个地方搜索工作、学习和资助信息。",
    "homeLocalGlobal": "从附近工作到全球机会",
    "homeBuiltForEveryone": "工作、学习和技能，一站获取。"
  },
  "bn": {
    "homeKicker": "কাজ করুন। শিখুন। এগিয়ে যান।",
    "homeHero": "চাকরি খুঁজুন, দক্ষতা বাড়ান এবং সুযোগ দেখুন।",
    "homeIntro": "বিশ্বজুড়ে বিভিন্ন উৎস থেকে চাকরি, স্থানীয় কাজ, বৃত্তি ও কোর্স খুঁজুন।",
    "smartFinder": "সুযোগ অনুসন্ধান",
    "nextChapter": "আপনার প্রয়োজন দিয়ে শুরু করুন।",
    "homeLiveDiscovery": "সুযোগ খুঁজুন",
    "homeSmartIntro": "এক জায়গায় চাকরি, শেখা ও অর্থায়ন খুঁজুন।",
    "homeLocalGlobal": "কাছের কাজ থেকে বৈশ্বিক সুযোগ",
    "homeBuiltForEveryone": "চাকরি, পড়াশোনা ও দক্ষতা এক জায়গায়।"
  },
  "ur": {
    "homeKicker": "کام کریں۔ سیکھیں۔ آگے بڑھیں۔",
    "homeHero": "ملازمت تلاش کریں، مہارتیں بنائیں اور مواقع دیکھیں۔",
    "homeIntro": "دنیا بھر کے ذرائع سے ملازمتیں، مقامی کام، وظائف اور کورسز تلاش کریں۔",
    "smartFinder": "مواقع تلاش کریں",
    "nextChapter": "اپنی ضرورت سے آغاز کریں۔",
    "homeLiveDiscovery": "مواقع تلاش کریں",
    "homeSmartIntro": "ملازمت، تعلیم اور مالی معاونت ایک جگہ تلاش کریں۔",
    "homeLocalGlobal": "قریبی ملازمتوں سے عالمی مواقع تک",
    "homeBuiltForEveryone": "ملازمت، تعلیم اور مہارتیں ایک جگہ۔"
  },
  "am": {
    "homeKicker": "ሥራ። ተማር። እደግ።",
    "homeHero": "ሥራ ያግኙ፣ ክህሎቶችን ያዳብሩ እና እድሎችን ያስሱ።",
    "homeIntro": "ከዓለም ዙሪያ ምንጮች የሥራ ማስታወቂያዎችን፣ የአካባቢ ሥራዎችን፣ ስኮላርሺፖችንና ኮርሶችን ያግኙ።",
    "smartFinder": "እድሎችን ፈልግ",
    "nextChapter": "በሚፈልጉት ይጀምሩ።",
    "homeLiveDiscovery": "እድሎችን ያስሱ",
    "homeSmartIntro": "ሥራዎችን፣ ትምህርትንና የትምህርት ድጋፍን በአንድ ቦታ ይፈልጉ።",
    "homeLocalGlobal": "ከአካባቢ ሥራ እስከ ዓለም አቀፍ እድሎች",
    "homeBuiltForEveryone": "ሥራ፣ ትምህርትና ክህሎት በአንድ ቦታ።"
  },
  "ha": {
    "homeKicker": "AIKI. KOYI. CI GABA.",
    "homeHero": "Nemo aiki, gina ƙwarewa kuma bincika damarmaki.",
    "homeIntro": "Nemo sanarwar ayyuka, aikin yankin, tallafin karatu da darussa daga tushe a duniya.",
    "smartFinder": "BINCIKEN DAMARMAKI",
    "nextChapter": "Fara da abin da kake buƙata.",
    "homeLiveDiscovery": "BINCIKA DAMARMAKI",
    "homeSmartIntro": "Nemo aiki, koyo da tallafi a wuri guda.",
    "homeLocalGlobal": "Daga ayyukan kusa zuwa damarmaki na duniya",
    "homeBuiltForEveryone": "Aiki, karatu da ƙwarewa a wuri guda."
  },
  "yo": {
    "homeKicker": "ṢIṢẸ́. KỌ́ Ẹ̀KỌ́. DÀGBÀ.",
    "homeHero": "Wá iṣẹ́, mú ọgbọ́n rẹ pọ̀ sí i, kí o sì ṣàwárí àǹfààní.",
    "homeIntro": "Wá àwọn ìkéde iṣẹ́, iṣẹ́ agbègbè, ìrànlọ́wọ́ ẹ̀kọ́ àti ẹ̀kọ́ láti orísun káàkiri ayé.",
    "smartFinder": "WÍWÁ ÀǸFÀÀNÍ",
    "nextChapter": "Bẹ̀rẹ̀ pẹ̀lú ohun tí o nílò.",
    "homeLiveDiscovery": "ṢÀWÁRÍ ÀǸFÀÀNÍ",
    "homeSmartIntro": "Wá iṣẹ́, ẹ̀kọ́ àti ìrànlọ́wọ́ owó ní ibi kan.",
    "homeLocalGlobal": "Láti iṣẹ́ nítòsí dé àǹfààní àgbáyé",
    "homeBuiltForEveryone": "Iṣẹ́, ẹ̀kọ́ àti ọgbọ́n ní ibi kan."
  },
  "rw": {
    "homeKicker": "KORA. IGA. KURA.",
    "homeHero": "Shakisha akazi, wongere ubumenyi kandi urebe amahirwe.",
    "homeIntro": "Shakisha amatangazo y’akazi, akazi ko hafi, buruse n’amasomo aturuka ku mbuga zo ku isi hose.",
    "smartFinder": "SHAKISHA AMAHIRWE",
    "nextChapter": "Tangira ku byo ukeneye.",
    "homeLiveDiscovery": "SHAKISHA AMAHIRWE",
    "homeSmartIntro": "Shakisha akazi, amasomo n’inkunga ahantu hamwe.",
    "homeLocalGlobal": "Kuva ku kazi ko hafi kugeza ku mahirwe mpuzamahanga",
    "homeBuiltForEveryone": "Akazi, kwiga n’ubumenyi ahantu hamwe."
  },
  "so": {
    "homeKicker": "SHAQEE. BARO. KORO.",
    "homeHero": "Raadi shaqo, kobci xirfadaha oo sahami fursadaha.",
    "homeIntro": "Ka raadi shaqooyin, shaqo maxalli ah, deeqo waxbarasho iyo koorsooyin ilo ku kala yaal adduunka.",
    "smartFinder": "RAADINTA FURSADAHA",
    "nextChapter": "Ka bilow waxa aad u baahan tahay.",
    "homeLiveDiscovery": "Sahami fursadaha",
    "homeSmartIntro": "Hal meel ka raadi shaqo, waxbarasho iyo maalgelin.",
    "homeLocalGlobal": "Shaqooyinka kuu dhow ilaa fursadaha caalamiga ah",
    "homeBuiltForEveryone": "Shaqo, waxbarasho iyo xirfado hal meel."
  }
};
for(const [code,words] of Object.entries(NH_HOME_TONE_WORDS))Object.assign(NH_UI[code],words);

const NH_NOTIFICATION_WORDS={
  "en": {
    "browserPermissionRequired": "Browser notification permission is required."
  },
  "sw": {
    "browserPermissionRequired": "Ruhusa ya arifa za kivinjari inahitajika."
  },
  "fr": {
    "browserPermissionRequired": "L’autorisation des notifications du navigateur est requise."
  },
  "de": {
    "browserPermissionRequired": "Die Browser-Benachrichtigung muss erlaubt sein."
  },
  "es": {
    "browserPermissionRequired": "Se requiere permiso para las notificaciones del navegador."
  },
  "pt": {
    "browserPermissionRequired": "É necessária autorização para notificações do navegador."
  },
  "ar": {
    "browserPermissionRequired": "يلزم السماح بإشعارات المتصفح."
  },
  "hi": {
    "browserPermissionRequired": "ब्राउज़र सूचनाओं की अनुमति आवश्यक है।"
  },
  "zh": {
    "browserPermissionRequired": "需要允许浏览器发送通知。"
  },
  "bn": {
    "browserPermissionRequired": "ব্রাউজার বিজ্ঞপ্তির অনুমতি প্রয়োজন।"
  },
  "ur": {
    "browserPermissionRequired": "براؤزر اطلاعات کی اجازت درکار ہے۔"
  },
  "am": {
    "browserPermissionRequired": "የአሳሽ ማሳወቂያ ፈቃድ ያስፈልጋል።"
  },
  "ha": {
    "browserPermissionRequired": "Ana buƙatar izinin sanarwar burauza."
  },
  "yo": {
    "browserPermissionRequired": "A nílò ìyọ̀nda ìfitónilétí aṣàwákiri."
  },
  "rw": {
    "browserPermissionRequired": "Hakenewe uruhushya rw’imenyesha rw’urubuga."
  },
  "so": {
    "browserPermissionRequired": "Waxaa loo baahan yahay oggolaanshaha ogeysiisyada browser-ka."
  }
};
for(const [code,words] of Object.entries(NH_NOTIFICATION_WORDS))Object.assign(NH_UI[code],words);

const NH_FEED_LOADING_WORDS={
  "en": {
    "checkingFeeds": "Checking employer feeds…"
  },
  "sw": {
    "checkingFeeds": "Inakagua mitiririko ya waajiri…"
  },
  "fr": {
    "checkingFeeds": "Vérification des flux des employeurs…"
  },
  "de": {
    "checkingFeeds": "Arbeitgeber-Feeds werden geprüft…"
  },
  "es": {
    "checkingFeeds": "Comprobando fuentes de empleadores…"
  },
  "pt": {
    "checkingFeeds": "A verificar as fontes dos empregadores…"
  },
  "ar": {
    "checkingFeeds": "جارٍ التحقق من مصادر أصحاب العمل…"
  },
  "hi": {
    "checkingFeeds": "नियोक्ता फ़ीड की जाँच हो रही है…"
  },
  "zh": {
    "checkingFeeds": "正在检查雇主职位源…"
  },
  "bn": {
    "checkingFeeds": "নিয়োগকর্তার ফিড পরীক্ষা করা হচ্ছে…"
  },
  "ur": {
    "checkingFeeds": "آجر کی فیڈز کی جانچ ہو رہی ہے…"
  },
  "am": {
    "checkingFeeds": "የአሰሪ ምንጮችን በመፈተሽ ላይ…"
  },
  "ha": {
    "checkingFeeds": "Ana duba bayanan masu ɗaukar aiki…"
  },
  "yo": {
    "checkingFeeds": "A ń ṣàyẹ̀wò àwọn orísun agbanisíṣẹ́…"
  },
  "rw": {
    "checkingFeeds": "Turimo kugenzura amakuru y’abakoresha…"
  },
  "so": {
    "checkingFeeds": "Waxaa la hubinayaa xogta loo-shaqeeyayaasha…"
  }
};
for(const [code,words] of Object.entries(NH_FEED_LOADING_WORDS))Object.assign(NH_UI[code],words);

const NH_FOOTER_WORDS={
  "en": {
    "footerSummary": "brings jobs, scholarships, free courses and global opportunity directories together.",
    "footerNote": "External websites are the source of truth. Open the original listing to confirm details, verify employers and recruiters before applying, and never pay to get a job."
  },
  "sw": {
    "footerSummary": "huleta pamoja kazi, ufadhili wa masomo, kozi za bure na saraka za fursa za kimataifa.",
    "footerNote": "Tovuti za nje ndizo chanzo rasmi cha taarifa. Fungua tangazo asili kuthibitisha maelezo, hakiki waajiri na mawakala kabla ya kuomba, na usilipe ili kupata kazi."
  },
  "fr": {
    "footerSummary": "réunit emplois, bourses, cours gratuits et annuaires d’opportunités internationales.",
    "footerNote": "Les sites externes restent les sources de référence. Consultez l’annonce originale, vérifiez les employeurs et recruteurs avant de postuler et ne payez jamais pour obtenir un emploi."
  },
  "de": {
    "footerSummary": "bündelt Stellenangebote, Stipendien, kostenlose Kurse und internationale Chancenverzeichnisse.",
    "footerNote": "Die externen Websites sind maßgeblich. Prüfen Sie die Originalanzeige und Arbeitgeber vor einer Bewerbung. Zahlen Sie niemals Geld, um eine Stelle zu erhalten."
  },
  "es": {
    "footerSummary": "reúne ofertas de empleo, becas, cursos gratuitos y directorios de oportunidades internacionales.",
    "footerNote": "Los sitios externos son la fuente de referencia. Abre el anuncio original, verifica a empleadores y agencias antes de solicitar y nunca pagues para conseguir un empleo."
  },
  "pt": {
    "footerSummary": "reúne empregos, bolsas, cursos gratuitos e diretórios de oportunidades internacionais.",
    "footerNote": "Os sites externos são a fonte de referência. Consulte o anúncio original, confirme os empregadores e recrutadores antes de se candidatar e nunca pague para conseguir emprego."
  },
  "ar": {
    "footerSummary": "يجمع الوظائف والمنح والدورات المجانية وأدلة الفرص العالمية.",
    "footerNote": "المواقع الخارجية هي المصدر المعتمد. افتح الإعلان الأصلي وتحقق من أصحاب العمل ووكالات التوظيف قبل التقديم، ولا تدفع المال أبدًا للحصول على وظيفة."
  },
  "hi": {
    "footerSummary": "नौकरियों, छात्रवृत्तियों, मुफ़्त पाठ्यक्रमों और वैश्विक अवसर निर्देशिकाओं को एक जगह लाता है।",
    "footerNote": "बाहरी वेबसाइटें ही मूल स्रोत हैं। आवेदन से पहले मूल विज्ञापन खोलें और नियोक्ता व एजेंसियों की जाँच करें। नौकरी पाने के लिए कभी पैसे न दें।"
  },
  "zh": {
    "footerSummary": "汇集工作、奖学金、免费课程和全球机会目录。",
    "footerNote": "外部网站是最终信息来源。请打开原始职位信息，并在申请前核实雇主和招聘机构。切勿为了获得工作而付费。"
  },
  "bn": {
    "footerSummary": "চাকরি, বৃত্তি, বিনামূল্যের কোর্স এবং বৈশ্বিক সুযোগের ডিরেক্টরি একত্র করে।",
    "footerNote": "বাহ্যিক ওয়েবসাইটই মূল তথ্যের উৎস। আবেদনের আগে মূল বিজ্ঞপ্তি খুলুন এবং নিয়োগকর্তা ও সংস্থা যাচাই করুন। চাকরি পাওয়ার জন্য কখনো টাকা দেবেন না।"
  },
  "ur": {
    "footerSummary": "ملازمتوں، وظائف، مفت کورسز اور عالمی مواقع کی ڈائریکٹریز کو یکجا کرتا ہے۔",
    "footerNote": "بیرونی ویب سائٹس ہی اصل معلومات کا ذریعہ ہیں۔ درخواست سے پہلے اصل اشتہار کھولیں اور آجر و بھرتی کرنے والوں کی تصدیق کریں۔ ملازمت حاصل کرنے کے لیے کبھی رقم ادا نہ کریں۔"
  },
  "am": {
    "footerSummary": "ሥራዎችን፣ ስኮላርሺፖችን፣ ነፃ ኮርሶችንና ዓለም አቀፍ የእድል ማውጫዎችን ያገናኛል።",
    "footerNote": "የውጭ ድረ-ገጾች ዋና የመረጃ ምንጮች ናቸው። ከማመልከትዎ በፊት ዋናውን ማስታወቂያ ይክፈቱና አሰሪዎችን ያረጋግጡ። ሥራ ለማግኘት ፈጽሞ ገንዘብ አይክፈሉ።"
  },
  "ha": {
    "footerSummary": "yana haɗa ayyuka, tallafin karatu, darussa kyauta da jerin damarmaki na duniya.",
    "footerNote": "Shafukan waje su ne tushen bayanai na ƙarshe. Buɗe sanarwar asali, tabbatar da masu ɗaukar aiki da hukumomi kafin nema, kuma kada ka taɓa biyan kuɗi domin samun aiki."
  },
  "yo": {
    "footerSummary": "so iṣẹ́, ìrànlọ́wọ́ ẹ̀kọ́, ẹ̀kọ́ ọ̀fẹ́ àti àkójọ àǹfààní àgbáyé pọ̀.",
    "footerNote": "Àwọn ojúlé òde ni orísun ìsọfúnni gidi. Ṣí ìkéde àtilẹ̀wá, jẹ́rìí àwọn agbanisíṣẹ́ àti ilé-iṣẹ́ kí o tó béèrè, má sì san owó láti rí iṣẹ́."
  },
  "rw": {
    "footerSummary": "ihuriza hamwe akazi, buruse, amasomo y’ubuntu n’urutonde rw’amahirwe mpuzamahanga.",
    "footerNote": "Imbuga zo hanze ni zo zifite amakuru y’umwimerere. Fungura itangazo ry’umwimerere, genzura abakoresha n’abashaka abakozi mbere yo gusaba, kandi ntuzigere wishyura kugira ngo ubone akazi."
  },
  "so": {
    "footerSummary": "wuxuu isku keenaa shaqooyin, deeqo waxbarasho, koorsooyin bilaash ah iyo tusmooyinka fursadaha caalamiga ah.",
    "footerNote": "Bogagga dibadda ayaa ah isha rasmiga ah. Fur xayeysiiska asalka ah, xaqiiji loo-shaqeeyayaasha iyo wakaaladaha ka hor codsiga, waligaa lacag ha ku bixin helitaanka shaqo."
  }
};
for(const [code,words] of Object.entries(NH_FOOTER_WORDS))Object.assign(NH_UI[code],words);

const NH_POST_TITLE_WORDS={
  "en": {
    "postFreeTitle": "Post a job for free"
  },
  "sw": {
    "postFreeTitle": "Chapisha kazi bila malipo"
  },
  "fr": {
    "postFreeTitle": "Publier une offre gratuitement"
  },
  "de": {
    "postFreeTitle": "Kostenlos eine Stelle veröffentlichen"
  },
  "es": {
    "postFreeTitle": "Publicar una oferta gratis"
  },
  "pt": {
    "postFreeTitle": "Publicar uma vaga gratuitamente"
  },
  "ar": {
    "postFreeTitle": "انشر وظيفة مجانًا"
  },
  "hi": {
    "postFreeTitle": "निःशुल्क नौकरी पोस्ट करें"
  },
  "zh": {
    "postFreeTitle": "免费发布职位"
  },
  "bn": {
    "postFreeTitle": "বিনামূল্যে চাকরি পোস্ট করুন"
  },
  "ur": {
    "postFreeTitle": "مفت ملازمت شائع کریں"
  },
  "am": {
    "postFreeTitle": "ሥራን በነፃ ያስታውቁ"
  },
  "ha": {
    "postFreeTitle": "Sanya aikin yi kyauta"
  },
  "yo": {
    "postFreeTitle": "Fi iṣẹ́ síta lọ́fẹ̀ẹ́"
  },
  "rw": {
    "postFreeTitle": "Tangaza akazi ku buntu"
  },
  "so": {
    "postFreeTitle": "Shaqo bilaash ku soo bandhig"
  }
};
for(const [code,words] of Object.entries(NH_POST_TITLE_WORDS))Object.assign(NH_UI[code],words);

const NH_HOME_SECTIONS_WORDS={
  "en": {
    "homeExplorePath": "Explore your options",
    "homeOnePlace": "Jobs, learning and funding in one place.",
    "homeGlobalDirectory": "View global directory",
    "homeIndustryKicker": "Explore by industry",
    "homeFindField": "Find work in your field",
    "homeIndustryIntro": "Choose an industry, then narrow opportunities by country, location and work type.",
    "homeAlertsHeading": "Get new-job notifications",
    "homeEmployerDirectory": "Explore companies by industry",
    "homeCareerPortals": "Check employers directly",
    "homeRecentJobs": "Recently listed jobs",
    "homeWorldHeading": "From local work to global careers.",
    "homeBuildFuture": "Learning that moves you forward.",
    "homeHiringSomeone": "Hiring someone?",
    "homePostJob": "Post a job",
    "videoGuides": "Video guides",
    "workAbroad": "Work abroad",
    "casualSeasonal": "Casual & seasonal work",
    "localHousehold": "Local & household work",
    "onlineRemote": "Online & remote jobs"
  },
  "sw": {
    "homeExplorePath": "Chunguza chaguo zako",
    "homeOnePlace": "Kazi, masomo na ufadhili sehemu moja.",
    "homeGlobalDirectory": "Tazama saraka ya kimataifa",
    "homeIndustryKicker": "Chunguza kwa sekta",
    "homeFindField": "Tafuta kazi katika taaluma yako",
    "homeIndustryIntro": "Chagua sekta, kisha chuja fursa kwa nchi, eneo na aina ya kazi.",
    "homeAlertsHeading": "Pokea arifa za kazi mpya",
    "homeEmployerDirectory": "Chunguza kampuni kwa sekta",
    "homeCareerPortals": "Angalia waajiri moja kwa moja",
    "homeRecentJobs": "Kazi zilizowekwa hivi karibuni",
    "homeWorldHeading": "Kutoka kazi za karibu hadi taaluma za kimataifa.",
    "homeBuildFuture": "Masomo yanayokusogeza mbele.",
    "homeHiringSomeone": "Unatafuta kuajiri?",
    "homePostJob": "Chapisha kazi",
    "videoGuides": "Video za mwongozo",
    "workAbroad": "Fanya kazi nje ya nchi",
    "casualSeasonal": "Kazi za vibarua na msimu",
    "localHousehold": "Kazi za karibu na za nyumbani",
    "onlineRemote": "Kazi za mtandaoni na za mbali"
  },
  "fr": {
    "homeExplorePath": "Explorez vos possibilités",
    "homeOnePlace": "Emploi, formation et financement au même endroit.",
    "homeGlobalDirectory": "Voir l’annuaire mondial",
    "homeIndustryKicker": "Explorer par secteur",
    "homeFindField": "Trouvez un emploi dans votre domaine",
    "homeIndustryIntro": "Choisissez un secteur, puis filtrez par pays, lieu et type de travail.",
    "homeAlertsHeading": "Recevoir les nouvelles offres",
    "homeEmployerDirectory": "Explorer les entreprises par secteur",
    "homeCareerPortals": "Consulter directement les employeurs",
    "homeRecentJobs": "Offres récemment publiées",
    "homeWorldHeading": "Des emplois locaux aux carrières internationales.",
    "homeBuildFuture": "Des formations pour avancer.",
    "homeHiringSomeone": "Vous recrutez ?",
    "homePostJob": "Publier une offre",
    "videoGuides": "Guides vidéo",
    "workAbroad": "Travailler à l’étranger",
    "casualSeasonal": "Travail occasionnel et saisonnier",
    "localHousehold": "Emplois locaux et à domicile",
    "onlineRemote": "Emplois en ligne et à distance"
  },
  "de": {
    "homeExplorePath": "Möglichkeiten entdecken",
    "homeOnePlace": "Jobs, Lernen und Förderung an einem Ort.",
    "homeGlobalDirectory": "Globales Verzeichnis ansehen",
    "homeIndustryKicker": "Nach Branche entdecken",
    "homeFindField": "Finden Sie Arbeit in Ihrem Fachgebiet",
    "homeIndustryIntro": "Wählen Sie eine Branche und filtern Sie anschließend nach Land, Ort und Arbeitsart.",
    "homeAlertsHeading": "Benachrichtigungen zu neuen Stellen erhalten",
    "homeEmployerDirectory": "Unternehmen nach Branche entdecken",
    "homeCareerPortals": "Arbeitgeber direkt prüfen",
    "homeRecentJobs": "Kürzlich veröffentlichte Stellen",
    "homeWorldHeading": "Von lokaler Arbeit bis zu internationalen Karrieren.",
    "homeBuildFuture": "Lernen, das Sie weiterbringt.",
    "homeHiringSomeone": "Sie möchten jemanden einstellen?",
    "homePostJob": "Stelle veröffentlichen",
    "videoGuides": "Videoanleitungen",
    "workAbroad": "Im Ausland arbeiten",
    "casualSeasonal": "Gelegenheits- und Saisonarbeit",
    "localHousehold": "Lokale Arbeit und Haushaltstätigkeiten",
    "onlineRemote": "Online- und Remote-Jobs"
  },
  "es": {
    "homeExplorePath": "Explora tus opciones",
    "homeOnePlace": "Empleo, formación y financiación en un solo lugar.",
    "homeGlobalDirectory": "Ver directorio global",
    "homeIndustryKicker": "Explorar por sector",
    "homeFindField": "Encuentra trabajo en tu sector",
    "homeIndustryIntro": "Elige un sector y filtra las oportunidades por país, ubicación y modalidad.",
    "homeAlertsHeading": "Recibe avisos de nuevos empleos",
    "homeEmployerDirectory": "Explora empresas por sector",
    "homeCareerPortals": "Consulta directamente a los empleadores",
    "homeRecentJobs": "Empleos publicados recientemente",
    "homeWorldHeading": "Del trabajo local a las carreras internacionales.",
    "homeBuildFuture": "Formación para avanzar.",
    "homeHiringSomeone": "¿Necesitas contratar?",
    "homePostJob": "Publicar un empleo",
    "videoGuides": "Guías en vídeo",
    "workAbroad": "Trabajar en el extranjero",
    "casualSeasonal": "Trabajo ocasional y de temporada",
    "localHousehold": "Trabajo local y doméstico",
    "onlineRemote": "Empleos en línea y remotos"
  },
  "pt": {
    "homeExplorePath": "Explore as suas opções",
    "homeOnePlace": "Emprego, aprendizagem e financiamento num só lugar.",
    "homeGlobalDirectory": "Ver diretório global",
    "homeIndustryKicker": "Explorar por setor",
    "homeFindField": "Encontre trabalho na sua área",
    "homeIndustryIntro": "Escolha um setor e filtre as oportunidades por país, localização e tipo de trabalho.",
    "homeAlertsHeading": "Receba alertas de novas vagas",
    "homeEmployerDirectory": "Explore empresas por setor",
    "homeCareerPortals": "Consulte diretamente os empregadores",
    "homeRecentJobs": "Vagas publicadas recentemente",
    "homeWorldHeading": "Do trabalho local às carreiras internacionais.",
    "homeBuildFuture": "Aprendizagem para avançar.",
    "homeHiringSomeone": "Precisa de contratar?",
    "homePostJob": "Publicar uma vaga",
    "videoGuides": "Guias em vídeo",
    "workAbroad": "Trabalhar no estrangeiro",
    "casualSeasonal": "Trabalho ocasional e sazonal",
    "localHousehold": "Trabalho local e doméstico",
    "onlineRemote": "Empregos online e remotos"
  },
  "ar": {
    "homeExplorePath": "استكشف خياراتك",
    "homeOnePlace": "العمل والتعلم والتمويل في مكان واحد.",
    "homeGlobalDirectory": "عرض الدليل العالمي",
    "homeIndustryKicker": "استكشف حسب القطاع",
    "homeFindField": "اعثر على عمل في مجالك",
    "homeIndustryIntro": "اختر قطاعًا ثم حدد الفرص حسب البلد والموقع ونوع العمل.",
    "homeAlertsHeading": "احصل على تنبيهات الوظائف الجديدة",
    "homeEmployerDirectory": "استكشف الشركات حسب القطاع",
    "homeCareerPortals": "تحقق من أصحاب العمل مباشرة",
    "homeRecentJobs": "وظائف أُضيفت مؤخرًا",
    "homeWorldHeading": "من العمل المحلي إلى المسارات المهنية العالمية.",
    "homeBuildFuture": "تعلم يساعدك على التقدم.",
    "homeHiringSomeone": "هل تبحث عن موظف؟",
    "homePostJob": "انشر وظيفة",
    "videoGuides": "أدلة بالفيديو",
    "workAbroad": "العمل في الخارج",
    "casualSeasonal": "عمل مؤقت وموسمي",
    "localHousehold": "عمل محلي ومنزلي",
    "onlineRemote": "وظائف عبر الإنترنت وعن بُعد"
  },
  "hi": {
    "homeExplorePath": "अपने विकल्प देखें",
    "homeOnePlace": "नौकरी, सीखना और वित्तीय सहायता एक जगह।",
    "homeGlobalDirectory": "वैश्विक निर्देशिका देखें",
    "homeIndustryKicker": "उद्योग के अनुसार खोजें",
    "homeFindField": "अपने क्षेत्र में काम खोजें",
    "homeIndustryIntro": "उद्योग चुनें, फिर देश, स्थान और काम के प्रकार के अनुसार अवसर छाँटें।",
    "homeAlertsHeading": "नई नौकरियों की सूचनाएँ पाएँ",
    "homeEmployerDirectory": "उद्योग के अनुसार कंपनियाँ देखें",
    "homeCareerPortals": "नियोक्ताओं की वेबसाइट सीधे देखें",
    "homeRecentJobs": "हाल में पोस्ट की गई नौकरियाँ",
    "homeWorldHeading": "स्थानीय काम से वैश्विक करियर तक।",
    "homeBuildFuture": "आगे बढ़ने में मदद करने वाली शिक्षा।",
    "homeHiringSomeone": "क्या आप किसी को नियुक्त कर रहे हैं?",
    "homePostJob": "नौकरी पोस्ट करें",
    "videoGuides": "वीडियो मार्गदर्शिकाएँ",
    "workAbroad": "विदेश में काम",
    "casualSeasonal": "अस्थायी और मौसमी काम",
    "localHousehold": "स्थानीय और घरेलू काम",
    "onlineRemote": "ऑनलाइन और दूरस्थ नौकरियाँ"
  },
  "zh": {
    "homeExplorePath": "探索可选机会",
    "homeOnePlace": "工作、学习和资助，一站获取。",
    "homeGlobalDirectory": "查看全球目录",
    "homeIndustryKicker": "按行业探索",
    "homeFindField": "寻找您所在领域的工作",
    "homeIndustryIntro": "选择行业，然后按国家、地点和工作类型筛选机会。",
    "homeAlertsHeading": "接收新职位通知",
    "homeEmployerDirectory": "按行业浏览企业",
    "homeCareerPortals": "直接查看雇主信息",
    "homeRecentJobs": "最近发布的职位",
    "homeWorldHeading": "从本地工作走向全球职业发展。",
    "homeBuildFuture": "助您前进的学习机会。",
    "homeHiringSomeone": "您正在招聘吗？",
    "homePostJob": "发布职位",
    "videoGuides": "视频指南",
    "workAbroad": "海外工作",
    "casualSeasonal": "临时和季节性工作",
    "localHousehold": "本地及家政工作",
    "onlineRemote": "在线和远程工作"
  },
  "bn": {
    "homeExplorePath": "আপনার সুযোগগুলো দেখুন",
    "homeOnePlace": "চাকরি, শেখা ও অর্থায়ন এক জায়গায়।",
    "homeGlobalDirectory": "বৈশ্বিক ডিরেক্টরি দেখুন",
    "homeIndustryKicker": "খাত অনুযায়ী খুঁজুন",
    "homeFindField": "নিজের ক্ষেত্রে কাজ খুঁজুন",
    "homeIndustryIntro": "একটি খাত বেছে নিয়ে দেশ, অবস্থান ও কাজের ধরন অনুযায়ী সুযোগ বাছাই করুন।",
    "homeAlertsHeading": "নতুন চাকরির বিজ্ঞপ্তি পান",
    "homeEmployerDirectory": "খাত অনুযায়ী কোম্পানি দেখুন",
    "homeCareerPortals": "নিয়োগকর্তার সাইট সরাসরি দেখুন",
    "homeRecentJobs": "সম্প্রতি প্রকাশিত চাকরি",
    "homeWorldHeading": "স্থানীয় কাজ থেকে বৈশ্বিক ক্যারিয়ার পর্যন্ত।",
    "homeBuildFuture": "এগিয়ে যাওয়ার জন্য শেখা।",
    "homeHiringSomeone": "আপনি কি নিয়োগ দিচ্ছেন?",
    "homePostJob": "চাকরি পোস্ট করুন",
    "videoGuides": "ভিডিও নির্দেশিকা",
    "workAbroad": "বিদেশে কাজ",
    "casualSeasonal": "অস্থায়ী ও মৌসুমি কাজ",
    "localHousehold": "স্থানীয় ও গৃহস্থালি কাজ",
    "onlineRemote": "অনলাইন ও দূরবর্তী কাজ"
  },
  "ur": {
    "homeExplorePath": "اپنے مواقع دیکھیں",
    "homeOnePlace": "ملازمت، تعلیم اور مالی معاونت ایک جگہ۔",
    "homeGlobalDirectory": "عالمی ڈائریکٹری دیکھیں",
    "homeIndustryKicker": "شعبے کے لحاظ سے تلاش کریں",
    "homeFindField": "اپنے شعبے میں کام تلاش کریں",
    "homeIndustryIntro": "شعبہ منتخب کریں، پھر ملک، مقام اور کام کی نوعیت کے مطابق مواقع چھانٹیں۔",
    "homeAlertsHeading": "نئی ملازمتوں کی اطلاعات حاصل کریں",
    "homeEmployerDirectory": "شعبے کے لحاظ سے کمپنیاں دیکھیں",
    "homeCareerPortals": "آجروں کی ویب سائٹس براہِ راست دیکھیں",
    "homeRecentJobs": "حال ہی میں شائع شدہ ملازمتیں",
    "homeWorldHeading": "مقامی کام سے عالمی کیریئر تک۔",
    "homeBuildFuture": "آگے بڑھنے کے لیے سیکھنا۔",
    "homeHiringSomeone": "کیا آپ کسی کو ملازمت دے رہے ہیں؟",
    "homePostJob": "ملازمت شائع کریں",
    "videoGuides": "ویڈیو رہنما",
    "workAbroad": "بیرونِ ملک کام",
    "casualSeasonal": "عارضی اور موسمی کام",
    "localHousehold": "مقامی اور گھریلو کام",
    "onlineRemote": "آن لائن اور دور دراز ملازمتیں"
  },
  "am": {
    "homeExplorePath": "አማራጮችዎን ያስሱ",
    "homeOnePlace": "ሥራ፣ ትምህርትና የገንዘብ ድጋፍ በአንድ ቦታ።",
    "homeGlobalDirectory": "ዓለም አቀፍ ማውጫን ይመልከቱ",
    "homeIndustryKicker": "በዘርፍ ያስሱ",
    "homeFindField": "በሙያዎ ውስጥ ሥራ ያግኙ",
    "homeIndustryIntro": "ዘርፍ ይምረጡ፣ ከዚያ በሀገር፣ በቦታና በሥራ አይነት እድሎችን ያጣሩ።",
    "homeAlertsHeading": "የአዳዲስ ሥራ ማሳወቂያዎችን ይቀበሉ",
    "homeEmployerDirectory": "ኩባንያዎችን በዘርፍ ያስሱ",
    "homeCareerPortals": "አሰሪዎችን በቀጥታ ያረጋግጡ",
    "homeRecentJobs": "በቅርቡ የተለጠፉ ሥራዎች",
    "homeWorldHeading": "ከአካባቢ ሥራ እስከ ዓለም አቀፍ ሙያ።",
    "homeBuildFuture": "ወደፊት የሚያራምድ ትምህርት።",
    "homeHiringSomeone": "ሰው መቅጠር ይፈልጋሉ?",
    "homePostJob": "ሥራ ያስታውቁ",
    "videoGuides": "የቪዲዮ መመሪያዎች",
    "workAbroad": "በውጭ ሀገር ሥራ",
    "casualSeasonal": "ጊዜያዊና ወቅታዊ ሥራ",
    "localHousehold": "የአካባቢና የቤት ሥራ",
    "onlineRemote": "የመስመር ላይና የርቀት ሥራ"
  },
  "ha": {
    "homeExplorePath": "Bincika zaɓuɓɓukanka",
    "homeOnePlace": "Aiki, koyo da tallafi a wuri guda.",
    "homeGlobalDirectory": "Duba jerin duniya",
    "homeIndustryKicker": "Bincika ta fanni",
    "homeFindField": "Nemo aiki a fannin ka",
    "homeIndustryIntro": "Zaɓi fanni, sannan tace damarmaki ta ƙasa, wuri da nau’in aiki.",
    "homeAlertsHeading": "Samu sanarwar sabbin ayyuka",
    "homeEmployerDirectory": "Bincika kamfanoni ta fanni",
    "homeCareerPortals": "Duba masu ɗaukar aiki kai tsaye",
    "homeRecentJobs": "Ayyukan da aka wallafa kwanan nan",
    "homeWorldHeading": "Daga aikin yankin zuwa sana’o’in duniya.",
    "homeBuildFuture": "Koyo da ke taimaka maka ci gaba.",
    "homeHiringSomeone": "Kana neman ɗaukar ma’aikaci?",
    "homePostJob": "Sanya aikin yi",
    "videoGuides": "Jagororin bidiyo",
    "workAbroad": "Aiki a ƙasashen waje",
    "casualSeasonal": "Aikin wucin gadi da na kaka",
    "localHousehold": "Aikin yankin da na gida",
    "onlineRemote": "Aikin yanar gizo da na nesa"
  },
  "yo": {
    "homeExplorePath": "Ṣàwárí àwọn àṣàyàn rẹ",
    "homeOnePlace": "Iṣẹ́, ẹ̀kọ́ àti ìrànlọ́wọ́ owó ní ibi kan.",
    "homeGlobalDirectory": "Wo àkójọ àgbáyé",
    "homeIndustryKicker": "Ṣàwárí nípasẹ̀ ẹ̀ka iṣẹ́",
    "homeFindField": "Wá iṣẹ́ ní ẹ̀ka rẹ",
    "homeIndustryIntro": "Yan ẹ̀ka iṣẹ́, lẹ́yìn náà ṣe àlẹ̀mọ́ àǹfààní nípasẹ̀ orílẹ̀-èdè, ibi àti irú iṣẹ́.",
    "homeAlertsHeading": "Gba ìfitónilétí iṣẹ́ tuntun",
    "homeEmployerDirectory": "Ṣàwárí àwọn ilé-iṣẹ́ nípasẹ̀ ẹ̀ka",
    "homeCareerPortals": "Ṣàyẹ̀wò àwọn agbanisíṣẹ́ taara",
    "homeRecentJobs": "Àwọn iṣẹ́ tí a tẹ̀ jáde láìpẹ́",
    "homeWorldHeading": "Láti iṣẹ́ agbègbè dé iṣẹ́ àgbáyé.",
    "homeBuildFuture": "Ẹ̀kọ́ tó ń ràn ọ́ lọ́wọ́ láti tẹ̀síwájú.",
    "homeHiringSomeone": "Ṣé o fẹ́ gba ẹnìkan síṣẹ́?",
    "homePostJob": "Fi iṣẹ́ síta",
    "videoGuides": "Àwọn ìtọ́sọ́nà fídíò",
    "workAbroad": "Ṣiṣẹ́ ní òkèèrè",
    "casualSeasonal": "Iṣẹ́ àkókò díẹ̀ àti ti àsìkò",
    "localHousehold": "Iṣẹ́ agbègbè àti iṣẹ́ ilé",
    "onlineRemote": "Iṣẹ́ lórí ayélujára àti láti ọ̀nà jíjìn"
  },
  "rw": {
    "homeExplorePath": "Shakisha amahitamo yawe",
    "homeOnePlace": "Akazi, kwiga n’inkunga ahantu hamwe.",
    "homeGlobalDirectory": "Reba urutonde mpuzamahanga",
    "homeIndustryKicker": "Shakisha ukurikije urwego",
    "homeFindField": "Shaka akazi mu mwuga wawe",
    "homeIndustryIntro": "Hitamo urwego, hanyuma ushakishe ukurikije igihugu, aho akazi kari n’ubwoko bwako.",
    "homeAlertsHeading": "Jya ubona imenyesha ry’akazi gashya",
    "homeEmployerDirectory": "Shakisha ibigo ukurikije urwego",
    "homeCareerPortals": "Reba abakoresha ku mbuga zabo",
    "homeRecentJobs": "Akazi katangajwe vuba",
    "homeWorldHeading": "Kuva ku kazi ko hafi kugeza ku mwuga mpuzamahanga.",
    "homeBuildFuture": "Kwiga bigufasha gutera imbere.",
    "homeHiringSomeone": "Urashaka guha umuntu akazi?",
    "homePostJob": "Tangaza akazi",
    "videoGuides": "Amashusho y’ubuyobozi",
    "workAbroad": "Gukorera mu mahanga",
    "casualSeasonal": "Akazi k’igihe gito n’ibihe by’isarura",
    "localHousehold": "Akazi ko hafi n’ako mu rugo",
    "onlineRemote": "Akazi ko kuri interineti no kure"
  },
  "so": {
    "homeExplorePath": "Sahami fursadahaaga",
    "homeOnePlace": "Shaqo, waxbarasho iyo maalgelin hal meel.",
    "homeGlobalDirectory": "Eeg tusmada caalamiga ah",
    "homeIndustryKicker": "Ku raadi qayb shaqo",
    "homeFindField": "Ka raadi shaqo qaybtaada",
    "homeIndustryIntro": "Dooro qayb shaqo, kadib ku shaandhee fursadaha dal, goob iyo nooca shaqada.",
    "homeAlertsHeading": "Hel digniinaha shaqooyinka cusub",
    "homeEmployerDirectory": "Sahami shirkadaha qayb kasta",
    "homeCareerPortals": "Si toos ah uga hubi loo-shaqeeyayaasha",
    "homeRecentJobs": "Shaqooyin dhowaan la soo geliyey",
    "homeWorldHeading": "Shaqooyinka deegaanka ilaa xirfadaha caalamiga ah.",
    "homeBuildFuture": "Waxbarasho kaa caawinaysa horumar.",
    "homeHiringSomeone": "Ma qof ayaad shaqaaleysiinaysaa?",
    "homePostJob": "Soo bandhig shaqo",
    "videoGuides": "Hagayaal muuqaal ah",
    "workAbroad": "Ka shaqee dibadda",
    "casualSeasonal": "Shaqo ku meel gaar ah iyo xilliyeed",
    "localHousehold": "Shaqo maxalli ah iyo mid guri",
    "onlineRemote": "Shaqo internet iyo meel fog"
  }
};
for(const [code,words] of Object.entries(NH_HOME_SECTIONS_WORDS))Object.assign(NH_UI[code],words);

const NH_HOME_LINK_WORDS={
  "en": {
    "homeExploreWorld": "Explore the world",
    "advancedSearch": "Advanced job search",
    "homeJobsCareers": "Jobs & careers"
  },
  "sw": {
    "homeExploreWorld": "Chunguza dunia",
    "advancedSearch": "Utafutaji wa kazi wa kina",
    "homeJobsCareers": "Kazi na taaluma"
  },
  "fr": {
    "homeExploreWorld": "Explorer le monde",
    "advancedSearch": "Recherche d’emploi avancée",
    "homeJobsCareers": "Emplois et carrières"
  },
  "de": {
    "homeExploreWorld": "Die Welt entdecken",
    "advancedSearch": "Erweiterte Jobsuche",
    "homeJobsCareers": "Jobs und Karriere"
  },
  "es": {
    "homeExploreWorld": "Explorar el mundo",
    "advancedSearch": "Búsqueda avanzada de empleo",
    "homeJobsCareers": "Empleo y carreras"
  },
  "pt": {
    "homeExploreWorld": "Explorar o mundo",
    "advancedSearch": "Pesquisa avançada de emprego",
    "homeJobsCareers": "Empregos e carreiras"
  },
  "ar": {
    "homeExploreWorld": "استكشف العالم",
    "advancedSearch": "بحث متقدم عن الوظائف",
    "homeJobsCareers": "الوظائف والمسارات المهنية"
  },
  "hi": {
    "homeExploreWorld": "दुनिया देखें",
    "advancedSearch": "उन्नत नौकरी खोज",
    "homeJobsCareers": "नौकरियाँ और करियर"
  },
  "zh": {
    "homeExploreWorld": "探索世界",
    "advancedSearch": "高级职位搜索",
    "homeJobsCareers": "工作与职业发展"
  },
  "bn": {
    "homeExploreWorld": "বিশ্ব ঘুরে দেখুন",
    "advancedSearch": "উন্নত চাকরি অনুসন্ধান",
    "homeJobsCareers": "চাকরি ও ক্যারিয়ার"
  },
  "ur": {
    "homeExploreWorld": "دنیا دیکھیں",
    "advancedSearch": "اعلیٰ درجے کی ملازمت تلاش",
    "homeJobsCareers": "ملازمتیں اور کیریئر"
  },
  "am": {
    "homeExploreWorld": "ዓለምን ያስሱ",
    "advancedSearch": "የላቀ የሥራ ፍለጋ",
    "homeJobsCareers": "ሥራዎችና ሙያዎች"
  },
  "ha": {
    "homeExploreWorld": "Bincika duniya",
    "advancedSearch": "Cikakken binciken aiki",
    "homeJobsCareers": "Ayyuka da sana’o’i"
  },
  "yo": {
    "homeExploreWorld": "Ṣàwárí ayé",
    "advancedSearch": "Ìwádìí iṣẹ́ tó jinlẹ̀",
    "homeJobsCareers": "Iṣẹ́ àti iṣẹ́ amọ̀ja"
  },
  "rw": {
    "homeExploreWorld": "Shakisha isi",
    "advancedSearch": "Ishakisha ry’akazi rirambuye",
    "homeJobsCareers": "Akazi n’imyuga"
  },
  "so": {
    "homeExploreWorld": "Sahami adduunka",
    "advancedSearch": "Raadinta shaqo ee faahfaahsan",
    "homeJobsCareers": "Shaqooyin iyo xirfado"
  }
};
for(const [code,words] of Object.entries(NH_HOME_LINK_WORDS))Object.assign(NH_UI[code],words);

const NH_HOME_DYNAMIC_WORDS={
  "en": {
    "tileRegularDesc": "Full-time and contract roles at companies and organisations.",
    "tileCasualDesc": "Part-time, one-off and local work in shops, farms and homes.",
    "tileOnlineDesc": "Remote roles in support, writing, design, software and more.",
    "tileInternshipDesc": "Entry routes for students and recent graduates.",
    "jobsListed": "listings",
    "browseJobs": "Browse jobs",
    "alertEnabled": "Alert enabled on this device. Keep NextHorizon open to receive matching new-job notifications.",
    "alertSaved": "Your browser alert is saved on this device.",
    "newJobNotification": "New NextHorizon job",
    "noLiveJobsTitle": "Explore opportunities across the web",
    "noLiveJobsDesc": "Employer feeds may be temporarily unavailable. Search public job boards and official employer career websites by country and sector instead.",
    "jobLoadError": "Could not load jobs",
    "tryConnection": "Check your connection and refresh the page."
  },
  "sw": {
    "tileRegularDesc": "Kazi za muda wote na mikataba katika kampuni na mashirika.",
    "tileCasualDesc": "Kazi za muda, za siku moja na za karibu katika maduka, mashamba na nyumba.",
    "tileOnlineDesc": "Kazi za mbali katika huduma kwa wateja, uandishi, usanifu, programu na zaidi.",
    "tileInternshipDesc": "Njia za kuanza kwa wanafunzi na wahitimu wapya.",
    "jobsListed": "matangazo",
    "browseJobs": "Chunguza kazi",
    "alertEnabled": "Arifa imewashwa kwenye kifaa hiki. Acha NextHorizon wazi ili upokee arifa za kazi mpya zinazolingana.",
    "alertSaved": "Arifa ya kivinjari imehifadhiwa kwenye kifaa hiki.",
    "newJobNotification": "Kazi mpya ya NextHorizon",
    "noLiveJobsTitle": "Chunguza fursa kwenye tovuti mbalimbali",
    "noLiveJobsDesc": "Mitiririko ya waajiri inaweza kukosa kwa muda. Badala yake, tafuta kwenye tovuti za ajira na kurasa rasmi za waajiri kwa nchi na sekta.",
    "jobLoadError": "Kazi hazikuweza kupakiwa",
    "tryConnection": "Angalia muunganisho wako kisha onyesha ukurasa upya."
  },
  "fr": {
    "tileRegularDesc": "Postes à temps plein et contrats dans des entreprises et organisations.",
    "tileCasualDesc": "Travail à temps partiel, ponctuel et local dans les commerces, fermes et foyers.",
    "tileOnlineDesc": "Postes à distance dans le support, la rédaction, le design, le logiciel et plus.",
    "tileInternshipDesc": "Premières expériences pour étudiants et jeunes diplômés.",
    "jobsListed": "offres",
    "browseJobs": "Voir les offres",
    "alertEnabled": "Alerte activée sur cet appareil. Gardez NextHorizon ouvert pour recevoir les nouvelles offres correspondantes.",
    "alertSaved": "Votre alerte navigateur est enregistrée sur cet appareil.",
    "newJobNotification": "Nouvelle offre NextHorizon",
    "noLiveJobsTitle": "Explorez les opportunités sur le web",
    "noLiveJobsDesc": "Les flux employeurs peuvent être temporairement indisponibles. Recherchez plutôt sur les sites d’emploi publics et les pages carrière officielles par pays et secteur.",
    "jobLoadError": "Impossible de charger les offres",
    "tryConnection": "Vérifiez votre connexion et actualisez la page."
  },
  "de": {
    "tileRegularDesc": "Vollzeit- und Vertragsstellen bei Unternehmen und Organisationen.",
    "tileCasualDesc": "Teilzeit-, Gelegenheits- und lokale Arbeit in Geschäften, auf Höfen und in Haushalten.",
    "tileOnlineDesc": "Remote-Stellen in Support, Schreiben, Design, Software und mehr.",
    "tileInternshipDesc": "Einstiegsmöglichkeiten für Studierende und Hochschulabsolventen.",
    "jobsListed": "Stellen",
    "browseJobs": "Stellen ansehen",
    "alertEnabled": "Benachrichtigung auf diesem Gerät aktiviert. Lassen Sie NextHorizon geöffnet, um passende neue Stellen zu erhalten.",
    "alertSaved": "Ihre Browser-Benachrichtigung ist auf diesem Gerät gespeichert.",
    "newJobNotification": "Neue NextHorizon-Stelle",
    "noLiveJobsTitle": "Möglichkeiten im Web entdecken",
    "noLiveJobsDesc": "Arbeitgeber-Feeds sind möglicherweise vorübergehend nicht verfügbar. Suchen Sie stattdessen nach Land und Branche auf öffentlichen Jobbörsen und offiziellen Karriereseiten.",
    "jobLoadError": "Stellen konnten nicht geladen werden",
    "tryConnection": "Prüfen Sie Ihre Verbindung und laden Sie die Seite neu."
  },
  "es": {
    "tileRegularDesc": "Puestos a tiempo completo y contratos en empresas y organizaciones.",
    "tileCasualDesc": "Trabajo parcial, puntual y local en tiendas, granjas y hogares.",
    "tileOnlineDesc": "Puestos remotos en soporte, redacción, diseño, software y más.",
    "tileInternshipDesc": "Primeras oportunidades para estudiantes y recién graduados.",
    "jobsListed": "ofertas",
    "browseJobs": "Ver empleos",
    "alertEnabled": "Alerta activada en este dispositivo. Mantén NextHorizon abierto para recibir nuevas ofertas coincidentes.",
    "alertSaved": "La alerta del navegador está guardada en este dispositivo.",
    "newJobNotification": "Nuevo empleo de NextHorizon",
    "noLiveJobsTitle": "Explora oportunidades en la web",
    "noLiveJobsDesc": "Las fuentes de empleadores pueden no estar disponibles temporalmente. Busca por país y sector en portales públicos y páginas oficiales de empleo.",
    "jobLoadError": "No se pudieron cargar los empleos",
    "tryConnection": "Comprueba tu conexión y actualiza la página."
  },
  "pt": {
    "tileRegularDesc": "Vagas a tempo inteiro e contratos em empresas e organizações.",
    "tileCasualDesc": "Trabalho a tempo parcial, pontual e local em lojas, quintas e casas.",
    "tileOnlineDesc": "Vagas remotas em apoio, escrita, design, software e outras áreas.",
    "tileInternshipDesc": "Oportunidades de entrada para estudantes e recém-licenciados.",
    "jobsListed": "vagas",
    "browseJobs": "Ver vagas",
    "alertEnabled": "Alerta ativado neste dispositivo. Mantenha o NextHorizon aberto para receber novas vagas correspondentes.",
    "alertSaved": "O alerta do navegador está guardado neste dispositivo.",
    "newJobNotification": "Nova vaga NextHorizon",
    "noLiveJobsTitle": "Explore oportunidades na web",
    "noLiveJobsDesc": "As fontes dos empregadores podem estar temporariamente indisponíveis. Pesquise por país e setor em portais públicos e páginas oficiais de carreiras.",
    "jobLoadError": "Não foi possível carregar as vagas",
    "tryConnection": "Verifique a ligação e atualize a página."
  },
  "ar": {
    "tileRegularDesc": "وظائف بدوام كامل وعقود لدى الشركات والمنظمات.",
    "tileCasualDesc": "عمل جزئي ومؤقت ومحلي في المتاجر والمزارع والمنازل.",
    "tileOnlineDesc": "وظائف عن بُعد في الدعم والكتابة والتصميم والبرمجيات وغيرها.",
    "tileInternshipDesc": "فرص بداية للطلاب والخريجين الجدد.",
    "jobsListed": "وظائف",
    "browseJobs": "تصفح الوظائف",
    "alertEnabled": "تم تفعيل التنبيه على هذا الجهاز. اترك NextHorizon مفتوحًا لتلقي الوظائف الجديدة المطابقة.",
    "alertSaved": "تم حفظ تنبيه المتصفح على هذا الجهاز.",
    "newJobNotification": "وظيفة جديدة من NextHorizon",
    "noLiveJobsTitle": "استكشف الفرص عبر الويب",
    "noLiveJobsDesc": "قد تكون مصادر أصحاب العمل غير متاحة مؤقتًا. ابحث حسب البلد والقطاع في مواقع الوظائف العامة وصفحات التوظيف الرسمية.",
    "jobLoadError": "تعذر تحميل الوظائف",
    "tryConnection": "تحقق من اتصالك ثم حدّث الصفحة."
  },
  "hi": {
    "tileRegularDesc": "कंपनियों और संगठनों में पूर्णकालिक और अनुबंध वाली नौकरियाँ।",
    "tileCasualDesc": "दुकानों, खेतों और घरों में अंशकालिक, अस्थायी और स्थानीय काम।",
    "tileOnlineDesc": "सहायता, लेखन, डिज़ाइन, सॉफ्टवेयर और अन्य क्षेत्रों में दूरस्थ भूमिकाएँ।",
    "tileInternshipDesc": "छात्रों और नए स्नातकों के लिए शुरुआती अवसर।",
    "jobsListed": "सूचीबद्ध नौकरियाँ",
    "browseJobs": "नौकरियाँ देखें",
    "alertEnabled": "इस डिवाइस पर अलर्ट चालू है। मेल खाने वाली नई नौकरियों के लिए NextHorizon खुला रखें।",
    "alertSaved": "ब्राउज़र अलर्ट इस डिवाइस पर सहेजा गया है।",
    "newJobNotification": "NextHorizon पर नई नौकरी",
    "noLiveJobsTitle": "वेब पर अवसर खोजें",
    "noLiveJobsDesc": "नियोक्ता फ़ीड अस्थायी रूप से उपलब्ध नहीं हो सकती हैं। इसके बजाय देश और क्षेत्र के अनुसार सार्वजनिक जॉब बोर्ड और आधिकारिक करियर पेज खोजें।",
    "jobLoadError": "नौकरियाँ लोड नहीं हो सकीं",
    "tryConnection": "अपना कनेक्शन जाँचें और पृष्ठ रीफ़्रेश करें।"
  },
  "zh": {
    "tileRegularDesc": "企业和组织提供的全职及合同岗位。",
    "tileCasualDesc": "商店、农场和家庭中的兼职、临时及本地工作。",
    "tileOnlineDesc": "客服、写作、设计、软件等领域的远程岗位。",
    "tileInternshipDesc": "面向学生和应届毕业生的入门机会。",
    "jobsListed": "个职位",
    "browseJobs": "浏览职位",
    "alertEnabled": "此设备已启用提醒。请保持 NextHorizon 打开，以接收匹配的新职位通知。",
    "alertSaved": "浏览器提醒已保存在此设备上。",
    "newJobNotification": "NextHorizon 新职位",
    "noLiveJobsTitle": "浏览网络上的机会",
    "noLiveJobsDesc": "雇主职位源可能暂时不可用。请按国家和行业搜索公共招聘网站及雇主官方招聘页面。",
    "jobLoadError": "无法加载职位",
    "tryConnection": "请检查网络连接并刷新页面。"
  },
  "bn": {
    "tileRegularDesc": "কোম্পানি ও সংস্থায় পূর্ণকালীন এবং চুক্তিভিত্তিক চাকরি।",
    "tileCasualDesc": "দোকান, খামার ও বাড়িতে খণ্ডকালীন, অস্থায়ী এবং স্থানীয় কাজ।",
    "tileOnlineDesc": "সহায়তা, লেখা, ডিজাইন, সফটওয়্যারসহ বিভিন্ন ক্ষেত্রে দূরবর্তী কাজ।",
    "tileInternshipDesc": "শিক্ষার্থী ও নতুন স্নাতকদের জন্য প্রাথমিক সুযোগ।",
    "jobsListed": "টি তালিকাভুক্ত চাকরি",
    "browseJobs": "চাকরি দেখুন",
    "alertEnabled": "এই ডিভাইসে সতর্কতা চালু হয়েছে। মিলে যাওয়া নতুন চাকরির বিজ্ঞপ্তি পেতে NextHorizon খোলা রাখুন।",
    "alertSaved": "ব্রাউজার সতর্কতা এই ডিভাইসে সংরক্ষিত হয়েছে।",
    "newJobNotification": "NextHorizon-এ নতুন চাকরি",
    "noLiveJobsTitle": "ওয়েবে সুযোগ খুঁজুন",
    "noLiveJobsDesc": "নিয়োগকর্তার ফিড সাময়িকভাবে অনুপলব্ধ হতে পারে। দেশ ও খাত অনুযায়ী সরকারি চাকরির সাইট এবং নিয়োগকর্তার অফিসিয়াল ক্যারিয়ার পেজ খুঁজুন।",
    "jobLoadError": "চাকরি লোড করা যায়নি",
    "tryConnection": "ইন্টারনেট সংযোগ পরীক্ষা করে পৃষ্ঠা রিফ্রেশ করুন।"
  },
  "ur": {
    "tileRegularDesc": "کمپنیوں اور اداروں میں کل وقتی اور معاہدے کی ملازمتیں۔",
    "tileCasualDesc": "دکانوں، کھیتوں اور گھروں میں جزوقتی، عارضی اور مقامی کام۔",
    "tileOnlineDesc": "معاونت، تحریر، ڈیزائن، سافٹ ویئر اور دیگر شعبوں میں دور دراز ملازمتیں۔",
    "tileInternshipDesc": "طلبہ اور نئے فارغ التحصیل افراد کے لیے ابتدائی مواقع۔",
    "jobsListed": "درج شدہ آسامیاں",
    "browseJobs": "ملازمتیں دیکھیں",
    "alertEnabled": "اس آلے پر الرٹ فعال ہے۔ مماثل نئی ملازمتوں کی اطلاعات کے لیے NextHorizon کھلا رکھیں۔",
    "alertSaved": "براؤزر الرٹ اس آلے پر محفوظ ہے۔",
    "newJobNotification": "NextHorizon کی نئی ملازمت",
    "noLiveJobsTitle": "ویب پر مواقع تلاش کریں",
    "noLiveJobsDesc": "آجر کی فیڈ عارضی طور پر دستیاب نہ ہو سکتی ہے۔ ملک اور شعبے کے لحاظ سے عوامی جاب بورڈز اور سرکاری کیریئر صفحات تلاش کریں۔",
    "jobLoadError": "ملازمتیں لوڈ نہیں ہو سکیں",
    "tryConnection": "اپنا کنکشن چیک کریں اور صفحہ تازہ کریں۔"
  },
  "am": {
    "tileRegularDesc": "በኩባንያዎችና በድርጅቶች የሙሉ ጊዜና የውል ሥራዎች።",
    "tileCasualDesc": "በሱቆች፣ በእርሻዎችና በቤቶች የትርፍ ጊዜ፣ ጊዜያዊና የአካባቢ ሥራዎች።",
    "tileOnlineDesc": "በድጋፍ፣ በጽሑፍ፣ በዲዛይን፣ በሶፍትዌርና በሌሎች ዘርፎች የርቀት ሥራዎች።",
    "tileInternshipDesc": "ለተማሪዎችና ለአዲስ ተመራቂዎች የመጀመሪያ እድሎች።",
    "jobsListed": "የተዘረዘሩ ሥራዎች",
    "browseJobs": "ሥራዎችን ያስሱ",
    "alertEnabled": "በዚህ መሣሪያ ላይ ማሳወቂያ ተነቅቷል። ተመሳሳይ አዳዲስ ሥራዎችን ለማግኘት NextHorizon ክፍት ያድርጉ።",
    "alertSaved": "የአሳሽ ማሳወቂያ በዚህ መሣሪያ ላይ ተቀምጧል።",
    "newJobNotification": "አዲስ የNextHorizon ሥራ",
    "noLiveJobsTitle": "በድረ-ገጾች ላይ እድሎችን ያስሱ",
    "noLiveJobsDesc": "የአሰሪ ምንጮች ለጊዜው ላይገኙ ይችላሉ። በሀገርና በዘርፍ መሠረት የሥራ ጣቢያዎችንና ኦፊሴላዊ የሥራ ገጾችን ይፈልጉ።",
    "jobLoadError": "ሥራዎችን መጫን አልተቻለም",
    "tryConnection": "የኢንተርኔት ግንኙነትዎን ያረጋግጡና ገጹን ያድሱ።"
  },
  "ha": {
    "tileRegularDesc": "Ayyukan cikakken lokaci da na kwangila a kamfanoni da ƙungiyoyi.",
    "tileCasualDesc": "Aikin rabin lokaci, na lokaci ɗaya da na yankin a shaguna, gonaki da gidaje.",
    "tileOnlineDesc": "Ayyukan nesa a tallafi, rubutu, zane, manhaja da ƙari.",
    "tileInternshipDesc": "Damar farawa ga ɗalibai da waɗanda suka kammala karatu kwanan nan.",
    "jobsListed": "ayyukan da aka jera",
    "browseJobs": "Bincika ayyuka",
    "alertEnabled": "An kunna faɗakarwa a wannan na’ura. Bar NextHorizon a buɗe domin samun sabbin ayyuka masu dacewa.",
    "alertSaved": "An adana faɗakarwar burauza a wannan na’ura.",
    "newJobNotification": "Sabon aikin NextHorizon",
    "noLiveJobsTitle": "Bincika damarmaki a yanar gizo",
    "noLiveJobsDesc": "Bayanan masu ɗaukar aiki na iya rashin samuwa na ɗan lokaci. Nemi shafukan ayyukan jama’a da shafukan sana’a na hukuma ta ƙasa da fanni.",
    "jobLoadError": "Ba a iya loda ayyuka ba",
    "tryConnection": "Duba haɗin intanet ɗinka sannan sabunta shafin."
  },
  "yo": {
    "tileRegularDesc": "Àwọn iṣẹ́ àkókò kíkún àti àdéhùn ní àwọn ilé-iṣẹ́ àti àjọ.",
    "tileCasualDesc": "Iṣẹ́ àkókò díẹ̀, iṣẹ́ ẹ̀ẹ̀kan àti iṣẹ́ agbègbè ní ṣọ́ọ̀bù, oko àti ilé.",
    "tileOnlineDesc": "Iṣẹ́ láti ọ̀nà jíjìn ní ìrànlọ́wọ́, kíkọ̀wé, àwòrán, sọ́fítíwè àti bẹ́ẹ̀ bẹ́ẹ̀ lọ.",
    "tileInternshipDesc": "Àǹfààní ìbẹ̀rẹ̀ fún akẹ́kọ̀ọ́ àti àwọn tó ṣẹ̀ṣẹ̀ parí ẹ̀kọ́.",
    "jobsListed": "àwọn iṣẹ́ tí a ṣe àkójọ",
    "browseJobs": "Ṣàwárí iṣẹ́",
    "alertEnabled": "A ti tan ìkìlọ̀ lórí ẹ̀rọ yìí. Jẹ́ kí NextHorizon ṣí sílẹ̀ láti gba ìfitónilétí iṣẹ́ tuntun tó bá mu.",
    "alertSaved": "A ti fi ìkìlọ̀ aṣàwákiri pamọ́ sórí ẹ̀rọ yìí.",
    "newJobNotification": "Iṣẹ́ tuntun NextHorizon",
    "noLiveJobsTitle": "Ṣàwárí àǹfààní lórí ayélujára",
    "noLiveJobsDesc": "Àwọn orísun agbanisíṣẹ́ lè má sí fún ìgbà díẹ̀. Wá àwọn ojúlé iṣẹ́ gbogbogbò àti ojúlé iṣẹ́ òfin nípasẹ̀ orílẹ̀-èdè àti ẹ̀ka.",
    "jobLoadError": "A kò lè gbé àwọn iṣẹ́ wọlé",
    "tryConnection": "Ṣàyẹ̀wò ìsopọ̀ rẹ kí o sì tún ojú-ìwé ṣe."
  },
  "rw": {
    "tileRegularDesc": "Akazi k’igihe cyose n’amasezerano mu bigo n’imiryango.",
    "tileCasualDesc": "Akazi k’igihe gito, ak’umunsi umwe n’akazi ko hafi mu maduka, imirima no mu ngo.",
    "tileOnlineDesc": "Akazi ko kure mu gufasha abakiriya, kwandika, gushushanya, porogaramu n’ibindi.",
    "tileInternshipDesc": "Amahirwe yo gutangira ku banyeshuri n’abarangije vuba.",
    "jobsListed": "imyanya y’akazi yagaragajwe",
    "browseJobs": "Shakisha akazi",
    "alertEnabled": "Imenyesha ryafunguwe kuri iki gikoresho. Komeza NextHorizon ifunguye kugira ngo ubone akazi gashya kajyanye n’ibyo ushaka.",
    "alertSaved": "Imenyesha ry’urubuga ryabitswe kuri iki gikoresho.",
    "newJobNotification": "Akazi gashya kuri NextHorizon",
    "noLiveJobsTitle": "Shakisha amahirwe ku mbuga zitandukanye",
    "noLiveJobsDesc": "Amakuru y’abakoresha ashobora kutaboneka by’agateganyo. Shakisha ku mbuga rusange z’akazi no ku mbuga zemewe z’abakoresha ukurikije igihugu n’urwego.",
    "jobLoadError": "Ntitwashoboye kubona akazi",
    "tryConnection": "Reba interineti yawe wongere ufungure uru rubuga."
  },
  "so": {
    "tileRegularDesc": "Shaqooyin waqti-buuxa ah iyo qandaraasyo shirkado iyo hay’ado.",
    "tileCasualDesc": "Shaqo waqti-dhiman, hal-mar ah iyo shaqo maxalli ah oo duka, beer iyo guri ah.",
    "tileOnlineDesc": "Shaqo fog oo ku saabsan taageero, qoraal, naqshad, software iyo wax kale.",
    "tileInternshipDesc": "Fursado bilow ah oo loogu talagalay ardayda iyo qalin-jabiyeyaasha cusub.",
    "jobsListed": "shaqooyin la taxay",
    "browseJobs": "Sahami shaqooyinka",
    "alertEnabled": "Digniinta waa laga hawlgeliyey qalabkan. NextHorizon furnow si aad u hesho shaqooyin cusub oo kugu habboon.",
    "alertSaved": "Digniinta browser-ka waa lagu kaydiyey qalabkan.",
    "newJobNotification": "Shaqo cusub oo NextHorizon ah",
    "noLiveJobsTitle": "Sahami fursadaha internetka",
    "noLiveJobsDesc": "Xogta loo-shaqeeyayaasha si ku meel gaar ah uma jiri karto. Ka raadi bogagga shaqooyinka dadweynaha iyo bogagga rasmiga ah ee loo-shaqeeyayaasha adigoo ku salaynaya dal iyo qayb.",
    "jobLoadError": "Shaqooyinka lama soo rari karin",
    "tryConnection": "Hubi isku xirkaaga oo dib u cusboonaysii bogga."
  }
};
for(const [code,words] of Object.entries(NH_HOME_DYNAMIC_WORDS))Object.assign(NH_UI[code],words);

const NH_INDUSTRY_WORDS={
  "en": {
    "industryAgriculture": "Agriculture & agribusiness",
    "industryFinance": "Banking, microfinance & fintech",
    "industryBusiness": "Business & management",
    "industryCreative": "Arts, culture & media",
    "industryHealth": "Healthcare & life sciences",
    "industryEducation": "Education & training",
    "industryTech": "Technology, AI & data",
    "industryEngineering": "Engineering & construction",
    "industryNgo": "NGOs, humanitarian & development",
    "industrySales": "Sales, marketing & retail",
    "industryLogistics": "Transport & supply chain",
    "industryHospitality": "Hospitality, tourism & events",
    "industryLegal": "Law, governance & compliance",
    "industryEnergy": "Energy, environment & climate",
    "industryScience": "Science & research",
    "industryPublic": "Government & public service",
    "industryManufacturing": "Manufacturing & quality",
    "industrySecurity": "Security & protection",
    "browseIndustry": "Browse roles in this field",
    "exploreIndustry": "Explore roles"
  },
  "sw": {
    "industryAgriculture": "Kilimo na biashara ya kilimo",
    "industryFinance": "Benki, microfinance na fintech",
    "industryBusiness": "Biashara na usimamizi",
    "industryCreative": "Sanaa, utamaduni na vyombo vya habari",
    "industryHealth": "Huduma za afya na sayansi ya maisha",
    "industryEducation": "Elimu na mafunzo",
    "industryTech": "Teknolojia, AI na data",
    "industryEngineering": "Uhandisi na ujenzi",
    "industryNgo": "NGO, misaada na maendeleo",
    "industrySales": "Mauzo, masoko na rejareja",
    "industryLogistics": "Usafiri na ugavi",
    "industryHospitality": "Ukarimu, utalii na matukio",
    "industryLegal": "Sheria, utawala na uzingatiaji",
    "industryEnergy": "Nishati, mazingira na hali ya hewa",
    "industryScience": "Sayansi na utafiti",
    "industryPublic": "Serikali na huduma za umma",
    "industryManufacturing": "Utengenezaji na ubora",
    "industrySecurity": "Usalama na ulinzi",
    "browseIndustry": "Chunguza kazi katika sekta hii",
    "exploreIndustry": "Chunguza nafasi"
  },
  "fr": {
    "industryAgriculture": "Agriculture et agroalimentaire",
    "industryFinance": "Banque, microfinance et fintech",
    "industryBusiness": "Entreprise et gestion",
    "industryCreative": "Arts, culture et médias",
    "industryHealth": "Santé et sciences de la vie",
    "industryEducation": "Éducation et formation",
    "industryTech": "Technologie, IA et données",
    "industryEngineering": "Ingénierie et construction",
    "industryNgo": "ONG, humanitaire et développement",
    "industrySales": "Ventes, marketing et commerce",
    "industryLogistics": "Transport et chaîne logistique",
    "industryHospitality": "Hôtellerie, tourisme et événements",
    "industryLegal": "Droit, gouvernance et conformité",
    "industryEnergy": "Énergie, environnement et climat",
    "industryScience": "Sciences et recherche",
    "industryPublic": "Administration et service public",
    "industryManufacturing": "Industrie et qualité",
    "industrySecurity": "Sécurité et protection",
    "browseIndustry": "Consultez les postes de ce secteur",
    "exploreIndustry": "Voir les postes"
  },
  "de": {
    "industryAgriculture": "Landwirtschaft und Agrarwirtschaft",
    "industryFinance": "Banken, Mikrofinanz und Fintech",
    "industryBusiness": "Wirtschaft und Management",
    "industryCreative": "Kunst, Kultur und Medien",
    "industryHealth": "Gesundheitswesen und Biowissenschaften",
    "industryEducation": "Bildung und Ausbildung",
    "industryTech": "Technologie, KI und Daten",
    "industryEngineering": "Ingenieurwesen und Bauwesen",
    "industryNgo": "NGOs, humanitäre Hilfe und Entwicklung",
    "industrySales": "Vertrieb, Marketing und Einzelhandel",
    "industryLogistics": "Transport und Lieferkette",
    "industryHospitality": "Gastgewerbe, Tourismus und Veranstaltungen",
    "industryLegal": "Recht, Verwaltung und Compliance",
    "industryEnergy": "Energie, Umwelt und Klima",
    "industryScience": "Wissenschaft und Forschung",
    "industryPublic": "Regierung und öffentlicher Dienst",
    "industryManufacturing": "Produktion und Qualität",
    "industrySecurity": "Sicherheit und Schutz",
    "browseIndustry": "Stellen in diesem Bereich ansehen",
    "exploreIndustry": "Stellen entdecken"
  },
  "es": {
    "industryAgriculture": "Agricultura y agroindustria",
    "industryFinance": "Banca, microfinanzas y tecnología financiera",
    "industryBusiness": "Empresa y gestión",
    "industryCreative": "Arte, cultura y medios",
    "industryHealth": "Salud y ciencias de la vida",
    "industryEducation": "Educación y formación",
    "industryTech": "Tecnología, IA y datos",
    "industryEngineering": "Ingeniería y construcción",
    "industryNgo": "ONG, ayuda humanitaria y desarrollo",
    "industrySales": "Ventas, marketing y comercio minorista",
    "industryLogistics": "Transporte y cadena de suministro",
    "industryHospitality": "Hostelería, turismo y eventos",
    "industryLegal": "Derecho, gobernanza y cumplimiento",
    "industryEnergy": "Energía, medio ambiente y clima",
    "industryScience": "Ciencia e investigación",
    "industryPublic": "Gobierno y servicio público",
    "industryManufacturing": "Manufactura y calidad",
    "industrySecurity": "Seguridad y protección",
    "browseIndustry": "Ver puestos de este sector",
    "exploreIndustry": "Explorar puestos"
  },
  "pt": {
    "industryAgriculture": "Agricultura e agronegócio",
    "industryFinance": "Banca, microfinanças e fintech",
    "industryBusiness": "Negócios e gestão",
    "industryCreative": "Artes, cultura e comunicação",
    "industryHealth": "Saúde e ciências da vida",
    "industryEducation": "Educação e formação",
    "industryTech": "Tecnologia, IA e dados",
    "industryEngineering": "Engenharia e construção",
    "industryNgo": "ONG, ajuda humanitária e desenvolvimento",
    "industrySales": "Vendas, marketing e retalho",
    "industryLogistics": "Transportes e cadeia de abastecimento",
    "industryHospitality": "Hotelaria, turismo e eventos",
    "industryLegal": "Direito, governação e conformidade",
    "industryEnergy": "Energia, ambiente e clima",
    "industryScience": "Ciência e investigação",
    "industryPublic": "Governo e serviço público",
    "industryManufacturing": "Indústria e qualidade",
    "industrySecurity": "Segurança e proteção",
    "browseIndustry": "Ver funções nesta área",
    "exploreIndustry": "Explorar funções"
  },
  "ar": {
    "industryAgriculture": "الزراعة والأعمال الزراعية",
    "industryFinance": "البنوك والتمويل الأصغر والتقنية المالية",
    "industryBusiness": "الأعمال والإدارة",
    "industryCreative": "الفنون والثقافة والإعلام",
    "industryHealth": "الرعاية الصحية وعلوم الحياة",
    "industryEducation": "التعليم والتدريب",
    "industryTech": "التكنولوجيا والذكاء الاصطناعي والبيانات",
    "industryEngineering": "الهندسة والإنشاءات",
    "industryNgo": "المنظمات غير الحكومية والعمل الإنساني والتنمية",
    "industrySales": "المبيعات والتسويق والتجزئة",
    "industryLogistics": "النقل وسلاسل الإمداد",
    "industryHospitality": "الضيافة والسياحة والفعاليات",
    "industryLegal": "القانون والحوكمة والامتثال",
    "industryEnergy": "الطاقة والبيئة والمناخ",
    "industryScience": "العلوم والبحث",
    "industryPublic": "الحكومة والخدمة العامة",
    "industryManufacturing": "التصنيع والجودة",
    "industrySecurity": "الأمن والحماية",
    "browseIndustry": "تصفح الوظائف في هذا المجال",
    "exploreIndustry": "استكشف الوظائف"
  },
  "hi": {
    "industryAgriculture": "कृषि और कृषि व्यवसाय",
    "industryFinance": "बैंकिंग, माइक्रोफाइनेंस और फिनटेक",
    "industryBusiness": "व्यवसाय और प्रबंधन",
    "industryCreative": "कला, संस्कृति और मीडिया",
    "industryHealth": "स्वास्थ्य सेवा और जीवन विज्ञान",
    "industryEducation": "शिक्षा और प्रशिक्षण",
    "industryTech": "प्रौद्योगिकी, AI और डेटा",
    "industryEngineering": "इंजीनियरिंग और निर्माण",
    "industryNgo": "NGO, मानवीय सहायता और विकास",
    "industrySales": "बिक्री, विपणन और खुदरा",
    "industryLogistics": "परिवहन और आपूर्ति श्रृंखला",
    "industryHospitality": "आतिथ्य, पर्यटन और आयोजन",
    "industryLegal": "कानून, शासन और अनुपालन",
    "industryEnergy": "ऊर्जा, पर्यावरण और जलवायु",
    "industryScience": "विज्ञान और अनुसंधान",
    "industryPublic": "सरकार और सार्वजनिक सेवा",
    "industryManufacturing": "विनिर्माण और गुणवत्ता",
    "industrySecurity": "सुरक्षा और संरक्षण",
    "browseIndustry": "इस क्षेत्र की नौकरियाँ देखें",
    "exploreIndustry": "नौकरियाँ खोजें"
  },
  "zh": {
    "industryAgriculture": "农业与农业综合经营",
    "industryFinance": "银行、小额金融与金融科技",
    "industryBusiness": "商业与管理",
    "industryCreative": "艺术、文化与媒体",
    "industryHealth": "医疗保健与生命科学",
    "industryEducation": "教育与培训",
    "industryTech": "技术、人工智能与数据",
    "industryEngineering": "工程与建筑",
    "industryNgo": "非政府组织、人道援助与发展",
    "industrySales": "销售、营销与零售",
    "industryLogistics": "运输与供应链",
    "industryHospitality": "酒店、旅游与活动",
    "industryLegal": "法律、治理与合规",
    "industryEnergy": "能源、环境与气候",
    "industryScience": "科学与研究",
    "industryPublic": "政府与公共服务",
    "industryManufacturing": "制造与质量",
    "industrySecurity": "安全与防护",
    "browseIndustry": "浏览该领域的职位",
    "exploreIndustry": "探索职位"
  },
  "bn": {
    "industryAgriculture": "কৃষি ও কৃষিভিত্তিক ব্যবসা",
    "industryFinance": "ব্যাংকিং, ক্ষুদ্রঋণ ও ফিনটেক",
    "industryBusiness": "ব্যবসা ও ব্যবস্থাপনা",
    "industryCreative": "শিল্প, সংস্কৃতি ও গণমাধ্যম",
    "industryHealth": "স্বাস্থ্যসেবা ও জীবনবিজ্ঞান",
    "industryEducation": "শিক্ষা ও প্রশিক্ষণ",
    "industryTech": "প্রযুক্তি, AI ও ডেটা",
    "industryEngineering": "প্রকৌশল ও নির্মাণ",
    "industryNgo": "এনজিও, মানবিক সহায়তা ও উন্নয়ন",
    "industrySales": "বিক্রয়, বিপণন ও খুচরা ব্যবসা",
    "industryLogistics": "পরিবহন ও সরবরাহ ব্যবস্থা",
    "industryHospitality": "আতিথেয়তা, পর্যটন ও অনুষ্ঠান",
    "industryLegal": "আইন, শাসন ও নীতিপালন",
    "industryEnergy": "জ্বালানি, পরিবেশ ও জলবায়ু",
    "industryScience": "বিজ্ঞান ও গবেষণা",
    "industryPublic": "সরকার ও জনসেবা",
    "industryManufacturing": "উৎপাদন ও গুণমান",
    "industrySecurity": "নিরাপত্তা ও সুরক্ষা",
    "browseIndustry": "এই ক্ষেত্রে চাকরি দেখুন",
    "exploreIndustry": "চাকরি দেখুন"
  },
  "ur": {
    "industryAgriculture": "زراعت اور زرعی کاروبار",
    "industryFinance": "بینکاری، مائیکروفنانس اور فن ٹیک",
    "industryBusiness": "کاروبار اور انتظام",
    "industryCreative": "فن، ثقافت اور میڈیا",
    "industryHealth": "صحت اور حیاتیاتی علوم",
    "industryEducation": "تعلیم اور تربیت",
    "industryTech": "ٹیکنالوجی، مصنوعی ذہانت اور ڈیٹا",
    "industryEngineering": "انجینئرنگ اور تعمیرات",
    "industryNgo": "این جی اوز، انسانی امداد اور ترقی",
    "industrySales": "فروخت، مارکیٹنگ اور ریٹیل",
    "industryLogistics": "نقل و حمل اور سپلائی چین",
    "industryHospitality": "مہمان نوازی، سیاحت اور تقریبات",
    "industryLegal": "قانون، حکمرانی اور تعمیل",
    "industryEnergy": "توانائی، ماحول اور آب و ہوا",
    "industryScience": "سائنس اور تحقیق",
    "industryPublic": "حکومت اور عوامی خدمت",
    "industryManufacturing": "صنعت اور معیار",
    "industrySecurity": "سلامتی اور تحفظ",
    "browseIndustry": "اس شعبے کی ملازمتیں دیکھیں",
    "exploreIndustry": "ملازمتیں دیکھیں"
  },
  "am": {
    "industryAgriculture": "ግብርናና የግብርና ንግድ",
    "industryFinance": "ባንክ፣ አነስተኛ ፋይናንስና ፊንቴክ",
    "industryBusiness": "ንግድና አስተዳደር",
    "industryCreative": "ጥበብ፣ ባህልና ሚዲያ",
    "industryHealth": "ጤና አገልግሎትና የሕይወት ሳይንስ",
    "industryEducation": "ትምህርትና ስልጠና",
    "industryTech": "ቴክኖሎጂ፣ AI እና ዳታ",
    "industryEngineering": "ምህንድስናና ግንባታ",
    "industryNgo": "መንግሥታዊ ያልሆኑ ድርጅቶች፣ ሰብአዊ እርዳታና ልማት",
    "industrySales": "ሽያጭ፣ ግብይትና ችርቻሮ",
    "industryLogistics": "ትራንስፖርትና የአቅርቦት ሰንሰለት",
    "industryHospitality": "እንግዳ አቀባበል፣ ቱሪዝምና ዝግጅቶች",
    "industryLegal": "ሕግ፣ አስተዳደርና ተገዢነት",
    "industryEnergy": "ኃይል፣ አካባቢና የአየር ንብረት",
    "industryScience": "ሳይንስና ምርምር",
    "industryPublic": "መንግሥትና የሕዝብ አገልግሎት",
    "industryManufacturing": "ማምረትና ጥራት",
    "industrySecurity": "ደህንነትና ጥበቃ",
    "browseIndustry": "በዚህ ዘርፍ ያሉ ሥራዎችን ይመልከቱ",
    "exploreIndustry": "ሥራዎችን ያስሱ"
  },
  "ha": {
    "industryAgriculture": "Noma da kasuwancin noma",
    "industryFinance": "Banki, ƙananan kuɗi da fintech",
    "industryBusiness": "Kasuwanci da gudanarwa",
    "industryCreative": "Fasaha, al’adu da kafofin watsa labarai",
    "industryHealth": "Kiwon lafiya da kimiyyar rayuwa",
    "industryEducation": "Ilimi da horo",
    "industryTech": "Fasaha, AI da bayanai",
    "industryEngineering": "Injiniya da gine-gine",
    "industryNgo": "NGO, agajin jin kai da ci gaba",
    "industrySales": "Tallace-tallace, kasuwanci da shaguna",
    "industryLogistics": "Sufuri da tsarin samarwa",
    "industryHospitality": "Baƙunci, yawon buɗe ido da bukukuwa",
    "industryLegal": "Doka, shugabanci da bin ƙa’ida",
    "industryEnergy": "Makamashi, muhalli da yanayi",
    "industryScience": "Kimiyya da bincike",
    "industryPublic": "Gwamnati da hidimar jama’a",
    "industryManufacturing": "Masana’antu da inganci",
    "industrySecurity": "Tsaro da kariya",
    "browseIndustry": "Duba ayyuka a wannan fanni",
    "exploreIndustry": "Bincika ayyuka"
  },
  "yo": {
    "industryAgriculture": "Iṣẹ́ àgbẹ̀ àti òwò iṣẹ́ àgbẹ̀",
    "industryFinance": "Báńkì, owó kékeré àti fintech",
    "industryBusiness": "Òwò àti ìṣàkóso",
    "industryCreative": "Ọnà, àṣà àti àwọn agbéròyìnjáde",
    "industryHealth": "Ìlera àti sáyẹ́ǹsì ìyè",
    "industryEducation": "Ẹ̀kọ́ àti ìdánilẹ́kọ̀ọ́",
    "industryTech": "Ìmọ̀ ẹ̀rọ, AI àti dátà",
    "industryEngineering": "Ìmọ̀ ẹ̀rọ ìkọ́lé àti ìkọ́lé ilé",
    "industryNgo": "Àwọn NGO, ìrànlọ́wọ́ ènìyàn àti ìdàgbàsókè",
    "industrySales": "Títà ọjà, ìpolówó àti ṣọ́ọ̀bù",
    "industryLogistics": "Gbigbé ènìyàn/ẹrù àti pq ìpèsè",
    "industryHospitality": "Ìtẹ́wọ́gbà, ìrìnàjò àti ayẹyẹ",
    "industryLegal": "Òfin, ìṣàkóso àti ìbámu",
    "industryEnergy": "Agbára, àyíká àti ojú-ọjọ́",
    "industryScience": "Sáyẹ́ǹsì àti ìwádìí",
    "industryPublic": "Ìjọba àti iṣẹ́ gbogbogbò",
    "industryManufacturing": "Ṣíṣe ọjà àti dídára",
    "industrySecurity": "Ààbò àti ìdáàbòbò",
    "browseIndustry": "Wo àwọn iṣẹ́ ní ẹ̀ka yìí",
    "exploreIndustry": "Ṣàwárí iṣẹ́"
  },
  "rw": {
    "industryAgriculture": "Ubuhinzi n’ubucuruzi bw’ubuhinzi",
    "industryFinance": "Amabanki, microfinance na fintech",
    "industryBusiness": "Ubucuruzi n’imiyoborere",
    "industryCreative": "Ubuhanzi, umuco n’itangazamakuru",
    "industryHealth": "Ubuvuzi n’ubumenyi bw’ubuzima",
    "industryEducation": "Uburezi n’amahugurwa",
    "industryTech": "Ikoranabuhanga, AI n’amakuru",
    "industryEngineering": "Ubwubatsi n’imyubakire",
    "industryNgo": "Imiryango itegamiye kuri leta, ubutabazi n’iterambere",
    "industrySales": "Kugurisha, kwamamaza n’ubucuruzi",
    "industryLogistics": "Ubwikorezi n’itangwa ry’ibicuruzwa",
    "industryHospitality": "Amahoteri, ubukerarugendo n’ibirori",
    "industryLegal": "Amategeko, imiyoborere no kubahiriza amabwiriza",
    "industryEnergy": "Ingufu, ibidukikije n’ikirere",
    "industryScience": "Siyansi n’ubushakashatsi",
    "industryPublic": "Leta n’akazi ka rubanda",
    "industryManufacturing": "Inganda n’ubuziranenge",
    "industrySecurity": "Umutekano n’uburinzi",
    "browseIndustry": "Reba akazi muri uru rwego",
    "exploreIndustry": "Shakisha akazi"
  },
  "so": {
    "industryAgriculture": "Beeraha iyo ganacsiga beeraha",
    "industryFinance": "Bangiyada, maalgelinta yar iyo fintech",
    "industryBusiness": "Ganacsi iyo maamul",
    "industryCreative": "Farshaxan, dhaqan iyo warbaahin",
    "industryHealth": "Caafimaad iyo cilmiga nolosha",
    "industryEducation": "Waxbarasho iyo tababar",
    "industryTech": "Tiknoolajiyad, AI iyo xog",
    "industryEngineering": "Injineernimo iyo dhismo",
    "industryNgo": "NGO, gargaar bani’aadamnimo iyo horumar",
    "industrySales": "Iib, suuqgeyn iyo tafaariiq",
    "industryLogistics": "Gaadiid iyo silsiladda sahayda",
    "industryHospitality": "Martigelin, dalxiis iyo munaasabado",
    "industryLegal": "Sharci, maamul iyo u-hoggaansanaan",
    "industryEnergy": "Tamarta, deegaanka iyo cimilada",
    "industryScience": "Saynis iyo cilmi-baaris",
    "industryPublic": "Dowlad iyo adeeg dadweyne",
    "industryManufacturing": "Warshadayn iyo tayo",
    "industrySecurity": "Amni iyo ilaalin",
    "browseIndustry": "Ka eeg shaqooyinka qaybtan",
    "exploreIndustry": "Sahami shaqooyinka"
  }
};
for(const [code,words] of Object.entries(NH_INDUSTRY_WORDS))Object.assign(NH_UI[code],words);

const NH_HOME_CATEGORY_DESC_WORDS={
  "en": {
    "homeJobsDesc": "Professional, entry-level, government and private-sector roles.",
    "homeCasualDesc": "Daily-paid, part-time, temporary, farm, shop and seasonal vacancies.",
    "homeOnlineDesc": "Remote employment and online roles open to eligible countries.",
    "homeLocalDesc": "Cleaning, gardening, house help, cyber attendants and neighbourhood jobs.",
    "homeAbroadDesc": "International recruitment and overseas pathways. Check visa rules.",
    "homeScholarshipsDesc": "Study funding, fellowships, research and exchange programmes.",
    "homeCoursesDesc": "Learn new skills, explore certificates and develop your career.",
    "homeVideoDesc": "Watch job, scholarship and learning guides from video publishers."
  },
  "sw": {
    "homeJobsDesc": "Kazi za kitaalamu, za kuanzia, serikalini na katika sekta binafsi.",
    "homeCasualDesc": "Kazi za kulipwa kila siku, za muda, za muda mfupi, mashambani, madukani na za msimu.",
    "homeOnlineDesc": "Kazi za mbali na za mtandaoni zinazopatikana katika nchi zinazostahili.",
    "homeLocalDesc": "Usafi, bustani, wasaidizi wa nyumbani, wahudumu wa cyber na kazi za mitaani.",
    "homeAbroadDesc": "Ajira za kimataifa na njia za kufanya kazi nje ya nchi. Hakiki masharti ya visa.",
    "homeScholarshipsDesc": "Ufadhili wa masomo, ufadhili wa utafiti na programu za kubadilishana.",
    "homeCoursesDesc": "Jifunze ujuzi mpya, chunguza vyeti na endeleza taaluma yako.",
    "homeVideoDesc": "Tazama video za mwongozo kuhusu kazi, ufadhili wa masomo na mafunzo."
  },
  "fr": {
    "homeJobsDesc": "Postes professionnels, débutants, publics et dans le secteur privé.",
    "homeCasualDesc": "Emplois payés à la journée, à temps partiel, temporaires, agricoles, en magasin et saisonniers.",
    "homeOnlineDesc": "Emplois à distance et en ligne accessibles dans les pays admissibles.",
    "homeLocalDesc": "Ménage, jardinage, aide à domicile, assistance informatique et emplois de quartier.",
    "homeAbroadDesc": "Recrutement international et parcours à l’étranger. Vérifiez les règles de visa.",
    "homeScholarshipsDesc": "Financement des études, bourses de recherche et programmes d’échange.",
    "homeCoursesDesc": "Apprenez de nouvelles compétences, découvrez des certificats et développez votre carrière.",
    "homeVideoDesc": "Regardez des vidéos sur l’emploi, les bourses et la formation."
  },
  "de": {
    "homeJobsDesc": "Fachkräfte-, Einstiegs-, öffentliche und privatwirtschaftliche Stellen.",
    "homeCasualDesc": "Tages-, Teilzeit-, befristete, landwirtschaftliche, Einzelhandels- und Saisonarbeit.",
    "homeOnlineDesc": "Remote- und Online-Stellen in Ländern, deren Bewerber zugelassen sind.",
    "homeLocalDesc": "Reinigung, Gartenarbeit, Haushaltshilfe, Computerhilfe und Nachbarschaftsjobs.",
    "homeAbroadDesc": "Internationale Vermittlung und Wege zur Arbeit im Ausland. Visabestimmungen prüfen.",
    "homeScholarshipsDesc": "Studienförderung, Forschungsstipendien und Austauschprogramme.",
    "homeCoursesDesc": "Lernen Sie neue Fähigkeiten, entdecken Sie Zertifikate und entwickeln Sie Ihre Karriere.",
    "homeVideoDesc": "Sehen Sie Videos zu Jobs, Stipendien und Weiterbildung."
  },
  "es": {
    "homeJobsDesc": "Puestos profesionales, de nivel inicial, públicos y del sector privado.",
    "homeCasualDesc": "Empleos diarios, a tiempo parcial, temporales, agrícolas, en tiendas y de temporada.",
    "homeOnlineDesc": "Empleo remoto y puestos en línea disponibles en países elegibles.",
    "homeLocalDesc": "Limpieza, jardinería, ayuda doméstica, asistencia informática y trabajos de barrio.",
    "homeAbroadDesc": "Contratación internacional y vías para trabajar en el extranjero. Comprueba las normas de visado.",
    "homeScholarshipsDesc": "Financiación de estudios, becas de investigación y programas de intercambio.",
    "homeCoursesDesc": "Aprende nuevas habilidades, explora certificados y desarrolla tu carrera.",
    "homeVideoDesc": "Mira vídeos sobre empleo, becas y aprendizaje."
  },
  "pt": {
    "homeJobsDesc": "Vagas profissionais, de entrada, no setor público e no setor privado.",
    "homeCasualDesc": "Trabalho diário, a tempo parcial, temporário, agrícola, em lojas e sazonal.",
    "homeOnlineDesc": "Emprego remoto e funções online disponíveis em países elegíveis.",
    "homeLocalDesc": "Limpeza, jardinagem, apoio doméstico, assistência informática e trabalhos locais.",
    "homeAbroadDesc": "Recrutamento internacional e caminhos para trabalhar no estrangeiro. Verifique as regras de visto.",
    "homeScholarshipsDesc": "Financiamento de estudos, bolsas de investigação e programas de intercâmbio.",
    "homeCoursesDesc": "Aprenda novas competências, explore certificados e desenvolva a sua carreira.",
    "homeVideoDesc": "Veja vídeos sobre emprego, bolsas e aprendizagem."
  },
  "ar": {
    "homeJobsDesc": "وظائف مهنية ووظائف للمبتدئين ووظائف حكومية وخاصة.",
    "homeCasualDesc": "وظائف يومية وجزئية ومؤقتة وزراعية ومتاجر وموسمية.",
    "homeOnlineDesc": "وظائف عن بُعد وعبر الإنترنت متاحة في البلدان المؤهلة.",
    "homeLocalDesc": "التنظيف والبستنة والمساعدة المنزلية وخدمات الحاسوب وأعمال الأحياء.",
    "homeAbroadDesc": "التوظيف الدولي ومسارات العمل بالخارج. تحقق من شروط التأشيرة.",
    "homeScholarshipsDesc": "تمويل الدراسة والزمالات البحثية وبرامج التبادل.",
    "homeCoursesDesc": "تعلم مهارات جديدة واستكشف الشهادات وطوّر مسارك المهني.",
    "homeVideoDesc": "شاهد مقاطع إرشادية عن الوظائف والمنح والتعلم."
  },
  "hi": {
    "homeJobsDesc": "पेशेवर, शुरुआती स्तर, सरकारी और निजी क्षेत्र की भूमिकाएँ।",
    "homeCasualDesc": "दैनिक भुगतान, अंशकालिक, अस्थायी, कृषि, दुकान और मौसमी काम।",
    "homeOnlineDesc": "योग्य देशों के लिए उपलब्ध दूरस्थ और ऑनलाइन नौकरियाँ।",
    "homeLocalDesc": "सफाई, बागवानी, घरेलू सहायता, साइबर सहायक और मोहल्ले के काम।",
    "homeAbroadDesc": "अंतरराष्ट्रीय भर्ती और विदेश में काम के रास्ते। वीज़ा नियम जाँचें।",
    "homeScholarshipsDesc": "अध्ययन सहायता, शोध फ़ेलोशिप और विनिमय कार्यक्रम।",
    "homeCoursesDesc": "नए कौशल सीखें, प्रमाणपत्र देखें और अपना करियर विकसित करें।",
    "homeVideoDesc": "नौकरी, छात्रवृत्ति और सीखने से जुड़े वीडियो देखें।"
  },
  "zh": {
    "homeJobsDesc": "专业岗位、入门岗位、政府职位和私营部门工作。",
    "homeCasualDesc": "日薪、兼职、临时、农业、商店及季节性工作。",
    "homeOnlineDesc": "面向符合条件国家申请者的远程和在线岗位。",
    "homeLocalDesc": "清洁、园艺、家政、电脑服务及社区工作。",
    "homeAbroadDesc": "国际招聘和海外就业途径。请核实签证规定。",
    "homeScholarshipsDesc": "学习资助、研究奖学金和交流项目。",
    "homeCoursesDesc": "学习新技能、了解证书课程并发展职业。",
    "homeVideoDesc": "观看有关工作、奖学金和学习的指导视频。"
  },
  "bn": {
    "homeJobsDesc": "পেশাদার, প্রাথমিক স্তর, সরকারি ও বেসরকারি খাতের চাকরি।",
    "homeCasualDesc": "দৈনিক মজুরি, খণ্ডকালীন, অস্থায়ী, কৃষি, দোকান ও মৌসুমি কাজ।",
    "homeOnlineDesc": "যোগ্য দেশের আবেদনকারীদের জন্য দূরবর্তী ও অনলাইন কাজ।",
    "homeLocalDesc": "পরিচ্ছন্নতা, বাগান, গৃহসহায়তা, সাইবার সহায়তা ও এলাকার কাজ।",
    "homeAbroadDesc": "আন্তর্জাতিক নিয়োগ ও বিদেশে কাজের পথ। ভিসার নিয়ম যাচাই করুন।",
    "homeScholarshipsDesc": "শিক্ষার অর্থায়ন, গবেষণা ফেলোশিপ ও বিনিময় কর্মসূচি।",
    "homeCoursesDesc": "নতুন দক্ষতা শিখুন, সনদ কোর্স দেখুন এবং ক্যারিয়ার গড়ুন।",
    "homeVideoDesc": "চাকরি, বৃত্তি ও শেখার নির্দেশনামূলক ভিডিও দেখুন।"
  },
  "ur": {
    "homeJobsDesc": "پیشہ ورانہ، ابتدائی سطح، سرکاری اور نجی شعبے کی ملازمتیں۔",
    "homeCasualDesc": "روزانہ اجرت، جزوقتی، عارضی، زرعی، دکانوں اور موسمی کام۔",
    "homeOnlineDesc": "اہل ممالک کے امیدواروں کے لیے دور دراز اور آن لائن ملازمتیں۔",
    "homeLocalDesc": "صفائی، باغبانی، گھریلو مدد، سائبر معاونت اور محلے کے کام۔",
    "homeAbroadDesc": "بین الاقوامی بھرتی اور بیرونِ ملک کام کے راستے۔ ویزا کے قواعد دیکھیں۔",
    "homeScholarshipsDesc": "تعلیمی مالی معاونت، تحقیقی فیلوشپس اور تبادلے کے پروگرام۔",
    "homeCoursesDesc": "نئی مہارتیں سیکھیں، سرٹیفکیٹس دیکھیں اور کیریئر بنائیں۔",
    "homeVideoDesc": "ملازمت، وظائف اور تعلیم سے متعلق رہنما ویڈیوز دیکھیں۔"
  },
  "am": {
    "homeJobsDesc": "የሙያ፣ የመጀመሪያ ደረጃ፣ የመንግሥትና የግል ዘርፍ ሥራዎች።",
    "homeCasualDesc": "የቀን ክፍያ፣ የትርፍ ጊዜ፣ ጊዜያዊ፣ የእርሻ፣ የሱቅና ወቅታዊ ሥራዎች።",
    "homeOnlineDesc": "ብቁ ሀገራት ለሚገኙ አመልካቾች የርቀትና የመስመር ላይ ሥራዎች።",
    "homeLocalDesc": "ጽዳት፣ የአትክልት ሥራ፣ የቤት እርዳታ፣ የኮምፒውተር እርዳታና የሰፈር ሥራዎች።",
    "homeAbroadDesc": "ዓለም አቀፍ ቅጥርና በውጭ ሀገር የሥራ መንገዶች። የቪዛ ሕጎችን ያረጋግጡ።",
    "homeScholarshipsDesc": "የትምህርት ድጋፍ፣ የምርምር ፌሎውሺፖችና የልውውጥ ፕሮግራሞች።",
    "homeCoursesDesc": "አዲስ ክህሎቶችን ይማሩ፣ ሰርቲፊኬቶችን ያስሱ እና ሙያዎን ያዳብሩ።",
    "homeVideoDesc": "ስለ ሥራ፣ ስኮላርሺፕና ትምህርት የቪዲዮ መመሪያዎችን ይመልከቱ።"
  },
  "ha": {
    "homeJobsDesc": "Ayyukan ƙwararru, na matakin farko, na gwamnati da na kamfanoni masu zaman kansu.",
    "homeCasualDesc": "Aikin biyan kuɗin rana, rabin lokaci, na wucin gadi, gonaki, shaguna da na kaka.",
    "homeOnlineDesc": "Ayyukan nesa da na yanar gizo da ake samu ga ƙasashen da suka cancanta.",
    "homeLocalDesc": "Tsaftacewa, lambu, taimakon gida, masu taimakon kwamfuta da ayyukan unguwa.",
    "homeAbroadDesc": "Daukar ma’aikata na duniya da hanyoyin aiki a ƙasashen waje. Duba dokokin biza.",
    "homeScholarshipsDesc": "Tallafin karatu, tallafin bincike da shirye-shiryen musayar ɗalibai.",
    "homeCoursesDesc": "Koyi sabbin ƙwarewa, bincika takardun shaida kuma inganta sana’arka.",
    "homeVideoDesc": "Kalli bidiyon jagora game da ayyuka, tallafin karatu da koyo."
  },
  "yo": {
    "homeJobsDesc": "Iṣẹ́ amọ̀ja, iṣẹ́ ìbẹ̀rẹ̀, iṣẹ́ ìjọba àti ti aládàáni.",
    "homeCasualDesc": "Iṣẹ́ owó ojoojúmọ́, àkókò díẹ̀, iṣẹ́ ìgbà díẹ̀, oko, ṣọ́ọ̀bù àti iṣẹ́ àsìkò.",
    "homeOnlineDesc": "Iṣẹ́ láti ọ̀nà jíjìn àti lórí ayélujára fún àwọn orílẹ̀-èdè tó yẹ.",
    "homeLocalDesc": "Ìmọ́tótó, ọgbà, ìrànlọ́wọ́ ilé, ìrànlọ́wọ́ kọ̀mpútà àti iṣẹ́ àdúgbò.",
    "homeAbroadDesc": "Ìgbaniṣẹ́ àgbáyé àti àwọn ọ̀nà iṣẹ́ òkèèrè. Ṣàyẹ̀wò òfin fisa.",
    "homeScholarshipsDesc": "Ìrànlọ́wọ́ owó ẹ̀kọ́, ìrànlọ́wọ́ ìwádìí àti ètò pàṣípààrọ̀.",
    "homeCoursesDesc": "Kọ́ ọgbọ́n tuntun, ṣàwárí ìwé-ẹ̀rí kí o sì mú iṣẹ́ rẹ dàgbà.",
    "homeVideoDesc": "Wo àwọn fídíò ìtọ́sọ́nà nípa iṣẹ́, ìrànlọ́wọ́ ẹ̀kọ́ àti ẹ̀kọ́."
  },
  "rw": {
    "homeJobsDesc": "Akazi k’umwuga, ako gutangira, ak’leta n’ako mu bigo byigenga.",
    "homeCasualDesc": "Akazi gahembwa ku munsi, k’igihe gito, k’igihe gito cy’amasezerano, mu mirima, amaduka n’ibihe by’isarura.",
    "homeOnlineDesc": "Akazi ko kure n’ako kuri interineti kaboneka mu bihugu byemerewe.",
    "homeLocalDesc": "Isuku, kwita ku busitani, gufasha mu rugo, mudasobwa n’akazi ko mu baturanyi.",
    "homeAbroadDesc": "Gushaka abakozi mpuzamahanga n’inzira zo gukorera mu mahanga. Reba amategeko ya visa.",
    "homeScholarshipsDesc": "Inkunga y’amasomo, buruse z’ubushakashatsi n’izo guhanahana abanyeshuri.",
    "homeCoursesDesc": "Iga ubumenyi bushya, reba impamyabumenyi kandi uteze imbere umwuga wawe.",
    "homeVideoDesc": "Reba amashusho y’ubuyobozi ku kazi, buruse no kwiga."
  },
  "so": {
    "homeJobsDesc": "Shaqooyin xirfadeed, heer-bilow ah, dowladeed iyo shirkado gaar loo leeyahay.",
    "homeCasualDesc": "Shaqo maalinle ah, waqti-dhiman, ku meel gaar ah, beeraha, duka iyo xilliyeed.",
    "homeOnlineDesc": "Shaqo fog iyo online ah oo u furan dalalka u qalma.",
    "homeLocalDesc": "Nadaafad, beer-fal, caawinta guriga, kaaliyeyaasha kombiyuutarka iyo shaqooyinka xaafadda.",
    "homeAbroadDesc": "Shaqaaleysiin caalami ah iyo waddooyin shaqo oo dibadda ah. Hubi shuruudaha fiisaha.",
    "homeScholarshipsDesc": "Maalgelinta waxbarashada, deeqaha cilmi-baarista iyo barnaamijyada is-weydaarsiga.",
    "homeCoursesDesc": "Baro xirfado cusub, sahami shahaadooyin oo horumari xirfaddaada.",
    "homeVideoDesc": "Daawo muuqaallo hagitaan ah oo ku saabsan shaqo, deeqo iyo waxbarasho."
  }
};
for(const [code,words] of Object.entries(NH_HOME_CATEGORY_DESC_WORDS))Object.assign(NH_UI[code],words);

const NH_EMPLOYER_UI_WORDS={
  "en": {
    "employerCountLabel": "employer and sector contacts",
    "industryGroupsLabel": "industry groups",
    "globalCountrySearchLabel": "global and country search",
    "chooseWhereToWork": "Choose where you want to work",
    "marketIntro": "Explore employers and career destinations in one country, or browse global opportunities.",
    "internationalEmployerDesc": "International employers, worldwide and remote opportunities.",
    "countryFocusDesc": "Select a country to focus your search.",
    "exploreCountry": "Explore this country",
    "changeMarket": "Change country / global",
    "moreEmployersKicker": "More employers and sector gateways · official registers",
    "widerDirectoriesTitle": "Explore wider employer directories",
    "smallerProviders": "Discover smaller firms and regulated providers",
    "liveFeedsKicker": "Live employer feeds",
    "employerLabel": "Employer",
    "employerSearchPlaceholder": "Company, skill or industry…",
    "vacancySearchPlaceholder": "Job title, employer or location"
  },
  "sw": {
    "employerCountLabel": "waajiri wanaoelekezwa",
    "industryGroupsLabel": "makundi ya sekta",
    "globalCountrySearchLabel": "utafutaji wa kimataifa na wa nchi",
    "chooseWhereToWork": "Chagua unapotaka kufanya kazi",
    "marketIntro": "Chunguza waajiri na tovuti za ajira katika nchi moja au fursa za kimataifa.",
    "internationalEmployerDesc": "Waajiri wa kimataifa, fursa za dunia nzima na kazi za mbali.",
    "countryFocusDesc": "Chagua nchi ili kulenga utafutaji wako.",
    "exploreCountry": "Chunguza nchi hii",
    "changeMarket": "Badilisha nchi / kimataifa",
    "moreEmployersKicker": "Waajiri zaidi · sajili rasmi",
    "widerDirectoriesTitle": "Chunguza saraka nyingine za waajiri",
    "smallerProviders": "Gundua kampuni ndogo na watoa huduma wanaodhibitiwa",
    "liveFeedsKicker": "Mitiririko ya nafasi za waajiri",
    "employerLabel": "Mwajiri",
    "employerSearchPlaceholder": "Kampuni, ujuzi au sekta…",
    "vacancySearchPlaceholder": "Jina la kazi, mwajiri au eneo"
  },
  "fr": {
    "employerCountLabel": "destinations employeurs",
    "industryGroupsLabel": "groupes sectoriels",
    "globalCountrySearchLabel": "recherche mondiale et par pays",
    "chooseWhereToWork": "Choisissez où travailler",
    "marketIntro": "Découvrez les employeurs et les sites carrière d’un pays ou explorez les possibilités mondiales.",
    "internationalEmployerDesc": "Employeurs internationaux, opportunités mondiales et postes à distance.",
    "countryFocusDesc": "Choisissez un pays pour préciser votre recherche.",
    "exploreCountry": "Explorer ce pays",
    "changeMarket": "Changer de pays / monde",
    "moreEmployersKicker": "Autres employeurs · registres officiels",
    "widerDirectoriesTitle": "Explorer d’autres annuaires d’employeurs",
    "smallerProviders": "Découvrir les petites entreprises et organismes réglementés",
    "liveFeedsKicker": "Flux des employeurs",
    "employerLabel": "Employeur",
    "employerSearchPlaceholder": "Entreprise, compétence ou secteur…",
    "vacancySearchPlaceholder": "Intitulé, employeur ou lieu"
  },
  "de": {
    "employerCountLabel": "Arbeitgeberziele",
    "industryGroupsLabel": "Branchengruppen",
    "globalCountrySearchLabel": "globale Suche und Ländersuche",
    "chooseWhereToWork": "Wählen Sie Ihren Arbeitsort",
    "marketIntro": "Entdecken Sie Arbeitgeber und Karriereseiten in einem Land oder weltweit.",
    "internationalEmployerDesc": "Internationale Arbeitgeber, weltweite und ortsunabhängige Möglichkeiten.",
    "countryFocusDesc": "Wählen Sie ein Land, um die Suche einzugrenzen.",
    "exploreCountry": "Dieses Land erkunden",
    "changeMarket": "Land / global ändern",
    "moreEmployersKicker": "Weitere Arbeitgeber · offizielle Register",
    "widerDirectoriesTitle": "Weitere Arbeitgeberverzeichnisse entdecken",
    "smallerProviders": "Kleinere Unternehmen und regulierte Anbieter entdecken",
    "liveFeedsKicker": "Arbeitgeber-Feeds",
    "employerLabel": "Arbeitgeber",
    "employerSearchPlaceholder": "Unternehmen, Fähigkeit oder Branche…",
    "vacancySearchPlaceholder": "Stellentitel, Arbeitgeber oder Ort"
  },
  "es": {
    "employerCountLabel": "destinos de empleadores",
    "industryGroupsLabel": "grupos sectoriales",
    "globalCountrySearchLabel": "búsqueda global y por país",
    "chooseWhereToWork": "Elige dónde quieres trabajar",
    "marketIntro": "Explora empleadores y portales de empleo de un país o consulta oportunidades globales.",
    "internationalEmployerDesc": "Empleadores internacionales, oportunidades mundiales y puestos remotos.",
    "countryFocusDesc": "Elige un país para concretar la búsqueda.",
    "exploreCountry": "Explorar este país",
    "changeMarket": "Cambiar país / global",
    "moreEmployersKicker": "Más empleadores · registros oficiales",
    "widerDirectoriesTitle": "Explorar otros directorios de empleadores",
    "smallerProviders": "Descubre pequeñas empresas y entidades reguladas",
    "liveFeedsKicker": "Fuentes de empleo de empleadores",
    "employerLabel": "Empleador",
    "employerSearchPlaceholder": "Empresa, habilidad o sector…",
    "vacancySearchPlaceholder": "Puesto, empleador o ubicación"
  },
  "pt": {
    "employerCountLabel": "destinos de empregadores",
    "industryGroupsLabel": "grupos setoriais",
    "globalCountrySearchLabel": "pesquisa global e por país",
    "chooseWhereToWork": "Escolha onde pretende trabalhar",
    "marketIntro": "Explore empregadores e páginas de carreira num país ou consulte oportunidades globais.",
    "internationalEmployerDesc": "Empregadores internacionais, oportunidades globais e vagas remotas.",
    "countryFocusDesc": "Escolha um país para orientar a pesquisa.",
    "exploreCountry": "Explorar este país",
    "changeMarket": "Alterar país / global",
    "moreEmployersKicker": "Mais empregadores · registos oficiais",
    "widerDirectoriesTitle": "Explorar outros diretórios de empregadores",
    "smallerProviders": "Descubra pequenas empresas e entidades reguladas",
    "liveFeedsKicker": "Feeds de empregadores",
    "employerLabel": "Empregador",
    "employerSearchPlaceholder": "Empresa, competência ou setor…",
    "vacancySearchPlaceholder": "Cargo, empregador ou localização"
  },
  "ar": {
    "employerCountLabel": "وجهات أصحاب العمل",
    "industryGroupsLabel": "مجموعات القطاعات",
    "globalCountrySearchLabel": "بحث عالمي وبحسب البلد",
    "chooseWhereToWork": "اختر مكان العمل الذي تريده",
    "marketIntro": "استكشف أصحاب العمل وصفحات التوظيف في بلد واحد أو تصفح الفرص العالمية.",
    "internationalEmployerDesc": "أصحاب عمل دوليون وفرص حول العالم ووظائف عن بُعد.",
    "countryFocusDesc": "اختر بلدًا لتحديد نطاق البحث.",
    "exploreCountry": "استكشف هذا البلد",
    "changeMarket": "تغيير البلد / عالمي",
    "moreEmployersKicker": "أصحاب عمل إضافيون · سجلات رسمية",
    "widerDirectoriesTitle": "استكشف أدلة إضافية لأصحاب العمل",
    "smallerProviders": "اكتشف الشركات الصغيرة والجهات الخاضعة للتنظيم",
    "liveFeedsKicker": "مصادر الوظائف لدى أصحاب العمل",
    "employerLabel": "صاحب العمل",
    "employerSearchPlaceholder": "شركة أو مهارة أو قطاع…",
    "vacancySearchPlaceholder": "المسمى الوظيفي أو صاحب العمل أو الموقع"
  },
  "hi": {
    "employerCountLabel": "नियोक्ता गंतव्य",
    "industryGroupsLabel": "उद्योग समूह",
    "globalCountrySearchLabel": "वैश्विक और देश-आधारित खोज",
    "chooseWhereToWork": "चुनें कि आप कहाँ काम करना चाहते हैं",
    "marketIntro": "किसी देश के नियोक्ताओं और करियर पेज देखें या वैश्विक अवसर खोजें।",
    "internationalEmployerDesc": "अंतरराष्ट्रीय नियोक्ता, दुनिया भर के और दूरस्थ अवसर।",
    "countryFocusDesc": "अपनी खोज सीमित करने के लिए देश चुनें।",
    "exploreCountry": "इस देश के अवसर देखें",
    "changeMarket": "देश / वैश्विक विकल्प बदलें",
    "moreEmployersKicker": "अधिक नियोक्ता · आधिकारिक रजिस्टर",
    "widerDirectoriesTitle": "अन्य नियोक्ता निर्देशिकाएँ देखें",
    "smallerProviders": "छोटी कंपनियों और विनियमित संस्थाओं को खोजें",
    "liveFeedsKicker": "नियोक्ता जॉब फ़ीड",
    "employerLabel": "नियोक्ता",
    "employerSearchPlaceholder": "कंपनी, कौशल या उद्योग…",
    "vacancySearchPlaceholder": "पद, नियोक्ता या स्थान"
  },
  "zh": {
    "employerCountLabel": "雇主招聘入口",
    "industryGroupsLabel": "行业类别",
    "globalCountrySearchLabel": "全球及按国家搜索",
    "chooseWhereToWork": "选择您希望工作的地点",
    "marketIntro": "查找某个国家的雇主和招聘页面，或浏览全球机会。",
    "internationalEmployerDesc": "国际雇主、全球机会和远程岗位。",
    "countryFocusDesc": "选择国家以缩小搜索范围。",
    "exploreCountry": "探索该国家",
    "changeMarket": "更改国家 / 全球范围",
    "moreEmployersKicker": "更多雇主 · 官方登记信息",
    "widerDirectoriesTitle": "浏览更多雇主目录",
    "smallerProviders": "发现小型企业和受监管机构",
    "liveFeedsKicker": "雇主职位信息源",
    "employerLabel": "雇主",
    "employerSearchPlaceholder": "公司、技能或行业…",
    "vacancySearchPlaceholder": "职位名称、雇主或地点"
  },
  "bn": {
    "employerCountLabel": "নিয়োগকর্তার গন্তব্য",
    "industryGroupsLabel": "খাতের গোষ্ঠী",
    "globalCountrySearchLabel": "বৈশ্বিক ও দেশভিত্তিক অনুসন্ধান",
    "chooseWhereToWork": "আপনি কোথায় কাজ করতে চান বেছে নিন",
    "marketIntro": "একটি দেশের নিয়োগকর্তা ও ক্যারিয়ার পেজ দেখুন অথবা বৈশ্বিক সুযোগ খুঁজুন।",
    "internationalEmployerDesc": "আন্তর্জাতিক নিয়োগকর্তা, বিশ্বব্যাপী ও দূরবর্তী সুযোগ।",
    "countryFocusDesc": "অনুসন্ধান নির্দিষ্ট করতে দেশ বেছে নিন।",
    "exploreCountry": "এই দেশ দেখুন",
    "changeMarket": "দেশ / বৈশ্বিক বিকল্প বদলান",
    "moreEmployersKicker": "আরও নিয়োগকর্তা · সরকারি নিবন্ধন",
    "widerDirectoriesTitle": "আরও নিয়োগকর্তার ডিরেক্টরি দেখুন",
    "smallerProviders": "ছোট প্রতিষ্ঠান ও নিয়ন্ত্রিত সংস্থা খুঁজুন",
    "liveFeedsKicker": "নিয়োগকর্তার চাকরির ফিড",
    "employerLabel": "নিয়োগকর্তা",
    "employerSearchPlaceholder": "কোম্পানি, দক্ষতা বা খাত…",
    "vacancySearchPlaceholder": "পদের নাম, নিয়োগকর্তা বা অবস্থান"
  },
  "ur": {
    "employerCountLabel": "آجر کے مقامات",
    "industryGroupsLabel": "شعبہ جاتی گروہ",
    "globalCountrySearchLabel": "عالمی اور ملک کے لحاظ سے تلاش",
    "chooseWhereToWork": "منتخب کریں کہ آپ کہاں کام کرنا چاہتے ہیں",
    "marketIntro": "کسی ملک کے آجروں اور کیریئر صفحات کو دیکھیں یا عالمی مواقع تلاش کریں۔",
    "internationalEmployerDesc": "بین الاقوامی آجر، دنیا بھر اور دور دراز کے مواقع۔",
    "countryFocusDesc": "تلاش محدود کرنے کے لیے ملک منتخب کریں۔",
    "exploreCountry": "اس ملک کے مواقع دیکھیں",
    "changeMarket": "ملک / عالمی انتخاب تبدیل کریں",
    "moreEmployersKicker": "مزید آجر · سرکاری رجسٹر",
    "widerDirectoriesTitle": "آجروں کی مزید ڈائریکٹریز دیکھیں",
    "smallerProviders": "چھوٹی کمپنیوں اور ضابطہ شدہ اداروں کو تلاش کریں",
    "liveFeedsKicker": "آجر کی ملازمتوں کی فیڈ",
    "employerLabel": "آجر",
    "employerSearchPlaceholder": "کمپنی، مہارت یا شعبہ…",
    "vacancySearchPlaceholder": "عہدہ، آجر یا مقام"
  },
  "am": {
    "employerCountLabel": "የአሰሪ መዳረሻዎች",
    "industryGroupsLabel": "የዘርፍ ቡድኖች",
    "globalCountrySearchLabel": "ዓለም አቀፍና በሀገር የሚደረግ ፍለጋ",
    "chooseWhereToWork": "የት መሥራት እንደሚፈልጉ ይምረጡ",
    "marketIntro": "በአንድ ሀገር ያሉ አሰሪዎችንና የሥራ ገጾችን ያስሱ ወይም ዓለም አቀፍ እድሎችን ይመልከቱ።",
    "internationalEmployerDesc": "ዓለም አቀፍ አሰሪዎች፣ የዓለም እድሎችና የርቀት ሥራዎች።",
    "countryFocusDesc": "ፍለጋዎን ለማጥበብ ሀገር ይምረጡ።",
    "exploreCountry": "ይህን ሀገር ያስሱ",
    "changeMarket": "ሀገር / ዓለም አቀፍ ይቀይሩ",
    "moreEmployersKicker": "ተጨማሪ አሰሪዎች · ኦፊሴላዊ መዝገቦች",
    "widerDirectoriesTitle": "ተጨማሪ የአሰሪ ማውጫዎችን ያስሱ",
    "smallerProviders": "አነስተኛ ኩባንያዎችንና ቁጥጥር ያላቸውን ተቋማት ያግኙ",
    "liveFeedsKicker": "የአሰሪ የሥራ ምንጮች",
    "employerLabel": "አሰሪ",
    "employerSearchPlaceholder": "ኩባንያ፣ ክህሎት ወይም ዘርፍ…",
    "vacancySearchPlaceholder": "የሥራ ስም፣ አሰሪ ወይም ቦታ"
  },
  "ha": {
    "employerCountLabel": "wuraren masu ɗaukar aiki",
    "industryGroupsLabel": "rukunin fannoni",
    "globalCountrySearchLabel": "binciken duniya da na ƙasa",
    "chooseWhereToWork": "Zaɓi inda kake son yin aiki",
    "marketIntro": "Bincika masu ɗaukar aiki da shafukan sana’a a ƙasa ɗaya ko duba damarmaki na duniya.",
    "internationalEmployerDesc": "Masu ɗaukar aiki na ƙasashen waje, damarmaki a duniya da ayyukan nesa.",
    "countryFocusDesc": "Zaɓi ƙasa domin takaita bincikenka.",
    "exploreCountry": "Bincika wannan ƙasa",
    "changeMarket": "Canza ƙasa / duniya",
    "moreEmployersKicker": "Ƙarin masu ɗaukar aiki · rajista na hukuma",
    "widerDirectoriesTitle": "Bincika ƙarin jerin masu ɗaukar aiki",
    "smallerProviders": "Gano ƙananan kamfanoni da hukumomin da ake sa ido a kansu",
    "liveFeedsKicker": "Bayanan ayyukan masu ɗaukar aiki",
    "employerLabel": "Mai ɗaukar aiki",
    "employerSearchPlaceholder": "Kamfani, ƙwarewa ko fanni…",
    "vacancySearchPlaceholder": "Sunan aiki, mai ɗaukar aiki ko wuri"
  },
  "yo": {
    "employerCountLabel": "àwọn ibi iṣẹ́ agbanisíṣẹ́",
    "industryGroupsLabel": "àwọn ẹgbẹ́ ẹ̀ka iṣẹ́",
    "globalCountrySearchLabel": "ìwádìí àgbáyé àti ti orílẹ̀-èdè",
    "chooseWhereToWork": "Yan ibi tí o fẹ́ ṣiṣẹ́",
    "marketIntro": "Ṣàwárí àwọn agbanisíṣẹ́ àti ojúlé iṣẹ́ ní orílẹ̀-èdè kan tàbí wo àǹfààní àgbáyé.",
    "internationalEmployerDesc": "Àwọn agbanisíṣẹ́ àgbáyé, àǹfààní káàkiri ayé àti iṣẹ́ láti ọ̀nà jíjìn.",
    "countryFocusDesc": "Yan orílẹ̀-èdè láti dín ìwádìí kù.",
    "exploreCountry": "Ṣàwárí orílẹ̀-èdè yìí",
    "changeMarket": "Yí orílẹ̀-èdè / àgbáyé padà",
    "moreEmployersKicker": "Àwọn agbanisíṣẹ́ míì · àkọsílẹ̀ òfin",
    "widerDirectoriesTitle": "Ṣàwárí àkójọ agbanisíṣẹ́ míì",
    "smallerProviders": "Ṣàwárí àwọn ilé-iṣẹ́ kékeré àti àwọn àjọ tó wà lábẹ́ ìlànà",
    "liveFeedsKicker": "Àwọn orísun iṣẹ́ agbanisíṣẹ́",
    "employerLabel": "Agbanisíṣẹ́",
    "employerSearchPlaceholder": "Ilé-iṣẹ́, ọgbọ́n tàbí ẹ̀ka…",
    "vacancySearchPlaceholder": "Orúkọ iṣẹ́, agbanisíṣẹ́ tàbí ibi"
  },
  "rw": {
    "employerCountLabel": "aho abakoresha bashakirwaho",
    "industryGroupsLabel": "amatsinda y’inzego",
    "globalCountrySearchLabel": "ishakisha mpuzamahanga n’iry’igihugu",
    "chooseWhereToWork": "Hitamo aho ushaka gukorera",
    "marketIntro": "Shakisha abakoresha n’imbuga z’akazi mu gihugu kimwe cyangwa urebe amahirwe ku isi hose.",
    "internationalEmployerDesc": "Abakoresha mpuzamahanga, amahirwe ku isi hose n’akazi ko kure.",
    "countryFocusDesc": "Hitamo igihugu kugira ngo ugabanye ibyo ushakisha.",
    "exploreCountry": "Shakisha iki gihugu",
    "changeMarket": "Hindura igihugu / isi yose",
    "moreEmployersKicker": "Abakoresha benshi · inyandiko zemewe",
    "widerDirectoriesTitle": "Shakisha izindi ntonde z’abakoresha",
    "smallerProviders": "Menya ibigo bito n’ibigo bigengwa n’amategeko",
    "liveFeedsKicker": "Amakuru y’akazi atangwa n’abakoresha",
    "employerLabel": "Umukoresha",
    "employerSearchPlaceholder": "Ikigo, ubumenyi cyangwa urwego…",
    "vacancySearchPlaceholder": "Izina ry’akazi, umukoresha cyangwa aho kari"
  },
  "so": {
    "employerCountLabel": "meelaha loo-shaqeeyayaasha",
    "industryGroupsLabel": "kooxo qayb shaqo",
    "globalCountrySearchLabel": "raadinta caalamiga ah iyo tan dalalka",
    "chooseWhereToWork": "Dooro meesha aad rabto inaad ka shaqeyso",
    "marketIntro": "Sahami loo-shaqeeyayaasha iyo bogagga shaqo ee dal ama eeg fursadaha caalamka.",
    "internationalEmployerDesc": "Loo-shaqeeyayaal caalami ah, fursado adduunka oo dhan iyo shaqo fog.",
    "countryFocusDesc": "Dooro dal si aad u koobto raadintaada.",
    "exploreCountry": "Sahami dalkani",
    "changeMarket": "Beddel dalka / caalamka",
    "moreEmployersKicker": "Loo-shaqeeyayaal dheeraad ah · diiwaanno rasmi ah",
    "widerDirectoriesTitle": "Sahami tusmooyin kale oo loo-shaqeeyayaal ah",
    "smallerProviders": "Hel shirkado yaryar iyo hay’ado la nidaamiyo",
    "liveFeedsKicker": "Xogta shaqooyinka loo-shaqeeyayaasha",
    "employerLabel": "Loo-shaqeeye",
    "employerSearchPlaceholder": "Shirkad, xirfad ama qayb…",
    "vacancySearchPlaceholder": "Magaca shaqada, loo-shaqeeye ama goob"
  }
};
for(const [code,words] of Object.entries(NH_EMPLOYER_UI_WORDS))Object.assign(NH_UI[code],words);

const NH_OPPORTUNITY_UI_WORDS={
  "en": {
    "courseHeroTitle": "Skills open doors. Start learning.",
    "courseProviderNote": "Providers serve learners internationally; availability, language and certificate fees vary.",
    "scholarshipKicker": "Study · funding · research",
    "scholarshipHeroTitle": "Make your next study move possible.",
    "scholarshipProviderNote": "Official-source directory · check each provider’s current deadline and eligibility",
    "worldwideLabel": "Worldwide"
  },
  "sw": {
    "courseHeroTitle": "Ujuzi hufungua milango. Anza kujifunza.",
    "courseProviderNote": "Watoa mafunzo huhudumia wanafunzi kimataifa; upatikanaji, lugha na ada za vyeti hutofautiana.",
    "scholarshipKicker": "Masomo · ufadhili · utafiti",
    "scholarshipHeroTitle": "Fanya hatua yako inayofuata ya masomo iwezekane.",
    "scholarshipProviderNote": "Saraka ya vyanzo rasmi · hakiki tarehe za mwisho na masharti ya sasa ya kila mtoa ufadhili",
    "worldwideLabel": "Dunia nzima"
  },
  "fr": {
    "courseHeroTitle": "Les compétences ouvrent des portes. Commencez à apprendre.",
    "courseProviderNote": "Les organismes accueillent des apprenants à l’international ; disponibilité, langue et frais de certificat varient.",
    "scholarshipKicker": "Études · financement · recherche",
    "scholarshipHeroTitle": "Réalisez votre prochain projet d’études.",
    "scholarshipProviderNote": "Annuaire de sources officielles · vérifiez les délais et critères de chaque organisme",
    "worldwideLabel": "Monde entier"
  },
  "de": {
    "courseHeroTitle": "Fähigkeiten öffnen Türen. Beginnen Sie zu lernen.",
    "courseProviderNote": "Anbieter richten sich an Lernende weltweit; Verfügbarkeit, Sprache und Zertifikatsgebühren variieren.",
    "scholarshipKicker": "Studium · Förderung · Forschung",
    "scholarshipHeroTitle": "Machen Sie Ihren nächsten Studienabschnitt möglich.",
    "scholarshipProviderNote": "Verzeichnis offizieller Quellen · prüfen Sie Fristen und Voraussetzungen der Anbieter",
    "worldwideLabel": "Weltweit"
  },
  "es": {
    "courseHeroTitle": "Las habilidades abren puertas. Empieza a aprender.",
    "courseProviderNote": "Los proveedores atienden a estudiantes de distintos países; la disponibilidad, el idioma y las tasas de certificados varían.",
    "scholarshipKicker": "Estudios · financiación · investigación",
    "scholarshipHeroTitle": "Haz posible tu próximo paso académico.",
    "scholarshipProviderNote": "Directorio de fuentes oficiales · comprueba los plazos y requisitos de cada entidad",
    "worldwideLabel": "En todo el mundo"
  },
  "pt": {
    "courseHeroTitle": "As competências abrem portas. Comece a aprender.",
    "courseProviderNote": "Os fornecedores recebem alunos de vários países; a disponibilidade, o idioma e as taxas de certificados variam.",
    "scholarshipKicker": "Estudos · financiamento · investigação",
    "scholarshipHeroTitle": "Torne possível o seu próximo passo nos estudos.",
    "scholarshipProviderNote": "Diretório de fontes oficiais · confirme os prazos e requisitos de cada entidade",
    "worldwideLabel": "Todo o mundo"
  },
  "ar": {
    "courseHeroTitle": "المهارات تفتح الأبواب. ابدأ التعلم.",
    "courseProviderNote": "يخدم مقدمو الدورات متعلمين دوليًا؛ ويختلف التوفر واللغة ورسوم الشهادات.",
    "scholarshipKicker": "الدراسة · التمويل · البحث",
    "scholarshipHeroTitle": "اجعل خطوتك الدراسية التالية ممكنة.",
    "scholarshipProviderNote": "دليل للمصادر الرسمية · تحقق من المواعيد النهائية وشروط كل جهة",
    "worldwideLabel": "جميع أنحاء العالم"
  },
  "hi": {
    "courseHeroTitle": "कौशल नए रास्ते खोलते हैं। सीखना शुरू करें।",
    "courseProviderNote": "प्रदाता अंतरराष्ट्रीय शिक्षार्थियों को सेवाएँ देते हैं; उपलब्धता, भाषा और प्रमाणपत्र शुल्क अलग-अलग होते हैं।",
    "scholarshipKicker": "पढ़ाई · वित्तपोषण · शोध",
    "scholarshipHeroTitle": "अपना अगला शैक्षणिक कदम संभव बनाएँ।",
    "scholarshipProviderNote": "आधिकारिक स्रोतों की निर्देशिका · हर संस्था की समय-सीमा और पात्रता जाँचें",
    "worldwideLabel": "दुनिया भर में"
  },
  "zh": {
    "courseHeroTitle": "技能开启机会。现在开始学习。",
    "courseProviderNote": "课程面向国际学习者；课程可用性、语言和证书费用各不相同。",
    "scholarshipKicker": "学习 · 资助 · 研究",
    "scholarshipHeroTitle": "让下一阶段的学习成为可能。",
    "scholarshipProviderNote": "官方来源目录 · 请核实各机构的最新截止日期和资格条件",
    "worldwideLabel": "全球"
  },
  "bn": {
    "courseHeroTitle": "দক্ষতা নতুন দরজা খুলে দেয়। শেখা শুরু করুন।",
    "courseProviderNote": "প্রশিক্ষণদাতারা আন্তর্জাতিক শিক্ষার্থীদের সেবা দেন; প্রাপ্যতা, ভাষা ও সনদের খরচ ভিন্ন হতে পারে।",
    "scholarshipKicker": "পড়াশোনা · অর্থায়ন · গবেষণা",
    "scholarshipHeroTitle": "আপনার পরবর্তী শিক্ষার পদক্ষেপ সম্ভব করুন।",
    "scholarshipProviderNote": "সরকারি উৎসের ডিরেক্টরি · প্রতিটি প্রতিষ্ঠানের সময়সীমা ও যোগ্যতা যাচাই করুন",
    "worldwideLabel": "বিশ্বব্যাপী"
  },
  "ur": {
    "courseHeroTitle": "مہارتیں نئے راستے کھولتی ہیں۔ سیکھنا شروع کریں۔",
    "courseProviderNote": "فراہم کنندگان بین الاقوامی سیکھنے والوں کو خدمات دیتے ہیں؛ دستیابی، زبان اور سرٹیفکیٹ کی فیس مختلف ہو سکتی ہے۔",
    "scholarshipKicker": "تعلیم · مالی معاونت · تحقیق",
    "scholarshipHeroTitle": "اپنا اگلا تعلیمی قدم ممکن بنائیں۔",
    "scholarshipProviderNote": "سرکاری ذرائع کی ڈائریکٹری · ہر ادارے کی آخری تاریخ اور اہلیت کی تصدیق کریں",
    "worldwideLabel": "دنیا بھر میں"
  },
  "am": {
    "courseHeroTitle": "ክህሎቶች በሮችን ይከፍታሉ። መማር ይጀምሩ።",
    "courseProviderNote": "አቅራቢዎች በዓለም ዙሪያ ላሉ ተማሪዎች ያገለግላሉ፤ መገኘት፣ ቋንቋና የሰርቲፊኬት ክፍያ ይለያያሉ።",
    "scholarshipKicker": "ትምህርት · ድጋፍ · ምርምር",
    "scholarshipHeroTitle": "ቀጣዩን የትምህርት እርምጃዎን ያሳኩ።",
    "scholarshipProviderNote": "የኦፊሴላዊ ምንጮች ማውጫ · የእያንዳንዱን አቅራቢ ቀንና መስፈርት ያረጋግጡ",
    "worldwideLabel": "በዓለም ዙሪያ"
  },
  "ha": {
    "courseHeroTitle": "Ƙwarewa tana buɗe ƙofofi. Fara koyo.",
    "courseProviderNote": "Masu bayarwa suna koyar da ɗalibai a ƙasashe daban-daban; samuwa, harshe da kuɗin takardar shaida suna bambanta.",
    "scholarshipKicker": "Karatu · tallafi · bincike",
    "scholarshipHeroTitle": "Ka sa matakin karatunka na gaba ya yiwu.",
    "scholarshipProviderNote": "Jerin tushen hukuma · tabbatar da ranar ƙarshe da cancanta ga kowane mai bayarwa",
    "worldwideLabel": "A duk duniya"
  },
  "yo": {
    "courseHeroTitle": "Ọgbọ́n ń ṣí ilẹ̀kùn. Bẹ̀rẹ̀ sí kọ́ ẹ̀kọ́.",
    "courseProviderNote": "Àwọn olùpèsè ń ṣiṣẹ́ fún akẹ́kọ̀ọ́ káàkiri ayé; wíwà, èdè àti owó ìwé-ẹ̀rí yàtọ̀.",
    "scholarshipKicker": "Ẹ̀kọ́ · ìrànlọ́wọ́ owó · ìwádìí",
    "scholarshipHeroTitle": "Jẹ́ kí ìgbésẹ̀ ẹ̀kọ́ rẹ tó kàn ṣeé ṣe.",
    "scholarshipProviderNote": "Àkójọ orísun òfin · jẹ́rìí ọjọ́ ìparí àti àdéhùn olùpèsè kọ̀ọ̀kan",
    "worldwideLabel": "Káàkiri ayé"
  },
  "rw": {
    "courseHeroTitle": "Ubumenyi bufungura imiryango. Tangira kwiga.",
    "courseProviderNote": "Abatanga amasomo bakorera abanyeshuri bo ku isi hose; kuboneka, ururimi n’amafaranga y’impamyabumenyi biratandukanye.",
    "scholarshipKicker": "Kwiga · inkunga · ubushakashatsi",
    "scholarshipHeroTitle": "Gira intambwe yawe ikurikira mu masomo ishoboke.",
    "scholarshipProviderNote": "Urutonde rw’amasoko yemewe · genzura igihe ntarengwa n’ibisabwa kuri buri mutanga",
    "worldwideLabel": "Ku isi hose"
  },
  "so": {
    "courseHeroTitle": "Xirfaduhu waxay furaan albaabbo. Bilow waxbarashada.",
    "courseProviderNote": "Bixiyeyaashu waxay adeegaan arday caalami ah; helitaanka, luqadda iyo kharashka shahaadadu way kala duwan yihiin.",
    "scholarshipKicker": "Waxbarasho · maalgelin · cilmi-baaris",
    "scholarshipHeroTitle": "Suurtageli tallaabadaada waxbarasho ee xigta.",
    "scholarshipProviderNote": "Tusmo ilo rasmi ah · hubi waqtiga kama dambaysta ah iyo shuruudaha bixiye kasta",
    "worldwideLabel": "Adduunka oo dhan"
  }
};
for(const [code,words] of Object.entries(NH_OPPORTUNITY_UI_WORDS))Object.assign(NH_UI[code],words);

const NH_GLOBAL_SECTIONS_WORDS={
  "en": {
    "globalFindJobsDesc": "Search vacancies by country, industry and work type.",
    "globalOnlineDesc": "Remote roles, freelance work, AI tasks and online earning platforms.",
    "globalCasualDesc": "Find local, seasonal, part-time and practical work.",
    "globalStudyDesc": "Discover study funding and international programmes.",
    "globalLearnDesc": "Learn online with global universities and training providers.",
    "globalWorkStagesTitle": "Work opportunities for every stage",
    "globalInternationalTitle": "International work & relocation",
    "globalOnlineTitle": "Online jobs & earning platforms",
    "globalSurveysTitle": "Paid surveys & research panels",
    "globalSuggestTitle": "Suggest an opportunity platform",
    "globalVideosTitle": "Video discovery on YouTube",
    "globalLearningTitle": "Keep learning, wherever you are."
  },
  "sw": {
    "globalFindJobsDesc": "Tafuta nafasi kwa nchi, sekta na aina ya kazi.",
    "globalOnlineDesc": "Kazi za mbali, kujitegemea, kazi za AI na majukwaa ya mapato mtandaoni.",
    "globalCasualDesc": "Pata kazi za karibu, za msimu, za muda na za vitendo.",
    "globalStudyDesc": "Chunguza ufadhili wa masomo na programu za kimataifa.",
    "globalLearnDesc": "Jifunze mtandaoni kupitia vyuo vikuu na watoa mafunzo duniani.",
    "globalWorkStagesTitle": "Fursa za kazi kwa kila hatua",
    "globalInternationalTitle": "Kazi za kimataifa na kuhamia nchi nyingine",
    "globalOnlineTitle": "Kazi za mtandaoni na majukwaa ya mapato",
    "globalSurveysTitle": "Tafiti zinazolipwa na paneli za utafiti",
    "globalSuggestTitle": "Pendekeza jukwaa la fursa",
    "globalVideosTitle": "Video za kujifunza kwenye YouTube",
    "globalLearningTitle": "Endelea kujifunza popote ulipo."
  },
  "fr": {
    "globalFindJobsDesc": "Recherchez des offres par pays, secteur et type de travail.",
    "globalOnlineDesc": "Postes à distance, travail indépendant, tâches liées à l’IA et plateformes de revenus en ligne.",
    "globalCasualDesc": "Trouvez des emplois locaux, saisonniers, à temps partiel et pratiques.",
    "globalStudyDesc": "Découvrez les financements d’études et les programmes internationaux.",
    "globalLearnDesc": "Apprenez en ligne avec des universités et organismes du monde entier.",
    "globalWorkStagesTitle": "Des possibilités de travail à chaque étape",
    "globalInternationalTitle": "Travail international et mobilité",
    "globalOnlineTitle": "Emplois en ligne et plateformes de revenus",
    "globalSurveysTitle": "Enquêtes rémunérées et panels de recherche",
    "globalSuggestTitle": "Proposer une plateforme d’opportunités",
    "globalVideosTitle": "Vidéos et découvertes sur YouTube",
    "globalLearningTitle": "Continuez à apprendre, où que vous soyez."
  },
  "de": {
    "globalFindJobsDesc": "Suchen Sie Stellen nach Land, Branche und Arbeitsart.",
    "globalOnlineDesc": "Remote-Stellen, Freelance-Arbeit, KI-Aufgaben und Online-Verdienstplattformen.",
    "globalCasualDesc": "Finden Sie lokale, saisonale, Teilzeit- und praktische Arbeit.",
    "globalStudyDesc": "Entdecken Sie Studienförderung und internationale Programme.",
    "globalLearnDesc": "Lernen Sie online mit Universitäten und Bildungsanbietern weltweit.",
    "globalWorkStagesTitle": "Arbeitsmöglichkeiten für jede Lebensphase",
    "globalInternationalTitle": "Internationale Arbeit und Umzug",
    "globalOnlineTitle": "Online-Jobs und Verdienstplattformen",
    "globalSurveysTitle": "Bezahlte Umfragen und Forschungspanels",
    "globalSuggestTitle": "Eine Opportunity-Plattform vorschlagen",
    "globalVideosTitle": "Videos auf YouTube entdecken",
    "globalLearningTitle": "Lernen Sie weiter, wo immer Sie sind."
  },
  "es": {
    "globalFindJobsDesc": "Busca vacantes por país, sector y modalidad de trabajo.",
    "globalOnlineDesc": "Puestos remotos, trabajo independiente, tareas de IA y plataformas de ingresos en línea.",
    "globalCasualDesc": "Encuentra trabajo local, temporal, a tiempo parcial y práctico.",
    "globalStudyDesc": "Descubre financiación de estudios y programas internacionales.",
    "globalLearnDesc": "Aprende en línea con universidades y centros de formación de todo el mundo.",
    "globalWorkStagesTitle": "Oportunidades laborales para cada etapa",
    "globalInternationalTitle": "Trabajo internacional y traslado",
    "globalOnlineTitle": "Empleos en línea y plataformas de ingresos",
    "globalSurveysTitle": "Encuestas remuneradas y paneles de investigación",
    "globalSuggestTitle": "Sugiere una plataforma de oportunidades",
    "globalVideosTitle": "Descubre vídeos en YouTube",
    "globalLearningTitle": "Sigue aprendiendo, estés donde estés."
  },
  "pt": {
    "globalFindJobsDesc": "Pesquise vagas por país, setor e tipo de trabalho.",
    "globalOnlineDesc": "Vagas remotas, trabalho independente, tarefas de IA e plataformas de rendimento online.",
    "globalCasualDesc": "Encontre trabalho local, sazonal, a tempo parcial e prático.",
    "globalStudyDesc": "Descubra financiamento de estudos e programas internacionais.",
    "globalLearnDesc": "Aprenda online com universidades e entidades de formação de todo o mundo.",
    "globalWorkStagesTitle": "Oportunidades de trabalho em todas as fases",
    "globalInternationalTitle": "Trabalho internacional e mudança de país",
    "globalOnlineTitle": "Empregos online e plataformas de rendimento",
    "globalSurveysTitle": "Inquéritos pagos e painéis de investigação",
    "globalSuggestTitle": "Sugira uma plataforma de oportunidades",
    "globalVideosTitle": "Descubra vídeos no YouTube",
    "globalLearningTitle": "Continue a aprender, onde quer que esteja."
  },
  "ar": {
    "globalFindJobsDesc": "ابحث عن الوظائف حسب البلد والقطاع ونوع العمل.",
    "globalOnlineDesc": "وظائف عن بُعد وعمل حر ومهام الذكاء الاصطناعي ومنصات الدخل عبر الإنترنت.",
    "globalCasualDesc": "اعثر على أعمال محلية وموسمية وجزئية وعملية.",
    "globalStudyDesc": "اكتشف تمويل الدراسة والبرامج الدولية.",
    "globalLearnDesc": "تعلم عبر الإنترنت مع جامعات ومقدمي تدريب حول العالم.",
    "globalWorkStagesTitle": "فرص عمل في كل مرحلة",
    "globalInternationalTitle": "العمل الدولي والانتقال إلى الخارج",
    "globalOnlineTitle": "وظائف الإنترنت ومنصات الدخل",
    "globalSurveysTitle": "استطلاعات مدفوعة ولوحات بحثية",
    "globalSuggestTitle": "اقترح منصة للفرص",
    "globalVideosTitle": "اكتشف مقاطع الفيديو على YouTube",
    "globalLearningTitle": "واصل التعلم أينما كنت."
  },
  "hi": {
    "globalFindJobsDesc": "देश, उद्योग और काम के प्रकार के अनुसार रिक्तियाँ खोजें।",
    "globalOnlineDesc": "दूरस्थ भूमिकाएँ, फ्रीलांस काम, AI कार्य और ऑनलाइन कमाई के मंच।",
    "globalCasualDesc": "स्थानीय, मौसमी, अंशकालिक और व्यावहारिक काम खोजें।",
    "globalStudyDesc": "अध्ययन सहायता और अंतरराष्ट्रीय कार्यक्रम खोजें।",
    "globalLearnDesc": "दुनिया भर के विश्वविद्यालयों और प्रशिक्षण संस्थानों के साथ ऑनलाइन सीखें।",
    "globalWorkStagesTitle": "हर चरण के लिए काम के अवसर",
    "globalInternationalTitle": "अंतरराष्ट्रीय काम और स्थानांतरण",
    "globalOnlineTitle": "ऑनलाइन नौकरियाँ और कमाई के मंच",
    "globalSurveysTitle": "भुगतान वाले सर्वेक्षण और शोध पैनल",
    "globalSuggestTitle": "अवसर मंच सुझाएँ",
    "globalVideosTitle": "YouTube पर वीडियो खोजें",
    "globalLearningTitle": "आप जहाँ भी हों, सीखते रहें।"
  },
  "zh": {
    "globalFindJobsDesc": "按国家、行业和工作类型搜索职位。",
    "globalOnlineDesc": "远程岗位、自由职业、AI任务和在线收入平台。",
    "globalCasualDesc": "查找本地、季节性、兼职和实用工作。",
    "globalStudyDesc": "查找学习资助和国际项目。",
    "globalLearnDesc": "通过世界各地的大学和培训机构在线学习。",
    "globalWorkStagesTitle": "适合不同阶段的工作机会",
    "globalInternationalTitle": "国际工作与海外迁居",
    "globalOnlineTitle": "在线工作与收入平台",
    "globalSurveysTitle": "付费调查与研究小组",
    "globalSuggestTitle": "推荐一个机会平台",
    "globalVideosTitle": "在 YouTube 上发现视频",
    "globalLearningTitle": "无论身在何处，都继续学习。"
  },
  "bn": {
    "globalFindJobsDesc": "দেশ, খাত ও কাজের ধরন অনুযায়ী চাকরি খুঁজুন।",
    "globalOnlineDesc": "দূরবর্তী কাজ, ফ্রিল্যান্স কাজ, AI কাজ ও অনলাইন আয়ের প্ল্যাটফর্ম।",
    "globalCasualDesc": "স্থানীয়, মৌসুমি, খণ্ডকালীন ও ব্যবহারিক কাজ খুঁজুন।",
    "globalStudyDesc": "শিক্ষার অর্থায়ন ও আন্তর্জাতিক কর্মসূচি খুঁজুন।",
    "globalLearnDesc": "বিশ্বজুড়ে বিশ্ববিদ্যালয় ও প্রশিক্ষণ প্রতিষ্ঠানের সঙ্গে অনলাইনে শিখুন।",
    "globalWorkStagesTitle": "প্রতিটি পর্যায়ের জন্য কাজের সুযোগ",
    "globalInternationalTitle": "আন্তর্জাতিক কাজ ও স্থানান্তর",
    "globalOnlineTitle": "অনলাইন চাকরি ও আয়ের প্ল্যাটফর্ম",
    "globalSurveysTitle": "অর্থপ্রদত্ত জরিপ ও গবেষণা প্যানেল",
    "globalSuggestTitle": "একটি সুযোগের প্ল্যাটফর্ম প্রস্তাব করুন",
    "globalVideosTitle": "YouTube-এ ভিডিও খুঁজুন",
    "globalLearningTitle": "যেখানেই থাকুন, শেখা চালিয়ে যান।"
  },
  "ur": {
    "globalFindJobsDesc": "ملک، شعبے اور کام کی نوعیت کے لحاظ سے آسامیاں تلاش کریں۔",
    "globalOnlineDesc": "دور دراز ملازمتیں، فری لانس کام، AI ٹاسکس اور آن لائن آمدنی کے پلیٹ فارم۔",
    "globalCasualDesc": "مقامی، موسمی، جزوقتی اور عملی کام تلاش کریں۔",
    "globalStudyDesc": "تعلیمی مالی معاونت اور بین الاقوامی پروگرام دریافت کریں۔",
    "globalLearnDesc": "دنیا بھر کی جامعات اور تربیتی اداروں کے ساتھ آن لائن سیکھیں۔",
    "globalWorkStagesTitle": "ہر مرحلے کے لیے کام کے مواقع",
    "globalInternationalTitle": "بین الاقوامی کام اور بیرونِ ملک منتقلی",
    "globalOnlineTitle": "آن لائن ملازمتیں اور آمدنی کے پلیٹ فارم",
    "globalSurveysTitle": "معاوضے والے سروے اور تحقیقی پینل",
    "globalSuggestTitle": "مواقع کا پلیٹ فارم تجویز کریں",
    "globalVideosTitle": "YouTube پر ویڈیوز دریافت کریں",
    "globalLearningTitle": "آپ جہاں بھی ہوں، سیکھتے رہیں۔"
  },
  "am": {
    "globalFindJobsDesc": "خالی ሥራዎችን በሀገር፣ በዘርፍና በሥራ አይነት ይፈልጉ።",
    "globalOnlineDesc": "የርቀት ሥራዎች፣ የፍሪላንስ ሥራ፣ የAI ተግባራትና የመስመር ላይ ገቢ መድረኮች።",
    "globalCasualDesc": "የአካባቢ፣ ወቅታዊ፣ የትርፍ ጊዜና ተግባራዊ ሥራዎችን ያግኙ።",
    "globalStudyDesc": "የትምህርት ድጋፍና ዓለም አቀፍ ፕሮግራሞችን ያግኙ።",
    "globalLearnDesc": "በዓለም ዙሪያ ካሉ ዩኒቨርሲቲዎችና የስልጠና ተቋማት ጋር በመስመር ላይ ይማሩ።",
    "globalWorkStagesTitle": "ለእያንዳንዱ የሕይወት ደረጃ የሥራ እድሎች",
    "globalInternationalTitle": "ዓለም አቀፍ ሥራና ወደ ውጭ መሄድ",
    "globalOnlineTitle": "የመስመር ላይ ሥራዎችና የገቢ መድረኮች",
    "globalSurveysTitle": "የሚከፈልባቸው ዳሰሳዎችና የምርምር ቡድኖች",
    "globalSuggestTitle": "የእድል መድረክ ይጠቁሙ",
    "globalVideosTitle": "በYouTube ላይ ቪዲዮዎችን ያግኙ",
    "globalLearningTitle": "የትም ቢሆኑ መማርዎን ይቀጥሉ።"
  },
  "ha": {
    "globalFindJobsDesc": "Nemo guraben aiki ta ƙasa, fanni da nau’in aiki.",
    "globalOnlineDesc": "Ayyukan nesa, aikin kai, ayyukan AI da dandamalin samun kuɗi ta intanet.",
    "globalCasualDesc": "Nemo aikin yankin, na kaka, rabin lokaci da na hannu.",
    "globalStudyDesc": "Nemo tallafin karatu da shirye-shiryen ƙasashen waje.",
    "globalLearnDesc": "Koyi ta intanet tare da jami’o’i da masu horarwa a duniya.",
    "globalWorkStagesTitle": "Damarmakin aiki ga kowane mataki",
    "globalInternationalTitle": "Aikin ƙasashen waje da ƙaura",
    "globalOnlineTitle": "Ayyukan yanar gizo da dandamalin samun kuɗi",
    "globalSurveysTitle": "Binciken ra’ayi mai biyan kuɗi da ƙungiyoyin bincike",
    "globalSuggestTitle": "Ba da shawarar dandamalin dama",
    "globalVideosTitle": "Bincika bidiyo a YouTube",
    "globalLearningTitle": "Ci gaba da koyo duk inda kake."
  },
  "yo": {
    "globalFindJobsDesc": "Wá àwọn iṣẹ́ òfo nípasẹ̀ orílẹ̀-èdè, ẹ̀ka àti irú iṣẹ́.",
    "globalOnlineDesc": "Iṣẹ́ láti ọ̀nà jíjìn, iṣẹ́ aládàáni, iṣẹ́ AI àti àwọn pẹpẹ owó-wíwọlé lórí ayélujára.",
    "globalCasualDesc": "Wá iṣẹ́ agbègbè, ti àsìkò, àkókò díẹ̀ àti iṣẹ́ ọwọ́.",
    "globalStudyDesc": "Wá ìrànlọ́wọ́ owó ẹ̀kọ́ àti àwọn ètò àgbáyé.",
    "globalLearnDesc": "Kọ́ ẹ̀kọ́ lórí ayélujára pẹ̀lú àwọn yunifásítì àti ilé-ẹ̀kọ́ káàkiri ayé.",
    "globalWorkStagesTitle": "Àǹfààní iṣẹ́ fún gbogbo ìpele",
    "globalInternationalTitle": "Iṣẹ́ àgbáyé àti ìṣílọ sí òkèèrè",
    "globalOnlineTitle": "Iṣẹ́ lórí ayélujára àti pẹpẹ owó-wíwọlé",
    "globalSurveysTitle": "Ìwádìí tí a ń sanwó fún àti ẹgbẹ́ ìwádìí",
    "globalSuggestTitle": "Dábàá pẹpẹ àǹfààní kan",
    "globalVideosTitle": "Ṣàwárí fídíò lórí YouTube",
    "globalLearningTitle": "Máa bá a lọ láti kọ́ ẹ̀kọ́, ibikíbi tí o bá wà."
  },
  "rw": {
    "globalFindJobsDesc": "Shakisha imyanya y’akazi ukurikije igihugu, urwego n’ubwoko bw’akazi.",
    "globalOnlineDesc": "Akazi ko kure, akazi wigenga, imirimo ya AI n’imbuga zo kubona amafaranga kuri interineti.",
    "globalCasualDesc": "Shakisha akazi ko hafi, k’ibihe, k’igihe gito n’akazi k’amaboko.",
    "globalStudyDesc": "Shakisha inkunga y’amasomo n’imishinga mpuzamahanga.",
    "globalLearnDesc": "Iga kuri interineti ukoresheje kaminuza n’ibigo by’amahugurwa byo ku isi.",
    "globalWorkStagesTitle": "Amahirwe y’akazi kuri buri cyiciro",
    "globalInternationalTitle": "Akazi mpuzamahanga no kwimukira mu mahanga",
    "globalOnlineTitle": "Akazi ko kuri interineti n’imbuga zo kubona amafaranga",
    "globalSurveysTitle": "Ubushakashatsi bwishyurwa n’amatsinda y’ubushakashatsi",
    "globalSuggestTitle": "Tanga igitekerezo cy’urubuga rw’amahirwe",
    "globalVideosTitle": "Shakisha amashusho kuri YouTube",
    "globalLearningTitle": "Komeza kwiga aho waba uri hose."
  },
  "so": {
    "globalFindJobsDesc": "Raadi shaqooyin bannaan adigoo ku salaynaya dal, qayb iyo nooca shaqada.",
    "globalOnlineDesc": "Shaqo fog, shaqo madax-bannaan, hawlo AI iyo barnaamijyo dakhli online ah.",
    "globalCasualDesc": "Raadi shaqo maxalli ah, xilliyeed, waqti-dhiman iyo shaqo gacanta ah.",
    "globalStudyDesc": "Raadi maalgelinta waxbarashada iyo barnaamijyada caalamiga ah.",
    "globalLearnDesc": "Online wax ku baro jaamacado iyo xarumo tababar oo dunida ku yaal.",
    "globalWorkStagesTitle": "Fursado shaqo marxalad kasta",
    "globalInternationalTitle": "Shaqo caalami ah iyo u guurid dibadda",
    "globalOnlineTitle": "Shaqooyin online ah iyo barnaamijyo dakhli",
    "globalSurveysTitle": "Sahanno lacag leh iyo kooxo cilmi-baaris",
    "globalSuggestTitle": "Soo jeedi madal fursado",
    "globalVideosTitle": "Ka daawo muuqaallo YouTube",
    "globalLearningTitle": "Waxbarashada sii wad meel kasta oo aad joogto."
  }
};
for(const [code,words] of Object.entries(NH_GLOBAL_SECTIONS_WORDS))Object.assign(NH_UI[code],words);

const NH_GLOBAL_DYNAMIC_WORDS={
  "en": {
    "regionAfricaSummary": "Explore national job portals, employers, public services and regional work opportunities.",
    "regionEuropeSummary": "Find country career portals, international employers, study funding and cross-border opportunities.",
    "regionAsiaSummary": "Browse country job networks, remote work, scholarships and regional employers.",
    "regionAmericasSummary": "Explore public job services, employer career pages, remote roles and study options.",
    "regionMiddleEastSummary": "Find regional employers, overseas recruitment information and country-specific work guidance.",
    "regionOceaniaSummary": "Explore Australia, New Zealand and Pacific job, study and relocation resources.",
    "directoryNoResults": "No directories match these filters. Try another region or opportunity type.",
    "workOpportunitiesTitle": "Work opportunities",
    "countryGuideTitle": "Country guide",
    "noCountryGuides": "No additional country guides are listed here yet. Use the official employer and public-service links above.",
    "selectCountryPrompt": "Select a country to see its job portals, regions and work guidance.",
    "browseCountryGuides": "Browse country guides",
    "noWorkResults": "No work sources match these filters. Change the country or work type.",
    "openDestination": "Open destination",
    "officialDirectory": "Official directory"
  },
  "sw": {
    "regionAfricaSummary": "Chunguza tovuti za ajira za kitaifa, waajiri, huduma za umma na fursa za kazi za kikanda.",
    "regionEuropeSummary": "Pata tovuti za ajira za nchi, waajiri wa kimataifa, ufadhili wa masomo na fursa za kuvuka mipaka.",
    "regionAsiaSummary": "Chunguza mitandao ya ajira ya nchi, kazi za mbali, ufadhili wa masomo na waajiri wa kikanda.",
    "regionAmericasSummary": "Chunguza huduma za ajira za umma, kurasa za waajiri, kazi za mbali na masomo.",
    "regionMiddleEastSummary": "Pata waajiri wa kikanda, taarifa za ajira za nje na mwongozo wa kazi wa kila nchi.",
    "regionOceaniaSummary": "Chunguza rasilimali za ajira, masomo na kuhamia Australia, New Zealand na visiwa vya Pasifiki.",
    "directoryNoResults": "Hakuna saraka zinazolingana na vichujio hivi. Jaribu eneo au aina nyingine ya fursa.",
    "workOpportunitiesTitle": "Fursa za kazi",
    "countryGuideTitle": "Mwongozo wa nchi",
    "noCountryGuides": "Hakuna miongozo mingine ya nchi iliyoorodheshwa hapa bado. Tumia viungo rasmi vya waajiri na huduma za umma hapo juu.",
    "selectCountryPrompt": "Chagua nchi ili kuona tovuti zake za ajira, maeneo na mwongozo wa kazi.",
    "browseCountryGuides": "Chunguza miongozo ya nchi",
    "noWorkResults": "Hakuna vyanzo vya kazi vinavyolingana na vichujio hivi. Badilisha nchi au aina ya kazi.",
    "openDestination": "Fungua tovuti",
    "officialDirectory": "Saraka rasmi"
  },
  "fr": {
    "regionAfricaSummary": "Explorez les portails nationaux d’emploi, les employeurs, les services publics et les possibilités régionales.",
    "regionEuropeSummary": "Trouvez les sites carrière nationaux, les employeurs internationaux, les financements d’études et les possibilités transfrontalières.",
    "regionAsiaSummary": "Consultez les réseaux d’emploi nationaux, le travail à distance, les bourses et les employeurs régionaux.",
    "regionAmericasSummary": "Explorez les services publics de l’emploi, les pages carrière, les postes à distance et les études.",
    "regionMiddleEastSummary": "Trouvez des employeurs régionaux, des informations sur le recrutement à l’étranger et des conseils par pays.",
    "regionOceaniaSummary": "Explorez les ressources d’emploi, d’études et de mobilité en Australie, Nouvelle-Zélande et dans le Pacifique.",
    "directoryNoResults": "Aucun annuaire ne correspond à ces filtres. Essayez une autre région ou un autre type d’opportunité.",
    "workOpportunitiesTitle": "Possibilités de travail",
    "countryGuideTitle": "Guide du pays",
    "noCountryGuides": "Aucun autre guide national n’est encore répertorié ici. Utilisez les liens officiels ci-dessus.",
    "selectCountryPrompt": "Choisissez un pays pour voir ses portails d’emploi, ses régions et les conseils de travail.",
    "browseCountryGuides": "Consulter les guides par pays",
    "noWorkResults": "Aucune source d’emploi ne correspond à ces filtres. Changez de pays ou de type de travail.",
    "openDestination": "Ouvrir le site",
    "officialDirectory": "Annuaire officiel"
  },
  "de": {
    "regionAfricaSummary": "Entdecken Sie nationale Jobportale, Arbeitgeber, öffentliche Dienste und regionale Arbeitsmöglichkeiten.",
    "regionEuropeSummary": "Finden Sie Karriereportale, internationale Arbeitgeber, Studienförderung und grenzüberschreitende Möglichkeiten.",
    "regionAsiaSummary": "Durchsuchen Sie nationale Jobnetzwerke, Remote-Arbeit, Stipendien und regionale Arbeitgeber.",
    "regionAmericasSummary": "Entdecken Sie öffentliche Arbeitsdienste, Karriereseiten, Remote-Stellen und Studienmöglichkeiten.",
    "regionMiddleEastSummary": "Finden Sie regionale Arbeitgeber, Informationen zur Auslandsrekrutierung und länderspezifische Arbeitshinweise.",
    "regionOceaniaSummary": "Entdecken Sie Job-, Studien- und Umzugsressourcen für Australien, Neuseeland und den Pazifik.",
    "directoryNoResults": "Keine Verzeichnisse entsprechen diesen Filtern. Versuchen Sie eine andere Region oder Möglichkeit.",
    "workOpportunitiesTitle": "Arbeitsmöglichkeiten",
    "countryGuideTitle": "Länderleitfaden",
    "noCountryGuides": "Hier sind noch keine weiteren Länderleitfäden aufgeführt. Nutzen Sie die offiziellen Arbeitgeber- und Behördenlinks oben.",
    "selectCountryPrompt": "Wählen Sie ein Land, um Jobportale, Regionen und Arbeitshinweise zu sehen.",
    "browseCountryGuides": "Länderleitfäden ansehen",
    "noWorkResults": "Keine Arbeitsquellen entsprechen diesen Filtern. Ändern Sie Land oder Arbeitsart.",
    "openDestination": "Website öffnen",
    "officialDirectory": "Offizielles Verzeichnis"
  },
  "es": {
    "regionAfricaSummary": "Explora portales nacionales de empleo, empleadores, servicios públicos y oportunidades regionales.",
    "regionEuropeSummary": "Encuentra portales profesionales, empleadores internacionales, financiación de estudios y oportunidades transfronterizas.",
    "regionAsiaSummary": "Consulta redes de empleo nacionales, trabajo remoto, becas y empleadores regionales.",
    "regionAmericasSummary": "Explora servicios públicos de empleo, páginas de empleadores, puestos remotos y opciones de estudio.",
    "regionMiddleEastSummary": "Encuentra empleadores regionales, información de contratación internacional y orientación laboral por país.",
    "regionOceaniaSummary": "Explora recursos de empleo, estudios y traslado de Australia, Nueva Zelanda y el Pacífico.",
    "directoryNoResults": "Ningún directorio coincide con estos filtros. Prueba otra región o tipo de oportunidad.",
    "workOpportunitiesTitle": "Oportunidades laborales",
    "countryGuideTitle": "Guía del país",
    "noCountryGuides": "Todavía no hay otras guías de países. Utiliza los enlaces oficiales de empleadores y servicios públicos anteriores.",
    "selectCountryPrompt": "Elige un país para ver sus portales de empleo, regiones y orientación laboral.",
    "browseCountryGuides": "Consultar guías por país",
    "noWorkResults": "Ninguna fuente de empleo coincide con estos filtros. Cambia el país o la modalidad.",
    "openDestination": "Abrir sitio",
    "officialDirectory": "Directorio oficial"
  },
  "pt": {
    "regionAfricaSummary": "Explore portais nacionais de emprego, empregadores, serviços públicos e oportunidades regionais.",
    "regionEuropeSummary": "Encontre páginas de carreira nacionais, empregadores internacionais, financiamento de estudos e oportunidades transfronteiriças.",
    "regionAsiaSummary": "Consulte redes nacionais de emprego, trabalho remoto, bolsas e empregadores regionais.",
    "regionAmericasSummary": "Explore serviços públicos de emprego, páginas de carreira, vagas remotas e opções de estudo.",
    "regionMiddleEastSummary": "Encontre empregadores regionais, informações de recrutamento internacional e orientação de trabalho por país.",
    "regionOceaniaSummary": "Explore recursos de emprego, estudo e mudança para a Austrália, Nova Zelândia e Pacífico.",
    "directoryNoResults": "Nenhum diretório corresponde a estes filtros. Experimente outra região ou tipo de oportunidade.",
    "workOpportunitiesTitle": "Oportunidades de trabalho",
    "countryGuideTitle": "Guia do país",
    "noCountryGuides": "Ainda não há outros guias de países listados. Utilize os links oficiais de empregadores e serviços públicos acima.",
    "selectCountryPrompt": "Escolha um país para ver os seus portais de emprego, regiões e orientações de trabalho.",
    "browseCountryGuides": "Consultar guias por país",
    "noWorkResults": "Nenhuma fonte de trabalho corresponde a estes filtros. Altere o país ou o tipo de trabalho.",
    "openDestination": "Abrir site",
    "officialDirectory": "Diretório oficial"
  },
  "ar": {
    "regionAfricaSummary": "استكشف بوابات الوظائف الوطنية وأصحاب العمل والخدمات العامة وفرص العمل الإقليمية.",
    "regionEuropeSummary": "اعثر على بوابات التوظيف الوطنية وأصحاب العمل الدوليين وتمويل الدراسة والفرص العابرة للحدود.",
    "regionAsiaSummary": "تصفح شبكات الوظائف الوطنية والعمل عن بُعد والمنح وأصحاب العمل الإقليميين.",
    "regionAmericasSummary": "استكشف خدمات التوظيف العامة وصفحات أصحاب العمل والوظائف عن بُعد وخيارات الدراسة.",
    "regionMiddleEastSummary": "اعثر على أصحاب العمل الإقليميين ومعلومات التوظيف الخارجي وإرشادات العمل حسب البلد.",
    "regionOceaniaSummary": "استكشف موارد الوظائف والدراسة والانتقال إلى أستراليا ونيوزيلندا وجزر المحيط الهادئ.",
    "directoryNoResults": "لا توجد أدلة تطابق عوامل التصفية. جرّب منطقة أو نوع فرصة آخر.",
    "workOpportunitiesTitle": "فرص العمل",
    "countryGuideTitle": "دليل البلد",
    "noCountryGuides": "لا توجد أدلة إضافية للبلدان هنا بعد. استخدم روابط أصحاب العمل والخدمات العامة الرسمية أعلاه.",
    "selectCountryPrompt": "اختر بلدًا لعرض بوابات الوظائف والمناطق وإرشادات العمل فيه.",
    "browseCountryGuides": "تصفح أدلة البلدان",
    "noWorkResults": "لا توجد مصادر عمل تطابق هذه المرشحات. غيّر البلد أو نوع العمل.",
    "openDestination": "افتح الموقع",
    "officialDirectory": "دليل رسمي"
  },
  "hi": {
    "regionAfricaSummary": "राष्ट्रीय नौकरी पोर्टल, नियोक्ता, सार्वजनिक सेवाएँ और क्षेत्रीय काम के अवसर देखें।",
    "regionEuropeSummary": "देश के करियर पोर्टल, अंतरराष्ट्रीय नियोक्ता, अध्ययन सहायता और सीमा-पार अवसर खोजें।",
    "regionAsiaSummary": "देश के नौकरी नेटवर्क, दूरस्थ काम, छात्रवृत्तियाँ और क्षेत्रीय नियोक्ता देखें।",
    "regionAmericasSummary": "सार्वजनिक रोजगार सेवाएँ, नियोक्ता करियर पेज, दूरस्थ भूमिकाएँ और अध्ययन विकल्प देखें।",
    "regionMiddleEastSummary": "क्षेत्रीय नियोक्ता, विदेश में भर्ती की जानकारी और देश-विशिष्ट काम की मार्गदर्शिका खोजें।",
    "regionOceaniaSummary": "ऑस्ट्रेलिया, न्यूज़ीलैंड और प्रशांत क्षेत्र के नौकरी, अध्ययन और स्थानांतरण संसाधन देखें।",
    "directoryNoResults": "इन फ़िल्टर से कोई निर्देशिका नहीं मिली। दूसरा क्षेत्र या अवसर प्रकार चुनें।",
    "workOpportunitiesTitle": "काम के अवसर",
    "countryGuideTitle": "देश मार्गदर्शिका",
    "noCountryGuides": "यहाँ अभी अन्य देश मार्गदर्शिकाएँ सूचीबद्ध नहीं हैं। ऊपर दिए आधिकारिक नियोक्ता और सार्वजनिक सेवा लिंक देखें।",
    "selectCountryPrompt": "देश के नौकरी पोर्टल, क्षेत्र और काम की जानकारी देखने के लिए देश चुनें।",
    "browseCountryGuides": "देश मार्गदर्शिकाएँ देखें",
    "noWorkResults": "इन फ़िल्टर से कोई काम का स्रोत नहीं मिला। देश या काम का प्रकार बदलें।",
    "openDestination": "वेबसाइट खोलें",
    "officialDirectory": "आधिकारिक निर्देशिका"
  },
  "zh": {
    "regionAfricaSummary": "探索国家招聘门户、雇主、公共服务和区域工作机会。",
    "regionEuropeSummary": "查找各国招聘页面、国际雇主、学习资助和跨境机会。",
    "regionAsiaSummary": "浏览各国就业网络、远程工作、奖学金和区域雇主。",
    "regionAmericasSummary": "探索公共就业服务、雇主招聘页面、远程岗位和学习选择。",
    "regionMiddleEastSummary": "查找区域雇主、海外招聘信息和各国工作指南。",
    "regionOceaniaSummary": "探索澳大利亚、新西兰和太平洋地区的工作、学习及迁居资源。",
    "directoryNoResults": "没有目录符合这些筛选条件。请尝试其他地区或机会类型。",
    "workOpportunitiesTitle": "工作机会",
    "countryGuideTitle": "国家指南",
    "noCountryGuides": "目前尚未列出其他国家指南。请使用上方雇主和公共服务官方网站链接。",
    "selectCountryPrompt": "选择国家以查看招聘门户、地区和工作指南。",
    "browseCountryGuides": "浏览国家指南",
    "noWorkResults": "没有工作来源符合这些筛选条件。请更改国家或工作类型。",
    "openDestination": "打开网站",
    "officialDirectory": "官方目录"
  },
  "bn": {
    "regionAfricaSummary": "জাতীয় চাকরির পোর্টাল, নিয়োগকর্তা, সরকারি সেবা ও আঞ্চলিক কাজের সুযোগ দেখুন।",
    "regionEuropeSummary": "দেশের ক্যারিয়ার পোর্টাল, আন্তর্জাতিক নিয়োগকর্তা, শিক্ষার অর্থায়ন ও সীমান্তপারের সুযোগ খুঁজুন।",
    "regionAsiaSummary": "দেশভিত্তিক চাকরির নেটওয়ার্ক, দূরবর্তী কাজ, বৃত্তি ও আঞ্চলিক নিয়োগকর্তা দেখুন।",
    "regionAmericasSummary": "সরকারি কর্মসংস্থান সেবা, নিয়োগকর্তার ক্যারিয়ার পেজ, দূরবর্তী কাজ ও পড়াশোনার সুযোগ দেখুন।",
    "regionMiddleEastSummary": "আঞ্চলিক নিয়োগকর্তা, বিদেশে নিয়োগের তথ্য ও দেশভিত্তিক কাজের নির্দেশনা খুঁজুন।",
    "regionOceaniaSummary": "অস্ট্রেলিয়া, নিউজিল্যান্ড ও প্রশান্ত মহাসাগরীয় অঞ্চলের চাকরি, পড়াশোনা ও স্থানান্তরের তথ্য দেখুন।",
    "directoryNoResults": "এই ফিল্টারে কোনো ডিরেক্টরি মেলেনি। অন্য অঞ্চল বা সুযোগের ধরন চেষ্টা করুন।",
    "workOpportunitiesTitle": "কাজের সুযোগ",
    "countryGuideTitle": "দেশের নির্দেশিকা",
    "noCountryGuides": "এখানে এখনো অতিরিক্ত দেশের নির্দেশিকা নেই। উপরের সরকারি নিয়োগকর্তা ও জনসেবা লিংক ব্যবহার করুন।",
    "selectCountryPrompt": "চাকরির পোর্টাল, অঞ্চল ও কাজের নির্দেশনা দেখতে দেশ বেছে নিন।",
    "browseCountryGuides": "দেশভিত্তিক নির্দেশিকা দেখুন",
    "noWorkResults": "এই ফিল্টারে কোনো কাজের উৎস মেলেনি। দেশ বা কাজের ধরন বদলান।",
    "openDestination": "ওয়েবসাইট খুলুন",
    "officialDirectory": "সরকারি ডিরেক্টরি"
  },
  "ur": {
    "regionAfricaSummary": "قومی ملازمت پورٹل، آجروں، عوامی خدمات اور علاقائی کام کے مواقع دیکھیں۔",
    "regionEuropeSummary": "ملکی کیریئر پورٹل، بین الاقوامی آجروں، تعلیمی معاونت اور سرحد پار مواقع تلاش کریں۔",
    "regionAsiaSummary": "ملکی ملازمت نیٹ ورک، دور دراز کام، وظائف اور علاقائی آجروں کو دیکھیں۔",
    "regionAmericasSummary": "عوامی روزگار خدمات، آجر کے کیریئر صفحات، دور دراز ملازمتیں اور تعلیمی مواقع دیکھیں۔",
    "regionMiddleEastSummary": "علاقائی آجروں، بیرونِ ملک بھرتی کی معلومات اور ملک کے لحاظ سے کام کی رہنمائی تلاش کریں۔",
    "regionOceaniaSummary": "آسٹریلیا، نیوزی لینڈ اور بحرالکاہل کے روزگار، تعلیم اور منتقلی کے وسائل دیکھیں۔",
    "directoryNoResults": "ان فلٹرز سے کوئی ڈائریکٹری نہیں ملی۔ دوسرا خطہ یا موقع کی قسم آزمائیں۔",
    "workOpportunitiesTitle": "کام کے مواقع",
    "countryGuideTitle": "ملکی رہنما",
    "noCountryGuides": "یہاں ابھی اضافی ملکی رہنما موجود نہیں۔ اوپر دیے گئے سرکاری آجر اور عوامی خدمات کے روابط استعمال کریں۔",
    "selectCountryPrompt": "ملازمت پورٹل، علاقوں اور کام کی رہنمائی کے لیے ملک منتخب کریں۔",
    "browseCountryGuides": "ملکی رہنما دیکھیں",
    "noWorkResults": "ان فلٹرز سے کام کا کوئی ذریعہ نہیں ملا۔ ملک یا کام کی قسم تبدیل کریں۔",
    "openDestination": "ویب سائٹ کھولیں",
    "officialDirectory": "سرکاری ڈائریکٹری"
  },
  "am": {
    "regionAfricaSummary": "የሀገር አቀፍ የሥራ መግቢያዎችን፣ አሰሪዎችን፣ የሕዝብ አገልግሎቶችንና የክልል ሥራ እድሎችን ያስሱ።",
    "regionEuropeSummary": "የሀገር የሥራ ገጾችን፣ ዓለም አቀፍ አሰሪዎችን፣ የትምህርት ድጋፍንና ድንበር ተሻጋሪ እድሎችን ያግኙ።",
    "regionAsiaSummary": "የሀገር የሥራ አውታረ መረቦችን፣ የርቀት ሥራን፣ ስኮላርሺፖችንና ክልላዊ አሰሪዎችን ያስሱ።",
    "regionAmericasSummary": "የሕዝብ የሥራ አገልግሎቶችን፣ የአሰሪ የሥራ ገጾችን፣ የርቀት ሥራዎችንና የትምህርት አማራጮችን ያስሱ።",
    "regionMiddleEastSummary": "ክልላዊ አሰሪዎችን፣ የውጭ ቅጥር መረጃንና በሀገር የሚለያይ የሥራ መመሪያን ያግኙ።",
    "regionOceaniaSummary": "የአውስትራሊያ፣ የኒውዚላንድና የፓሲፊክ የሥራ፣ የትምህርትና የመኖሪያ ሀብቶችን ያስሱ።",
    "directoryNoResults": "ከእነዚህ ማጣሪያዎች ጋር የሚስማማ ማውጫ የለም። ሌላ ክልል ወይም የእድል አይነት ይሞክሩ።",
    "workOpportunitiesTitle": "የሥራ እድሎች",
    "countryGuideTitle": "የሀገር መመሪያ",
    "noCountryGuides": "እዚህ ተጨማሪ የሀገር መመሪያዎች ገና አልተዘረዘሩም። ከላይ ያሉትን ኦፊሴላዊ የአሰሪና የሕዝብ አገልግሎት አገናኞች ይጠቀሙ።",
    "selectCountryPrompt": "የሥራ መግቢያዎችን፣ ክልሎችንና የሥራ መመሪያን ለማየት ሀገር ይምረጡ።",
    "browseCountryGuides": "የሀገር መመሪያዎችን ያስሱ",
    "noWorkResults": "ከእነዚህ ማጣሪያዎች ጋር የሚስማማ የሥራ ምንጭ የለም። ሀገርን ወይም የሥራ አይነትን ይቀይሩ።",
    "openDestination": "ድረ-ገጹን ክፈት",
    "officialDirectory": "ኦፊሴላዊ ማውጫ"
  },
  "ha": {
    "regionAfricaSummary": "Bincika shafukan ayyukan ƙasa, masu ɗaukar aiki, hidimomin jama’a da damarmakin aiki na yankuna.",
    "regionEuropeSummary": "Nemo shafukan sana’a na ƙasashe, masu ɗaukar aiki na duniya, tallafin karatu da damarmaki tsakanin ƙasashe.",
    "regionAsiaSummary": "Bincika hanyoyin ayyukan ƙasa, aikin nesa, tallafin karatu da masu ɗaukar aiki na yankin.",
    "regionAmericasSummary": "Bincika hidimomin aikin jama’a, shafukan sana’a, ayyukan nesa da zaɓuɓɓukan karatu.",
    "regionMiddleEastSummary": "Nemo masu ɗaukar aiki na yankin, bayanan ɗaukar ma’aikata a ƙasashen waje da jagorar aiki ta ƙasa.",
    "regionOceaniaSummary": "Bincika albarkatun aiki, karatu da ƙaura na Australia, New Zealand da tsibiran Pacific.",
    "directoryNoResults": "Babu kundin adireshi da ya dace da waɗannan matatun. Gwada wani yanki ko nau’in dama.",
    "workOpportunitiesTitle": "Damarmakin aiki",
    "countryGuideTitle": "Jagorar ƙasa",
    "noCountryGuides": "Ba a jera ƙarin jagororin ƙasa a nan ba tukuna. Yi amfani da hanyoyin hukuma na masu ɗaukar aiki da hidimomin jama’a a sama.",
    "selectCountryPrompt": "Zaɓi ƙasa domin ganin shafukan ayyuka, yankuna da jagorar aiki.",
    "browseCountryGuides": "Bincika jagororin ƙasa",
    "noWorkResults": "Babu tushen aiki da ya dace da waɗannan matatun. Canza ƙasa ko nau’in aiki.",
    "openDestination": "Buɗe shafi",
    "officialDirectory": "Jerin hukuma"
  },
  "yo": {
    "regionAfricaSummary": "Ṣàwárí àwọn ojúlé iṣẹ́ orílẹ̀-èdè, àwọn agbanisíṣẹ́, iṣẹ́ ìjọba àti àǹfààní iṣẹ́ agbègbè.",
    "regionEuropeSummary": "Wá àwọn ojúlé iṣẹ́ orílẹ̀-èdè, agbanisíṣẹ́ àgbáyé, ìrànlọ́wọ́ ẹ̀kọ́ àti àǹfààní láàárín orílẹ̀-èdè.",
    "regionAsiaSummary": "Ṣàwárí àwọn nẹ́tíwọ́ọ̀kì iṣẹ́, iṣẹ́ láti ọ̀nà jíjìn, ìrànlọ́wọ́ ẹ̀kọ́ àti agbanisíṣẹ́ agbègbè.",
    "regionAmericasSummary": "Ṣàwárí iṣẹ́ gbogbogbò, ojúlé iṣẹ́ agbanisíṣẹ́, iṣẹ́ jíjìn àti àṣàyàn ẹ̀kọ́.",
    "regionMiddleEastSummary": "Wá agbanisíṣẹ́ agbègbè, ìsọfúnni ìgbaniṣẹ́ òkèèrè àti ìtọ́sọ́nà iṣẹ́ ní orílẹ̀-èdè kọ̀ọ̀kan.",
    "regionOceaniaSummary": "Ṣàwárí àwọn ohun èlò iṣẹ́, ẹ̀kọ́ àti ìṣílọ sí Australia, New Zealand àti Pacific.",
    "directoryNoResults": "Kò sí àkójọ tó bá àwọn àlẹ̀mọ́ wọ̀nyí mu. Gbìyànjú agbègbè tàbí irú àǹfààní míì.",
    "workOpportunitiesTitle": "Àǹfààní iṣẹ́",
    "countryGuideTitle": "Ìtọ́sọ́nà orílẹ̀-èdè",
    "noCountryGuides": "A kò tíì fi àwọn ìtọ́sọ́nà orílẹ̀-èdè míì síbí. Lo àwọn ojúlé òfin agbanisíṣẹ́ àti iṣẹ́ ìjọba tó wà lókè.",
    "selectCountryPrompt": "Yan orílẹ̀-èdè láti rí àwọn ojúlé iṣẹ́, agbègbè àti ìtọ́sọ́nà iṣẹ́ rẹ̀.",
    "browseCountryGuides": "Ṣàwárí ìtọ́sọ́nà orílẹ̀-èdè",
    "noWorkResults": "Kò sí orísun iṣẹ́ tó bá àwọn àlẹ̀mọ́ wọ̀nyí mu. Yí orílẹ̀-èdè tàbí irú iṣẹ́ padà.",
    "openDestination": "Ṣí ojúlé",
    "officialDirectory": "Àkójọ òfin"
  },
  "rw": {
    "regionAfricaSummary": "Shakisha imbuga z’akazi z’ibihugu, abakoresha, serivisi za leta n’amahirwe yo mu karere.",
    "regionEuropeSummary": "Shakisha imbuga z’akazi z’ibihugu, abakoresha mpuzamahanga, inkunga y’amasomo n’amahirwe yo gukorera mu bihugu bitandukanye.",
    "regionAsiaSummary": "Reba imiyoboro y’akazi y’ibihugu, akazi ko kure, buruse n’abakoresha bo mu karere.",
    "regionAmericasSummary": "Shakisha serivisi za leta z’akazi, imbuga z’abakoresha, akazi ko kure n’amahirwe yo kwiga.",
    "regionMiddleEastSummary": "Shakisha abakoresha bo mu karere, amakuru yo gushaka abakozi mu mahanga n’ubuyobozi bw’akazi kuri buri gihugu.",
    "regionOceaniaSummary": "Shakisha amakuru y’akazi, amasomo no kwimuka muri Australia, New Zealand no mu birwa bya Pasifika.",
    "directoryNoResults": "Nta rutonde ruhuye n’ibi byatoranyijwe. Gerageza akarere cyangwa ubwoko bw’amahirwe bitandukanye.",
    "workOpportunitiesTitle": "Amahirwe y’akazi",
    "countryGuideTitle": "Ubuyobozi bw’igihugu",
    "noCountryGuides": "Nta bundi buyobozi bw’ibihugu burashyizwe hano. Koresha imiyoboro yemewe y’abakoresha na serivisi za leta iri hejuru.",
    "selectCountryPrompt": "Hitamo igihugu kugira ngo ubone imbuga z’akazi, uturere n’ubuyobozi bw’akazi.",
    "browseCountryGuides": "Shakisha ubuyobozi bw’ibihugu",
    "noWorkResults": "Nta soko ry’akazi rihuye n’ibi byatoranyijwe. Hindura igihugu cyangwa ubwoko bw’akazi.",
    "openDestination": "Fungura urubuga",
    "officialDirectory": "Urutonde rwemewe"
  },
  "so": {
    "regionAfricaSummary": "Sahami bogagga shaqooyinka dalalka, loo-shaqeeyayaasha, adeegyada dadweynaha iyo fursadaha gobolka.",
    "regionEuropeSummary": "Hel bogagga shaqooyinka dalalka, loo-shaqeeyayaal caalami ah, maalgelinta waxbarashada iyo fursadaha dalalka dhexdooda.",
    "regionAsiaSummary": "Baadh shabakadaha shaqooyinka dalalka, shaqo fog, deeqo iyo loo-shaqeeyayaasha gobolka.",
    "regionAmericasSummary": "Sahami adeegyada shaqada dadweynaha, bogagga shaqo ee loo-shaqeeyayaasha, shaqo fog iyo waxbarasho.",
    "regionMiddleEastSummary": "Hel loo-shaqeeyayaasha gobolka, xogta shaqaaleysiinta dibadda iyo hagidda shaqada ee dal kasta.",
    "regionOceaniaSummary": "Sahami shaqo, waxbarasho iyo agabka guuritaanka ee Australia, New Zealand iyo Pacific.",
    "directoryNoResults": "Ma jiro tusmo ku habboon shaandhooyinkan. Isku day gobol ama nooc fursad kale.",
    "workOpportunitiesTitle": "Fursadaha shaqo",
    "countryGuideTitle": "Hagaha dalka",
    "noCountryGuides": "Weli halkan laguma darin hagayaal dalal kale. Adeegso xiriirrada rasmiga ah ee loo-shaqeeyayaasha iyo adeegyada dadweynaha ee kore.",
    "selectCountryPrompt": "Dooro dal si aad u aragto bogagga shaqada, gobollada iyo hagidda shaqada.",
    "browseCountryGuides": "Sahami hagayaasha dalalka",
    "noWorkResults": "Ma jiro ilo shaqo oo ku habboon shaandhooyinkan. Beddel dalka ama nooca shaqada.",
    "openDestination": "Fur bogga",
    "officialDirectory": "Tusmo rasmi ah"
  }
};
for(const [code,words] of Object.entries(NH_GLOBAL_DYNAMIC_WORDS))Object.assign(NH_UI[code],words);

const NH_PLATFORM_WORDS={
  "en": {
    "platformStatusConfirmed": "Country eligibility checked",
    "platformStatusLimited": "Limited availability",
    "platformStatusReview": "Needs verification",
    "platformStatusUnknown": "Eligibility unknown",
    "platformStatusClosed": "Closed",
    "platformEligibilityListed": "Listed for {country} · check provider terms",
    "platformEligibilityUnknown": "Eligibility not confirmed for {country}",
    "platformEligibilityNoCountry": "Country eligibility not confirmed",
    "platformLastChecked": "Last checked",
    "platformNoVerificationDate": "No verification date recorded",
    "platformReportProblem": "Report a problem",
    "platformReportReasonPrompt": "What is wrong? Enter: broken-link, wrong-country-info, closed-service or other",
    "platformReportDetailsPrompt": "Optional details (do not include personal information)",
    "platformReportThanks": "Thank you. Your report has been sent for review.",
    "platformReportFailed": "Report could not be sent",
    "platformCountryStatus": "Selected country: {country}. {count} platforms have confirmed country records. Others are unverified or may be unavailable.",
    "platformChooseCountry": "Choose a country to filter platforms with confirmed country records. Unknown eligibility is never treated as worldwide.",
    "platformResultsCount": "{total} directory entries · {confirmed} with confirmed eligibility records",
    "platformSendingReview": "Sending for review…",
    "platformSuggestionQueued": "Thank you. Your suggestion is queued for review and will not appear publicly until approved.",
    "platformSuggestionFailed": "Your suggestion could not be submitted.",
    "platformDirectoryFailed": "The directory could not load. Refresh later."
  },
  "sw": {
    "platformStatusConfirmed": "Ustahiki wa nchi umekaguliwa",
    "platformStatusLimited": "Upatikanaji ni mdogo",
    "platformStatusReview": "Inahitaji uthibitisho",
    "platformStatusUnknown": "Ustahiki haujulikani",
    "platformStatusClosed": "Imefungwa",
    "platformEligibilityListed": "Imeorodheshwa kwa {country} · hakiki masharti ya mtoa huduma",
    "platformEligibilityUnknown": "Ustahiki haujathibitishwa kwa {country}",
    "platformEligibilityNoCountry": "Ustahiki wa nchi haujathibitishwa",
    "platformLastChecked": "Ilipokaguliwa mwisho",
    "platformNoVerificationDate": "Hakuna tarehe ya uthibitisho",
    "platformReportProblem": "Ripoti tatizo",
    "platformReportReasonPrompt": "Tatizo ni nini? Andika: broken-link, wrong-country-info, closed-service au other",
    "platformReportDetailsPrompt": "Maelezo ya ziada (usiweke taarifa binafsi)",
    "platformReportThanks": "Asante. Ripoti yako imetumwa ikaguliwe.",
    "platformReportFailed": "Ripoti haikuweza kutumwa",
    "platformCountryStatus": "Nchi iliyochaguliwa: {country}. Majukwaa {count} yana rekodi zilizothibitishwa za nchi. Mengine hayajathibitishwa au huenda yasipatikane.",
    "platformChooseCountry": "Chagua nchi ili kuchuja majukwaa yenye rekodi zilizothibitishwa. Ustahiki usiojulikana hauhesabiwi kuwa wa dunia nzima.",
    "platformResultsCount": "Maingizo {total} ya saraka · {confirmed} yenye rekodi zilizothibitishwa",
    "platformSendingReview": "Inatumwa ikaguliwe…",
    "platformSuggestionQueued": "Asante. Pendekezo lako linasubiri ukaguzi na halitaonekana hadharani hadi liidhinishwe.",
    "platformSuggestionFailed": "Pendekezo lako halikuweza kutumwa.",
    "platformDirectoryFailed": "Saraka haikuweza kupakiwa. Jaribu tena baadaye."
  },
  "fr": {
    "platformStatusConfirmed": "Admissibilité par pays vérifiée",
    "platformStatusLimited": "Disponibilité limitée",
    "platformStatusReview": "Vérification nécessaire",
    "platformStatusUnknown": "Admissibilité inconnue",
    "platformStatusClosed": "Fermé",
    "platformEligibilityListed": "Répertorié pour {country} · vérifiez les conditions du fournisseur",
    "platformEligibilityUnknown": "Admissibilité non confirmée pour {country}",
    "platformEligibilityNoCountry": "Admissibilité par pays non confirmée",
    "platformLastChecked": "Dernière vérification",
    "platformNoVerificationDate": "Aucune date de vérification enregistrée",
    "platformReportProblem": "Signaler un problème",
    "platformReportReasonPrompt": "Quel est le problème ? Saisissez : broken-link, wrong-country-info, closed-service ou other",
    "platformReportDetailsPrompt": "Détails facultatifs (ne fournissez aucune donnée personnelle)",
    "platformReportThanks": "Merci. Votre signalement a été envoyé pour examen.",
    "platformReportFailed": "Le signalement n’a pas pu être envoyé",
    "platformCountryStatus": "Pays sélectionné : {country}. {count} plateformes ont des données de pays confirmées. Les autres ne sont pas vérifiées ou peuvent être indisponibles.",
    "platformChooseCountry": "Choisissez un pays pour filtrer les plateformes dont l’admissibilité est confirmée. Une admissibilité inconnue ne signifie pas une disponibilité mondiale.",
    "platformResultsCount": "{total} entrées · {confirmed} avec admissibilité confirmée",
    "platformSendingReview": "Envoi pour examen…",
    "platformSuggestionQueued": "Merci. Votre suggestion est en attente de validation et ne sera pas publiée avant approbation.",
    "platformSuggestionFailed": "Votre suggestion n’a pas pu être envoyée.",
    "platformDirectoryFailed": "Impossible de charger l’annuaire. Réessayez plus tard."
  },
  "de": {
    "platformStatusConfirmed": "Länderzulassung geprüft",
    "platformStatusLimited": "Eingeschränkte Verfügbarkeit",
    "platformStatusReview": "Überprüfung erforderlich",
    "platformStatusUnknown": "Zulassung unbekannt",
    "platformStatusClosed": "Geschlossen",
    "platformEligibilityListed": "Für {country} gelistet · Anbieterbedingungen prüfen",
    "platformEligibilityUnknown": "Zulassung für {country} nicht bestätigt",
    "platformEligibilityNoCountry": "Länderzulassung nicht bestätigt",
    "platformLastChecked": "Zuletzt geprüft",
    "platformNoVerificationDate": "Kein Prüfdatum gespeichert",
    "platformReportProblem": "Problem melden",
    "platformReportReasonPrompt": "Was ist falsch? Eingabe: broken-link, wrong-country-info, closed-service oder other",
    "platformReportDetailsPrompt": "Optionale Angaben (keine persönlichen Daten eingeben)",
    "platformReportThanks": "Vielen Dank. Ihr Hinweis wurde zur Prüfung gesendet.",
    "platformReportFailed": "Meldung konnte nicht gesendet werden",
    "platformCountryStatus": "Ausgewähltes Land: {country}. Für {count} Plattformen liegen bestätigte Länderangaben vor. Andere sind ungeprüft oder möglicherweise nicht verfügbar.",
    "platformChooseCountry": "Wählen Sie ein Land, um Plattformen mit bestätigten Länderangaben zu filtern. Unbekannte Zulassung gilt nicht als weltweite Verfügbarkeit.",
    "platformResultsCount": "{total} Verzeichniseinträge · {confirmed} mit bestätigten Angaben",
    "platformSendingReview": "Wird zur Prüfung gesendet…",
    "platformSuggestionQueued": "Vielen Dank. Ihr Vorschlag wird geprüft und erst nach Freigabe öffentlich angezeigt.",
    "platformSuggestionFailed": "Ihr Vorschlag konnte nicht gesendet werden.",
    "platformDirectoryFailed": "Das Verzeichnis konnte nicht geladen werden. Versuchen Sie es später erneut."
  },
  "es": {
    "platformStatusConfirmed": "Elegibilidad por país verificada",
    "platformStatusLimited": "Disponibilidad limitada",
    "platformStatusReview": "Requiere verificación",
    "platformStatusUnknown": "Elegibilidad desconocida",
    "platformStatusClosed": "Cerrado",
    "platformEligibilityListed": "Incluido para {country} · comprueba las condiciones del proveedor",
    "platformEligibilityUnknown": "Elegibilidad no confirmada para {country}",
    "platformEligibilityNoCountry": "Elegibilidad por país no confirmada",
    "platformLastChecked": "Última comprobación",
    "platformNoVerificationDate": "No hay fecha de verificación registrada",
    "platformReportProblem": "Informar de un problema",
    "platformReportReasonPrompt": "¿Qué ocurre? Introduce: broken-link, wrong-country-info, closed-service u other",
    "platformReportDetailsPrompt": "Detalles opcionales (no incluyas datos personales)",
    "platformReportThanks": "Gracias. Tu informe se ha enviado para revisión.",
    "platformReportFailed": "No se pudo enviar el informe",
    "platformCountryStatus": "País seleccionado: {country}. {count} plataformas tienen registros de país confirmados. Las demás no están verificadas o podrían no estar disponibles.",
    "platformChooseCountry": "Elige un país para filtrar plataformas con registros confirmados. La elegibilidad desconocida no se considera disponibilidad mundial.",
    "platformResultsCount": "{total} entradas · {confirmed} con registros de elegibilidad confirmados",
    "platformSendingReview": "Enviando para revisión…",
    "platformSuggestionQueued": "Gracias. Tu sugerencia está pendiente de revisión y no aparecerá públicamente hasta que se apruebe.",
    "platformSuggestionFailed": "No se pudo enviar tu sugerencia.",
    "platformDirectoryFailed": "No se pudo cargar el directorio. Inténtalo más tarde."
  },
  "pt": {
    "platformStatusConfirmed": "Elegibilidade por país verificada",
    "platformStatusLimited": "Disponibilidade limitada",
    "platformStatusReview": "Requer verificação",
    "platformStatusUnknown": "Elegibilidade desconhecida",
    "platformStatusClosed": "Encerrado",
    "platformEligibilityListed": "Listado para {country} · confirme as condições do fornecedor",
    "platformEligibilityUnknown": "Elegibilidade não confirmada para {country}",
    "platformEligibilityNoCountry": "Elegibilidade por país não confirmada",
    "platformLastChecked": "Última verificação",
    "platformNoVerificationDate": "Não há data de verificação registada",
    "platformReportProblem": "Comunicar um problema",
    "platformReportReasonPrompt": "Qual é o problema? Introduza: broken-link, wrong-country-info, closed-service ou other",
    "platformReportDetailsPrompt": "Detalhes opcionais (não inclua dados pessoais)",
    "platformReportThanks": "Obrigado. O seu relatório foi enviado para análise.",
    "platformReportFailed": "Não foi possível enviar o relatório",
    "platformCountryStatus": "País selecionado: {country}. {count} plataformas têm registos de país confirmados. As restantes não foram verificadas ou podem estar indisponíveis.",
    "platformChooseCountry": "Escolha um país para filtrar plataformas com registos confirmados. Elegibilidade desconhecida não significa disponibilidade mundial.",
    "platformResultsCount": "{total} entradas · {confirmed} com registos confirmados",
    "platformSendingReview": "A enviar para análise…",
    "platformSuggestionQueued": "Obrigado. A sua sugestão aguarda análise e só será publicada após aprovação.",
    "platformSuggestionFailed": "Não foi possível enviar a sua sugestão.",
    "platformDirectoryFailed": "Não foi possível carregar o diretório. Tente mais tarde."
  },
  "ar": {
    "platformStatusConfirmed": "تم التحقق من أهلية البلد",
    "platformStatusLimited": "التوفر محدود",
    "platformStatusReview": "يتطلب التحقق",
    "platformStatusUnknown": "الأهلية غير معروفة",
    "platformStatusClosed": "مغلق",
    "platformEligibilityListed": "مدرج في {country} · تحقق من شروط الجهة",
    "platformEligibilityUnknown": "لم يتم تأكيد الأهلية في {country}",
    "platformEligibilityNoCountry": "لم يتم تأكيد الأهلية حسب البلد",
    "platformLastChecked": "آخر تحقق",
    "platformNoVerificationDate": "لا يوجد تاريخ تحقق مسجل",
    "platformReportProblem": "الإبلاغ عن مشكلة",
    "platformReportReasonPrompt": "ما المشكلة؟ أدخل: broken-link أو wrong-country-info أو closed-service أو other",
    "platformReportDetailsPrompt": "تفاصيل اختيارية (لا تُدخل معلومات شخصية)",
    "platformReportThanks": "شكرًا. تم إرسال بلاغك للمراجعة.",
    "platformReportFailed": "تعذر إرسال البلاغ",
    "platformCountryStatus": "البلد المحدد: {country}. لدى {count} منصات سجلات بلد مؤكدة. أما البقية فلم يتم التحقق منها أو قد لا تكون متاحة.",
    "platformChooseCountry": "اختر بلدًا لتصفية المنصات ذات سجلات الأهلية المؤكدة. الأهلية غير المعروفة لا تعني التوفر العالمي.",
    "platformResultsCount": "{total} إدخالات · {confirmed} بسجلات أهلية مؤكدة",
    "platformSendingReview": "جارٍ الإرسال للمراجعة…",
    "platformSuggestionQueued": "شكرًا. اقتراحك قيد المراجعة ولن يظهر للعامة قبل الموافقة.",
    "platformSuggestionFailed": "تعذر إرسال اقتراحك.",
    "platformDirectoryFailed": "تعذر تحميل الدليل. حاول لاحقًا."
  },
  "hi": {
    "platformStatusConfirmed": "देश की पात्रता जाँची गई",
    "platformStatusLimited": "सीमित उपलब्धता",
    "platformStatusReview": "सत्यापन आवश्यक",
    "platformStatusUnknown": "पात्रता अज्ञात",
    "platformStatusClosed": "बंद",
    "platformEligibilityListed": "{country} के लिए सूचीबद्ध · प्रदाता की शर्तें जाँचें",
    "platformEligibilityUnknown": "{country} के लिए पात्रता की पुष्टि नहीं हुई",
    "platformEligibilityNoCountry": "देश की पात्रता की पुष्टि नहीं हुई",
    "platformLastChecked": "अंतिम जाँच",
    "platformNoVerificationDate": "सत्यापन की तारीख दर्ज नहीं है",
    "platformReportProblem": "समस्या की रिपोर्ट करें",
    "platformReportReasonPrompt": "क्या समस्या है? लिखें: broken-link, wrong-country-info, closed-service या other",
    "platformReportDetailsPrompt": "वैकल्पिक विवरण (व्यक्तिगत जानकारी न दें)",
    "platformReportThanks": "धन्यवाद। आपकी रिपोर्ट समीक्षा के लिए भेज दी गई है।",
    "platformReportFailed": "रिपोर्ट नहीं भेजी जा सकी",
    "platformCountryStatus": "चुना गया देश: {country}। {count} प्लेटफ़ॉर्म के देश रिकॉर्ड की पुष्टि हुई है। अन्य की पुष्टि नहीं हुई या वे उपलब्ध न हों।",
    "platformChooseCountry": "पुष्ट देश रिकॉर्ड वाले प्लेटफ़ॉर्म छाँटने के लिए देश चुनें। अज्ञात पात्रता को विश्वव्यापी उपलब्धता नहीं माना जाता।",
    "platformResultsCount": "{total} निर्देशिका प्रविष्टियाँ · {confirmed} की पात्रता की पुष्टि हुई",
    "platformSendingReview": "समीक्षा के लिए भेजा जा रहा है…",
    "platformSuggestionQueued": "धन्यवाद। आपका सुझाव समीक्षा के लिए कतार में है और मंज़ूरी के बाद ही सार्वजनिक होगा।",
    "platformSuggestionFailed": "आपका सुझाव जमा नहीं हो सका।",
    "platformDirectoryFailed": "निर्देशिका लोड नहीं हो सकी। बाद में फिर प्रयास करें।"
  },
  "zh": {
    "platformStatusConfirmed": "已核实国家资格",
    "platformStatusLimited": "可用范围有限",
    "platformStatusReview": "需要核实",
    "platformStatusUnknown": "资格未知",
    "platformStatusClosed": "已关闭",
    "platformEligibilityListed": "列入 {country} · 请查看服务提供方条款",
    "platformEligibilityUnknown": "尚未确认在 {country} 的资格",
    "platformEligibilityNoCountry": "尚未确认国家资格",
    "platformLastChecked": "最近核查",
    "platformNoVerificationDate": "未记录核查日期",
    "platformReportProblem": "报告问题",
    "platformReportReasonPrompt": "问题是什么？请输入：broken-link、wrong-country-info、closed-service 或 other",
    "platformReportDetailsPrompt": "可选详情（请勿填写个人信息）",
    "platformReportThanks": "谢谢。您的报告已提交审核。",
    "platformReportFailed": "无法提交报告",
    "platformCountryStatus": "所选国家：{country}。{count} 个平台有已确认的国家记录。其他平台尚未核实或可能无法使用。",
    "platformChooseCountry": "选择国家以筛选具有已确认国家记录的平台。资格未知不代表全球可用。",
    "platformResultsCount": "{total} 条目录记录 · {confirmed} 条资格记录已确认",
    "platformSendingReview": "正在提交审核…",
    "platformSuggestionQueued": "谢谢。您的建议已进入审核队列，获批后才会公开显示。",
    "platformSuggestionFailed": "无法提交您的建议。",
    "platformDirectoryFailed": "无法加载目录，请稍后刷新。"
  },
  "bn": {
    "platformStatusConfirmed": "দেশের যোগ্যতা যাচাই করা হয়েছে",
    "platformStatusLimited": "সীমিত প্রাপ্যতা",
    "platformStatusReview": "যাচাই প্রয়োজন",
    "platformStatusUnknown": "যোগ্যতা অজানা",
    "platformStatusClosed": "বন্ধ",
    "platformEligibilityListed": "{country}-এর জন্য তালিকাভুক্ত · প্রদানকারীর শর্ত দেখুন",
    "platformEligibilityUnknown": "{country}-এর জন্য যোগ্যতা নিশ্চিত নয়",
    "platformEligibilityNoCountry": "দেশভিত্তিক যোগ্যতা নিশ্চিত নয়",
    "platformLastChecked": "সর্বশেষ পরীক্ষা",
    "platformNoVerificationDate": "যাচাইয়ের তারিখ নেই",
    "platformReportProblem": "সমস্যা জানান",
    "platformReportReasonPrompt": "সমস্যাটি কী? লিখুন: broken-link, wrong-country-info, closed-service অথবা other",
    "platformReportDetailsPrompt": "ঐচ্ছিক বিবরণ (ব্যক্তিগত তথ্য দেবেন না)",
    "platformReportThanks": "ধন্যবাদ। আপনার প্রতিবেদন পর্যালোচনার জন্য পাঠানো হয়েছে।",
    "platformReportFailed": "প্রতিবেদন পাঠানো যায়নি",
    "platformCountryStatus": "নির্বাচিত দেশ: {country}। {count}টি প্ল্যাটফর্মের দেশের তথ্য নিশ্চিত। অন্যগুলো যাচাই করা হয়নি বা অনুপলব্ধ হতে পারে।",
    "platformChooseCountry": "নিশ্চিত দেশের তথ্য থাকা প্ল্যাটফর্ম বাছাই করতে দেশ নির্বাচন করুন। অজানা যোগ্যতাকে বিশ্বব্যাপী প্রাপ্যতা ধরা হয় না।",
    "platformResultsCount": "{total}টি ডিরেক্টরি এন্ট্রি · {confirmed}টির যোগ্যতা নিশ্চিত",
    "platformSendingReview": "পর্যালোচনার জন্য পাঠানো হচ্ছে…",
    "platformSuggestionQueued": "ধন্যবাদ। আপনার পরামর্শ পর্যালোচনার অপেক্ষায় আছে এবং অনুমোদনের আগে প্রকাশ করা হবে না।",
    "platformSuggestionFailed": "আপনার পরামর্শ জমা দেওয়া যায়নি।",
    "platformDirectoryFailed": "ডিরেক্টরি লোড করা যায়নি। পরে আবার চেষ্টা করুন।"
  },
  "ur": {
    "platformStatusConfirmed": "ملک کی اہلیت کی تصدیق ہو گئی",
    "platformStatusLimited": "محدود دستیابی",
    "platformStatusReview": "تصدیق درکار ہے",
    "platformStatusUnknown": "اہلیت نامعلوم",
    "platformStatusClosed": "بند",
    "platformEligibilityListed": "{country} کے لیے درج · فراہم کنندہ کی شرائط دیکھیں",
    "platformEligibilityUnknown": "{country} کے لیے اہلیت کی تصدیق نہیں ہوئی",
    "platformEligibilityNoCountry": "ملکی اہلیت کی تصدیق نہیں ہوئی",
    "platformLastChecked": "آخری جانچ",
    "platformNoVerificationDate": "تصدیق کی تاریخ درج نہیں",
    "platformReportProblem": "مسئلے کی اطلاع دیں",
    "platformReportReasonPrompt": "مسئلہ کیا ہے؟ درج کریں: broken-link، wrong-country-info، closed-service یا other",
    "platformReportDetailsPrompt": "اختیاری تفصیل (ذاتی معلومات شامل نہ کریں)",
    "platformReportThanks": "شکریہ۔ آپ کی رپورٹ جائزے کے لیے بھیج دی گئی ہے۔",
    "platformReportFailed": "رپورٹ نہیں بھیجی جا سکی",
    "platformCountryStatus": "منتخب ملک: {country}۔ {count} پلیٹ فارمز کے ملکی ریکارڈ کی تصدیق ہوئی ہے۔ دیگر غیر مصدقہ یا غیر دستیاب ہو سکتے ہیں۔",
    "platformChooseCountry": "تصدیق شدہ ملکی ریکارڈ والے پلیٹ فارمز چھانٹنے کے لیے ملک منتخب کریں۔ نامعلوم اہلیت کو عالمی دستیابی نہیں سمجھا جاتا۔",
    "platformResultsCount": "{total} ڈائریکٹری اندراجات · {confirmed} کی اہلیت کی تصدیق",
    "platformSendingReview": "جائزے کے لیے بھیجا جا رہا ہے…",
    "platformSuggestionQueued": "شکریہ۔ آپ کی تجویز جائزے کے لیے قطار میں ہے اور منظوری سے پہلے عوامی نہیں ہوگی۔",
    "platformSuggestionFailed": "آپ کی تجویز جمع نہیں ہو سکی۔",
    "platformDirectoryFailed": "ڈائریکٹری لوڈ نہیں ہو سکی۔ بعد میں دوبارہ کوشش کریں۔"
  },
  "am": {
    "platformStatusConfirmed": "የሀገር ብቁነት ተረጋግጧል",
    "platformStatusLimited": "ውስን መገኘት",
    "platformStatusReview": "ማረጋገጥ ያስፈልጋል",
    "platformStatusUnknown": "ብቁነት አይታወቅም",
    "platformStatusClosed": "ተዘግቷል",
    "platformEligibilityListed": "ለ{country} ተዘርዝሯል · የአቅራቢውን ውሎች ያረጋግጡ",
    "platformEligibilityUnknown": "ለ{country} ብቁነት አልተረጋገጠም",
    "platformEligibilityNoCountry": "የሀገር ብቁነት አልተረጋገጠም",
    "platformLastChecked": "መጨረሻ የተፈተሸበት",
    "platformNoVerificationDate": "የማረጋገጫ ቀን አልተመዘገበም",
    "platformReportProblem": "ችግር ሪፖርት ያድርጉ",
    "platformReportReasonPrompt": "ችግሩ ምንድን ነው? broken-link፣ wrong-country-info፣ closed-service ወይም other ይጻፉ",
    "platformReportDetailsPrompt": "ተጨማሪ ዝርዝር (የግል መረጃ አያካትቱ)",
    "platformReportThanks": "እናመሰግናለን። ሪፖርትዎ ለግምገማ ተልኳል።",
    "platformReportFailed": "ሪፖርቱን መላክ አልተቻለም",
    "platformCountryStatus": "የተመረጠው ሀገር: {country}። {count} መድረኮች የተረጋገጡ የሀገር መዝገቦች አሏቸው። ሌሎቹ አልተረጋገጡም ወይም ላይገኙ ይችላሉ።",
    "platformChooseCountry": "የተረጋገጡ የሀገር መዝገቦች ያሏቸውን መድረኮች ለማጣራት ሀገር ይምረጡ። ያልታወቀ ብቁነት ዓለም አቀፍ መገኘት አይደለም።",
    "platformResultsCount": "{total} የማውጫ ግቤቶች · {confirmed} የተረጋገጡ የብቁነት መዝገቦች",
    "platformSendingReview": "ለግምገማ በመላክ ላይ…",
    "platformSuggestionQueued": "እናመሰግናለን። ሀሳብዎ ለግምገማ ተልኳል፤ ከመጽደቁ በፊት በይፋ አይታይም።",
    "platformSuggestionFailed": "ሀሳብዎን ማስገባት አልተቻለም።",
    "platformDirectoryFailed": "ማውጫውን መጫን አልተቻለም። ቆይተው ይሞክሩ።"
  },
  "ha": {
    "platformStatusConfirmed": "An tabbatar da cancantar ƙasa",
    "platformStatusLimited": "Samuwar ta takaita",
    "platformStatusReview": "Ana buƙatar tantancewa",
    "platformStatusUnknown": "Ba a san cancanta ba",
    "platformStatusClosed": "An rufe",
    "platformEligibilityListed": "An jera don {country} · duba sharuddan mai bayarwa",
    "platformEligibilityUnknown": "Ba a tabbatar da cancanta a {country} ba",
    "platformEligibilityNoCountry": "Ba a tabbatar da cancantar ƙasa ba",
    "platformLastChecked": "Dubawa ta ƙarshe",
    "platformNoVerificationDate": "Ba a rubuta ranar tantancewa ba",
    "platformReportProblem": "Kai rahoton matsala",
    "platformReportReasonPrompt": "Mene ne matsalar? Shigar da: broken-link, wrong-country-info, closed-service ko other",
    "platformReportDetailsPrompt": "Ƙarin bayani na zaɓi (kada ka saka bayanan sirri)",
    "platformReportThanks": "Na gode. An aika rahotonka domin dubawa.",
    "platformReportFailed": "Ba a iya aika rahoton ba",
    "platformCountryStatus": "Ƙasar da aka zaɓa: {country}. Dandamali {count} suna da bayanan ƙasa da aka tabbatar. Sauran ba a tantance su ba ko ba sa samuwa.",
    "platformChooseCountry": "Zaɓi ƙasa domin tace dandamalin da aka tabbatar. Ba a ɗaukar cancantar da ba a sani ba a matsayin samuwa a duniya.",
    "platformResultsCount": "Shigarwar kundin {total} · {confirmed} da aka tabbatar",
    "platformSendingReview": "Ana aikawa domin dubawa…",
    "platformSuggestionQueued": "Na gode. Shawararka tana jiran dubawa kuma ba za ta bayyana a fili ba sai an amince.",
    "platformSuggestionFailed": "Ba a iya aika shawarar ba.",
    "platformDirectoryFailed": "Ba a iya loda kundin ba. Sake gwadawa daga baya."
  },
  "yo": {
    "platformStatusConfirmed": "A ti jẹ́rìí ìbámu orílẹ̀-èdè",
    "platformStatusLimited": "Wíwà rẹ̀ ní ààlà",
    "platformStatusReview": "Ó nílò ìjẹ́rìí",
    "platformStatusUnknown": "Ìbámu kò mọ̀",
    "platformStatusClosed": "Ti pa",
    "platformEligibilityListed": "A ṣe àkójọ fún {country} · ṣàyẹ̀wò àdéhùn olùpèsè",
    "platformEligibilityUnknown": "A kò jẹ́rìí ìbámu fún {country}",
    "platformEligibilityNoCountry": "A kò jẹ́rìí ìbámu orílẹ̀-èdè",
    "platformLastChecked": "Ìgbà tí a ṣàyẹ̀wò kẹ́yìn",
    "platformNoVerificationDate": "A kò kọ ọjọ́ ìjẹ́rìí sílẹ̀",
    "platformReportProblem": "Jabọ ìṣòro",
    "platformReportReasonPrompt": "Kí ni ìṣòro náà? Tẹ: broken-link, wrong-country-info, closed-service tàbí other",
    "platformReportDetailsPrompt": "Àlàyé àfikún (má ṣe fi ìsọfúnni ara ẹni sí i)",
    "platformReportThanks": "O ṣeun. A ti fi ìròyìn rẹ ránṣẹ́ fún àyẹ̀wò.",
    "platformReportFailed": "A kò lè fi ìròyìn náà ránṣẹ́",
    "platformCountryStatus": "Orílẹ̀-èdè tí a yan: {country}. Pẹpẹ {count} ní àkọsílẹ̀ orílẹ̀-èdè tí a jẹ́rìí. A kò tíì ṣàyẹ̀wò àwọn yòókù tàbí wọ́n lè má sí.",
    "platformChooseCountry": "Yan orílẹ̀-èdè láti ṣe àlẹ̀mọ́ àwọn pẹpẹ tó ní àkọsílẹ̀ tí a jẹ́rìí. Ìbámu tí a kò mọ̀ kì í ṣe wíwà káàkiri ayé.",
    "platformResultsCount": "Àkọsílẹ̀ {total} · {confirmed} tí a jẹ́rìí",
    "platformSendingReview": "A ń fi ránṣẹ́ fún àyẹ̀wò…",
    "platformSuggestionQueued": "O ṣeun. Àbá rẹ wà lórí àkójọ àyẹ̀wò, kò sì ní hàn gbangba títí a fi fọwọ́ sí i.",
    "platformSuggestionFailed": "A kò lè fi àbá rẹ ránṣẹ́.",
    "platformDirectoryFailed": "A kò lè ṣí àkójọ náà. Gbìyànjú lẹ́yìn náà."
  },
  "rw": {
    "platformStatusConfirmed": "Ibisabwa mu gihugu byagenzuwe",
    "platformStatusLimited": "Kuboneka ni guke",
    "platformStatusReview": "Hakenewe igenzura",
    "platformStatusUnknown": "Ibisabwa ntibizwi",
    "platformStatusClosed": "Byarafunzwe",
    "platformEligibilityListed": "Byashyizwe ku rutonde rwa {country} · genzura ibisabwa n’utanga serivisi",
    "platformEligibilityUnknown": "Ibisabwa muri {country} ntibyemejwe",
    "platformEligibilityNoCountry": "Ibisabwa mu gihugu ntibyemejwe",
    "platformLastChecked": "Byagenzuwe bwa nyuma",
    "platformNoVerificationDate": "Nta tariki y’igenzura yanditswe",
    "platformReportProblem": "Tanga raporo y’ikibazo",
    "platformReportReasonPrompt": "Ikibazo ni ikihe? Andika: broken-link, wrong-country-info, closed-service cyangwa other",
    "platformReportDetailsPrompt": "Andi makuru ku bushake (ntushyiremo amakuru bwite)",
    "platformReportThanks": "Urakoze. Raporo yawe yoherejwe ngo isuzumwe.",
    "platformReportFailed": "Raporo ntiyoherejwe",
    "platformCountryStatus": "Igihugu cyatoranyijwe: {country}. Imbuga {count} zifite amakuru y’igihugu yemejwe. Izindi ntizagenzuwe cyangwa ntizishobora kuboneka.",
    "platformChooseCountry": "Hitamo igihugu kugira ngo ushakishe imbuga zifite amakuru yemejwe. Ibisabwa bitazwi ntibivuga ko biboneka ku isi hose.",
    "platformResultsCount": "Inyandiko {total} · {confirmed} zifite ibisabwa byemejwe",
    "platformSendingReview": "Birimo koherezwa ngo bisuzumwe…",
    "platformSuggestionQueued": "Urakoze. Igitekerezo cyawe kiri ku rutonde rwo gusuzumwa kandi ntikizagaragara mbere yo kwemezwa.",
    "platformSuggestionFailed": "Igitekerezo cyawe nticyoherejwe.",
    "platformDirectoryFailed": "Urutonde ntirwashoboye gufunguka. Ongera ugerageze nyuma."
  },
  "so": {
    "platformStatusConfirmed": "U-qalmitaanka dalka waa la xaqiijiyey",
    "platformStatusLimited": "Helitaan xaddidan",
    "platformStatusReview": "Xaqiijin ayaa loo baahan yahay",
    "platformStatusUnknown": "U-qalmitaan lama yaqaan",
    "platformStatusClosed": "Waa xiran yahay",
    "platformEligibilityListed": "Waxaa lagu qoray {country} · hubi shuruudaha bixiyaha",
    "platformEligibilityUnknown": "U-qalmitaanka {country} lama xaqiijin",
    "platformEligibilityNoCountry": "U-qalmitaanka dalka lama xaqiijin",
    "platformLastChecked": "Markii ugu dambeysay la hubiyey",
    "platformNoVerificationDate": "Taariikh xaqiijin lama diiwaangelin",
    "platformReportProblem": "Soo sheeg dhibaato",
    "platformReportReasonPrompt": "Waa maxay dhibaatadu? Geli: broken-link, wrong-country-info, closed-service ama other",
    "platformReportDetailsPrompt": "Faahfaahin ikhtiyaari ah (ha gelin xog shakhsiyeed)",
    "platformReportThanks": "Mahadsanid. Warbixintaada waxaa loo diray dib-u-eegis.",
    "platformReportFailed": "Warbixinta lama diri karin",
    "platformCountryStatus": "Dalka la doortay: {country}. {count} madal ayaa leh diiwaanno dal oo la xaqiijiyey. Kuwa kale lama hubin ama lama heli karo.",
    "platformChooseCountry": "Dooro dal si aad u shaandhayso madalaha leh diiwaanno la xaqiijiyey. U-qalmitaan aan la aqoon looma qaato helitaan caalami ah.",
    "platformResultsCount": "{total} gelin tusmo ah · {confirmed} leh diiwaanno la xaqiijiyey",
    "platformSendingReview": "Waxaa loo dirayaa dib-u-eegis…",
    "platformSuggestionQueued": "Mahadsanid. Soo jeedintaada ayaa sugaysa dib-u-eegis mana muuqan doonto ilaa la ansixiyo.",
    "platformSuggestionFailed": "Soo jeedintaada lama gudbin karin.",
    "platformDirectoryFailed": "Tusmada lama soo rari karin. Mar kale isku day goor dambe."
  }
};
for(const [code,words] of Object.entries(NH_PLATFORM_WORDS))Object.assign(NH_UI[code],words);

const NH_COUNTRY_NOTE_WORDS={
  "en": {
    "officialCountrySourcesNote": "Official sources are listed first. These are government agencies or government-backed public employment and recruitment services.",
    "noOfficialCountryPortal": "No country-specific official employment portal has been confirmed in this directory yet. The links below are discovery searches, not verified government portals."
  },
  "sw": {
    "officialCountrySourcesNote": "Vyanzo rasmi vimeorodheshwa kwanza. Hivi ni mashirika ya serikali au huduma za ajira na uajiri zinazoungwa mkono na serikali.",
    "noOfficialCountryPortal": "Bado hakuna tovuti rasmi ya ajira ya nchi hii iliyothibitishwa katika saraka hii. Viungo vilivyo hapa chini ni utafutaji wa kugundua tovuti, si tovuti za serikali zilizothibitishwa."
  },
  "fr": {
    "officialCountrySourcesNote": "Les sources officielles sont présentées en premier. Il s’agit d’organismes publics ou de services de l’emploi et du recrutement soutenus par l’État.",
    "noOfficialCountryPortal": "Aucun portail officiel d’emploi propre à ce pays n’a encore été confirmé dans cet annuaire. Les liens ci-dessous sont des recherches exploratoires, pas des portails gouvernementaux vérifiés."
  },
  "de": {
    "officialCountrySourcesNote": "Offizielle Quellen stehen zuerst. Dazu gehören Behörden und staatlich unterstützte Arbeits- und Vermittlungsdienste.",
    "noOfficialCountryPortal": "Für dieses Land wurde hier noch kein offizielles Beschäftigungsportal bestätigt. Die folgenden Links sind Suchanfragen und keine verifizierten Regierungsportale."
  },
  "es": {
    "officialCountrySourcesNote": "Las fuentes oficiales aparecen primero. Son organismos públicos o servicios de empleo y contratación respaldados por el gobierno.",
    "noOfficialCountryPortal": "Todavía no se ha confirmado un portal oficial de empleo específico de este país. Los enlaces siguientes son búsquedas exploratorias, no portales gubernamentales verificados."
  },
  "pt": {
    "officialCountrySourcesNote": "As fontes oficiais aparecem primeiro. São organismos públicos ou serviços de emprego e recrutamento apoiados pelo governo.",
    "noOfficialCountryPortal": "Ainda não foi confirmado neste diretório um portal oficial de emprego específico deste país. Os links abaixo são pesquisas exploratórias, não portais governamentais verificados."
  },
  "ar": {
    "officialCountrySourcesNote": "تُعرض المصادر الرسمية أولًا. وهي جهات حكومية أو خدمات توظيف واستقدام مدعومة من الحكومة.",
    "noOfficialCountryPortal": "لم يتم حتى الآن تأكيد بوابة توظيف حكومية خاصة بهذا البلد في الدليل. الروابط أدناه عمليات بحث استكشافية وليست بوابات حكومية تم التحقق منها."
  },
  "hi": {
    "officialCountrySourcesNote": "आधिकारिक स्रोत पहले दिखाए जाते हैं। इनमें सरकारी एजेंसियाँ और सरकार-समर्थित रोजगार सेवाएँ शामिल हैं।",
    "noOfficialCountryPortal": "इस निर्देशिका में अभी इस देश का कोई आधिकारिक रोजगार पोर्टल सत्यापित नहीं हुआ है। नीचे दिए गए लिंक खोज परिणाम हैं, सत्यापित सरकारी पोर्टल नहीं।"
  },
  "zh": {
    "officialCountrySourcesNote": "官方来源优先列出，包括政府机构及政府支持的公共就业和招聘服务。",
    "noOfficialCountryPortal": "此目录尚未确认该国的官方就业门户。以下链接为探索性搜索，并非已核实的政府门户。"
  },
  "bn": {
    "officialCountrySourcesNote": "সরকারি উৎসগুলো আগে দেখানো হয়েছে। এগুলো সরকারি সংস্থা বা সরকার-সমর্থিত কর্মসংস্থান ও নিয়োগ সেবা।",
    "noOfficialCountryPortal": "এই ডিরেক্টরিতে এখনো এই দেশের কোনো সরকারি চাকরির পোর্টাল নিশ্চিত করা যায়নি। নিচের লিংকগুলো অনুসন্ধানের জন্য, যাচাইকৃত সরকারি পোর্টাল নয়।"
  },
  "ur": {
    "officialCountrySourcesNote": "سرکاری ذرائع پہلے درج ہیں۔ ان میں حکومتی ادارے اور حکومت کی معاونت یافتہ عوامی روزگار و بھرتی خدمات شامل ہیں۔",
    "noOfficialCountryPortal": "اس ڈائریکٹری میں ابھی اس ملک کا کوئی سرکاری ملازمت پورٹل تصدیق شدہ نہیں۔ نیچے دیے گئے روابط تلاش کے لیے ہیں، تصدیق شدہ سرکاری پورٹل نہیں۔"
  },
  "am": {
    "officialCountrySourcesNote": "ኦፊሴላዊ ምንጮች በመጀመሪያ ተዘርዝረዋል። እነዚህ የመንግሥት ተቋማት ወይም በመንግሥት የሚደገፉ የሥራ አገልግሎቶች ናቸው።",
    "noOfficialCountryPortal": "በዚህ ማውጫ ውስጥ ለዚህ ሀገር የተረጋገጠ ኦፊሴላዊ የሥራ መግቢያ ገና የለም። ከታች ያሉት አገናኞች የፍለጋ ውጤቶች ናቸው፣ የተረጋገጡ የመንግሥት መግቢያዎች አይደሉም።"
  },
  "ha": {
    "officialCountrySourcesNote": "An jera hanyoyin hukuma da farko. Waɗannan hukumomin gwamnati ne ko hidimomin aikin jama’a da gwamnati ke tallafawa.",
    "noOfficialCountryPortal": "Ba a tabbatar da shafin aikin gwamnati na wannan ƙasa a wannan kundin ba tukuna. Hanyoyin da ke ƙasa bincike ne, ba shafukan gwamnati da aka tantance ba."
  },
  "yo": {
    "officialCountrySourcesNote": "A kọ́kọ́ fi àwọn orísun òfin hàn. Àwọn wọ̀nyí ni ilé-iṣẹ́ ìjọba tàbí iṣẹ́ ìgbaniṣẹ́ tí ìjọba ń ṣe àtìlẹ́yìn fún.",
    "noOfficialCountryPortal": "A kò tíì jẹ́rìí ojúlé iṣẹ́ ìjọba pàtó fún orílẹ̀-èdè yìí nínú àkójọ yìí. Àwọn ìjápọ̀ tó wà ní ìsàlẹ̀ jẹ́ ìwádìí, kì í ṣe ojúlé ìjọba tí a ti jẹ́rìí."
  },
  "rw": {
    "officialCountrySourcesNote": "Amasoko yemewe ashyirwa imbere. Ni inzego za leta cyangwa serivisi z’akazi n’ishakisha abakozi zishyigikiwe na leta.",
    "noOfficialCountryPortal": "Nta rubuga rwa leta rwemewe rw’akazi rw’iki gihugu ruremejwe muri uru rutonde. Imiyoboro iri hepfo ni iyo gushakisha, si imbuga za leta zemejwe."
  },
  "so": {
    "officialCountrySourcesNote": "Ilaha rasmiga ah ayaa marka hore la taxay. Waa hay’ado dowladeed ama adeegyo shaqo iyo shaqaaleysiin oo dowladdu taageerto.",
    "noOfficialCountryPortal": "Tusmadan weli laguma xaqiijin bog shaqo oo rasmi ah oo dalkaas u gaar ah. Xiriirrada hoose waa raadisyo sahamin ah, ma aha bogag dowladeed oo la xaqiijiyey."
  }
};
for(const [code,words] of Object.entries(NH_COUNTRY_NOTE_WORDS))Object.assign(NH_UI[code],words);

const NH_FILTER_ALL_WORDS={
  "en": {
    "allOpportunityTypes": "All opportunity types",
    "allRegions": "All regions",
    "allPlatformTypes": "All platform types",
    "allStatuses": "All statuses",
    "allCategories": "All categories"
  },
  "sw": {
    "allOpportunityTypes": "Aina zote za fursa",
    "allRegions": "Maeneo yote",
    "allPlatformTypes": "Aina zote za majukwaa",
    "allStatuses": "Hali zote",
    "allCategories": "Makundi yote"
  },
  "fr": {
    "allOpportunityTypes": "Tous les types d’opportunités",
    "allRegions": "Toutes les régions",
    "allPlatformTypes": "Tous les types de plateformes",
    "allStatuses": "Tous les statuts",
    "allCategories": "Toutes les catégories"
  },
  "de": {
    "allOpportunityTypes": "Alle Opportunity-Arten",
    "allRegions": "Alle Regionen",
    "allPlatformTypes": "Alle Plattformtypen",
    "allStatuses": "Alle Status",
    "allCategories": "Alle Kategorien"
  },
  "es": {
    "allOpportunityTypes": "Todos los tipos de oportunidades",
    "allRegions": "Todas las regiones",
    "allPlatformTypes": "Todos los tipos de plataforma",
    "allStatuses": "Todos los estados",
    "allCategories": "Todas las categorías"
  },
  "pt": {
    "allOpportunityTypes": "Todos os tipos de oportunidade",
    "allRegions": "Todas as regiões",
    "allPlatformTypes": "Todos os tipos de plataforma",
    "allStatuses": "Todos os estados",
    "allCategories": "Todas as categorias"
  },
  "ar": {
    "allOpportunityTypes": "جميع أنواع الفرص",
    "allRegions": "جميع المناطق",
    "allPlatformTypes": "جميع أنواع المنصات",
    "allStatuses": "جميع الحالات",
    "allCategories": "جميع الفئات"
  },
  "hi": {
    "allOpportunityTypes": "सभी अवसर प्रकार",
    "allRegions": "सभी क्षेत्र",
    "allPlatformTypes": "सभी प्लेटफ़ॉर्म प्रकार",
    "allStatuses": "सभी स्थितियाँ",
    "allCategories": "सभी श्रेणियाँ"
  },
  "zh": {
    "allOpportunityTypes": "所有机会类型",
    "allRegions": "所有地区",
    "allPlatformTypes": "所有平台类型",
    "allStatuses": "所有状态",
    "allCategories": "所有类别"
  },
  "bn": {
    "allOpportunityTypes": "সব ধরনের সুযোগ",
    "allRegions": "সব অঞ্চল",
    "allPlatformTypes": "সব প্ল্যাটফর্মের ধরন",
    "allStatuses": "সব অবস্থা",
    "allCategories": "সব বিভাগ"
  },
  "ur": {
    "allOpportunityTypes": "تمام اقسام کے مواقع",
    "allRegions": "تمام خطے",
    "allPlatformTypes": "تمام پلیٹ فارم اقسام",
    "allStatuses": "تمام حالتیں",
    "allCategories": "تمام زمرے"
  },
  "am": {
    "allOpportunityTypes": "ሁሉም የእድል አይነቶች",
    "allRegions": "ሁሉም ክልሎች",
    "allPlatformTypes": "ሁሉም የመድረክ አይነቶች",
    "allStatuses": "ሁሉም ሁኔታዎች",
    "allCategories": "ሁሉም ምድቦች"
  },
  "ha": {
    "allOpportunityTypes": "Duk nau’in damarmaki",
    "allRegions": "Duk yankuna",
    "allPlatformTypes": "Duk nau’in dandamali",
    "allStatuses": "Duk yanayi",
    "allCategories": "Duk rukunai"
  },
  "yo": {
    "allOpportunityTypes": "Gbogbo irú àǹfààní",
    "allRegions": "Gbogbo agbègbè",
    "allPlatformTypes": "Gbogbo irú pẹpẹ",
    "allStatuses": "Gbogbo ipò",
    "allCategories": "Gbogbo ẹ̀ka"
  },
  "rw": {
    "allOpportunityTypes": "Ubwoko bw’amahirwe bwose",
    "allRegions": "Uturere twose",
    "allPlatformTypes": "Ubwoko bw’imbuga bwose",
    "allStatuses": "Imiterere yose",
    "allCategories": "Ibyiciro byose"
  },
  "so": {
    "allOpportunityTypes": "Dhammaan noocyada fursadaha",
    "allRegions": "Dhammaan gobollada",
    "allPlatformTypes": "Dhammaan noocyada madalaha",
    "allStatuses": "Dhammaan xaaladaha",
    "allCategories": "Dhammaan qaybaha"
  }
};
for(const [code,words] of Object.entries(NH_FILTER_ALL_WORDS))Object.assign(NH_UI[code],words);

const NH_POST_FORM_EXTRA_WORDS={
  "en": {
    "neighbourhood": "Estate / neighbourhood",
    "neighbourhoodPlaceholder": "Area or neighbourhood",
    "occupationPlaceholder": "Cleaner, gardener, cyber attendant, house help, driver",
    "jobDescriptionPlaceholder": "Describe the tasks, schedule, useful skills and expected start date.",
    "payExample": "KES 1,500 per day",
    "phoneCall": "Phone call",
    "applicationLink": "Application link"
  },
  "sw": {
    "neighbourhood": "Mtaa / kitongoji",
    "neighbourhoodPlaceholder": "Eneo au kitongoji",
    "occupationPlaceholder": "Msafishaji, mtunza bustani, mhudumu wa cyber, msaidizi wa nyumbani, dereva",
    "jobDescriptionPlaceholder": "Eleza kazi, ratiba, ujuzi unaohitajika na tarehe ya kuanza.",
    "payExample": "KES 1,500 kwa siku",
    "phoneCall": "Simu",
    "applicationLink": "Kiungo cha maombi"
  },
  "fr": {
    "neighbourhood": "Quartier",
    "neighbourhoodPlaceholder": "Zone ou quartier",
    "occupationPlaceholder": "Agent d’entretien, jardinier, assistant informatique, aide à domicile, chauffeur",
    "jobDescriptionPlaceholder": "Décrivez les tâches, les horaires, les compétences utiles et la date de début prévue.",
    "payExample": "KES 1 500 par jour",
    "phoneCall": "Appel téléphonique",
    "applicationLink": "Lien de candidature"
  },
  "de": {
    "neighbourhood": "Stadtteil / Wohngebiet",
    "neighbourhoodPlaceholder": "Gebiet oder Stadtteil",
    "occupationPlaceholder": "Reinigungskraft, Gärtner, Computerhilfe, Haushaltshilfe, Fahrer",
    "jobDescriptionPlaceholder": "Beschreiben Sie Aufgaben, Zeitplan, nützliche Fähigkeiten und den voraussichtlichen Starttermin.",
    "payExample": "KES 1.500 pro Tag",
    "phoneCall": "Telefonanruf",
    "applicationLink": "Bewerbungslink"
  },
  "es": {
    "neighbourhood": "Barrio / zona",
    "neighbourhoodPlaceholder": "Zona o barrio",
    "occupationPlaceholder": "Personal de limpieza, jardinero, asistente informático, ayuda doméstica, conductor",
    "jobDescriptionPlaceholder": "Describe las tareas, el horario, las habilidades útiles y la fecha prevista de inicio.",
    "payExample": "KES 1.500 al día",
    "phoneCall": "Llamada telefónica",
    "applicationLink": "Enlace de solicitud"
  },
  "pt": {
    "neighbourhood": "Bairro / zona",
    "neighbourhoodPlaceholder": "Zona ou bairro",
    "occupationPlaceholder": "Profissional de limpeza, jardineiro, assistente informático, apoio doméstico, motorista",
    "jobDescriptionPlaceholder": "Descreva as tarefas, o horário, as competências úteis e a data prevista de início.",
    "payExample": "KES 1.500 por dia",
    "phoneCall": "Chamada telefónica",
    "applicationLink": "Link de candidatura"
  },
  "ar": {
    "neighbourhood": "الحي / المنطقة",
    "neighbourhoodPlaceholder": "المنطقة أو الحي",
    "occupationPlaceholder": "عامل نظافة، بستاني، مساعد حاسوب، مساعد منزلي، سائق",
    "jobDescriptionPlaceholder": "صف المهام والجدول والمهارات المفيدة وتاريخ البدء المتوقع.",
    "payExample": "1,500 شلن كيني يوميًا",
    "phoneCall": "مكالمة هاتفية",
    "applicationLink": "رابط التقديم"
  },
  "hi": {
    "neighbourhood": "मोहल्ला / क्षेत्र",
    "neighbourhoodPlaceholder": "क्षेत्र या मोहल्ला",
    "occupationPlaceholder": "सफाईकर्मी, माली, कंप्यूटर सहायक, घरेलू सहायक, चालक",
    "jobDescriptionPlaceholder": "काम, समय-सारणी, उपयोगी कौशल और अपेक्षित प्रारंभ तिथि बताएँ।",
    "payExample": "KES 1,500 प्रतिदिन",
    "phoneCall": "फ़ोन कॉल",
    "applicationLink": "आवेदन लिंक"
  },
  "zh": {
    "neighbourhood": "社区 / 街区",
    "neighbourhoodPlaceholder": "区域或社区",
    "occupationPlaceholder": "清洁工、园丁、电脑服务员、家政帮工、司机",
    "jobDescriptionPlaceholder": "请描述工作任务、时间安排、所需技能和预计开始日期。",
    "payExample": "每天 1,500 肯尼亚先令",
    "phoneCall": "电话联系",
    "applicationLink": "申请链接"
  },
  "bn": {
    "neighbourhood": "এলাকা / পাড়া",
    "neighbourhoodPlaceholder": "এলাকা বা পাড়া",
    "occupationPlaceholder": "পরিচ্ছন্নতাকর্মী, মালী, কম্পিউটার সহকারী, গৃহসহায়ক, চালক",
    "jobDescriptionPlaceholder": "কাজের বিবরণ, সময়সূচি, প্রয়োজনীয় দক্ষতা ও সম্ভাব্য শুরুর তারিখ লিখুন।",
    "payExample": "প্রতিদিন KES 1,500",
    "phoneCall": "ফোন কল",
    "applicationLink": "আবেদনের লিংক"
  },
  "ur": {
    "neighbourhood": "علاقہ / محلہ",
    "neighbourhoodPlaceholder": "علاقہ یا محلہ",
    "occupationPlaceholder": "صفائی کرنے والا، مالی، کمپیوٹر معاون، گھریلو مددگار، ڈرائیور",
    "jobDescriptionPlaceholder": "کام، اوقات، مفید مہارتیں اور متوقع آغاز کی تاریخ بیان کریں۔",
    "payExample": "روزانہ KES 1,500",
    "phoneCall": "فون کال",
    "applicationLink": "درخواست کا لنک"
  },
  "am": {
    "neighbourhood": "ሰፈር / አካባቢ",
    "neighbourhoodPlaceholder": "አካባቢ ወይም ሰፈር",
    "occupationPlaceholder": "ጽዳት ሠራተኛ፣ አትክልተኛ፣ የኮምፒውተር ረዳት፣ የቤት ረዳት፣ ሾፌር",
    "jobDescriptionPlaceholder": "ተግባራትን፣ የሥራ ሰዓትን፣ አስፈላጊ ክህሎቶችንና የሚጀምርበትን ቀን ይግለጹ።",
    "payExample": "KES 1,500 በቀን",
    "phoneCall": "የስልክ ጥሪ",
    "applicationLink": "የማመልከቻ አገናኝ"
  },
  "ha": {
    "neighbourhood": "Unguwa / yanki",
    "neighbourhoodPlaceholder": "Yanki ko unguwa",
    "occupationPlaceholder": "Mai tsaftacewa, mai lambu, mai taimakon kwamfuta, mai taimakon gida, direba",
    "jobDescriptionPlaceholder": "Bayyana ayyukan, jadawali, ƙwarewar da ake buƙata da ranar farawa.",
    "payExample": "KES 1,500 a rana",
    "phoneCall": "Kiran waya",
    "applicationLink": "Hanyar neman aiki"
  },
  "yo": {
    "neighbourhood": "Àdúgbò / agbègbè",
    "neighbourhoodPlaceholder": "Agbègbè tàbí àdúgbò",
    "occupationPlaceholder": "Olùmọ́tótó, olùtọ́jú ọgbà, olùrànlọ́wọ́ kọ̀mpútà, olùrànlọ́wọ́ ilé, awakọ̀",
    "jobDescriptionPlaceholder": "Ṣàlàyé iṣẹ́ náà, àkókò iṣẹ́, ọgbọ́n tó yẹ àti ọjọ́ tí iṣẹ́ yóò bẹ̀rẹ̀.",
    "payExample": "KES 1,500 lójoojúmọ́",
    "phoneCall": "Ìpè fóònù",
    "applicationLink": "Ìjápọ̀ ìbéèrè iṣẹ́"
  },
  "rw": {
    "neighbourhood": "Umudugudu / agace",
    "neighbourhoodPlaceholder": "Agace cyangwa umudugudu",
    "occupationPlaceholder": "Umunyasukura, umurimyi, umufasha wa mudasobwa, umufasha wo mu rugo, umushoferi",
    "jobDescriptionPlaceholder": "Sobanura imirimo, gahunda, ubumenyi bukenewe n’itariki uteganya gutangiriraho.",
    "payExample": "KES 1.500 ku munsi",
    "phoneCall": "Guhamagara kuri telefoni",
    "applicationLink": "Ihuza ryo gusaba akazi"
  },
  "so": {
    "neighbourhood": "Xaafad / deegaan",
    "neighbourhoodPlaceholder": "Goob ama xaafad",
    "occupationPlaceholder": "Nadaafadle, beeraley, kaaliye kombiyuutar, caawiye guri, darawal",
    "jobDescriptionPlaceholder": "Sharax hawlaha, jadwalka, xirfadaha loo baahan yahay iyo taariikhda la filayo in shaqadu bilaabato.",
    "payExample": "KES 1,500 maalintii",
    "phoneCall": "Wicitaan telefoon",
    "applicationLink": "Xiriirka codsiga"
  }
};
for(const [code,words] of Object.entries(NH_POST_FORM_EXTRA_WORDS))Object.assign(NH_UI[code],words);

const NH_EMAIL_WORDS={
  "en": {
    "email": "Email"
  },
  "sw": {
    "email": "Barua pepe"
  },
  "fr": {
    "email": "E-mail"
  },
  "de": {
    "email": "E-Mail"
  },
  "es": {
    "email": "Correo electrónico"
  },
  "pt": {
    "email": "E-mail"
  },
  "ar": {
    "email": "البريد الإلكتروني"
  },
  "hi": {
    "email": "ईमेल"
  },
  "zh": {
    "email": "电子邮件"
  },
  "bn": {
    "email": "ইমেইল"
  },
  "ur": {
    "email": "ای میل"
  },
  "am": {
    "email": "ኢሜይል"
  },
  "ha": {
    "email": "Imel"
  },
  "yo": {
    "email": "Ímeèlì"
  },
  "rw": {
    "email": "Imeyili"
  },
  "so": {
    "email": "Iimayl"
  }
};
for(const [code,words] of Object.entries(NH_EMAIL_WORDS))Object.assign(NH_UI[code],words);

const NH_DETAIL_ERROR_WORDS={
  "en": {
    "detailLoadError": "We could not load this job. Check your connection and try again."
  },
  "sw": {
    "detailLoadError": "Hatukuweza kupakia kazi hii. Angalia muunganisho wako kisha ujaribu tena."
  },
  "fr": {
    "detailLoadError": "Impossible de charger cette offre. Vérifiez votre connexion et réessayez."
  },
  "de": {
    "detailLoadError": "Diese Stelle konnte nicht geladen werden. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut."
  },
  "es": {
    "detailLoadError": "No se pudo cargar este empleo. Comprueba tu conexión e inténtalo de nuevo."
  },
  "pt": {
    "detailLoadError": "Não foi possível carregar esta vaga. Verifique a ligação e tente novamente."
  },
  "ar": {
    "detailLoadError": "تعذر تحميل هذه الوظيفة. تحقق من اتصالك وحاول مرة أخرى."
  },
  "hi": {
    "detailLoadError": "यह नौकरी लोड नहीं हो सकी। अपना कनेक्शन जाँचें और फिर प्रयास करें।"
  },
  "zh": {
    "detailLoadError": "无法加载此职位。请检查网络连接后重试。"
  },
  "bn": {
    "detailLoadError": "এই চাকরিটি লোড করা যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।"
  },
  "ur": {
    "detailLoadError": "یہ ملازمت لوڈ نہیں ہو سکی۔ اپنا کنکشن چیک کریں اور دوبارہ کوشش کریں۔"
  },
  "am": {
    "detailLoadError": "ይህን ሥራ መጫን አልተቻለም። ግንኙነትዎን ያረጋግጡና እንደገና ይሞክሩ።"
  },
  "ha": {
    "detailLoadError": "Ba a iya loda wannan aikin ba. Duba haɗin intanet ɗinka sannan sake gwadawa."
  },
  "yo": {
    "detailLoadError": "A kò lè gbé iṣẹ́ yìí wọlé. Ṣàyẹ̀wò ìsopọ̀ rẹ kí o sì tún gbìyànjú."
  },
  "rw": {
    "detailLoadError": "Ntitwashoboye gufungura aka kazi. Reba interineti yawe wongere ugerageze."
  },
  "so": {
    "detailLoadError": "Shaqadan lama soo rari karin. Hubi isku xirkaaga oo mar kale isku day."
  }
};
for(const [code,words] of Object.entries(NH_DETAIL_ERROR_WORDS))Object.assign(NH_UI[code],words);

const NH_EMPLOYER_FILTER_WORDS={
  "en": {
    "allIndustries": "All industries",
    "chooseEmployer": "Choose an employer",
    "searchVacancies": "Search vacancies",
    "vacancyFeedNote": "Employers without accessible public feeds remain linked to their official career pages.",
    "employerPages": "Employer pages"
  },
  "sw": {
    "allIndustries": "Sekta zote",
    "chooseEmployer": "Chagua mwajiri",
    "searchVacancies": "Tafuta nafasi za kazi",
    "vacancyFeedNote": "Waajiri wasio na mitiririko ya wazi ya nafasi bado wameunganishwa na kurasa zao rasmi za ajira.",
    "employerPages": "Kurasa za waajiri"
  },
  "fr": {
    "allIndustries": "Tous les secteurs",
    "chooseEmployer": "Choisir un employeur",
    "searchVacancies": "Rechercher des offres",
    "vacancyFeedNote": "Les employeurs sans flux public accessible restent liés à leurs pages carrière officielles.",
    "employerPages": "Pages des employeurs"
  },
  "de": {
    "allIndustries": "Alle Branchen",
    "chooseEmployer": "Arbeitgeber auswählen",
    "searchVacancies": "Stellen suchen",
    "vacancyFeedNote": "Arbeitgeber ohne zugängliche öffentliche Feeds bleiben mit ihren offiziellen Karriereseiten verlinkt.",
    "employerPages": "Arbeitgeberseiten"
  },
  "es": {
    "allIndustries": "Todos los sectores",
    "chooseEmployer": "Elegir un empleador",
    "searchVacancies": "Buscar vacantes",
    "vacancyFeedNote": "Los empleadores sin fuentes públicas accesibles siguen enlazados a sus páginas oficiales de empleo.",
    "employerPages": "Páginas de empleadores"
  },
  "pt": {
    "allIndustries": "Todos os setores",
    "chooseEmployer": "Escolher um empregador",
    "searchVacancies": "Pesquisar vagas",
    "vacancyFeedNote": "Os empregadores sem feeds públicos acessíveis continuam ligados às respetivas páginas oficiais de carreira.",
    "employerPages": "Páginas de empregadores"
  },
  "ar": {
    "allIndustries": "جميع القطاعات",
    "chooseEmployer": "اختر صاحب عمل",
    "searchVacancies": "ابحث عن الوظائف",
    "vacancyFeedNote": "يظل أصحاب العمل الذين لا يملكون مصادر عامة متاحة مرتبطين بصفحات التوظيف الرسمية الخاصة بهم.",
    "employerPages": "صفحات أصحاب العمل"
  },
  "hi": {
    "allIndustries": "सभी उद्योग",
    "chooseEmployer": "नियोक्ता चुनें",
    "searchVacancies": "रिक्तियाँ खोजें",
    "vacancyFeedNote": "जिन नियोक्ताओं के सार्वजनिक फ़ीड उपलब्ध नहीं हैं, उनके आधिकारिक करियर पेज के लिंक उपलब्ध रहेंगे।",
    "employerPages": "नियोक्ता पेज"
  },
  "zh": {
    "allIndustries": "所有行业",
    "chooseEmployer": "选择雇主",
    "searchVacancies": "搜索职位",
    "vacancyFeedNote": "没有可访问公开职位源的雇主仍会链接到其官方招聘页面。",
    "employerPages": "雇主页面"
  },
  "bn": {
    "allIndustries": "সব খাত",
    "chooseEmployer": "নিয়োগকর্তা বেছে নিন",
    "searchVacancies": "চাকরি খুঁজুন",
    "vacancyFeedNote": "যেসব নিয়োগকর্তার উন্মুক্ত ফিড নেই, তাদের অফিসিয়াল ক্যারিয়ার পেজের লিংক রাখা হয়েছে।",
    "employerPages": "নিয়োগকর্তার পেজ"
  },
  "ur": {
    "allIndustries": "تمام شعبے",
    "chooseEmployer": "آجر منتخب کریں",
    "searchVacancies": "ملازمتیں تلاش کریں",
    "vacancyFeedNote": "جن آجروں کی عوامی فیڈ دستیاب نہیں، ان کے سرکاری کیریئر صفحات کے روابط برقرار ہیں۔",
    "employerPages": "آجر کے صفحات"
  },
  "am": {
    "allIndustries": "ሁሉም ዘርፎች",
    "chooseEmployer": "አሰሪ ይምረጡ",
    "searchVacancies": "የሥራ ክፍት ቦታዎችን ይፈልጉ",
    "vacancyFeedNote": "የሚደረስባቸው የሕዝብ ምንጮች የሌላቸው አሰሪዎች ከኦፊሴላዊ የሥራ ገጾቻቸው ጋር ተያይዘው ይቆያሉ።",
    "employerPages": "የአሰሪ ገጾች"
  },
  "ha": {
    "allIndustries": "Duk fannoni",
    "chooseEmployer": "Zaɓi mai ɗaukar aiki",
    "searchVacancies": "Nemo guraben aiki",
    "vacancyFeedNote": "Masu ɗaukar aiki da ba su da bayanan jama’a masu samuwa suna nan da hanyoyin shafukan sana’arsu na hukuma.",
    "employerPages": "Shafukan masu ɗaukar aiki"
  },
  "yo": {
    "allIndustries": "Gbogbo ẹ̀ka iṣẹ́",
    "chooseEmployer": "Yan agbanisíṣẹ́",
    "searchVacancies": "Wá àwọn iṣẹ́ òfo",
    "vacancyFeedNote": "Àwọn agbanisíṣẹ́ tí kò ní orísun ìkéde gbangba ṣì ní ìjápọ̀ sí ojúlé iṣẹ́ òfin wọn.",
    "employerPages": "Àwọn ojúlé agbanisíṣẹ́"
  },
  "rw": {
    "allIndustries": "Inzego zose",
    "chooseEmployer": "Hitamo umukoresha",
    "searchVacancies": "Shakisha imyanya y’akazi",
    "vacancyFeedNote": "Abakoresha badafite amakuru rusange ashobora kugerwaho bakomeza kugira imiyoboro ijya ku mbuga zabo zemewe z’akazi.",
    "employerPages": "Imbuga z’abakoresha"
  },
  "so": {
    "allIndustries": "Dhammaan qaybaha",
    "chooseEmployer": "Dooro loo-shaqeeye",
    "searchVacancies": "Raadi shaqooyin bannaan",
    "vacancyFeedNote": "Loo-shaqeeyayaasha aan lahayn xog dadweyne oo la heli karo weli waxay ku xiran yihiin bogaggooda shaqo ee rasmiga ah.",
    "employerPages": "Bogagga loo-shaqeeyayaasha"
  }
};
for(const [code,words] of Object.entries(NH_EMPLOYER_FILTER_WORDS))Object.assign(NH_UI[code],words);

const NH_EMPLOYER_ACTION_WORDS={
  "en": {
    "whereWorkPrompt": "Where would you like to work?",
    "showingMarket": "Showing {market} and relevant wider-market employers",
    "showingGlobal": "Showing global opportunities",
    "memberDirectory": "View member directory",
    "regulatorRegister": "View regulator register",
    "emailRecruitment": "Email recruitment",
    "findMatchingJobs": "Find matching jobs"
  },
  "sw": {
    "whereWorkPrompt": "Ungependa kufanya kazi wapi?",
    "showingMarket": "Inaonyesha {market} na waajiri wengine wanaohusiana",
    "showingGlobal": "Inaonyesha fursa za kimataifa",
    "memberDirectory": "Tazama saraka ya wanachama",
    "regulatorRegister": "Tazama sajili ya mdhibiti",
    "emailRecruitment": "Tuma barua pepe kwa idara ya ajira",
    "findMatchingJobs": "Tafuta kazi zinazolingana"
  },
  "fr": {
    "whereWorkPrompt": "Où souhaitez-vous travailler ?",
    "showingMarket": "Affichage de {market} et des employeurs pertinents d’autres marchés",
    "showingGlobal": "Affichage des opportunités mondiales",
    "memberDirectory": "Voir le répertoire des membres",
    "regulatorRegister": "Voir le registre du régulateur",
    "emailRecruitment": "Écrire au service recrutement",
    "findMatchingJobs": "Trouver des offres correspondantes"
  },
  "de": {
    "whereWorkPrompt": "Wo möchten Sie arbeiten?",
    "showingMarket": "{market} und passende Arbeitgeber in weiteren Märkten werden angezeigt",
    "showingGlobal": "Globale Möglichkeiten werden angezeigt",
    "memberDirectory": "Mitgliederverzeichnis ansehen",
    "regulatorRegister": "Register der Aufsichtsbehörde ansehen",
    "emailRecruitment": "Personalabteilung kontaktieren",
    "findMatchingJobs": "Passende Stellen finden"
  },
  "es": {
    "whereWorkPrompt": "¿Dónde quieres trabajar?",
    "showingMarket": "Mostrando {market} y empleadores relevantes de otros mercados",
    "showingGlobal": "Mostrando oportunidades globales",
    "memberDirectory": "Ver directorio de miembros",
    "regulatorRegister": "Ver registro del regulador",
    "emailRecruitment": "Contactar con selección",
    "findMatchingJobs": "Buscar empleos relacionados"
  },
  "pt": {
    "whereWorkPrompt": "Onde pretende trabalhar?",
    "showingMarket": "A mostrar {market} e empregadores relevantes de outros mercados",
    "showingGlobal": "A mostrar oportunidades globais",
    "memberDirectory": "Ver diretório de membros",
    "regulatorRegister": "Ver registo do regulador",
    "emailRecruitment": "Enviar e-mail ao recrutamento",
    "findMatchingJobs": "Encontrar vagas relacionadas"
  },
  "ar": {
    "whereWorkPrompt": "أين ترغب في العمل؟",
    "showingMarket": "عرض {market} وأصحاب العمل المناسبين في الأسواق الأخرى",
    "showingGlobal": "عرض الفرص العالمية",
    "memberDirectory": "عرض دليل الأعضاء",
    "regulatorRegister": "عرض سجل الجهة التنظيمية",
    "emailRecruitment": "مراسلة قسم التوظيف",
    "findMatchingJobs": "البحث عن وظائف مطابقة"
  },
  "hi": {
    "whereWorkPrompt": "आप कहाँ काम करना चाहते हैं?",
    "showingMarket": "{market} और संबंधित व्यापक बाज़ारों के नियोक्ता दिखाए जा रहे हैं",
    "showingGlobal": "वैश्विक अवसर दिखाए जा रहे हैं",
    "memberDirectory": "सदस्य निर्देशिका देखें",
    "regulatorRegister": "नियामक रजिस्टर देखें",
    "emailRecruitment": "भर्ती विभाग को ईमेल करें",
    "findMatchingJobs": "मिलती-जुलती नौकरियाँ खोजें"
  },
  "zh": {
    "whereWorkPrompt": "您希望在哪里工作？",
    "showingMarket": "正在显示 {market} 及相关更广泛市场的雇主",
    "showingGlobal": "正在显示全球机会",
    "memberDirectory": "查看会员目录",
    "regulatorRegister": "查看监管机构登记册",
    "emailRecruitment": "联系招聘部门",
    "findMatchingJobs": "查找匹配职位"
  },
  "bn": {
    "whereWorkPrompt": "আপনি কোথায় কাজ করতে চান?",
    "showingMarket": "{market} এবং সংশ্লিষ্ট বৃহত্তর বাজারের নিয়োগকর্তা দেখানো হচ্ছে",
    "showingGlobal": "বৈশ্বিক সুযোগ দেখানো হচ্ছে",
    "memberDirectory": "সদস্য ডিরেক্টরি দেখুন",
    "regulatorRegister": "নিয়ন্ত্রক নিবন্ধন দেখুন",
    "emailRecruitment": "নিয়োগ বিভাগে ইমেইল করুন",
    "findMatchingJobs": "মিল আছে এমন চাকরি খুঁজুন"
  },
  "ur": {
    "whereWorkPrompt": "آپ کہاں کام کرنا چاہتے ہیں؟",
    "showingMarket": "{market} اور متعلقہ وسیع مارکیٹوں کے آجر دکھائے جا رہے ہیں",
    "showingGlobal": "عالمی مواقع دکھائے جا رہے ہیں",
    "memberDirectory": "اراکین کی ڈائریکٹری دیکھیں",
    "regulatorRegister": "ریگولیٹر کا رجسٹر دیکھیں",
    "emailRecruitment": "بھرتی کے شعبے کو ای میل کریں",
    "findMatchingJobs": "مماثل ملازمتیں تلاش کریں"
  },
  "am": {
    "whereWorkPrompt": "የት መሥራት ይፈልጋሉ?",
    "showingMarket": "{market} እና ተዛማጅ ሰፊ ገበያ አሰሪዎችን በማሳየት ላይ",
    "showingGlobal": "ዓለም አቀፍ እድሎችን በማሳየት ላይ",
    "memberDirectory": "የአባላት ማውጫን ይመልከቱ",
    "regulatorRegister": "የተቆጣጣሪ መዝገብን ይመልከቱ",
    "emailRecruitment": "ለቅጥር ክፍል ኢሜይል ይላኩ",
    "findMatchingJobs": "ተዛማጅ ሥራዎችን ያግኙ"
  },
  "ha": {
    "whereWorkPrompt": "A ina kake son yin aiki?",
    "showingMarket": "Ana nuna {market} da masu ɗaukar aiki na sauran kasuwanni masu dacewa",
    "showingGlobal": "Ana nuna damarmaki na duniya",
    "memberDirectory": "Duba jerin mambobi",
    "regulatorRegister": "Duba rajistar mai kula",
    "emailRecruitment": "Aika imel ga sashen daukar ma’aikata",
    "findMatchingJobs": "Nemo ayyukan da suka dace"
  },
  "yo": {
    "whereWorkPrompt": "Níbo ni o fẹ́ ṣiṣẹ́?",
    "showingMarket": "A ń fi {market} àti àwọn agbanisíṣẹ́ tó bá mu ní àwọn ọjà míì hàn",
    "showingGlobal": "A ń fi àǹfààní àgbáyé hàn",
    "memberDirectory": "Wo àkójọ ọmọ ẹgbẹ́",
    "regulatorRegister": "Wo àkọsílẹ̀ olùṣàkóso",
    "emailRecruitment": "Fi ímeèlì ránṣẹ́ sí ẹ̀ka ìgbaniṣẹ́",
    "findMatchingJobs": "Wá àwọn iṣẹ́ tó bá mu"
  },
  "rw": {
    "whereWorkPrompt": "Urashaka gukorera he?",
    "showingMarket": "Hagaragazwa {market} n’abakoresha bo mu yandi masoko ajyanye na byo",
    "showingGlobal": "Hagaragazwa amahirwe mpuzamahanga",
    "memberDirectory": "Reba urutonde rw’abanyamuryango",
    "regulatorRegister": "Reba igitabo cy’urwego rugenzura",
    "emailRecruitment": "Ohereza ubutumwa ku ishami rishinzwe abakozi",
    "findMatchingJobs": "Shakisha akazi kajyanye n’ibyo ushaka"
  },
  "so": {
    "whereWorkPrompt": "Xaggee ayaad rabtaa inaad ka shaqeyso?",
    "showingMarket": "Waxaa la muujinayaa {market} iyo loo-shaqeeyayaasha suuqyada kale ee la xiriira",
    "showingGlobal": "Waxaa la muujinayaa fursadaha caalamiga ah",
    "memberDirectory": "Eeg tusmada xubnaha",
    "regulatorRegister": "Eeg diiwaanka hay’adda nidaamisa",
    "emailRecruitment": "Email u dir qaybta shaqaaleysiinta",
    "findMatchingJobs": "Raadi shaqooyin ku habboon"
  }
};
for(const [code,words] of Object.entries(NH_EMPLOYER_ACTION_WORDS))Object.assign(NH_UI[code],words);

const NH_404_WORDS={
  "en": {
    "pageNotFoundTitle": "We could not find that page",
    "pageNotFoundDesc": "The link may be old or mistyped.",
    "goHome": "Go to the home page"
  },
  "sw": {
    "pageNotFoundTitle": "Hatukuweza kupata ukurasa huo",
    "pageNotFoundDesc": "Huenda kiungo ni cha zamani au kimeandikwa vibaya.",
    "goHome": "Nenda kwenye ukurasa wa mwanzo"
  },
  "fr": {
    "pageNotFoundTitle": "Cette page est introuvable",
    "pageNotFoundDesc": "Le lien est peut-être ancien ou mal saisi.",
    "goHome": "Aller à la page d’accueil"
  },
  "de": {
    "pageNotFoundTitle": "Diese Seite wurde nicht gefunden",
    "pageNotFoundDesc": "Der Link ist möglicherweise veraltet oder falsch eingegeben.",
    "goHome": "Zur Startseite"
  },
  "es": {
    "pageNotFoundTitle": "No encontramos esa página",
    "pageNotFoundDesc": "Es posible que el enlace sea antiguo o esté mal escrito.",
    "goHome": "Ir a la página de inicio"
  },
  "pt": {
    "pageNotFoundTitle": "Não foi possível encontrar esta página",
    "pageNotFoundDesc": "O link pode estar desatualizado ou mal escrito.",
    "goHome": "Ir para a página inicial"
  },
  "ar": {
    "pageNotFoundTitle": "تعذر العثور على هذه الصفحة",
    "pageNotFoundDesc": "قد يكون الرابط قديمًا أو مكتوبًا بشكل غير صحيح.",
    "goHome": "الانتقال إلى الصفحة الرئيسية"
  },
  "hi": {
    "pageNotFoundTitle": "यह पृष्ठ नहीं मिला",
    "pageNotFoundDesc": "लिंक पुराना हो सकता है या गलत लिखा गया हो सकता है।",
    "goHome": "होम पेज पर जाएँ"
  },
  "zh": {
    "pageNotFoundTitle": "找不到此页面",
    "pageNotFoundDesc": "链接可能已过期或输入有误。",
    "goHome": "返回首页"
  },
  "bn": {
    "pageNotFoundTitle": "এই পৃষ্ঠাটি পাওয়া যায়নি",
    "pageNotFoundDesc": "লিংকটি পুরোনো বা ভুল লেখা হতে পারে।",
    "goHome": "হোম পেজে যান"
  },
  "ur": {
    "pageNotFoundTitle": "یہ صفحہ نہیں ملا",
    "pageNotFoundDesc": "ممکن ہے لنک پرانا ہو یا غلط لکھا گیا ہو۔",
    "goHome": "ہوم پیج پر جائیں"
  },
  "am": {
    "pageNotFoundTitle": "ይህን ገጽ ማግኘት አልተቻለም",
    "pageNotFoundDesc": "አገናኙ ያረጀ ወይም በስህተት የተጻፈ ሊሆን ይችላል።",
    "goHome": "ወደ መነሻ ገጽ ይሂዱ"
  },
  "ha": {
    "pageNotFoundTitle": "Ba a sami wannan shafin ba",
    "pageNotFoundDesc": "Hanyar na iya zama tsohuwa ko an rubuta ta ba daidai ba.",
    "goHome": "Je zuwa shafin farko"
  },
  "yo": {
    "pageNotFoundTitle": "A kò rí ojú-ìwé yẹn",
    "pageNotFoundDesc": "Ìjápọ̀ náà lè ti di àtijọ́ tàbí a kọ ọ́ lọ́nà tí kò tọ́.",
    "goHome": "Lọ sí ojú-ìwé ìbẹ̀rẹ̀"
  },
  "rw": {
    "pageNotFoundTitle": "Ntabwo twabonye uru rubuga",
    "pageNotFoundDesc": "Ihuza rishobora kuba rishaje cyangwa ryanditswe nabi.",
    "goHome": "Jya ku rupapuro rw’ibanze"
  },
  "so": {
    "pageNotFoundTitle": "Boggan lama helin",
    "pageNotFoundDesc": "Xiriirku wuu duugoobay ama si khaldan ayaa loo qoray.",
    "goHome": "Tag bogga hore"
  }
};
for(const [code,words] of Object.entries(NH_404_WORDS))Object.assign(NH_UI[code],words);

const NH_PLATFORM_REPORT_UI_WORDS={
  "en": {
    "platformReportTitle": "Report an issue with this platform",
    "platformReportReasonLabel": "What is wrong with this platform?",
    "platformReportDetailsLabel": "Additional details (optional)",
    "platformReportSubmit": "Send report",
    "platformReportCancel": "Cancel",
    "reasonBrokenLink": "The link does not work",
    "reasonWrongCountry": "Country information is incorrect",
    "reasonClosedService": "The service is closed",
    "reasonOther": "Other"
  },
  "sw": {
    "platformReportTitle": "Ripoti tatizo kwenye jukwaa hili",
    "platformReportReasonLabel": "Tatizo la jukwaa hili ni nini?",
    "platformReportDetailsLabel": "Maelezo ya ziada (si lazima)",
    "platformReportSubmit": "Tuma ripoti",
    "platformReportCancel": "Ghairi",
    "reasonBrokenLink": "Kiungo hakifanyi kazi",
    "reasonWrongCountry": "Taarifa za nchi si sahihi",
    "reasonClosedService": "Huduma imefungwa",
    "reasonOther": "Nyingine"
  },
  "fr": {
    "platformReportTitle": "Signaler un problème sur cette plateforme",
    "platformReportReasonLabel": "Quel est le problème avec cette plateforme ?",
    "platformReportDetailsLabel": "Informations complémentaires (facultatif)",
    "platformReportSubmit": "Envoyer le signalement",
    "platformReportCancel": "Annuler",
    "reasonBrokenLink": "Le lien ne fonctionne pas",
    "reasonWrongCountry": "Les informations sur le pays sont incorrectes",
    "reasonClosedService": "Le service est fermé",
    "reasonOther": "Autre"
  },
  "de": {
    "platformReportTitle": "Problem mit dieser Plattform melden",
    "platformReportReasonLabel": "Was stimmt mit dieser Plattform nicht?",
    "platformReportDetailsLabel": "Weitere Angaben (optional)",
    "platformReportSubmit": "Meldung senden",
    "platformReportCancel": "Abbrechen",
    "reasonBrokenLink": "Der Link funktioniert nicht",
    "reasonWrongCountry": "Die Länderangaben sind falsch",
    "reasonClosedService": "Der Dienst ist geschlossen",
    "reasonOther": "Sonstiges"
  },
  "es": {
    "platformReportTitle": "Informar de un problema con esta plataforma",
    "platformReportReasonLabel": "¿Qué problema tiene esta plataforma?",
    "platformReportDetailsLabel": "Detalles adicionales (opcional)",
    "platformReportSubmit": "Enviar informe",
    "platformReportCancel": "Cancelar",
    "reasonBrokenLink": "El enlace no funciona",
    "reasonWrongCountry": "La información del país es incorrecta",
    "reasonClosedService": "El servicio está cerrado",
    "reasonOther": "Otro"
  },
  "pt": {
    "platformReportTitle": "Comunicar um problema nesta plataforma",
    "platformReportReasonLabel": "Qual é o problema desta plataforma?",
    "platformReportDetailsLabel": "Detalhes adicionais (opcional)",
    "platformReportSubmit": "Enviar relatório",
    "platformReportCancel": "Cancelar",
    "reasonBrokenLink": "O link não funciona",
    "reasonWrongCountry": "As informações do país estão incorretas",
    "reasonClosedService": "O serviço está encerrado",
    "reasonOther": "Outro"
  },
  "ar": {
    "platformReportTitle": "الإبلاغ عن مشكلة في هذه المنصة",
    "platformReportReasonLabel": "ما المشكلة في هذه المنصة؟",
    "platformReportDetailsLabel": "تفاصيل إضافية (اختياري)",
    "platformReportSubmit": "إرسال البلاغ",
    "platformReportCancel": "إلغاء",
    "reasonBrokenLink": "الرابط لا يعمل",
    "reasonWrongCountry": "معلومات البلد غير صحيحة",
    "reasonClosedService": "الخدمة مغلقة",
    "reasonOther": "أخرى"
  },
  "hi": {
    "platformReportTitle": "इस प्लेटफ़ॉर्म की समस्या रिपोर्ट करें",
    "platformReportReasonLabel": "इस प्लेटफ़ॉर्म में क्या समस्या है?",
    "platformReportDetailsLabel": "अतिरिक्त विवरण (वैकल्पिक)",
    "platformReportSubmit": "रिपोर्ट भेजें",
    "platformReportCancel": "रद्द करें",
    "reasonBrokenLink": "लिंक काम नहीं करता",
    "reasonWrongCountry": "देश की जानकारी गलत है",
    "reasonClosedService": "सेवा बंद है",
    "reasonOther": "अन्य"
  },
  "zh": {
    "platformReportTitle": "报告此平台的问题",
    "platformReportReasonLabel": "此平台有什么问题？",
    "platformReportDetailsLabel": "补充说明（可选）",
    "platformReportSubmit": "发送报告",
    "platformReportCancel": "取消",
    "reasonBrokenLink": "链接无法使用",
    "reasonWrongCountry": "国家信息不正确",
    "reasonClosedService": "服务已关闭",
    "reasonOther": "其他"
  },
  "bn": {
    "platformReportTitle": "এই প্ল্যাটফর্মের সমস্যা জানান",
    "platformReportReasonLabel": "এই প্ল্যাটফর্মে কী সমস্যা?",
    "platformReportDetailsLabel": "অতিরিক্ত বিবরণ (ঐচ্ছিক)",
    "platformReportSubmit": "প্রতিবেদন পাঠান",
    "platformReportCancel": "বাতিল",
    "reasonBrokenLink": "লিংক কাজ করছে না",
    "reasonWrongCountry": "দেশের তথ্য ভুল",
    "reasonClosedService": "সেবা বন্ধ",
    "reasonOther": "অন্যান্য"
  },
  "ur": {
    "platformReportTitle": "اس پلیٹ فارم کے مسئلے کی اطلاع دیں",
    "platformReportReasonLabel": "اس پلیٹ فارم میں کیا مسئلہ ہے؟",
    "platformReportDetailsLabel": "اضافی تفصیل (اختیاری)",
    "platformReportSubmit": "رپورٹ بھیجیں",
    "platformReportCancel": "منسوخ",
    "reasonBrokenLink": "لنک کام نہیں کرتا",
    "reasonWrongCountry": "ملک کی معلومات غلط ہیں",
    "reasonClosedService": "سروس بند ہے",
    "reasonOther": "دیگر"
  },
  "am": {
    "platformReportTitle": "በዚህ መድረክ ላይ ችግር ሪፖርት ያድርጉ",
    "platformReportReasonLabel": "በዚህ መድረክ ላይ ችግሩ ምንድን ነው?",
    "platformReportDetailsLabel": "ተጨማሪ ዝርዝር (አማራጭ)",
    "platformReportSubmit": "ሪፖርት ላክ",
    "platformReportCancel": "ሰርዝ",
    "reasonBrokenLink": "አገናኙ አይሰራም",
    "reasonWrongCountry": "የሀገር መረጃው ትክክል አይደለም",
    "reasonClosedService": "አገልግሎቱ ተዘግቷል",
    "reasonOther": "ሌላ"
  },
  "ha": {
    "platformReportTitle": "Kai rahoton matsala a wannan dandamali",
    "platformReportReasonLabel": "Mene ne matsalar wannan dandamali?",
    "platformReportDetailsLabel": "Ƙarin bayani (na zaɓi)",
    "platformReportSubmit": "Aika rahoto",
    "platformReportCancel": "Soke",
    "reasonBrokenLink": "Hanyar ba ta aiki",
    "reasonWrongCountry": "Bayanan ƙasa ba daidai ba ne",
    "reasonClosedService": "An rufe hidimar",
    "reasonOther": "Wani abu"
  },
  "yo": {
    "platformReportTitle": "Jabọ ìṣòro lórí pẹpẹ yìí",
    "platformReportReasonLabel": "Kí ni ìṣòro pẹpẹ yìí?",
    "platformReportDetailsLabel": "Àlàyé míì (kì í ṣe dandan)",
    "platformReportSubmit": "Fi ìròyìn ránṣẹ́",
    "platformReportCancel": "Fagilé",
    "reasonBrokenLink": "Ìjápọ̀ náà kò ṣiṣẹ́",
    "reasonWrongCountry": "Ìsọfúnni orílẹ̀-èdè kò tọ́",
    "reasonClosedService": "A ti pa iṣẹ́ náà",
    "reasonOther": "Òmíràn"
  },
  "rw": {
    "platformReportTitle": "Tanga raporo y’ikibazo kuri uru rubuga",
    "platformReportReasonLabel": "Ni ikihe kibazo kiri kuri uru rubuga?",
    "platformReportDetailsLabel": "Andi makuru (si ngombwa)",
    "platformReportSubmit": "Ohereza raporo",
    "platformReportCancel": "Kureka",
    "reasonBrokenLink": "Ihuza ntirikora",
    "reasonWrongCountry": "Amakuru y’igihugu si yo",
    "reasonClosedService": "Serivisi yarafunzwe",
    "reasonOther": "Ikindi"
  },
  "so": {
    "platformReportTitle": "Soo sheeg dhibaatada madalkan",
    "platformReportReasonLabel": "Waa maxay dhibaatada madalkan?",
    "platformReportDetailsLabel": "Faahfaahin dheeraad ah (ikhtiyaari)",
    "platformReportSubmit": "Dir warbixinta",
    "platformReportCancel": "Jooji",
    "reasonBrokenLink": "Xiriirku ma shaqeynayo",
    "reasonWrongCountry": "Xogta dalku waa khaldan tahay",
    "reasonClosedService": "Adeeggu waa xiran yahay",
    "reasonOther": "Wax kale"
  }
};
for(const [code,words] of Object.entries(NH_PLATFORM_REPORT_UI_WORDS))Object.assign(NH_UI[code],words);

const NH_GLOBAL_FORM_WORDS={
  "en": {
    "platformNameLabel": "Platform name",
    "officialWebsiteLabel": "Official website",
    "platformTypeLabel": "Platform type",
    "audienceLabel": "Audience",
    "workersAudience": "Workers / jobseekers",
    "participantAudience": "Survey / research participants",
    "platformDescriptionLabel": "Description",
    "platformDescriptionPlaceholder": "What opportunities does it offer and who can use it?",
    "suggestedCountriesLabel": "Suggested countries (optional)",
    "eligibilityEvidenceLabel": "Eligibility evidence URL (optional)",
    "submitForReview": "Submit for review",
    "platformEligibilityNote": "Country eligibility and payment options vary. Confirm the rules before completing work.",
    "surveyPanelIntro": "Survey panels, research interviews and product testing. Some are limited to selected countries or invite-only participants; survey volume and rewards are not guaranteed.",
    "surveySafetyNote": "Safety: never pay a registration fee to get a job or survey account. Use your real country, check minimum payout and supported payment methods, and avoid anyone promising guaranteed daily earnings.",
    "suggestPlatformIntro": "Suggest a legitimate platform. Every entry is reviewed before publication.",
    "videoIntro": "Videos from established career and scholarship publishers. Playback depends on each creator’s embedding settings and regional availability; use Watch on YouTube if playback is blocked."
  },
  "sw": {
    "platformNameLabel": "Jina la jukwaa",
    "officialWebsiteLabel": "Tovuti rasmi",
    "platformTypeLabel": "Aina ya jukwaa",
    "audienceLabel": "Walengwa",
    "workersAudience": "Wafanyakazi / wanaotafuta kazi",
    "participantAudience": "Washiriki wa tafiti",
    "platformDescriptionLabel": "Maelezo",
    "platformDescriptionPlaceholder": "Linatoa fursa gani na nani anaweza kulitumia?",
    "suggestedCountriesLabel": "Nchi zinazopendekezwa (si lazima)",
    "eligibilityEvidenceLabel": "Kiungo cha uthibitisho wa ustahiki (si lazima)",
    "submitForReview": "Wasilisha ikaguliwe",
    "platformEligibilityNote": "Ustahiki wa nchi na njia za malipo hutofautiana. Hakiki masharti kabla ya kufanya kazi.",
    "surveyPanelIntro": "Tafiti za dodoso, mahojiano ya utafiti na majaribio ya bidhaa. Baadhi zinapatikana katika nchi fulani au kwa mwaliko pekee; idadi ya tafiti na zawadi hazijahakikishwa.",
    "surveySafetyNote": "Usalama: usilipe ada ya usajili ili kupata kazi au akaunti ya tafiti. Tumia nchi yako halisi, hakiki kiwango cha chini cha malipo na njia zinazokubalika, na epuka ahadi za mapato ya kila siku yaliyohakikishwa.",
    "suggestPlatformIntro": "Pendekeza jukwaa halali. Kila pendekezo hukaguliwa kabla ya kuchapishwa.",
    "videoIntro": "Video kutoka kwa wachapishaji wanaojulikana wa taaluma na ufadhili wa masomo. Uchezaji hutegemea mipangilio ya mtayarishaji na upatikanaji wa eneo; tumia Watch on YouTube ikiwa uchezaji umezuiwa."
  },
  "fr": {
    "platformNameLabel": "Nom de la plateforme",
    "officialWebsiteLabel": "Site officiel",
    "platformTypeLabel": "Type de plateforme",
    "audienceLabel": "Public concerné",
    "workersAudience": "Travailleurs / candidats",
    "participantAudience": "Participants aux enquêtes et recherches",
    "platformDescriptionLabel": "Description",
    "platformDescriptionPlaceholder": "Quelles possibilités propose-t-elle et qui peut l’utiliser ?",
    "suggestedCountriesLabel": "Pays suggérés (facultatif)",
    "eligibilityEvidenceLabel": "Lien de preuve d’admissibilité (facultatif)",
    "submitForReview": "Soumettre pour examen",
    "platformEligibilityNote": "L’admissibilité par pays et les moyens de paiement varient. Vérifiez les règles avant de travailler.",
    "surveyPanelIntro": "Panels de sondage, entretiens de recherche et tests de produits. Certains sont réservés à certains pays ou sur invitation ; le nombre d’enquêtes et les récompenses ne sont pas garantis.",
    "surveySafetyNote": "Sécurité : ne payez jamais de frais d’inscription pour obtenir un emploi ou un compte de sondage. Indiquez votre vrai pays, vérifiez le seuil de paiement et les moyens acceptés, et méfiez-vous des gains quotidiens garantis.",
    "suggestPlatformIntro": "Proposez une plateforme légitime. Chaque entrée est examinée avant publication.",
    "videoIntro": "Vidéos de médias reconnus sur l’emploi et les bourses. La lecture dépend des paramètres d’intégration et de la disponibilité régionale ; utilisez YouTube si la lecture est bloquée."
  },
  "de": {
    "platformNameLabel": "Plattformname",
    "officialWebsiteLabel": "Offizielle Website",
    "platformTypeLabel": "Plattformtyp",
    "audienceLabel": "Zielgruppe",
    "workersAudience": "Arbeitnehmende / Jobsuchende",
    "participantAudience": "Teilnehmende an Umfragen und Studien",
    "platformDescriptionLabel": "Beschreibung",
    "platformDescriptionPlaceholder": "Welche Möglichkeiten bietet die Plattform und wer kann sie nutzen?",
    "suggestedCountriesLabel": "Vorgeschlagene Länder (optional)",
    "eligibilityEvidenceLabel": "Nachweis zur Zulassung (optional)",
    "submitForReview": "Zur Prüfung einreichen",
    "platformEligibilityNote": "Länderzulassung und Zahlungsmöglichkeiten variieren. Prüfen Sie die Regeln vor der Arbeit.",
    "surveyPanelIntro": "Umfragepanels, Forschungsinterviews und Produkttests. Einige Angebote sind auf bestimmte Länder oder Einladungen beschränkt; Umfang und Prämien sind nicht garantiert.",
    "surveySafetyNote": "Sicherheit: Zahlen Sie niemals eine Registrierungsgebühr, um einen Job oder ein Umfragekonto zu erhalten. Geben Sie Ihr tatsächliches Land an, prüfen Sie Mindestbeträge und Zahlungsmethoden und meiden Sie garantierte tägliche Einnahmen.",
    "suggestPlatformIntro": "Schlagen Sie eine seriöse Plattform vor. Jeder Eintrag wird vor der Veröffentlichung geprüft.",
    "videoIntro": "Videos etablierter Anbieter zu Karriere und Stipendien. Die Wiedergabe hängt von Einbettungseinstellungen und regionaler Verfügbarkeit ab; nutzen Sie YouTube, wenn die Wiedergabe blockiert ist."
  },
  "es": {
    "platformNameLabel": "Nombre de la plataforma",
    "officialWebsiteLabel": "Sitio web oficial",
    "platformTypeLabel": "Tipo de plataforma",
    "audienceLabel": "Público",
    "workersAudience": "Trabajadores / personas que buscan empleo",
    "participantAudience": "Participantes en encuestas e investigaciones",
    "platformDescriptionLabel": "Descripción",
    "platformDescriptionPlaceholder": "¿Qué oportunidades ofrece y quién puede utilizarla?",
    "suggestedCountriesLabel": "Países sugeridos (opcional)",
    "eligibilityEvidenceLabel": "URL de evidencia de elegibilidad (opcional)",
    "submitForReview": "Enviar para revisión",
    "platformEligibilityNote": "La elegibilidad por país y los métodos de pago varían. Comprueba las reglas antes de trabajar.",
    "surveyPanelIntro": "Paneles de encuestas, entrevistas de investigación y pruebas de productos. Algunos se limitan a ciertos países o participantes invitados; el volumen y las recompensas no están garantizados.",
    "surveySafetyNote": "Seguridad: nunca pagues una cuota de registro para conseguir un empleo o una cuenta de encuestas. Usa tu país real, comprueba el pago mínimo y los métodos admitidos, y evita las promesas de ingresos diarios garantizados.",
    "suggestPlatformIntro": "Sugiere una plataforma legítima. Cada entrada se revisa antes de publicarse.",
    "videoIntro": "Vídeos de editoriales reconocidas de empleo y becas. La reproducción depende de la configuración de inserción y la disponibilidad regional; usa YouTube si se bloquea."
  },
  "pt": {
    "platformNameLabel": "Nome da plataforma",
    "officialWebsiteLabel": "Site oficial",
    "platformTypeLabel": "Tipo de plataforma",
    "audienceLabel": "Público",
    "workersAudience": "Trabalhadores / candidatos",
    "participantAudience": "Participantes em inquéritos e investigação",
    "platformDescriptionLabel": "Descrição",
    "platformDescriptionPlaceholder": "Que oportunidades oferece e quem a pode utilizar?",
    "suggestedCountriesLabel": "Países sugeridos (opcional)",
    "eligibilityEvidenceLabel": "URL de prova de elegibilidade (opcional)",
    "submitForReview": "Enviar para análise",
    "platformEligibilityNote": "A elegibilidade por país e os métodos de pagamento variam. Confirme as regras antes de realizar trabalho.",
    "surveyPanelIntro": "Painéis de inquéritos, entrevistas de investigação e testes de produtos. Alguns estão limitados a determinados países ou participantes convidados; o volume e as recompensas não são garantidos.",
    "surveySafetyNote": "Segurança: nunca pague uma taxa de registo para obter emprego ou uma conta de inquéritos. Indique o seu país real, confirme o pagamento mínimo e os métodos aceites e evite promessas de rendimentos diários garantidos.",
    "suggestPlatformIntro": "Sugira uma plataforma legítima. Cada entrada é analisada antes da publicação.",
    "videoIntro": "Vídeos de entidades reconhecidas de emprego e bolsas. A reprodução depende das definições de incorporação e da disponibilidade regional; use o YouTube se estiver bloqueada."
  },
  "ar": {
    "platformNameLabel": "اسم المنصة",
    "officialWebsiteLabel": "الموقع الرسمي",
    "platformTypeLabel": "نوع المنصة",
    "audienceLabel": "الفئة المستهدفة",
    "workersAudience": "العاملون / الباحثون عن عمل",
    "participantAudience": "المشاركون في الاستطلاعات والأبحاث",
    "platformDescriptionLabel": "الوصف",
    "platformDescriptionPlaceholder": "ما الفرص التي تقدمها ومن يمكنه استخدامها؟",
    "suggestedCountriesLabel": "البلدان المقترحة (اختياري)",
    "eligibilityEvidenceLabel": "رابط إثبات الأهلية (اختياري)",
    "submitForReview": "إرسال للمراجعة",
    "platformEligibilityNote": "تختلف أهلية البلدان وطرق الدفع. تحقق من الشروط قبل أداء العمل.",
    "surveyPanelIntro": "لوحات الاستطلاع ومقابلات البحث واختبار المنتجات. يقتصر بعضها على بلدان معينة أو المشاركين المدعوين؛ ولا يوجد ضمان لعدد الاستطلاعات أو المكافآت.",
    "surveySafetyNote": "السلامة: لا تدفع رسوم تسجيل للحصول على وظيفة أو حساب استطلاع. استخدم بلدك الحقيقي، وتحقق من الحد الأدنى للسحب وطرق الدفع المدعومة، وتجنب وعود الأرباح اليومية المضمونة.",
    "suggestPlatformIntro": "اقترح منصة موثوقة. تتم مراجعة كل إدخال قبل نشره.",
    "videoIntro": "مقاطع فيديو من ناشرين معروفين في التوظيف والمنح. يعتمد التشغيل على إعدادات التضمين والتوفر الإقليمي؛ استخدم YouTube إذا تعذر التشغيل."
  },
  "hi": {
    "platformNameLabel": "प्लेटफ़ॉर्म का नाम",
    "officialWebsiteLabel": "आधिकारिक वेबसाइट",
    "platformTypeLabel": "प्लेटफ़ॉर्म का प्रकार",
    "audienceLabel": "लक्षित उपयोगकर्ता",
    "workersAudience": "कर्मचारी / नौकरी खोजने वाले",
    "participantAudience": "सर्वेक्षण / शोध प्रतिभागी",
    "platformDescriptionLabel": "विवरण",
    "platformDescriptionPlaceholder": "यह कौन से अवसर देता है और इसका उपयोग कौन कर सकता है?",
    "suggestedCountriesLabel": "सुझाए गए देश (वैकल्पिक)",
    "eligibilityEvidenceLabel": "पात्रता प्रमाण URL (वैकल्पिक)",
    "submitForReview": "समीक्षा के लिए भेजें",
    "platformEligibilityNote": "देश के अनुसार पात्रता और भुगतान विकल्प बदलते हैं। काम शुरू करने से पहले नियम जाँचें।",
    "surveyPanelIntro": "सर्वेक्षण पैनल, शोध साक्षात्कार और उत्पाद परीक्षण। कुछ केवल चुनिंदा देशों या आमंत्रित प्रतिभागियों के लिए हैं; सर्वेक्षण और पुरस्कार की गारंटी नहीं है।",
    "surveySafetyNote": "सुरक्षा: नौकरी या सर्वेक्षण खाता पाने के लिए पंजीकरण शुल्क न दें। अपना वास्तविक देश चुनें, न्यूनतम भुगतान और समर्थित भुगतान विधियाँ जाँचें, और गारंटीकृत दैनिक कमाई के वादों से बचें।",
    "suggestPlatformIntro": "किसी वैध प्लेटफ़ॉर्म का सुझाव दें। प्रकाशन से पहले हर प्रविष्टि की समीक्षा होती है।",
    "videoIntro": "रोजगार और छात्रवृत्ति के स्थापित प्रकाशकों के वीडियो। प्लेबैक निर्माता की एम्बेड सेटिंग और क्षेत्रीय उपलब्धता पर निर्भर है; अवरुद्ध होने पर YouTube पर देखें।"
  },
  "zh": {
    "platformNameLabel": "平台名称",
    "officialWebsiteLabel": "官方网站",
    "platformTypeLabel": "平台类型",
    "audienceLabel": "适用人群",
    "workersAudience": "工作者 / 求职者",
    "participantAudience": "调查 / 研究参与者",
    "platformDescriptionLabel": "说明",
    "platformDescriptionPlaceholder": "该平台提供哪些机会，哪些人可以使用？",
    "suggestedCountriesLabel": "建议国家（可选）",
    "eligibilityEvidenceLabel": "资格证明网址（可选）",
    "submitForReview": "提交审核",
    "platformEligibilityNote": "不同国家的资格和付款方式各不相同。开始工作前请确认相关规则。",
    "surveyPanelIntro": "调查小组、研究访谈和产品测试。部分项目仅面向特定国家或受邀参与者；调查数量和奖励不作保证。",
    "surveySafetyNote": "安全提示：不要为了获得工作或调查账户支付注册费。使用真实所在国家，核实最低提现额和支持的付款方式，并警惕保证每日收入的承诺。",
    "suggestPlatformIntro": "推荐一个合法平台。所有条目都经过审核后才会发布。",
    "videoIntro": "来自知名求职和奖学金内容发布方的视频。播放取决于创作者的嵌入设置和地区可用性；如无法播放，请前往 YouTube。"
  },
  "bn": {
    "platformNameLabel": "প্ল্যাটফর্মের নাম",
    "officialWebsiteLabel": "অফিসিয়াল ওয়েবসাইট",
    "platformTypeLabel": "প্ল্যাটফর্মের ধরন",
    "audienceLabel": "লক্ষ্য ব্যবহারকারী",
    "workersAudience": "কর্মী / চাকরিপ্রার্থী",
    "participantAudience": "জরিপ / গবেষণায় অংশগ্রহণকারী",
    "platformDescriptionLabel": "বিবরণ",
    "platformDescriptionPlaceholder": "এটি কী ধরনের সুযোগ দেয় এবং কারা ব্যবহার করতে পারে?",
    "suggestedCountriesLabel": "প্রস্তাবিত দেশ (ঐচ্ছিক)",
    "eligibilityEvidenceLabel": "যোগ্যতার প্রমাণের URL (ঐচ্ছিক)",
    "submitForReview": "পর্যালোচনার জন্য জমা দিন",
    "platformEligibilityNote": "দেশভেদে যোগ্যতা ও অর্থপ্রদানের পদ্ধতি আলাদা। কাজ শুরুর আগে নিয়ম নিশ্চিত করুন।",
    "surveyPanelIntro": "জরিপ প্যানেল, গবেষণা সাক্ষাৎকার ও পণ্য পরীক্ষা। কিছু সুযোগ নির্দিষ্ট দেশ বা আমন্ত্রিত অংশগ্রহণকারীদের জন্য; জরিপের সংখ্যা ও পুরস্কার নিশ্চিত নয়।",
    "surveySafetyNote": "নিরাপত্তা: চাকরি বা জরিপ অ্যাকাউন্ট পেতে কখনো নিবন্ধন ফি দেবেন না। নিজের প্রকৃত দেশ ব্যবহার করুন, ন্যূনতম উত্তোলন ও সমর্থিত পেমেন্ট পদ্ধতি যাচাই করুন এবং নিশ্চিত দৈনিক আয়ের প্রতিশ্রুতি এড়িয়ে চলুন।",
    "suggestPlatformIntro": "একটি বৈধ প্ল্যাটফর্মের পরামর্শ দিন। প্রকাশের আগে প্রতিটি এন্ট্রি পর্যালোচনা করা হয়।",
    "videoIntro": "চাকরি ও বৃত্তি বিষয়ক পরিচিত প্রকাশকদের ভিডিও। প্লেব্যাক নির্মাতার এমবেড সেটিং ও অঞ্চলভিত্তিক প্রাপ্যতার ওপর নির্ভর করে; না চললে YouTube-এ দেখুন।"
  },
  "ur": {
    "platformNameLabel": "پلیٹ فارم کا نام",
    "officialWebsiteLabel": "سرکاری ویب سائٹ",
    "platformTypeLabel": "پلیٹ فارم کی قسم",
    "audienceLabel": "متعلقہ صارفین",
    "workersAudience": "ملازمین / ملازمت کے متلاشی",
    "participantAudience": "سروے / تحقیق کے شرکاء",
    "platformDescriptionLabel": "تفصیل",
    "platformDescriptionPlaceholder": "یہ کون سے مواقع فراہم کرتا ہے اور کون اسے استعمال کر سکتا ہے؟",
    "suggestedCountriesLabel": "تجویز کردہ ممالک (اختیاری)",
    "eligibilityEvidenceLabel": "اہلیت کے ثبوت کا URL (اختیاری)",
    "submitForReview": "جائزے کے لیے جمع کریں",
    "platformEligibilityNote": "ملک کے لحاظ سے اہلیت اور ادائیگی کے طریقے مختلف ہوتے ہیں۔ کام شروع کرنے سے پہلے قواعد کی تصدیق کریں۔",
    "surveyPanelIntro": "سروے پینل، تحقیقی انٹرویوز اور مصنوعات کی جانچ۔ کچھ صرف مخصوص ممالک یا مدعو شرکاء کے لیے ہوتے ہیں؛ سروے کی تعداد اور انعامات کی ضمانت نہیں۔",
    "surveySafetyNote": "حفاظت: ملازمت یا سروے اکاؤنٹ حاصل کرنے کے لیے رجسٹریشن فیس کبھی ادا نہ کریں۔ اپنا اصل ملک درج کریں، کم از کم ادائیگی اور معاون طریقے دیکھیں، اور روزانہ یقینی آمدنی کے وعدوں سے بچیں۔",
    "suggestPlatformIntro": "کسی جائز پلیٹ فارم کی تجویز دیں۔ ہر اندراج اشاعت سے پہلے جانچا جاتا ہے۔",
    "videoIntro": "روزگار اور وظائف کے معروف ناشرین کی ویڈیوز۔ پلے بیک تخلیق کار کی ایمبیڈنگ ترتیبات اور علاقائی دستیابی پر منحصر ہے؛ بلاک ہونے پر YouTube پر دیکھیں۔"
  },
  "am": {
    "platformNameLabel": "የመድረኩ ስም",
    "officialWebsiteLabel": "ኦፊሴላዊ ድረ-ገጽ",
    "platformTypeLabel": "የመድረክ አይነት",
    "audienceLabel": "ተጠቃሚዎች",
    "workersAudience": "ሠራተኞች / ሥራ ፈላጊዎች",
    "participantAudience": "የዳሰሳ / የምርምር ተሳታፊዎች",
    "platformDescriptionLabel": "መግለጫ",
    "platformDescriptionPlaceholder": "ምን እድሎችን ይሰጣል እና ማን ሊጠቀምበት ይችላል?",
    "suggestedCountriesLabel": "የተጠቆሙ ሀገራት (አማራጭ)",
    "eligibilityEvidenceLabel": "የብቁነት ማስረጃ URL (አማራጭ)",
    "submitForReview": "ለግምገማ ያስገቡ",
    "platformEligibilityNote": "የሀገር ብቁነትና የክፍያ አማራጮች ይለያያሉ። ሥራ ከመጀመርዎ በፊት ደንቦቹን ያረጋግጡ።",
    "surveyPanelIntro": "የዳሰሳ ቡድኖች፣ የምርምር ቃለመጠይቆችና የምርት ሙከራዎች። አንዳንዶቹ ለተመረጡ ሀገራት ወይም ለተጋበዙ ተሳታፊዎች ብቻ ናቸው፤ የዳሰሳ ብዛትና ሽልማት አይረጋገጡም።",
    "surveySafetyNote": "ደህንነት፦ ሥራ ወይም የዳሰሳ መለያ ለማግኘት የምዝገባ ክፍያ ፈጽሞ አይክፈሉ። እውነተኛ ሀገርዎን ይጠቀሙ፣ ዝቅተኛ የክፍያ መጠንና የሚደገፉ ዘዴዎችን ያረጋግጡ፣ የተረጋገጠ ዕለታዊ ገቢ የሚሉ ቃል ኪዳኖችን ያስወግዱ።",
    "suggestPlatformIntro": "ሕጋዊ መድረክ ይጠቁሙ። እያንዳንዱ ግቤት ከመታተሙ በፊት ይገመገማል።",
    "videoIntro": "ከታወቁ የሥራና ስኮላርሺፕ አታሚዎች የተወሰዱ ቪዲዮዎች። መጫወት በአታሚው የማስገቢያ ቅንብርና በክልል መገኘት ላይ ይመረኮዛል፤ ከታገደ YouTube ላይ ይመልከቱ።"
  },
  "ha": {
    "platformNameLabel": "Sunan dandamali",
    "officialWebsiteLabel": "Shafin yanar gizo na hukuma",
    "platformTypeLabel": "Nau’in dandamali",
    "audienceLabel": "Masu amfani",
    "workersAudience": "Ma’aikata / masu neman aiki",
    "participantAudience": "Masu shiga binciken ra’ayi / bincike",
    "platformDescriptionLabel": "Bayani",
    "platformDescriptionPlaceholder": "Wace dama yake bayarwa kuma wa zai iya amfani da shi?",
    "suggestedCountriesLabel": "Ƙasashen da aka ba da shawara (na zaɓi)",
    "eligibilityEvidenceLabel": "Hanyar shaidar cancanta (na zaɓi)",
    "submitForReview": "Aika domin dubawa",
    "platformEligibilityNote": "Cancantar ƙasa da hanyoyin biyan kuɗi suna bambanta. Tabbatar da dokoki kafin fara aiki.",
    "surveyPanelIntro": "Ƙungiyoyin binciken ra’ayi, hirarrakin bincike da gwajin kayayyaki. Wasu na wasu ƙasashe ne ko waɗanda aka gayyata; ba a tabbatar da yawan bincike ko lada ba.",
    "surveySafetyNote": "Tsaro: kada ka biya kuɗin rajista domin samun aiki ko asusun bincike. Yi amfani da ƙasarka ta gaskiya, duba mafi ƙarancin kuɗin cirewa da hanyoyin biya, kuma guji alkawarin samun kuɗin yau da kullum tabbatacce.",
    "suggestPlatformIntro": "Ba da shawarar dandamali na halal. Ana duba kowane shigarwa kafin wallafawa.",
    "videoIntro": "Bidiyoyi daga sanannun masu wallafa bayanan aiki da tallafin karatu. Kunna bidiyo ya danganta da saitin mai wallafa da samuwar yankin; je YouTube idan an hana kunnawa."
  },
  "yo": {
    "platformNameLabel": "Orúkọ pẹpẹ",
    "officialWebsiteLabel": "Ojúlé òfin",
    "platformTypeLabel": "Irú pẹpẹ",
    "audienceLabel": "Àwọn olùlò",
    "workersAudience": "Àwọn òṣìṣẹ́ / àwọn tó ń wá iṣẹ́",
    "participantAudience": "Àwọn tó ń kópa nínú ìwádìí",
    "platformDescriptionLabel": "Àpèjúwe",
    "platformDescriptionPlaceholder": "Àǹfààní wo ni ó ń pèsè, ta ló sì lè lò ó?",
    "suggestedCountriesLabel": "Àwọn orílẹ̀-èdè tí a dábàá (kì í ṣe dandan)",
    "eligibilityEvidenceLabel": "Ìjápọ̀ ẹ̀rí ìbámu (kì í ṣe dandan)",
    "submitForReview": "Fi ránṣẹ́ fún àyẹ̀wò",
    "platformEligibilityNote": "Ìbámu orílẹ̀-èdè àti ọ̀nà ìsanwó yàtọ̀. Jẹ́rìí òfin kí o tó bẹ̀rẹ̀ iṣẹ́.",
    "surveyPanelIntro": "Àwọn ẹgbẹ́ ìwádìí, ìfọ̀rọ̀wánilẹ́nuwò àti ìdánwò ọjà. Díẹ̀ wà fún àwọn orílẹ̀-èdè kan tàbí àwọn tí a pè; a kò ṣe ìlérí iye ìwádìí tàbí ẹ̀bùn.",
    "surveySafetyNote": "Ààbò: má san owó ìforúkọsílẹ̀ láti rí iṣẹ́ tàbí àkọọ́lẹ̀ ìwádìí. Lo orílẹ̀-èdè gidi rẹ, ṣàyẹ̀wò owó tó kéré jù tí o lè yọ àti ọ̀nà ìsanwó, kí o sì yẹra fún ìlérí owó ojoojúmọ́ tó dájú.",
    "suggestPlatformIntro": "Dábàá pẹpẹ tó bófin mu. A máa ṣàyẹ̀wò gbogbo àkọsílẹ̀ kí a tó tẹ̀ jáde.",
    "videoIntro": "Àwọn fídíò láti ọ̀dọ̀ àwọn olùtẹ̀jáde tó mọ̀ nípa iṣẹ́ àti ìrànlọ́wọ́ ẹ̀kọ́. Ṣíṣeré fídíò sinmi lórí ètò olùdásílẹ̀ àti wíwà ní agbègbè; lo YouTube bí kò bá ṣiṣẹ́."
  },
  "rw": {
    "platformNameLabel": "Izina ry’urubuga",
    "officialWebsiteLabel": "Urubuga rwemewe",
    "platformTypeLabel": "Ubwoko bw’urubuga",
    "audienceLabel": "Abagenewe",
    "workersAudience": "Abakozi / abashaka akazi",
    "participantAudience": "Abitabira ubushakashatsi",
    "platformDescriptionLabel": "Ibisobanuro",
    "platformDescriptionPlaceholder": "Ni ayahe mahirwe rutanga kandi ni bande bashobora kurukoresha?",
    "suggestedCountriesLabel": "Ibihugu bisabwe (si ngombwa)",
    "eligibilityEvidenceLabel": "Ihuza ry’ibimenyetso by’ubushobozi (si ngombwa)",
    "submitForReview": "Ohereza ngo bisuzumwe",
    "platformEligibilityNote": "Ibisabwa mu gihugu n’uburyo bwo kwishyura biratandukanye. Genza amategeko mbere yo gukora.",
    "surveyPanelIntro": "Ubushakashatsi bw’ibibazo, ibiganiro by’ubushakashatsi no kugerageza ibicuruzwa. Bimwe bigenewe ibihugu runaka cyangwa abatumirwa; umubare w’ubushakashatsi n’ibihembo ntibyizewe.",
    "surveySafetyNote": "Umutekano: ntuzigere wishyura amafaranga yo kwiyandikisha kugira ngo ubone akazi cyangwa konti y’ubushakashatsi. Koresha igihugu cyawe nyacyo, genzura amafaranga make ushobora kubikuza n’uburyo bwo kwishyura, kandi wirinde isezerano ry’amafaranga ya buri munsi adahinduka.",
    "suggestPlatformIntro": "Tanga igitekerezo cy’urubuga rwemewe. Buri cyanditswe gisuzumwa mbere yo gushyirwa ahagaragara.",
    "videoIntro": "Amashusho aturuka ku batangaza amakuru y’akazi na buruse bazwi. Gukina amashusho biterwa n’imiterere y’uwatanze amashusho n’uko aboneka mu karere; koresha YouTube niba adakina."
  },
  "so": {
    "platformNameLabel": "Magaca madalka",
    "officialWebsiteLabel": "Bogga rasmiga ah",
    "platformTypeLabel": "Nooca madalka",
    "audienceLabel": "Cidda loogu talagalay",
    "workersAudience": "Shaqaalaha / shaqo-doonka",
    "participantAudience": "Ka qaybgalayaasha sahanka / cilmi-baarista",
    "platformDescriptionLabel": "Sharaxaad",
    "platformDescriptionPlaceholder": "Fursado noocee ah ayuu bixiyaa, yaase isticmaali kara?",
    "suggestedCountriesLabel": "Dalalka la soo jeediyey (ikhtiyaari)",
    "eligibilityEvidenceLabel": "URL caddaynta u-qalmitaanka (ikhtiyaari)",
    "submitForReview": "U gudbi dib-u-eegis",
    "platformEligibilityNote": "U-qalmitaanka dalka iyo hababka lacag-bixintu way kala duwan yihiin. Hubi shuruudaha ka hor intaadan shaqayn.",
    "surveyPanelIntro": "Kooxo sahanno, wareysiyo cilmi-baaris iyo tijaabinta alaabada. Qaar waxay ku kooban yihiin dalal gaar ah ama dad la casuumay; tirada sahannada iyo abaalmarinnada lama dammaanad qaado.",
    "surveySafetyNote": "Badbaado: waligaa ha bixin lacag diiwaangelin si aad shaqo ama akoon sahanno u hesho. Isticmaal dalkaaga dhabta ah, hubi lacagta ugu yar ee la bixi karo iyo hababka lacag-bixinta, kana fogow ballanqaadyada dakhli maalinle ah oo la hubo.",
    "suggestPlatformIntro": "Soo jeedi madal sharci ah. Gelin kasta waa la hubiyaa ka hor inta aan la daabicin.",
    "videoIntro": "Muuqaallo ka yimid daabacayaal la yaqaan oo ku saabsan shaqo iyo deeqo waxbarasho. Daawashadu waxay ku xiran tahay dejinta gelinta iyo helitaanka gobolka; isticmaal YouTube haddii la xannibo."
  }
};
for(const [code,words] of Object.entries(NH_GLOBAL_FORM_WORDS))Object.assign(NH_UI[code],words);

const NH_HOME_SECTION_COPY_WORDS={
  "en": {
    "homeAlertKicker": "Job alerts",
    "homeAlertDesc": "Choose a sector and country. NextHorizon can notify you in this browser when matching jobs appear while the site is open.",
    "homeAlertManageNote": "You can change or turn off this alert anytime on this device.",
    "homeEmployerDirectoryDesc": "Discover employers, official recruitment pages and matching job searches.",
    "homeCareerPortalsDesc": "Browse official career pages as well as job boards. Vacancies change; always confirm the closing date on the employer’s site.",
    "homeCareerDisclaimer": "These are employer career portals, not a promise that each employer is currently hiring or accepts applicants from every country.",
    "homeWorldDesc": "Explore regional employment networks, public-sector career portals, international organisations and country-specific job searches.",
    "homeStudyFundingKicker": "Study funding",
    "homeLearningDesc": "Learn technology, business, health, science and more.",
    "homeHiringDesc": "Share a local, casual, part-time or full-time opportunity with the community.",
    "homeSkillsKicker": "Skills for life"
  },
  "sw": {
    "homeAlertKicker": "Arifa za kazi",
    "homeAlertDesc": "Chagua sekta na nchi. NextHorizon inaweza kukutumia arifa kwenye kivinjari hiki nafasi za kazi zinazolingana zinapopatikana tovuti ikiwa wazi.",
    "homeAlertManageNote": "Unaweza kubadilisha au kuzima arifa hii wakati wowote kwenye kifaa hiki.",
    "homeEmployerDirectoryDesc": "Gundua waajiri, kurasa rasmi za uajiri na utafutaji wa kazi zinazolingana.",
    "homeCareerPortalsDesc": "Chunguza kurasa rasmi za ajira pamoja na tovuti za kazi. Nafasi hubadilika; hakiki tarehe ya mwisho kwenye tovuti ya mwajiri.",
    "homeCareerDisclaimer": "Hizi ni tovuti za ajira za waajiri; si ahadi kwamba kila mwajiri anaajiri sasa au anakubali waombaji kutoka kila nchi.",
    "homeWorldDesc": "Chunguza mitandao ya ajira ya kikanda, kurasa za ajira za umma, mashirika ya kimataifa na utafutaji wa kazi kwa nchi.",
    "homeStudyFundingKicker": "Ufadhili wa masomo",
    "homeLearningDesc": "Jifunze teknolojia, biashara, afya, sayansi na mengineyo.",
    "homeHiringDesc": "Shiriki nafasi ya kazi ya karibu, ya muda, ya muda mfupi au ya kudumu na jamii.",
    "homeSkillsKicker": "Ujuzi wa maisha"
  },
  "fr": {
    "homeAlertKicker": "Alertes emploi",
    "homeAlertDesc": "Choisissez un secteur et un pays. NextHorizon peut envoyer une notification dans ce navigateur lorsque des offres correspondantes apparaissent, tant que le site reste ouvert.",
    "homeAlertManageNote": "Vous pouvez modifier ou désactiver cette alerte à tout moment sur cet appareil.",
    "homeEmployerDirectoryDesc": "Découvrez les employeurs, leurs pages officielles de recrutement et les recherches d’offres correspondantes.",
    "homeCareerPortalsDesc": "Consultez les pages carrière officielles et les sites d’emploi. Les offres changent ; vérifiez toujours la date limite sur le site de l’employeur.",
    "homeCareerDisclaimer": "Il s’agit de portails carrière d’employeurs, et non d’une garantie qu’ils recrutent actuellement ou acceptent des candidats de tous les pays.",
    "homeWorldDesc": "Explorez les réseaux régionaux d’emploi, les portails publics, les organisations internationales et les recherches par pays.",
    "homeStudyFundingKicker": "Financement des études",
    "homeLearningDesc": "Apprenez la technologie, le commerce, la santé, les sciences et bien plus.",
    "homeHiringDesc": "Partagez avec la communauté une offre locale, occasionnelle, à temps partiel ou à temps plein.",
    "homeSkillsKicker": "Compétences pour la vie"
  },
  "de": {
    "homeAlertKicker": "Jobbenachrichtigungen",
    "homeAlertDesc": "Wählen Sie Branche und Land. NextHorizon kann Sie in diesem Browser über passende Stellen informieren, solange die Website geöffnet ist.",
    "homeAlertManageNote": "Sie können diese Benachrichtigung jederzeit auf diesem Gerät ändern oder deaktivieren.",
    "homeEmployerDirectoryDesc": "Entdecken Sie Arbeitgeber, offizielle Karriereseiten und passende Stellensuchen.",
    "homeCareerPortalsDesc": "Durchsuchen Sie offizielle Karriereseiten und Jobbörsen. Stellen ändern sich; prüfen Sie die Bewerbungsfrist immer auf der Website des Arbeitgebers.",
    "homeCareerDisclaimer": "Dies sind Arbeitgeber-Karriereseiten und keine Garantie, dass ein Arbeitgeber aktuell einstellt oder Bewerbungen aus jedem Land annimmt.",
    "homeWorldDesc": "Entdecken Sie regionale Jobnetzwerke, öffentliche Karriereportale, internationale Organisationen und länderspezifische Stellensuchen.",
    "homeStudyFundingKicker": "Studienförderung",
    "homeLearningDesc": "Lernen Sie Technologie, Wirtschaft, Gesundheit, Naturwissenschaften und mehr.",
    "homeHiringDesc": "Teilen Sie eine lokale, gelegentliche, Teilzeit- oder Vollzeitstelle mit der Community.",
    "homeSkillsKicker": "Fähigkeiten fürs Leben"
  },
  "es": {
    "homeAlertKicker": "Alertas de empleo",
    "homeAlertDesc": "Elige un sector y un país. NextHorizon puede avisarte en este navegador cuando aparezcan empleos que coincidan, mientras el sitio esté abierto.",
    "homeAlertManageNote": "Puedes cambiar o desactivar esta alerta en cualquier momento desde este dispositivo.",
    "homeEmployerDirectoryDesc": "Descubre empleadores, páginas oficiales de contratación y búsquedas de empleos relacionados.",
    "homeCareerPortalsDesc": "Consulta páginas oficiales de empleo y bolsas de trabajo. Las vacantes cambian; confirma siempre la fecha límite en el sitio del empleador.",
    "homeCareerDisclaimer": "Son portales de empleo de empleadores, no una promesa de que estén contratando ahora o acepten candidatos de todos los países.",
    "homeWorldDesc": "Explora redes regionales de empleo, portales públicos, organizaciones internacionales y búsquedas de trabajo por país.",
    "homeStudyFundingKicker": "Financiación de estudios",
    "homeLearningDesc": "Aprende tecnología, negocios, salud, ciencias y mucho más.",
    "homeHiringDesc": "Comparte con la comunidad una oportunidad local, ocasional, a tiempo parcial o completo.",
    "homeSkillsKicker": "Habilidades para la vida"
  },
  "pt": {
    "homeAlertKicker": "Alertas de emprego",
    "homeAlertDesc": "Escolha um setor e um país. A NextHorizon pode enviar notificações neste navegador quando surgirem vagas correspondentes, enquanto o site estiver aberto.",
    "homeAlertManageNote": "Pode alterar ou desativar este alerta a qualquer momento neste dispositivo.",
    "homeEmployerDirectoryDesc": "Descubra empregadores, páginas oficiais de recrutamento e pesquisas de vagas relacionadas.",
    "homeCareerPortalsDesc": "Consulte páginas oficiais de carreira e sites de emprego. As vagas mudam; confirme sempre o prazo no site do empregador.",
    "homeCareerDisclaimer": "São portais de carreira dos empregadores, não uma garantia de contratação atual ou de aceitação de candidatos de todos os países.",
    "homeWorldDesc": "Explore redes regionais de emprego, portais públicos, organizações internacionais e pesquisas de emprego por país.",
    "homeStudyFundingKicker": "Financiamento dos estudos",
    "homeLearningDesc": "Aprenda tecnologia, negócios, saúde, ciência e muito mais.",
    "homeHiringDesc": "Partilhe com a comunidade uma oportunidade local, ocasional, a tempo parcial ou inteiro.",
    "homeSkillsKicker": "Competências para a vida"
  },
  "ar": {
    "homeAlertKicker": "تنبيهات الوظائف",
    "homeAlertDesc": "اختر قطاعًا وبلدًا. يمكن لـ NextHorizon إرسال إشعار في هذا المتصفح عند ظهور وظائف مطابقة ما دام الموقع مفتوحًا.",
    "homeAlertManageNote": "يمكنك تغيير هذا التنبيه أو إيقافه في أي وقت على هذا الجهاز.",
    "homeEmployerDirectoryDesc": "اكتشف أصحاب العمل وصفحات التوظيف الرسمية وعمليات البحث عن الوظائف المناسبة.",
    "homeCareerPortalsDesc": "تصفح صفحات التوظيف الرسمية ومواقع الوظائف. تتغير الشواغر؛ تحقق دائمًا من الموعد النهائي على موقع صاحب العمل.",
    "homeCareerDisclaimer": "هذه بوابات توظيف لأصحاب العمل، وليست ضمانًا بأنهم يوظفون حاليًا أو يقبلون طلبات من جميع البلدان.",
    "homeWorldDesc": "استكشف شبكات التوظيف الإقليمية وبوابات القطاع العام والمنظمات الدولية وعمليات البحث حسب البلد.",
    "homeStudyFundingKicker": "تمويل الدراسة",
    "homeLearningDesc": "تعلم التكنولوجيا والأعمال والصحة والعلوم والمزيد.",
    "homeHiringDesc": "شارك فرصة عمل محلية أو مؤقتة أو بدوام جزئي أو كامل مع المجتمع.",
    "homeSkillsKicker": "مهارات للحياة"
  },
  "hi": {
    "homeAlertKicker": "नौकरी अलर्ट",
    "homeAlertDesc": "उद्योग और देश चुनें। साइट खुली रहने पर मिलती-जुलती नौकरियाँ आने पर NextHorizon इस ब्राउज़र में सूचना दे सकता है।",
    "homeAlertManageNote": "आप इस डिवाइस पर कभी भी इस अलर्ट को बदल या बंद कर सकते हैं।",
    "homeEmployerDirectoryDesc": "नियोक्ता, आधिकारिक भर्ती पेज और संबंधित नौकरी खोजें।",
    "homeCareerPortalsDesc": "आधिकारिक करियर पेज और जॉब बोर्ड देखें। रिक्तियाँ बदलती रहती हैं; अंतिम तिथि हमेशा नियोक्ता की वेबसाइट पर जाँचें।",
    "homeCareerDisclaimer": "ये नियोक्ताओं के करियर पोर्टल हैं; यह गारंटी नहीं कि वे अभी भर्ती कर रहे हैं या हर देश से आवेदन स्वीकार करते हैं।",
    "homeWorldDesc": "क्षेत्रीय रोजगार नेटवर्क, सार्वजनिक क्षेत्र के पोर्टल, अंतरराष्ट्रीय संगठन और देश के अनुसार नौकरी खोजें।",
    "homeStudyFundingKicker": "अध्ययन वित्तपोषण",
    "homeLearningDesc": "प्रौद्योगिकी, व्यवसाय, स्वास्थ्य, विज्ञान और अन्य विषय सीखें।",
    "homeHiringDesc": "स्थानीय, आकस्मिक, अंशकालिक या पूर्णकालिक अवसर समुदाय के साथ साझा करें।",
    "homeSkillsKicker": "जीवन के लिए कौशल"
  },
  "zh": {
    "homeAlertKicker": "职位提醒",
    "homeAlertDesc": "选择行业和国家。网站保持打开时，NextHorizon 可以在此浏览器中提醒您符合条件的新职位。",
    "homeAlertManageNote": "您可以随时在此设备上更改或关闭提醒。",
    "homeEmployerDirectoryDesc": "查找雇主、官方招聘页面和相关职位搜索。",
    "homeCareerPortalsDesc": "浏览官方招聘页面和招聘网站。职位信息会变化；请务必在雇主网站确认截止日期。",
    "homeCareerDisclaimer": "这些是雇主招聘门户，并不保证雇主目前正在招聘或接受所有国家的申请者。",
    "homeWorldDesc": "探索区域就业网络、公共部门招聘门户、国际组织和按国家搜索的职位。",
    "homeStudyFundingKicker": "学习资助",
    "homeLearningDesc": "学习技术、商业、健康、科学等内容。",
    "homeHiringDesc": "与社区分享本地、临时、兼职或全职工作机会。",
    "homeSkillsKicker": "终身技能"
  },
  "bn": {
    "homeAlertKicker": "চাকরির সতর্কতা",
    "homeAlertDesc": "একটি খাত ও দেশ বেছে নিন। সাইট খোলা থাকলে মিল থাকা চাকরি এলে NextHorizon এই ব্রাউজারে আপনাকে জানাতে পারে।",
    "homeAlertManageNote": "এই ডিভাইস থেকে যেকোনো সময় সতর্কতা পরিবর্তন বা বন্ধ করতে পারেন।",
    "homeEmployerDirectoryDesc": "নিয়োগকর্তা, অফিসিয়াল নিয়োগ পেজ ও সংশ্লিষ্ট চাকরির অনুসন্ধান খুঁজুন।",
    "homeCareerPortalsDesc": "অফিসিয়াল ক্যারিয়ার পেজ ও চাকরির সাইট দেখুন। চাকরি বদলায়; নিয়োগকর্তার সাইটে শেষ তারিখ যাচাই করুন।",
    "homeCareerDisclaimer": "এগুলো নিয়োগকর্তার ক্যারিয়ার পোর্টাল; বর্তমানে নিয়োগ চলছে বা সব দেশ থেকে আবেদন গ্রহণ করা হবে—এমন নিশ্চয়তা নয়।",
    "homeWorldDesc": "আঞ্চলিক কর্মসংস্থান নেটওয়ার্ক, সরকারি চাকরির পোর্টাল, আন্তর্জাতিক সংস্থা ও দেশভিত্তিক চাকরি খুঁজুন।",
    "homeStudyFundingKicker": "পড়াশোনার অর্থায়ন",
    "homeLearningDesc": "প্রযুক্তি, ব্যবসা, স্বাস্থ্য, বিজ্ঞান এবং আরও বিষয় শিখুন।",
    "homeHiringDesc": "স্থানীয়, অস্থায়ী, খণ্ডকালীন বা পূর্ণকালীন কাজের সুযোগ কমিউনিটির সঙ্গে ভাগ করুন।",
    "homeSkillsKicker": "জীবনের জন্য দক্ষতা"
  },
  "ur": {
    "homeAlertKicker": "ملازمت کی اطلاعات",
    "homeAlertDesc": "شعبہ اور ملک منتخب کریں۔ ویب سائٹ کھلی رہنے کے دوران مماثل ملازمت آنے پر NextHorizon اس براؤزر میں اطلاع دے سکتا ہے۔",
    "homeAlertManageNote": "آپ اس آلے پر کسی بھی وقت اس اطلاع کو تبدیل یا بند کر سکتے ہیں۔",
    "homeEmployerDirectoryDesc": "آجروں، سرکاری بھرتی صفحات اور متعلقہ ملازمتوں کی تلاش دریافت کریں۔",
    "homeCareerPortalsDesc": "سرکاری کیریئر صفحات اور جاب بورڈ دیکھیں۔ آسامیاں بدلتی رہتی ہیں؛ آخری تاریخ آجر کی ویب سائٹ پر ضرور دیکھیں۔",
    "homeCareerDisclaimer": "یہ آجروں کے کیریئر پورٹل ہیں، اس بات کی ضمانت نہیں کہ وہ اس وقت بھرتی کر رہے ہیں یا ہر ملک سے درخواستیں قبول کرتے ہیں۔",
    "homeWorldDesc": "علاقائی روزگار نیٹ ورک، عوامی شعبے کے پورٹل، بین الاقوامی ادارے اور ملک کے لحاظ سے ملازمتیں تلاش کریں۔",
    "homeStudyFundingKicker": "تعلیمی مالی معاونت",
    "homeLearningDesc": "ٹیکنالوجی، کاروبار، صحت، سائنس اور مزید سیکھیں۔",
    "homeHiringDesc": "مقامی، عارضی، جزوقتی یا کل وقتی موقع کمیونٹی کے ساتھ شیئر کریں۔",
    "homeSkillsKicker": "زندگی بھر کی مہارتیں"
  },
  "am": {
    "homeAlertKicker": "የሥራ ማሳወቂያዎች",
    "homeAlertDesc": "ዘርፍና ሀገር ይምረጡ። ድረ-ገጹ ክፍት ሲሆን ተዛማጅ ሥራዎች ሲመጡ NextHorizon በዚህ አሳሽ ማሳወቂያ ሊልክ ይችላል።",
    "homeAlertManageNote": "ይህን ማሳወቂያ በዚህ መሣሪያ ላይ በማንኛውም ጊዜ መቀየር ወይም ማጥፋት ይችላሉ።",
    "homeEmployerDirectoryDesc": "አሰሪዎችን፣ ኦፊሴላዊ የቅጥር ገጾችንና ተዛማጅ የሥራ ፍለጋዎችን ያግኙ።",
    "homeCareerPortalsDesc": "ኦፊሴላዊ የሥራ ገጾችንና የሥራ ማስታወቂያ ጣቢያዎችን ያስሱ። ክፍት ቦታዎች ይለያያሉ፤ የመጨረሻ ቀኑን በአሰሪው ጣቢያ ያረጋግጡ።",
    "homeCareerDisclaimer": "እነዚህ የአሰሪ የሥራ ገጾች ናቸው፤ አሁን እየቀጠሩ እንደሆነ ወይም ከሁሉም ሀገራት አመልካቾችን እንደሚቀበሉ ዋስትና አይደሉም።",
    "homeWorldDesc": "የክልል የሥራ አውታረ መረቦችን፣ የሕዝብ ዘርፍ የሥራ ገጾችን፣ ዓለም አቀፍ ድርጅቶችንና በሀገር የሚደረግ ፍለጋን ያስሱ።",
    "homeStudyFundingKicker": "የትምህርት ድጋፍ",
    "homeLearningDesc": "ቴክኖሎጂን፣ ንግድን፣ ጤናን፣ ሳይንስንና ሌሎችን ይማሩ።",
    "homeHiringDesc": "የአካባቢ፣ ጊዜያዊ፣ የትርፍ ጊዜ ወይም የሙሉ ጊዜ የሥራ እድልን ከማህበረሰቡ ጋር ያጋሩ።",
    "homeSkillsKicker": "የሕይወት ክህሎቶች"
  },
  "ha": {
    "homeAlertKicker": "Faɗakarwar aiki",
    "homeAlertDesc": "Zaɓi fanni da ƙasa. NextHorizon na iya sanar da kai a wannan burauzar idan ayyukan da suka dace sun bayyana yayin da shafin yake buɗe.",
    "homeAlertManageNote": "Za ka iya canza ko kashe wannan faɗakarwa a kowane lokaci a wannan na’ura.",
    "homeEmployerDirectoryDesc": "Gano masu ɗaukar aiki, shafukan daukar ma’aikata na hukuma da binciken ayyukan da suka dace.",
    "homeCareerPortalsDesc": "Bincika shafukan sana’a na hukuma da allunan ayyuka. Guraben aiki suna canzawa; tabbatar da ranar ƙarshe a shafin mai ɗaukar aiki.",
    "homeCareerDisclaimer": "Waɗannan shafukan sana’a ne na masu ɗaukar aiki, ba tabbacin cewa suna ɗaukar ma’aikata yanzu ko suna karɓar masu nema daga kowace ƙasa ba.",
    "homeWorldDesc": "Bincika hanyoyin ayyukan yankuna, shafukan aikin gwamnati, ƙungiyoyin duniya da binciken aiki ta ƙasa.",
    "homeStudyFundingKicker": "Tallafin karatu",
    "homeLearningDesc": "Koyi fasaha, kasuwanci, lafiya, kimiyya da ƙari.",
    "homeHiringDesc": "Raba damar aiki ta yankin, ta wucin gadi, rabin lokaci ko cikakken lokaci da al’umma.",
    "homeSkillsKicker": "Ƙwarewar rayuwa"
  },
  "yo": {
    "homeAlertKicker": "Ìkìlọ̀ iṣẹ́",
    "homeAlertDesc": "Yan ẹ̀ka iṣẹ́ àti orílẹ̀-èdè. NextHorizon lè fi ìkìlọ̀ ránṣẹ́ sí ẹ̀rọ aṣàwákiri yìí nígbà tí iṣẹ́ tó bá mu bá farahàn, bí ojúlé bá ṣì ṣí.",
    "homeAlertManageNote": "O lè yí ìkìlọ̀ yìí padà tàbí pa á nígbàkigbà lórí ẹ̀rọ yìí.",
    "homeEmployerDirectoryDesc": "Ṣàwárí àwọn agbanisíṣẹ́, ojúlé ìgbaniṣẹ́ òfin àti ìwádìí iṣẹ́ tó bá mu.",
    "homeCareerPortalsDesc": "Wo àwọn ojúlé iṣẹ́ òfin àti àwọn pẹpẹ ìpolówó iṣẹ́. Àwọn iṣẹ́ òfo ń yí padà; jẹ́rìí ọjọ́ ìparí lórí ojúlé agbanisíṣẹ́.",
    "homeCareerDisclaimer": "Àwọn wọ̀nyí ni ojúlé iṣẹ́ agbanisíṣẹ́; kì í ṣe ìlérí pé wọ́n ń gba ènìyàn síṣẹ́ báyìí tàbí pé wọ́n ń gba ìbéèrè láti gbogbo orílẹ̀-èdè.",
    "homeWorldDesc": "Ṣàwárí àwọn nẹ́tíwọ́ọ̀kì iṣẹ́ agbègbè, ojúlé iṣẹ́ ìjọba, àwọn àjọ àgbáyé àti ìwádìí iṣẹ́ ní orílẹ̀-èdè kọ̀ọ̀kan.",
    "homeStudyFundingKicker": "Ìrànlọ́wọ́ owó ẹ̀kọ́",
    "homeLearningDesc": "Kọ́ ìmọ̀ ẹ̀rọ, òwò, ìlera, sáyẹ́ǹsì àti sí i.",
    "homeHiringDesc": "Pín àǹfààní iṣẹ́ agbègbè, iṣẹ́ ìgbà díẹ̀, àkókò díẹ̀ tàbí àkókò kíkún pẹ̀lú àwùjọ.",
    "homeSkillsKicker": "Ọgbọ́n fún ìgbésí ayé"
  },
  "rw": {
    "homeAlertKicker": "Imenyesha ry’akazi",
    "homeAlertDesc": "Hitamo urwego n’igihugu. NextHorizon ishobora kukumenyesha muri iyi browser igihe habonetse akazi kajyanye n’ibyo wahisemo, urubuga rukiri rufunguye.",
    "homeAlertManageNote": "Ushobora guhindura cyangwa kuzimya iri menyesha igihe icyo ari cyo cyose kuri iki gikoresho.",
    "homeEmployerDirectoryDesc": "Menya abakoresha, imbuga zabo zemewe zo gushaka abakozi n’ishakisha ry’akazi kajyanye na byo.",
    "homeCareerPortalsDesc": "Reba imbuga zemewe z’akazi n’izitangazaho akazi. Imyanya irahinduka; genzura igihe ntarengwa ku rubuga rw’umukoresha.",
    "homeCareerDisclaimer": "Izi ni imbuga z’akazi z’abakoresha; ntibivuze ko buri mukoresha ari gushaka abakozi ubu cyangwa yemera abasaba baturutse mu bihugu byose.",
    "homeWorldDesc": "Shakisha imiyoboro y’akazi yo mu turere, imbuga za leta, imiryango mpuzamahanga n’akazi gashakishwa hakurikijwe igihugu.",
    "homeStudyFundingKicker": "Inkunga y’amasomo",
    "homeLearningDesc": "Iga ikoranabuhanga, ubucuruzi, ubuzima, siyansi n’ibindi.",
    "homeHiringDesc": "Sangiza umuryango amahirwe y’akazi yo hafi, k’igihe gito, k’igice cy’umunsi cyangwa k’umunsi wose.",
    "homeSkillsKicker": "Ubumenyi bw’ubuzima"
  },
  "so": {
    "homeAlertKicker": "Ogeysi shaqo",
    "homeAlertDesc": "Dooro qayb iyo dal. NextHorizon wuxuu ku ogeysiin karaa browser-kan marka shaqooyin ku habboon soo baxaan inta boggu furan yahay.",
    "homeAlertManageNote": "Waad beddeli kartaa ama damin kartaa ogeysiiskan wakhti kasta qalabkan.",
    "homeEmployerDirectoryDesc": "Sahami loo-shaqeeyayaasha, bogagga rasmiga ah ee shaqaaleysiinta iyo raadinta shaqooyinka ku habboon.",
    "homeCareerPortalsDesc": "Baadh bogagga shaqo ee rasmiga ah iyo guddiyada shaqooyinka. Shaqooyinku way is beddelaan; mar walba ka hubi taariikhda xiritaanka bogga loo-shaqeeyaha.",
    "homeCareerDisclaimer": "Kuwani waa bogagga shaqo ee loo-shaqeeyayaasha, mana aha ballanqaad inay hadda shaqaaleysiinayaan ama ay aqbalayaan codsiyo ka imanaya dal kasta.",
    "homeWorldDesc": "Sahami shabakadaha shaqada gobolka, bogagga shaqada dadweynaha, ururrada caalamiga ah iyo raadinta shaqo ee dal kasta.",
    "homeStudyFundingKicker": "Maalgelinta waxbarashada",
    "homeLearningDesc": "Baro tiknoolajiyad, ganacsi, caafimaad, saynis iyo waxyaabo kale.",
    "homeHiringDesc": "La wadaag bulshada fursad shaqo maxalli ah, ku meel gaar ah, waqti-dhiman ama waqti-buuxa.",
    "homeSkillsKicker": "Xirfadaha nolosha"
  }
};
for(const [code,words] of Object.entries(NH_HOME_SECTION_COPY_WORDS))Object.assign(NH_UI[code],words);

const NH_GLOBAL_ACCESS_WORDS={
  "en": {
    "useCountryLanguage": "Use country language automatically",
    "platformPages": "Platform pages",
    "researchPanelPages": "Research panel pages"
  },
  "sw": {
    "useCountryLanguage": "Tumia lugha ya nchi kiotomatiki",
    "platformPages": "Kurasa za majukwaa",
    "researchPanelPages": "Kurasa za paneli za utafiti"
  },
  "fr": {
    "useCountryLanguage": "Utiliser automatiquement la langue du pays",
    "platformPages": "Pages des plateformes",
    "researchPanelPages": "Pages des panels de recherche"
  },
  "de": {
    "useCountryLanguage": "Ländersprache automatisch verwenden",
    "platformPages": "Plattformseiten",
    "researchPanelPages": "Seiten der Forschungspanels"
  },
  "es": {
    "useCountryLanguage": "Usar automáticamente el idioma del país",
    "platformPages": "Páginas de plataformas",
    "researchPanelPages": "Páginas de paneles de investigación"
  },
  "pt": {
    "useCountryLanguage": "Usar automaticamente o idioma do país",
    "platformPages": "Páginas das plataformas",
    "researchPanelPages": "Páginas dos painéis de investigação"
  },
  "ar": {
    "useCountryLanguage": "استخدام لغة البلد تلقائيًا",
    "platformPages": "صفحات المنصات",
    "researchPanelPages": "صفحات لوحات البحث"
  },
  "hi": {
    "useCountryLanguage": "देश की भाषा अपने आप उपयोग करें",
    "platformPages": "प्लेटफ़ॉर्म पेज",
    "researchPanelPages": "शोध पैनल पेज"
  },
  "zh": {
    "useCountryLanguage": "自动使用国家语言",
    "platformPages": "平台页面",
    "researchPanelPages": "研究小组页面"
  },
  "bn": {
    "useCountryLanguage": "দেশের ভাষা স্বয়ংক্রিয়ভাবে ব্যবহার করুন",
    "platformPages": "প্ল্যাটফর্ম পেজ",
    "researchPanelPages": "গবেষণা প্যানেলের পেজ"
  },
  "ur": {
    "useCountryLanguage": "ملک کی زبان خودکار استعمال کریں",
    "platformPages": "پلیٹ فارم صفحات",
    "researchPanelPages": "تحقیقی پینل صفحات"
  },
  "am": {
    "useCountryLanguage": "የሀገርን ቋንቋ በራስ-ሰር ይጠቀሙ",
    "platformPages": "የመድረክ ገጾች",
    "researchPanelPages": "የምርምር ፓነል ገጾች"
  },
  "ha": {
    "useCountryLanguage": "Yi amfani da harshen ƙasa kai tsaye",
    "platformPages": "Shafukan dandamali",
    "researchPanelPages": "Shafukan ƙungiyoyin bincike"
  },
  "yo": {
    "useCountryLanguage": "Lo èdè orílẹ̀-èdè láìfọwọ́sí",
    "platformPages": "Àwọn ojú-ìwé pẹpẹ",
    "researchPanelPages": "Àwọn ojú-ìwé ẹgbẹ́ ìwádìí"
  },
  "rw": {
    "useCountryLanguage": "Koresha ururimi rw’igihugu mu buryo bwikora",
    "platformPages": "Imbuga z’imbuga z’akazi",
    "researchPanelPages": "Imbuga z’amatsinda y’ubushakashatsi"
  },
  "so": {
    "useCountryLanguage": "Si toos ah u isticmaal luqadda dalka",
    "platformPages": "Bogagga madalaha",
    "researchPanelPages": "Bogagga kooxaha cilmi-baarista"
  }
};
for(const [code,words] of Object.entries(NH_GLOBAL_ACCESS_WORDS))Object.assign(NH_UI[code],words);

const NH_OVERSEAS_SAFETY_WORDS={
  "en": {
    "overseasSafetyNote": "Before accepting an overseas job, verify the employer and recruiter, confirm the work permit through the destination country’s official immigration authority, read the contract and never pay for a guaranteed job or visa."
  },
  "sw": {
    "overseasSafetyNote": "Kabla ya kukubali kazi nje ya nchi, hakiki mwajiri na wakala, thibitisha kibali cha kazi kupitia mamlaka rasmi ya uhamiaji ya nchi unakoenda, soma mkataba na usilipe mtu anayehakikisha kazi au visa."
  },
  "fr": {
    "overseasSafetyNote": "Avant d’accepter un emploi à l’étranger, vérifiez l’employeur et le recruteur, confirmez le permis de travail auprès de l’autorité officielle d’immigration du pays de destination, lisez le contrat et ne payez jamais pour une promesse d’emploi ou de visa."
  },
  "de": {
    "overseasSafetyNote": "Prüfen Sie vor Annahme einer Stelle im Ausland den Arbeitgeber und Vermittler, bestätigen Sie die Arbeitserlaubnis bei der offiziellen Einwanderungsbehörde des Ziellandes, lesen Sie den Vertrag und zahlen Sie niemals für eine garantierte Stelle oder ein Visum."
  },
  "es": {
    "overseasSafetyNote": "Antes de aceptar un empleo en el extranjero, verifica al empleador y al reclutador, confirma el permiso de trabajo con la autoridad oficial de inmigración del país de destino, lee el contrato y nunca pagues por un empleo o visado garantizado."
  },
  "pt": {
    "overseasSafetyNote": "Antes de aceitar um emprego no estrangeiro, confirme o empregador e o recrutador, verifique a autorização de trabalho junto da autoridade oficial de imigração do destino, leia o contrato e nunca pague por uma vaga ou visto garantido."
  },
  "ar": {
    "overseasSafetyNote": "قبل قبول وظيفة في الخارج، تحقق من صاحب العمل ووكيل التوظيف، وتأكد من تصريح العمل عبر سلطة الهجرة الرسمية في بلد الوجهة، واقرأ العقد ولا تدفع أبدًا مقابل وظيفة أو تأشيرة مضمونة."
  },
  "hi": {
    "overseasSafetyNote": "विदेश में नौकरी स्वीकार करने से पहले नियोक्ता और भर्ती एजेंट की जाँच करें, गंतव्य देश के आधिकारिक आव्रजन प्राधिकरण से वर्क परमिट की पुष्टि करें, अनुबंध पढ़ें और गारंटीकृत नौकरी या वीज़ा के लिए कभी भुगतान न करें।"
  },
  "zh": {
    "overseasSafetyNote": "接受海外工作前，请核实雇主和招聘人员，通过目的地国家官方移民机构确认工作许可，仔细阅读合同，切勿为所谓保证的工作或签证付费。"
  },
  "bn": {
    "overseasSafetyNote": "বিদেশে চাকরি গ্রহণের আগে নিয়োগকর্তা ও নিয়োগকারীকে যাচাই করুন, গন্তব্য দেশের সরকারি অভিবাসন কর্তৃপক্ষের মাধ্যমে ওয়ার্ক পারমিট নিশ্চিত করুন, চুক্তি পড়ুন এবং নিশ্চিত চাকরি বা ভিসার জন্য কখনো অর্থ দেবেন না।"
  },
  "ur": {
    "overseasSafetyNote": "بیرونِ ملک ملازمت قبول کرنے سے پہلے آجر اور بھرتی کنندہ کی تصدیق کریں، منزل کے ملک کے سرکاری امیگریشن ادارے سے ورک پرمٹ کی تصدیق لیں، معاہدہ پڑھیں اور یقینی ملازمت یا ویزا کے لیے کبھی ادائیگی نہ کریں۔"
  },
  "am": {
    "overseasSafetyNote": "በውጭ ሀገር ሥራ ከመቀበልዎ በፊት አሰሪውንና ቅጥር ወኪሉን ያረጋግጡ፣ የሥራ ፈቃዱን በመዳረሻ ሀገር ኦፊሴላዊ የኢሚግሬሽን ባለሥልጣን ያረጋግጡ፣ ውሉን ያንብቡ እና ለተረጋገጠ ሥራ ወይም ቪዛ ፈጽሞ አይክፈሉ።"
  },
  "ha": {
    "overseasSafetyNote": "Kafin ka amince da aiki a ƙasashen waje, tabbatar da mai ɗaukar aiki da wakilin daukar ma’aikata, duba izinin aiki ta hukumar shige da fice ta hukuma ta ƙasar da za ka je, karanta kwangila, kuma kada ka biya kuɗi don aikin ko biza da aka ce tabbatacce ne."
  },
  "yo": {
    "overseasSafetyNote": "Kí o tó gba iṣẹ́ ní òkèèrè, jẹ́rìí agbanisíṣẹ́ àti aṣojú ìgbaniṣẹ́, ṣàyẹ̀wò ìwé àṣẹ iṣẹ́ nípasẹ̀ àjọ ìṣílọ òfin orílẹ̀-èdè tí o ń lọ, ka àdéhùn, má sì san owó fún iṣẹ́ tàbí fisa tí wọ́n sọ pé ó dájú."
  },
  "rw": {
    "overseasSafetyNote": "Mbere yo kwemera akazi mu mahanga, genzura umukoresha n’umuhuza, wemeze uruhushya rwo gukora ukoresheje urwego rwemewe rushinzwe abinjira n’abasohoka mu gihugu ujya, soma amasezerano kandi ntuzigere wishyura ngo ugurirwe akazi cyangwa visa byizewe."
  },
  "so": {
    "overseasSafetyNote": "Ka hor intaadan aqbalin shaqo dibadda ah, xaqiiji loo-shaqeeyaha iyo wakiilka shaqaaleysiinta, ka hubi oggolaanshaha shaqada hay’adda socdaalka rasmiga ah ee dalka aad tegayso, akhri heshiiska, hana bixin lacag shaqo ama fiiso la hubo."
  }
};
for(const [code,words] of Object.entries(NH_OVERSEAS_SAFETY_WORDS))Object.assign(NH_UI[code],words);

const NH_CAREER_TAG_WORDS={
  "en": {
    "globalCareersTag": "Global careers",
    "africaGlobalTag": "Africa & global",
    "eastAfricaTag": "East Africa",
    "africaCareersTag": "Africa careers",
    "kenyaCareersTag": "Kenya careers",
    "kenyaRegionTag": "Kenya & region",
    "regionalCareersTag": "Regional careers",
    "healthEducationTag": "Health & education"
  },
  "sw": {
    "globalCareersTag": "Ajira za kimataifa",
    "africaGlobalTag": "Afrika na kimataifa",
    "eastAfricaTag": "Afrika Mashariki",
    "africaCareersTag": "Ajira Afrika",
    "kenyaCareersTag": "Ajira Kenya",
    "kenyaRegionTag": "Kenya na eneo jirani",
    "regionalCareersTag": "Ajira za kikanda",
    "healthEducationTag": "Afya na elimu"
  },
  "fr": {
    "globalCareersTag": "Carrières mondiales",
    "africaGlobalTag": "Afrique et monde",
    "eastAfricaTag": "Afrique de l’Est",
    "africaCareersTag": "Carrières en Afrique",
    "kenyaCareersTag": "Carrières au Kenya",
    "kenyaRegionTag": "Kenya et région",
    "regionalCareersTag": "Carrières régionales",
    "healthEducationTag": "Santé et éducation"
  },
  "de": {
    "globalCareersTag": "Globale Karrieren",
    "africaGlobalTag": "Afrika und weltweit",
    "eastAfricaTag": "Ostafrika",
    "africaCareersTag": "Karrieren in Afrika",
    "kenyaCareersTag": "Karrieren in Kenia",
    "kenyaRegionTag": "Kenia und Region",
    "regionalCareersTag": "Regionale Karrieren",
    "healthEducationTag": "Gesundheit und Bildung"
  },
  "es": {
    "globalCareersTag": "Empleo global",
    "africaGlobalTag": "África y global",
    "eastAfricaTag": "África Oriental",
    "africaCareersTag": "Empleo en África",
    "kenyaCareersTag": "Empleo en Kenia",
    "kenyaRegionTag": "Kenia y región",
    "regionalCareersTag": "Empleo regional",
    "healthEducationTag": "Salud y educación"
  },
  "pt": {
    "globalCareersTag": "Carreiras globais",
    "africaGlobalTag": "África e global",
    "eastAfricaTag": "África Oriental",
    "africaCareersTag": "Carreiras em África",
    "kenyaCareersTag": "Carreiras no Quénia",
    "kenyaRegionTag": "Quénia e região",
    "regionalCareersTag": "Carreiras regionais",
    "healthEducationTag": "Saúde e educação"
  },
  "ar": {
    "globalCareersTag": "وظائف عالمية",
    "africaGlobalTag": "أفريقيا والعالم",
    "eastAfricaTag": "شرق أفريقيا",
    "africaCareersTag": "وظائف في أفريقيا",
    "kenyaCareersTag": "وظائف في كينيا",
    "kenyaRegionTag": "كينيا والمنطقة",
    "regionalCareersTag": "وظائف إقليمية",
    "healthEducationTag": "الصحة والتعليم"
  },
  "hi": {
    "globalCareersTag": "वैश्विक करियर",
    "africaGlobalTag": "अफ्रीका और वैश्विक",
    "eastAfricaTag": "पूर्वी अफ्रीका",
    "africaCareersTag": "अफ्रीका में करियर",
    "kenyaCareersTag": "केन्या में करियर",
    "kenyaRegionTag": "केन्या और क्षेत्र",
    "regionalCareersTag": "क्षेत्रीय करियर",
    "healthEducationTag": "स्वास्थ्य और शिक्षा"
  },
  "zh": {
    "globalCareersTag": "全球职业机会",
    "africaGlobalTag": "非洲及全球",
    "eastAfricaTag": "东非",
    "africaCareersTag": "非洲职业机会",
    "kenyaCareersTag": "肯尼亚职业机会",
    "kenyaRegionTag": "肯尼亚及周边地区",
    "regionalCareersTag": "区域职业机会",
    "healthEducationTag": "医疗与教育"
  },
  "bn": {
    "globalCareersTag": "বৈশ্বিক ক্যারিয়ার",
    "africaGlobalTag": "আফ্রিকা ও বৈশ্বিক",
    "eastAfricaTag": "পূর্ব আফ্রিকা",
    "africaCareersTag": "আফ্রিকায় ক্যারিয়ার",
    "kenyaCareersTag": "কেনিয়ায় ক্যারিয়ার",
    "kenyaRegionTag": "কেনিয়া ও অঞ্চল",
    "regionalCareersTag": "আঞ্চলিক ক্যারিয়ার",
    "healthEducationTag": "স্বাস্থ্য ও শিক্ষা"
  },
  "ur": {
    "globalCareersTag": "عالمی کیریئر",
    "africaGlobalTag": "افریقہ اور عالمی",
    "eastAfricaTag": "مشرقی افریقہ",
    "africaCareersTag": "افریقہ میں کیریئر",
    "kenyaCareersTag": "کینیا میں کیریئر",
    "kenyaRegionTag": "کینیا اور خطہ",
    "regionalCareersTag": "علاقائی کیریئر",
    "healthEducationTag": "صحت اور تعلیم"
  },
  "am": {
    "globalCareersTag": "ዓለም አቀፍ ሙያዎች",
    "africaGlobalTag": "አፍሪካና ዓለም አቀፍ",
    "eastAfricaTag": "ምሥራቅ አፍሪካ",
    "africaCareersTag": "በአፍሪካ ያሉ ሙያዎች",
    "kenyaCareersTag": "በኬንያ ያሉ ሙያዎች",
    "kenyaRegionTag": "ኬንያና አካባቢው",
    "regionalCareersTag": "የክልል ሙያዎች",
    "healthEducationTag": "ጤናና ትምህርት"
  },
  "ha": {
    "globalCareersTag": "Ayyukan duniya",
    "africaGlobalTag": "Afirka da duniya",
    "eastAfricaTag": "Gabashin Afirka",
    "africaCareersTag": "Ayyukan Afirka",
    "kenyaCareersTag": "Ayyukan Kenya",
    "kenyaRegionTag": "Kenya da yankin",
    "regionalCareersTag": "Ayyukan yankuna",
    "healthEducationTag": "Lafiya da ilimi"
  },
  "yo": {
    "globalCareersTag": "Àwọn iṣẹ́ àgbáyé",
    "africaGlobalTag": "Áfríkà àti àgbáyé",
    "eastAfricaTag": "Ìlà-oòrùn Áfríkà",
    "africaCareersTag": "Àwọn iṣẹ́ ní Áfríkà",
    "kenyaCareersTag": "Àwọn iṣẹ́ ní Kenya",
    "kenyaRegionTag": "Kenya àti agbègbè rẹ̀",
    "regionalCareersTag": "Àwọn iṣẹ́ agbègbè",
    "healthEducationTag": "Ìlera àti ẹ̀kọ́"
  },
  "rw": {
    "globalCareersTag": "Imirimo mpuzamahanga",
    "africaGlobalTag": "Afurika n’isi yose",
    "eastAfricaTag": "Afurika y’Iburasirazuba",
    "africaCareersTag": "Akazi muri Afurika",
    "kenyaCareersTag": "Akazi muri Kenya",
    "kenyaRegionTag": "Kenya n’akarere",
    "regionalCareersTag": "Akazi ko mu karere",
    "healthEducationTag": "Ubuzima n’uburezi"
  },
  "so": {
    "globalCareersTag": "Shaqooyin caalami ah",
    "africaGlobalTag": "Afrika iyo caalami",
    "eastAfricaTag": "Bariga Afrika",
    "africaCareersTag": "Shaqooyin Afrika",
    "kenyaCareersTag": "Shaqooyin Kenya",
    "kenyaRegionTag": "Kenya iyo gobolka",
    "regionalCareersTag": "Shaqooyin goboleed",
    "healthEducationTag": "Caafimaad iyo waxbarasho"
  }
};
for(const [code,words] of Object.entries(NH_CAREER_TAG_WORDS))Object.assign(NH_UI[code],words);

const NH_WATCHLIST_KICKER_WORDS={
  "en": {
    "employerWatchlistKicker": "Employer watchlist"
  },
  "sw": {
    "employerWatchlistKicker": "Orodha ya waajiri unaowafuatilia"
  },
  "fr": {
    "employerWatchlistKicker": "Liste de suivi des employeurs"
  },
  "de": {
    "employerWatchlistKicker": "Arbeitgeber-Merkliste"
  },
  "es": {
    "employerWatchlistKicker": "Lista de seguimiento de empleadores"
  },
  "pt": {
    "employerWatchlistKicker": "Lista de acompanhamento de empregadores"
  },
  "ar": {
    "employerWatchlistKicker": "قائمة متابعة أصحاب العمل"
  },
  "hi": {
    "employerWatchlistKicker": "नियोक्ता वॉचलिस्ट"
  },
  "zh": {
    "employerWatchlistKicker": "雇主关注列表"
  },
  "bn": {
    "employerWatchlistKicker": "নিয়োগকর্তা ওয়াচলিস্ট"
  },
  "ur": {
    "employerWatchlistKicker": "آجر کی واچ لسٹ"
  },
  "am": {
    "employerWatchlistKicker": "የአሰሪ ክትትል ዝርዝር"
  },
  "ha": {
    "employerWatchlistKicker": "Jerin masu ɗaukar aiki da ake sa ido a kansu"
  },
  "yo": {
    "employerWatchlistKicker": "Àkójọ agbanisíṣẹ́ tí o ń tọ́pinpin"
  },
  "rw": {
    "employerWatchlistKicker": "Urutonde rw’abakoresha ukurikirana"
  },
  "so": {
    "employerWatchlistKicker": "Liiska loo-shaqeeyayaasha aad la socoto"
  }
};
for(const [code,words] of Object.entries(NH_WATCHLIST_KICKER_WORDS))Object.assign(NH_UI[code],words);

const NH_COURSE_PROVIDER_WORDS={
  "en": {
    "featuredLabel": "Featured",
    "uniAthenaDesc": "Free short courses in professional skills",
    "unescoOpenLearningDesc": "Education, science and culture",
    "openLearnDesc": "Open University free courses",
    "faoLearningDesc": "Agriculture and food systems"
  },
  "sw": {
    "featuredLabel": "Zilizochaguliwa",
    "uniAthenaDesc": "Kozi fupi za bure za ujuzi wa kitaalamu",
    "unescoOpenLearningDesc": "Elimu, sayansi na utamaduni",
    "openLearnDesc": "Kozi za bure za Open University",
    "faoLearningDesc": "Kilimo na mifumo ya chakula"
  },
  "fr": {
    "featuredLabel": "À la une",
    "uniAthenaDesc": "Cours courts gratuits en compétences professionnelles",
    "unescoOpenLearningDesc": "Éducation, science et culture",
    "openLearnDesc": "Cours gratuits de l’Open University",
    "faoLearningDesc": "Agriculture et systèmes alimentaires"
  },
  "de": {
    "featuredLabel": "Empfohlen",
    "uniAthenaDesc": "Kostenlose Kurzkurse zu beruflichen Kompetenzen",
    "unescoOpenLearningDesc": "Bildung, Wissenschaft und Kultur",
    "openLearnDesc": "Kostenlose Kurse der Open University",
    "faoLearningDesc": "Landwirtschaft und Ernährungssysteme"
  },
  "es": {
    "featuredLabel": "Destacado",
    "uniAthenaDesc": "Cursos cortos gratuitos de competencias profesionales",
    "unescoOpenLearningDesc": "Educación, ciencia y cultura",
    "openLearnDesc": "Cursos gratuitos de Open University",
    "faoLearningDesc": "Agricultura y sistemas alimentarios"
  },
  "pt": {
    "featuredLabel": "Em destaque",
    "uniAthenaDesc": "Cursos curtos gratuitos de competências profissionais",
    "unescoOpenLearningDesc": "Educação, ciência e cultura",
    "openLearnDesc": "Cursos gratuitos da Open University",
    "faoLearningDesc": "Agricultura e sistemas alimentares"
  },
  "ar": {
    "featuredLabel": "مميز",
    "uniAthenaDesc": "دورات قصيرة مجانية في المهارات المهنية",
    "unescoOpenLearningDesc": "التعليم والعلوم والثقافة",
    "openLearnDesc": "دورات مجانية من الجامعة المفتوحة",
    "faoLearningDesc": "الزراعة والنظم الغذائية"
  },
  "hi": {
    "featuredLabel": "विशेष",
    "uniAthenaDesc": "पेशेवर कौशल के लिए निःशुल्क लघु पाठ्यक्रम",
    "unescoOpenLearningDesc": "शिक्षा, विज्ञान और संस्कृति",
    "openLearnDesc": "ओपन यूनिवर्सिटी के निःशुल्क पाठ्यक्रम",
    "faoLearningDesc": "कृषि और खाद्य प्रणालियाँ"
  },
  "zh": {
    "featuredLabel": "精选",
    "uniAthenaDesc": "免费的职业技能短期课程",
    "unescoOpenLearningDesc": "教育、科学与文化",
    "openLearnDesc": "开放大学免费课程",
    "faoLearningDesc": "农业与粮食系统"
  },
  "bn": {
    "featuredLabel": "বিশেষভাবে নির্বাচিত",
    "uniAthenaDesc": "পেশাগত দক্ষতার বিনামূল্যের স্বল্পমেয়াদি কোর্স",
    "unescoOpenLearningDesc": "শিক্ষা, বিজ্ঞান ও সংস্কৃতি",
    "openLearnDesc": "ওপেন ইউনিভার্সিটির বিনামূল্যের কোর্স",
    "faoLearningDesc": "কৃষি ও খাদ্যব্যবস্থা"
  },
  "ur": {
    "featuredLabel": "نمایاں",
    "uniAthenaDesc": "پیشہ ورانہ مہارتوں کے مفت مختصر کورسز",
    "unescoOpenLearningDesc": "تعلیم، سائنس اور ثقافت",
    "openLearnDesc": "اوپن یونیورسٹی کے مفت کورسز",
    "faoLearningDesc": "زراعت اور غذائی نظام"
  },
  "am": {
    "featuredLabel": "ተመራጭ",
    "uniAthenaDesc": "በሙያዊ ክህሎቶች ላይ ነፃ አጭር ኮርሶች",
    "unescoOpenLearningDesc": "ትምህርት፣ ሳይንስና ባህል",
    "openLearnDesc": "የOpen University ነፃ ኮርሶች",
    "faoLearningDesc": "ግብርናና የምግብ ስርዓቶች"
  },
  "ha": {
    "featuredLabel": "Zaɓaɓɓu",
    "uniAthenaDesc": "Darussan gajeru kyauta kan ƙwarewar sana’a",
    "unescoOpenLearningDesc": "Ilimi, kimiyya da al’adu",
    "openLearnDesc": "Darussan Open University kyauta",
    "faoLearningDesc": "Noma da tsarin abinci"
  },
  "yo": {
    "featuredLabel": "Àwọn tí a yàn",
    "uniAthenaDesc": "Àwọn kúròósì kúkúrú ọ̀fẹ́ nípa ọgbọ́n iṣẹ́",
    "unescoOpenLearningDesc": "Ẹ̀kọ́, sáyẹ́ǹsì àti àṣà",
    "openLearnDesc": "Àwọn kúròósì ọ̀fẹ́ Open University",
    "faoLearningDesc": "Iṣẹ́ àgbẹ̀ àti ètò oúnjẹ"
  },
  "rw": {
    "featuredLabel": "Byatoranyijwe",
    "uniAthenaDesc": "Amasomo magufi y’ubuntu ku bumenyi bw’umwuga",
    "unescoOpenLearningDesc": "Uburezi, siyansi n’umuco",
    "openLearnDesc": "Amasomo y’ubuntu ya Open University",
    "faoLearningDesc": "Ubuhinzi n’imikorere y’ibiribwa"
  },
  "so": {
    "featuredLabel": "La xushay",
    "uniAthenaDesc": "Koorsooyin gaagaaban oo bilaash ah oo ku saabsan xirfadaha shaqada",
    "unescoOpenLearningDesc": "Waxbarasho, saynis iyo dhaqan",
    "openLearnDesc": "Koorsooyin bilaash ah oo Open University ah",
    "faoLearningDesc": "Beeraha iyo nidaamyada cuntada"
  }
};
for(const [code,words] of Object.entries(NH_COURSE_PROVIDER_WORDS))Object.assign(NH_UI[code],words);

const NH_SCHOLARSHIP_REGION_WORDS={
  "en": {
    "germanyWorldwide": "Germany / Worldwide"
  },
  "sw": {
    "germanyWorldwide": "Ujerumani / Dunia nzima"
  },
  "fr": {
    "germanyWorldwide": "Allemagne / Monde entier"
  },
  "de": {
    "germanyWorldwide": "Deutschland / Weltweit"
  },
  "es": {
    "germanyWorldwide": "Alemania / En todo el mundo"
  },
  "pt": {
    "germanyWorldwide": "Alemanha / Todo o mundo"
  },
  "ar": {
    "germanyWorldwide": "ألمانيا / جميع أنحاء العالم"
  },
  "hi": {
    "germanyWorldwide": "जर्मनी / दुनिया भर में"
  },
  "zh": {
    "germanyWorldwide": "德国 / 全球"
  },
  "bn": {
    "germanyWorldwide": "জার্মানি / বিশ্বব্যাপী"
  },
  "ur": {
    "germanyWorldwide": "جرمنی / دنیا بھر میں"
  },
  "am": {
    "germanyWorldwide": "ጀርመን / በዓለም ዙሪያ"
  },
  "ha": {
    "germanyWorldwide": "Jamus / A duk duniya"
  },
  "yo": {
    "germanyWorldwide": "Germany / Káàkiri ayé"
  },
  "rw": {
    "germanyWorldwide": "Ubudage / Ku isi hose"
  },
  "so": {
    "germanyWorldwide": "Jarmalka / Adduunka oo dhan"
  }
};
for(const [code,words] of Object.entries(NH_SCHOLARSHIP_REGION_WORDS))Object.assign(NH_UI[code],words);

const NH_START_LEARNING_CTA_WORDS={
  "en": {
    "startLearningCta": "Start learning"
  },
  "sw": {
    "startLearningCta": "Anza kujifunza"
  },
  "fr": {
    "startLearningCta": "Commencer à apprendre"
  },
  "de": {
    "startLearningCta": "Jetzt lernen"
  },
  "es": {
    "startLearningCta": "Empezar a aprender"
  },
  "pt": {
    "startLearningCta": "Começar a aprender"
  },
  "ar": {
    "startLearningCta": "ابدأ التعلم"
  },
  "hi": {
    "startLearningCta": "सीखना शुरू करें"
  },
  "zh": {
    "startLearningCta": "开始学习"
  },
  "bn": {
    "startLearningCta": "শেখা শুরু করুন"
  },
  "ur": {
    "startLearningCta": "سیکھنا شروع کریں"
  },
  "am": {
    "startLearningCta": "መማር ይጀምሩ"
  },
  "ha": {
    "startLearningCta": "Fara koyo"
  },
  "yo": {
    "startLearningCta": "Bẹ̀rẹ̀ sí kọ́ ẹ̀kọ́"
  },
  "rw": {
    "startLearningCta": "Tangira kwiga"
  },
  "so": {
    "startLearningCta": "Bilow waxbarashada"
  }
};
for(const [code,words] of Object.entries(NH_START_LEARNING_CTA_WORDS))Object.assign(NH_UI[code],words);

const NH_JOB_CATEGORY_WORDS={
  "en": {
    "industryAdmin": "Admin & support",
    "industryOther": "Other"
  },
  "sw": {
    "industryAdmin": "Utawala na usaidizi",
    "industryOther": "Nyingine"
  },
  "fr": {
    "industryAdmin": "Administration et soutien",
    "industryOther": "Autre"
  },
  "de": {
    "industryAdmin": "Verwaltung und Unterstützung",
    "industryOther": "Sonstiges"
  },
  "es": {
    "industryAdmin": "Administración y apoyo",
    "industryOther": "Otros"
  },
  "pt": {
    "industryAdmin": "Administração e apoio",
    "industryOther": "Outro"
  },
  "ar": {
    "industryAdmin": "الإدارة والدعم",
    "industryOther": "أخرى"
  },
  "hi": {
    "industryAdmin": "प्रशासन और सहायता",
    "industryOther": "अन्य"
  },
  "zh": {
    "industryAdmin": "行政与支持",
    "industryOther": "其他"
  },
  "bn": {
    "industryAdmin": "প্রশাসন ও সহায়তা",
    "industryOther": "অন্যান্য"
  },
  "ur": {
    "industryAdmin": "انتظامیہ اور معاونت",
    "industryOther": "دیگر"
  },
  "am": {
    "industryAdmin": "አስተዳደርና ድጋፍ",
    "industryOther": "ሌላ"
  },
  "ha": {
    "industryAdmin": "Gudanarwa da tallafi",
    "industryOther": "Sauran"
  },
  "yo": {
    "industryAdmin": "Ìṣàkóso àti ìrànlọ́wọ́",
    "industryOther": "Òmíràn"
  },
  "rw": {
    "industryAdmin": "Ubuyobozi n’ubufasha",
    "industryOther": "Ibindi"
  },
  "so": {
    "industryAdmin": "Maamulka iyo taageerada",
    "industryOther": "Kale"
  }
};
for(const [code,words] of Object.entries(NH_JOB_CATEGORY_WORDS))Object.assign(NH_UI[code],words);

const NH_LOADING_WORDS={
  "en": {
    "loadingJobs": "Loading jobs…",
    "loadingCourses": "Loading courses…",
    "loadingScholarships": "Loading scholarships…"
  },
  "sw": {
    "loadingJobs": "Inapakia kazi…",
    "loadingCourses": "Inapakia kozi…",
    "loadingScholarships": "Inapakia ufadhili wa masomo…"
  },
  "fr": {
    "loadingJobs": "Chargement des offres…",
    "loadingCourses": "Chargement des cours…",
    "loadingScholarships": "Chargement des bourses…"
  },
  "de": {
    "loadingJobs": "Stellen werden geladen…",
    "loadingCourses": "Kurse werden geladen…",
    "loadingScholarships": "Stipendien werden geladen…"
  },
  "es": {
    "loadingJobs": "Cargando empleos…",
    "loadingCourses": "Cargando cursos…",
    "loadingScholarships": "Cargando becas…"
  },
  "pt": {
    "loadingJobs": "A carregar vagas…",
    "loadingCourses": "A carregar cursos…",
    "loadingScholarships": "A carregar bolsas…"
  },
  "ar": {
    "loadingJobs": "جارٍ تحميل الوظائف…",
    "loadingCourses": "جارٍ تحميل الدورات…",
    "loadingScholarships": "جارٍ تحميل المنح…"
  },
  "hi": {
    "loadingJobs": "नौकरियाँ लोड हो रही हैं…",
    "loadingCourses": "पाठ्यक्रम लोड हो रहे हैं…",
    "loadingScholarships": "छात्रवृत्तियाँ लोड हो रही हैं…"
  },
  "zh": {
    "loadingJobs": "正在加载职位…",
    "loadingCourses": "正在加载课程…",
    "loadingScholarships": "正在加载奖学金…"
  },
  "bn": {
    "loadingJobs": "চাকরি লোড হচ্ছে…",
    "loadingCourses": "কোর্স লোড হচ্ছে…",
    "loadingScholarships": "বৃত্তি লোড হচ্ছে…"
  },
  "ur": {
    "loadingJobs": "ملازمتیں لوڈ ہو رہی ہیں…",
    "loadingCourses": "کورسز لوڈ ہو رہے ہیں…",
    "loadingScholarships": "وظائف لوڈ ہو رہے ہیں…"
  },
  "am": {
    "loadingJobs": "የሥራ ቦታዎች በመጫን ላይ…",
    "loadingCourses": "ኮርሶች በመጫን ላይ…",
    "loadingScholarships": "ስኮላርሺፖች በመጫን ላይ…"
  },
  "ha": {
    "loadingJobs": "Ana loda guraben aiki…",
    "loadingCourses": "Ana loda darussa…",
    "loadingScholarships": "Ana loda tallafin karatu…"
  },
  "yo": {
    "loadingJobs": "A ń gbé àwọn iṣẹ́ wọlé…",
    "loadingCourses": "A ń gbé àwọn kúròósì wọlé…",
    "loadingScholarships": "A ń gbé àwọn ìrànlọ́wọ́ ẹ̀kọ́ wọlé…"
  },
  "rw": {
    "loadingJobs": "Imyanya y’akazi irimo gufunguka…",
    "loadingCourses": "Amasomo arimo gufunguka…",
    "loadingScholarships": "Buruse zirimo gufunguka…"
  },
  "so": {
    "loadingJobs": "Shaqooyinka waa la soo rarayaa…",
    "loadingCourses": "Koorsooyinka waa la soo rarayaa…",
    "loadingScholarships": "Deeqaha waxbarasho waa la soo rarayaa…"
  }
};
for(const [code,words] of Object.entries(NH_LOADING_WORDS))Object.assign(NH_UI[code],words);

const NH_REGION_PLACEHOLDER_WORDS={
  "en": {
    "chooseOrTypeRegion": "Choose or type a region",
    "typeStateProvinceRegion": "Type your state, province or region",
    "chooseCountryFirst": "Choose a country first"
  },
  "sw": {
    "chooseOrTypeRegion": "Chagua au andika eneo",
    "typeStateProvinceRegion": "Andika jimbo, mkoa au eneo lako",
    "chooseCountryFirst": "Chagua nchi kwanza"
  },
  "fr": {
    "chooseOrTypeRegion": "Choisissez ou saisissez une région",
    "typeStateProvinceRegion": "Saisissez votre État, province ou région",
    "chooseCountryFirst": "Choisissez d’abord un pays"
  },
  "de": {
    "chooseOrTypeRegion": "Region auswählen oder eingeben",
    "typeStateProvinceRegion": "Bundesland, Provinz oder Region eingeben",
    "chooseCountryFirst": "Wählen Sie zuerst ein Land"
  },
  "es": {
    "chooseOrTypeRegion": "Elige o escribe una región",
    "typeStateProvinceRegion": "Escribe tu estado, provincia o región",
    "chooseCountryFirst": "Primero elige un país"
  },
  "pt": {
    "chooseOrTypeRegion": "Escolha ou escreva uma região",
    "typeStateProvinceRegion": "Escreva o seu estado, província ou região",
    "chooseCountryFirst": "Escolha primeiro um país"
  },
  "ar": {
    "chooseOrTypeRegion": "اختر منطقة أو اكتبها",
    "typeStateProvinceRegion": "اكتب الولاية أو المقاطعة أو المنطقة",
    "chooseCountryFirst": "اختر بلدًا أولًا"
  },
  "hi": {
    "chooseOrTypeRegion": "क्षेत्र चुनें या लिखें",
    "typeStateProvinceRegion": "अपना राज्य, प्रांत या क्षेत्र लिखें",
    "chooseCountryFirst": "पहले देश चुनें"
  },
  "zh": {
    "chooseOrTypeRegion": "选择或输入地区",
    "typeStateProvinceRegion": "输入您的州、省或地区",
    "chooseCountryFirst": "请先选择国家"
  },
  "bn": {
    "chooseOrTypeRegion": "অঞ্চল বেছে নিন বা লিখুন",
    "typeStateProvinceRegion": "আপনার রাজ্য, প্রদেশ বা অঞ্চল লিখুন",
    "chooseCountryFirst": "প্রথমে একটি দেশ বেছে নিন"
  },
  "ur": {
    "chooseOrTypeRegion": "علاقہ منتخب کریں یا لکھیں",
    "typeStateProvinceRegion": "اپنی ریاست، صوبہ یا علاقہ لکھیں",
    "chooseCountryFirst": "پہلے ملک منتخب کریں"
  },
  "am": {
    "chooseOrTypeRegion": "ክልል ይምረጡ ወይም ይጻፉ",
    "typeStateProvinceRegion": "ግዛትዎን፣ ክፍለ ሀገርዎን ወይም ክልልዎን ይጻፉ",
    "chooseCountryFirst": "መጀመሪያ ሀገር ይምረጡ"
  },
  "ha": {
    "chooseOrTypeRegion": "Zaɓi ko rubuta yanki",
    "typeStateProvinceRegion": "Rubuta jiharka, lardi ko yankinka",
    "chooseCountryFirst": "Da farko zaɓi ƙasa"
  },
  "yo": {
    "chooseOrTypeRegion": "Yan agbègbè tàbí kọ ọ́ sílẹ̀",
    "typeStateProvinceRegion": "Kọ ìpínlẹ̀, agbègbè tàbí ìpín rẹ sílẹ̀",
    "chooseCountryFirst": "Yan orílẹ̀-èdè kọ́kọ́"
  },
  "rw": {
    "chooseOrTypeRegion": "Hitamo cyangwa wandike akarere",
    "typeStateProvinceRegion": "Andika intara cyangwa akarere kawe",
    "chooseCountryFirst": "Banza uhitemo igihugu"
  },
  "so": {
    "chooseOrTypeRegion": "Dooro ama qor gobol",
    "typeStateProvinceRegion": "Qor gobolka ama maamulka deegaankaaga",
    "chooseCountryFirst": "Marka hore dooro dal"
  }
};
for(const [code,words] of Object.entries(NH_REGION_PLACEHOLDER_WORDS))Object.assign(NH_UI[code],words);

const NH_POST_VALIDATION_WORDS={
  "en": {
    "jobTitleTooShort": "Give the job a clear title (at least 4 characters).",
    "addWorkLocation": "Add a town, neighbourhood or work location.",
    "chooseWorkType": "Choose the type of work.",
    "chooseSector": "Choose a sector.",
    "jobDescriptionTooShort": "Describe the work in at least 30 characters.",
    "validEmailRequired": "Enter a valid email address.",
    "validPhoneRequired": "Enter a phone number with 7 to 15 digits.",
    "httpsLinkRequired": "Enter a full link starting with https://",
    "chooseApplyMethod": "Choose how people should apply."
  },
  "sw": {
    "jobTitleTooShort": "Weka kichwa cha kazi kilicho wazi (angalau herufi 4).",
    "addWorkLocation": "Ongeza mji, kitongoji au eneo la kazi.",
    "chooseWorkType": "Chagua aina ya kazi.",
    "chooseSector": "Chagua sekta.",
    "jobDescriptionTooShort": "Eleza kazi kwa angalau herufi 30.",
    "validEmailRequired": "Weka anwani sahihi ya barua pepe.",
    "validPhoneRequired": "Weka nambari ya simu yenye tarakimu 7 hadi 15.",
    "httpsLinkRequired": "Weka kiungo kamili kinachoanza na https://",
    "chooseApplyMethod": "Chagua jinsi watu wanavyopaswa kutuma maombi."
  },
  "fr": {
    "jobTitleTooShort": "Donnez un intitulé clair (au moins 4 caractères).",
    "addWorkLocation": "Ajoutez une ville, un quartier ou un lieu de travail.",
    "chooseWorkType": "Choisissez le type de travail.",
    "chooseSector": "Choisissez un secteur.",
    "jobDescriptionTooShort": "Décrivez le travail en au moins 30 caractères.",
    "validEmailRequired": "Saisissez une adresse e-mail valide.",
    "validPhoneRequired": "Saisissez un numéro de téléphone de 7 à 15 chiffres.",
    "httpsLinkRequired": "Saisissez un lien complet commençant par https://",
    "chooseApplyMethod": "Choisissez comment les candidats doivent postuler."
  },
  "de": {
    "jobTitleTooShort": "Geben Sie einen klaren Stellentitel ein (mindestens 4 Zeichen).",
    "addWorkLocation": "Geben Sie einen Ort, Stadtteil oder Arbeitsort an.",
    "chooseWorkType": "Wählen Sie die Art der Arbeit.",
    "chooseSector": "Wählen Sie eine Branche.",
    "jobDescriptionTooShort": "Beschreiben Sie die Arbeit mit mindestens 30 Zeichen.",
    "validEmailRequired": "Geben Sie eine gültige E-Mail-Adresse ein.",
    "validPhoneRequired": "Geben Sie eine Telefonnummer mit 7 bis 15 Ziffern ein.",
    "httpsLinkRequired": "Geben Sie einen vollständigen Link ein, der mit https:// beginnt.",
    "chooseApplyMethod": "Wählen Sie aus, wie sich Interessierte bewerben sollen."
  },
  "es": {
    "jobTitleTooShort": "Escribe un título claro (al menos 4 caracteres).",
    "addWorkLocation": "Añade una ciudad, barrio o lugar de trabajo.",
    "chooseWorkType": "Elige el tipo de trabajo.",
    "chooseSector": "Elige un sector.",
    "jobDescriptionTooShort": "Describe el trabajo con al menos 30 caracteres.",
    "validEmailRequired": "Introduce una dirección de correo válida.",
    "validPhoneRequired": "Introduce un teléfono de 7 a 15 dígitos.",
    "httpsLinkRequired": "Introduce un enlace completo que empiece por https://",
    "chooseApplyMethod": "Elige cómo deben solicitar el puesto las personas interesadas."
  },
  "pt": {
    "jobTitleTooShort": "Escreva um título claro (pelo menos 4 caracteres).",
    "addWorkLocation": "Indique uma cidade, bairro ou local de trabalho.",
    "chooseWorkType": "Escolha o tipo de trabalho.",
    "chooseSector": "Escolha um setor.",
    "jobDescriptionTooShort": "Descreva o trabalho com pelo menos 30 caracteres.",
    "validEmailRequired": "Introduza um endereço de e-mail válido.",
    "validPhoneRequired": "Introduza um número de telefone com 7 a 15 dígitos.",
    "httpsLinkRequired": "Introduza um link completo que comece por https://",
    "chooseApplyMethod": "Escolha como as pessoas devem candidatar-se."
  },
  "ar": {
    "jobTitleTooShort": "اكتب عنوانًا واضحًا للوظيفة (4 أحرف على الأقل).",
    "addWorkLocation": "أضف مدينة أو حيًا أو موقع العمل.",
    "chooseWorkType": "اختر نوع العمل.",
    "chooseSector": "اختر قطاعًا.",
    "jobDescriptionTooShort": "صف العمل في 30 حرفًا على الأقل.",
    "validEmailRequired": "أدخل عنوان بريد إلكتروني صحيحًا.",
    "validPhoneRequired": "أدخل رقم هاتف من 7 إلى 15 رقمًا.",
    "httpsLinkRequired": "أدخل رابطًا كاملًا يبدأ بـ https://",
    "chooseApplyMethod": "اختر طريقة التقديم للوظيفة."
  },
  "hi": {
    "jobTitleTooShort": "स्पष्ट नौकरी शीर्षक दें (कम से कम 4 अक्षर)।",
    "addWorkLocation": "शहर, मोहल्ला या कार्यस्थल जोड़ें।",
    "chooseWorkType": "काम का प्रकार चुनें।",
    "chooseSector": "उद्योग चुनें।",
    "jobDescriptionTooShort": "काम का विवरण कम से कम 30 अक्षरों में लिखें।",
    "validEmailRequired": "मान्य ईमेल पता दर्ज करें।",
    "validPhoneRequired": "7 से 15 अंकों वाला फ़ोन नंबर दर्ज करें।",
    "httpsLinkRequired": "https:// से शुरू होने वाला पूरा लिंक दर्ज करें।",
    "chooseApplyMethod": "आवेदन करने का तरीका चुनें।"
  },
  "zh": {
    "jobTitleTooShort": "请填写清晰的职位名称（至少 4 个字符）。",
    "addWorkLocation": "请填写城镇、社区或工作地点。",
    "chooseWorkType": "请选择工作类型。",
    "chooseSector": "请选择行业。",
    "jobDescriptionTooShort": "工作说明至少需要 30 个字符。",
    "validEmailRequired": "请输入有效的电子邮件地址。",
    "validPhoneRequired": "请输入 7 至 15 位数字的电话号码。",
    "httpsLinkRequired": "请输入以 https:// 开头的完整链接。",
    "chooseApplyMethod": "请选择求职者的申请方式。"
  },
  "bn": {
    "jobTitleTooShort": "স্পষ্ট চাকরির শিরোনাম দিন (কমপক্ষে ৪টি অক্ষর)।",
    "addWorkLocation": "শহর, পাড়া বা কাজের স্থান যোগ করুন।",
    "chooseWorkType": "কাজের ধরন বেছে নিন।",
    "chooseSector": "খাত বেছে নিন।",
    "jobDescriptionTooShort": "কমপক্ষে ৩০ অক্ষরে কাজের বিবরণ লিখুন।",
    "validEmailRequired": "সঠিক ইমেইল ঠিকানা লিখুন।",
    "validPhoneRequired": "৭ থেকে ১৫ সংখ্যার ফোন নম্বর লিখুন।",
    "httpsLinkRequired": "https:// দিয়ে শুরু হওয়া সম্পূর্ণ লিংক লিখুন।",
    "chooseApplyMethod": "আবেদন করার পদ্ধতি বেছে নিন।"
  },
  "ur": {
    "jobTitleTooShort": "واضح ملازمت کا عنوان دیں (کم از کم 4 حروف)۔",
    "addWorkLocation": "شہر، محلہ یا کام کی جگہ شامل کریں۔",
    "chooseWorkType": "کام کی قسم منتخب کریں۔",
    "chooseSector": "شعبہ منتخب کریں۔",
    "jobDescriptionTooShort": "کام کی تفصیل کم از کم 30 حروف میں لکھیں۔",
    "validEmailRequired": "درست ای میل پتہ درج کریں۔",
    "validPhoneRequired": "7 سے 15 ہندسوں کا فون نمبر درج کریں۔",
    "httpsLinkRequired": "https:// سے شروع ہونے والا مکمل لنک درج کریں۔",
    "chooseApplyMethod": "درخواست دینے کا طریقہ منتخب کریں۔"
  },
  "am": {
    "jobTitleTooShort": "ግልጽ የሥራ ርዕስ ይጻፉ (ቢያንስ 4 ፊደላት)።",
    "addWorkLocation": "ከተማ፣ ሰፈር ወይም የሥራ ቦታ ያክሉ።",
    "chooseWorkType": "የሥራ አይነት ይምረጡ።",
    "chooseSector": "ዘርፍ ይምረጡ።",
    "jobDescriptionTooShort": "ሥራውን ቢያንስ በ30 ፊደላት ይግለጹ።",
    "validEmailRequired": "ትክክለኛ የኢሜይል አድራሻ ያስገቡ።",
    "validPhoneRequired": "ከ7 እስከ 15 አሃዞች ያሉትን ስልክ ቁጥር ያስገቡ።",
    "httpsLinkRequired": "በ https:// የሚጀምር ሙሉ አገናኝ ያስገቡ።",
    "chooseApplyMethod": "ሰዎች እንዴት ማመልከት እንዳለባቸው ይምረጡ።"
  },
  "ha": {
    "jobTitleTooShort": "Ba da take mai bayyana aikin sosai (aƙalla haruffa 4).",
    "addWorkLocation": "Ƙara gari, unguwa ko wurin aiki.",
    "chooseWorkType": "Zaɓi nau’in aikin.",
    "chooseSector": "Zaɓi fanni.",
    "jobDescriptionTooShort": "Bayyana aikin da aƙalla haruffa 30.",
    "validEmailRequired": "Shigar da adireshin imel mai inganci.",
    "validPhoneRequired": "Shigar da lambar waya mai lambobi 7 zuwa 15.",
    "httpsLinkRequired": "Shigar da cikakkiyar hanya da ta fara da https://",
    "chooseApplyMethod": "Zaɓi yadda mutane za su nemi aikin."
  },
  "yo": {
    "jobTitleTooShort": "Fún iṣẹ́ náà ní orúkọ tó ṣe kedere (ó kéré tán lẹ́tà 4).",
    "addWorkLocation": "Fi ìlú, àdúgbò tàbí ibi iṣẹ́ kún un.",
    "chooseWorkType": "Yan irú iṣẹ́ náà.",
    "chooseSector": "Yan ẹ̀ka iṣẹ́.",
    "jobDescriptionTooShort": "Ṣàlàyé iṣẹ́ náà pẹ̀lú ó kéré tán lẹ́tà 30.",
    "validEmailRequired": "Tẹ àdírẹ́sì ímeèlì tó tọ́ sí i.",
    "validPhoneRequired": "Tẹ nọ́mbà fóònù tó ní nọ́mbà 7 sí 15 sí i.",
    "httpsLinkRequired": "Tẹ ìjápọ̀ kíkún tó bẹ̀rẹ̀ pẹ̀lú https:// sí i.",
    "chooseApplyMethod": "Yan bí àwọn ènìyàn ṣe lè fi ìbéèrè iṣẹ́ ránṣẹ́."
  },
  "rw": {
    "jobTitleTooShort": "Andika umutwe w’akazi usobanutse (inyuguti nibura 4).",
    "addWorkLocation": "Ongeraho umujyi, umudugudu cyangwa aho akazi gakorerwa.",
    "chooseWorkType": "Hitamo ubwoko bw’akazi.",
    "chooseSector": "Hitamo urwego.",
    "jobDescriptionTooShort": "Sobanura akazi ukoresheje inyuguti nibura 30.",
    "validEmailRequired": "Andika aderesi ya imeyili yemewe.",
    "validPhoneRequired": "Andika nimero ya telefoni ifite imibare 7 kugeza kuri 15.",
    "httpsLinkRequired": "Andika ihuza ryuzuye ritangirana na https://",
    "chooseApplyMethod": "Hitamo uko abantu bagomba gusaba akazi."
  },
  "so": {
    "jobTitleTooShort": "Sii cinwaan shaqo oo cad (ugu yaraan 4 xaraf).",
    "addWorkLocation": "Ku dar magaalo, xaafad ama goob shaqo.",
    "chooseWorkType": "Dooro nooca shaqada.",
    "chooseSector": "Dooro qaybta.",
    "jobDescriptionTooShort": "Sharax shaqada adigoo isticmaalaya ugu yaraan 30 xaraf.",
    "validEmailRequired": "Geli cinwaan iimayl oo sax ah.",
    "validPhoneRequired": "Geli lambar telefoon oo leh 7 ilaa 15 lambar.",
    "httpsLinkRequired": "Geli xiriir buuxa oo ka bilaabma https://",
    "chooseApplyMethod": "Dooro sida dadku u codsanayaan shaqada."
  }
};
for(const [code,words] of Object.entries(NH_POST_VALIDATION_WORDS))Object.assign(NH_UI[code],words);

const NH_FROM_SOURCE_WORDS={
  "en": {
    "fromSource": "from"
  },
  "sw": {
    "fromSource": "kutoka"
  },
  "fr": {
    "fromSource": "de"
  },
  "de": {
    "fromSource": "von"
  },
  "es": {
    "fromSource": "de"
  },
  "pt": {
    "fromSource": "de"
  },
  "ar": {
    "fromSource": "من"
  },
  "hi": {
    "fromSource": "से"
  },
  "zh": {
    "fromSource": "来自"
  },
  "bn": {
    "fromSource": "থেকে"
  },
  "ur": {
    "fromSource": "سے"
  },
  "am": {
    "fromSource": "ከ"
  },
  "ha": {
    "fromSource": "daga"
  },
  "yo": {
    "fromSource": "láti"
  },
  "rw": {
    "fromSource": "aturutse kuri"
  },
  "so": {
    "fromSource": "ka yimid"
  }
};
for(const [code,words] of Object.entries(NH_FROM_SOURCE_WORDS))Object.assign(NH_UI[code],words);

const LANGUAGE_PATH_RE=/^\/(en|sw|fr|de|es|pt|ar|hi|zh|bn|ur|am|ha|yo|rw|so)(?=\/|$)/;
function pathLanguage(){const match=window.location.pathname.match(LANGUAGE_PATH_RE);return match?match[1]:null;}
function stripLocalePath(pathname){return pathname.replace(LANGUAGE_PATH_RE,'')||'/';}
function currentLanguage(){const pathLang=pathLanguage();if(pathLang)return pathLang;const saved=localStorage.getItem('nh-language')||'auto';return saved==='auto'||NH_UI[saved]?saved:'auto';}
function syncLocalePath(){
 const pathLang=pathLanguage();
 if(pathLang){localStorage.setItem('nh-language',pathLang);return false;}
 const saved=localStorage.getItem('nh-language')||'auto';
 if(saved!=='auto'&&NH_UI[saved]){
  const pathname=window.location.pathname||'/';
  window.location.replace(`/${saved}${pathname==='/'?'/':pathname}${window.location.search}${window.location.hash}`);
  return true;
 }
 return false;
}
function localizeInternalLinks(root=document){
 const lang=pathLanguage();if(!lang)return;
 const links=[];
 if(root instanceof Element&&root.matches('a[href]'))links.push(root);
 root.querySelectorAll?.('a[href]').forEach(link=>links.push(link));
 for(const link of links){
  const href=link.getAttribute('href');
  if(!href||href.startsWith('#')||/^(mailto:|tel:|javascript:)/i.test(href))continue;
  try{
   const url=new URL(href,window.location.href);
   if(url.origin!==window.location.origin)continue;
   const clean=stripLocalePath(url.pathname);
   if(clean==='/api'||clean.startsWith('/api/'))continue;
   url.pathname=`/${lang}${clean==='/'?'/':clean}`;
   const localized=url.pathname+url.search+url.hash;
   if(localized!==href)link.setAttribute('href',localized);
  }catch{}
 }
}
let activeLanguage='en';
function languageDictionary(){return NH_UI[activeLanguage]||NH_UI.en}
export function t(key,fallback=''){
 const value=languageDictionary()[key];
 return value==null?(fallback||key):value;
}
function translateElement(el){
 if(!(el instanceof Element))return;
 const dict=languageDictionary();
 const key=el.getAttribute('data-nh-i18n');
 if(key&&dict[key]){
  const text=dict[key],direct=[...el.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
  if(key==='footer')el.textContent=text;
  else if(direct)direct.textContent=text;
  else if(!el.children.length)el.textContent=text;
  else el.setAttribute('aria-label',text);
 }
 const placeholder=el.getAttribute('data-nh-placeholder');
 if(placeholder&&dict[placeholder])el.setAttribute('placeholder',dict[placeholder]);
 const attrs=el.getAttribute('data-nh-i18n-attr');
 if(attrs)for(const pair of attrs.split(';')){const [attr,k]=pair.split(':').map(x=>x.trim());if(attr&&k&&dict[k])el.setAttribute(attr,dict[k]);}
}
function translateTree(root=document){
 if(root instanceof Element)translateElement(root);
 root.querySelectorAll?.('[data-nh-i18n],[data-nh-placeholder],[data-nh-i18n-attr]').forEach(translateElement);
}
let languageObserver;
function detectLanguage(){
 const preferred=typeof navigator==='undefined'?'en':String(navigator.language||'en').split('-')[0].toLowerCase();
 return NH_UI[preferred]?preferred:'en';
}
syncLocalePath();
function applyLanguage(code){
 const lang=code==='auto'?detectLanguage():code;
 activeLanguage=NH_UI[lang]?lang:'en';
 document.documentElement.lang=activeLanguage;
 document.documentElement.dir=['ar','ur'].includes(activeLanguage)?'rtl':'ltr';
 translateTree();
 localizeInternalLinks();
 document.querySelectorAll('.nh-language-select').forEach(sel=>{sel.value=code});
 if(!languageObserver){
  languageObserver=new MutationObserver(records=>{
   for(const record of records)for(const node of record.addedNodes)if(node.nodeType===Node.ELEMENT_NODE){translateTree(node);localizeInternalLinks(node);}
  });
  languageObserver.observe(document.body,{childList:true,subtree:true});
 }
 window.dispatchEvent(new CustomEvent('nh-language-change',{detail:{language:code,activeLanguage}}));
}
function makeLanguageSelect(){
 const select=h('select',{class:'nh-language-select','aria-label':'Website language',title:'Choose website language'});
 for(const [code,label] of NH_LANGUAGES)select.append(h('option',{value:code},label));
 select.value=currentLanguage();
 select.addEventListener('change',()=>{const selected=select.value;localStorage.setItem('nh-language',selected);const clean=stripLocalePath(window.location.pathname||'/');const nextPath=selected==='auto'?clean:`/${selected}${clean==='/'?'/':clean}`;const nextUrl=nextPath+window.location.search+window.location.hash;const currentUrl=window.location.pathname+window.location.search+window.location.hash;if(nextUrl!==currentUrl)window.location.assign(nextUrl);else applyLanguage(selected);});
 return select;
}
export function renderChrome(active) {
  installViewer();
  const titleKey = ({home:'homeHero','404':'pageNotFoundTitle',search:'searchTitle',employers:'employers',global:'global',scholarships:'scholarships',courses:'courses',safety:'safetyTitle','local-work':'localListings'})[active];
  const updatePageTitle = () => { if(titleKey) document.title = t(titleKey) + ' | NextHorizon'; };
  updatePageTitle();
  window.addEventListener('nh-language-change', updatePageTitle);
  const link = (href, text, key, cls = '') =>
    h('a', { href, class: cls, 'aria-current': active === key ? 'page' : null, 'data-nh-i18n': ({search:'jobs',employers:'employers',global:'global',scholarships:'scholarships',courses:'courses',safety:'safety',post:'post'})[key] || null }, text);
  const header = $('#site-header');
  if (header) {
    header.className = 'site-header';
    const brand = h('a', { class: 'brand', href: '/' });
    brand.innerHTML = MARK; // static, trusted markup
    brand.append(h('span',{class:'brand-word'},'Ne',h('span',{class:'brand-x'},'X'),'tHorizon'));
    const nav=h('nav',{class:'nav nh-nav-menu','aria-label':'Main navigation','id':'nh-main-menu'},
        link('/','Home','home'),
        link('/search.html','All jobs','search'),
        h('a',{'data-nh-i18n':'regular',href:'/search.html?kind=regular'},'Office & regular'),
        h('a',{'data-nh-i18n':'online',href:'/search.html?kind=online'},'Online & remote'),
        h('a',{'data-nh-i18n':'casual',href:'/search.html?kind=casual'},'Casual & seasonal'),
        h('a',{'data-nh-i18n':'internship',href:'/search.html?kind=internship'},'Internships'),
        h('a',{'data-nh-i18n':'local',href:'/local-work.html'},'Local & household'));
    const menuButton=h('button',{type:'button',class:'nh-menu-toggle','aria-label':'Open quick job search','aria-controls':'nh-main-menu','aria-expanded':'false',onclick:()=>{
      const open=nav.classList.toggle('is-open');
      menuButton.setAttribute('aria-expanded',String(open));
      menuButton.setAttribute('aria-label',open?'Close quick job search':'Open quick job search');
      menuButton.innerHTML=open?'<span aria-hidden="true">×</span>':'<span aria-hidden="true">☰</span><span class="nh-menu-word">Menu</span>';
    }},h('span',{'aria-hidden':'true'},'☰'),h('span',{class:'nh-menu-word','data-nh-i18n':'quickSearch'},'Quick search'));
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('is-open');menuButton.setAttribute('aria-expanded','false');}));
    const language=h('label',{class:'nh-language-control'},h('span',{'data-nh-i18n':'language'},'Language'),makeLanguageSelect());
    header.append(h('div',{class:'wrap nh-header-inner'},brand,menuButton,nav,language));
  }
  applyLanguage(currentLanguage());
  const footer = $('#site-footer');
  if (footer) {
    footer.className = 'site-footer';
    footer.append(h('div', { class: 'wrap' },
      h('div', {},
        h('p', {}, h('strong', {}, 'NextHorizon'), ' ', h('span', {'data-nh-i18n':'footerSummary'}, t('footerSummary'))),
        h('p', {'data-nh-i18n':'footerNote',style: 'margin-top:8px'}, t('footerNote')),
        // Global NextHorizon reach statement.
        h('p', { class: 'nh-serving-statement' }, '🌍 Serving ', h('strong', { id: 'nh-visitor-count' }, '10,000,000'), ' visits across the world')),
      h('ul', {},
        h('li', {}, h('a', { href: '/search.html','data-nh-i18n':'find' }, t('find'))),
        h('li', {}, h('a', { href: '/post.html','data-nh-i18n':'post' }, t('post'))),
        h('li', {}, h('a', { href: '/safety.html','data-nh-i18n':'safety' }, t('safety'))),
        h('li', {}, h('a', { href: '/study-support.html' }, 'Study support')),
        h('li', {}, h('a', { href: '/student-dashboard.html' }, 'Student dashboard')),
        h('li', {}, h('a', { href: '/course-pathways.html' }, 'Find employers by course')))));
  }
  const visitorCount = document.getElementById('nh-visitor-count');
  if (visitorCount) {
    fetch('https://next-horizon-directory.emmanuelaustine995.workers.dev/visitors', { cache: 'no-store' })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('Visitor counter unavailable')))
      .then(data => { if (Number.isSafeInteger(data.total) && data.total >= 10000000) visitorCount.textContent = data.total.toLocaleString(); })
      .catch(() => {});
  }
}
