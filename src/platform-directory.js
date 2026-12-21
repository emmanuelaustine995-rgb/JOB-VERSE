import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const DATA_DIR=path.resolve(process.env.DATA_DIR||'./data');
const QUEUE_FILE=path.join(DATA_DIR,'platform-submissions.json');
const REPORT_FILE=path.join(DATA_DIR,'platform-link-reports.json');
const DIRECTORY_FILE=path.resolve(process.env.PLATFORM_DATA_FILE||'./public/data/platforms.json');
const API_URL=(process.env.DIRECTORY_API_URL||'').replace(/\/$/,'');
const API_TOKEN=process.env.DIRECTORY_SERVICE_TOKEN||'';
const remote=!!(API_URL&&API_TOKEN);
const KINDS=new Set(['remote-job-board','freelance-marketplace','job-board','ai-data','microtask','testing','transcription','translation','tutoring','survey-panel','research-panel','local-gigs','online-work','game-rewards']);
const AUDIENCES=new Set(['worker','participant']);
const clean=(v,n)=>String(v??'').replace(/<[^>]*>/g,' ').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
function read(file,fallback){try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch{return fallback;}}
function write(file,value){fs.mkdirSync(path.dirname(file),{recursive:true});const temp=file+'.'+process.pid+'.tmp';fs.writeFileSync(temp,JSON.stringify(value,null,2)+'\n',{mode:0o600});fs.renameSync(temp,file);}
function httpsUrl(v){try{const u=new URL(String(v));return u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.includes('.')&&!['localhost','127.0.0.1','0.0.0.0'].includes(u.hostname)?u.toString():null;}catch{return null;}}
async function remoteCall(collection,method='GET',id='',body){
 const url=API_URL+'/v1/'+collection+(id?'/'+encodeURIComponent(id):'');
 const r=await fetch(url,{method,headers:{'Authorization':'Bearer '+API_TOKEN,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
 const d=await r.json().catch(()=>({error:'Invalid directory database response'}));
 if(!r.ok)throw new Error(d.error||'Directory database request failed ('+r.status+')');
 return d;
}
async function records(collection,fallback){if(remote)return remoteCall(collection);return fallback;}
async function saveRemote(collection,item){if(remote)await remoteCall(collection,'PUT',item.id,item);}

export async function listPublic(){const d=remote?await records('platforms'):read(DIRECTORY_FILE,{platforms:[]}).platforms||[];return d.filter(p=>p.availabilityStatus!=='closed');}
export async function submit(body={}){
 if(body.website)return {ok:true};
 const name=clean(body.name,90),url=httpsUrl(body.url),kind=clean(body.kind,40),audience=clean(body.audience,20),description=clean(body.description,500),evidence=body.verificationSource?httpsUrl(body.verificationSource):'';
 if(name.length<2||!url||!KINDS.has(kind)||!AUDIENCES.has(audience)||description.length<20)return {ok:false,error:'Provide a valid name, HTTPS website, type, audience and a description of at least 20 characters.'};
 if(body.verificationSource&&!evidence)return {ok:false,error:'Eligibility evidence must be a valid HTTPS URL.'};
 const countries=Array.isArray(body.countries)?body.countries.slice(0,12).map(x=>clean(x,2).toUpperCase()).filter(x=>/^[A-Z]{2}$/.test(x)):[];
 const [platforms,queue]=remote?[await records('platforms'),await records('submissions')]:[read(DIRECTORY_FILE,{platforms:[]}).platforms||[],read(QUEUE_FILE,[])];
 const norm=u=>String(u).replace(/\/$/,'').toLowerCase();
 if(platforms.some(p=>norm(p.url)===norm(url))||queue.some(p=>norm(p.url)===norm(url)&&p.status==='pending'))return {ok:false,error:'This website is already listed or awaiting review.'};
 const item={id:crypto.randomUUID(),name,url,kind,audience,description,suggestedCountries:countries,verificationSource:evidence,status:'pending',submittedAt:new Date().toISOString()};
 if(remote)await saveRemote('submissions',item);else{queue.push(item);write(QUEUE_FILE,queue);}
 return {ok:true};
}
export async function listPending(){const q=remote?await records('submissions'):read(QUEUE_FILE,[]);return q.filter(x=>x.status==='pending').reverse();}
export async function approve(id){
 const q=remote?await records('submissions'):read(QUEUE_FILE,[]),item=q.find(x=>x.id===id&&x.status==='pending');if(!item)return {ok:false,error:'Pending suggestion not found.'};
 const platforms=remote?await records('platforms'):read(DIRECTORY_FILE,{schemaVersion:1,platforms:[]}).platforms||[],norm=u=>String(u).replace(/\/$/,'').toLowerCase();
 if(platforms.some(p=>norm(p.url)===norm(item.url)))return {ok:false,error:'Website already exists in directory.'};
 const slug=item.name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||crypto.randomUUID();
 const platform={id:slug+'-'+crypto.randomBytes(3).toString('hex'),name:item.name,url:item.url,kind:item.kind,audience:item.audience,description:item.description,regions:[],countries:[],suggestedCountries:item.suggestedCountries,countryAvailability:'not-confirmed',availabilityStatus:'needs-review',payoutMethods:[],fees:'check-provider-terms',lastVerified:null,verificationSource:item.verificationSource||item.url,isFeatured:false,submissionSource:'community',alsoKnownFor:[]};
 item.status='approved';item.reviewedAt=new Date().toISOString();
 if(remote){await saveRemote('platforms',platform);await saveRemote('submissions',item);}else{const d=read(DIRECTORY_FILE,{schemaVersion:1,platforms:[]});d.platforms.push(platform);d.updatedAt=new Date().toISOString().slice(0,10);write(DIRECTORY_FILE,d);write(QUEUE_FILE,q);}
 return {ok:true};
}
export async function reject(id){const q=remote?await records('submissions'):read(QUEUE_FILE,[]),item=q.find(x=>x.id===id&&x.status==='pending');if(!item)return {ok:false,error:'Pending suggestion not found.'};item.status='rejected';item.reviewedAt=new Date().toISOString();if(remote)await saveRemote('submissions',item);else write(QUEUE_FILE,q);return {ok:true};}

const VERIFICATION_MAX_AGE_DAYS=180;
const today=()=>new Date().toISOString().slice(0,10);
function safeCountries(value){return Array.isArray(value)?[...new Set(value.slice(0,249).map(x=>clean(x,2).toUpperCase()).filter(x=>/^[A-Z]{2}$/.test(x)))]:[];}
function verificationState(p){
 if(!p.lastVerified)return 'unverified';
 const age=(Date.now()-new Date(p.lastVerified+'T00:00:00Z').getTime())/86400000;
 if(!Number.isFinite(age)||age<0)return 'unverified';
 return age>VERIFICATION_MAX_AGE_DAYS?'expired':age>=VERIFICATION_MAX_AGE_DAYS-30?'due-soon':'current';
}
export async function listAdmin(){return remote?records('platforms'):read(DIRECTORY_FILE,{platforms:[]}).platforms||[];}
export async function updatePlatform(id,body={}){
 const platforms=await listAdmin(),p=platforms.find(x=>x.id===id);if(!p)return {ok:false,status:404,error:'Platform not found.'};
 const name=clean(body.name,90),url=httpsUrl(body.url),description=clean(body.description,500);
 if(body.name!==undefined&&name.length<2)return {ok:false,error:'Platform name is required.'};
 if(body.url!==undefined&&!url)return {ok:false,error:'Use a valid HTTPS provider URL.'};
 if(body.description!==undefined&&description.length<5)return {ok:false,error:'Description must contain at least 5 characters.'};
 if(body.name!==undefined)p.name=name;
 if(body.url!==undefined){if(platforms.some(x=>x.id!==id&&String(x.url).toLowerCase()===url.toLowerCase()))return {ok:false,error:'That URL is already used by another platform.'};p.url=url;}
 if(body.description!==undefined)p.description=description;
 if(body.kind!==undefined){if(!KINDS.has(body.kind))return {ok:false,error:'Unsupported platform type.'};p.kind=body.kind;}
 if(body.category!==undefined)p.category=clean(body.category,40);
 if(body.audience!==undefined){if(!AUDIENCES.has(body.audience))return {ok:false,error:'Unsupported audience.'};p.audience=body.audience;}
 if(body.isFeatured!==undefined)p.isFeatured=!!body.isFeatured;
 if(body.availabilityStatus!==undefined){if(!['confirmed','limited','needs-review','unknown','closed'].includes(body.availabilityStatus))return {ok:false,error:'Invalid verification status.'};p.availabilityStatus=body.availabilityStatus;}
 if(body.countries!==undefined)p.countries=safeCountries(body.countries);
 if(body.payoutMethods!==undefined)p.payoutMethods=Array.isArray(body.payoutMethods)?body.payoutMethods.slice(0,12).map(x=>clean(x,50)).filter(Boolean):[];
 if(body.verificationSource!==undefined){const u=httpsUrl(body.verificationSource);if(!u)return {ok:false,error:'Verification evidence must be a valid HTTPS URL.'};p.verificationSource=u;}
 if(body.lastVerified!==undefined){const date=String(body.lastVerified||'');if(date&&!/^\d{4}-\d{2}-\d{2}$/.test(date))return {ok:false,error:'Verification date must use YYYY-MM-DD.'};if(date&&(Number.isNaN(Date.parse(date+'T00:00:00Z'))||date>today()))return {ok:false,error:'Verification date must be a real date and cannot be in the future.'};p.lastVerified=date||null;}
 if(p.availabilityStatus==='confirmed'&&(!p.countries?.length||!p.lastVerified||!p.verificationSource))return {ok:false,error:'To mark confirmed, provide at least one country, a verification date and an HTTPS evidence source.'};
 p.countryAvailability=p.availabilityStatus==='confirmed'?'confirmed':p.availabilityStatus==='limited'?'limited':'not-confirmed';p.updatedAt=new Date().toISOString();
 if(remote)await saveRemote('platforms',p);else{const d=read(DIRECTORY_FILE,{schemaVersion:1,platforms:[]});d.platforms=platforms;d.updatedAt=today();write(DIRECTORY_FILE,d);}
 return {ok:true,platform:p};
}
export async function submitLinkReport(body={}){
 if(body.website)return {ok:true};
 const id=clean(body.platformId,100),reason=clean(body.reason,40),details=clean(body.details,500);
 if(!id||!['broken-link','wrong-country-info','closed-service','other'].includes(reason))return {ok:false,error:'Choose a platform and a valid report reason.'};
 if(details.length>500)return {ok:false,error:'Report details are too long.'};
 const platforms=await listAdmin();if(!platforms.some(p=>p.id===id))return {ok:false,error:'Platform not found.'};
 const reports=remote?await records('reports'):read(REPORT_FILE,[]);
 const report={id:crypto.randomUUID(),platformId:id,reason,details,status:'open',submittedAt:new Date().toISOString()};
 if(remote)await saveRemote('reports',report);else{reports.push(report);write(REPORT_FILE,reports);}return {ok:true};
}
export async function listReports(){const [platforms,reports]=remote?[await listAdmin(),await records('reports')]:[read(DIRECTORY_FILE,{platforms:[]}).platforms||[],read(REPORT_FILE,[])];const ps=new Map(platforms.map(p=>[p.id,p]));return reports.filter(r=>r.status==='open').reverse().map(r=>({...r,platformName:ps.get(r.platformId)?.name||'Removed platform',platformUrl:ps.get(r.platformId)?.url||''}));}
export async function resolveReport(id,action='resolved'){
 const reports=remote?await records('reports'):read(REPORT_FILE,[]),r=reports.find(x=>x.id===id&&x.status==='open');if(!r)return {ok:false,error:'Open report not found.'};if(!['resolved','dismissed'].includes(action))return {ok:false,error:'Invalid report action.'};r.status=action;r.resolvedAt=new Date().toISOString();if(remote)await saveRemote('reports',r);else write(REPORT_FILE,reports);return {ok:true};
}
export async function reminders(){const ps=await listAdmin();return ps.map(p=>({id:p.id,name:p.name,url:p.url,lastVerified:p.lastVerified,state:verificationState(p),availabilityStatus:p.availabilityStatus})).filter(x=>x.state==='expired'||x.state==='due-soon'||x.state==='unverified');}
export async function analytics(){
 const ps=await listAdmin(),reports=remote?await records('reports'):read(REPORT_FILE,[]),submissions=remote?await records('submissions'):read(QUEUE_FILE,[]);
 const countBy=key=>ps.reduce((a,p)=>{const k=p[key]||'unspecified';a[k]=(a[k]||0)+1;return a;},{});
 return {total:ps.length,active:ps.filter(p=>p.availabilityStatus!=='closed').length,featured:ps.filter(p=>p.isFeatured).length,byKind:countBy('kind'),byStatus:countBy('availabilityStatus'),verified:ps.filter(p=>p.availabilityStatus==='confirmed'&&verificationState(p)==='current').length,expired:ps.filter(p=>verificationState(p)==='expired').length,unverified:ps.filter(p=>verificationState(p)==='unverified').length,countries:ps.reduce((a,p)=>{for(const c of p.countries||[])a[c]=(a[c]||0)+1;return a;},{}),pendingSubmissions:submissions.filter(x=>x.status==='pending').length,openReports:reports.filter(x=>x.status==='open').length};
}
export function storageMode(){return remote?'cloudflare-d1':'local-json';}
