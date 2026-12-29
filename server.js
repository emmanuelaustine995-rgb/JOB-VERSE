import './src/env.js';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { search, getJob, providerInfo } from './src/aggregate.js';
import { CATEGORIES, KINDS } from './src/normalize.js';
import { COUNTRIES } from './src/countries.js';
import * as posts from './src/posts.js';
import { listOpportunities } from './src/opportunities.js';
import { listEmployerVacancies, listStoredEmployerVacancies } from './src/employer-vacancies.js';
import * as platformDirectory from './src/platform-directory.js';
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const app=express();app.set('trust proxy',1);app.disable('x-powered-by');app.use(express.json({limit:'30kb'}));
const SUPPORTED_LANGUAGE_CODES=['en','sw','fr','de','es','pt','ar','hi','zh','bn','ur','am','ha','yo','rw','so'];
const PUBLIC_SITEMAP_PAGES=['/','/search.html','/global.html','/employers.html','/local-work.html','/post.html','/safety.html','/courses.html','/scholarships.html'];
const CANONICAL_SITE_ORIGIN=(()=>{try{const configured=new URL(process.env.PUBLIC_SITE_URL||'https://nexthorizon.name.ng');return configured.hostname.toLowerCase().endsWith('.onrender.com')?'https://nexthorizon.name.ng':configured.origin;}catch{return 'https://nexthorizon.name.ng';}})();
function publicOrigin(){return CANONICAL_SITE_ORIGIN;}
function escapeXml(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));}

