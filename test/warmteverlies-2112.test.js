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
test('per ruimte: sjabloon dekt het woonoppervlak, kamers warmer dan hal, woning kleiner dan som kamers', async () => {
  const { sjabloon, perRuimte } = await import('../src/lib/ruimtes.js');
  const inv = { type: 'tussen', bouwjaar: '1975-1991', m2: 120, lagen: 2 };
  const k = sjabloon(inv);
  assert.ok(Math.abs(k.reduce((s, x) => s + x.m2, 0) - 120) < 1);
  const r = perRuimte(inv, k);
  assert.ok(r.woning < r.somVertrekken);
  assert.ok(r.kw > 6 && r.kw < 11, `tussenwoning ${r.kw}`);
  const woon = r.ruimtes.find((x) => x.functie === 'woonkamer'); const hal = r.ruimtes.find((x) => x.functie === 'hal');
  assert.equal(woon.t, 22); assert.ok(woon.totaal / woon.m2 > hal.totaal / hal.m2);
  const { invoerSchoon } = await import('../worker/rapport/wpm-rapport.js');
  const s = invoerSchoon({ ...inv, ruimtes: [{ functie: 'woonkamer', m2: '30', gevel: '12,5' }, { functie: 'kelder', m2: 5 }] });
  assert.deepEqual(s.ruimtes, [{ functie: 'woonkamer', m2: 30, gevel: 12.5, glas: 0, dak: 0, vloer: 0, buren: 0, onverwarmd: 0 }]);
});

test('zakelijk afrekenen: bedrijfsgegevens worden opgeschoond, btw-nummer genormaliseerd', async () => {
  const { zakelijkSchoon } = await import('../worker/rapport/wpm-rapport.js');
  assert.equal(zakelijkSchoon({ bedrijf: 'x' }), null);
  const z = zakelijkSchoon({ bedrijf: 'Bouw <b>BV</b>', btwnr: 'nl 1234.56789 b01', postcode: '1234 ab', land: 'BE' });
  assert.equal(z.bedrijf.includes('<'), false);
  assert.equal(z.btwnr, 'NL123456789B01');
  assert.equal(z.postcode, '1234 AB');
  assert.equal(z.land, 'BE');
  assert.equal(zakelijkSchoon({ bedrijf: 'Firma', btwnr: 'GR123456789' }).btwnr, 'EL123456789');
  assert.equal(zakelijkSchoon({ bedrijf: 'Firma', btwnr: 'US12345' }).btwnr, undefined);
  const html = readFileSync(new URL('../src/assets/js/warmteverlies-rapport.js', import.meta.url), 'utf8');
  assert.match(html, /Btw verlegd/);
});
