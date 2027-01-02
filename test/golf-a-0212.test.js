// WPM Golf A (push wo 2-12-2026, vervroegd van di 8-12 op verzoek Dave): title/meta/H1 + prijsblok 'wat zit erin' op lucht-lucht-kosten en beste-hybride,
// /blog/ toont de nieuwe kaarten. PICTO_UPD-regexlift uit build.mjs met vaste vloer 30-11 (VAST_1130_PADEN).
// L7: dateModified = zichtbare bijgewerkt-regel = lastmod = 2026-12-02 op de twee posts en hub /blog/; rest ongewijzigd.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GOLFA_UPD, GOLFA_PADEN, LW_PADEN, VAST_1130, VAST_1130_PADEN, OFFERTE_PADEN } from '../src/pages.mjs';
import { TAAL0201_TEST, ISDE27B_TEST, TAAL31_TEST, TAAL30_TEST, TAAL29_TEST, TAAL28_TEST, ADVIES27_TEST, NACHT27_TEST, ZOEK26_TEST, TAAL27_TEST, TAAL25_TEST, WV24_TEST, TAAL24_TEST, TAAL23_TEST, TAAL22_TEST, ZOEK21_TEST, WVLINK_TEST, TH18_TEST, BU15_TEST, PB9_TEST, PB8_TEST, OFFERTEKNOP_TEST, GOLFA_PADEN as HELPER_PADEN, VS2_PADEN, VS2_NIEUW, DR_PADEN_TEST, NOOT_PADEN_TEST, VERBETER_TEST, AUTEUR_TEST , ZUSLINK_TEST , TAAL14_TEST , ZOEK20_TEST } from './nuchter-datums-helper.mjs';
import { VS3 } from '../src/vs-reeks.mjs';
const VERBETER_NIEUW = [...VS3.map((x) => `/vergelijken/${x.slug}/`), '/contact/']; // verbeterplan 6-12
import { buildLive } from './helpers.js';

buildLive();
const lees = (p) => readFileSync(`dist${p}index.html`, 'utf8');
const sm = () => readFileSync('dist/sitemap.xml', 'utf8');
const lastmod = (p) => sm().match(new RegExp(`<loc>https://warmtepompenmatch\\.nl${p.replace(/[/.]/g, '\\$&')}</loc><lastmod>([^<]+)</lastmod>`))?.[1];
const title = (h) => h.match(/<title>([^<]+)<\/title>/)[1].replace(/&amp;/g, '&');
const meta = (h) => h.match(/<meta name="description" content="([^"]+)"/)[1];
const LL = '/blog/lucht-lucht-warmtepomp-kosten/';
const HY = '/blog/beste-hybride-warmtepomp/';
const ISDE27 = new Set(['/blog/beste-hybride-warmtepomp/', '/blog/warmtepomp-huren-of-kopen/', '/blog/warmtepomp-offerte-vergelijken/', '/hybride-warmtepomp-kosten/', '/isde-subsidie-warmtepomp-2026/', '/warmtepomp-kosten/', '/warmtepomp-terugverdientijd/', '/terugverdientijd-berekenen/' /* NextEnergy weg 3-12 */]); // prijzencheck 3-12: ISDE 2027 definitief (latere bodywijziging gaat voor)

const zonderEcta = (h) => h.replace(/<aside class="ecta[^"]*"[^>]*data-ecta="[AC]"[^>]*>[\s\S]*?<\/aside>/g, ''); // Huisassist in E-CTA A/C sinds 2-12

