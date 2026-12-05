// Offertecheck warmtepomp (5-12-2026): uitlezen, prijsoordeel en ISDE komen uit vaste cijfers, niet uit de AI.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { leesOfferte, beoordeel, anonimiseer, MODELLEN } from '../src/lib/offertecheck.js';

test('offertecheck: leest model, prijs en posten; oordeel en ISDE uit meldcode', () => {
  const r = leesOfferte('Levering en installatie Remeha Elga Ace 4 kW hybride. Montage buitenunit op muursteun, elektra, inregelen. Totaal € 6.950 incl. btw');
  assert.equal(r.model.model, 'Elga Ace 4 kW');
  assert.equal(r.prijs, 6950);
  assert.equal(r.type, 'hybride');
  const b = beoordeel({ ...r, eerste: true });
  assert.equal(b.oordeel.id, 'normaal');
  assert.deepEqual([b.isde.k2026, b.isde.k2027], [1700, 1385]);
  assert.equal(b.vragen.length, 5);
});
test('offertecheck: anonimiseert e-mail, telefoon, postcode en IBAN', () => {
  const t = anonimiseer('jan@voorbeeld.nl 06-12345678 1823 AB NL91 ABNA 0417 1643 00 Dorpsstraat 12');
  assert.doesNotMatch(t, /jan@|0612|1823 AB|ABNA|Dorpsstraat 12/);
});
test('offertecheck: modellen gelijk aan de prijsstudie', () => {
  const md = readFileSync('content/blog/2026-12-05-warmtepomp-prijzen-per-merk-2027.md', 'utf8');
  for (const m of MODELLEN) assert.match(md, new RegExp(`€ ${m.excl.toLocaleString('nl-NL').replace('.', '\\.')} \\| € [\\d.]+ \\| € ${m.isde26.toLocaleString('nl-NL').replace('.', '\\.')} \\| € ${m.isde27.toLocaleString('nl-NL').replace('.', '\\.')}`), `${m.model}`);
});
test('offertecheck: pagina met AI-melding, worker alleen in CSP van deze pagina', () => {
  const h = readFileSync('dist/warmtepomp-offerte-check/index.html', 'utf8');
  assert.match(h, /Deze check gebruikt AI/);
  assert.match(h, /offertecheck\.matchteller\.workers\.dev/);
  assert.doesNotMatch(readFileSync('dist/index.html', 'utf8'), /offertecheck\.matchteller/);
});
