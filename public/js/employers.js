import { $, h, api, renderChrome } from './common.js';
renderChrome('employers');
let directory={employers:[],sectors:[]};
const scopeOrder=['Kenya','East Africa','Africa','Kenya & Africa','Africa & Global','Global','Global & Remote'];
function render(){
 const q=$('#employerQuery').value.trim().toLowerCase(),sector=$('#employerSector').value,scope=$('#employerScope').value;
 const list=directory.employers.filter(e=>(!sector||e.sector===sector)&&(!scope||e.scope===scope)&&(!q||[e.name,e.description,e.scope,e.sectorLabel].join(' ').toLowerCase().includes(q)));
 $('#employerResultCount').textContent=list.length+' '+(list.length===1?'employer':'employers');
 $('#employerResults').replaceChildren(...(list.length?list.map(e=>{
  const sectorName=directory.sectors.find(s=>s[0]===e.sector)?.[1]||'Other';
  const card=h('article',{class:'nh-employer-card'},h('div',{class:'nh-employer-card-top'},h('span',{class:'nh-employer-avatar'},e.name.split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase()),h('span',{class:'nh-employer-scope'},e.scope)),h('h3',{},e.name),h('span',{class:'nh-employer-sector'},sectorName),h('p',{},e.description),h('div',{class:'nh-employer-actions'},h('a',{class:'btn small',href:e.careerUrl,target:'_blank',rel:'noopener noreferrer'},'Official careers ↗'),h('a',{class:'btn small ghost',href:'/search.html?q='+encodeURIComponent(e.name)},'Find matching jobs →')));
  return card;
 }):[h('div',{class:'empty'},h('h3',{},'No employers match those filters'),h('p',{},'Try another industry, region or search term.'))]));
}
function setSector(key){$('#employerSector').value=key;render();document.querySelector('.nh-employer-results').scrollIntoView({behavior:'smooth',block:'start'});}
(async()=>{
 try{
  const res=await fetch('/data/employers.json');if(!res.ok)throw Error('Could not load employer directory');directory=await res.json();
  $('#employerTotal').textContent=directory.employers.length;
  for(const [key,label] of directory.sectors)$('#employerSector').append(h('option',{value:key},label));
  const scopes=[...new Set(directory.employers.map(e=>e.scope))].sort((a,b)=>scopeOrder.indexOf(a)-scopeOrder.indexOf(b));
  for(const s of scopes)$('#employerScope').append(h('option',{value:s},s));
  directory.employers.forEach(e=>$('#watchEmployer').append(h('option',{value:e.id},e.name)));
  $('#sectorLinks').replaceChildren(h('button',{type:'button',onclick:()=>setSector('')},'All industries'),...directory.sectors.map(([key,label])=>h('button',{type:'button',onclick:()=>setSector(key)},label)));
  $('#employerDisclaimer').textContent=directory.notice;
  render();
 }catch(e){$('#employerResultCount').textContent='Directory unavailable';$('#employerResults').replaceChildren(h('div',{class:'empty'},h('p',{},e.message)));}
})();
['employerQuery','employerSector','employerScope'].forEach(id=>$('#'+id).addEventListener(id==='employerQuery'?'input':'change',render));
const WATCH_KEY='nh-employer-watch';
function showWatch(){try{const w=JSON.parse(localStorage.getItem(WATCH_KEY)||'null');if(w){$('#watchEmployer').value=w.id;$('#watchStatus').textContent='Watching '+w.name+' on this device. Keep this page open for periodic checks.';}}catch{}}
async function checkWatch(initial=false){
 let watch;try{watch=JSON.parse(localStorage.getItem(WATCH_KEY)||'null')}catch{return}if(!watch||!('Notification'in window)||Notification.permission!=='granted')return;
 try{const p=new URLSearchParams({q:watch.name,pageSize:'20'}),data=await api('/api/search?'+p),jobs=data.jobs||[],ids=jobs.map(j=>j.id),known=new Set(watch.ids||[]);
 if(!initial)jobs.filter(j=>!known.has(j.id)).slice(0,3).forEach(j=>new Notification('New listing: '+watch.name,{body:j.title+' · '+(j.location||'Location not specified'),tag:j.id}));
 watch.ids=ids;localStorage.setItem(WATCH_KEY,JSON.stringify(watch));
 }catch{}
}
$('#employerWatchForm').addEventListener('submit',async e=>{
 e.preventDefault();const id=$('#watchEmployer').value,employer=directory.employers.find(x=>x.id===id);if(!employer){$('#watchStatus').textContent='Choose an employer first.';return;}
 if(!('Notification'in window)){$('#watchStatus').textContent='This browser does not support notifications.';return;}
 const permission=await Notification.requestPermission();if(permission!=='granted'){$('#watchStatus').textContent='Allow notifications in your browser settings to enable this alert.';return;}
 localStorage.setItem(WATCH_KEY,JSON.stringify({id,name:employer.name,ids:[]}));$('#watchStatus').textContent='Watching '+employer.name+'. Keep this page open for periodic checks.';checkWatch(true);
});
$('#clearWatch').addEventListener('click',()=>{localStorage.removeItem(WATCH_KEY);$('#watchEmployer').value='';$('#watchStatus').textContent='Employer watchlist removed from this device.';});
showWatch();setInterval(()=>checkWatch(false),10*60*1000);
