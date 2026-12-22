import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'jobverse-'));

// Enable Remotive only inside this mocked test process; production remains disabled
// unless the operator has separately obtained and configured provider approval.
process.env.REMOTIVE_AGGREGATION_APPROVED = 'true';

// Fake the network so tests never call real job sites.
const realFetch = globalThis.fetch;
globalThis.fetch = async (url) => {
  const u = String(url);
  const json = (body) => ({ ok: true, status: 200, json: async () => body });
  if (u.includes('arbeitnow.com')) {
    return json({ data: [
      { slug: 'dev-1', company_name: 'Acme GmbH', title: 'Senior Backend Developer', description: '<p>Build APIs</p>', remote: true, url: 'https://www.arbeitnow.com/jobs/dev-1', tags: ['node'], job_types: ['full time'], location: 'Berlin', created_at: 1766300000 },
    ] });
  }
  if (u.includes('remotive.com')) {
    return json({ jobs: [
      { id: 7, url: 'https://remotive.com/remote-jobs/dev-7', title: 'Senior Backend Developer', company_name: 'Acme GmbH', category: 'Software Development', candidate_required_location: 'Worldwide', publication_date: '2026-12-01T10:00:00', salary: '$80k', description: '<b>Same job</b>', tags: [] },
      { id: 8, url: 'https://remotive.com/remote-jobs/cs-8', title: 'Customer Support Agent', company_name: 'Helpdesk Inc', category: 'Customer Support', candidate_required_location: 'Africa', publication_date: '2026-12-10T10:00:00', description: 'Answer tickets', tags: [] },
    ] });
  }
  throw new Error('blocked in tests'); // RemoteOK fails on purpose
};

const { search, getJob } = await import('../src/aggregate.js');
const posts = await import('../src/posts.js');
const { categorize } = await import('../src/normalize.js');

test('merges providers, removes duplicates, and survives a failing provider', async () => {
  const r = await search({ q: 'backend developer', kind: 'online' });
  assert.equal(r.total, 1, 'same title+company from two sources is shown once');
  assert.equal(r.jobs[0].category, 'tech');
  assert.ok(r.providers.find((p) => p.key === 'remoteok' && p.ok === false));
  assert.ok(r.providers.find((p) => p.key === 'arbeitnow' && p.ok === true));
});

test('online jobs stay separate from ordinary country searches', async () => {
  const ordinary = await search({ q: 'customer support', country: 'KE' });
  assert.equal(ordinary.total, 0, 'remote roles do not spill into ordinary local job results');
  const online = await search({ q: 'customer support', country: 'KE', kind: 'online' });
  assert.equal(online.total, 1, 'Africa-eligible remote roles remain discoverable in Online & remote');
  assert.equal(online.jobs[0].kind, 'online');
});

test('community posts: validation, moderation, and publishing', async () => {
  const bad = posts.add({ title: 'x' });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.title && bad.errors.description && bad.errors.contactMethod);

  const good = posts.add({ title: 'House cleaner needed', location: 'Nairobi, Westlands', kind: 'casual', category: 'admin', contactMethod: 'whatsapp', contact: '+254 712 345 678', description: 'Two days a week, cleaning a three bedroom house. Pay agreed on the day.' });
  assert.equal(good.ok, true);
  assert.equal(good.status, 'pending');

  let r = await search({ q: 'cleaner', location: 'Nairobi' });
  assert.equal(r.total, 0, 'pending posts are hidden');

  posts.approve(good.id);
  r = await search({ q: 'cleaner', location: 'Nairobi' });
  assert.equal(r.total, 1);
  assert.equal(r.jobs[0].kind, 'casual');
  assert.equal(r.jobs[0].contact, undefined, 'contact details are not in list results');

  const detail = await getJob(good.id);
  assert.equal(detail.contact.value, '+254712345678');
});

test('honeypot silently drops bots', () => {
  const r = posts.add({ website: 'http://spam.example', title: 'Buy now' });
  assert.equal(r.silent, true);
});

test('categorize', () => {
  assert.equal(categorize('Registered Nurse'), 'health');
  assert.equal(categorize('Site Engineer'), 'engineering');
  assert.equal(categorize('Delivery rider'), 'logistics');
});

test.after(() => { globalThis.fetch = realFetch; });
