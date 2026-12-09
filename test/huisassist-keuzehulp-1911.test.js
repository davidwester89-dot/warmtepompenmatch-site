// Huisassist in het bestaande offerteblok van de keuzehulp-uitslag (MM-OK 19-11).
// Alleen die plek, geen /offerte/-pagina's, ranking ongewijzigd. De datumlift van 24-11 is
// op 30-11 opgeschoven door de woningpictogrammen (latere bodywijziging van dezelfde pagina).
// Zelfstandig t.o.v. ff42883: geen import van e-cta.mjs of e-cta-1.config.mjs (die zitten niet op a1754d4).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import { HUISASSIST_URL, HUISASSIST_TEKST, huisassistKnop } from '../src/lib/huisassist-cta.js';
import { LEADPARTNERS } from '../src/lib/leads.js';
import { ranglijst } from '../src/lib/checklist.js';
import { revisieDatum } from './nuchter-datums-helper.mjs';

execSync('node build.mjs', { env: { ...process.env, BASE: '', PREVIEW: '' }, stdio: 'ignore' });
const files = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : p.endsWith('.html') ? [p] : []; });
const padVan = (f) => '/' + f.replace(/^dist\/?/, '').replace(/index\.html$/, '');

const zonderEcta = (h) => h.replace(/<aside class="ecta[^"]*"[^>]*data-ecta="[AC]"[^>]*>[\s\S]*?<\/aside>/g, ''); // Huisassist in E-CTA A/C sinds 2-12

test('Huisassist: exacte Daisycon-link, label Partnerlink, keuzehulp-uitslag + E-CTA-blokken (2-12)', () => {
  assert.equal(HUISASSIST_URL, 'https://glp8.net/c/?si=22344&li=1962824&wi=445224&ws=&dl=warmtepomp%2Fvergelijk%2F');
  assert.equal(HUISASSIST_TEKST, 'Vergelijk offertes via Huisassist');
  assert.deepEqual(Object.keys(LEADPARTNERS), ['slimster']); // offertemodule aan sinds 3-12 (Slimster); Huisassist blijft een gewone link
  assert.ok(existsSync('dist/offerte/index.html'), '/offerte/-pagina (Slimster)');

  const knop = huisassistKnop('keuzehulp');
  assert.match(knop, /rel="sponsored nofollow noopener"/);
  assert.match(knop, /data-vendor="huisassist"/);
  assert.match(knop, /data-pos="keuzehulp"/);
  assert.match(knop, /data-cta="outbound"/);
  assert.match(knop, /<span class="ecta-label">Partnerlink<\/span>/);
  assert.match(knop, /href="https:\/\/glp8\.net\/c\/\?si=22344&amp;li=1962824&amp;wi=445224&amp;ws=&amp;dl=warmtepomp%2Fvergelijk%2F"/);

  const js = readFileSync('dist/js/keuzehulp.js', 'utf8');
  assert.match(js, /huisassistKnop\('keuzehulp'\)/);
  const cta = readFileSync('dist/js/lib/huisassist-cta.js', 'utf8');
  assert.match(cta, /si=22344/);
  assert.match(cta, /wi=445224/);

  // Statische HTML: Huisassist alleen in de E-CTA-blokken A/C van de offertepagina's (sinds 2-12) en in het eigen partnerblog (9-12), verder niet.
  // glp8.net mag op /privacy/ en op de Essent Isolatie-pagina's (zelfde Daisycon-host, andere campagne).
  const essentPaden = new Set(['/is-mijn-huis-geschikt-voor-een-warmtepomp/', '/hybride-of-all-electric/', '/hybride-warmtepomp-kosten/']);
  for (const f of files('dist')) {
    const url = padVan(f);
    const h = zonderEcta(readFileSync(f, 'utf8'));
    if (url === '/blog/huisassist-warmtepomp-offertes/') continue; // partnerblog Huisassist 9-12: eigen knoppen in de tekst (deeplink /warmtepomp/vergelijk/)
    assert.doesNotMatch(h, /data-vendor="huisassist"/, url);
    assert.doesNotMatch(h, /si=22344|li=1962824/, url);
    if (url !== '/privacy/' && !essentPaden.has(url)) assert.doesNotMatch(h, /glp8\.net/, url);
  }
});

test('Huisassist: keuzehulp-datum volgt de latere pictogramwijziging (30-11); ranglijst ongewijzigd', () => {
  const sm = readFileSync('dist/sitemap.xml', 'utf8');
  const khd = revisieDatum('/warmtepomp-keuzehulp/', '2026-11-30');
  assert.ok(sm.includes(`<loc>https://warmtepompenmatch.nl/warmtepomp-keuzehulp/</loc><lastmod>${khd}</lastmod>`));
  const h = readFileSync('dist/warmtepomp-keuzehulp/index.html', 'utf8');
  assert.match(h, new RegExp(`"dateModified":"${khd}"`));
  assert.match(h, new RegExp(`Laatst bijgewerkt <time datetime="${khd}">`));
  assert.deepEqual(ranglijst(), ['daikin', 'nefitbosch', 'vaillant', 'mitsubishi', 'itho', 'panasonic', 'quatt', 'remeha']);
});