test('Golf A L7: twee posts en /blog/ dragen 2026-12-02 overal; set gelijk aan helper', () => {
  assert.equal(GOLFA_UPD, '2026-12-02');
  assert.deepEqual([...GOLFA_PADEN].sort(), [...HELPER_PADEN].sort());
  for (const p of GOLFA_PADEN) {
    const h = lees(p);
    const d = TAAL0201_TEST.has(p) ? '2027-01-02' /* taalronde 2-1 */ : ISDE27B_TEST.has(p) ? '2027-01-01' /* ISDE 2027 doorgerekend */ : TAAL31_TEST.has(p) ? '2026-12-31' : TAAL30_TEST.has(p) ? '2026-12-30' : TAAL29_TEST.has(p) ? '2026-12-29' /* blogs top 4 29-12 */ : TAAL28_TEST.has(p) ? '2026-12-28' /* taalronde 28-12 */ : ADVIES27_TEST(p) || NACHT27_TEST.has(p) ? '2026-12-27' /* nachtrun Weheat 27-12 */ : ZOEK26_TEST.has(p) ? '2026-12-26' /* zoekronde 26-12 */ : TAAL25_TEST.has(p) ? '2026-12-25' : (TAAL24_TEST.has(p) || WV24_TEST.has(p)) ? '2026-12-24' : TAAL23_TEST.has(p) ? '2026-12-23' : TAAL22_TEST.has(p) ? '2026-12-22' /* taalronde 22-12 */ : (WVLINK_TEST.has(p) || ZOEK21_TEST.has(p)) ? '2026-12-21' /* links warmteverliesberekening + zoekronde 21-12 */ : ZOEK20_TEST.has(p) ? '2026-12-20' /* zoekronde 20-12 */ : TH18_TEST.has(p) ? '2026-12-18' : BU15_TEST.has(p) ? '2026-12-15' /* blogs top 4 15-12 */ : TAAL14_TEST.has(p) ? '2026-12-14' /* taalronde 14-12 */ : ZUSLINK_TEST.has(p) ? '2026-12-10' /* kruislinks 10-12 */ : PB9_TEST.has(p) ? '2026-12-09' /* partnerblog Huisassist 9-12 */ : PB8_TEST.has(p) ? '2026-12-08' /* partnerblog Remeha 8-12 */ : OFFERTEKNOP_TEST.has(p) ? '2026-12-07' /* offerteknop 7-12 */ : VERBETER_TEST.has(p) ? '2026-12-06' /* verbeterplan 6-12 */ : p === '/blog/' || p === '/' ? '2026-12-05' /* prijsstudie 5-12 */ : ISDE27.has(p) ? '2026-12-03' : GOLFA_UPD; // /blog/: partnerblog 3-12
    assert.equal(lastmod(p), d, p);
    assert.match(h, new RegExp(`"dateModified": ?"${d}"`), p);
    assert.match(h, new RegExp(`bijgewerkt (op )?<time datetime="${d}">`, 'i'), p);
  }
});

