import { $, h, api, renderChrome, t } from './common.js';
renderChrome('employers');
let directory={employers:[],sectors:[]};
let vacancyRecords=[],vacancyPage=1;
let feedStatus=null,feedStatusState='loading';
function refreshMarketCopy(){
 if(selectedSector){const label=sectorLabel(selectedSector,directory.sectors.find(x=>x[0]===selectedSector)?.[1]||'Other');$('#chosenSectorTitle').textContent=label+' — '+t('whereWorkPrompt');}
 $('#careerMarketLabel').textContent=selectedMarket?t('showingMarket').replace('{market}',selectedMarket):t('showingGlobal');
}
function renderFeedStatus(){
 const status=$('#vacancyFeedStatus');
 if(!status)return;
 if(feedStatusState==='loading'){status.textContent=t('checkingFeeds');return;}
 if(feedStatusState==='error'||!feedStatus){status.textContent=t('liveFeedUnavailable');return;}
 const {count,ok,total,failed,stale}=feedStatus;
 status.textContent=count+' '+t('listedVacancies')+' · '+ok+'/'+total+' '+t('feedsRefreshed')+(failed?' · '+failed+' '+t('feedsUnavailable'):'')+(stale?' · '+t('snapshotStale'):'');
}
let selectedSector='',selectedMarket='';
const SECTOR_TRANSLATIONS={agri:'industryAgriculture',agriculture:'industryAgriculture',finance:'industryFinance',business:'industryBusiness',creative:'industryCreative',health:'industryHealth',education:'industryEducation',tech:'industryTech',technology:'industryTech',engineering:'industryEngineering',ngo:'industryNgo',sales:'industrySales',logistics:'industryLogistics',hospitality:'industryHospitality',legal:'industryLegal',energy:'industryEnergy',science:'industryScience',public:'industryPublic',government:'industryPublic',manufacturing:'industryManufacturing',security:'industrySecurity'};
function sectorLabel(key,fallback='Other'){return t(SECTOR_TRANSLATIONS[key]||'',fallback);}
function renderSectorCards(){
 $('#sectorCards').replaceChildren(...directory.sectors.map(([key,label],i)=>{const count=directory.employers.filter(e=>e.sector===key).length;const sources=directorySources.filter(x=>x.sector===key).length;const crossSources=directorySources.filter(x=>x.sector==='all').length;const detail=count?count+' '+t('employerCountLabel'):sources?sources+' sector directories':crossSources?'Use cross-sector employer networks':'Explore industry contacts';return h('button',{type:'button',class:'nh-sector-card',onclick:()=>setSector(key)},h('span',{class:'nh-sector-number'},String(i+1).padStart(2,'0')),h('b',{},sectorLabel(key,label)),h('small',{},detail),h('strong',{},t('homeExplorePath')+' →'));}));
}
function refreshSectorLabels(){
 const select=$('#employerSector');if(select)for(const option of select.options)option.textContent=option.value?sectorLabel(option.value,option.textContent):t('allIndustries');
 renderSectorCards();
}

