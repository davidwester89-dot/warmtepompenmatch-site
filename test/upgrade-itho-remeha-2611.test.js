import { peerst } from '../src/parts.mjs';
import { TAAL0201_TEST, ISDE27B_TEST, JAAR27_TEST, TAAL31_TEST, TAAL30_TEST, TAAL29_TEST, TAAL28_TEST, ADVIES27_TEST, NACHT27_TEST, TAAL27_TEST, ZOEK26_TEST, TAAL26_TEST, TAAL25_TEST, WV24_TEST, TAAL24_TEST, TAAL23_TEST, TAAL22_TEST, WV21_TEST, WVLINK_TEST, ZOEK21_TEST, TAAL21_TEST, ZOEK20_TEST, TAAL20_TEST, TAAL19_TEST, TH18_TEST, BU15_TEST, PB9_TEST, PB8_TEST, VERBETER_TEST, AUTEUR_TEST, OFFERTEKNOP_TEST , ZUSLINK_TEST , TAAL14_TEST } from './nuchter-datums-helper.mjs';
import { VS3 } from '../src/vs-reeks.mjs';
const VERBETER_NIEUW = new Set([...VS3.map((x) => `/vergelijken/${x.slug}/`), '/contact/']);
// Upgrade positie 8–20, batch 1 (upgradelijst E-CTA-1 17-11; bouw 19-11, push 26-11): /merken/itho-daalderop/ en /merken/remeha/.
// Controleert: title/meta (Itho-title ongewijzigd), prijs-H2's met alleen bronbedragen uit de eigen prijslijst van het merk,
// Amber 120 in het modelblok, propaanblok Remeha, FAQ (+ FAQPage), interne links, geen merkknop (WPM heeft geen betaalde partner),
// L7 alleen op deze twee pagina's (2026-11-26, hub /merken/ niet gelift), ranglijst en clientmodule merken.js ongewijzigd.
import { zonderSubid } from '../src/subid-per-pagina.mjs';
import { test } from 'node:test';
import { OFFERTE_PADEN } from '../src/pages.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { MERKEN, FEATURES } from '../src/lib/merken.js';
import { ranglijst } from '../src/lib/checklist.js';
import { PARTNERLINKS, GROENPAND_TT_URL, groenpandRemehaKnop } from '../src/lib/partnerlinks.js';
import { UPGRADE_UPD, UPGRADE_PADEN } from '../src/pages.mjs';
import { UPGRADE_PADEN as HELPER_PADEN, revisieDatum } from './nuchter-datums-helper.mjs';
const ISDE27 = ['/blog/beste-hybride-warmtepomp/', '/blog/warmtepomp-huren-of-kopen/', '/blog/warmtepomp-offerte-vergelijken/', '/hybride-warmtepomp-kosten/', '/isde-subsidie-warmtepomp-2026/', '/warmtepomp-kosten/', '/warmtepomp-terugverdientijd/', '/terugverdientijd-berekenen/' /* NextEnergy weg 3-12 */]; // prijzencheck 3-12: ISDE 2027 definitief

execSync('node build.mjs', { env: { ...process.env, BASE: '', PREVIEW: '' }, stdio: 'ignore' });
const lees = (p) => zonderSubid(readFileSync(`dist${p}index.html`, 'utf8'));
const meta = (h, n) => (h.match(new RegExp(`<meta name="${n}" content="([^"]*)"`)) || [])[1];
const title = (h) => (h.match(/<title>([^<]*)<\/title>/) || [])[1];
const IT = '/merken/itho-daalderop/'; const RM = '/merken/remeha/';

test('upgrade: title en meta', () => {
  const it = lees(IT); const rm = lees(RM);
  assert.equal(title(it), 'Itho Daalderop warmtepomp prijs 2027: Amber 65, 95, 120', 'Itho-title op zoekvraag prijs (nachtrun 1-1-2027)');
  assert.ok(title(it).length <= 60);
  assert.equal(title(rm), 'Remeha warmtepomp prijslijst 2027: vanaf € 3.154 excl. btw' /* jaarwissel 31-12 */);
  assert.ok(title(rm).length <= 60);
  for (const h of [it, rm]) assert.ok(meta(h, 'description').length <= 155, meta(h, 'description'));
  assert.match(meta(it, 'description'), /^Itho Daalderop warmtepomp prijs 2027: .*€ 4\.991.*€ 6\.777/);
  assert.match(meta(rm, 'description'), /^Remeha prijslijst 2027: /);
});

