// Community job posts: small local jobs, casual work, anything an employer wants to list directly.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { CATEGORIES, stripHtml } from './normalize.js';

const DIR = path.resolve(process.env.DATA_DIR || './data');
const FILE = path.join(DIR, 'posts.json');
const EXPIRE_MS = (Number(process.env.POST_EXPIRE_DAYS) || 30) * 864e5;

let posts = [];
try { posts = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { posts = []; }

function save() {
  fs.mkdirSync(DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(posts, null, 2));
  fs.renameSync(tmp, FILE);
}

const clean = (v, max) => stripHtml(String(v ?? '')).replace(/\s+/g, ' ').trim().slice(0, max);
const KIND_MAP = { casual: 'casual', 'part-time': 'casual', 'full-time': 'regular', internship: 'internship', online: 'online' };

export function validate(body = {}) {
  const d = {
    title: clean(body.title, 90), company: clean(body.company, 80) || 'Individual employer',
    location: clean(body.location, 80), country: clean(body.country, 60), region: clean(body.region, 80), town: clean(body.town, 80), neighbourhood: clean(body.neighbourhood, 100), occupation: clean(body.occupation, 80), employerType: clean(body.employerType, 30) || 'individual', kind: clean(body.kind, 20), category: clean(body.category, 20) || 'other',
    pay: clean(body.pay, 60), contactMethod: clean(body.contactMethod, 12), contact: clean(body.contact, 200),
    description: stripHtml(String(body.description ?? '')).replace(/[ \t]+/g, ' ').trim().slice(0, 2000),
  };
  const errors = {};
  if (d.title.length < 4) errors.title = 'Give the job a clear title (at least 4 characters).';
  if (d.location.length < 2 && !d.town && !d.neighbourhood) errors.location = 'Add a town, neighbourhood or work location.';
  if (!KIND_MAP[d.kind]) errors.kind = 'Choose the type of work.';
  if (!CATEGORIES[d.category]) errors.category = 'Choose a sector.';
  if (d.description.length < 30) errors.description = 'Describe the work in at least 30 characters.';
  const digits = d.contact.replace(/[\s\-()+]/g, '');
  if (d.contactMethod === 'email') { if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.contact)) errors.contact = 'Enter a valid email address.'; }
  else if (d.contactMethod === 'phone' || d.contactMethod === 'whatsapp') { if (!/^\d{7,15}$/.test(digits)) errors.contact = 'Enter a phone number with 7 to 15 digits.'; else d.contact = (d.contact.trim().startsWith('+') ? '+' : '') + digits; }
  else if (d.contactMethod === 'link') { try { if (new URL(d.contact).protocol !== 'https:') throw 0; } catch { errors.contact = 'Enter a full link starting with https://'; } }
  else errors.contactMethod = 'Choose how people should apply.';
  return { data: d, errors };
}

export function add(body, moderation = true) {
  if (body && body.website) return { ok: true, status: 'pending', silent: true }; // honeypot: bots fill hidden fields
  const { data, errors } = validate(body);
  if (Object.keys(errors).length) return { ok: false, errors };
  const post = { id: `post-${crypto.randomBytes(6).toString('hex')}`, ...data, status: moderation ? 'pending' : 'approved', createdAt: new Date().toISOString() };
  posts.push(post);
  save();
  return { ok: true, status: post.status, id: post.id };
}

export const toJob = (p) => {
  // Older/community records may already store contact as { method, value }.
  // Normalize both legacy strings and structured contacts to one public shape.
  const contact = p.contact && typeof p.contact === 'object' ? p.contact : { method: p.contactMethod, value: p.contact };
  return ({
  id: p.id, title: p.title, company: p.company, location: [p.neighbourhood,p.town,p.region,p.country,p.location].filter(Boolean).join(', '), country:p.country||'', region:p.region||'', town:p.town||'', neighbourhood:p.neighbourhood||'', occupation:p.occupation||'', employerType:p.employerType||'individual',
  remote: p.kind === 'online', kind: KIND_MAP[p.kind], category: p.category,
  salary: p.pay || '', posted: p.createdAt, summary: p.description, url: '',
  source: 'JobVerse community', via: '', tags: [], contact: { method: contact.method || p.contactMethod || '', value: String(contact.value ?? '') },
  fullDescription: p.description,
  });
};

const live = (p) => Date.now() - Date.parse(p.createdAt) < EXPIRE_MS;
export const listPublic = ({q='',country='',region='',town='',neighbourhood='',occupation='',kind='',category=''}={}) => posts.filter((p) => p.status === 'approved' && live(p)).filter(p=>{const hay=[p.title,p.company,p.location,p.country,p.region,p.town,p.neighbourhood,p.occupation,p.description].join(' ').toLowerCase();return (!q||q.toLowerCase().split(/\s+/).every(t=>hay.includes(t)))&&(!country||String(p.country||'').toLowerCase()===country.toLowerCase())&&(!region||String(p.region||'').toLowerCase().includes(region.toLowerCase()))&&(!town||String(p.town||'').toLowerCase().includes(town.toLowerCase()))&&(!neighbourhood||String(p.neighbourhood||'').toLowerCase().includes(neighbourhood.toLowerCase()))&&(!occupation||[p.occupation,p.title,p.description].join(' ').toLowerCase().includes(occupation.toLowerCase()))&&(!kind||KIND_MAP[p.kind]===kind)&&(!category||p.category===category);}).reverse();
export const findPublic = (id) => listPublic().find((p) => p.id === id);
export const listAll = () => [...posts].reverse();
export function approve(id) { const p = posts.find((x) => x.id === id); if (!p) return false; p.status = 'approved'; save(); return true; }
export function remove(id) { const n = posts.length; posts = posts.filter((x) => x.id !== id); if (posts.length !== n) save(); return posts.length !== n; }
