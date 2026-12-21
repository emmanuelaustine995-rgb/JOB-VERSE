// Tiny .env loader so the project needs no extra dependency.
import fs from 'node:fs';

try {
  const file = fs.readFileSync(new URL('../.env', import.meta.url), 'utf8');
  for (const line of file.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch { /* no .env file: fine */ }
