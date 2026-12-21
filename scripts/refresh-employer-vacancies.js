import { listEmployerVacancies } from '../src/employer-vacancies.js';

const base=(process.env.DIRECTORY_API_URL||'').replace(/\/$/,'');
const token=process.env.DIRECTORY_SERVICE_TOKEN||'';
if(!base||!token)throw new Error('DIRECTORY_API_URL and DIRECTORY_SERVICE_TOKEN are required for the scheduled vacancy refresh.');

async function request(path,options={}){
 const response=await fetch(base+path,{...options,headers:{authorization:'Bearer '+token,'content-type':'application/json',...(options.headers||{})},signal:AbortSignal.timeout(20000)});
 const body=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error('Directory API '+response.status+': '+(body.error||'request failed'));
 return body;
}

const [fresh,existingRows]=await Promise.all([
 listEmployerVacancies(),
 request('/v1/vacancies')
]);
if(!fresh.feeds.length)throw new Error('No employer feeds are configured.');
const failed=fresh.feeds.filter(feed=>!feed.ok);
const successful=fresh.feeds.filter(feed=>feed.ok);
if(!successful.length)throw new Error('Every employer feed failed; preserving the previous D1 snapshot.');
const previous=existingRows.find(row=>row.id==='latest')?.payload;
const jobs=[...fresh.jobs];
if(previous?.jobs?.length){
 for(const feed of failed){
  const retained=previous.jobs.filter(job=>job.feedBoard===feed.board&&job.feedType===feed.provider&&(!job.closingDate||Date.parse(job.closingDate)>=Date.now())&&Date.now()-Date.parse(job.verifiedAt||0)<=48*60*60*1000);
  for(const job of retained)jobs.push({...job,snapshotRetained:true});
 }
}
const unique=[...new Map(jobs.map(job=>[job.id,job])).values()].slice(0,1000);
const snapshot={
 id:'latest',
 updatedAt:new Date().toISOString(),
 jobs:unique,
 feeds:fresh.feeds.map(feed=>({...feed,retainedPrevious:!feed.ok})),
 notice:'Vacancies are refreshed on a schedule from employers’ public ATS feeds. Failed feeds retain their previous listings temporarily; check the employer career page before applying. Deadlines are shown only when explicitly stated by the employer.'
};
const saved=await request('/v1/vacancies/snapshot',{method:'POST',body:JSON.stringify(snapshot)});
console.log(JSON.stringify({ok:true,updatedAt:snapshot.updatedAt,jobs:snapshot.jobs.length,successfulFeeds:successful.length,failedFeeds:failed.length,retainedJobs:jobs.filter(job=>job.snapshotRetained).length,stored:saved}));
