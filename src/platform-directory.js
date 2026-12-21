import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const DATA_DIR=path.resolve(process.env.DATA_DIR||'./data');
const QUEUE_FILE=path.join(DATA_DIR,'platform-submissions.json');
const DIRECTORY_FILE=path.resolve(process.env.PLATFORM_DATA_FILE||'./public/data/platforms.json');
const KINDS=new Set(['remote-job-board','freelance-marketplace','job-board','ai-data','microtask','testing','transcription','translation','tutoring','survey-panel','research-panel','local-gigs','online-work']);
const AUDIENCES=new Set(['worker','participant']);
const clean=(v,n)=>String(v??'').replace(/<[^>]*>/g,' ').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
function read(file,fallback){try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch{return fallback;}}
function write(file,value){fs.mkdirSync(path.dirname(file),{recursive:true});const temp=file+'.'+process.pid+'.tmp';fs.writeFileSync(temp,JSON.stringify(value,null,2)+'\n',{mode:0o600});fs.renameSync(temp,file);}
function httpsUrl(v){try{const u=new URL(String(v));return u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.includes('.')&&!['localhost','127.0.0.1','0.0.0.0'].includes(u.hostname)?u.toString():null;}catch{return null;}}
export function listPublic(){const d=read(DIRECTORY_FILE,{platforms:[]});return Array.isArray(d.platforms)?d.platforms.filter(p=>p.availabilityStatus!=='closed'):[];}
export function submit(body={}){
 if(body.website)return {ok:true};
 const name=clean(body.name,90),url=httpsUrl(body.url),kind=clean(body.kind,40),audience=clean(body.audience,20),description=clean(body.description,500),evidence=body.verificationSource?httpsUrl(body.verificationSource):'';
 if(name.length<2||!url||!KINDS.has(kind)||!AUDIENCES.has(audience)||description.length<20)return {ok:false,error:'Provide a valid name, HTTPS website, type, audience and a description of at least 20 characters.'};
 if(body.verificationSource&&!evidence)return {ok:false,error:'Eligibility evidence must be a valid HTTPS URL.'};
 const d=read(DIRECTORY_FILE,{platforms:[]}),q=read(QUEUE_FILE,[]),norm=u=>String(u).replace(/\/$/,'').toLowerCase();
 if((d.platforms||[]).some(p=>norm(p.url)===norm(url))||q.some(p=>norm(p.url)===norm(url)&&p.status==='pending'))return {ok:false,error:'This website is already listed or awaiting review.'};
 const countries=Array.isArray(body.countries)?body.countries.slice(0,12).map(x=>clean(x,2).toUpperCase()).filter(x=>/^[A-Z]{2}$/.test(x)):[];
 q.push({id:crypto.randomUUID(),name,url,kind,audience,description,suggestedCountries:countries,verificationSource:evidence,status:'pending',submittedAt:new Date().toISOString()});write(QUEUE_FILE,q);return {ok:true};
}
export function listPending(){return read(QUEUE_FILE,[]).filter(x=>x.status==='pending').reverse();}
export function approve(id){
 const q=read(QUEUE_FILE,[]),item=q.find(x=>x.id===id&&x.status==='pending');if(!item)return {ok:false,error:'Pending suggestion not found.'};
 const d=read(DIRECTORY_FILE,{schemaVersion:1,platforms:[]}),norm=u=>String(u).replace(/\/$/,'').toLowerCase();
 if((d.platforms||[]).some(p=>norm(p.url)===norm(item.url)))return {ok:false,error:'Website already exists in directory.'};
 const slug=item.name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||crypto.randomUUID();
 d.platforms.push({id:slug+'-'+crypto.randomBytes(3).toString('hex'),name:item.name,url:item.url,kind:item.kind,audience:item.audience,description:item.description,regions:[],countries:[],suggestedCountries:item.suggestedCountries,countryAvailability:'not-confirmed',availabilityStatus:'needs-review',payoutMethods:[],fees:'check-provider-terms',lastVerified:null,verificationSource:item.verificationSource||item.url,isFeatured:false,submissionSource:'community',alsoKnownFor:[]});
 d.updatedAt=new Date().toISOString().slice(0,10);write(DIRECTORY_FILE,d);item.status='approved';item.reviewedAt=new Date().toISOString();write(QUEUE_FILE,q);return {ok:true};
}
export function reject(id){const q=read(QUEUE_FILE,[]),item=q.find(x=>x.id===id&&x.status==='pending');if(!item)return {ok:false,error:'Pending suggestion not found.'};item.status='rejected';item.reviewedAt=new Date().toISOString();write(QUEUE_FILE,q);return {ok:true};}
