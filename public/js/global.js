import { $, h, renderChrome } from './common.js';
renderChrome('global');
const REGIONS=[
{name:'Africa',emoji:'🌍',tone:'c-mint',summary:'National public service commissions, regional development banks and local recruitment.',links:[['African Development Bank Careers','https://www.afdb.org/en/about-us/careers'],['African Union Careers','https://careers.au.int/'],['Opportunity Hub — Africa-wide directory','https://opportunity.africanofilter.org/directory'],['UN Careers','https://careers.un.org/'],['BrighterMonday Africa','https://www.brightermonday.com/'],['MyJobMag Africa','https://www.myjobmag.com/']]},
{name:'Asia',emoji:'🌏',tone:'c-blue',summary:'Government recruitment, large national job markets and regional employment networks.',links:[['Asian Development Bank Careers','https://www.adb.org/work-with-us/careers'],['UN Jobs','https://careers.un.org/'],['JobsDB','https://www.jobsdb.com/'],['Naukri India','https://www.naukri.com/'],['Bayt Middle East','https://www.bayt.com/']]},
{name:'Europe',emoji:'🏰',tone:'c-lilac',summary:'Public employment services, cross-border mobility and international institutions.',links:[['EURES — European Employment Services','https://eures.europa.eu/'],['EURAXESS — research careers','https://euraxess.ec.europa.eu/jobs'],['EU Careers','https://eu-careers.europa.eu/'],['EPSO','https://eu-careers.europa.eu/en'],['EuroBrussels','https://www.eurobrussels.com/'],['UN Careers','https://careers.un.org/']]},
{name:'North America',emoji:'🗽',tone:'c-peach',summary:'Federal and provincial public service, private-sector and seasonal recruitment.',links:[['USAJOBS — US Federal Government','https://www.usajobs.gov/'],['Canada Job Bank','https://www.jobbank.gc.ca/'],['USA Federal jobs','https://www.usajobs.gov/'],['Government of Canada Jobs','https://www.canada.ca/en/services/jobs/opportunities/government.html'],['US Government Careers','https://www.usajobs.gov/'],['UN Careers','https://careers.un.org/']]},
{name:'South America',emoji:'🌎',tone:'c-yellow',summary:'Country-specific public hiring, regional job boards and development organisations.',links:[['IDB Careers','https://www.iadb.org/en/careers'],['UN Careers','https://careers.un.org/'],['Computrabajo','https://www.computrabajo.com/'],['Bumeran','https://www.bumeran.com/'],['World Bank Careers','https://www.worldbank.org/en/about/careers']]},
{name:'Oceania',emoji:'🏝️',tone:'c-rose',summary:'Government career services, skilled migration information and seasonal work.',links:[['Australian Public Service Jobs','https://www.apsjobs.gov.au/'],['Workforce Australia','https://www.workforceaustralia.gov.au/'],['New Zealand Public Service Commission','https://www.publicservice.govt.nz/'],['SEEK Australia','https://www.seek.com.au/'],['SEEK New Zealand','https://www.seek.co.nz/'],['Workforce Australia','https://www.workforceaustralia.gov.au/'],['Workforce Australia','https://www.workforceaustralia.gov.au/']]}
];
const COUNTRIES=["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","YE","YT","ZA","ZM","ZW"];
const names=new Intl.DisplayNames(['en'],{type:'region'});
const select=$('#countrySelect'), typeFilter=$('#typeFilter'), regionFilter=$('#regionFilter'), queryInput=$('#globalQuery');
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
const typeNames={government:'Government & public service',private:'Private-sector jobs',casual:'Casual & seasonal work',international:'International & remote work',scholarship:'Scholarships & grants',courses:'Free courses & skills',research:'Research & development'};
function linkCard([label,url],description='Established opportunity destination',region='Global'){
 const type=classify(label);
 return h('a',{class:'nh-link-card',href:url,'data-search':(label+' '+description+' '+region+' '+typeNames[type]).toLowerCase(),'data-type':type,'data-region':region},
 h('span',{},label),h('small',{},typeNames[type]+' · '+region+' · Preview where supported ↗'));
}
const abroad=[['EURES — work and mobility in Europe','https://eures.europa.eu/jobseekers_en'],['Make it in Germany — official work portal','https://www.make-it-in-germany.com/en/working-in-germany/job-listings'],['Work in Denmark','https://www.workindenmark.dk/'],['Work in Finland','https://www.workinfinland.com/en/'],['Work in Estonia','https://workinestonia.com/'],['Work in Austria','https://www.migration.gv.at/en/'],['International Organization for Migration (IOM) — safe migration','https://www.iom.int/'],['Canada Job Bank — foreign candidates','https://www.jobbank.gc.ca/findajob/foreign-candidates'],['Australia — official skilled migration','https://immi.homeaffairs.gov.au/visas/working-in-australia'],['ILO — decent work and employment services','https://www.ilo.org/topics-and-sectors/employment-services'],['UN Careers — global vacancies','https://careers.un.org/'],['WHO Careers — international health roles','https://www.who.int/careers'],['World Bank Group Careers','https://www.worldbank.org/en/about/careers']];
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
function renderDirectory(){
 const q=queryInput.value.trim().toLowerCase(), type=typeFilter.value, region=regionFilter.value, country=select.value;
 let entries=allSources.filter(({item,region:r})=>(!q||(item.join(' ')+' '+r+' '+(typeNames[classify(item[0])]||'')).toLowerCase().includes(q))&&(type==='all'||classify(item[0])===type)&&(region==='all'||r===region));
 if(country){const countryName=names.of(country);entries=entries.map(({item,region:r})=>({item:[item[0],item[1]],region:r}));}
 $('#directoryCount').textContent=entries.length+' websites';
 $('#featuredGrid').replaceChildren(...(entries.length?entries.map(({item,region:r})=>linkCard(item,'Directory listing',r)): [h('div',{class:'nh-info-card'},'No matching websites. Try another search or filter.')]));
}
function showRegion(r){regionFilter.value=r.name;renderDirectory();$('#countryTitle').textContent=r.name+' opportunity gateways';$('#countryLinks').replaceChildren(...r.links.map(x=>linkCard(x,'Regional or international source',r.name)))}
$('#regionGrid').replaceChildren(...REGIONS.map(r=>h('article',{class:'nh-region '+r.tone},h('div',{class:'nh-region-title'},h('span',{},r.emoji),h('h3',{},r.name)),h('p',{},r.summary),h('div',{class:'nh-region-links'},r.links.slice(0,3).map(x=>h('a',{href:x[1]},x[0]+' ↗'))),h('button',{class:'nh-text-button',onclick:()=>showRegion(r)},'Explore region →'))));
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
 DE:[['Federal Employment Agency — job search','https://www.arbeitsagentur.de/jobsuche/','Public employment service'],['Make it in Germany','https://www.make-it-in-germany.com/en/working-in-germany/job-listings','Official skilled-worker portal']],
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
function showCountry(code){
 if(!code){$('#countryTitle').textContent='Choose a country to begin';$('#countryLinks').replaceChildren(h('div',{class:'nh-info-card'},'Select a country to view verified official portals where available, plus clearly labelled discovery searches.'));return}
 const country=names.of(code), q=queryInput.value.trim();
 $('#countryTitle').textContent=flag(code)+' '+country+' — official portals & discovery';
 const official=OFFICIAL_COUNTRY_PORTALS[code]||[];
 const officialCards=official.map(([label,url,kind])=>linkCard([label,url],'✓ Official public-sector or government-backed source · '+kind,country));
 const discovery=[
 ['Private-sector & general jobs',google('jobs vacancies private sector '+country)],
 ['Casual, daily & seasonal labour',google('casual daily wage seasonal farm hospitality labour jobs '+country)],
 ['Remote & international work',google('remote jobs international employers '+country)],
 ['Licensed overseas recruitment — verify carefully',google('government licensed overseas recruitment agencies '+country)],
 ['Official work permits & immigration',google('official government immigration work permit foreign workers '+country)],
 ['Scholarships and study funding',google('official scholarships grants universities '+country)],
 ['Free courses and skills training',google('government free online courses skills training '+country)],
 ['YouTube: job opportunities',yt((q?q+' ':'')+'jobs vacancies recruitment '+country)],
 ['YouTube: scholarships and study',yt('scholarships study abroad '+country)]
 ].map(x=>linkCard(x,'Discovery search — verify the destination before applying',country));
 const intro=h('div',{class:'nh-info-card'},official.length?'Official sources are listed first. These are government agencies or government-backed public employment and recruitment services.':'No country-specific official employment portal has been confirmed in this directory yet. The links below are discovery searches, not verified government portals.');
 $('#countryLinks').replaceChildren(intro,...officialCards,...discovery);
}

