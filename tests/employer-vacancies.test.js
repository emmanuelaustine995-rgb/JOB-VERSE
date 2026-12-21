import test from 'node:test';
import assert from 'node:assert/strict';

test('public employer feeds normalize published jobs and isolate a failed board',async()=>{
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async input=>{
  const url=new URL(String(input));
  if(url.hostname==='boards-api.greenhouse.io'){
   const board=url.pathname.split('/')[3];
   if(board==='oafkenya')return new Response('temporarily unavailable',{status:503});
   return new Response(JSON.stringify({jobs:[{
    id:101,title:'Programme Associate',absolute_url:'https://boards.greenhouse.io/'+board+'/jobs/101',
    updated_at:'2026-12-20T10:00:00Z',location:{name:'Nairobi, Kenya'},
    departments:[{name:'Programmes'}],content:'Support the programme team.'
   }]}),{status:200,headers:{'content-type':'application/json'}});
  }
  if(url.hostname==='api.lever.co')return new Response(JSON.stringify([{
   id:'lever-1',text:'Data Analyst',hostedUrl:'https://jobs.lever.co/tala/lever-1',
   createdAt:1797760800000,categories:{location:'Remote',team:'Data',commitment:'Full-time'},
   descriptionPlain:'Analyse business data.',workplaceType:'remote'
  }]),{status:200,headers:{'content-type':'application/json'}});
  if(url.hostname==='api.ashbyhq.com')return new Response(JSON.stringify({jobs:[{
   id:'ashby-1',title:'Software Engineer',jobUrl:'https://jobs.ashbyhq.com/M-KOPA/ashby-1',
   publishedAt:'2026-12-20T10:00:00Z',location:'Nairobi, Kenya',department:'Engineering',
   descriptionPlain:'Build software.',workplaceType:'OnSite',isListed:true
  }]}),{status:200,headers:{'content-type':'application/json'}});
  throw new Error('Unexpected feed host: '+url.hostname);
 };
 try{
  const {listEmployerVacancies}=await import('../src/employer-vacancies.js?feed-test='+Date.now());
  const result=await listEmployerVacancies();
  assert.equal(result.feeds.length,30);
  assert.equal(result.feeds.filter(feed=>feed.ok).length,29);
  assert.equal(result.feeds.filter(feed=>!feed.ok).length,1);
  assert.equal(result.jobs.length,29);
  assert.ok(result.jobs.some(job=>job.employerId==='tala'&&job.remote));
  assert.ok(result.jobs.some(job=>job.employerId==='mkopa'&&job.title==='Software Engineer'));
  for(const id of ['human-rights-watch','americares','enveritas','proton','monzo','moniepoint','moneyhero','xapo-bank','piermont-bank','ifrs-foundation','wave','pawapay','binance','jumia','imagine-worldwide','solaris','surepay','scalapay','finom','modulr','tide']){
   assert.ok(result.jobs.some(job=>job.employerId===id), 'expected public-board listing for '+id);
  }
  assert.ok(result.jobs.every(job=>job.url.startsWith('https://')&&job.feedBoard));
 }finally{globalThis.fetch=originalFetch;}
});
