const TABLES={platforms:'directory_platforms',submissions:'directory_submissions',reports:'directory_link_reports',vacancies:'directory_employer_vacancies'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
async function authorized(request,env){const token=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');if(!env.DIRECTORY_SERVICE_TOKEN||!token)return false;const enc=new TextEncoder();const [a,b]=await Promise.all([crypto.subtle.digest('SHA-256',enc.encode(token)),crypto.subtle.digest('SHA-256',enc.encode(env.DIRECTORY_SERVICE_TOKEN))]);const x=new Uint8Array(a),y=new Uint8Array(b);let diff=0;for(let i=0;i<x.length;i++)diff|=x[i]^y[i];return diff===0;}
async function bodyJson(request){try{return await request.json();}catch{return null;}}
async function api(request,env){
 const url=new URL(request.url),parts=url.pathname.split('/').filter(Boolean);
 if(url.pathname==='/visitors'){
  if(request.method!=='GET')return new Response(null,{status:405,headers:{'Allow':'GET, OPTIONS','Access-Control-Allow-Origin':'*'}});
  const result=await env.DB.prepare("UPDATE site_visitor_counter SET total=total+1,updated_at=? WHERE id='global' RETURNING total").bind(new Date().toISOString()).first();
  if(!result)return json({error:'Visitor counter is not initialized.'},503);
  return new Response(JSON.stringify({total:result.total}),{headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','access-control-allow-origin':'*'}});
 }
 if(request.method==='GET'&&url.pathname==='/health')return json({ok:true,service:'next-horizon-directory-d1'});
 if(!await authorized(request,env))return json({error:'Unauthorized service request.'},401);
 if(parts[0]!=='v1'||!TABLES[parts[1]])return json({error:'Not found.'},404);
 const collection=parts[1],table=TABLES[collection],id=parts[2];
 if(request.method==='GET'&&!id){const result=await env.DB.prepare('SELECT id,payload_json FROM '+table+' ORDER BY created_at ASC').all();return json((result.results||[]).map(x=>collection==='vacancies'?({id:x.id,payload:JSON.parse(x.payload_json)}):JSON.parse(x.payload_json)));}
 if(collection==='vacancies'&&request.method==='POST'&&id==='snapshot'){const payload=await bodyJson(request);if(!payload||!Array.isArray(payload.jobs)||!Array.isArray(payload.feeds)||payload.jobs.length>1000||payload.feeds.length>300)return json({error:'Invalid vacancy snapshot.'},400);const now=new Date().toISOString();await env.DB.prepare('INSERT INTO directory_employer_vacancies (id,payload_json,created_at,updated_at) VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload_json=excluded.payload_json,updated_at=excluded.updated_at').bind('latest',JSON.stringify(payload),now,now).run();return json({ok:true,jobs:payload.jobs.length,feeds:payload.feeds.length,updatedAt:now});}
 if(request.method==='PUT'&&id){const payload=await bodyJson(request);if(!payload||payload.id!==id)return json({error:'Record id mismatch.'},400);const now=new Date().toISOString();await env.DB.prepare('INSERT INTO '+table+' (id,payload_json,created_at,updated_at) VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload_json=excluded.payload_json,updated_at=excluded.updated_at').bind(id,JSON.stringify(payload),now,now).run();return json({ok:true});}
 if(request.method==='POST'&&parts[2]==='batch'){const data=await bodyJson(request);if(!Array.isArray(data?.records)||data.records.length>100)return json({error:'Batch must contain at most 100 records.'},400);const now=new Date().toISOString();const statements=data.records.map(p=>env.DB.prepare('INSERT INTO '+table+' (id,payload_json,created_at,updated_at) VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload_json=excluded.payload_json,updated_at=excluded.updated_at').bind(String(p.id),JSON.stringify(p),now,now));if(statements.length)await env.DB.batch(statements);return json({ok:true,count:statements.length});}
 return json({error:'Method not allowed.'},405);
}
function state(p,now){if(!p.lastVerified)return 'unverified';const date=Date.parse(p.lastVerified+'T00:00:00Z');if(!Number.isFinite(date)||date>now)return 'unverified';const age=Math.floor((now-date)/86400000);return age>180?'expired':age>=150?'due-soon':'current';}
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function sendReminders(env){
 if(!env.RESEND_API_KEY||!env.ADMIN_NOTIFICATION_EMAIL||!env.EMAIL_FROM){console.log('Reminder email skipped: configure RESEND_API_KEY, ADMIN_NOTIFICATION_EMAIL and EMAIL_FROM.');return;}
 const result=await env.DB.prepare('SELECT id,payload_json FROM directory_platforms').all(),now=Date.now(),rows=(result.results||[]).map(x=>({id:x.id,...JSON.parse(x.payload_json)}));
 const due=rows.map(p=>({...p,state:state(p,now)})).filter(p=>p.state==='due-soon'||p.state==='expired');
 if(!due.length){console.log('No verification reminders due.');return;}
 const existing=await env.DB.prepare('SELECT notification_key FROM directory_notification_log').all(),sent=new Set((existing.results||[]).map(x=>x.notification_key));
 const pending=due.filter(p=>!sent.has(p.id+':'+p.state+':'+(p.lastVerified||'never')));
 if(!pending.length){console.log('No new verification reminders.');return;}
 const keys=pending.map(p=>p.id+':'+p.state+':'+(p.lastVerified||'never')).sort(),digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(keys.join('|'))),idempotency=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
 const lines=pending.map(p=>'<li><strong>'+escapeHtml(p.name)+'</strong> — '+p.state+'; last checked: '+escapeHtml(p.lastVerified||'never')+'; <a href="'+escapeHtml(p.url)+'">provider website</a></li>').join('');
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{'Authorization':'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'next-horizon-verification-'+idempotency},body:JSON.stringify({from:env.EMAIL_FROM,to:[env.ADMIN_NOTIFICATION_EMAIL],subject:'NextHorizon: platform verification review required ('+pending.length+')',html:'<h2>Platform verification reminders</h2><p>The following directory entries need a fresh eligibility review.</p><ul>'+lines+'</ul><p>Review country access and update the evidence before marking any entry confirmed.</p>'})});
 const resultBody=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error('Resend email failed: '+(resultBody.message||response.status));
 const emailId=resultBody.id||null,stamp=new Date().toISOString();
 const inserts=keys.map(key=>env.DB.prepare('INSERT OR IGNORE INTO directory_notification_log (notification_key,sent_at,email_id) VALUES (?,?,?)').bind(key,stamp,emailId));
 if(inserts.length)await env.DB.batch(inserts);
 console.log('Sent '+pending.length+' verification reminders.');
}
export default {
 async fetch(request,env){return api(request,env);},
 async scheduled(controller,env,ctx){ctx.waitUntil(sendReminders(env));}
};
