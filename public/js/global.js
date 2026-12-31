import { $, h, renderChrome, t } from './common.js';
renderChrome('global');
const REGIONS=[
{name:'Africa',emoji:'🌍',tone:'c-mint',summary:'National public service commissions, regional development banks and local recruitment.',links:[['African Development Bank Careers','https://www.afdb.org/en/about-us/careers'],['African Union Careers','https://careers.au.int/'],['Opportunity Hub — Africa-wide directory','https://opportunity.africanofilter.org/directory'],['UN Careers','https://careers.un.org/'],['BrighterMonday Africa','https://www.brightermonday.com/'],['MyJobMag Africa','https://www.myjobmag.com/']]},
{name:'Asia',emoji:'🌏',tone:'c-blue',summary:'Government recruitment, large national job markets and regional employment networks.',links:[['Asian Development Bank Careers','https://www.adb.org/work-with-us/careers'],['UN Jobs','https://careers.un.org/'],['JobsDB','https://www.jobsdb.com/'],['Naukri India','https://www.naukri.com/'],['Bayt Middle East','https://www.bayt.com/']]},
{name:'Europe',emoji:'🏰',tone:'c-lilac',summary:'Public employment services, cross-border mobility and international institutions.',links:[['EURES — European Employment Services','https://eures.europa.eu/'],['EURAXESS — research careers','https://euraxess.ec.europa.eu/jobs'],['EU Careers','https://eu-careers.europa.eu/'],['EPSO','https://eu-careers.europa.eu/en'],['EuroBrussels','https://www.eurobrussels.com/'],['Hamburg City official jobs','https://stellen.hamburg.de/index.php?ac=start'],['Hamburg regional jobs','https://jobs.hamburg.de/'],['Stellenwerk Hamburg — student jobs','https://www.stellenwerk.de/hamburg/'],['Hamburg Welcome Center — job search guidance','https://welcome.hamburg.de/arbeiten-in-hamburg/jobsuche/jobsuche-20100'],['meinestadt Hamburg jobs','https://jobs.meinestadt.de/hamburg'],['Jobware Hamburg','https://www.jobware.de/jobs--in-hamburg'],['German Federal Employment Agency','https://www.arbeitsagentur.de/jobsuche/'],['StepStone Germany','https://www.stepstone.de/'],['XING Jobs','https://www.xing.com/jobs'],['UN Careers','https://careers.un.org/']]},
{name:'North America',emoji:'🗽',tone:'c-peach',summary:'Federal and provincial public service, private-sector and seasonal recruitment.',links:[['USAJOBS — US Federal Government','https://www.usajobs.gov/'],['Canada Job Bank','https://www.jobbank.gc.ca/'],['USA Federal jobs','https://www.usajobs.gov/'],['Government of Canada Jobs','https://www.canada.ca/en/services/jobs/opportunities/government.html'],['US Government Careers','https://www.usajobs.gov/'],['UN Careers','https://careers.un.org/']]},
{name:'South America',emoji:'🌎',tone:'c-yellow',summary:'Country-specific public hiring, regional job boards and development organisations.',links:[['IDB Careers','https://www.iadb.org/en/careers'],['UN Careers','https://careers.un.org/'],['Computrabajo','https://www.computrabajo.com/'],['Bumeran','https://www.bumeran.com/'],['World Bank Careers','https://www.worldbank.org/en/about/careers']]},
{name:'Oceania',emoji:'🏝️',tone:'c-rose',summary:'Government career services, skilled migration information and seasonal work.',links:[['Australian Public Service Jobs','https://www.apsjobs.gov.au/'],['Workforce Australia','https://www.workforceaustralia.gov.au/'],['New Zealand Public Service Commission','https://www.publicservice.govt.nz/'],['SEEK Australia','https://www.seek.com.au/'],['SEEK New Zealand','https://www.seek.co.nz/'],['Workforce Australia','https://www.workforceaustralia.gov.au/'],['Workforce Australia','https://www.workforceaustralia.gov.au/']]}
];
const COUNTRIES=["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","YE","YT","ZA","ZM","ZW"];
const select=$('#countrySelect'), typeFilter=$('#typeFilter'), regionFilter=$('#regionFilter'), queryInput=$('#globalQuery'), languageSelect=$('#jobLanguage');
let names;
function refreshCountryNames(){
 const locale=document.documentElement.lang||'en',local=new Intl.DisplayNames([locale],{type:'region'}),english=new Intl.DisplayNames(['en'],{type:'region'});
 names={of(code){const label=local.of(code);return label&&label!==code?label:english.of(code)||code;}};
 const current=select.value,first=select.querySelector('option[value=""]')?.cloneNode(true)||h('option',{value:''},t('chooseCountry'));
 select.replaceChildren(first);
 COUNTRIES.forEach(code=>{if(code==='AQ')return;select.append(h('option',{value:code},flag(code)+' '+(names.of(code)||code)));});
 select.value=current;
}
refreshCountryNames();
const regionCodes={'Africa':'002','Asia':'142','Europe':'150','North America':'021','South America':'005','Oceania':'009'};
function refreshFilterLabels(){
 const maps={
  typeFilter:{all:'allOpportunityTypes',government:'industryPublic',private:'homeJobsCareers',casual:'casualSeasonal',international:'globalInternationalTitle',scholarship:'scholarships',courses:'courses',research:'industryScience'},
  regionFilter:{all:'allRegions',Global:'global'},
  workKindFilter:{all:'allPlatformTypes','remote-job-board':'onlineRemote','freelance-marketplace':'homeJobsCareers','job-board':'homeJobsCareers','ai-data':'industryTech',microtask:'onlineRemote',testing:'industryScience','game-rewards':'casualSeasonal',transcription:'homeExplorePath',translation:'homeExplorePath',tutoring:'industryEducation','survey-panel':'globalSurveysTitle','research-panel':'globalSurveysTitle','local-gigs':'localHousehold'},
  workEligibilityFilter:{all:'allStatuses',confirmed:'platformStatusConfirmed',limited:'platformStatusLimited',unknown:'platformStatusUnknown',closed:'platformStatusClosed'},
  workCategoryFilter:{all:'allCategories',technology:'industryTech',creative:'industryCreative',business:'industryBusiness',education:'industryEducation',language:'language',research:'industryScience',general:'homeExplorePath'}
 };
 for(const [id,map] of Object.entries(maps)){const select=document.getElementById(id);if(!select)continue;for(const option of select.options){const key=map[option.value];if(key)option.textContent=t(key,option.textContent);}}
 const regions=document.getElementById('regionFilter');if(regions)for(const option of regions.options){const code=regionCodes[option.value];if(code)option.textContent=names.of(code)||option.value;}
}
refreshFilterLabels();
const COUNTRY_LANG={DE:'de',AT:'de',CH:'de',FR:'fr',BE:'nl',NL:'nl',ES:'es',MX:'es',AR:'es',CL:'es',CO:'es',PE:'es',IT:'it',PL:'pl',SE:'sv',DK:'da',FI:'fi',NO:'no',GB:'en',IE:'en',US:'en',CA:'en',AU:'en',NZ:'en',KE:'sw',TZ:'sw',UG:'en',RW:'rw',BI:'fr',CD:'fr',CG:'fr',CI:'fr',SN:'fr',CM:'fr',GH:'en',NG:'en',ZA:'en',ET:'am',SO:'so',EG:'ar',MA:'ar',DZ:'ar',TN:'ar',SA:'ar',AE:'ar',QA:'ar',JO:'ar',LB:'ar',IQ:'ar',IN:'hi',PK:'ur',BD:'bn',LK:'si',NP:'ne',CN:'zh',TW:'zh',HK:'zh',JP:'ja',KR:'ko',ID:'id',MY:'ms',VN:'vi',TH:'th',PH:'fil',BR:'pt',PT:'pt',RU:'ru',UA:'uk',TR:'tr',IR:'fa',IL:'he',GR:'el',RO:'ro',HU:'hu',CZ:'cs',SK:'sk',RS:'sr',HR:'hr',BG:'bg'};
const LANGUAGE_TERMS={en:'jobs vacancies hiring careers',sw:'kazi nafasi za kazi ajira',ar:'وظائف فرص عمل توظيف',zh:'工作 招聘 职位',hi:'नौकरी रोजगार भर्ती',bn:'চাকরি নিয়োগ কর্মসংস্থান',pt:'empregos vagas trabalho contratação',ru:'работа вакансии трудоустройство',tr:'iş ilanları kariyer eleman arayan',ja:'求人 仕事 採用',ko:'채용 구인 일자리',de:'Stellenangebote Jobs Minijobs Teilzeit Vollzeit',fr:'offres emploi travail temps partiel',es:'ofertas de empleo trabajo vacantes',nl:'vacatures banen deeltijd voltijd',it:'offerte lavoro posizioni aperte',pl:'oferty pracy zatrudnienie',sv:'lediga jobb anställning',da:'ledige stillinger job',fi:'avoimet työpaikat rekrytointi',no:'ledige stillinger jobb',id:'lowongan kerja pekerjaan karier',ms:'jawatan kosong pekerjaan kerjaya',vi:'việc làm tuyển dụng nghề nghiệp',th:'งาน รับสมัครงาน ตำแหน่งงาน',ur:'ملازمت نوکری بھرتی',fa:'فرصت شغلی استخدام کار',am:'የሥራ እድሎች ሥራ ቅጥር',ha:'aikin yi guraben aiki',yo:'ise aye iṣẹ',zu:'imisebenzi amathuba omsebenzi',xh:'imisebenzi amathuba emisebenzi',rw:"akazi imyanya y'akazi",so:'shaqo fursado shaqo',uk:'вакансії робота працевлаштування',el:'θέσεις εργασίας δουλειά',he:'משרות עבודה דרושים',ro:'locuri de muncă angajare',hu:'állásajánlatok munka',cs:'pracovní nabídky zaměstnání',sk:'pracovné ponuky práca',sr:'poslovi zapošljavanje',hr:'poslovi zapošljavanje',bg:'работа свободни работни места',ta:'வேலை வேலைவாய்ப்பு',te:'ఉద్యోగాలు ఉపాధి',mr:'नोकरी रोजगार',pa:'ਨੌਕਰੀਆਂ ਰੁਜ਼ਗਾਰ',gu:'નોકરી રોજગાર',ne:'रोजगारी जागिर',si:'රැකියා රැකියා අවස්ථා',my:'အလုပ်အကိုင် အလုပ်ခေါ်စာ',km:'ការងារ ជ្រើសរើសបុគ្គលិក',lo:'ວຽກງານ ຮັບສະໝັກ',fil:'trabaho bakanteng trabaho'};
function selectedLanguage(){const chosen=languageSelect?.value||'auto';return chosen==='auto'?(COUNTRY_LANG[select.value]||document.documentElement.lang||'en'):chosen;}
function flag(code){return String.fromCodePoint(...code.toUpperCase().split('').map(c=>127397+c.charCodeAt(0)))}
COUNTRIES.forEach(code=>{if(code==='AQ')return;select.append(h('option',{value:code},flag(code)+' '+(names.of(code)||code)))});
function classify(label){
 const s=label.toLowerCase();
 if(/scholar|grant|fellowship|educationusa/.test(s))return 'scholarship';
 if(/course|training|skills|academy|openlearn/.test(s))return 'courses';
 if(/casual|seasonal|farm|daily|labour/.test(s))return 'casual';
 if(/government|public service|usajobs|aps jobs|commission|eu careers|eps[o]/.test(s))return 'government';
 if(/research|euraxess|academic|development bank|world bank|afdb|adb|idb/.test(s))return 'research';
 if(/migration|work in|eures|iom|foreign candidate|remote|international|un careers|who careers/.test(s))return 'international';
 return 'private';
}
const typeNameKeys={government:'industryPublic',private:'homeJobsCareers',casual:'casualSeasonal',international:'globalInternationalTitle',scholarship:'scholarships',courses:'courses',research:'industryScience'};
const regionSummaryKeys={'Africa':'regionAfricaSummary','Asia':'regionAsiaSummary','Europe':'regionEuropeSummary','North America':'regionAmericasSummary','South America':'regionAmericasSummary','Oceania':'regionOceaniaSummary'};
function typeName(type){return t(typeNameKeys[type]||'homeExplorePath',type||'Opportunity');}
function linkCard([label,url],description='',region='Global'){
 const type=classify(label);
 return h('a',{class:'nh-link-card',href:url,'data-search':(label+' '+description+' '+region+' '+typeName(type)).toLowerCase(),'data-type':type,'data-region':region},
 h('span',{},label),h('small',{},typeName(type)+' · '+region+' · '+t('openDestination')+' ↗'));
}
const abroad=[['Canada Job Bank — foreign candidates','https://www.jobbank.gc.ca/findajob/foreign-candidates'],['Canada Job Bank — temporary foreign-worker jobs','https://www.jobbank.gc.ca/temporary-foreign-workers'],['Work in Luxembourg — international job board','https://workinluxembourg.com/get-started/job-search'],['Qatar — official working and visa guidance','https://hukoomi.gov.qa/en/articles/working-in-qatar'],['UAE — Dubai and all emirates: work and visa safety','https://u.ae/en/information-and-services/visa-and-emirates-id/Visa-information/tips-to-avoid-labour-and-visa-fraud'],['USA — official seasonal job listings','https://seasonaljobs.dol.gov/'],['EURES — work and mobility in Europe','https://eures.europa.eu/jobseekers_en'],['Make it in Germany — official work portal','https://www.make-it-in-germany.com/en/working-in-germany/job-listings'],['Work in Denmark','https://www.workindenmark.dk/'],['Work in Finland','https://www.workinfinland.com/en/'],['Work in Estonia','https://workinestonia.com/'],['Work in Austria','https://www.migration.gv.at/en/'],['International Organization for Migration (IOM) — safe migration','https://www.iom.int/'],['Australia — official skilled migration','https://immi.homeaffairs.gov.au/visas/working-in-australia'],['ILO — decent work and employment services','https://www.ilo.org/topics-and-sectors/employment-services'],['UN Careers — global vacancies','https://careers.un.org/'],['WHO Careers — international health roles','https://www.who.int/careers'],['World Bank Group Careers','https://www.worldbank.org/en/about/careers']];
const allSources=[...REGIONS.flatMap(r=>r.links.map(x=>({item:x,region:r.name}))),...abroad.map(x=>({item:x,region:'Global'})),
[['Erasmus Mundus Joint Masters','https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students/erasmus-mundus-joint-masters'], 'Global'],
[['Chevening Scholarships','https://www.chevening.org/'], 'Global'],
[['DAAD Scholarships','https://www.daad.de/en/study-and-research-in-germany/scholarships/'], 'Europe'],
[['Commonwealth Scholarships','https://cscuk.fcdo.gov.uk/'], 'Global'],
[['MIT OpenCourseWare','https://ocw.mit.edu/'], 'Global'],
[['OpenLearn','https://www.open.edu/openlearn/'], 'Global'],
[['IBM SkillsBuild','https://skillsbuild.org/'], 'Global'],
[['Cisco Networking Academy','https://www.netacad.com/'], 'Global'],
[['Khan Academy','https://www.khanacademy.org/'], 'Global'],
[['freeCodeCamp','https://www.freecodecamp.org/'], 'Global'],
[['Saylor Academy','https://www.saylor.org/'], 'Global']
].map(x=>Array.isArray(x[0])?{item:x[0],region:x[1]}:x);
const DIRECTORY_PAGE_SIZE=18, directoryPages={featured:1,worker:1,participant:1};
function renderPageControls(containerId,total,page,size,onPage){
 const pages=Math.max(1,Math.ceil(total/size)),box=document.getElementById(containerId);if(!box)return;box.replaceChildren();
 const start=total?(page-1)*size+1:0,end=Math.min(total,page*size);
 box.append(h('span',{class:'nh-page-summary'},total?`Showing ${start}–${end} of ${total} platforms`:'No matching platforms'));
 let first=Math.max(1,page-2),last=Math.min(pages,first+4);first=Math.max(1,last-4);
 const controls=[h('button',{class:'btn small ghost',disabled:page<=1,onclick:()=>onPage(page-1)},'← '+t('previous'))];
 for(let p=first;p<=last;p++)controls.push(h('button',{class:'btn small nh-page-number'+(p===page?' is-current':''),disabled:p===page,'aria-current':p===page?'page':null,onclick:()=>onPage(p)},String(p)));
 controls.push(h('button',{class:'btn small ghost',disabled:page>=pages,onclick:()=>onPage(page+1)},t('next')+' →'));
 box.append(h('div',{class:'nh-page-controls'},...controls));
}
function renderDirectory(){
 const q=queryInput.value.trim().toLowerCase(), type=typeFilter.value, region=regionFilter.value, country=select.value;
 let entries=allSources.filter(({item,region:r})=>(!q||(item.join(' ')+' '+r+' '+(typeNames[classify(item[0])]||'')).toLowerCase().includes(q))&&(type==='all'||classify(item[0])===type)&&(region==='all'||r===region));
 if(country){const countryName=names.of(country);entries=entries.map(({item,region:r})=>({item:[item[0],item[1]],region:r}));}
 $('#directoryCount').textContent=entries.length+' websites';
 const pages=Math.max(1,Math.ceil(entries.length/DIRECTORY_PAGE_SIZE));directoryPages.featured=Math.min(directoryPages.featured,pages);const shown=entries.slice((directoryPages.featured-1)*DIRECTORY_PAGE_SIZE,directoryPages.featured*DIRECTORY_PAGE_SIZE);
 $('#featuredGrid').replaceChildren(...(shown.length?shown.map(({item,region:r})=>linkCard(item,'Directory listing',r)): [h('div',{class:'nh-info-card'},t('directoryNoResults'))]));
 renderPageControls('featuredPager',entries.length,directoryPages.featured,DIRECTORY_PAGE_SIZE,p=>{directoryPages.featured=p;renderDirectory()});
}
function showRegion(r){regionFilter.value=r.name;renderDirectory();$('#countryTitle').textContent=r.name+' · '+t('officialDirectory');$('#countryLinks').replaceChildren(...r.links.map(x=>linkCard(x,'Regional or international source',r.name)))}
$('#regionGrid').replaceChildren(...REGIONS.map(r=>h('article',{class:'nh-region '+r.tone},h('div',{class:'nh-region-title'},h('span',{},r.emoji),h('h3',{},r.name)),h('p',{},t(regionSummaryKeys[r.name]||'globalIntro',r.summary)),h('div',{class:'nh-region-links'},r.links.slice(0,3).map(x=>h('a',{href:x[1],target:'_blank',rel:'noopener noreferrer'},x[0]+' ↗'))),h('button',{class:'nh-text-button',onclick:()=>showRegion(r)},t('homeExplorePath')+' →'))));
function google(q){return 'https://www.google.com/search?q='+encodeURIComponent(q)}
function yt(q){return 'https://www.youtube.com/results?search_query='+encodeURIComponent(q)}

