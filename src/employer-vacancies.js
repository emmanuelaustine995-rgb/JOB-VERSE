import { snippet, stripHtml, toIso, makeId, safeUrl } from './normalize.js';
import { cached } from './cache.js';
import { getJson } from './http.js';
import { fetchBreezyBoard } from './employer-providers/breezy.js';
import { fetchOracleHcmBoard } from './employer-providers/oracle-hcm.js';

// Feed identifiers are added only when an employer's public ATS board has been identified.
const FEEDS = [
 {employerId:'one-acre',employer:'One Acre Fund',provider:'greenhouse',board:'oafkenya',scope:'Kenya',careerUrl:'https://job-boards.greenhouse.io/oafkenya'},
 {employerId:'one-acre',employer:'One Acre Fund',provider:'greenhouse',board:'oneacrefundglobal',scope:'Global',careerUrl:'https://job-boards.greenhouse.io/oneacrefundglobal'},
 {employerId:'one-acre',employer:'One Acre Fund',provider:'greenhouse',board:'oneacrefundence',scope:'Africa',careerUrl:'https://job-boards.greenhouse.io/oneacrefundence'},
 {employerId:'givedirectly',employer:'GiveDirectly',provider:'greenhouse',board:'givedirectly',scope:'Africa & Global',careerUrl:'https://job-boards.greenhouse.io/givedirectly'},
 {employerId:'alx',employer:'ALX Africa',provider:'greenhouse',board:'alxafrica',scope:'Africa',careerUrl:'https://job-boards.greenhouse.io/alxafrica'},
 {employerId:'educate',employer:'Educate!',provider:'greenhouse',board:'educate',scope:'Africa',careerUrl:'https://job-boards.greenhouse.io/educate'},
 {employerId:'mkopa',employer:'M-KOPA',provider:'ashby',board:'M-KOPA',scope:'Africa',careerUrl:'https://jobs.ashbyhq.com/M-KOPA'},
 {employerId:'tala',employer:'Tala',provider:'lever',board:'tala',scope:'Africa & Global',careerUrl:'https://jobs.lever.co/tala'},
 {employerId:'human-rights-watch',employer:'Human Rights Watch',provider:'greenhouse',board:'humanrightswatch',scope:'Global',careerUrl:'https://job-boards.greenhouse.io/humanrightswatch'},
 {employerId:'americares',employer:'Americares',provider:'greenhouse',board:'americaresfoundationinc',scope:'Global',careerUrl:'https://job-boards.greenhouse.io/americaresfoundationinc'},
 {employerId:'enveritas',employer:'Enveritas',provider:'greenhouse',board:'enveritas',scope:'Global & Africa',careerUrl:'https://job-boards.greenhouse.io/enveritas'},
 {employerId:'proton',employer:'Proton',provider:'greenhouse',board:'proton',scope:'Europe & Global',careerUrl:'https://job-boards.greenhouse.io/proton'},
 {employerId:'monzo',employer:'Monzo',provider:'greenhouse',board:'monzo',scope:'United Kingdom & Europe',careerUrl:'https://job-boards.greenhouse.io/monzo'},
 {employerId:'moniepoint',employer:'Moniepoint',provider:'greenhouse',board:'moniepoint',scope:'Africa & Europe',careerUrl:'https://job-boards.greenhouse.io/moniepoint'},
 {employerId:'moneyhero',employer:'MoneyHero Group',provider:'greenhouse',board:'moneyherogroup',scope:'Asia & Global',careerUrl:'https://job-boards.greenhouse.io/moneyherogroup'},
 {employerId:'xapo-bank',employer:'Xapo Bank',provider:'greenhouse',board:'xapo61',scope:'Global & Remote',careerUrl:'https://job-boards.greenhouse.io/xapo61'},
 {employerId:'piermont-bank',employer:'Piermont Bank',provider:'greenhouse',board:'piermontbank',scope:'United States',careerUrl:'https://job-boards.greenhouse.io/piermontbank'},
 {employerId:'ifrs-foundation',employer:'IFRS Foundation',provider:'greenhouse',board:'ifrsfoundation',scope:'Global & Europe',careerUrl:'https://job-boards.greenhouse.io/ifrsfoundation'},
 {employerId:'wave',employer:'Wave Mobile Money',provider:'greenhouse',board:'wavemm1',scope:'Africa & Global',careerUrl:'https://job-boards.greenhouse.io/wavemm1'},
 {employerId:'pawapay',employer:'pawaPay',provider:'greenhouse',board:'pawapay',scope:'Africa',careerUrl:'https://job-boards.greenhouse.io/pawapay'},
 {employerId:'binance',employer:'Binance',provider:'greenhouse',board:'binance',scope:'Global & Africa',careerUrl:'https://job-boards.greenhouse.io/binance'},
 {employerId:'jumia',employer:'Jumia',provider:'greenhouse',board:'jumia',scope:'Africa & Europe',careerUrl:'https://job-boards.greenhouse.io/jumia'},
 {employerId:'imagine-worldwide',employer:'Imagine Worldwide',provider:'greenhouse',board:'imagineworldwide',scope:'Africa & Global',careerUrl:'https://job-boards.greenhouse.io/imagineworldwide'},
 {employerId:'solaris',employer:'Solaris',provider:'greenhouse',board:'solarisbank',scope:'Germany & Europe',careerUrl:'https://job-boards.greenhouse.io/solarisbank'},
 {employerId:'surepay',employer:'SurePay',provider:'greenhouse',board:'surepay',scope:'Netherlands & Europe',careerUrl:'https://job-boards.greenhouse.io/surepay'},
 {employerId:'scalapay',employer:'Scalapay',provider:'greenhouse',board:'scalapaysrl',scope:'Europe',careerUrl:'https://job-boards.greenhouse.io/scalapaysrl'},
 {employerId:'finom',employer:'Finom',provider:'greenhouse',board:'finom',scope:'Europe',careerUrl:'https://job-boards.greenhouse.io/finom'},
 {employerId:'modulr',employer:'Modulr',provider:'greenhouse',board:'modulrfinance',scope:'United Kingdom & Europe',careerUrl:'https://job-boards.greenhouse.io/modulrfinance'},
 {employerId:'tide',employer:'Tide',provider:'greenhouse',board:'tide',scope:'United Kingdom & Europe',careerUrl:'https://job-boards.greenhouse.io/tide'}
,
 {employerId:'standard-bank',employer:'Standard Bank Group',provider:'smartrecruiters',board:'StandardBankGroup',scope:'Africa',careerUrl:'https://careers.smartrecruiters.com/StandardBankGroup'},
 {employerId:'crown-agents-bank',employer:'Crown Agents Bank',provider:'smartrecruiters',board:'CrownAgentsBank',scope:'United Kingdom & Global',careerUrl:'https://careers.smartrecruiters.com/CrownAgentsBank'},
 {employerId:'ukaea',employer:'UK Atomic Energy Authority',provider:'smartrecruiters',board:'ukatomicenergyauthority',scope:'United Kingdom',careerUrl:'https://careers.smartrecruiters.com/ukatomicenergyauthority'},
 {employerId:'international-sos',employer:'International SOS',provider:'smartrecruiters',board:'InternationalSOS',scope:'Global',careerUrl:'https://careers.smartrecruiters.com/InternationalSOS'},
 {employerId:'visa',employer:'Visa',provider:'smartrecruiters',board:'visa',scope:'Global',careerUrl:'https://careers.smartrecruiters.com/visa'},
 {employerId:'informa',employer:'Informa Group',provider:'smartrecruiters',board:'InformaGroupPlc',scope:'Global & Europe',careerUrl:'https://careers.smartrecruiters.com/InformaGroupPlc'},
 {employerId:'hitachi-solutions',employer:'Hitachi Solutions',provider:'smartrecruiters',board:'hitachisolutions',scope:'Global & Europe',careerUrl:'https://careers.smartrecruiters.com/hitachisolutions'},
 {employerId:'afreximbank',employer:'African Export-Import Bank (Afreximbank)',provider:'workable',board:'afreximbank',scope:'Africa & Caribbean',careerUrl:'https://apply.workable.com/afreximbank/'},
 {employerId:'teamtailor',employer:'Teamtailor',provider:'teamtailor',board:'https://career.teamtailor.com/jobs.rss',scope:'Europe & Global',careerUrl:'https://career.teamtailor.com/jobs'},
 {employerId:'personio',employer:'Personio',provider:'personio',board:'personio',domain:'de',scope:'Germany & Europe',careerUrl:'https://personio.jobs.personio.de/'},
 {employerId:'ottonova',employer:'ottonova',provider:'personio',board:'ottonova',domain:'de',scope:'Germany',careerUrl:'https://ottonova.jobs.personio.de/'},
 {employerId:'1komma5grad',employer:'1KOMMA5°',provider:'personio',board:'1komma5grad',domain:'com',scope:'Germany & Europe',careerUrl:'https://1komma5grad.jobs.personio.com/'},
 {employerId:'sand-technologies',employer:'Sand Technologies',provider:'greenhouse',board:'sandtechholdingslimited',scope:'Africa',careerUrl:'https://job-boards.greenhouse.io/sandtechholdingslimited'},
 {employerId:'scangroup',employer:'WPP Scangroup',provider:'greenhouse',board:'scangroup',scope:'East & West Africa',careerUrl:'https://job-boards.greenhouse.io/scangroup'},
 {employerId:'takealot',employer:'Takealot Group',provider:'greenhouse',board:'takealotgroup',scope:'South Africa',careerUrl:'https://job-boards.greenhouse.io/takealotgroup'},
 {employerId:'entersekt',employer:'Entersekt',provider:'greenhouse',board:'entersekt',scope:'South Africa & Global Remote',careerUrl:'https://job-boards.greenhouse.io/entersekt'},
 {employerId:'african-leadership-university',employer:'African Leadership University (ALU)',provider:'greenhouse',board:'alu',scope:'Rwanda & Mauritius',careerUrl:'https://job-boards.greenhouse.io/alu'},
 {employerId:'sporty-group',employer:'Sporty Group',provider:'greenhouse',board:'sportygroup',scope:'South Africa & Africa Remote',careerUrl:'https://job-boards.greenhouse.io/sportygroup'},
 {employerId:'burn-manufacturing',employer:'BURN Manufacturing',provider:'smartrecruiters',board:'BURNManufacturing',scope:'Africa',careerUrl:'https://careers.smartrecruiters.com/BURNManufacturing'},
 {employerId:'vivo-energy',employer:'Vivo Energy',provider:'workable',board:'vivo-energy',scope:'Africa',careerUrl:'https://apply.workable.com/vivo-energy/'},
 {employerId:'fairmoney',employer:'FairMoney',provider:'workable',board:'fairmoney',scope:'Nigeria & Global',careerUrl:'https://apply.workable.com/fairmoney/'},
 {employerId:'gotyme',employer:'GoTyme Bank',provider:'workable',board:'gotyme-za-south-africa',scope:'South Africa',careerUrl:'https://apply.workable.com/gotyme-za-south-africa/'},
 {employerId:'parallel-wireless',employer:'Parallel Wireless',provider:'lever',board:'parallelwireless',scope:'Africa & Global',careerUrl:'https://jobs.lever.co/parallelwireless'},
 {employerId:'deloitte-east-africa',employer:'Deloitte East Africa',provider:'smartrecruiters',board:'Deloitte6',scope:'East Africa',careerUrl:'https://careers.smartrecruiters.com/Deloitte6/east-africa'},
 {employerId:'turaco',employer:'Turaco',provider:'breezy',board:'turaco',scope:'Africa',careerUrl:'https://turaco.breezy.hr/'},
 {employerId:'rewardsco',employer:'Rewardsco',provider:'workable',board:'rewardsco-3',scope:'South Africa',careerUrl:'https://apply.workable.com/rewardsco-3/'}
];
function loadOracleHcmFeeds(){
 const token=process.env.ORACLE_HCM_PARTNER_TOKEN||'';
 if(!token)return [];
 try{
  const configured=JSON.parse(process.env.ORACLE_HCM_FEEDS||'[]');
  if(!Array.isArray(configured))return [];
  return configured.filter(x=>x&&x.employerId&&x.employer&&x.baseUrl&&x.careerUrl&&x.scope)
   .filter(x=>{try{const u=new URL(x.baseUrl);return u.protocol==='https:'&&u.hostname.endsWith('.oraclecloud.com');}catch{return false;}})
   .map(x=>({...x,provider:'oracle-hcm',board:x.siteNumber||x.employerId}));
 }catch{return [];}
}
const ORACLE_HCM_FEEDS=loadOracleHcmFeeds();

