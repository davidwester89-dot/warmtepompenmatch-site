// Resultaat per e-mail (27-12-2026): inhoud, PDF, invoercontrole en opslag van worker/wpm-resultaat.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker, { maakInhoud, maakPdf } from '../worker/wpm-resultaat.js';
import { zonAdvies, ZON, RESULTAAT_WORKER, RESULTAAT_AAN } from '../src/lib/vervolg.js';
import { MERKPAGINA } from '../src/lib/offertecheck.js';
import { existsSync } from 'node:fs';

const ANTW = { woning: 'tussen', bouwjaar: '1975', isolatie: 'matig', budget: '10', gas: '1500', voorkeur: 'weetniet' };
const env = (rij = { totaal: 0, adres: 0 }) => {
  const e = { log: [], mails: [], ZOUT: 'test', RL: { limit: async () => ({ success: true }) } };
  e.DB = { prepare: (sql) => ({ bind: (...w) => ({ first: async () => rij, run: async () => { e.log.push([sql, w]); return {}; } }) }) };
  e.MAIL = { fetch: async (u, o) => { e.mails.push(JSON.parse(o.body)); return new Response('{"ok":true}'); } };
  return e;
};
const vraag = (body, origin = 'https://warmtepompenmatch.nl') => new Request('https://w.test/', { method: 'POST', headers: { origin }, body: JSON.stringify(body) });

test('inhoud: keuzehulp en offertecheck, onbekende waarden geven null', () => {
  const k = maakInhoud({ soort: 'keuzehulp', antwoorden: ANTW, zon: 'panelen' });
  assert.match(k.knop.url, /woning=tussen.*zon=panelen/);
  assert.equal(k.offerte, 'https://warmtepompenmatch.nl/offerte/?m=hybride');
  const o = maakInhoud({ soort: 'offertecheck', type: 'hybride', prijs: 8950, kw: 5, model: 'Intergas Xtend 5 kW', posten: ['isde', 'verzonnen'] });
  assert.ok(o.knop.url.includes('posten=isde') && !o.knop.url.includes('verzonnen'));
  assert.equal(maakInhoud({ soort: 'keuzehulp', antwoorden: { ...ANTW, woning: '<b>x</b>' } }), null);
  assert.equal(maakInhoud({ soort: 'keuzehulp', antwoorden: { ...ANTW, woning: 'constructor' } }), null);
  assert.equal(maakInhoud({ soort: 'offertecheck', type: 'toString', prijs: 9000 }), null);
  assert.equal(maakInhoud({ soort: 'offertecheck', type: 'hybride', prijs: 'x' }), null);
});

test('pdf: geldige kop, xref klopt en geen onbekende tekens', () => {
  for (const d of [{ soort: 'keuzehulp', antwoorden: ANTW, zon: 'beide' }, { soort: 'offertecheck', type: 'bodem', prijs: 31000 }]) {
    const inhoud = maakInhoud(d); const s = Buffer.from(maakPdf(inhoud)).toString('latin1');
    assert.ok(s.startsWith('%PDF-1.4'));
    assert.equal(s.slice(Number(s.match(/startxref\n(\d+)/)[1])).slice(0, 4), 'xref');
    assert.doesNotMatch(JSON.stringify(inhoud.pdf), /[^\u0000-\u00ff€‘’“”•–]/);
  }
});

test('worker: zonder herinnering geen adres of link in de database, met herinnering wel', async () => {
  const e = env(); const r = await worker.fetch(vraag({ soort: 'keuzehulp', antwoorden: ANTW, email: 'Test@Voorbeeld.nl' }), e);
  assert.equal(r.status, 200); assert.equal(e.mails[0].aan, 'test@voorbeeld.nl'); assert.equal(e.mails[0].pdfNaam, 'warmtepompadvies.pdf');
  assert.ok(!JSON.stringify(e.log).includes('voorbeeld.nl')); assert.ok(!e.mails[0].na.join().includes('/stop'));
  const h = env(); await worker.fetch(vraag({ soort: 'keuzehulp', antwoorden: ANTW, email: 'test@voorbeeld.nl', herinner: true }), h);
  assert.ok(h.log[0][1].includes('test@voorbeeld.nl')); assert.match(h.mails[0].na.join(), /\/stop\?c=[0-9a-f]{32}/);
});

test('worker: herkomst, honeypot, limiet, fout adres en mislukte mail', async () => {
  const d = { soort: 'keuzehulp', antwoorden: ANTW, email: 'test@voorbeeld.nl' };
  assert.equal((await worker.fetch(vraag(d, 'https://anders.nl'), env())).status, 403);
  const e = env(); assert.equal((await worker.fetch(vraag({ ...d, website: 'x' }), e)).status, 200); assert.equal(e.mails.length, 0);
  assert.equal((await worker.fetch(vraag(d), env({ totaal: 3, adres: 3 }))).status, 429);
  assert.equal((await worker.fetch(vraag({ ...d, email: 'a@b.nl,c@d.nl' }), env())).status, 422);
  const f = env(); f.MAIL.fetch = async () => new Response('{}', { status: 502 });
  assert.equal((await worker.fetch(vraag(d), f)).status, 502); assert.equal(f.log.length, 0);
});

test('site: vervolgvraag, CSP en merkpagina\'s in de offertecheck', () => {
  for (const [v] of ZON) assert.ok(zonAdvies(v, 1800).links.length);
  assert.equal(zonAdvies('x', 1), null);
  for (const p of ['warmtepomp-keuzehulp', 'warmtepomp-offerte-check']) assert.equal(readFileSync(`dist/${p}/index.html`, 'utf8').includes(RESULTAAT_WORKER), RESULTAAT_AAN, p);
  for (const p of Object.values(MERKPAGINA)) assert.ok(existsSync(`dist${p}index.html`), p);
});
