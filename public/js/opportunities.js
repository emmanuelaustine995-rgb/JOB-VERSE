import { $, h, renderChrome, t } from './common.js';
const type = document.body.dataset.page === 'courses' ? 'course' : 'scholarship';
renderChrome(type === 'course' ? 'courses' : 'scholarships');
const records = await fetch('/api/opportunities?type='+type).then(r=>{if(!r.ok)throw new Error('Could not load directory');return r.json()}).then(x=>x.items).catch(()=>[]);
const grid=$('#opGrid'), query=$('#opQuery'), region=$('#opRegion');
let page=1;const pageSize=12;
function draw(){
 const q=query.value.trim().toLowerCase(), r=region.value.toLowerCase();
 const found=records.filter(x=>(!q||[x.title,x.provider,x.sector,x.description,x.level].join(' ').toLowerCase().includes(q))&&(!r||[x.region,x.sector].join(' ').toLowerCase().includes(r)));
 $('#opCount').textContent=found.length+' '+(type==='course'?t('officialLearning'):t('fundingOpps'));
 const pages=Math.max(1,Math.ceil(found.length/pageSize));page=Math.min(page,pages);const shown=found.slice((page-1)*pageSize,page*pageSize);
 grid.replaceChildren(...shown.map(x=>h('article',{class:'op-card'},
  h('div',{class:'op-card-top'},h('span',{class:'op-tag'},type==='course'?t('learningTag'):t('scholarshipTag')),h('span',{class:'op-provider'},x.provider)),
  h('h2',{},x.title),h('p',{class:'op-desc'},x.description),
  h('div',{class:'op-facts'},h('span',{},x.sector),h('span',{},x.level),h('span',{},x.region),h('span',{class:'op-funding'},x.funding)),
  h('a',{class:'btn op-open',href:x.url,target:'_blank',rel:'noopener noreferrer'},type==='course'?t('openCourse'):t('openScholarship'))
  )));
 if(!found.length)grid.replaceChildren(h('div',{class:'empty'},h('h3',{},t('noResults')),h('p',{},t('broaderSearch')),h('a',{class:'btn small',href:'/global.html'},t('homeGlobalDirectory'))));
 const pager=document.getElementById('opPager');pager.replaceChildren();if(pages>1)pager.append(h('button',{class:'btn small ghost',disabled:page===1,onclick:()=>{page--;draw()}},t('previous')),h('span',{class:'status'},t('page')+' '+page+' '+t('of')+' '+pages),h('button',{class:'btn small ghost',disabled:page===pages,onclick:()=>{page++;draw()}},t('next')));
}
query.addEventListener('input',()=>{page=1;draw()});region.addEventListener('change',()=>{page=1;draw()});
window.addEventListener('nh-language-change',draw);draw();
