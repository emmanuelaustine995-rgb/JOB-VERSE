import { $, h, renderChrome } from './common.js';
renderChrome('courses');
document.title='Find employers by your course | NextHorizon';

const results=$('#courseResults');
let pathways=[],employers=[];
function card(path, employerMap){
 const matched=(path.employers||[]).map(id=>employerMap.get(id)).filter(Boolean);
 const cards=matched.map(e=>h('article',{class:'nh-category c-blue'},
   h('h3',{},e.name),
   h('p',{},e.description||'Employer career information and recruitment route.'),
   h('p',{class:'nh-muted'},'Relevant roles: '+(path.roles||[]).join(', ')),
   h('p',{},h('a',{href:e.careerUrl,target:'_blank',rel:'noopener noreferrer'},'Official careers / employer page ↗')),
   e.applicationEmail?h('p',{},'Published candidate email: ',h('a',{href:'mailto:'+e.applicationEmail},e.applicationEmail)):h('p',{class:'nh-muted'},'No candidate application email verified; use the official advert or portal.')
 ));
 return h('section',{class:'nh-section'},
  h('h2',{},path.name),
  h('p',{},path.guidance||'Check each employer’s current advert and requirements.'),
  h('p',{class:'nh-muted'},'Related roles: '+(path.roles||[]).join(' · ')),
  h('div',{class:'nh-employer-grid'},...cards));
}
function render(){
 const query=$('#courseQuery').value.trim().toLowerCase();
 const filtered=pathways.filter(p=>{
  const hay=[p.name,...(p.terms||[]),...(p.roles||[])].join(' ').toLowerCase();
  return !query||hay.includes(query)||query.split(/\\s+/).some(term=>term.length>2&&hay.includes(term));
 });
 const map=new Map(employers.map(e=>[e.id,e]));
 results.replaceChildren(...(filtered.length?filtered.map(p=>card(p,map)):[h('div',{class:'empty'},h('h3',{},'No exact course match yet'),h('p',{},'Try a broader course name or a related skill such as finance, ICT, agriculture, driving or customer service.'))]));
}
(async()=>{
 try{
  const [p,e]=await Promise.all([fetch('/data/course-pathways.json').then(r=>r.json()),fetch('/data/employers.json').then(r=>r.json())]);
  pathways=p.pathways||[];employers=(e.employers||[]).filter(x=>x.scope==='Kenya');
  render();
 }catch(error){console.error('Course pathways failed',error);results.textContent='Course pathways are temporarily unavailable. Please refresh and try again.';}
})();
$('#courseQuery').addEventListener('input',render);