let PLATFORM_DIRECTORY=[];
async function loadPlatformDirectory(){
 try {
  const response=await fetch('/data/platforms.json',{cache:'no-cache'});
  if(!response.ok) throw new Error('Directory data request failed: '+response.status);
  const payload=await response.json();
  if(!payload || payload.schemaVersion!==1 || !Array.isArray(payload.platforms)) throw new Error('Unsupported directory data format');
  PLATFORM_DIRECTORY=payload.platforms.filter(p=>p && p.name && p.url && /^https:\/\//i.test(p.url));
 } catch(error){
  console.error('Could not load the online work directory',error);
  PLATFORM_DIRECTORY=[];
  $('#workEligibilityNote').textContent='The platform directory could not load. Please refresh later.';
 }
 renderWorkLists();
}
function renderWorkLists(){
 const q=$('#workSearch').value.trim().toLowerCase(), country=select.value, countryName=country?names.of(country):'your country';
 const draw=(items,id)=>$('#'+id).replaceChildren(...items.filter(p=>!q||(p.name+' '+p.description+' '+p.kind+' '+(p.alsoKnownFor||[]).join(' ')).toLowerCase().includes(q)).map(p=>linkCard([p.name,p.url],p.description+' · '+p.kind.replaceAll('-',' ')+' · '+(p.availabilityStatus==='confirmed'?'Eligibility verified': 'Check country eligibility and payment options'),'Global')));
 draw(PLATFORM_DIRECTORY.filter(p=>p.audience==='worker'),'onlineWorkGrid');
 draw(PLATFORM_DIRECTORY.filter(p=>p.audience==='participant'),'surveyWorkGrid');
 $('#workEligibilityNote').textContent=country?'Selected country: '+flag(country)+' '+countryName+'. Platform availability, tasks and payout methods have not been confirmed for every country. Check each provider’s official eligibility rules.':'Choose a country above to see it reflected in the eligibility reminder. An empty country list means eligibility is unconfirmed, not worldwide.';
}

select.addEventListener('change',()=>{showCountry(select.value);renderDirectory();renderWorkLists()});
queryInput.addEventListener('input',()=>{renderDirectory();if(select.value)showCountry(select.value)});
typeFilter.addEventListener('change',renderDirectory);regionFilter.addEventListener('change',renderDirectory);$('#workSearch').addEventListener('input',renderWorkLists);
renderDirectory();loadPlatformDirectory();
