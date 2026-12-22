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
        h('a',{href:'/search.html?kind=regular'},'Office & regular'),
        h('a',{href:'/search.html?kind=online'},'Online & remote'),
        h('a',{href:'/search.html?kind=casual'},'Casual & seasonal'),
        h('a',{href:'/search.html?kind=internship'},'Internships'),
        h('a',{href:'/local-work.html'},'Local & household'));
    const menuButton=h('button',{type:'button',class:'nh-menu-toggle','aria-label':'Open quick job search','aria-controls':'nh-main-menu','aria-expanded':'false',onclick:()=>{
      const open=nav.classList.toggle('is-open');
      menuButton.setAttribute('aria-expanded',String(open));
      menuButton.setAttribute('aria-label',open?'Close quick job search':'Open quick job search');
      menuButton.innerHTML=open?'<span aria-hidden="true">×</span>':'<span aria-hidden="true">☰</span><span class="nh-menu-word">Menu</span>';
    }},h('span',{'aria-hidden':'true'},'☰'),h('span',{class:'nh-menu-word'},'Quick search'));
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('is-open');menuButton.setAttribute('aria-expanded','false');}));
    const language=h('label',{class:'nh-language-control'},h('span',{},'Language'),makeLanguageSelect());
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
