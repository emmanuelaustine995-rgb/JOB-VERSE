import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const server=fs.readFileSync(path.join(root,'server.js'),'utf8');

test('the branded domain is the canonical public origin',()=>{
  assert.match(server,/https:\/\/nexthorizon\.name\.ng/);
  assert.match(server,/function publicOrigin\(\)\{return CANONICAL_SITE_ORIGIN;\}/);
});

test('Render-host requests permanently redirect to the same branded-domain path',()=>{
  assert.match(server,/hostname\.endsWith\('\.onrender\.com'\)/);
  assert.match(server,/res\.redirect\(308,destination\.toString\(\)\)/);
  assert.match(server,/new URL\(req\.originalUrl\|\|'\/',CANONICAL_SITE_ORIGIN\)/);
});

test('sitemap and robots use the canonical public origin',()=>{
  assert.match(server,/const origin=publicOrigin\(\)/);
  assert.match(server,/Sitemap: \$\{origin\}\/sitemap\.xml/);
});
