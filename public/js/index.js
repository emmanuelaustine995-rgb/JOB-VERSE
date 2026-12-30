import { $, h, api, jobCard, renderChrome, t } from './common.js';
renderChrome('home');

const TILES = [
  ['regular', 't-regular', 'kindRegular', 'tileRegularDesc'],
  ['casual', 't-casual', 'kindCasual', 'tileCasualDesc'],
  ['online', 't-online', 'kindOnline', 'tileOnlineDesc'],
  ['internship', 't-intern', 'kindInternship', 'tileInternshipDesc'],
];
const INDUSTRIES = [
 ['agri','🌱','Agriculture & agribusiness','Farming, agronomy, livestock, food systems and agricultural finance.'],
 ['finance','💳','Banking, microfinance & fintech','Banking, credit, microfinance, insurance, accounting and financial inclusion.'],
 ['business','📊','Business & management','Administration, consulting, operations, entrepreneurship and strategy.'],
 ['creative','🎨','Arts, culture & media','Design, film, photography, writing, music, communications and publishing.'],
 ['health','🩺','Healthcare & life sciences','Clinical care, nursing, pharmacy, public health, laboratories and research.'],
 ['education','📚','Education & training','Teaching, academic roles, tutoring, instructional design and training.'],
 ['tech','💻','Technology, AI & data','Software, cybersecurity, IT support, AI, analytics and product roles.'],
 ['engineering','🏗️','Engineering & construction','Civil, electrical, mechanical, architecture, building and skilled trades.'],
 ['ngo','🤝','NGOs, humanitarian & development','Programme delivery, community work, M&E, policy and relief operations.'],
 ['sales','🛍️','Sales, marketing & retail','Business development, customer growth, brand, merchandising and retail.'],
 ['logistics','🚚','Transport & supply chain','Driving, aviation, shipping, procurement, warehousing and logistics.'],
 ['hospitality','🏨','Hospitality, tourism & events','Hotels, restaurants, travel, catering and event management.'],
 ['legal','⚖️','Law, governance & compliance','Legal practice, paralegal work, regulation, risk and compliance.'],
 ['energy','⚡','Energy, environment & climate','Renewables, utilities, conservation, climate and sustainability.'],
 ['science','🔬','Science & research','Laboratory science, research assistance, statistics and field studies.'],
 ['public','🏛️','Government & public service','Civil service, county and municipal roles, public agencies and policy.'],
 ['manufacturing','🏭','Manufacturing & quality','Production, factory operations, quality assurance and maintenance.'],
 ['security','🛡️','Security & protection','Safety, security operations, risk and emergency response.'],
 ['collections','📞','Debt collection & credit recovery','Credit control, receivables, recovery agents, tracing and collections operations.'],
 ['auctioneering','🔨','Auctioneering & asset disposal','Auctioneers, process servers, repossession, valuations and asset disposal.'],
 ['domestic','🏠','Domestic & household work','House helps, nannies, babysitters, gardeners and household support roles.'],
 ['cleaning','🧹','Cleaning & facilities','Cleaners, janitors, laundry, sanitation, waste services and facilities teams.'],
 ['trades','🛠️','Skilled trades & artisan work','Fundis, welders, masons, carpenters, painters, mechanics and repair workers.'],
 ['customerCare','🎧','Customer service & call centres','Customer care, contact centres, help desks, telesales and support operations.'],
];
const INDUSTRY_TRANSLATIONS={agri:'industryAgriculture',finance:'industryFinance',business:'industryBusiness',creative:'industryCreative',health:'industryHealth',education:'industryEducation',tech:'industryTech',engineering:'industryEngineering',ngo:'industryNgo',sales:'industrySales',logistics:'industryLogistics',hospitality:'industryHospitality',legal:'industryLegal',energy:'industryEnergy',science:'industryScience',public:'industryPublic',manufacturing:'industryManufacturing',security:'industrySecurity',collections:'industryCollections',auctioneering:'industryAuctioneering',domestic:'industryDomestic',cleaning:'industryCleaning',trades:'industryTrades',customerCare:'industryCustomerCare'};
function drawTiles(counts = {}) {
 const box=$('#tiles'); if(!box)return;
 box.replaceChildren(...TILES.map(([kind,cls,titleKey,descKey])=>h('a',{class:`tile ${cls}`,href:`/search.html?kind=${kind}`},h('h3',{},t(titleKey)),h('p',{},t(descKey)),h('span',{class:'count'},counts[kind]>0?`${counts[kind]} ${t('jobsListed')}`:t('browseJobs')))));
}
function searchUrl(item){const p=new URLSearchParams();if(item.category)p.set('category',item.category);else p.set('q',item.query);const country=$('#industryCountry')?.value,kind=$('#industryKind')?.value;if(country)p.set('country',country);if(kind)p.set('kind',kind);return '/search.html?'+p;}
function drawIndustries(){
 const grid=$('#industryGrid');if(!grid)return;
 grid.replaceChildren(...INDUSTRIES.map(([key,icon,title,desc])=>{const category=key;return h('a',{class:'nh-industry-card',href:searchUrl({category})},h('span',{class:'nh-industry-icon'},icon),h('h3',{},t(INDUSTRY_TRANSLATIONS[key]||title)),h('p',{},t('browseIndustry')),h('b',{},t('exploreIndustry')+' →'));}));
}
let homepageMeta=null;
function fillSelect(select,items,first){if(!select)return;let displayNames=null;if(['industryCountry','alertCountry','heroCountry'].includes(select.id)){try{displayNames=new Intl.DisplayNames([document.documentElement.lang||'en'],{type:'region'});}catch{}}for(const [key,label] of Object.entries(items||{})){const translated=select.id==='alertCategory'?t(INDUSTRY_TRANSLATIONS[key]||'',label):(displayNames&&/^[A-Z]{2}$/.test(key)?(displayNames.of(key)||label):label);select.append(h('option',{value:key},translated));}}
function refreshHomeFilters(){
 if(!homepageMeta)return;
 for(const [id,items] of [['heroCountry',homepageMeta.countries],['industryCountry',homepageMeta.countries],['alertCountry',homepageMeta.countries],['alertCategory',homepageMeta.categories]]){
  const select=$('#'+id);if(!select)continue;
  const previous=select.value,first=select.querySelector('option[value=""]')?.cloneNode(true)||null;
  select.replaceChildren(...(first?[first]:[]));fillSelect(select,items);select.value=previous||(id==='heroCountry'||id==='industryCountry'?'KE':'');
 }
}
function startBrowserAlert(category,country){
 const status=$('#alertStatus');if(!('Notification'in window)){status.textContent=t('watchNoNotifications');return;}
 Notification.requestPermission().then(permission=>{
  if(permission!=='granted'){status.textContent=t('watchAllowNotifications');return;}
  const pref={category,country,ids:[],createdAt:Date.now()};localStorage.setItem('nh-job-alert',JSON.stringify(pref));
  status.textContent=t('alertEnabled');alertStatusKey='alertEnabled';
  checkAlert(true);
 });
}
let alertBusy=false;
let alertStatusKey='alertSaved';
async function checkAlert(initial=false){
 if(alertBusy||!('Notification'in window)||Notification.permission!=='granted')return;const raw=localStorage.getItem('nh-job-alert');if(!raw)return;alertBusy=true;
 try{const pref=JSON.parse(raw),p=new URLSearchParams({pageSize:'20'});if(pref.category)p.set('category',pref.category);if(pref.country)p.set('country',pref.country);const data=await api('/api/search?'+p);const ids=(data.jobs||[]).map(j=>j.id);if(!initial){const known=new Set(pref.ids||[]),fresh=(data.jobs||[]).filter(j=>!known.has(j.id));fresh.slice(0,3).forEach(j=>new Notification(t('newJobNotification'),{body:`${j.title} · ${j.company||t('localEmployer')} · ${j.location||t('locationUnspecified')}`,tag:j.id}));}pref.ids=ids;localStorage.setItem('nh-job-alert',JSON.stringify(pref));}
 catch{}finally{alertBusy=false;}
}
(async()=>{
 try{
  const [meta,data]=await Promise.all([api('/api/meta'),api('/api/search?kind=regular&pageSize=8')]);
  drawTiles(data.facets.kind);
  const latest=$('#latest');if(data.jobs.length)latest.replaceChildren(...data.jobs.map(j=>jobCard(j,meta)));else latest.replaceChildren(h('div',{class:'empty'},h('h3',{},t('noLiveJobsTitle')),h('p',{},t('noLiveJobsDesc')),h('div',{class:'nh-empty-actions'},h('a',{class:'btn small',href:'/search.html'},t('browseJobs')),h('a',{class:'btn small ghost',href:'/global.html'},t('homeGlobalDirectory')),h('a',{class:'btn small ghost',href:'/employers.html'},t('homeEmployerDirectory')))));
  const cats=Object.entries(data.facets.category).filter(([k])=>k!=='other').sort((a,b)=>b[1]-a[1]);const shown=cats.length?cats:Object.keys(meta.categories).filter(k=>k!=='other').map(k=>[k,0]);const sectors=$('#sectors');if(sectors)sectors.replaceChildren(...shown.map(([k,n])=>h('a',{href:`/search.html?category=${k}`},meta.categories[k],n?h('span',{},n):null)));
  homepageMeta=meta;refreshHomeFilters();try{const saved=JSON.parse(localStorage.getItem('nh-job-alert')||'null');if(saved){$('#alertCategory').value=saved.category||'';$('#alertCountry').value=saved.country||'';$('#alertStatus').textContent=t('alertSaved');alertStatusKey='alertSaved';}}catch{}drawIndustries();
 }catch{drawIndustries();const latest=$('#latest');if(latest)latest.replaceChildren(h('div',{class:'empty'},h('h3',{},t('jobLoadError')),h('p',{},t('tryConnection')),h('div',{class:'nh-empty-actions'},h('a',{class:'btn small',href:'/search.html'},t('browseJobs')),h('a',{class:'btn small ghost',href:'/global.html'},t('homeGlobalDirectory')))));}
})();
$('#industryCountry')?.addEventListener('change',drawIndustries);$('#industryKind')?.addEventListener('change',drawIndustries);
$('#jobAlertForm')?.addEventListener('submit',e=>{e.preventDefault();startBrowserAlert($('#alertCategory').value,$('#alertCountry').value);});
if(localStorage.getItem('nh-job-alert')){try{const pref=JSON.parse(localStorage.getItem('nh-job-alert'));$('#alertCategory').value=pref.category||'';$('#alertCountry').value=pref.country||'';$('#alertStatus').textContent=t('alertSaved');alertStatusKey='alertSaved';}catch{}}
setInterval(()=>checkAlert(false),5*60*1000);
$('#heroForm')?.addEventListener('submit',e=>{e.preventDefault();const p=new URLSearchParams();for(const[k,v]of new FormData(e.target))if(String(v).trim())p.set(k,String(v).trim());const locale=location.pathname.match(/^\/(en|sw|fr|de|es|pt|ar|hi|zh|bn|ur|am|ha|yo|rw|so)(?=\/|$)/)?.[1];location.href=`${locale?`/${locale}`:''}/search.html${p.toString()?`?${p}`:''}`;});

window.addEventListener('nh-language-change',()=>{drawTiles();drawIndustries();refreshHomeFilters();$('#alertStatus').textContent=t(alertStatusKey);});
