// Geluid, radiatoren, koellast en het pakket van vier rapporten (24-12-2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { geluid, compleet } from '../src/lib/geluid.js';
import { radiatoren, startKamers, afgifte, normVermogen, perMeter } from '../src/lib/radiatoren.js';
import { koellast } from '../src/lib/koellast.js';
import { geluidSecties, radiatorSecties, koellastSecties } from '../src/lib/rapport-secties.js';
import { PRIJZEN, RAPPORTEN } from '../src/lib/prijzen.js';
import worker, { PRIJZEN as WP, invoerSchoon, verwerk } from '../worker/rapport/wpm-rapport.js';

test('geluid: afstanden gelijk aan het voorbeeld van Omgevingsdienst Twente (60 dB incl. marge: 3,5 / 5 / 7 m)', () => {
  const g = geluid({ db: 57, soort: 'lw', plek: 'muur', afstand: 5 });
  assert.deepEqual(['vrij', 'muur', 'hoek'].map((k) => Math.round(g.minAfstand[k] * 2) / 2), [3.5, 5, 7]);
  assert.ok(Math.abs(geluid({ db: 48, soort: 'm1', plek: 'muur', afstand: 5 }).lw - 57) < 0.01, '48 dB op 1 m = 57 dB vermogen');
  assert.equal(geluid({ db: 57, plek: 'muur', afstand: 5.1 }).ok, true);
  assert.equal(geluid({ db: 57, plek: 'muur', afstand: 4.9 }).ok, false);
});
test('geluid: 45 dB overdag alleen met stille stand; scherm telt niet op het dak en niet bij het raam', () => {
  assert.equal(geluid({ db: 60, dbnacht: 55, plek: 'muur', afstand: 4 }).punten[0].grensDag, 45);
  assert.equal(geluid({ db: 60, plek: 'muur', afstand: 4 }).punten[0].grensDag, 40);
  assert.equal(geluid({ db: 60, scherm: true, hoogte: 'dak', plek: 'muur', afstand: 4 }).scherm, 0);
  const g = geluid({ db: 57, scherm: true, hoogte: 'grond', plek: 'muur', afstand: 4, raam: true, raamafstand: 4 });
  assert.equal(g.punten[0].scherm, 5); assert.equal(g.punten[1].scherm, 0); assert.equal(g.ok, false);
  assert.equal(compleet({ db: '57', afstand: '' }), false);
});
test('radiatoren: afgifte volgens EN 442 en laagste aanvoer klopt met de vraag', () => {
  const r = { type: 't22', h: 60, l: 100 };
  assert.equal(normVermogen(r), 1738); assert.ok(Math.abs(afgifte(r, 70, 20) - 1738) < 1);
  assert.ok(Math.abs(afgifte(r, 50, 20) / 1738 - 0.504) < 0.01);
  assert.equal(Math.round(perMeter('t22', 550)), 1616);
  const w = { type: 'tussen', bouwjaar: '1975-1991', m2: 120, lagen: 2, glas: 'hrpp', ventilatie: 'c', kieren: 'normaal' };
  const k = startKamers(w);
  assert.equal(radiatoren(w, k).oordeel, 'leeg', 'zonder maten geen uitkomst');
  const vol = (l) => radiatoren(w, k.map((x) => ({ ...x, radiatoren: [{ type: 't22', h: 60, l }] })));
  const klein = vol(100); const groot = vol(400);
  assert.ok(klein.aanvoer === null || klein.aanvoer > groot.aanvoer); assert.equal(klein.oordeel, 'hoog');
  for (const x of klein.kamers) assert.ok(x.ok55 === (x.lever[55] >= x.nodig * 0.999), x.naam);
});
test('koellast: west in de middag, buitenzonwering scheelt veel, vloerkoeling begrensd', () => {
  const k = (kant, zonwering = 'geen') => koellast({ bouwjaar: '1975-1991', glas: 'hrpp' }, [{ functie: 'woonkamer', m2: 35, ramen: [{ glas: 8, kant }], zonwering }]).kamers[0];
  assert.equal(k('w').uur, 16); assert.equal(k('o').uur, 9);
  assert.ok(k('w').wm2 > 50 && k('w').wm2 < 90, k('w').wm2);
  assert.ok(k('w', 'buiten').watt < k('w').watt * 0.5); assert.equal(k('w').metScreen, k('w', 'buiten').watt);
  assert.ok(k('n').watt < k('z').watt); assert.equal(k('w').vloerOk, false);
});
test('rapporten: geen NaN, undefined of ongefilterde invoer', () => {
  const g = geluidSecties(invoerSchoon({ db: '57', soort: 'lw', plek: 'hoek', afstand: '3', hoogte: 'dak' }, 'geluid'));
  const w = { type: 'hoek', bouwjaar: '1945-1974', m2: 110, lagen: 2 };
  const r = radiatorSecties(invoerSchoon({ ...w, kamers: startKamers(w).map((x, i) => ({ ...x, radiatoren: [[{ type: 'vloer' }], [{ type: 'watt', watt: 900 }], [{ type: 'k3', h: 60, l: 90 }]][i % 3] })) }, 'radiatoren'));
  const k = koellastSecties(invoerSchoon({ bouwjaar: 'voor1945', kamers: [{ functie: 'zolder', m2: 20, dak: true, personen: 0, ramen: [] }] }, 'koellast'));
  for (const h of [g, r, k]) assert.doesNotMatch(h, /NaN|undefined|null|Infinity/);
  assert.match(g, /niet de officiële berekening/); assert.match(k, /geen berekening volgens NEN 5067/);
});
test('worker: prijzen gelijk aan de site; invoer per rapport opgeschoond', () => {
  assert.deepEqual(WP, Object.fromEntries(Object.entries(PRIJZEN).map(([k, v]) => [k, v * 100])));
  assert.equal(invoerSchoon({ db: 57, soort: 'lw', plek: 'maan', afstand: 3 }, 'geluid'), null);
  assert.equal(invoerSchoon({ type: 'hoek', bouwjaar: 'voor1945', m2: 100, kamers: [{ functie: 'woonkamer', m2: 30, radiatoren: [{ type: 't22', h: 60, l: '' }] }] }, 'radiatoren'), null);
  assert.deepEqual(invoerSchoon({ bouwjaar: 'voor1945', kamers: [{ functie: 'slaapkamer', m2: 10, naam: '<script>', ramen: [{ kant: 'x', glas: 2 }] }] }, 'koellast').kamers, [{ functie: 'slaapkamer', m2: 10, zonwering: 'geen', dak: false, ramen: [] }]);
});
// Kleine nagebootste database: genoeg voor bestellen, betalen en het pakket.
function omgeving() {
  const rijen = [];
  const DB = { prepare: (sql) => ({ bind: (...a) => ({
    first: async () => {
      if (sql.includes('MAX(volg)')) return { n: rijen.filter((r) => r.volg).length + 1 };
      if (sql.includes('product = ?2')) return rijen.find((r) => r.pakket === a[0] && r.product === a[1]) || null;
      if (sql.includes('pakket = ?1')) return rijen.find((r) => r.sleutel === a[0] && r.pakket === a[0] && r.status === 'betaald') || null;
      return rijen.find((r) => r.sleutel === a[0]) || null;
    },
    all: async () => ({ results: rijen.filter((r) => r.pakket === a[0]) }),
    run: async () => {
      if (sql.startsWith('INSERT')) {
        const kol = sql.match(/\(([^)]+)\) VALUES/)[1].split(', '); const val = sql.match(/VALUES \(([^)]+)\)/)[1].split(', ');
        rijen.push({ status: 'open', ...Object.fromEntries(kol.map((k, i) => [k, val[i][0] === '?' ? a[val[i].slice(1) - 1] : val[i][0] === "'" ? val[i].slice(1, -1) : Number(val[i])])) });
      } else if (sql.includes("status = 'betaald', betaald_op")) Object.assign(rijen.find((r) => r.sleutel === a[0]), { status: 'betaald', betaald_op: a[1], volg: a[5], factuurnr: a[6] });
      else if (sql.includes('invoer = ?2')) { const r = rijen.find((x) => x.sleutel === a[0]); r.invoer = a[1]; r.pogingen += 1; }
    },
  }), first: async () => ({ waarde: 'a|b|c|d|e' }) }) };
  const vraag = async (pad, body) => { const r = await worker.fetch(new Request('https://x.dev' + pad, body ? { method: 'POST', body: JSON.stringify(body) } : {}), { DB, MOLLIE_KEY: 'live_x' }); return { s: r.status, j: await r.json() }; };
  return { rijen, DB, vraag };
}
test('worker: verkeerde prijs geweigerd; pakket betalen, andere rapporten maken, geen dubbele omzet', async () => {
  const { rijen, DB, vraag } = omgeving(); const echt = globalThis.fetch; let mollie;
  globalThis.fetch = async (u, o) => { mollie = JSON.parse(o.body); return Response.json({ id: 'tr_abc123', status: 'open', _links: { checkout: { href: 'https://www.mollie.com/checkout/x' } } }); };
  try {
    const geluidIn = { db: 57, soort: 'lw', plek: 'muur', afstand: 4 };
    const b = { product: 'geluid', invoer: geluidIn, email: 'a@b.nl', akkoord: true };
    assert.equal((await vraag('/bestel', { ...b, prijs: 100 })).j.fout, 'prijs');
    assert.equal((await vraag('/bestel', b)).j.fout, 'prijs', 'oude pagina zonder prijs');
    assert.equal((await vraag('/bestel', { ...b, prijs: PRIJZEN.geluid * 100 })).j.ok, true);
    assert.equal(mollie.amount.value, `${PRIJZEN.geluid}.00`); assert.match(mollie.redirectUrl, /\/rapport\/\?k=/);
    assert.equal((await vraag('/bestel', { ...b, pakket: true, prijs: PRIJZEN.pakket * 100 })).j.ok, true);
    const hoofd = rijen[1].sleutel;
    const koel = { sleutel: hoofd, product: 'koellast', invoer: { bouwjaar: 'voor1945', kamers: [{ functie: 'slaapkamer', m2: 10 }] } };
    assert.equal((await vraag('/pakket', koel)).s, 404, 'nog niet betaald');
    assert.equal(await verwerk({ DB }, { id: 'tr_abc123', status: 'paid', amount: { currency: 'EUR', value: `${PRIJZEN.pakket}.00` }, metadata: { rapport: hoofd } }), 'betaald');
    const k = await vraag('/pakket', koel); assert.equal(k.j.ok, true);
    assert.equal((await vraag('/pakket', { ...koel, sleutel: k.j.sleutel, product: 'radiatoren' })).s, 404, 'een kindrapport opent geen nieuw pakket');
    assert.equal((await vraag('/pakket', { ...koel, sleutel: rijen[0].sleutel })).s, 404, 'los rapport is geen pakket');
    for (let i = 0; i < 4; i++) assert.equal((await vraag('/pakket', koel)).j.sleutel, k.j.sleutel);
    assert.equal((await vraag('/pakket', koel)).j.fout, 'op');
    const kind = rijen.find((r) => r.sleutel === k.j.sleutel); assert.deepEqual([kind.incl, kind.geboekt, rijen.length], [0, 1, 3]);
    const st = (await vraag('/status/' + k.j.sleutel)).j; assert.equal(st.product, 'koellast'); assert.equal(st.pakket.sleutel, hoofd); assert.ok(!st.factuurnr);
  } finally { globalThis.fetch = echt; }
});
test('pagina\'s: gebouwd, prijs klopt, in sitemap; rapportpagina noindex; geen uitkomst in de HTML', () => {
  const sm = readFileSync('dist/sitemap.xml', 'utf8');
  for (const [k, r] of Object.entries(RAPPORTEN)) {
    const h = readFileSync(`dist${r.pad}index.html`, 'utf8');
    assert.ok(h.includes(`id="wv-prijs">€ ${PRIJZEN[k]} `), k); assert.ok(sm.includes(r.pad)); assert.match(h, /wpm-rapport\.matchteller/);
    for (const [k2, r2] of Object.entries(RAPPORTEN)) if (k2 !== k) assert.ok(h.includes(`href="${r2.pad}"`), `${k} linkt naar ${k2}`);
  }
  assert.match(readFileSync('dist/rapport/index.html', 'utf8'), /noindex/); assert.ok(!sm.includes('/rapport/'));
});
test('voorwaarden: versie op de pagina is de versie die de worker bij de bestelling vastlegt', () => {
  const h = readFileSync('dist/voorwaarden/index.html', 'utf8');
  const v = h.match(/Versie (\d+),/)[1];
  assert.ok(readFileSync('worker/rapport/wpm-rapport.js', 'utf8').includes(`voorwaarden v${v} + directe levering`));
  for (const p of Object.values(PRIJZEN)) assert.ok(h.includes(`€ ${p}`), String(p));
});
test('bevestigingsmail: rapportpagina mag mailsync aanroepen, bijlage en voorwaarden bestaan', () => {
  const blok = readFileSync('worker/rapport/mailsync-rapport.js', 'utf8');
  assert.match(blok, /factuurnr IS NOT NULL AND gemaild IS NULL/); // kindrapporten uit een pakket krijgen geen eigen mail
  const pdf = readFileSync(`dist/voorwaarden/${blok.match(/WR_AV = "([^"]+)"/)[1]}`);
  assert.equal(pdf.subarray(0, 4).toString(), '%PDF'); assert.ok(pdf.length < 600000);
  for (const p of ['rapport', 'warmteverliesberekening/rapport']) assert.match(readFileSync(`dist/${p}/index.html`, 'utf8'), /connect-src[^;]*mailsync\.matchteller/);
});
