import fs from 'node:fs';
import path from 'node:path';
const base=(process.env.DIRECTORY_API_URL||'').replace(/\/$/,'');
const token=process.env.DIRECTORY_SERVICE_TOKEN||'';
if(!base||!token){console.error('Set DIRECTORY_API_URL and DIRECTORY_SERVICE_TOKEN first.');process.exit(1);}
const headers={'Authorization':'Bearer '+token,'Content-Type':'application/json'};
async function call(url,options={}){const r=await fetch(base+url,{...options,headers:{...headers,...options.headers}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Migration API returned '+r.status);return d;}
const platforms=JSON.parse(fs.readFileSync(path.resolve('public/data/platforms.json'),'utf8')).platforms||[];
const existing=await call('/v1/platforms');
if(existing.length){console.error('Target D1 already contains '+existing.length+' platform rows. Refusing to overwrite; reconcile manually first.');process.exit(2);}
const dataDir=path.resolve(process.env.DATA_DIR||'./data');
const submissions=fs.existsSync(path.join(dataDir,'platform-submissions.json'))?JSON.parse(fs.readFileSync(path.join(dataDir,'platform-submissions.json'),'utf8')):[];
const reports=fs.existsSync(path.join(dataDir,'platform-link-reports.json'))?JSON.parse(fs.readFileSync(path.join(dataDir,'platform-link-reports.json'),'utf8')):[];
for(const [collection,records] of [['platforms',platforms],['submissions',submissions],['reports',reports]]){
 for(let i=0;i<records.length;i+=100)await call('/v1/'+collection+'/batch',{method:'POST',body:JSON.stringify({records:records.slice(i,i+100)})});
 console.log('Migrated '+records.length+' '+collection+'.');
}
console.log('D1 migration complete. Verify record counts in the Cloudflare dashboard before switching production traffic.');
