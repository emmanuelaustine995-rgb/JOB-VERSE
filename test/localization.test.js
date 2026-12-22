import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const common = fs.readFileSync(path.join(publicDir, 'js', 'common.js'), 'utf8');

test('every added localization dictionary covers all 16 supported languages consistently', () => {
  const languageBlock = common.match(/const NH_LANGUAGES=\[([\s\S]*?)\];/);
  assert.ok(languageBlock, 'language selector dictionary exists');
  const languages = [...languageBlock[1].matchAll(/\['([a-z]{2})',/g)].map((match) => match[1]);
  assert.equal(languages.length, 16);
  const dictionaryPattern = /const (NH_[A-Z_]+)=([\s\S]*?);\nfor\(const \[code,words\] of Object\.entries\(\1\)\)Object\.assign\(NH_UI\[code\],words\);/g;
  let checked = 0;
  for (const match of common.matchAll(dictionaryPattern)) {
    let dictionary;
    try { dictionary = JSON.parse(match[2]); } catch { continue; } // Older hand-authored dictionaries are JavaScript object literals, not JSON.
    assert.deepEqual(Object.keys(dictionary).sort(), [...languages].sort(), match[1] + ' language coverage');
    const expected = Object.keys(dictionary.en).sort();
    for (const language of languages) {
      assert.deepEqual(Object.keys(dictionary[language]).sort(), expected, match[1] + ' keys for ' + language);
      for (const [key, value] of Object.entries(dictionary[language])) {
        assert.equal(typeof value, 'string', match[1] + '.' + language + '.' + key + ' must be text');
        assert.ok(value.trim(), match[1] + '.' + language + '.' + key + ' must not be empty');
      }
    }
    checked++;
  }
  assert.ok(checked >= 10, 'new page dictionaries were discovered and checked');
});

test('static page translation hooks refer to known translation keys', () => {
  const htmlFiles = fs.readdirSync(publicDir).filter((file) => file.endsWith('.html'));
  const missing = [];
  for (const file of htmlFiles) {
    const html = fs.readFileSync(path.join(publicDir, file), 'utf8');
    const keys = new Set();
    for (const match of html.matchAll(/data-nh-(?:i18n|placeholder)="([^"]+)"/g)) keys.add(match[1]);
    for (const match of html.matchAll(/data-nh-i18n-attr="([^"]+)"/g)) {
      for (const pair of match[1].split(';')) {
        const key = pair.split(':')[1]?.trim();
        if (key) keys.add(key);
      }
    }
    for (const key of keys) {
      if (!common.includes(key + ':') && !common.includes('"' + key + '"')) missing.push(file + ': ' + key);
    }
  }
  assert.deepEqual(missing, [], 'all HTML translation keys must exist in the shared dictionaries');
});

test('website language and job-search language preferences stay separate', () => {
  const globalScript = fs.readFileSync(path.join(publicDir, 'js', 'global.js'), 'utf8');
  assert.match(globalScript, /nh-job-language/);
  assert.doesNotMatch(globalScript, /getItem\('nh-language'\)/);
  assert.doesNotMatch(globalScript, /setItem\('nh-language'/);
});

test('selected language updates the document language and right-to-left direction', () => {
  const commonScript = fs.readFileSync(path.join(publicDir, 'js', 'common.js'), 'utf8');
  assert.match(commonScript, /document\.documentElement\.lang\s*=\s*activeLanguage/);
  assert.match(commonScript, /document\.documentElement\.dir\s*=\s*\['ar',\s*'ur'\]\.includes\(activeLanguage\)\s*\?\s*'rtl'\s*:\s*'ltr'/);
  assert.match(commonScript, /function detectLanguage\(\)/);
});

test('dynamic public pages refresh translated content after a language change', () => {
  for (const file of ['index.js', 'search.js', 'global.js', 'employers.js', 'local-work.js', 'opportunities.js', 'post.js', 'job.js']) {
    const source = fs.readFileSync(path.join(publicDir, 'js', file), 'utf8');
    assert.match(source, /nh-language-change/, file + ' must refresh on language changes');
  }
});

test('global directory issue reporting uses an accessible in-page dialog', () => {
  const globalHtml = fs.readFileSync(path.join(publicDir, 'global.html'), 'utf8');
  const globalScript = fs.readFileSync(path.join(publicDir, 'js', 'global.js'), 'utf8');
  assert.match(globalHtml, /<dialog[^>]+id="platformReportDialog"/);
  assert.match(globalScript, /function submitPlatformReport\(/);
  assert.doesNotMatch(globalScript, /\bprompt\(|\balert\(/);
});

test('homepage fallback copy stays specific and avoids unsupported directory counts', () => {
  const homeHtml = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  assert.match(homeHtml, /Find work, funding and skills in one place\./);
  assert.doesNotMatch(homeHtml, /world of possibilities|your next chapter starts here|smart opportunity finder|195\+ country pathways|6 world regions/i);
});

test('generated translation dictionaries contain the same keys in all supported languages', () => {
  const commonScript = fs.readFileSync(path.join(publicDir, 'js', 'common.js'), 'utf8');
  const languageBlock = commonScript.match(/const NH_LANGUAGES\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(languageBlock, 'supported language list must exist');
  const languages = [...languageBlock[1].matchAll(/\['([a-z]{2})',/g)].map(match => match[1]).sort();
  const dictionaryPattern = /const (NH_[A-Z_]+)\s*=\s*(\{[\s\S]*?\});\s*for\s*\(const \[code,words\] of Object\.entries\(\1\)\)Object\.assign\(NH_UI\[code\],words\);/g;
  let checked = 0;
  for (const match of commonScript.matchAll(dictionaryPattern)) {
    let dictionary;
    try { dictionary = JSON.parse(match[2]); } catch { continue; }
    checked++;
    assert.deepEqual(Object.keys(dictionary).sort(), languages, match[1] + ' must cover every supported language');
    const expectedKeys = Object.keys(dictionary.en || {}).sort();
    for (const language of languages) {
      assert.deepEqual(Object.keys(dictionary[language] || {}).sort(), expectedKeys, match[1] + ' has inconsistent keys for ' + language);
    }
  }
  assert.ok(checked >= 40, 'expected to check the generated translation dictionaries');
});

test('locale-specific routes and hreflang sitemap are available for search engines', () => {
  const serverScript = fs.readFileSync(path.join(rootDir, 'server.js'), 'utf8');
  const commonScript = fs.readFileSync(path.join(publicDir, 'js', 'common.js'), 'utf8');
  assert.match(serverScript, /req\.path\.match\(\/\^\\\//);
  assert.match(serverScript, /app\.get\('\/sitemap\.xml'/);
  assert.match(serverScript, /hreflang=/);
  assert.match(serverScript, /app\.get\('\/robots\.txt'/);
  assert.match(commonScript, /function pathLanguage\(\)/);
  assert.match(commonScript, /function localizeInternalLinks\(/);
  assert.match(commonScript, /window\.location\.assign\(nextUrl\)/);
});
