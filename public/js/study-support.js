import { $, renderChrome } from './common.js';
renderChrome('study-support');

const cards=[...document.querySelectorAll('.study-card')];
const query=$('#studyQuery'),type=$('#studyType'),count=$('#studyCount');
function drawDirectory(){
  const q=query.value.trim().toLowerCase(),t=type.value;let n=0;
  for(const card of cards){
    const match=(!q||card.dataset.search.toLowerCase().includes(q)||card.textContent.toLowerCase().includes(q))&&(!t||card.dataset.type.split(' ').includes(t));
    card.hidden=!match;if(match)n++;
  }
  count.textContent=n+' study support resources';
}
query.addEventListener('input',drawDirectory);type.addEventListener('change',drawDirectory);drawDirectory();

const programs=[
{name:'Higher Education Financing (HEF)',destination:'Kenya',levels:['undergraduate'],regions:['Kenya'],subjects:['any'],url:'https://www.hef.co.ke/',note:'Kenyan government scholarship and loan funding. Your household need assessment, institution and programme affect the award.'},
{name:'HELB student financing',destination:'Kenya',levels:['undergraduate','masters'],regions:['Kenya'],subjects:['any'],url:'https://www.helb.co.ke/',note:'Loans are repayable. Check current loan products, bursaries and repayment conditions.'},
{name:'Universities Fund',destination:'Kenya',levels:['undergraduate'],regions:['Kenya'],subjects:['any'],url:'https://www.universitiesfund.go.ke/',note:'Government scholarship information for eligible public-university students.'},
{name:'Erasmus Mundus Joint Masters',destination:'Europe',levels:['masters'],regions:['global'],subjects:['any'],url:'https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students/erasmus-mundus-joint-masters',note:'Joint master’s programmes. Each consortium publishes its own eligible-country rules and application dates.'},
{name:'Chevening Scholarships',destination:'United Kingdom',levels:['masters'],regions:['global'],subjects:['any'],url:'https://www.chevening.org/scholarships/',note:'Country-specific eligibility, leadership experience and work-experience rules apply.'},
{name:'Commonwealth Scholarships',destination:'United Kingdom',levels:['masters','doctoral'],regions:['commonwealth'],subjects:['development','education','health','agriculture','technology','business','arts'],url:'https://cscuk.fcdo.gov.uk/scholarships/',note:'For eligible Commonwealth citizens; award themes and nominating routes vary.'},
{name:'DAAD Scholarship Database',destination:'Germany',levels:['masters','doctoral','research','short'],regions:['global'],subjects:['any'],url:'https://www.daad.de/en/studying-in-germany/scholarships/',note:'Use DAAD’s filters for country of origin, study purpose and subject; each award has separate conditions.'},
{name:'Mastercard Foundation Scholars Program',destination:'Africa',levels:['undergraduate','masters'],regions:['africa'],subjects:['any'],url:'https://mastercardfdn.org/all/scholars/',note:'Only participating partner institutions and programmes; selection criteria differ by partner.'},
{name:'Fulbright Foreign Student Program',destination:'United States',levels:['masters','doctoral','research'],regions:['global'],subjects:['any'],url:'https://foreign.fulbrightonline.org/',note:'Country programmes determine eligible applicants, fields and award conditions.'},
{name:'Joint Japan / World Bank Graduate Scholarship',destination:'Global',levels:['masters'],regions:['developing'],subjects:['development','business','agriculture','health','education','technology'],url:'https://www.worldbank.org/en/programs/scholarships',note:'Eligible developing-country nationals admitted to participating development-related master’s programmes.'},
{name:'Australia Awards',destination:'Australia',levels:['masters'],regions:['partner'],subjects:['any'],url:'https://www.dfat.gov.au/people-to-people/australia-awards',note:'Only participating partner countries and priority fields. Check the country-specific intake.'},
{name:'Japanese Government (MEXT) Scholarships',destination:'Japan',levels:['undergraduate','masters','doctoral','research'],regions:['global'],subjects:['any'],url:'https://www.studyinjapan.go.jp/en/planning/scholarship/',note:'Embassy and university routes; country-specific embassy calls and age/academic rules apply.'},
{name:'Türkiye Scholarships',destination:'Türkiye',levels:['undergraduate','masters','doctoral'],regions:['global'],subjects:['any'],url:'https://www.turkiyeburslari.gov.tr/',note:'International applicant programme with study-level, age and academic criteria.'},
{name:'Global Korea Scholarship (GKS)',destination:'South Korea',levels:['undergraduate','masters','doctoral'],regions:['global'],subjects:['any'],url:'https://www.studyinkorea.go.kr/',note:'Annual country quotas, embassy/university tracks and degree-specific rules apply.'},
{name:'Swedish Institute Scholarships',destination:'Sweden',levels:['masters'],regions:['eligible'],subjects:['any'],url:'https://si.se/en/apply/scholarships/',note:'Only selected nationalities and eligible master’s programmes; professional experience may be required.'},
{name:'Campus France funding directory',destination:'France',levels:['undergraduate','masters','doctoral','research'],regions:['global'],subjects:['any'],url:'https://www.campusfrance.org/en/bursaries-foreign-students',note:'Funding is offered by different governments and institutions; check the individual award.'},
{name:'GREAT Scholarships',destination:'United Kingdom',levels:['masters'],regions:['Kenya','Ghana','Nigeria'],subjects:['any'],url:'https://study-uk.britishcouncil.org/scholarships-funding/great-scholarships',note:'Participating countries and universities change by academic year. Check the 2027–28 country list.'},
{name:'Oxford Clarendon Fund',destination:'United Kingdom',levels:['masters','doctoral'],regions:['global'],subjects:['any'],url:'https://www.ox.ac.uk/admissions/graduate/fees-and-funding/funding/clarendon',note:'Oxford states there are no nationality restrictions. Apply to an eligible graduate course by its relevant deadline.'},
{name:'NL Scholarship',destination:'Netherlands',levels:['undergraduate','masters'],regions:['global'],subjects:['any'],url:'https://www.studyinnl.org/finances/nl-scholarship',note:'For non-EEA applicants to participating Dutch institutions. The €5,000 first-year award is not full tuition funding.'},
{name:'Pan African University',destination:'Africa',levels:['masters','doctoral'],regions:['africa'],subjects:['any'],url:'https://www.au.int/',note:'Check the African Union and Pan African University announcements for the current intake and participating institutes.'},
{name:'Erasmus+ student exchange',destination:'Europe',levels:['short'],regions:['global'],subjects:['any'],url:'https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students',note:'Usually arranged through a participating home institution; ask its international office about selection and grant size.'}
];
const african=['Kenya','Ghana','Nigeria','Uganda','Rwanda','Tanzania','Zambia','South Africa','Ethiopia','Other African country'];
const commonwealth=['Kenya','Ghana','Nigeria','Uganda','Rwanda','Tanzania','Zambia','South Africa'];
const developing=['Kenya','Ghana','Nigeria','Uganda','Rwanda','Tanzania','Zambia','South Africa','Ethiopia','Other African country'];
function regionMatch(program,country){
  if(program.regions.includes('global'))return true;
  if(program.regions.includes('Kenya'))return country==='Kenya';
  if(program.regions.includes('africa'))return african.includes(country);
  if(program.regions.includes('commonwealth'))return commonwealth.includes(country);
  if(program.regions.includes('developing'))return developing.includes(country);
  if(program.regions.includes('partner'))return ['Kenya','Ghana','Nigeria','Uganda','Rwanda','Tanzania','Zambia','South Africa'].includes(country);
  if(program.regions.includes('eligible'))return true;
  return program.regions.includes(country);
}
const form=$('#scholarshipFinder'),results=$('#finderResults');
function renderMatches(e){
  e?.preventDefault();
  const country=$('#finderCountry').value,level=$('#finderLevel').value,dest=$('#finderDestination').value,subject=$('#finderSubject').value;
  if(!country||!level){results.innerHTML='<p class="finder-placeholder">Choose your citizenship and study level to see potential matches.</p>';return;}
  const matches=programs.filter(p=>p.levels.includes(level)&&regionMatch(p,country)&&(dest==='any'||p.destination===dest||p.destination==='Global')&&(subject==='any'||p.subjects.includes('any')||p.subjects.includes(subject)));
  results.replaceChildren();
  const heading=document.createElement('h3');heading.textContent=matches.length+' potential funding routes';results.append(heading);
  if(!matches.length){const p=document.createElement('p');p.className='finder-placeholder';p.textContent='No listed route matches every selection. Try “Any destination” or “Any subject”, and check university-specific awards too.';results.append(p);return;}
  for(const item of matches){
    const article=document.createElement('article');article.className='finder-result';
    const title=document.createElement('h4');title.textContent=item.name;
    const meta=document.createElement('span');meta.className='study-label';meta.textContent=item.destination+' · '+level.replace('masters',"Master’s").replace('undergraduate',"Bachelor’s").replace('doctoral','Doctoral').replace('research','Research').replace('short','Exchange / short course');
    const note=document.createElement('p');note.textContent=item.note;
    const status=document.createElement('small');status.textContent='Potential match — verify citizenship and current intake';
    const link=document.createElement('a');link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Check official requirements ↗';
    article.append(meta,title,note,status,link);results.append(article);
  }
}
form.addEventListener('submit',renderMatches);
form.addEventListener('reset',()=>{results.innerHTML='<p class="finder-placeholder">Your potential matches will appear here after you complete the finder.</p>';});

const planner=$('#plannerList'),progressText=$('#plannerProgressText'),progressBar=$('#plannerProgressBar'),resetPlanner=$('#plannerReset');
if(planner){
  const boxes=[...planner.querySelectorAll('input[type="checkbox"]')],storageKey='nexthorizon-study-checklist-v1';
  try{const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');boxes.forEach(box=>{box.checked=saved[box.dataset.step]===true;});}catch{}
  function updatePlanner(){
    const done=boxes.filter(box=>box.checked).length;
    progressText.textContent=done+' of '+boxes.length+' steps complete';
    progressBar.style.width=(done/boxes.length*100)+'%';
    try{const state={};boxes.forEach(box=>state[box.dataset.step]=box.checked);localStorage.setItem(storageKey,JSON.stringify(state));}catch{}
  }
  boxes.forEach(box=>box.addEventListener('change',updatePlanner));
  resetPlanner.addEventListener('click',()=>{boxes.forEach(box=>box.checked=false);updatePlanner();});
  updatePlanner();
}
