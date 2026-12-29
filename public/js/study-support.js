import { $, renderChrome } from './common.js';
renderChrome('study-support');
const cards=[...document.querySelectorAll('.study-card')],query=$('#studyQuery'),type=$('#studyType'),count=$('#studyCount');
function draw(){const q=query.value.trim().toLowerCase(),t=type.value;let n=0;for(const card of cards){const match=(!q||card.dataset.search.includes(q)||card.textContent.toLowerCase().includes(q))&&(!t||card.dataset.type.split(' ').includes(t));card.hidden=!match;if(match)n++;}count.textContent=n+' study support resources';}
query.addEventListener('input',draw);type.addEventListener('change',draw);draw();