$('#abroadGrid').replaceChildren(...abroad.map(x=>linkCard(x,'International employment and mobility information','Global')));
const videos=[
 {id:'91igNJ3Ln4c',title:'The complete job search guide',channel:'Grow with Google',type:'Career skills'},
 {id:'v1T6HzGrREk',title:'9 common scholarship application mistakes',channel:'Mastercard Foundation',type:'Scholarships'}
];
$('#videoGrid').replaceChildren(...videos.map(v=>h('article',{class:'nh-video-card nh-video-embed'},h('div',{class:'nh-video-frame'},h('iframe',{src:'https://www.youtube-nocookie.com/embed/'+v.id+'?rel=0',title:v.title+' — '+v.channel,loading:'lazy',allow:'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',referrerpolicy:'strict-origin-when-cross-origin',allowfullscreen:true})),h('div',{class:'nh-video-meta'},h('b',{},v.title),h('small',{},v.channel+' · '+v.type),h('a',{href:'https://www.youtube.com/watch?v='+v.id},'Watch on YouTube ↗')))));
const OFFICIAL_COUNTRY_PORTALS={
 KE:[['Public Service Commission — advertised jobs','https://www.psckjobs.go.ke/','Government recruitment'],['National Employment Authority','https://nea.go.ke/','Public employment services']],
 ZA:[['South African Government — government jobs','https://www.gov.za/about-government/government-jobs','Government vacancies'],['Department of Employment and Labour','https://www.labour.gov.za/','Employment services']],
 NG:[['Federal Civil Service Commission','https://federalcivilservice.gov.ng/','Federal public service']],
 GH:[['Public Services Commission','https://psc.gov.gh/','Public service recruitment']],
 UG:[['Public Service Commission','https://psc.go.ug/','Public service recruitment']],
 TZ:[['Public Service Recruitment Secretariat — Ajira Portal','https://portal.ajira.go.tz/','Government recruitment']],
 RW:[['Rwanda Ministry of Public Service and Labour','https://www.mifotra.gov.rw/','Public service and labour']],
 MU:[['Public Service Commission Mauritius','https://psc.govmu.org/psc/','Government vacancies']],
 EG:[['Egyptian Government Services Portal','https://digital.gov.eg/','Government services']],
 MA:[['ANAPEC — National Agency for Employment and Skills Promotion','https://www.anapec.org/','Public employment services']],
 US:[['USAJOBS — official US federal jobs','https://www.usajobs.gov/','Federal government vacancies']],
 CA:[['Government of Canada Job Bank','https://www.jobbank.gc.ca/','National public employment service'],['Government of Canada jobs','https://www.canada.ca/en/services/jobs/opportunities/government.html','Federal government vacancies']],
 GB:[['Civil Service Jobs','https://www.civilservicejobs.service.gov.uk/','UK Civil Service vacancies'],['Find a job — GOV.UK','https://www.gov.uk/find-a-job','National job service']],
 DE:[['Federal Employment Agency — job search','https://www.arbeitsagentur.de/jobsuche/','Public employment service'],['Make it in Germany','https://www.make-it-in-germany.com/en/working-in-germany/job-listings','Official skilled-worker portal'],['Hamburg — official city jobs','https://stellen.hamburg.de/index.php?ac=start','City government vacancies'],['Hamburg regional job portal','https://jobs.hamburg.de/','Regional private and public vacancies'],['Stellenwerk Hamburg — student and graduate jobs','https://www.stellenwerk.de/hamburg/','University and student opportunities'],['Hamburg Welcome Center — job search','https://welcome.hamburg.de/arbeiten-in-hamburg/jobsuche/jobsuche-20100','Official local employment guidance'],['meinestadt Hamburg','https://jobs.meinestadt.de/hamburg','Regional jobs and mini-jobs'],['Jobware Hamburg','https://www.jobware.de/jobs--in-hamburg','Regional vacancies'],['StepStone Germany','https://www.stepstone.de/','National job board'],['XING Jobs','https://www.xing.com/jobs','German-speaking professional network'],['Absolventa','https://www.absolventa.de/','Graduate and early-career jobs'],['Praktikum.info','https://www.praktikum.info/','Internships']],
 FR:[['France Travail — job search','https://www.francetravail.fr/','Public employment service']],
 DK:[['Jobnet — Danish public employment service','https://job.jobnet.dk/','Public employment service'],['Work in Denmark','https://www.workindenmark.dk/','Official international recruitment information']],
 FI:[['Job Market Finland','https://tyomarkkinatori.fi/en','Public employment service'],['Work in Finland','https://www.workinfinland.com/en/','Official international recruitment information']],
 EE:[['Estonian Unemployment Insurance Fund — job mediation','https://www.tootukassa.ee/en','Public employment service'],['Work in Estonia','https://workinestonia.com/','Official international recruitment information']],
 NL:[['Werk.nl — public employment services','https://www.werk.nl/','Public employment service']],
 IE:[['JobsIreland','https://jobsireland.ie/','Public employment service']],
 AU:[['Workforce Australia','https://www.workforceaustralia.gov.au/','National employment service'],['APS Jobs','https://www.apsjobs.gov.au/','Australian Public Service vacancies']],
 NZ:[['Jobs.govt.nz','https://jobs.govt.nz/','New Zealand public-sector vacancies']],
 JP:[['Hello Work Internet Service','https://www.hellowork.mhlw.go.jp/','Public employment service'],['Japan Open for Professionals — JETRO','https://www.jetro.go.jp/en/hrportal/','Official talent and career information']],
 IN:[['National Career Service — Ministry of Labour and Employment','https://www.ncs.gov.in/','National employment service']],
 MX:[['Servicio Nacional de Empleo','https://www.empleo.gob.mx/','National employment service'],['México Te Emplea','https://mexicoteemplea.gob.mx/','Official labour migration and employment portal']]
};
// Curated overseas pathways: distinguish live job boards from official immigration rules.
const DESTINATION_GUIDES={
 CA:{
  title:'Canada — foreign-candidate and temporary-worker pathways',
  note:'Apply only to postings that explicitly accept international candidates or temporary foreign workers. A job listing is not a work permit; confirm your eligibility with IRCC before travelling.',
  jobs:[['Job Bank — jobs for foreign candidates','https://www.jobbank.gc.ca/findajob/foreign-candidates'],['Job Bank — temporary foreign worker jobs','https://www.jobbank.gc.ca/temporary-foreign-workers'],['Job Bank — international-candidate search instructions','https://www.jobbank.gc.ca/support/question?qaid=31&tid=10']],
  permits:[['IRCC — work in Canada and work permits','https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html'],['Government of Canada — temporary foreign-worker rights','https://www.canada.ca/en/employment-social-development/services/foreign-workers/protected-rights.html']],
  roles:'Farm and harvest work, food processing, hospitality, housekeeping, caregiving, construction, transport and warehouse roles. Availability, employer sponsorship and eligibility vary by posting.'
 },
 LU:{
  title:'Luxembourg — international recruitment',
  note:'The Work in Luxembourg job board focuses on shortage occupations and skilled international talent. For most non-EU/EEA/Swiss hires, the employer must complete the required ADEM process before the worker applies for authorisation to stay and work.',
  jobs:[['Work in Luxembourg — international job board','https://workinluxembourg.com/get-started/job-search'],['ADEM — public employment service','https://adem.public.lu/en.html'],['EURES — jobs across Europe','https://eures.europa.eu/']],
  permits:[['ADEM — hiring a third-country national','https://adem.public.lu/en/employeurs/recruter/recruter-international/Embauche-ressortissant-pays-tiers.html'],['Guichet.lu — immigration and work authorisation','https://guichet.public.lu/en/citoyens/immigration.html']],
  roles:'Hospitality, cleaning, logistics, construction and service roles may appear on general boards, but overseas sponsorship is not guaranteed. The featured international portal concentrates on shortage occupations.'
 },
 QA:{
  title:'Qatar — employer-sponsored overseas recruitment',
  note:'For most people recruited from abroad, a genuine employer and the correct work-entry and residence process are essential. Confirm the written contract, employer identity and visa through official channels before travelling.',
  jobs:[['Bayt — Qatar jobs','https://www.bayt.com/en/qatar/jobs/'],['GulfTalent — Qatar jobs','https://www.gulftalent.com/qatar/jobs'],['Naukrigulf — Qatar jobs','https://www.naukrigulf.com/jobs-in-qatar'],['Qatar Living — jobs','https://www.qatarliving.com/jobs']],
  permits:[['Hukoomi — working in Qatar','https://hukoomi.gov.qa/en/articles/working-in-qatar'],['Qatar Ministry of Interior — work visa on company sponsorship','https://portal.moi.gov.qa/'],['Hukoomi — work approvals and permits','https://hukoomi.gov.qa/en/services/apply-for-issuing-work-approvals']],
  roles:'Facilities and cleaning, hospitality, catering, security, construction, warehouse, driving, maintenance, retail and domestic work. Each vacancy must state the actual role, salary, hours, accommodation/food arrangements and recruitment terms.'
 },
 AE:{
  title:'United Arab Emirates — Dubai, Abu Dhabi and other emirates',
  note:'Dubai is part of the UAE. Before travelling, obtain and verify the official MOHRE job offer and the correct employment entry permit. A tourist or visit visa does not authorise work.',
  jobs:[['Bayt — UAE jobs','https://www.bayt.com/en/uae/jobs/'],['GulfTalent — UAE jobs','https://www.gulftalent.com/uae/jobs'],['Naukrigulf — UAE jobs','https://www.naukrigulf.com/jobs-in-uae'],['Dubai Careers — Dubai government jobs','https://dubaicareers.ae/']],
  permits:[['UAE Government — avoid labour and visa fraud','https://u.ae/en/information-and-services/visa-and-emirates-id/Visa-information/tips-to-avoid-labour-and-visa-fraud'],['MOHRE — recruit a worker from overseas and required documents','https://www.mohre.gov.ae/en/services/recruiting-a-worker-from-overseas-2022'],['MOHRE — worker rights and job-offer verification','https://mohre.gov.ae/en/guidance-and-awareness-portal-new/employee-companies/dear-worker-know-your-rights']],
  roles:'Hotel and restaurant work, housekeeping, cleaning, facilities, retail, delivery, warehouse, security, construction, airport services and customer service. Check whether the employer provides accommodation, transport, meals, insurance and the stated salary.'
 },
 US:{
  title:'United States — seasonal and temporary foreign-worker routes',
  note:'The main official seasonal routes are employer-led H-2A agricultural and H-2B temporary non-agricultural programmes. An employer must complete the required process; a public job listing alone does not grant a visa. Many ordinary US jobs are restricted to people already authorised to work.',
  jobs:[['SeasonalJobs.gov — official H-2A and H-2B job listings','https://seasonaljobs.dol.gov/'],['USAJOBS — federal vacancies (check citizenship rules)','https://www.usajobs.gov/']],
  permits:[['USCIS — H-2A temporary agricultural workers','https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-2a-temporary-agricultural-workers'],['US Department of Labor — H-2B temporary non-agricultural workers','https://www.dol.gov/agencies/whd/immigration/h2b'],['USCIS — H-2B temporary non-agricultural workers','https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-2b-temporary-non-agricultural-workers']],
  roles:'H-2A: seasonal farm and agricultural work. H-2B: eligible temporary non-agricultural roles such as landscaping, hospitality, seafood processing and seasonal resort work. Check each job order and the current programme rules.'
 }
};
function destinationGuideCards(code){
 const g=DESTINATION_GUIDES[code];if(!g)return [];
 const heading=h('div',{class:'nh-info-card'},h('b',{},g.title),h('p',{},g.note),h('p',{},h('b',{},'Common job areas: '),g.roles));
 const jobCards=g.jobs.map(x=>linkCard(x,'Job-search gateway · third-party or official listing',names.of(code)));
 const permitCards=g.permits.map(x=>linkCard(x,'Official government work-authorisation or worker-protection guidance',names.of(code)));
 return [heading,h('h3',{},t('homeJobsCareers')),...jobCards,h('h3',{},t('officialDirectory')),...permitCards];
}
function showCountry(code){
 if(!code){$('#countryTitle').textContent=t('chooseCountry');$('#countryLinks').replaceChildren(h('div',{class:'nh-info-card'},t('selectCountryPrompt')));return}
 const country=names.of(code), q=queryInput.value.trim(), lang=selectedLanguage(), words=LANGUAGE_TERMS[lang]||LANGUAGE_TERMS.en;
 $('#countryTitle').textContent=flag(code)+' '+country+' — '+t('officialDirectory');
 const official=OFFICIAL_COUNTRY_PORTALS[code]||[];
 const officialCards=official.map(([label,url,kind])=>linkCard([label,url],'✓ Official public-sector or government-backed source · '+kind,country));
 const discovery=[
 ['Private-sector & general jobs',google(words+' private sector '+country)],
 ['Casual, daily & seasonal labour',google((lang==='de'?'Minijob Saisonarbeit Erntehelfer Gastronomie':lang==='fr'?'emploi saisonnier agriculture hôtellerie':lang==='nl'?'seizoenswerk landbouw horeca': 'casual daily seasonal farm hospitality jobs')+' '+country)],
 ['Online & remote jobs',google('online jobs work from home remote employment freelance '+words+' '+country)],
 ['Licensed overseas recruitment — verify carefully',google('government licensed overseas recruitment agencies '+country)],
 ['Official work permits & immigration',google('official government immigration work permit foreign workers '+country)],
 ['Scholarships and study funding',google('official scholarships grants universities '+country)],
 ['Free courses and skills training',google('government free online courses skills training '+country)],
 ['YouTube: job opportunities',yt((q?q+' ':'')+words+' recruitment '+country)],
 ['YouTube: scholarships and study',yt('scholarships study abroad '+country)]
 ].map(x=>linkCard(x,'Discovery search — verify the destination before applying',country));
 const intro=h('div',{class:'nh-info-card'},official.length?t('officialCountrySourcesNote'):t('noOfficialCountryPortal'));
 $('#countryLinks').replaceChildren(intro,...destinationGuideCards(code),...officialCards,...discovery);
}