const DEEPLINK = new Set(['/merken/', '/merken/remeha/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/remeha-vs-nefit-bosch/', '/vergelijken/remeha-vs-vaillant/', '/warmtepomp-keuzehulp/']); // partnerlinks naar productpagina 3-12
test('Golf A: alleen Golf A + lucht-water + vier vs-pagina\'s met inlinks (2-12) op 2-12; niets later; keuzehulp niet getild', () => {
  const op = [...sm().matchAll(/<loc>https:\/\/warmtepompenmatch\.nl([^<]*)<\/loc><lastmod>2026-12-02<\/lastmod>/g)].map((m) => m[1]).sort();
  assert.deepEqual(op, [...new Set([...GOLFA_PADEN, ...LW_PADEN, ...VS2_PADEN, ...VS2_NIEUW, ...DR_PADEN_TEST, ...NOOT_PADEN_TEST])].filter((x) => x !== '/' && x !== '/blog/' && !ISDE27.has(x) && !DEEPLINK.has(x) && !OFFERTE_PADEN.has(x) && x !== '/vergelijken/' /* logo × logo 5-12 */ && !VERBETER_TEST.has(x) /* verbeterplan 6-12 */ && !AUTEUR_TEST.has(x) /* auteursnamen 6-12 */ && !TAAL0201_TEST.has(x) && !ISDE27B_TEST.has(x) /* ISDE 2027 1-1 */).sort()); // '/' en '/privacy/': 3-12 (Partnerlink-label weg)
  assert.deepEqual([...sm().matchAll(/<loc>https:\/\/warmtepompenmatch\.nl([^<]*)<\/loc><lastmod>2026-12-(?:0[3-9]|[12]\d|3[01])<\/lastmod>/g)]
    .map((m) => m[1]).filter((p) => !ADVIES27_TEST(p)).sort(), ['/geluidsberekening-warmtepomp/', '/radiator-vermogen-berekenen/', '/koelvermogen-berekenen/' /* drie rapporten 24-12 */, '/', '/blog/', '/blog/beste-all-electric-warmtepomp/' /* zoekronde 21-12 */, '/blog/beste-hybride-warmtepomp/', '/blog/warmtepomp-onderhoud-kosten/' /* blogs top 4 25-12 */, '/blog/stilste-warmtepomp/' /* blogs top 4 29-12 */, '/blog/weheat-warmtepomp/' /* nachtrun 27-12 */, '/blog/dewarmte-warmtepomp-geluid/' /* gesponsord 4-12 */, '/blog/energiecontract-warmtepomp/', '/blog/hybride-cv-ketel-kosten/', '/blog/vaillant-hybride-warmtepomp/' /* hybride-posts 4-12 */, '/blog/warmtepomp-prijzen-per-merk-2027/' /* prijsstudie 5-12 */, '/blog/remeha-elga-ace/' /* partnerblog 8-12 */, '/blog/huisassist-warmtepomp-offertes/' /* partnerblog 9-12 */, '/blog/cv-ketel-huren-of-kopen/' /* nachtrun 10-12 */, '/blog/warmtepomp-zonder-buitenunit/' /* blogs top 4 15-12 */, '/blog/daikin-thermostaat-warmtepomp/' /* blogs top 4 18-12 */, '/warmtepomp-offerte-check/' /* offertecheck 5-12 */, '/vergelijken/' /* logo × logo 5-12 */, '/blog/warmtepomp-huren-of-kopen/', '/blog/warmtepompboiler-kosten/' /* nachtrun 4-12 */, '/blog/warmtepomp-offerte-vergelijken/', '/gidsen/', '/hybride-warmtepomp-kosten/', '/isde-subsidie-berekenen/', '/isde-subsidie-warmtepomp-2026/', '/privacy/', '/terugverdientijd-berekenen/', '/warmtepomp-geluid/', '/warmtepomp-kosten/', '/warmtepomp-terugverdientijd/', '/warmteverliesberekening/' /* rekentool 21-12 */, ...DEEPLINK, ...OFFERTE_PADEN, ...VERBETER_TEST, ...VERBETER_NIEUW, ...AUTEUR_TEST /* auteursnamen 6-12 */, ...OFFERTEKNOP_TEST /* offerteknop 7-12 */].filter((x, i, a) => a.indexOf(x) === i && !ADVIES27_TEST(x) && !TAAL0201_TEST.has(x) && !ISDE27B_TEST.has(x) /* ISDE 2027 1-1 */).sort()); // + offertemodule aan (Slimster) 3-12 // deeplinks 3-12; geluid: spellingcheck 3-12; overige: ISDE 2027 definitief (prijzencheck 3-12)
  assert.equal(lastmod('/warmtepomp-keuzehulp/'), '2027-01-01'); // ISDE 2027 1-1 (js/lib/kosten.js); daarvoor jaarwissel 2027 31-12 (js/lib/merken.js: Nefit/Remeha 2027-prijzen); daarvoor vervolgvraag en resultaat per mail 27-12; daarvoor taalronde 21-12 (js/lib/merken.js, komma Nefit Bosch); daarvoor Huisassist-deeplink in de client (3-12)
  assert.equal(lastmod('/'), '2027-01-01'); // ISDE 2027 1-1; daarvoor jaarwissel 2027 31-12 (merken.js client-side); daarvoor blogs top 4 29-12; daarvoor taalronde 28-12; daarvoor nachtrun Weheat 27-12 (was: blogs top 4 25-12 (was: Semrush-ronde 22-12 (was: zoekronde 21-12 (was: blogs top 4 18-12 (was: blogs top 4 15-12 (was: taalronde 14-12 (was: nachtrun cv-ketel huren of kopen 10-12 (was: partnerblog Huisassist 9-12 (was: Remeha 8-12) (was: verbeterplan 6-12)
});

