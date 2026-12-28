'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const I = require('../i18n.js');
const C = require('../core.js');

const langs = Object.keys(I.LANGS);
const en = I.STRINGS.en;
const holes = (v) => (typeof v === 'object' ? Object.values(v).join(' ') : v).match(/\{\w+\}/g) || [];

test('every language has every string, with the same placeholders', () => {
  for (const lang of langs) {
    const table = I.STRINGS[lang];
    assert.deepEqual(Object.keys(table).sort(), Object.keys(en).sort(), lang);
    for (const key of Object.keys(en)) {
      assert.equal(typeof table[key], typeof en[key], `${lang}.${key}`);
      const want = new Set(holes(en[key]).filter((h) => h !== '{n}'));
      const got = new Set(holes(table[key]).filter((h) => h !== '{n}'));
      assert.deepEqual([...got].sort(), [...want].sort(), `${lang}.${key}`);
      if (typeof en[key] === 'object') assert.ok(table[key].other, `${lang}.${key} needs an "other" form`);
      const text = typeof table[key] === 'object' ? table[key].other : table[key];
      assert.ok(String(text).trim(), `${lang}.${key} is empty`);
    }
  }
});

test('Arabic plurals cover every form the language uses', () => {
  for (const [key, v] of Object.entries(I.STRINGS.ar)) {
    if (typeof v !== 'object') continue;
    for (const form of ['zero', 'one', 'two', 'few', 'many', 'other']) assert.ok(v[form], `ar.${key}.${form}`);
  }
});

test('plural forms follow each language', () => {
  assert.equal(I.t('en', 'roundsN', { n: 1 }), '1 round');
  assert.equal(I.t('en', 'gamesN', { n: 0 }), '0 games');
  assert.equal(I.t('fr', 'gamesN', { n: 0 }), '0 partie');
  assert.equal(I.t('fr', 'roundsN', { n: 3 }), '3 manches');
  assert.equal(I.t('ar', 'roundsN', { n: 2 }), 'جولتان');
  assert.equal(I.t('ar', 'roundsN', { n: 5 }), '5 جولات');
  assert.equal(I.t('ar', 'playersN', { n: 12 }), '12 لاعبًا');
  assert.equal(I.t('ar', 'gamesN', { n: 1 }), 'لعبة واحدة');
  assert.equal(I.t('en', 'rule_roundsHigh', { n: 18 }), 'Most points after 18 rounds');
  assert.equal(I.t('fr', 'err_needAtLeast', { n: 3 }), 'Ce jeu demande au moins 3 joueurs ou équipes.');
});

test('missing keys fall back to English, then to the key itself', () => {
  assert.equal(I.t('xx', 'save'), 'Save');
  assert.equal(I.t('fr', 'no_such_key'), 'no_such_key');
  assert.equal(I.t('ar', 'winsTitle', { name: 'ليلى' }), 'ليلى يفوز!');
});

test('language and example names suit the person', () => {
  assert.equal(I.detect(['ar-DZ', 'fr']), 'ar');
  assert.equal(I.detect(['de-DE', 'fr-CA']), 'fr');
  assert.equal(I.detect(['de']), 'en');
  for (const lang of langs) {
    const s = I.sample(lang);
    assert.equal(s.players.length, 5, lang);
    assert.equal(new Set(s.players.map((p) => p.toLowerCase())).size, 5, `${lang} names are distinct`);
    for (const k of ['team1', 'team2', 'tonight']) assert.ok(s[k], `${lang}.${k}`);
  }
  // A copy, so the page cannot change the table by accident.
  I.sample('en').players.push('x');
  assert.equal(I.sample('en').players.length, 5);
});

test('every game, rule, choice and setup problem has words in every language', () => {
  const setupErrors = ['needPlayers', 'tooMany', 'needTwo', 'needName', 'sameName', 'emptyTeam', 'badStart', 'twice', 'badTarget', 'badRounds', 'badRoundTotal', 'needAtLeast'];
  for (const lang of langs) {
    const s = I.STRINGS[lang];
    for (const p of C.PRESETS) assert.ok(s['preset_' + p.id], `${lang}.preset_${p.id}`);
    for (const k of C.MODES) assert.ok(s['mode_' + k], `${lang}.mode_${k}`);
    for (const k of C.ENDS) assert.ok(s['ends_' + k], `${lang}.ends_${k}`);
    for (const k of C.ENTRIES) assert.ok(s['entry_' + k], `${lang}.entry_${k}`);
    for (const k of setupErrors.concat(['pickWinner', 'badScore', 'emptyRound'])) assert.ok(s['err_' + k], `${lang}.err_${k}`);
  }
  // Every problem checkSetup can report has a message.
  const src = fs.readFileSync(path.join(__dirname, '..', 'core.js'), 'utf8');
  const reported = [...src.matchAll(/errs\.push\('(\w+)'\)/g)].map((m) => m[1]);
  for (const e of reported) assert.ok(en['err_' + e], 'err_' + e);
});

test('every string the page asks for exists, and none is left unused', () => {
  const root = path.join(__dirname, '..');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const used = new Set();
  for (const m of app.matchAll(/\bt\('([a-zA-Z0-9_]+)'(?!\s*\+)/g)) used.add(m[1]);
  for (const m of app.matchAll(/t\([^()]*\?\s*'(\w+)'\s*:\s*'(\w+)'/g)) { used.add(m[1]); used.add(m[2]); }
  for (const m of html.matchAll(/data-i18n(?:-title|-aria)?="(\w+)"/g)) used.add(m[1]);
  // Keys the page builds from a name.
  C.PRESETS.forEach((p) => used.add('preset_' + p.id));
  C.MODES.forEach((k) => used.add('mode_' + k));
  C.ENDS.forEach((k) => used.add('ends_' + k));
  C.ENTRIES.forEach((k) => used.add('entry_' + k));
  ['system', 'light', 'dark'].forEach((k) => used.add('theme_' + k));
  ['needPlayers', 'needTwo', 'emptyTeam', 'badStart', 'twice', 'badTarget', 'badRounds', 'badRoundTotal', 'needAtLeast', 'emptyRound'].forEach((k) => used.add('err_' + k));
  ['recBestRound', 'recComeback', 'recClosest', 'recLongest'].forEach((k) => used.add(k));
  for (let i = 1; i <= 4; i++) used.add('pitch' + i);
  assert.deepEqual([...used].filter((k) => !(k in en)), [], 'strings that do not exist');
  assert.deepEqual(Object.keys(en).filter((k) => !used.has(k)), [], 'strings nobody uses');
});
