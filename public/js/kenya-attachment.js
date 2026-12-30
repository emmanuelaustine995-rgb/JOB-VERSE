import { $, h, renderChrome } from './common.js';
renderChrome('employers');
const results=$('#attachmentResults'),query=$('#attachmentQuery'),county=$('#attachmentCounty'),type=$('#attachmentType'),sector=$('#attachmentSector');
let directory={places:[],officialRegisters:[],categories:[]};
const guidance=[
{name:'NITA — Industrial Attachment Programme',url:'https://nita.go.ke/our-services/industrial-attachment',desc:'NITA coordinates industrial attachment and links industry with universities and tertiary colleges.'},
{name:'TVETA — Industrial Attachment Standard TVETS 09:2023',url:'https://tveta.go.ke/storage/standards/nB95sD6PqOQ5pWMOvYA82pQhnIWycoBpQBwkIofI.pdf',desc:'The standard expects host organisations to appoint a supervisor/mentor, provide safe working conditions, meaningful learning, progress reports and relevant resources.'},
{name:'Kenya Labour Market Information System — Attachment guide',url:'https://www.labourmarket.go.ke/attachment/',desc:'Explains attachment as practical work experience and confirms placements may be offered by national/county government and private organisations.'},
{name:'TVET Ministry — verify a training institution',url:'https://tvet.go.ke/frequently-asked-questionsfaqs',desc:'Check TVETA registration, licensing status and approved courses before relying on a TVET institution listing.'}
];
function card(p){
 const actions=[h('a',{class:'btn small',href:p.url,target:'_blank',rel:'noopener noreferrer'},/industrialization\\.go\\.ke|kenyatradeportal\\.go\\.ke/.test(p.url)?'Source directory listing ↗':'Official website / information ↗')];
 if(p.portal&&p.portal!==p.url)actions.push(h('a',{class:'btn small ghost',href:p.portal,target:'_blank',rel:'noopener noreferrer'},'Attachment portal ↗'));
 if(p.email)actions.push(h('a',{class:'btn small ghost',href:'mailto:'+p.email+'?subject='+encodeURIComponent('Industrial attachment enquiry — '+p.name)},'Email '+p.email));
 if(p.phone)actions.push(h('a',{class:'btn small ghost',href:'tel:'+p.phone.replace(/[^+0-9]/g,'')},'Call '+p.phone));
 return h('article',{class:'nh-employer-card'},h('div',{class:'nh-employer-card-top'},h('span',{class:'nh-employer-sector'},p.county+' · '+p.type)),h('h3',{},p.name),h('p',{},p.field),p.location?h('p',{class:'nh-muted'},'Location: '+p.location):null,h('p',{class:'nh-employer-disclaimer'},p.contactNote),h('div',{class:'nh-employer-actions'},...actions),h('small',{class:'nh-muted'},'Source: '+p.source));
}
function render(){
 const q=query.value.trim().toLowerCase(),c=county.value,t=type.value;
 const list=directory.places.filter(p=>(!sector.value||(sector.value==='Other'?!((p.sectors||[]).length):(p.sectors||[]).includes(sector.value)))&&(!c||p.county.toLowerCase().includes(c.toLowerCase())||/nationwide|multiple|regional|campuses/i.test(p.county))&&(!t||p.type===t)&&(!q||[p.name,p.county,p.field,p.type,p.contactNote].join(' ').toLowerCase().includes(q)));
 $('#attachmentCount').textContent=list.length+' matching destinations · '+directory.places.length+' researched records · '+directory.places.filter(p=>(p.sectors||[]).includes('Agriculture & Agribusiness')).length+' agriculture-related · '+directory.places.filter(p=>(p.sectors||[]).includes('Business & Commerce')).length+' business-related';
 results.replaceChildren(...(list.length?list.map(card):[h('div',{class:'empty'},h('h3',{},'No exact match'),h('p',{},'Try a broader course, county or institution type. You can also open the national registers above.'))]));
}
(async()=>{
 try{
 const response=await fetch('/data/kenya-attachment-directory.json');if(!response.ok)throw Error('Directory unavailable');directory=await response.json();
 const counties=[...new Set(directory.places.map(p=>p.county).filter(x=>!x.includes('nationwide')&&!x.includes('multiple')&&!x.includes('regional')&&!x.includes('campuses')))].sort();
 counties.forEach(c=>county.append(h('option',{value:c},c)));
 [...new Set(directory.places.map(p=>p.type))].sort().forEach(t=>type.append(h('option',{value:t},t)));
 $('#attachmentRegisters').replaceChildren(...directory.officialRegisters.map(r=>h('article',{class:'nh-category c-mint'},h('span',{},r.count),h('h3',{},r.name),h('p',{},r.note),h('a',{href:r.url,target:'_blank',rel:'noopener noreferrer'},'Open official register ↗'))));
 $('#attachmentFields').replaceChildren(...directory.categories.map((f,i)=>h('article',{class:'nh-category '+['c-blue','c-mint','c-peach','c-lilac'][i%4]},h('h3',{},f),h('p',{},'Explore related employers and departments using the course and county search above.'))));
 $('#attachmentGuidance').replaceChildren(...guidance.map(g=>h('article',{class:'nh-category c-blue'},h('h3',{},g.name),h('p',{},g.desc),h('a',{href:g.url,target:'_blank',rel:'noopener noreferrer'},'Read official guidance ↗'))));
 $('#attachmentDisclaimer').textContent=directory.guidance+' Directory last researched: '+directory.updatedAt+'. Phone numbers and emails are displayed only where an official source publishes them; no guessed contacts are shown.';
 render();
 }catch(error){results.textContent='The attachment directory is temporarily unavailable. Please refresh.';console.error(error);}
})();
query.addEventListener('input',render);county.addEventListener('change',render);type.addEventListener('change',render);sector.addEventListener('change',render);document.querySelectorAll('[data-sector-filter]').forEach(link=>link.addEventListener('click',()=>{sector.value=link.dataset.sectorFilter||'';render();}));
