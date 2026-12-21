import { getJson } from './http.js';
import { snippet, stripHtml, toIso, makeId, safeUrl } from './normalize.js';
import { cached } from './cache.js';

// Only add boards after confirming the employer's official public Greenhouse page.
const BOARDS = [
  { employerId: 'one-acre', employer: 'One Acre Fund', board: 'oafkenya', scope: 'Kenya', careerUrl: 'https://job-boards.greenhouse.io/oafkenya' },
  { employerId: 'one-acre', employer: 'One Acre Fund', board: 'oneacrefundglobal', scope: 'Global', careerUrl: 'https://job-boards.greenhouse.io/oneacrefundglobal' },
];
function deadline(text='') {
  const clean=stripHtml(text);
  const m=clean.match(/(?:application deadline|apply by|closing date|deadline)\s*[:\-]?\s*((?:\d{1,2}\s+[A-Za-z]+\s+\d{4})|(?:[A-Za-z]+\s+\d{1,2},?\s+\d{4})|(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}))/i);
  if(!m)return null;
  const d=Date.parse(m[1]);return Number.isFinite(d)?new Date(d).toISOString():null;
}
async function fetchBoard(config) {
 const payload=await getJson(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(config.board)}/jobs?content=true`,{timeout:12000});
 return (payload.jobs||[]).filter(x=>x.title&&x.absolute_url).map(x=>{
  const description=stripHtml(x.content||'');
  return {id:makeId('employer-'+config.board,x.id),employerId:config.employerId,employer:config.employer,title:x.title,
   location:x.location?.name||config.scope,department:(x.departments||[]).map(d=>d.name).filter(Boolean).join(' / '),
   posted:toIso(x.updated_at),closingDate:deadline(description),summary:snippet(description,360),
   url:safeUrl(x.absolute_url),careerUrl:config.careerUrl,source:'Official Greenhouse job board',feedType:'greenhouse',verifiedAt:new Date().toISOString()};
 });
}
export async function listEmployerVacancies({employerId='',country=''}={}) {
 const boards=BOARDS.filter(b=>(!employerId||b.employerId===employerId)&&(!country||(country.toLowerCase()==='kenya'?b.scope==='Kenya':true)));
 const results=await Promise.all(boards.map(async b=>{try{return {board:b.board,jobs:await cached('employer-feed:'+b.board,10*60e3,()=>fetchBoard(b)),ok:true};}catch(e){return {board:b.board,jobs:[],ok:false,error:String(e.message||e).slice(0,100)};}}));
 const jobs=results.flatMap(x=>x.jobs).filter(j=>!j.closingDate||Date.parse(j.closingDate)>=Date.now());
 const unique=[...new Map(jobs.map(j=>[j.id,j])).values()].sort((a,b)=>(Date.parse(b.posted)||0)-(Date.parse(a.posted)||0));
 return {jobs:unique,feeds:results.map(({board,jobs,ok,error})=>({board,count:jobs.length,ok,...(error?{error}:{})})),updatedAt:new Date().toISOString(),notice:'Vacancies are fetched from the employer’s public Greenhouse job boards. Closing dates are shown only when stated in the employer’s published description; otherwise no deadline is provided.'};
}