let directorySources=[];
const AFRICAN_MARKETS=new Set('Algeria|Angola|Benin|Botswana|Burkina Faso|Burundi|Cabo Verde|Cameroon|Central African Republic|Chad|Comoros|Congo|Côte d’Ivoire|Democratic Republic of the Congo|Djibouti|Egypt|Equatorial Guinea|Eritrea|Eswatini|Ethiopia|Gabon|Gambia|Ghana|Guinea|Guinea-Bissau|Kenya|Lesotho|Liberia|Libya|Madagascar|Malawi|Mali|Mauritania|Mauritius|Morocco|Mozambique|Namibia|Niger|Nigeria|Rwanda|Sao Tome and Principe|Senegal|Seychelles|Sierra Leone|Somalia|South Africa|South Sudan|Sudan|Tanzania|Togo|Tunisia|Uganda|Zambia|Zimbabwe'.split('|'));
function countryScopeMatches(scope,country){
 if(!country)return true;
 const normal=value=>String(value||'').toLocaleLowerCase().normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const wanted=normal(country);
 // Only an explicitly named country qualifies. Broad labels such as Global,
 // Africa and East Africa must not leak vacancies into a country-specific view.
 return String(scope||'').split(/[,;&|]+/).some(part=>normal(part)===wanted);
}
function vacancyIsOnline(job){
 return job.remote===true||/\\b(remote|work from anywhere|distributed)\\b/i.test(String(job.location||''));
}
function renderVacancies(){
 const q=$('#vacancyQuery').value.trim().toLowerCase(),employer=$('#vacancyEmployerFilter').value;
 const found=vacancyRecords.filter(j=>{
  const e=directory.employers.find(x=>x.name===j.employer);
  const sectorMatch=!selectedSector||(e&&e.sector===selectedSector);
  const countryMatch=!selectedMarket||vacancyIsOnline(j)||countryScopeMatches(j.location,selectedMarket)||countryScopeMatches(e?.scope,selectedMarket);
  return sectorMatch&&countryMatch&&(!employer||j.employer===employer)&&(!q||[j.title,j.employer,j.location,j.department,j.source].join(' ').toLowerCase().includes(q));
 });
 const size=12,pages=Math.max(1,Math.ceil(found.length/size));vacancyPage=Math.min(vacancyPage,pages);
 const visible=found.slice((vacancyPage-1)*size,vacancyPage*size);
 const cards=visible.map(job=>{const deadline=job.closingDate?t('closingLabel')+' '+new Date(job.closingDate).toLocaleDateString(document.documentElement.lang,{day:'numeric',month:'short',year:'numeric'}):t('noClosingDate');return h('article',{class:'nh-vacancy-card'},h('span',{class:'nh-employer-sector'},job.employer+' · '+job.location),h('h3',{},job.title),h('p',{},job.department||t('openPosition')),h('p',{class:'nh-vacancy-deadline'},deadline),h('p',{class:'nh-vacancy-source'},t('sourceLabel')+': '+job.source+' · '+t('checkedLabel')+' '+new Date(job.verifiedAt).toLocaleString(document.documentElement.lang)),...(job.snapshotRetained?[h('span',{class:'nh-status-badge limited'},t('previousListing'))]:[]),h('a',{class:'btn small',href:job.url,target:'_blank',rel:'noopener noreferrer'},t('viewVacancy')));});
 $('#employerVacancies').replaceChildren(...(cards.length?cards:[h('div',{class:'empty'},h('h3',{},t('employerNoVacancies')),h('p',{},t('tryAnother')),h('div',{class:'nh-empty-actions'},h('a',{class:'btn small',href:'/search.html'},t('browseJobs')),h('a',{class:'btn small ghost',href:'/global.html'},t('homeGlobalDirectory'))))]));
 const pager=$('#vacancyPager');pager.replaceChildren();if(pages>1)pager.append(h('button',{class:'btn small ghost',disabled:vacancyPage===1,onclick:()=>{vacancyPage--;renderVacancies()}},t('previous')),h('span',{class:'status'},t('page')+' '+vacancyPage+' '+t('of')+' '+pages),h('button',{class:'btn small ghost',disabled:vacancyPage===pages,onclick:()=>{vacancyPage++;renderVacancies()}},t('next')));
}
const scopeOrder=['Kenya','East Africa','Africa','Kenya & Africa','Africa & Global','Global','Global & Remote'];

async function loadEmployerVacancies(){
 const box=$('#employerVacancies'),status=$('#vacancyFeedStatus');
 feedStatusState='loading';renderFeedStatus();
 try{
  const data=await api('/api/employer-vacancies');
  const feeds=data.feeds||[],ok=feeds.filter(x=>x.ok).length,failed=feeds.length-ok;
  feedStatus={count:(data.jobs||[]).length,ok,total:feeds.length,failed,stale:!!data.stale};feedStatusState='ready';renderFeedStatus();
  vacancyRecords=data.jobs||[];vacancyPage=1;
  const employers=[...new Set(vacancyRecords.map(j=>j.employer).filter(Boolean))].sort();
  const employerSelect=$('#vacancyEmployerFilter');employerSelect.replaceChildren(h('option',{value:''},t('allEmployers')),...employers.map(name=>h('option',{value:name},name)));
  renderVacancies();
  $('#vacancyFeedNote').textContent=t('vacancyFeedNote');
 }catch(e){feedStatus=null;feedStatusState='error';renderFeedStatus();box.replaceChildren(h('div',{class:'empty'},h('p',{},t('liveFeedRetry'))));}
}