test('PICTO_UPD-lift weg: vaste vloer 30-11 houdt vier pagina\'s op hun live datum', () => {
  assert.doesNotMatch(readFileSync('build.mjs', 'utf8'), /PICTO_UPD/);
  assert.equal(VAST_1130, '2026-11-30');
  for (const p of VAST_1130_PADEN) assert.equal(lastmod(p), TAAL0201_TEST.has(p) ? '2027-01-02' : ISDE27B_TEST.has(p) ? '2027-01-01' /* ISDE 2027 doorgerekend */ : TAAL31_TEST.has(p) ? '2026-12-31' : TAAL30_TEST.has(p) ? '2026-12-30' : TAAL29_TEST.has(p) ? '2026-12-29' : TAAL28_TEST.has(p) ? '2026-12-28' : ADVIES27_TEST(p) || TAAL27_TEST.has(p) ? '2026-12-27' : TAAL25_TEST.has(p) ? '2026-12-25' : TAAL24_TEST.has(p) ? '2026-12-24' : TAAL23_TEST.has(p) ? '2026-12-23' : TAAL22_TEST.has(p) ? '2026-12-22' /* Semrush-ronde 22-12 */ : TAAL14_TEST.has(p) ? '2026-12-14' /* taalronde 14-12 */ : ZUSLINK_TEST.has(p) ? '2026-12-10' /* kruislinks 10-12 */ : PB9_TEST.has(p) ? '2026-12-09' /* partnerblog Huisassist 9-12 */ : OFFERTEKNOP_TEST.has(p) ? '2026-12-07' /* offerteknop 7-12 */ : (VERBETER_TEST.has(p) || AUTEUR_TEST.has(p)) ? '2026-12-06' /* verbeterplan / auteursnamen 6-12 */ : p === '/blog/warmtepompboiler-kosten/' ? '2026-12-04' /* nachtrun 4-12 */ : ISDE27.has(p) || OFFERTE_PADEN.has(p) ? '2026-12-03' : DR_PADEN_TEST.has(p) ? '2026-12-02' : '2026-11-30', p); // /over/: design 2-12
});

test('Golf A title/meta/H1: lengtes en exacte teksten', () => {
  const ll = lees(LL), hy = lees(HY);
  assert.equal(title(ll), 'Luchtwarmtepomp kosten 2027: lucht-lucht warmtepomp prijs'); // verbeterplan 6-12: 'prijs' in title en H1
  assert.match(ll, /<h1>Lucht-lucht warmtepomp: prijs en kosten in 2027<\/h1>/);
  assert.equal(title(hy), 'Beste hybride warmtepomp 2027: vergelijking en keuzehulp');
  assert.match(hy, /<h1>De beste hybride warmtepomp van 2027<\/h1>/);
  for (const h of [ll, hy]) {
    assert.ok(title(h).length <= 60, title(h));
    assert.ok(meta(h).length >= 120 && meta(h).length <= 155, meta(h));
    assert.equal((h.match(/<h1\b/g) || []).length, 1);
  }
  // 'Inclusief installatie' zou onwaar zijn: de bronprijzen zijn aanschafbedragen.
  assert.doesNotMatch(meta(ll), /inclusief installatie/i);
  // /blog/ toont de nieuwe titels en meta.
  const b = lees('/blog/');
  assert.ok(b.includes('Lucht-lucht warmtepomp: prijs en kosten in 2027') && b.includes('De beste hybride warmtepomp van 2027'));
});

test('Golf A prijsblok: prijstabel bovenaan en wel/niet-tabel, geen partnerlinks', () => {
  const ll = lees(LL), hy = lees(HY);
  const pos = (h, s) => h.indexOf(s);
  assert.ok(pos(ll, '>Prijs per aantal binnenunits</h2>') > 0 && pos(ll, '>Prijs per aantal binnenunits</h2>') < pos(ll, '>Wat is een lucht-luchtwarmtepomp?</h2>'), 'prijstabel boven de uitleg');
  assert.ok(pos(ll, '>Wat zit er wel en niet in de prijs?</h2>') > 0);
  assert.ok(pos(hy, '>Prijs in 2027: wat zit erin en wat niet?</h2>') > 0 && pos(hy, '>Prijs in 2027: wat zit erin en wat niet?</h2>') < pos(hy, '>Waar beoordeel je een hybride warmtepomp op?</h2>'));
  for (const s of ['€ 5.289', '€ 4.991', '€ 3.154', '€ 8.300', 'Niet vermeld']) assert.ok(hy.includes(s), s);
  assert.equal((hy.match(/€ 5\.289/g) || []).length, 1, 'fabrikantprijzen alleen in de tabel');
  assert.match(hy, /href="https:\/\/www\.eigenhuis\.nl\/kennisbank\/wat-kost-een-warmtepomp-5016"/);
  for (const h of [ll, hy]) assert.doesNotMatch(zonderEcta(h), /rel="[^"]*sponsored/); // E-CTA-blok (Huisassist, 2-12) telt niet als prijsblok
});
