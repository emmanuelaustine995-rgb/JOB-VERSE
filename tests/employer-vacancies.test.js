import test from 'node:test';
import assert from 'node:assert/strict';

test('public employer feeds normalize published jobs and isolate a failed board',async()=>{
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async input=>{
  const url=new URL(String(input));
  if(url.hostname.endsWith('.jobs.personio.de')||url.hostname.endsWith('.jobs.personio.com')){
   const tenant=url.hostname.split('.')[0];
   return new Response('<workzag-jobs><position><id>'+tenant+'-1</id><name>Operations Associate</name><office>Berlin</office><department>Operations</department><employmentType>permanent</employmentType><createdAt>2026-12-20T10:00:00Z</createdAt><jobDescriptions><jobDescription><name>Role</name><value><![CDATA[Support business operations.]]></value></jobDescription></jobDescriptions></position></workzag-jobs>',{status:200,headers:{'content-type':'application/xml'}});
  }
  if(url.hostname==='turaco.breezy.hr'){
   return new Response(JSON.stringify([{id:'breezy-1',name:'Insurance Partnerships Manager',url:'https://turaco.breezy.hr/p/breezy-1-insurance-partnerships-manager',published_date:'2026-12-20T10:00:00Z',department:'Partnerships',type:{name:'Full-time'},location:{city:'Nairobi',country:{name:'Kenya'},is_remote:false}}]),{status:200,headers:{'content-type':'application/json'}});
  }
  if(url.hostname.endsWith('.oraclecloud.com')){
   assert.equal(new Headers(globalThis.__lastRequestHeaders||{}).get('authorization'),'Bearer test-token');
   return new Response(JSON.stringify({items:[{RequisitionId:42,Title:'Oracle Cloud HCM Engineer',PrimaryWorkLocationName:'Johannesburg',JobFunction:'Technology',PublishedJobLastUpdateDate:'2026-12-20T10:00:00Z',ExternalPublishedJobStatus:'ORA_ACTIVE'}],hasMore:false,count:1}),{status:200,headers:{'content-type':'application/json'}});
  }
  if(url.hostname==='www.workable.com'){
   return new Response(JSON.stringify({jobs:[{id:'workable-1',title:'Trade Finance Analyst',url:'https://apply.workable.com/afreximbank/j/abc/',created_at:'2026-12-20T10:00:00Z',department:'Finance',state:'published',location:{location_str:'Cairo, Egypt',country:'Egypt'}}]}),{status:200,headers:{'content-type':'application/json'}});
  }
  if(url.hostname==='career.teamtailor.com'){
   return new Response('<?xml version="1.0"?><rss><channel><item><title><![CDATA[Platform Engineer]]></title><link>https://career.teamtailor.com/jobs/123</link><guid>tt-123</guid><pubDate>Sun, 20 Dec 2026 10:00:00 GMT</pubDate><description><![CDATA[Build our hiring platform.]]></description><category>Stockholm</category></item></channel></rss>',{status:200,headers:{'content-type':'application/rss+xml'}});
  }
  if(url.hostname==='api.smartrecruiters.com'){
   const company=url.pathname.split('/')[3];
   const rows=[{id:'sr-1',name:'Finance Analyst',jobAdUrl:'https://careers.smartrecruiters.com/'+company+'/sr-1',releasedDate:'2026-12-20T10:00:00Z',location:{city:'Nairobi',country:'Kenya'},department:{label:'Finance'},jobAd:{jobDescription:'Support finance operations.'},typeOfEmployment:{label:'Full-time'}}];
   return new Response(JSON.stringify({content:rows,totalFound:rows.length}),{status:200,headers:{'content-type':'application/json'}});
  }
  if(url.hostname.endsWith('.recruitee.com')){
   return new Response(JSON.stringify({offers:[{id:'rec-1',title:'People Operations Specialist',careers_url:'https://'+url.hostname+'/o/rec-1',created_at:'2026-12-20T10:00:00Z',city:'Amsterdam',country:'Netherlands',department:'People',description:'Support our team.'}]}),{status:200,headers:{'content-type':'application/json'}});
  }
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
  const originalFetchWithHeaders=globalThis.fetch;
  globalThis.fetch=async (input,options={})=>{globalThis.__lastRequestHeaders=options.headers||{};return originalFetchWithHeaders(input,options);};
  const {listEmployerVacancies,fetchRecruiteeBoard}=await import('../src/employer-vacancies.js?feed-test='+Date.now());
  const result=await listEmployerVacancies();
  assert.equal(result.feeds.length,55);
  assert.equal(result.feeds.filter(feed=>feed.ok).length,54);
  assert.equal(result.feeds.filter(feed=>!feed.ok).length,1);
  console.log('TURACO FEED DEBUG',JSON.stringify(result.feeds.find(feed=>feed.employer==='Turaco')),JSON.stringify(result.jobs.filter(job=>job.employerId==='turaco')));
  assert.equal(result.jobs.length,54);
  assert.ok(result.jobs.some(job=>job.employerId==='tala'&&job.remote));
  assert.ok(result.jobs.some(job=>job.employerId==='turaco'&&job.feedType==='breezy'&&job.title==='Insurance Partnerships Manager'));
  assert.ok(result.jobs.some(job=>job.employerId==='mkopa'&&job.title==='Software Engineer'));
  for(const id of ['human-rights-watch','americares','enveritas','proton','monzo','moniepoint','moneyhero','xapo-bank','piermont-bank','ifrs-foundation','wave','pawapay','binance','jumia','imagine-worldwide','solaris','surepay','scalapay','finom','modulr','tide','standard-bank','crown-agents-bank','ukaea','international-sos','visa','informa','hitachi-solutions','sand-technologies','scangroup','takealot','entersekt','african-leadership-university','sporty-group','burn-manufacturing','vivo-energy','fairmoney','gotyme','parallel-wireless','deloitte-east-africa','rewardsco','turaco']){
   assert.ok(result.jobs.some(job=>job.employerId===id), 'expected public-board listing for '+id);
  }
  assert.ok(result.jobs.every(job=>job.url.startsWith('https://')&&job.feedBoard));
  assert.ok(result.jobs.some(job=>job.feedType==='smartrecruiters'&&job.title==='Finance Analyst'));
  assert.ok(result.jobs.some(job=>job.employerId==='afreximbank'&&job.feedType==='workable'&&job.title==='Trade Finance Analyst'));
  for(const id of ['personio','ottonova','1komma5grad'])assert.ok(result.jobs.some(job=>job.employerId===id&&job.feedType==='personio'));
  assert.ok(result.jobs.some(job=>job.employerId==='teamtailor'&&job.feedType==='teamtailor'&&job.title==='Platform Engineer'));
  const {fetchOracleHcmBoard}=await import('../src/employer-providers/oracle-hcm.js');
  const oracleRows=await fetchOracleHcmBoard({baseUrl:'https://test.fa.em2.oraclecloud.com',careerUrl:'https://example.oraclecloud.com/jobs'},{token:'test-token'});
  assert.equal(oracleRows.length,1);
  assert.equal(oracleRows[0].title,'Oracle Cloud HCM Engineer');
  await assert.rejects(()=>fetchOracleHcmBoard({baseUrl:'https://test.fa.em2.oraclecloud.com'}),/approved Marketplace partner/);
  const {parsePersonio}=await import('../src/employer-vacancies.js?personio-test='+Date.now());
  const personio=parsePersonio('<workzag-jobs><position><id>p-1</id><name><![CDATA[HR Specialist]]></name><office>Berlin</office><department>People</department><jobDescriptions><jobDescription><name>Role</name><value><![CDATA[Support our team.]]></value></jobDescription></jobDescriptions></position></workzag-jobs>');
  assert.equal(personio.length,1);
  assert.equal(personio[0].title,'HR Specialist');
  assert.equal(personio[0].location,'Berlin');
  const recruiteeJobs=await fetchRecruiteeBoard({provider:'recruitee',board:'exampleco',employerId:'exampleco',employer:'Example Co',scope:'Netherlands',careerUrl:'https://exampleco.recruitee.com/o'});
  assert.equal(recruiteeJobs.length,1);
  assert.equal(recruiteeJobs[0].title,'People Operations Specialist');
  assert.equal(recruiteeJobs[0].feedType,'recruitee');
 }finally{globalThis.fetch=originalFetch;}
});