const employerPageSize=12;let employerPage=1;
function render(){
 const q=$('#employerQuery').value.trim().toLowerCase(),sector=$('#employerSector').value,industry=$('#employerIndustry').value,contactFilter=$('#employerContactFilter').value,scope=$('#employerScope').value;
 const market=selectedMarket.toLowerCase();
 const list=directory.employers.filter(e=>{
  const marketMatch=!selectedMarket||countryScopeMatches(e.scope,selectedMarket);
  const hasPublicContact=Boolean(e.publicEmail||e.publicPhone||e.applicationEmail||e.applicationPhone);return (!selectedSector||e.sector===selectedSector)&&(!sector||e.sector===sector)&&(!industry||e.industry===industry)&&(!contactFilter||(contactFilter==='published'?hasPublicContact:!hasPublicContact))&&(!scope||e.scope===scope)&&marketMatch&&(!q||[e.name,e.description,e.scope,e.sectorLabel,e.industry,e.county].join(' ').toLowerCase().includes(q));
 });
 $('#employerResultCount').textContent=list.length+' '+(list.length===1?t('employerOne'):t('employerCount'));
 const pages=Math.max(1,Math.ceil(list.length/employerPageSize));employerPage=Math.min(employerPage,pages);const visible=list.slice((employerPage-1)*employerPageSize,employerPage*employerPageSize);
 $('#employerResults').replaceChildren(...(visible.length?visible.map(e=>{
  const sectorName=sectorLabel(e.sector,directory.sectors.find(s=>s[0]===e.sector)?.[1]||'Other');
  const card=h('article',{class:'nh-employer-card'},h('div',{class:'nh-employer-card-top'},h('span',{class:'nh-employer-avatar'},e.name.split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase()),h('span',{class:'nh-employer-scope'},e.scope)),h('h3',{},e.name),h('span',{class:'nh-employer-sector'},sectorName),...(e.industry?[h('span',{class:'nh-employer-sector nh-employer-industry'},e.industry)]:[]),h('p',{},e.description),h('div',{class:'nh-employer-actions'},h('a',{class:'btn small',href:e.careerUrl,target:'_blank',rel:'noopener noreferrer'},(e.directoryLinkType==='member'?t('memberDirectory')+' ↗':e.directoryLinkType==='regulator'?t('regulatorRegister')+' ↗':e.directoryLinkType==='directory'?'Open employer / contact source ↗':t('officialCareerLink'))),...(e.applicationEmail?[h('a',{class:'btn small ghost',href:'mailto:'+e.applicationEmail+'?subject='+encodeURIComponent('Enquiry about career opportunities at '+e.name)+'&body='+encodeURIComponent('Dear Recruitment Team,\\n\\nI am interested in career opportunities at '+e.name+'. Please let me know whether you are accepting applications for current or upcoming vacancies and the correct application process.\\n\\nKind regards,\\n[Your full name]\\n[Your phone number]')},t('emailRecruitment')+' ↗')]:[]),...(e.applicationPhone?[h('a',{class:'btn small ghost',href:'tel:'+String(e.applicationPhone).split(/[;,]/)[0].replace(/[^+0-9]/g,'')},'Call '+e.applicationPhone)]:[]),...(e.publicEmail?[h('a',{class:'btn small ghost',href:'mailto:'+String(e.publicEmail).split(/[;,]/)[0].trim()+'?subject='+encodeURIComponent('Enquiry about work or attachment at '+e.name)},'Public email — ask HR ↗')]:[]),...(e.publicPhone?[h('a',{class:'btn small ghost',href:'tel:'+String(e.publicPhone).split(/[;,]/)[0].replace(/[^+0-9]/g,'')},'Public phone '+e.publicPhone)]:[]),h('a',{class:'btn small ghost',href:'/search.html?q='+encodeURIComponent(e.name)},t('findMatchingJobs')+' →')),...(e.applicationNote?[h('p',{class:'nh-employer-disclaimer'},e.applicationNote)]:[]),...(e.licenceNote?[h('p',{class:'nh-employer-disclaimer'},e.licenceNote)]:[]),...(e.licenceStatus?[h('p',{class:'nh-employer-disclaimer'},'WASREB register status: '+e.licenceStatus+'. Verify the current status before proceeding.')]:[]),...(e.contactNote?[h('p',{class:'nh-employer-disclaimer'},e.contactNote)]:[]),...(e.sourceUrl?[h('a',{class:'nh-employer-disclaimer',href:e.sourceUrl,target:'_blank',rel:'noopener noreferrer'},'Verify source: '+(e.source||'public register')+' ↗')]:[]));
  return card;
 }):[h('div',{class:'empty'},h('h3',{},t('employerNoMatch')),h('p',{},industry?'No individual employer record is listed for this specialisation yet. Use the official sector directories below to request company contacts.':t('tryEmployerFilters')))]));
 const selectedIndustry=$('#employerIndustry').value;const industrySector=selectedIndustry?(directory.industrySectorMap||{})[selectedIndustry]:'';const directorySector=selectedSector||$('#employerSector').value||industrySector;const sourceList=directorySources.filter(x=>(!directorySector||x.sector==='all'||x.sector===directorySector)&&(!selectedMarket||countryScopeMatches(x.country,selectedMarket)));
 $('#employerDirectoryLinks').replaceChildren(...sourceList.map(x=>h('article',{class:'nh-directory-link'},h('span',{class:'nh-employer-sector'},x.country+' · '+x.category),h('h3',{},x.name),h('p',{},x.description),h('small',{},x.authority+' · '+(x.count||'')),...(x.email?[h('a',{class:'nh-employer-disclaimer',href:'mailto:'+x.email},'Email: '+x.email)]:[]),...(x.phone?[h('a',{class:'nh-employer-disclaimer',href:'tel:'+String(x.phone).replace(/[^+0-9]/g,'')},'Phone: '+x.phone)]:[]),h('a',{class:'btn small ghost',href:x.url,target:'_blank',rel:'noopener noreferrer'},t('openDirectory')))));
 const pager=$('#employerPager');pager.replaceChildren();if(pages>1)pager.append(h('button',{class:'btn small ghost',disabled:employerPage===1,onclick:()=>{employerPage--;render()}},t('previous')),h('span',{class:'status'},t('page')+' '+employerPage+' '+t('of')+' '+pages),h('button',{class:'btn small ghost',disabled:employerPage===pages,onclick:()=>{employerPage++;render()}},t('next')));
}
function setSector(key){
 selectedSector=key;$('#employerIndustry').value='';const label=sectorLabel(key,directory.sectors.find(x=>x[0]===key)?.[1]||'All sectors');
 $('#chosenSectorTitle').textContent=label+' — '+t('whereWorkPrompt');
 $('#sectorStep').hidden=true;$('#marketStep').hidden=false;$('#careerResultsStep').hidden=true;
 $('#marketStep').scrollIntoView({behavior:'smooth',block:'start'});
}
function setMarket(country){
 selectedMarket=country||'';$('#marketStep').hidden=true;$('#careerResultsStep').hidden=false;
 $('#employerSector').value=selectedSector;$('#employerScope').value='';
 refreshMarketCopy();
 employerPage=1;vacancyPage=1;render();renderVacancies();
 if(!vacancyRecords.length)loadEmployerVacancies();
 $('#careerResultsStep').scrollIntoView({behavior:'smooth',block:'start'});
}
const COUNTRIES='Afghanistan|Albania|Algeria|Andorra|Angola|Antigua and Barbuda|Argentina|Armenia|Australia|Austria|Azerbaijan|Bahamas|Bahrain|Bangladesh|Barbados|Belarus|Belgium|Belize|Benin|Bhutan|Bolivia|Bosnia and Herzegovina|Botswana|Brazil|Brunei|Bulgaria|Burkina Faso|Burundi|Cabo Verde|Cambodia|Cameroon|Canada|Central African Republic|Chad|Chile|China|Colombia|Comoros|Congo|Costa Rica|Côte d’Ivoire|Croatia|Cuba|Cyprus|Czechia|Democratic Republic of the Congo|Denmark|Djibouti|Dominica|Dominican Republic|Ecuador|Egypt|El Salvador|Equatorial Guinea|Eritrea|Estonia|Eswatini|Ethiopia|Fiji|Finland|France|Gabon|Gambia|Georgia|Germany|Ghana|Greece|Grenada|Guatemala|Guinea|Guinea-Bissau|Guyana|Haiti|Honduras|Hungary|Iceland|India|Indonesia|Iran|Iraq|Ireland|Israel|Italy|Jamaica|Japan|Jordan|Kazakhstan|Kenya|Kiribati|Kuwait|Kyrgyzstan|Laos|Latvia|Lebanon|Lesotho|Liberia|Libya|Liechtenstein|Lithuania|Luxembourg|Madagascar|Malawi|Malaysia|Maldives|Mali|Malta|Marshall Islands|Mauritania|Mauritius|Mexico|Micronesia|Moldova|Monaco|Mongolia|Montenegro|Morocco|Mozambique|Myanmar|Namibia|Nauru|Nepal|Netherlands|New Zealand|Nicaragua|Niger|Nigeria|North Korea|North Macedonia|Norway|Oman|Pakistan|Palau|Palestine|Panama|Papua New Guinea|Paraguay|Peru|Philippines|Poland|Portugal|Qatar|Romania|Russia|Rwanda|Saint Kitts and Nevis|Saint Lucia|Saint Vincent and the Grenadines|Samoa|San Marino|Sao Tome and Principe|Saudi Arabia|Senegal|Serbia|Seychelles|Sierra Leone|Singapore|Slovakia|Slovenia|Solomon Islands|Somalia|South Africa|South Korea|South Sudan|Spain|Sri Lanka|Sudan|Suriname|Sweden|Switzerland|Syria|Taiwan|Tajikistan|Tanzania|Thailand|Timor-Leste|Togo|Tonga|Trinidad and Tobago|Tunisia|Türkiye|Turkmenistan|Tuvalu|Uganda|Ukraine|United Arab Emirates|United Kingdom|United States|Uruguay|Uzbekistan|Vanuatu|Vatican City|Venezuela|Vietnam|Yemen|Zambia|Zimbabwe';
(async()=>{
 try{
  const [res,sourceRes]=await Promise.all([fetch('/data/employers.json'),fetch('/data/employer-directories.json')]);
  if(!res.ok)throw Error('Could not load employer directory');directory=await res.json();
  if(sourceRes.ok){const sourceData=await sourceRes.json();directorySources=sourceData.directories||[];}
  $('#employerTotal').textContent=directory.employers.length;$('#sectorTotal').textContent=directory.sectors.length;$('#industryTotal').textContent=(directory.industryAreas||[]).length;$('#contactTotal').textContent=directory.employers.filter(e=>e.publicEmail||e.publicPhone||e.applicationEmail||e.applicationPhone).length;
  for(const [key,label] of directory.sectors){
   $('#employerSector').append(h('option',{value:key},sectorLabel(key,label)));
  }
  for(const name of (directory.industryAreas||[...new Set(directory.employers.map(e=>e.industry).filter(Boolean))]).sort((a,b)=>a.localeCompare(b))){const count=directory.employers.filter(e=>e.industry===name).length;$('#employerIndustry').append(h('option',{value:name},count?name+' ('+count+')':name+' — sector directory'));}
  renderSectorCards();
  for(const name of COUNTRIES.split('|'))$('#careerCountry').append(h('option',{value:name},name));
  $('#globalMarket').addEventListener('click',()=>setMarket(''));
  $('#countryMarket').addEventListener('click',()=>{const country=$('#careerCountry').value;if(!country){$('#careerCountry').focus();return;}setMarket(country);});
  $('#backToSectors').addEventListener('click',()=>{$('#marketStep').hidden=true;$('#sectorStep').hidden=false;});
  $('#changeMarket').addEventListener('click',()=>{$('#careerResultsStep').hidden=true;$('#marketStep').hidden=false;});
  $('#employerSector').value=selectedSector;
  const scopes=[...new Set(directory.employers.map(e=>e.scope))].sort((a,b)=>scopeOrder.indexOf(a)-scopeOrder.indexOf(b));
  for(const s of scopes)$('#employerScope').append(h('option',{value:s},s));
  directory.employers.forEach(e=>$('#watchEmployer').append(h('option',{value:e.id},e.name)));
  $('#sectorLinks').replaceChildren();
  $('#employerDisclaimer').textContent=directory.notice;
  render();
 }catch(e){$('#employerResultCount').textContent=t('platformDirectoryFailed');$('#employerResults').replaceChildren(h('div',{class:'empty'},h('p',{},t('platformDirectoryFailed'))));}
})();
['employerQuery','employerSector','employerIndustry','employerContactFilter','employerScope'].forEach(id=>$('#'+id).addEventListener(id==='employerQuery'?'input':'change',()=>{if(id==='employerSector')selectedSector=$('#employerSector').value;if(id==='employerIndustry'){selectedSector='';$('#employerSector').value='';}employerPage=1;render()}));
$('#vacancyQuery').addEventListener('input',()=>{vacancyPage=1;renderVacancies()});$('#vacancyEmployerFilter').addEventListener('change',()=>{vacancyPage=1;renderVacancies()});
const WATCH_KEY='nh-employer-watch';
function showWatch(){try{const w=JSON.parse(localStorage.getItem(WATCH_KEY)||'null');if(w){$('#watchEmployer').value=w.id;$('#watchStatus').textContent=t('watchActive').replace('{name}',w.name)+' '+t('watchKeepOpen');}else $('#watchStatus').textContent=t('browserPermissionRequired');}catch{$('#watchStatus').textContent=t('browserPermissionRequired');}}
async function checkWatch(initial=false){
 let watch;try{watch=JSON.parse(localStorage.getItem(WATCH_KEY)||'null')}catch{return}if(!watch||!('Notification'in window)||Notification.permission!=='granted')return;
 try{const p=new URLSearchParams({q:watch.name,pageSize:'20'}),data=await api('/api/search?'+p),jobs=data.jobs||[],ids=jobs.map(j=>j.id),known=new Set(watch.ids||[]);
 if(!initial)jobs.filter(j=>!known.has(j.id)).slice(0,3).forEach(j=>new Notification(t('newListing')+': '+watch.name,{body:j.title+' · '+(j.location||t('locationUnspecified')),tag:j.id}));
 watch.ids=ids;localStorage.setItem(WATCH_KEY,JSON.stringify(watch));
 }catch{}
}
$('#employerWatchForm').addEventListener('submit',async e=>{
 e.preventDefault();const id=$('#watchEmployer').value,employer=directory.employers.find(x=>x.id===id);if(!employer){$('#watchStatus').textContent=t('watchChooseEmployer');return;}
 if(!('Notification'in window)){$('#watchStatus').textContent=t('watchNoNotifications');return;}
 const permission=await Notification.requestPermission();if(permission!=='granted'){$('#watchStatus').textContent=t('watchAllowNotifications');return;}
 localStorage.setItem(WATCH_KEY,JSON.stringify({id,name:employer.name,ids:[]}));$('#watchStatus').textContent=t('watchActive').replace('{name}',employer.name)+' '+t('watchKeepOpen');checkWatch(true);
});
$('#clearWatch').addEventListener('click',()=>{localStorage.removeItem(WATCH_KEY);$('#watchEmployer').value='';$('#watchStatus').textContent=t('watchRemoved');});
showWatch();setInterval(()=>checkWatch(false),10*60*1000);

window.addEventListener('nh-language-change',()=>{render();renderVacancies();renderFeedStatus();$('#vacancyFeedNote').textContent=t('officialVacancyNote');showWatch();});