let PLATFORM_DIRECTORY=[];
async function loadPlatformDirectory(){
 try{const r=await fetch('/api/platforms',{cache:'no-store'});if(!r.ok)throw new Error('Directory request failed');const d=await r.json();PLATFORM_DIRECTORY=Array.isArray(d.platforms)?d.platforms:[];}
 catch(e){console.error(e);PLATFORM_DIRECTORY=[];$('#workEligibilityNote').textContent=t('jobLoadError')+'. '+t('tryConnection');}
 renderWorkLists();
}
const platformKindKeys={'game-rewards':'casualSeasonal','remote-job-board':'onlineRemote','freelance-marketplace':'homeJobsCareers','job-board':'homeJobsCareers','ai-data':'industryTech','microtask':'onlineRemote','testing':'industryScience','transcription':'homeExplorePath','translation':'homeExplorePath','tutoring':'industryEducation','survey-panel':'globalSurveysTitle','research-panel':'globalSurveysTitle','local-gigs':'localHousehold','online-work':'onlineRemote'};
function platformKindLabel(p){return t(platformKindKeys[p.kind]||'homeExplorePath',String(p.kind||'Other').replaceAll('-',' '));}
function platformBadge(status){const keys={confirmed:'platformStatusConfirmed',limited:'platformStatusLimited','needs-review':'platformStatusReview',unknown:'platformStatusUnknown',closed:'platformStatusClosed'};const cls=status==='confirmed'?'verified':status==='limited'?'limited':status==='closed'?'closed':'review';return h('span',{class:'nh-status-badge '+cls},t(keys[status]||'platformStatusReview'));}
function platformCard(p){
 const country=select.value,listed=country&&Array.isArray(p.countries)&&p.countries.includes(country);
 const eligibility=listed?t('platformEligibilityListed').replace('{country}',names.of(country))+'':country?t('platformEligibilityUnknown').replace('{country}',names.of(country)):t('platformEligibilityNoCountry');
 return h('article',{class:'nh-link-card nh-platform-card','data-search':(p.name+' '+p.description+' '+p.kind).toLowerCase()},
  h('div',{class:'nh-platform-card-head'},h('a',{href:p.url,target:'_blank',rel:'noopener noreferrer'},p.name),platformBadge(p.availabilityStatus)),
  h('small',{},platformKindLabel(p)+' · '+eligibility),
  h('small',{class:'nh-verification-source'},p.lastVerified?t('platformLastChecked')+': '+p.lastVerified:t('platformNoVerificationDate')),
  h('button',{class:'nh-report-link',type:'button',onclick:()=>reportPlatform(p)},t('platformReportProblem')));
}
let reportedPlatform=null;
function reportPlatform(p){
 reportedPlatform=p;
 const form=$('#platformReportForm'),dialog=$('#platformReportDialog');
 form.reset();$('#platformReportMessage').textContent='';
 if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
}
async function submitPlatformReport(event){
 event.preventDefault();if(!reportedPlatform)return;
 const form=event.currentTarget,button=$('#platformReportSubmit'),message=$('#platformReportMessage');
 const payload={platformId:reportedPlatform.id,reason:form.elements.reason.value,details:form.elements.details.value||''};
 button.disabled=true;message.textContent=t('platformSendingReview');
 try{
  const response=await fetch('/api/platform-link-reports',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'Report failed');
  message.textContent=t('platformReportThanks');form.reset();reportedPlatform=null;
 }catch(error){message.textContent=t('platformReportFailed');}
 finally{button.disabled=false;}
}
$('#platformReportForm').addEventListener('submit',submitPlatformReport);
$('#platformReportCancel').addEventListener('click',()=>{const dialog=$('#platformReportDialog');if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');});
$('#platformReportDialog').addEventListener('close',()=>{reportedPlatform=null;});
function platformCategory(p){
 if(p.category)return p.category;
 if(['survey-panel','research-panel'].includes(p.kind))return 'research';
 if(['tutoring'].includes(p.kind))return 'education';
 if(['translation','transcription'].includes(p.kind))return 'language';
 if(['ai-data','microtask','testing'].includes(p.kind)||/software|data|technology|AI/i.test(p.name+' '+p.description))return 'technology';
 if(/design|creative|art|video/i.test(p.name+' '+p.description))return 'creative';
 if(['freelance-marketplace','job-board','remote-job-board','local-gigs'].includes(p.kind))return 'business';
 return 'general';
}
function renderWorkLists(){
 const q=$('#workSearch').value.trim().toLowerCase(),country=select.value,kind=$('#workKindFilter').value,status=$('#workEligibilityFilter').value,category=$('#workCategoryFilter').value;
 const draw=(items,id,key)=>{const found=items.filter(p=>{
 const query=!q||(p.name+' '+p.description+' '+p.kind).toLowerCase().includes(q);
 const type=kind==='all'||p.kind===kind,cat=category==='all'||platformCategory(p)===category;
 const listed=!!country&&Array.isArray(p.countries)&&p.countries.includes(country);
 const state=status==='all'||(status==='confirmed'&&listed&&p.availabilityStatus==='confirmed')||(status==='limited'&&p.availabilityStatus==='limited')||(status==='unknown'&&!['confirmed','limited','closed'].includes(p.availabilityStatus))||(status==='closed'&&p.availabilityStatus==='closed');
 return query&&type&&cat&&state&&(status!=='confirmed'||!!country);
 });
 const size=12,pages=Math.max(1,Math.ceil(found.length/size));directoryPages[key]=Math.min(directoryPages[key],pages);const shown=found.slice((directoryPages[key]-1)*size,directoryPages[key]*size);
 $('#'+id).replaceChildren(...shown.map(platformCard));renderPageControls(key+'Pager',found.length,directoryPages[key],size,p=>{directoryPages[key]=p;renderWorkLists()});
 };
 draw(PLATFORM_DIRECTORY.filter(p=>p.audience==='worker'&&p.availabilityStatus!=='closed'),'onlineWorkGrid','worker');
 draw(PLATFORM_DIRECTORY.filter(p=>p.audience==='participant'&&p.availabilityStatus!=='closed'),'surveyWorkGrid','participant');
 const confirmed=country?PLATFORM_DIRECTORY.filter(p=>p.countries?.includes(country)&&p.availabilityStatus==='confirmed').length:0;
 $('#workEligibilityNote').textContent=country?t('platformCountryStatus').replace('{country}',flag(country)+' '+names.of(country)).replace('{count}',confirmed):t('platformChooseCountry');
 $('#workResultsSummary').textContent=t('platformResultsCount').replace('{total}',PLATFORM_DIRECTORY.length).replace('{confirmed}',PLATFORM_DIRECTORY.filter(p=>p.availabilityStatus==='confirmed').length);
}
async function submitPlatformSuggestion(event){
 event.preventDefault();const form=event.currentTarget,button=$('#platformSubmitButton'),message=$('#platformSubmitMessage');
 const payload=Object.fromEntries(new FormData(form).entries());payload.countries=payload.countries?payload.countries.split(',').map(x=>x.trim().toUpperCase()).filter(Boolean):[];
 button.disabled=true;message.textContent=t('platformSendingReview');
 try{const r=await fetch('/api/platform-submissions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const d=await r.json();if(!r.ok)throw new Error(d.error||'Submission failed');form.reset();message.textContent=t('platformSuggestionQueued');}
 catch(e){message.textContent=t('platformSuggestionFailed');}finally{button.disabled=false;}
}
$('#platformSuggestionForm').addEventListener('submit',submitPlatformSuggestion);
select.addEventListener('change',()=>{showCountry(select.value);renderDirectory();renderWorkLists()});
queryInput.addEventListener('input',()=>{directoryPages.featured=1;renderDirectory();renderWorkLists();if(select.value)showCountry(select.value)});
typeFilter.addEventListener('change',()=>{directoryPages.featured=1;renderDirectory()});regionFilter.addEventListener('change',()=>{directoryPages.featured=1;renderDirectory()});$('#workSearch').addEventListener('input',()=>{directoryPages.worker=1;directoryPages.participant=1;renderWorkLists()});
['workKindFilter','workEligibilityFilter','workCategoryFilter'].forEach(id=>$('#'+id).addEventListener('change',()=>{directoryPages.worker=1;directoryPages.participant=1;renderWorkLists()}));
languageSelect?.addEventListener('change',()=>{localStorage.setItem('nh-job-language',languageSelect.value);if(select.value)showCountry(select.value)});
window.addEventListener('nh-language-change',()=>{refreshCountryNames();refreshFilterLabels();renderDirectory();renderWorkLists();if(select.value)showCountry(select.value)});
const savedLanguage=localStorage.getItem('nh-job-language');if(savedLanguage&&[...languageSelect.options].some(o=>o.value===savedLanguage))languageSelect.value=savedLanguage;
renderDirectory();loadPlatformDirectory();
