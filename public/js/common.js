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
  const kindLabel=t(({regular:'kindRegular',casual:'kindCasual',online:'kindOnline',internship:'kindInternship'})[j.kind]||'kindRegular',k.label);
  const cat = meta?.categories?.[j.category];
  return h('a', { class: 'job', href: `/job.html?id=${encodeURIComponent(j.id)}` },
    h('div', { class: 'chips' },
      h('span', { class: `chip ${k.cls}` }, kindLabel),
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
en:{homeHero:'Discover a world of possibilities.',smartFinder:'SMART OPPORTUNITY FINDER',nextChapter:'Your next chapter starts here.'},
sw:{homeHero:'Gundua ulimwengu wa fursa.',smartFinder:'KITAFUTAJI MAHIRI CHA FURSA',nextChapter:'Safari yako mpya inaanza hapa.'},
fr:{homeHero:'Découvrez un monde de possibilités.',smartFinder:'RECHERCHE INTELLIGENTE D’OPPORTUNITÉS',nextChapter:'Votre prochain chapitre commence ici.'},
de:{homeHero:'Entdecken Sie eine Welt voller Möglichkeiten.',smartFinder:'INTELLIGENTE CHANCENSUCHE',nextChapter:'Ihr nächstes Kapitel beginnt hier.'},
es:{homeHero:'Descubre un mundo de posibilidades.',smartFinder:'BUSCADOR INTELIGENTE DE OPORTUNIDADES',nextChapter:'Tu próximo capítulo comienza aquí.'},
pt:{homeHero:'Descubra um mundo de possibilidades.',smartFinder:'LOCALIZADOR INTELIGENTE DE OPORTUNIDADES',nextChapter:'O seu próximo capítulo começa aqui.'},
ar:{homeHero:'اكتشف عالمًا من الفرص.',smartFinder:'الباحث الذكي عن الفرص',nextChapter:'فصلك القادم يبدأ هنا.'},
hi:{homeHero:'संभावनाओं की दुनिया खोजें।',smartFinder:'स्मार्ट अवसर खोजक',nextChapter:'आपका अगला अध्याय यहाँ से शुरू होता है।'},
zh:{homeHero:'探索充满无限可能的世界。',smartFinder:'智能机会搜索',nextChapter:'你的下一篇章从这里开始。'},
bn:{homeHero:'সম্ভাবনার এক নতুন জগৎ আবিষ্কার করুন।',smartFinder:'স্মার্ট সুযোগ অনুসন্ধানকারী',nextChapter:'আপনার পরবর্তী অধ্যায় শুরু হোক এখান থেকে।'},
ur:{homeHero:'امکانات کی ایک نئی دنیا دریافت کریں۔',smartFinder:'ذہین مواقع تلاش کرنے والا',nextChapter:'آپ کا اگلا باب یہاں سے شروع ہوتا ہے۔'},
am:{homeHero:'የእድሎችን ዓለም ያስሱ።',smartFinder:'ብልጥ የእድል ፈላጊ',nextChapter:'ቀጣዩ ምዕራፍዎ እዚህ ይጀምራል።'},
ha:{homeHero:'Gano duniyar damarmaki.',smartFinder:'NA’URAR NEMAN DAMARAR AIKI',nextChapter:'Sabon babinka yana farawa a nan.'},
yo:{homeHero:'Ṣàwárí ayé tí ó kún fún àǹfààní.',smartFinder:'Ẹ̀RỌ́ ỌGBỌ́N FÍFỌ̀ ÀǸFÀÀNÍ WÁ',nextChapter:'Ìpín tuntun rẹ bẹ̀rẹ̀ níbí.'},
rw:{homeHero:'Menya isi yuzuyemo amahirwe.',smartFinder:'IGIKORESHO GISHYIRA IMBARAGA MU GUSHAKISHA AMAHIRWE',nextChapter:'Igice cyawe gikurikira gitangirira hano.'},
so:{homeHero:'Soo ogow adduun fursado badan leh.',smartFinder:'RAADIYAHA FURSADAHA EE CAQLIGA LEH',nextChapter:'Cutubkaaga xiga halkan ayuu ka bilaabmaa.'}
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








function currentLanguage(){return localStorage.getItem('nh-language')||'auto'}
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
  if(direct)direct.textContent=text;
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
function applyLanguage(code){
 const lang=code==='auto'?'en':code;
 activeLanguage=NH_UI[lang]?lang:'en';
 document.documentElement.lang=activeLanguage;
 document.documentElement.dir=['ar','ur'].includes(activeLanguage)?'rtl':'ltr';
 translateTree();
 document.querySelectorAll('.nh-language-select').forEach(sel=>{sel.value=code});
 if(!languageObserver){
  languageObserver=new MutationObserver(records=>{
   for(const record of records)for(const node of record.addedNodes)if(node.nodeType===Node.ELEMENT_NODE)translateTree(node);
  });
  languageObserver.observe(document.body,{childList:true,subtree:true});
 }
 window.dispatchEvent(new CustomEvent('nh-language-change',{detail:{language:code,activeLanguage}}));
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
    brand.append(h('span',{class:'brand-word'},'Ne',h('span',{class:'brand-x'},'X'),'tHorizon'));
    const nav=h('nav',{class:'nav nh-nav-menu','aria-label':'Quick job search','id':'nh-main-menu'},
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
        h('p', {'data-nh-i18n':'footer'}, h('strong', {}, 'NextHorizon'), ' brings job boards, public-sector portals, scholarships, free courses and global opportunity directories into one discovery space.'),
        h('p', { style: 'margin-top:8px' }, 'External websites remain the source of truth. Select a destination to preview it here where embedding is permitted, or open the original site separately. Verify every employer, recruiter and opportunity before applying. We always send you to the original posting. Never pay money to get a job.')),
      h('ul', {},
        h('li', {}, h('a', { href: '/search.html' }, 'Find jobs')),
        h('li', {}, h('a', { href: '/post.html' }, 'Post a job for free')),
        h('li', {}, h('a', { href: '/safety.html' }, 'Stay safe and avoid scams')))));
  }
}
