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
import * as platformDirectory from './src/platform-directory.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '30kb' }));

app.use((req, res, next) => {
  res.set({
    'Content-Security-Policy': "default-src 'self'; frame-src https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  next();
});

// Simple per-IP rate limiter.
function limit(max, windowMs) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const rec = (hits.get(req.ip) || []).filter((t) => now - t < windowMs);
    if (rec.length >= max) return res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
    rec.push(now);
    hits.set(req.ip, rec);
    if (hits.size > 5000) hits.clear();
    next();
  };
}
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: 'Something went wrong on our side.' }); });

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.get('/api/platforms', (req, res) => { res.set('Cache-Control','no-store'); res.json({platforms:platformDirectory.listPublic()}); });
app.post('/api/platform-submissions', limit(3,60*60e3), (req,res) => { const r=platformDirectory.submit(req.body); if(!r.ok)return res.status(400).json({error:r.error}); res.status(201).json({ok:true,status:'pending'}); });

app.post('/api/platform-link-reports', limit(5,60*60e3), (req,res)=>{const r=platformDirectory.submitLinkReport(req.body);if(!r.ok)return res.status(400).json({error:r.error});res.status(201).json({ok:true});});

app.get('/api/opportunities', (req, res) => {
  const type = ['course','scholarship'].includes(String(req.query.type)) ? String(req.query.type) : '';
  res.set('Cache-Control', 'public, max-age=300');
  res.json({ items: listOpportunities(type) });
});

app.get('/api/meta', (req, res) => res.json({
  categories: CATEGORIES, kinds: KINDS, countries: COUNTRIES, providers: providerInfo(),
  moderation: (process.env.MODERATION || 'on') !== 'off',
}));

app.get('/api/search', limit(60, 60e3), wrap(async (req, res) => {
  const { q, location, country, kind, category, source, page, pageSize } = req.query;
  res.json(await search({
    q: String(q || ''), location: String(location || ''), country: String(country || ''),
    kind: KINDS[kind] ? kind : '', category: CATEGORIES[category] ? category : '',
    source: String(source || ''), page, pageSize,
  }));
}));

app.get('/api/jobs/:id', limit(120, 60e3), wrap(async (req, res) => {
  const job = await getJob(String(req.params.id).slice(0, 60));
  if (!job) return res.status(404).json({ error: 'This job is no longer listed. Search again to find similar jobs.' });
  res.json(job);
}));

app.post('/api/posts', limit(5, 60 * 60e3), wrap(async (req, res) => {
  const r = posts.add(req.body, (process.env.MODERATION || 'on') !== 'off');
  if (!r.ok) return res.status(400).json({ error: 'Please fix the highlighted fields.', errors: r.errors });
  res.status(201).json({ ok: true, status: r.status });
}));

// Admin: approve or delete community posts. Send the token in the x-admin-token header.
function admin(req, res, next) {
  const token = process.env.ADMIN_TOKEN || '';
  const given = String(req.get('x-admin-token') || '');
  const a = Buffer.from(given), b = Buffer.from(token);
  if (!token || a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Wrong or missing admin token.' });
  next();
}
app.get('/api/admin/platform-submissions', admin, (req,res)=>res.json({submissions:platformDirectory.listPending()}));
app.post('/api/admin/platform-submissions/:id/approve', admin, (req,res)=>{const r=platformDirectory.approve(req.params.id);if(!r.ok)return res.status(r.status||404).json({error:r.error});res.json({ok:true});});
app.post('/api/admin/platform-submissions/:id/reject', admin, (req,res)=>{const r=platformDirectory.reject(req.params.id);if(!r.ok)return res.status(404).json({error:r.error});res.json({ok:true});});
app.get('/api/admin/platforms',admin,(req,res)=>res.json({platforms:platformDirectory.listAdmin()}));
app.patch('/api/admin/platforms/:id',admin,(req,res)=>{const r=platformDirectory.updatePlatform(req.params.id,req.body);if(!r.ok)return res.status(r.status||400).json({error:r.error});res.json({ok:true,platform:r.platform});});
app.get('/api/admin/link-reports',admin,(req,res)=>res.json({reports:platformDirectory.listReports()}));
app.post('/api/admin/link-reports/:id/resolve',admin,(req,res)=>{const r=platformDirectory.resolveReport(req.params.id,'resolved');if(!r.ok)return res.status(404).json({error:r.error});res.json({ok:true});});
app.post('/api/admin/link-reports/:id/dismiss',admin,(req,res)=>{const r=platformDirectory.resolveReport(req.params.id,'dismissed');if(!r.ok)return res.status(404).json({error:r.error});res.json({ok:true});});
app.get('/api/admin/verification-reminders',admin,(req,res)=>res.json({reminders:platformDirectory.reminders()}));
app.get('/api/admin/analytics',admin,(req,res)=>res.json(platformDirectory.analytics()));

app.get('/api/admin/posts', admin, (req, res) => res.json({ posts: posts.listAll() }));
app.post('/api/admin/posts/:id/approve', admin, (req, res) => (posts.approve(req.params.id) ? res.json({ ok: true }) : res.status(404).json({ error: 'Not found' })));
app.delete('/api/admin/posts/:id', admin, (req, res) => (posts.remove(req.params.id) ? res.json({ ok: true }) : res.status(404).json({ error: 'Not found' })));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h', extensions: ['html'] }));
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, 'public', '404.html')));

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`JobVerse running on http://localhost:${port}`));