test('upgrade: prijs-H2 met alleen bronbedragen en bron', () => {
  const it = lees(IT); const rm = lees(RM);
  assert.match(it, /<h2 id="prijslijst">Itho Daalderop prijslijst 2027<\/h2>[\s\S]*€ 4\.991[\s\S]*€ 5\.726[\s\S]*€ 6\.777[\s\S]*Prijslijst%20IDNL_WEB\.pdf/);
  assert.match(rm, /<h2 id="prijslijst">Remeha prijslijst 2027<\/h2>[\s\S]*€ 3\.154[\s\S]*€ 4\.038[\s\S]*€ 4\.834[\s\S]*€ 5\.477[\s\S]*Confida 10 met buitendeel Confida MB 400-4 \(propaan\), 4 kW[\s\S]*€ 4\.010[\s\S]*product-prijslijst/);
  // Geen andere eurobedragen in de prijsblokken dan die uit de prijslijsten plus de bestaande Milieu Centraal-gemiddelden.
  const blok = (h, kop) => h.slice(h.indexOf(kop), h.indexOf('<h2>Checklist'));
  const bedr = (s) => [...new Set([...s.matchAll(/€ [\d.]+/g)].map((m) => m[0]))].sort();
  assert.deepEqual(bedr(blok(it, '<h2 id="prijslijst">Itho Daalderop prijslijst 2027')), ['€ 12.000', '€ 6.200', '€ 4.991', '€ 5.726', '€ 6.777', '€ 6.039', '€ 6.928', '€ 8.200', '€ 1.755', '€ 1.995', '€ 2.235', '€ 4.284', '€ 4.933', '€ 5.965', '€ 1.740', '€ 2.066', '€ 183', '€ 4.996', '€ 7.441', '€ 10.084'].sort());
  assert.deepEqual(bedr(blok(rm, '<h2 id="prijslijst">Remeha prijslijst 2027')), ['€ 12.000', '€ 3.154', '€ 4.010', '€ 4.038', '€ 4.834', '€ 5.477', '€ 6.200'].sort());
  assert.match(it, /Bedragen gecontroleerd op 1 januari 2027/);
  assert.match(rm, /Bedragen gecontroleerd op 31 december 2026/); // prijslijst 2027
});

test('upgrade: Amber 120 in het modelblok, propaanblok Remeha, FAQ + FAQPage', () => {
  const it = lees(IT); const rm = lees(RM);
  assert.match(it, /<h2 id="prijslijst">Itho Daalderop prijslijst 2027[\s\S]*<h2>Modellen<\/h2>[\s\S]*<th scope="row">Amber 120<\/th>[\s\S]*11,9 kW/);
  assert.match(rm, /<h2>Remeha warmtepomp met propaan<\/h2>[\s\S]*Confida 10 en de Confida 40[\s\S]*R32, niet met propaan/);
  for (const [h, n] of [[it, 4], [rm, 3]]) {
    assert.match(h, /"@type":"FAQPage"/);
    assert.equal((h.match(/<details><summary>/g) || []).length, n);
  }
  assert.match(it, /<summary>Wat kost een Itho Daalderop warmtepomp\?<\/summary>/);
  assert.match(rm, /<summary>Heeft Remeha een warmtepomp met propaan\?<\/summary>/);
});

test('upgrade: interne links Itho naar quatt-vs-remeha en hybride-warmtepomp-kosten', () => {
  const it = lees(IT);
  const alt = it.slice(it.indexOf('<h2>Alternatieven</h2>'), it.indexOf('<h2>Voor je tekent</h2>'));
  assert.match(alt, /href="\/hybride-warmtepomp-kosten\/"/);
  assert.match(alt, /href="\/vergelijken\/quatt-vs-remeha\/"/);
});

test('upgrade: Itho geen merkknop; Remeha-CTA alleen Groenpand; partnerkaart leeg', () => {
  assert.equal(Object.keys(PARTNERLINKS).length, 0);
  const gpHref = GROENPAND_TT_URL.replace(/&/g, '&amp;');
  const it = lees(IT);
  for (const [tag] of it.matchAll(/<a\b[^>]*>/g)) {
    const href = (tag.match(/href="([^"]*)"/) || [])[1] || '';
    if (/class="[^"]*\bbtn\b|data-cta=|data-vendor=|rel="[^"]*\bsponsored\b/.test(tag)) assert.ok(href.startsWith('/') || href.startsWith('mailto:'), `${IT}: externe CTA ${tag}`);
  }
  assert.doesNotMatch(it, /Naar de site van|Groenpand/);
  const rm = lees(RM);
  const extern = [];
  for (const [tag] of rm.matchAll(/<a\b[^>]*>/g)) {
    const href = (tag.match(/href="([^"]*)"/) || [])[1] || '';
    if (/class="[^"]*\bbtn\b|data-cta=|data-vendor=|rel="[^"]*\bsponsored\b/.test(tag) && !href.startsWith('/') && !href.startsWith('mailto:')) extern.push({ href, tag });
  }
  assert.equal(extern.length, 2, 'twee Groenpand-CTA\'s (merk_top + merk_bottom)');
  for (const x of extern) {
    assert.equal(zonderSubid(x.href), gpHref);
    assert.match(x.tag, /data-vendor="groenpand"/);
    assert.match(x.tag, /rel="sponsored nofollow noopener"/);
  }
  assert.ok(rm.includes(groenpandRemehaKnop('merk_top')));
  assert.ok(rm.includes(groenpandRemehaKnop('merk_bottom')));
  assert.doesNotMatch(rm, /Naar de site van/);
});

