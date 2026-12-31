// Traffic 30-11: de twee vergelijkingen die al klikken trekken linken naar de kostengids en
// krijgen de keuzehulp direct na het snelle antwoord. De klik telt via het bestaande vendor_click
// (data-vendor="keuzehulp"), niet via een nieuw event en niet gerangschikt op commissie.
// Kostengids-titel ongewijzigd. Hub /vergelijken/ niet gelift.
// De keuzehulp staat nog in de sitemap; de pictogrammen van 30-11 liften die pagina zelf naar 30-11.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { TRAFFIC_PADEN, TRAFFIC_UPD } from '../src/pages.mjs';
import { TRAFFIC_PADEN as HELPER, revisieDatum } from './nuchter-datums-helper.mjs';
import { ranglijst } from '../src/lib/checklist.js';

execSync('node build.mjs', { env: { ...process.env, BASE: '', PREVIEW: '' }, stdio: 'ignore' });
const lees = (p) => readFileSync(`dist${p}index.html`, 'utf8');
const KOSTEN = '<a href="/hybride-warmtepomp-kosten/">kosten van een hybride warmtepomp</a>';
const CTA = '<a class="btn" href="/warmtepomp-keuzehulp/" data-cta="match" data-vendor="keuzehulp" data-pos="vs_antwoord">Krijg advies in 6 vragen</a>';

test('traffic: klikpagina\'s linken naar de kostengids en meten de keuzehulp-stap', () => {
  assert.equal(TRAFFIC_UPD, '2026-11-30');
  assert.deepEqual([...TRAFFIC_PADEN].sort(), [...HELPER].sort());
  const consent = readFileSync('src/assets/js/consent.js', 'utf8');
  assert.match(consent, /a\[data-vendor\]/);
  assert.match(consent, /track\('vendor_click'/);
  const sm = readFileSync('dist/sitemap.xml', 'utf8');
  for (const p of TRAFFIC_PADEN) {
    const h = lees(p);
    const antwoord = h.indexOf('<h2>Snel antwoord</h2>');
    const link = h.indexOf(KOSTEN);
    const cta = h.indexOf(CTA);
    const verschillen = h.indexOf('<h2>Verschillen</h2>');
    assert.ok(antwoord >= 0 && antwoord < link && link < cta && cta < verschillen, p);
    assert.ok(h.includes('data-cta="sticky_match" data-vendor="keuzehulp" data-pos="sticky"'), p);
    const d = revisieDatum(p); // latere laag (Golf 1, 3-12) gaat voor
    assert.ok(d >= '2026-11-30', p);
    assert.ok(h.includes(`"dateModified":"${d}"`), p);
    assert.ok(h.includes(`article:modified_time" content="${d}"`), p);
    assert.ok(h.includes(`Laatst bijgewerkt <time datetime="${d}">`), p);
    assert.match(h, /"datePublished":"2026-10-17"/, p);
    assert.ok(sm.includes(`<loc>https://warmtepompenmatch.nl${p}</loc><lastmod>${d}</lastmod>`), p);
    for (const [tag] of h.matchAll(/<a\b[^>]*href="\/(?:warmtepomp-keuzehulp|hybride-warmtepomp-kosten)\/"[^>]*>/g)) assert.doesNotMatch(tag, /sponsored/, tag);
  }
  assert.match(lees('/vergelijken/quatt-vs-remeha/'), /href="\/hybride-warmtepomp-kosten\/">wat een hybride warmtepomp kost<\/a>/);
  const daikin = lees('/vergelijken/daikin-vs-mitsubishi-electric/');
  assert.equal(daikin.includes('data-pos="vs_antwoord"'), false);
  assert.equal(daikin.includes('data-pos="sticky"'), false);
  assert.equal(daikin.includes(KOSTEN), false);
  assert.match(daikin, /<a class="btn" href="\/warmtepomp-keuzehulp\/" data-cta="match">Krijg advies in 6 vragen<\/a>/);
  assert.ok(sm.includes(`<loc>https://warmtepompenmatch.nl/vergelijken/</loc><lastmod>${revisieDatum('/vergelijken/', '2026-11-03')}</lastmod>`));
  assert.ok(sm.includes(`<loc>https://warmtepompenmatch.nl/warmtepomp-keuzehulp/</loc><lastmod>${revisieDatum('/warmtepomp-keuzehulp/', '2026-11-30')}</lastmod>`));
  assert.ok(sm.includes(`<loc>https://warmtepompenmatch.nl/hybride-warmtepomp-kosten/</loc><lastmod>${revisieDatum('/hybride-warmtepomp-kosten/')}</lastmod>`));
  assert.match(lees('/hybride-warmtepomp-kosten/'), /<title>Hybride warmtepomp kosten 2027: prijs en installatie<\/title>/ /* ISDE 2027 1-1 */);
  assert.deepEqual(ranglijst(), ['daikin', 'nefitbosch', 'vaillant', 'mitsubishi', 'itho', 'panasonic', 'quatt', 'remeha']);
});
