import { $, renderChrome } from './common.js';
renderChrome('study-support');
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||JSON.stringify(fallback));}catch{return fallback;}};
const tracked=read('nexthorizon-scholarship-tracker-v1',[]);
const checklist=read('nexthorizon-study-checklist-v1',{});
const goalsKey='nexthorizon-learning-goals-v1';
let goals=read(goalsKey,[]);
if(!Array.isArray(goals))goals=[];
const done=Object.values(checklist).filter(Boolean).length;
const submitted=tracked.filter(x=>['Submitted','Interview'].includes(x.status)).length;
$('#studentSaved').textContent=tracked.length;
$('#studentSubmitted').textContent=submitted;
$('#studentChecklist').textContent=done+'/8';
$('#studentGoals').textContent=goals.length;
$('#studentProgressText').textContent=done+' of 8 complete';
$('#studentProgressBar').style.width=(done/8*100)+'%';
const appRoot=$('#studentApplications');
if(!tracked.length){const empty=document.createElement('p');empty.className='finder-placeholder';empty.textContent='No saved scholarships yet. Explore the directory and save opportunities to see them here.';appRoot.append(empty);}
else{
 const list=[...tracked].sort((a,b)=>(a.deadline||'9999').localeCompare(b.deadline||'9999')).slice(0,6);
 for(const item of list){
  const article=document.createElement('article');article.className='student-application';
  const details=document.createElement('div'),name=document.createElement('strong'),provider=document.createElement('small'),status=document.createElement('span'),deadline=document.createElement('small'),link=document.createElement('a');
  name.textContent=item.name;provider.textContent=item.provider||'Scholarship provider';status.className='student-status';status.textContent=item.status||'Researching';
  deadline.textContent=item.deadline?'Your deadline: '+new Date(item.deadline+'T12:00:00').toLocaleDateString():'No personal deadline set';
  link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Official page ↗';
  details.append(name,provider);article.append(details,status,deadline,link);appRoot.append(article);
 }
 const more=document.createElement('a');more.href='/study-support.html#trackerTitle';more.textContent='Manage all saved applications →';appRoot.append(more);
}
const goalList=$('#learningGoalList'),goalInput=$('#learningGoalInput');
function saveGoals(){try{localStorage.setItem(goalsKey,JSON.stringify(goals));}catch{goalList.textContent='Browser storage is unavailable or full.';}}
function drawGoals(){
 goalList.replaceChildren();
 if(!goals.length){const p=document.createElement('p');p.className='finder-placeholder';p.textContent='No learning goals yet. Add a course or skill above.';goalList.append(p);return;}
 goals.forEach(goal=>{
  const row=document.createElement('label');row.className='learning-goal-row';
  const check=document.createElement('input');check.type='checkbox';check.checked=!!goal.done;
  const name=document.createElement('span');name.textContent=goal.name;if(goal.done)name.className='goal-done';
  check.addEventListener('change',()=>{goal.done=check.checked;saveGoals();drawGoals();});
  const remove=document.createElement('button');remove.type='button';remove.className='study-reset';remove.textContent='Remove';remove.addEventListener('click',()=>{goals=goals.filter(x=>x.id!==goal.id);saveGoals();$('#studentGoals').textContent=goals.length;drawGoals();});
  row.append(check,name,remove);goalList.append(row);
 });
}
$('#learningGoalForm').addEventListener('submit',event=>{
 event.preventDefault();const name=goalInput.value.trim();if(!name)return;
 goals.push({id:String(Date.now()),name,done:false});saveGoals();$('#studentGoals').textContent=goals.length;goalInput.value='';drawGoals();
});
drawGoals();