test('upgrade L7: hub /merken/ blijft 2026-11-26; itho en remeha later op 30-11 door de sectiepictogrammen', () => {
  assert.equal(UPGRADE_UPD, '2026-11-26');
  assert.deepEqual([...UPGRADE_PADEN].sort(), [...HELPER_PADEN].sort());
  const sm = readFileSync('dist/sitemap.xml', 'utf8');
  const lm = [...sm.matchAll(/<loc>https:\/\/warmtepompenmatch\.nl([^<]*)<\/loc><lastmod>([^<]*)<\/lastmod>/g)];
  const op26 = lm.filter((m) => m[2] === '2026-11-26').map((m) => m[1]).sort();
  // CTA-copy 3-12 tilt /merken/ en de merkpagina's voorbij 26-11.
  assert.equal(revisieDatum('/merken/', '2026-11-26'), '2027-01-01'); // ISDE 2027 1-1; daarvoor link stilste warmtepomp 29-12; daarvoor meer merken 27-12; daarvoor verbeterplan 6-12 (daarvoor Groenpand-knop 5-12) (eerder partnerlinks 3-12, design 2-12)
  assert.ok(!op26.includes('/merken/'), 'hub /merken/ later getild');
  assert.ok(!op26.includes(IT) && !op26.includes(RM), 'merkpagina\'s later getild');
  assert.ok(!op26.includes('/vergelijken/quatt-vs-remeha/'), 'latere laag tilt quatt-vs-remeha voorbij 26-11');
  assert.ok(sm.includes(`<loc>https://warmtepompenmatch.nl/vergelijken/quatt-vs-remeha/</loc><lastmod>${revisieDatum('/vergelijken/quatt-vs-remeha/', '2026-11-30')}</lastmod>`));
  assert.ok(lm.every((m) => m[2] <= '2026-12-02' || (m[2] === '2027-01-02' && TAAL0201_TEST.has(m[1])) /* taalronde 2-1 */ || (m[2] === '2027-01-01' && (ISDE27B_TEST.has(m[1]) || m[1] === '/blog/bodemwarmtepomp-kosten/' /* blogs top 4 1-1 */)) || (m[2] === '2026-12-31' && JAAR27_TEST.has(m[1])) /* jaarwissel 31-12 */ || (m[2] === '2026-12-31' && TAAL31_TEST.has(m[1])) || (m[2] === '2026-12-30' && TAAL30_TEST.has(m[1])) || (m[2] === '2026-12-29' && TAAL29_TEST.has(m[1])) /* taalronde 29-12 */ || (m[2] === '2026-12-28' && TAAL28_TEST.has(m[1])) /* taalronde 28-12 */ || (m[2] === '2026-12-27' && (ADVIES27_TEST(m[1]) || NACHT27_TEST.has(m[1]) || TAAL27_TEST.has(m[1]))) /* nachtrun 27-12 */ || (m[2] === '2026-12-26' && (TAAL26_TEST.has(m[1]) || ZOEK26_TEST.has(m[1]))) /* taalronde 26-12 */ || (m[2] === '2026-12-25' && TAAL25_TEST.has(m[1])) /* taalronde 25-12 */ || (m[2] === '2026-12-24' && (TAAL24_TEST.has(m[1]) || WV24_TEST.has(m[1]))) /* taalronde 24-12 */ || (m[2] === '2026-12-23' && TAAL23_TEST.has(m[1])) /* taalronde 23-12 */ || (m[2] === '2026-12-22' && TAAL22_TEST.has(m[1])) /* taalronde 22-12 */ || (m[2] === '2026-12-19' && TAAL19_TEST.has(m[1])) /* taalronde 19-12 */ || (m[2] === '2026-12-20' && (TAAL20_TEST.has(m[1]) || ZOEK20_TEST.has(m[1]))) /* taalronde 20-12 */ || (m[2] === '2026-12-21' && (TAAL21_TEST.has(m[1]) || ZOEK21_TEST.has(m[1]) || WV21_TEST.has(m[1]) || WVLINK_TEST.has(m[1]))) /* taalronde 21-12 */ || (m[2] === '2026-12-13' && m[1] === '/privacy/') || (m[2] === '2026-12-18' && TH18_TEST.has(m[1])) || (m[2] === '2026-12-15' && BU15_TEST.has(m[1])) /* blogs top 4 15-12 */ || (m[2] === '2026-12-14' && TAAL14_TEST.has(m[1])) /* taalronde 14-12 */ /* gedragsmeting 13-12 */ || (m[2] === '2026-12-10' && ZUSLINK_TEST.has(m[1])) /* kruislinks 10-12 */ || (m[2] === '2026-12-09' && PB9_TEST.has(m[1])) /* partnerblog Huisassist 9-12 */ || (m[2] === '2026-12-08' && PB8_TEST.has(m[1])) /* partnerblog Remeha 8-12 */ || (m[2] === '2026-12-07' && OFFERTEKNOP_TEST.has(m[1])) /* offerteknop 7-12 */ || (m[2] === '2026-12-06' && AUTEUR_TEST.has(m[1])) /* auteursnamen 6-12 */ || (m[2] === '2026-12-06' && (VERBETER_TEST.has(m[1]) || VERBETER_NIEUW.has(m[1]))) /* verbeterplan 6-12 */ || (m[2] === '2026-12-06' && m[1] === '/blog/energiecontract-warmtepomp/') /* energiekaarten één knop 6-12 */ || (m[2] === '2026-12-05' && ['/warmtepomp-offerte-check/', '/vergelijken/' /* logo × logo 5-12 */, '/merken/', '/merken/remeha/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/remeha-vs-nefit-bosch/', '/vergelijken/remeha-vs-vaillant/' /* Groenpand-knop 5-12 */, '/privacy/', '/blog/warmtepomp-prijzen-per-merk-2027/', '/blog/', '/', '/blog/energiecontract-warmtepomp/', '/hybride-warmtepomp-kosten/', '/terugverdientijd-berekenen/', '/warmtepomp-terugverdientijd/'].includes(m[1])) /* energiecontracten 5-12 */ || (m[2] === '2026-12-04' && ['/blog/warmtepompboiler-kosten/', '/blog/dewarmte-warmtepomp-geluid/', '/blog/vaillant-hybride-warmtepomp/', '/blog/hybride-cv-ketel-kosten/', '/merken/vaillant/', '/blog/', '/'].includes(m[1])) /* nachtrun 4-12 */ || (m[2] === '2026-12-03' && [...OFFERTE_PADEN, '/', '/privacy/', '/warmtepomp-geluid/', '/blog/', '/blog/energiecontract-warmtepomp/', '/merken/', '/merken/remeha/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/remeha-vs-nefit-bosch/', '/vergelijken/remeha-vs-vaillant/', '/warmtepomp-keuzehulp/', '/isde-subsidie-berekenen/', '/gidsen/', ...ISDE27].includes(m[1])))); // 3-12: Partnerlink-label weg // 2-12: blog lucht-water (LW_PADEN) en Golf A (GOLFA_PADEN)
  assert.ok(!op26.includes('/vergelijken/'), 'hub /vergelijken/ niet op 26-11');
  for (const p of [IT, RM]) {
    const h = lees(p);
    const d = revisieDatum(p, '2026-11-30');
    assert.match(h, new RegExp(`"dateModified":"${d}"`));
    assert.match(h, new RegExp(`article:modified_time" content="${d}"`));
    assert.match(h, new RegExp(`Laatst bijgewerkt <time datetime="${d}">`));
    assert.match(h, /"datePublished":"2026-10-17"/);
  }
});

test('upgrade: ranglijst en clientmodule ongewijzigd', () => {
  const RANG = ranglijst();
  assert.deepEqual(RANG, ['daikin', 'nefitbosch', 'vaillant', 'mitsubishi', 'itho', 'panasonic', 'quatt', 'remeha'], 'ranglijst gelijk aan 1109607');
  const hub = lees('/merken/');
  assert.deepEqual([...hub.matchAll(/<li class="pcard" data-id="([a-z-]+)"/g)].map((m) => m[1]), peerst(RANG)); // partners eerst (Dave 2-12)
  assert.doesNotMatch(readFileSync('src/lib/merken.js', 'utf8'), /Amber 120', 'Grootste|Remeha warmtepomp met propaan/);
  assert.equal(FEATURES.itho.prijs.v, null); assert.equal(FEATURES.remeha.prijs.v, null);
  assert.equal(MERKEN.remeha.bronnen.length, 5);
});