function extractDeadline(text='') {
 const clean=stripHtml(text);
 const m=clean.match(/(?:application deadline|apply by|closing date|deadline)\s*[:\-]?\s*((?:\d{1,2}\s+[A-Za-z]+\s+\d{4})|(?:[A-Za-z]+\s+\d{1,2},?\s+\d{4})|(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}))/i);
 if(!m)return null;const d=Date.parse(m[1]);return Number.isFinite(d)?new Date(d).toISOString():null;
}
function xmlText(value='') {
 return String(value).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,' ')
  .replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"')
  .replace(/&#39;|&apos;/g,"'").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/\s+/g,' ').trim();
}
function xmlTag(block,name) {
 const re=new RegExp('<'+name+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+name+'>','i');
 return xmlText(block.match(re)?.[1]||'');
}
function parseRss(xml) {
 return [...String(xml).matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(([,item])=>({
  id:xmlTag(item,'guid')||xmlTag(item,'id'),title:xmlTag(item,'title'),description:xmlTag(item,'description'),
  publishedAt:xmlTag(item,'pubDate')||xmlTag(item,'published'),jobUrl:xmlTag(item,'link')||xmlTag(item,'guid'),
  location:xmlTag(item,'location')||xmlTag(item,'category')
 }));
}
export function parsePersonio(xml) {
 return [...String(xml).matchAll(/<position\b[^>]*>([\s\S]*?)<\/position>/gi)].map(([,item])=>({
  id:xmlTag(item,'id'),title:xmlTag(item,'name'),location:[xmlTag(item,'office'),xmlTag(item,'subcompany')].filter(Boolean).join(', '),
  department:xmlTag(item,'department'),description:[...item.matchAll(/<jobDescription\b[^>]*>([\s\S]*?)<\/jobDescription>/gi)].map(([,v])=>xmlText(v)).join(' '),
  publishedAt:xmlTag(item,'createdAt'),jobUrl:xmlTag(item,'applyUrl')||xmlTag(item,'url'),
  employmentType:xmlTag(item,'employmentType')
 }));
}
function normalise(feed,x) {
 let title='',location='',department='',description='',posted=null,url='',remote=false,employmentType='';
 if(feed.provider==='breezy'){
  title=x.name||x.title;location=[x.location?.city,x.location?.state,x.location?.country?.name||x.location?.country].filter(Boolean).join(', ')||feed.scope;
  department=x.department?.name||x.department||'';description=x.description||'';posted=toIso(x.published_date||x.publishedAt);
  url=x.url||x.apply_url;remote=Boolean(x.location?.is_remote||x.is_remote);
  employmentType=x.type?.name||x.type||'';
 } else if(feed.provider==='oracle-hcm'){
  title=x.title||x.Title||x.RequisitionTitle||x.JobTitle||'';location=x.location||x.PrimaryWorkLocationName||x.Location||feed.scope;
  department=x.department||x.JobFunction||x.DepartmentName||'';description=x.description||x.ExternalDescription||x.JobDescription||'';
  posted=toIso(x.publishedAt||x.PublishedJobLastUpdateDate||x.ExternalPublishedJobStartDate);
  url=x.jobUrl||x.ExternalPostedJobUrl||x.ExternalJobUrl||x.JobURL||feed.careerUrl;
  employmentType=x.employmentType||x.FullTimeOrPartTime||x.WorkerType||x.JobType||'';
  remote=/remote/i.test(x.workplaceType||x.WorkplaceTypeCode||'');
 } else if(feed.provider==='personio'){
  title=x.title;location=x.location||feed.scope;department=x.department||'';description=x.description||'';
  posted=toIso(x.publishedAt);url=x.jobUrl||feed.careerUrl;employmentType=x.employmentType||'';
 } else if(feed.provider==='workable'){
  title=x.title||x.full_title;location=x.location?.location_str||[x.location?.city,x.location?.country].filter(Boolean).join(', ')||feed.scope;
  department=x.department||x.department_hierarchy?.map(d=>d.name).join(' / ')||'';
  description=x.description||x.description_text||x.description_html||'';posted=toIso(x.created_at);
  url=x.url||x.shortlink||x.application_url;remote=Boolean(x.location?.telecommuting)||/remote/i.test(x.location?.workplace_type||'');
  employmentType=x.employment_type||'';
 } else if(feed.provider==='teamtailor'){
  title=x.title;location=x.location||feed.scope;department=x.department||'';description=x.description||'';
  posted=toIso(x.publishedAt);url=x.jobUrl;remote=/remote/i.test([x.location,x.description].join(' '));
 } else if(feed.provider==='greenhouse'){
  title=x.title;location=x.location?.name||feed.scope;department=(x.departments||[]).map(d=>d.name).filter(Boolean).join(' / ');
  description=x.content||'';posted=toIso(x.updated_at);url=x.absolute_url;
 } else if(feed.provider==='lever'){
  title=x.text;location=x.categories?.location||x.categories?.allLocations?.join(', ')||feed.scope;
  department=[x.categories?.department,x.categories?.team].filter(Boolean).join(' / ');
  description=x.descriptionPlain||x.description||'';posted=toIso(x.createdAt);url=x.hostedUrl||x.applyUrl;remote=/remote/i.test(x.workplaceType||'');
  employmentType=x.categories?.commitment||'';
 } else if(feed.provider==='smartrecruiters'){
  title=x.name;location=[x.location?.city,x.location?.region,x.location?.country].filter(Boolean).join(', ')||feed.scope;
  department=x.department?.label||x.function?.label||'';description=x.jobAd?.jobDescription||x.jobAd?.additionalInformation||'';
  posted=toIso(x.releasedDate||x.createdOn||x.postedDate);url=x.jobAdUrl||x.applyUrl;employmentType=x.typeOfEmployment?.label||'';
 } else if(feed.provider==='recruitee'){
  title=x.title;location=[x.city,x.country].filter(Boolean).join(', ')||x.location||feed.scope;
  department=x.department||'';description=x.description||x.requirements||'';posted=toIso(x.created_at||x.createdAt);
  url=x.careers_url||x.url||x.careers_apply_url;remote=/remote/i.test([x.remote,x.location,x.city].join(' '));
  employmentType=x.employment_type_code||x.employment_type||'';
 } else {
  if(x.isListed===false)return null;
  title=x.title;location=x.location||feed.scope;department=[x.department,x.team].filter(Boolean).join(' / ');
  description=x.descriptionPlain||x.descriptionHtml||'';posted=toIso(x.publishedAt);url=x.jobUrl||x.applyUrl;
  remote=/remote/i.test(x.workplaceType||'');employmentType=x.employmentType||'';
 }
 url=safeUrl(url);if(!title||!url)return null;
 const clean=stripHtml(description);
 return {id:makeId('employer-'+feed.provider+'-'+feed.board,x.id||url),employerId:feed.employerId,employer:feed.employer,title,
  location,department,employmentType,remote,posted,closingDate:extractDeadline(clean),summary:snippet(clean,360),url,
  careerUrl:feed.careerUrl,feedBoard:feed.board,feedScope:feed.scope,source:'Official '+feed.provider[0].toUpperCase()+feed.provider.slice(1)+' job board',feedType:feed.provider,verifiedAt:new Date().toISOString()};
}
export async function fetchRecruiteeBoard(feed) {
 const j=await getJson('https://'+encodeURIComponent(feed.board)+'.recruitee.com/api/offers/',{timeout:12000});
 const raw=Array.isArray(j)?j:(j.offers||[]);
 return raw.map(x=>normalise(feed,x)).filter(Boolean);
}
async function fetchFeed(feed) {
 let raw=[];
 if(feed.provider==='oracle-hcm'){
  raw=await fetchOracleHcmBoard(feed,{token:process.env.ORACLE_HCM_PARTNER_TOKEN});
 } else if(feed.provider==='breezy'){
  raw=await fetchBreezyBoard(feed);
 } else if(feed.provider==='personio'){
  const response=await fetch('https://'+encodeURIComponent(feed.board)+'.jobs.personio.'+(feed.domain||'de')+'/xml?language=en',{headers:{accept:'application/xml'},signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new Error('Personio feed HTTP '+response.status);
  raw=parsePersonio(await response.text());
 } else if(feed.provider==='workable'){
  const j=await getJson('https://www.workable.com/api/accounts/'+encodeURIComponent(feed.board)+'?details=true',{timeout:15000});
  raw=Array.isArray(j.jobs)?j.jobs:Array.isArray(j)?j:[];
  raw=raw.filter(x=>!x.state||x.state==='published');
 } else if(feed.provider==='teamtailor'){
  const response=await fetch(feed.board,{headers:{accept:'application/rss+xml, application/xml, text/xml'},signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new Error('Teamtailor RSS HTTP '+response.status);
  raw=parseRss(await response.text());
 } else if(feed.provider==='smartrecruiters'){
  const all=[];let offset=0,total=Infinity;
  while(offset<total&&offset<500){
   const j=await getJson('https://api.smartrecruiters.com/v1/companies/'+encodeURIComponent(feed.board)+'/postings?limit=100&offset='+offset,{timeout:12000});
   const page=Array.isArray(j.content)?j.content:(Array.isArray(j.postings)?j.postings:[]);
   all.push(...page);total=Number(j.totalFound)||page.length;offset+=page.length;if(!page.length)break;
  }
  raw=all;
 } else if(feed.provider==='recruitee'){
  return fetchRecruiteeBoard(feed);
 } else if(feed.provider==='greenhouse'){
  const j=await getJson('https://boards-api.greenhouse.io/v1/boards/'+encodeURIComponent(feed.board)+'/jobs?content=true',{timeout:12000});raw=j.jobs||[];
 } else if(feed.provider==='lever'){
  raw=await getJson('https://api.lever.co/v0/postings/'+encodeURIComponent(feed.board)+'?mode=json',{timeout:12000});if(!Array.isArray(raw))raw=[];
 } else if(feed.provider==='ashby'){
  const j=await getJson('https://api.ashbyhq.com/posting-api/job-board/'+encodeURIComponent(feed.board)+'?includeCompensation=true',{timeout:12000});raw=j.jobs||[];
 }
 return raw.map(x=>normalise(feed,x)).filter(Boolean);
}
const KENYA_LOCATION_TERMS = /\\b(?:kenya|nairobi|mombasa|kisumu|nakuru|eldoret|thika|machakos|nyeri|meru|kakamega|kisii|garissa|kitale|malindi|naivasha|nanyuki|kericho|embu|bungoma|busia|kilifi|voi|lodwar|wajir|mandera|lamu|isiolo|migori|homabay|siaya|muranga|kiambu|kajiado|narok|laikipia|kwale|kirinyaga|nyandarua|bomet|transnzoia|uasin gishu|nandi|baringo|west pokot|samburu|marsabit|tharaka nithi|makueni|kitui|tana river|turkana)\\b/i;

function feedMayServeCountry(feed, country) {
 if (!country) return true;
 if (country.toUpperCase() === 'KE') return /kenya|east africa|africa|global|remote|worldwide/i.test(feed.scope || '') || feed.employerId === 'one-acre';
 return true;
}

function vacancyMatchesCountry(job, country) {
 if (!country || country.toUpperCase() !== 'KE') return true;
 if (KENYA_LOCATION_TERMS.test(job.location || '')) return true;
 return Boolean(job.remote && /africa|global|remote|worldwide/i.test(job.feedScope || ''));
}

export async function listEmployerVacancies({employerId='',country=''}={}) {
 const feeds=[...FEEDS,...ORACLE_HCM_FEEDS].filter(f=>(!employerId||f.employerId===employerId)&&feedMayServeCountry(f,country));
 const results=await Promise.all(feeds.map(async f=>{try{return {feed:f,jobs:await cached('employer-feed:'+f.provider+':'+f.board,10*60e3,()=>fetchFeed(f)),ok:true};}catch(e){return {feed:f,jobs:[],ok:false,error:String(e.message||e).slice(0,100)};}}));
 const jobs=results.flatMap(x=>x.jobs).filter(j=>(!j.closingDate||Date.parse(j.closingDate)>=Date.now())&&vacancyMatchesCountry(j,country));
 const unique=[...new Map(jobs.map(j=>[j.id,j])).values()].sort((a,b)=>(Date.parse(b.posted)||0)-(Date.parse(a.posted)||0));
 return {jobs:unique,feeds:results.map(({feed,jobs,ok,error})=>({employer:feed.employer,provider:feed.provider,board:feed.board,count:jobs.length,ok,...(error?{error}:{})})),updatedAt:new Date().toISOString(),
  notice:'Openings come from the employers’ public ATS job boards. Deadlines are shown only when explicitly stated in the published job description. A connected feed with zero results does not mean the employer has no vacancies elsewhere.'};
}


const DIRECTORY_API_URL=(process.env.DIRECTORY_API_URL||'').replace(/\/$/,'');
const DIRECTORY_SERVICE_TOKEN=process.env.DIRECTORY_SERVICE_TOKEN||'';

// The scheduled GitHub Actions job refreshes this snapshot every six hours.
// The live provider fetch remains as a fallback when D1 credentials are absent.
export async function listStoredEmployerVacancies(){
 if(!DIRECTORY_API_URL||!DIRECTORY_SERVICE_TOKEN)return null;
 const rows=await getJson(DIRECTORY_API_URL+'/v1/vacancies',{
  headers:{authorization:'Bearer '+DIRECTORY_SERVICE_TOKEN},timeout:10000
 });
 const snapshot=Array.isArray(rows)?rows.find(x=>x.id==='latest')?.payload:null;
 if(!snapshot||!Array.isArray(snapshot.jobs))return null;
 const age=Date.now()-Date.parse(snapshot.updatedAt||'');
 if(!Number.isFinite(age)||age>48*60*60*1000)return {...snapshot,jobs:[],stale:true,notice:'The last scheduled refresh is older than 48 hours. Vacancies are hidden until the feeds refresh successfully.'};
 return {...snapshot,stale:false};
}
