import { $, h, renderChrome } from './common.js';
renderChrome('global');
const REGIONS=[
{name:'Africa',emoji:'🌍',tone:'c-mint',summary:'National public service commissions, regional development banks and local recruitment.',links:[['African Development Bank Careers','https://www.afdb.org/en/about-us/careers'],['African Union Careers','https://careers.au.int/'],['UN Careers','https://careers.un.org/'],['BrighterMonday Africa','https://www.brightermonday.com/'],['MyJobMag Africa','https://www.myjobmag.com/']]},
{name:'Asia',emoji:'🌏',tone:'c-blue',summary:'Government recruitment, large national job markets and regional employment networks.',links:[['Asian Development Bank Careers','https://www.adb.org/work-with-us/careers'],['UN Jobs','https://careers.un.org/'],['JobsDB','https://www.jobsdb.com/'],['Naukri India','https://www.naukri.com/'],['Bayt Middle East','https://www.bayt.com/']]},
{name:'Europe',emoji:'🏰',tone:'c-lilac',summary:'Public employment services, cross-border mobility and international institutions.',links:[['EURES — European Employment Services','https://eures.europa.eu/'],['EU Careers','https://eu-careers.europa.eu/'],['EPSO','https://eu-careers.europa.eu/en'],['EuroBrussels','https://www.eurobrussels.com/'],['UN Careers','https://careers.un.org/']]},
{name:'North America',emoji:'🗽',tone:'c-peach',summary:'Federal and provincial public service, private-sector and seasonal recruitment.',links:[['USAJOBS — US Federal Government','https://www.usajobs.gov/'],['Canada Job Bank','https://www.jobbank.gc.ca/'],['Government of Canada Jobs','https://www.canada.ca/en/services/jobs/opportunities/government.html'],['US Government Careers','https://www.usajobs.gov/'],['UN Careers','https://careers.un.org/']]},
{name:'South America',emoji:'🌎',tone:'c-yellow',summary:'Country-specific public hiring, regional job boards and development organisations.',links:[['IDB Careers','https://www.iadb.org/en/careers'],['UN Careers','https://careers.un.org/'],['Computrabajo','https://www.computrabajo.com/'],['Bumeran','https://www.bumeran.com/'],['World Bank Careers','https://www.worldbank.org/en/about/careers']]},
{name:'Oceania',emoji:'🏝️',tone:'c-rose',summary:'Government career services, skilled migration information and seasonal work.',links:[['Australian Public Service Jobs','https://www.apsjobs.gov.au/'],['Workforce Australia','https://www.workforceaustralia.gov.au/'],['New Zealand Public Service Commission','https://www.publicservice.govt.nz/'],['SEEK Australia','https://www.seek.com.au/'],['SEEK New Zealand','https://www.seek.co.nz/'],['Workforce Australia','https://www.workforceaustralia.gov.au/']]}
];
const COUNTRIES='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
const names=new Intl.DisplayNames(['en'],{type:'region'});
const select=$('#countrySelect');
COUNTRIES.forEach(code=>{if(code==='AQ')return;select.append(h('option',{value:code},names.of(code)||code))});
function linkCard([label,url],description='Official or established opportunity destination'){return h('a',{class:'nh-link-card',href:url,target:'_blank',rel:'noopener noreferrer'},h('span',{},label),h('small',{},description+' ↗'))}
$('#regionGrid').replaceChildren(...REGIONS.map(r=>h('article',{class:'nh-region '+r.tone},h('div',{class:'nh-region-title'},h('span',{},r.emoji),h('h3',{},r.name)),h('p',{},r.summary),h('div',{class:'nh-region-links'},r.links.slice(0,3).map(x=>h('a',{href:x[1],target:'_blank',rel:'noopener'},x[0]+' ↗'))),h('button',{class:'nh-text-button',onclick:()=>{select.value='';$('#globalQuery').value=r.name;showRegion(r)}},'Explore region →'))));
function google(q){return 'https://www.google.com/search?q='+encodeURIComponent(q)}
function yt(q){return 'https://www.youtube.com/results?search_query='+encodeURIComponent(q)}
function showRegion(r){$('#countryTitle').textContent=r.name+' opportunity gateways';$('#countryLinks').replaceChildren(...r.links.map(x=>linkCard(x,'Regional or international source')))}
const abroad=[['EURES — work and mobility in Europe','https://eures.europa.eu/jobseekers_en'],['International Organization for Migration (IOM) — safe migration','https://www.iom.int/'],['ILO — decent work and employment services','https://www.ilo.org/topics-and-sectors/employment-services'],['UN Careers — global vacancies','https://careers.un.org/'],['WHO Careers — international health roles','https://www.who.int/careers'],['World Bank Group Careers','https://www.worldbank.org/en/about/careers']];
$('#abroadGrid').replaceChildren(...abroad.map(x=>linkCard(x,'International employment and mobility information')));
const vids=[['Government job application guides','government jobs application process latest recruitment'],['Casual and seasonal jobs','seasonal farm jobs hospitality warehouse recruitment'],['Jobs abroad and work permits','legitimate overseas jobs work visa application process'],['Scholarships and study abroad','fully funded scholarships application guide'],['Free courses and certificates','free online courses certificates skills training']];
$('#videoGrid').replaceChildren(...vids.map(([t,q])=>h('a',{class:'nh-video-card',href:yt(q),target:'_blank',rel:'noopener'},h('span',{},'▶'),h('b',{},t),h('small',{},'Search YouTube ↗'))));
function showCountry(code){if(!code){$('#countryTitle').textContent='Choose a country to begin';$('#countryLinks').replaceChildren(h('div',{class:'nh-info-card'},'Select a country above to see targeted public-sector, private-sector, casual-work and YouTube discovery searches.'));return}
const country=names.of(code), q=$('#globalQuery').value.trim();
$('#countryTitle').textContent=country+' — opportunity search links';
const links=[
['Government & public service jobs',google('official government jobs careers recruitment '+country)],
['Private-sector & general jobs',google('jobs vacancies '+country)],
['Casual, daily & seasonal labour',google('casual daily wage seasonal farm hospitality labour jobs '+country)],
['Overseas recruitment agencies — verify carefully',google('licensed overseas recruitment agencies '+country)],
['Scholarships and study funding',google('official scholarships grants universities '+country)],
['Free courses and skills training',google('free online courses skills training '+country)],
['YouTube: current job opportunities',yt((q?q+' ':'')+'jobs vacancies recruitment '+country)],
['YouTube: scholarships and study',yt('scholarships study abroad '+country)]
];
$('#countryLinks').replaceChildren(...links.map(x=>linkCard(x,'Search the country’s current public information and listings')));
}
select.addEventListener('change',()=>showCountry(select.value));
$('#globalQuery').addEventListener('input',()=>{if(select.value)showCountry(select.value);else{const match=REGIONS.find(r=>r.name.toLowerCase().includes($('#globalQuery').value.toLowerCase()));if(match)showRegion(match)}});