app.use((req,res,next)=>{
 const hostname=String(req.hostname||'').toLowerCase();
 if(hostname.endsWith('.onrender.com') && !req.path.startsWith('/api/')){
  const destination=new URL(req.originalUrl||'/',CANONICAL_SITE_ORIGIN);
  return res.redirect(308,destination.toString());
 }
 next();
});
app.use((req,res,next)=>{res.set({'Content-Security-Policy':"default-src 'self'; frame-src https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'});next();});
app.use((req,res,next)=>{
 const match=req.path.match(/^\/(en|sw|fr|de|es|pt|ar|hi|zh|bn|ur|am|ha|yo|rw|so)(?=\/|$)/);
 if(!match)return next();
 const suffix=req.path.slice(match[0].length)||'/';
 const queryAt=req.url.indexOf('?'),query=queryAt>=0?req.url.slice(queryAt):'';
 req.url=suffix+query;
 next();
});
app.use((req,res,next)=>{const page=req.path.replace(/^\/(en|sw|fr|de|es|pt|ar|hi|zh|bn|ur|am|ha|yo|rw|so)(?=\/|$)/,'');if(['/admin.html','/platform-admin.html'].includes(page))res.set('X-Robots-Tag','noindex, nofollow');next();});
function limit(max,windowMs){const hits=new Map();return(req,res,next)=>{const now=Date.now(),rec=(hits.get(req.ip)||[]).filter(t=>now-t<windowMs);if(rec.length>=max)return res.status(429).json({error:'Too many requests. Please wait a moment and try again.'});rec.push(now);hits.set(req.ip,rec);if(hits.size>5000)hits.clear();next();};}
const wrap=fn=>(req,res)=>Promise.resolve(fn(req,res)).catch(e=>{console.error(e);res.status(500).json({error:'Something went wrong on our side.'});});
function admin(req,res,next){const token=process.env.ADMIN_TOKEN||'',given=String(req.get('x-admin-token')||''),a=Buffer.from(given),b=Buffer.from(token);if(!token||a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(401).json({error:'Wrong or missing admin token.'});next();}
app.get('/api/health',(req,res)=>res.json({ok:true,storage:platformDirectory.storageMode()}));
app.get('/api/platforms',wrap(async(req,res)=>{res.set('Cache-Control','no-store');res.json({platforms:await platformDirectory.listPublic()});}));
app.post('/api/platform-submissions',limit(3,60*60e3),wrap(async(req,res)=>{const r=await platformDirectory.submit(req.body);if(!r.ok)return res.status(400).json({error:r.error});res.status(201).json({ok:true,status:'pending'});}));
app.post('/api/platform-link-reports',limit(5,60*60e3),wrap(async(req,res)=>{const r=await platformDirectory.submitLinkReport(req.body);if(!r.ok)return res.status(400).json({error:r.error});res.status(201).json({ok:true});}));
app.get('/api/employer-vacancies',limit(30,60e3),wrap(async(req,res)=>{const employerId=String(req.query.employerId||'').slice(0,60),country=String(req.query.country||'').slice(0,60);res.set('Cache-Control','public, max-age=300');const stored=await listStoredEmployerVacancies();res.json(stored?{...stored,jobs:employerId?stored.jobs.filter(j=>j.employerId===employerId):stored.jobs}:await listEmployerVacancies({employerId,country}));}));
app.get('/api/opportunities',(req,res)=>{const type=['course','scholarship'].includes(String(req.query.type))?String(req.query.type):'';res.set('Cache-Control','public, max-age=300');res.json({items:listOpportunities(type)});});
app.get('/api/meta',(req,res)=>res.json({categories:CATEGORIES,kinds:KINDS,countries:COUNTRIES,providers:providerInfo(),moderation:(process.env.MODERATION||'on')!=='off'}));
app.get('/api/search',limit(60,60e3),wrap(async(req,res)=>{const{q,location,country,kind,category,source,page,pageSize}=req.query;res.json(await search({q:String(q||''),location:String(location||''),country:String(country||''),kind:KINDS[kind]?kind:'',category:CATEGORIES[category]?category:'',source:String(source||''),page,pageSize}));}));
app.get('/api/jobs/:id',limit(120,60e3),wrap(async(req,res)=>{const job=await getJob(String(req.params.id).slice(0,60));if(!job)return res.status(404).json({error:'This job is no longer listed. Search again to find similar jobs.'});res.json(job);}));
app.get('/api/local-work',limit(60,60e3),(req,res)=>{const pick=k=>String(req.query[k]||'').trim().slice(0,100);res.set('Cache-Control','no-store');res.json({jobs:posts.listPublic({q:pick('q'),country:pick('country'),region:pick('region'),town:pick('town'),neighbourhood:pick('neighbourhood'),occupation:pick('occupation'),kind:pick('kind'),category:pick('category')}).map(posts.toJob)});});
app.post('/api/posts',limit(5,60*60e3),wrap(async(req,res)=>{const r=posts.add(req.body,(process.env.MODERATION||'on')!=='off');if(!r.ok)return res.status(400).json({error:'Please fix the highlighted fields.',errors:r.errors});res.status(201).json({ok:true,status:r.status});}));
app.get('/api/admin/platform-submissions',admin,wrap(async(req,res)=>res.json({submissions:await platformDirectory.listPending()})));
app.post('/api/admin/platform-submissions/:id/approve',admin,wrap(async(req,res)=>{const r=await platformDirectory.approve(req.params.id);if(!r.ok)return res.status(r.status||404).json({error:r.error});res.json({ok:true});}));
app.post('/api/admin/platform-submissions/:id/reject',admin,wrap(async(req,res)=>{const r=await platformDirectory.reject(req.params.id);if(!r.ok)return res.status(404).json({error:r.error});res.json({ok:true});}));
app.get('/api/admin/platforms',admin,wrap(async(req,res)=>res.json({platforms:await platformDirectory.listAdmin()})));
app.patch('/api/admin/platforms/:id',admin,wrap(async(req,res)=>{const r=await platformDirectory.updatePlatform(req.params.id,req.body);if(!r.ok)return res.status(r.status||400).json({error:r.error});res.json({ok:true,platform:r.platform});}));
app.get('/api/admin/link-reports',admin,wrap(async(req,res)=>res.json({reports:await platformDirectory.listReports()})));
app.post('/api/admin/link-reports/:id/resolve',admin,wrap(async(req,res)=>{const r=await platformDirectory.resolveReport(req.params.id,'resolved');if(!r.ok)return res.status(404).json({error:r.error});res.json({ok:true});}));
app.post('/api/admin/link-reports/:id/dismiss',admin,wrap(async(req,res)=>{const r=await platformDirectory.resolveReport(req.params.id,'dismissed');if(!r.ok)return res.status(404).json({error:r.error});res.json({ok:true});}));
app.get('/api/admin/verification-reminders',admin,wrap(async(req,res)=>res.json({reminders:await platformDirectory.reminders()})));
app.get('/api/admin/analytics',admin,wrap(async(req,res)=>res.json(await platformDirectory.analytics())));
app.get('/api/admin/posts',admin,(req,res)=>res.json({posts:posts.listAll()}));
app.post('/api/admin/posts/:id/approve',admin,(req,res)=>posts.approve(req.params.id)?res.json({ok:true}):res.status(404).json({error:'Not found'}));
app.delete('/api/admin/posts/:id',admin,(req,res)=>posts.remove(req.params.id)?res.json({ok:true}):res.status(404).json({error:'Not found'}));
app.get('/sitemap.xml',(req,res)=>{
 const origin=publicOrigin(),urls=[];
 for(const page of PUBLIC_SITEMAP_PAGES){
  const alternates=SUPPORTED_LANGUAGE_CODES.map(lang=>`<xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(origin+'/'+lang+(page==='/'?'/':page))}"/>`).join('');
  const fallback=`<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(origin+page)}"/>`;
  for(const lang of SUPPORTED_LANGUAGE_CODES)urls.push(`<url><loc>${escapeXml(origin+'/'+lang+(page==='/'?'/':page))}</loc>${alternates}${fallback}</url>`);
  urls.push(`<url><loc>${escapeXml(origin+page)}</loc>${alternates}${fallback}</url>`);
 }
 res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`);
});
app.get('/robots.txt',(req,res)=>{
 const origin=publicOrigin(req);
 res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`);
});
app.use('/api',(req,res)=>res.status(404).json({error:'Not found'}));
app.use(express.static(path.join(__dirname,'public'),{maxAge:'1h',extensions:['html']}));
app.use((req,res)=>res.status(404).sendFile(path.join(__dirname,'public','404.html')));
const port=Number(process.env.PORT)||3000;app.listen(port,()=>console.log('NextHorizon running on http://localhost:'+port));
