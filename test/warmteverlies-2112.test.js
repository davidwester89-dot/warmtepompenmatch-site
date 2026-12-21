// Warmteverliesberekening (21-12-2026): vereenvoudigde ISSO 51-opbouw bij -10 °C, hele woning.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { warmteverlies, advies, geometrie } from '../src/lib/warmteverlies.js';

test('warmteverlies: nieuwbouw laag, oud en ongeïsoleerd hoog, na-isolatie scheelt', () => {
  const nieuw = warmteverlies({ type: 'vrijstaand', bouwjaar: 'vanaf2015', m2: 160, lagen: 2, glas: 'triple', ventilatie: 'd', kieren: 'dicht' });
  assert.ok(nieuw.wm2 > 20 && nieuw.wm2 < 40, `nieuwbouw ${nieuw.wm2}`);
  const oud = warmteverlies({ type: 'hoek', bouwjaar: 'voor1945', m2: 140, lagen: 3, glas: 'dubbel' });
  const iso = warmteverlies({ type: 'hoek', bouwjaar: 'voor1945', m2: 140, lagen: 3, glas: 'hrpp', iso: { gevel: 1, dak: 1, vloer: 1 } });
  assert.ok(oud.wm2 > 90, `oud ${oud.wm2}`);
  assert.ok(iso.kw < oud.kw / 1.8, 'na-isolatie');
  const jaren80 = warmteverlies({ type: 'tussen', bouwjaar: '1975-1991', m2: 120, lagen: 2 });
  assert.ok(jaren80.kw > 5 && jaren80.kw < 8, `jaren 80 ${jaren80.kw}`);
  assert.equal(advies(jaren80).hybride, 4);
});
test('warmteverlies: tussen-appartement zonder dak en vloer; eigen maten winnen', () => {
  const g = geometrie({ type: 'appartement', m2: 80 });
  assert.equal(g.dak, 0); assert.equal(g.vloer, 0);
  const r = warmteverlies({ type: 'tussen', bouwjaar: '1992-2005', m2: 100, opp: { dak: 10 } });
  assert.equal(r.geometrie.dak, 10);
  const warmer = warmteverlies({ type: 'tussen', bouwjaar: '1992-2005', m2: 100, binnen: 22 });
  assert.ok(warmer.kw > warmteverlies({ type: 'tussen', bouwjaar: '1992-2005', m2: 100 }).kw);
});
test('warmteverlies: pagina, script en kaart op /gidsen/', () => {
  const h = readFileSync('dist/warmteverliesberekening/index.html', 'utf8');
  assert.match(h, /id="wv-form"/);
  assert.match(h, /\/js\/warmteverlies\.js/);
  assert.match(readFileSync('dist/gidsen/index.html', 'utf8'), /href="\/warmteverliesberekening\/"/);
});
test('wpm-rapport worker: invoer schoon, betaald krijgt factuurnummer, bedrag moet kloppen', async () => {
  const { invoerSchoon, verwerk } = await import('../worker/rapport/wpm-rapport.js');
  assert.equal(invoerSchoon({ type: 'kasteel', bouwjaar: '1975-1991', m2: 100 }), null);
  const i = invoerSchoon({ type: 'tussen', bouwjaar: '1975-1991', m2: '120', glas: '<script>', opp: { dak: '', gevel: '50' } });
  assert.deepEqual([i.m2, i.glas, i.opp], [120, undefined, { gevel: 50 }]);
  const rij = { incl: 3900, status: 'open', test: 0 }; const upd = [];
  const DB = { prepare: (sql) => ({ bind: (...a) => ({ first: async () => (sql.includes('MAX(volg)') ? { n: 1 } : rij), run: async () => { upd.push([sql, a]); } }) }) };
  const k = 'a'.repeat(32);
  assert.equal(await verwerk({ DB }, { id: 'tr_abc123', status: 'paid', amount: { currency: 'EUR', value: '1.00' }, metadata: { rapport: k } }), false);
  assert.equal(await verwerk({ DB }, { id: 'tr_abc123', status: 'paid', method: 'ideal', amount: { currency: 'EUR', value: '39.00' }, metadata: { rapport: k } }), 'betaald');
  assert.match(upd[0][1][6], /^WPM-\d{4}-001$/);
});
