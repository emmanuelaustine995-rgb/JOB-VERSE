import { $, h, renderChrome } from './common.js';
const type = document.body.dataset.page === 'courses' ? 'course' : 'scholarship';
renderChrome(type === 'course' ? 'courses' : 'scholarships');
const records = await fetch('/api/opportunities?type='+type).then(r=>{if(!r.ok)throw new Error('Could not load directory');return r.json()}).then(x=>x.items).catch(()=>[]);
const grid=$('#opGrid'), query=$('#opQuery'), region=$('#opRegion');
function draw(){
 const q=query.value.trim().toLowerCase(), r=region.value.toLowerCase();
 const found=records.filter(x=>(!q||[x.title,x.provider,x.sector,x.description,x.level].join(' ').toLowerCase().includes(q))&&(!r||[x.region,x.sector].join(' ').toLowerCase().includes(r)));
 $('#opCount').textContent=found.length+' official '+(type==='course'?'learning providers':'funding opportunities');
 grid.replaceChildren(...found.map(x=>h('article',{class:'op-card'},
  h('div',{class:'op-card-top'},h('span',{class:'op-tag'},type==='course'?'LEARNING':'SCHOLARSHIP'),h('span',{class:'op-provider'},x.provider)),
  h('h2',{},x.title),h('p',{class:'op-desc'},x.description),
  h('div',{class:'op-facts'},h('span',{},x.sector),h('span',{},x.level),h('span',{},x.region),h('span',{class:'op-funding'},x.funding)),
  h('a',{class:'btn op-open',href:x.url,target:'_blank',rel:'noopener noreferrer'},'Open original course website ↗')
  )));
 if(!found.length)grid.replaceChildren(h('div',{class:'empty'},h('h3',{},'No matching results'),h('p',{},'Try a broader search or remove the filter.')));
}
query.addEventListener('input',draw);region.addEventListener('change',draw);draw();

