import { test } from 'node:test';
import assert from 'node:assert/strict';
import { uitPlattegrond, stapelTekeningen, sjabloon } from '../src/lib/ruimtes.js';
import worker, { ruimtesSchoon } from '../worker/offertecheck-worker.js';

const som = (l, k) => l.reduce((s, r) => s + r[k], 0);
const BEG = [['woonkamer', 31.9], ['keuken', 10.1], ['hal', 6.2], ['toilet', 1.3], ['onverwarmd', 2.1]].map(([functie, m2]) => ({ functie, m2, verdieping: 0 }));
const VERD = [['slaapkamer', 16], ['slaapkamer', 12.9], ['slaapkamer', 7.6], ['badkamer', 6.8], ['hal', 5.7]].map(([functie, m2]) => ({ functie, m2, verdieping: 1 }));

test('plattegrond: vloeren van de tekening, schil even groot als in het sjabloon', () => {
  const inv = { type: 'tussen', m2: 98.5, lagen: 2 };
  const k = uitPlattegrond(inv, [...BEG, ...VERD]); const s = sjabloon(inv);
  assert.equal(k.length, 9); // meterkast telt niet mee
  assert.ok(Math.abs(som(k, 'm2') - 98.5) < 0.2);
  for (const v of ['gevel', 'glas', 'dak', 'vloer', 'buren']) assert.ok(Math.abs(som(k, v) - som(s, v)) < som(s, v) * 0.04 + 0.3, v);
  assert.ok(k.filter((r) => r.laag === 0).every((r) => r.dak === 0) && k.filter((r) => r.laag === 1).every((r) => r.vloer === 0));
});
test('plattegrond: ontbrekende verdieping komt uit het sjabloon, twee losse begane-grondtekeningen worden gestapeld', () => {
  const k = uitPlattegrond({ type: 'hoek', m2: 100, lagen: 2 }, BEG);
  assert.ok(k.some((r) => r.laag === 1 && r.functie === 'badkamer'));
  const st = stapelTekeningen([BEG, VERD.map((r) => ({ ...r, verdieping: 0 }))]);
  assert.deepEqual([...new Set(st.map((r) => r.verdieping))], [0, 1]);
  assert.equal(uitPlattegrond({}, []), null);
  assert.equal(uitPlattegrond({ type: 'appartement' }, VERD).every((r) => r.laag === 0), true);
});
test('worker: uitkomst van het model wordt opgeschoond en geschatte maten kloppen met de buitenmaten', () => {
  assert.equal(ruimtesSchoon({ plattegrond: false, ruimtes: [] }), null);
  const r = ruimtesSchoon({ plattegrond: true, ruimtes: [{ functie: 'keuken', breedte_m: 2.6, lengte_m: 3.9, m2: null, bron: 'gelezen' }, { functie: '<b>', m2: 4 }, { functie: 'hal', m2: 9999 }] });
  assert.deepEqual(r, [{ functie: 'keuken', verdieping: 0, m2: 10.1, geschat: false }]);
  const g = ruimtesSchoon({ plattegrond: true, totaal_breedte_m: 6, totaal_lengte_m: 10, ruimtes: [{ functie: 'woonkamer', m2: 50, bron: 'geschat' }, { functie: 'hal', m2: 25, bron: 'geschat' }] });
  assert.equal(som(g, 'm2'), 60);
});
test('worker: /plattegrond weigert andere herkomst en andere bestanden, en geeft kamers terug', async () => {
  const teller = new Map();
  globalThis.caches = { default: { match: async (q) => teller.get(q.url)?.clone(), put: async (q, r) => { teller.set(q.url, r); } } };
  const env = { AI: { run: async () => ({ response: '```json\n{"plattegrond":true,"ruimtes":[{"functie":"slaapkamer","verdieping":1,"m2":12.5,"bron":"gelezen"}]}\n```' }) } };
  const vraag = (beeld, origin = 'https://warmtepompenmatch.nl') => worker.fetch(new Request('https://offertecheck.matchteller.workers.dev/plattegrond', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify({ beeld }) }), env);
  const goed = 'data:image/jpeg;base64,' + 'A'.repeat(600);
  assert.equal((await vraag(goed, 'https://elders.nl')).status, 403);
  assert.equal((await vraag('data:image/svg+xml;base64,' + 'A'.repeat(600))).status, 400);
  assert.deepEqual(await (await vraag(goed)).json(), { ok: true, ruimtes: [{ functie: 'slaapkamer', verdieping: 1, m2: 12.5, geschat: false }] });
  for (let i = 0; i < 11; i++) await vraag(goed);
  assert.equal((await vraag(goed)).status, 429);
});
