// Zoekronde 26-12-2026: terugverdientijd per woningtype en lijstprijzen per merk komen uit bestaande data op de site.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildLive } from './helpers.js';

buildLive();
const lees = (p) => readFileSync(`dist${p}index.html`, 'utf8');

test('terugverdientijd: title, H1 en tabel per woningtype', () => {
  const h = lees('/warmtepomp-terugverdientijd/');
  assert.match(h, /<title>Terugverdientijd warmtepomp: hybride en all-electric<\/title>/);
  assert.match(h, /<h1>Terugverdientijd warmtepomp: hoe snel verdien je hem terug\?<\/h1>/);
  // Netto € 4.445 (ISDE 2027, sinds 1-1-2027; was € 4.075) gedeeld door de besparing van Milieu Centraal.
  for (const [woning, besparing] of [['Tussenwoning', [480, 420, 250]], ['Hoekwoning', [590, 520, 330]], ['2-onder-1-kapwoning', [680, 610, 390]]]) {
    const rij = h.match(new RegExp(`<th scope="row">${woning}</th>(.*?)</tr>`))[1];
    assert.deepEqual([...rij.matchAll(/>([\d,]+) jaar</g)].map((m) => m[1]), besparing.map((b) => (4445 / b).toFixed(1).replace('.', ',')), woning);
  }
});

test('hybride kosten: lijstprijzen gelijk aan de prijsstudie per merk', () => {
  const h = lees('/hybride-warmtepomp-kosten/');
  const studie = lees('/blog/warmtepomp-prijzen-per-merk-2027/');
  const tabel = h.match(/Lijstprijzen van hybride warmtepompen per merk<\/caption>.*?<\/table>/s)[0];
  const bedragen = tabel.match(/€ \d+\.\d{3}/g);
  assert.equal(bedragen.length, 14);
  for (const b of bedragen) assert.ok(studie.includes(b), b);
});

test('cv-ketel huren: vragen uit Search Console staan in de FAQ en in het schema', () => {
  const h = lees('/blog/cv-ketel-huren-of-kopen/');
  const faq = JSON.parse([...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => m[1]).find((x) => x.includes('"FAQPage"')));
  const vragen = (faq['@graph'] || [faq]).flatMap((x) => x.mainEntity || []).map((x) => x.name);
  for (const v of ['Hoe werkt het huren van een cv-ketel?', 'Wat zijn de contractvoorwaarden bij het huren van een cv-ketel?', 'Kun je een hybride cv-ketel huren?']) assert.ok(vragen.includes(v), v);
});
