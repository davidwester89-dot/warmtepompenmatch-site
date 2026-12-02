// Daisycon media 445224 (30-11): Essent Isolatie, NextEnergy, Frank Energie, energiedirect.
// Standalone, niet in PARTNERLINKS en niet in de keuzehulp of checklist. Volgorde op naam.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import { MERKEN } from '../src/lib/merken.js';
import { ranglijst } from '../src/lib/checklist.js';
import { PARTNERLINKS, ESSENT_ISOLATIE_URL, ESSENT_ISOLATIE_TEKST, ENERGIEDIRECT_URL, FRANK_ENERGIE_URL, NEXTENERGY_URL, ENERGIE_CONTRACTEN, essentIsolatieKnop, energieContractKnoppen } from '../src/lib/partnerlinks.js';
import { netwerkenVan } from '../src/privacy-avg.mjs';
import { ECTA } from '../src/e-cta-1.config.mjs';
import { DAISYCON_UPD, ESSENT_PADEN, ENERGIE_PADEN, DAISYCON_PADEN } from '../src/pages.mjs';
import { STIJLFIX_PADEN, TRAFFIC_PADEN, WONING_PADEN, PICTO_PADEN, revisieDatum } from './nuchter-datums-helper.mjs';

execSync('node build.mjs', { env: { ...process.env, BASE: '', PREVIEW: '' }, stdio: 'ignore' });
const files = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : p.endsWith('.html') ? [p] : []; });
const padVan = (f) => '/' + f.replace(/^dist\/?/, '').replace(/index\.html$/, '');
const lees = (p) => readFileSync(`dist${p}index.html`, 'utf8');
const esc = (u) => u.replace(/&/g, '&amp;');

test('Daisycon: exacte tracking-URL\'s, media 445224, PARTNERLINKS en E-CTA-1 leeg', () => {
  assert.equal(ESSENT_ISOLATIE_URL, 'https://glp8.net/c/?si=19832&li=1847641&wi=445224&ws=');
  assert.equal(NEXTENERGY_URL, 'https://partners.nextenergy.nl/c/?si=17689&li=1769268&wi=445224&ws=');
  assert.equal(FRANK_ENERGIE_URL, 'https://jf79.net/c/?si=16978&li=1838994&wi=445224&ws=');
  assert.equal(ENERGIEDIRECT_URL, 'https://lt45.net/c/?si=924&li=1782260&wi=445224&ws=');
  assert.equal(ESSENT_ISOLATIE_TEKST, 'Vraag een isolatie-offerte aan bij Essent Isolatie');
  for (const url of [ESSENT_ISOLATIE_URL, NEXTENERGY_URL, FRANK_ENERGIE_URL, ENERGIEDIRECT_URL]) {
    const u = new URL(url);
    assert.equal(u.searchParams.get('wi'), '445224', url);
    assert.equal(u.searchParams.get('ws'), '', url);
    assert.equal(netwerkenVan({ x: url }).map((n) => n.naam).join(), 'Daisycon', u.hostname);
  }
  assert.deepEqual(Object.keys(PARTNERLINKS), []);
  for (const [id, x] of Object.entries(ECTA.partners)) if (id !== 'huisassist') assert.equal(x.reflink, ''); // Huisassist in E-CTA sinds 2-12
  assert.deepEqual(ENERGIE_CONTRACTEN.map((p) => p.naam), [...ENERGIE_CONTRACTEN.map((p) => p.naam)].sort((a, b) => a.localeCompare(b, 'nl', { sensitivity: 'base' })));
  for (const id of ['essent-isolatie', ...ENERGIE_CONTRACTEN.map((p) => p.id)]) {
    assert.ok(!(id in MERKEN), id);
    assert.ok(!(id in PARTNERLINKS), id);
    assert.ok(!(id in ECTA.partners), id);
  }
  const knop = essentIsolatieKnop('geschikt');
  assert.match(knop, /rel="sponsored nofollow noopener"/);
  assert.match(knop, /data-vendor="essent-isolatie"/);
  assert.match(knop, /data-cta="outbound"/);
  assert.match(knop, /<span class="ecta-label">Partnerlink<\/span>/);
  assert.match(knop, new RegExp(`href="${esc(ESSENT_ISOLATIE_URL).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
  const energie = energieContractKnoppen('tvt');
  const pos = ENERGIE_CONTRACTEN.map((p) => energie.indexOf(`data-vendor="${p.id}"`));
  assert.deepEqual(pos, [...pos].sort((a, b) => a - b));
  assert.ok(pos.every((n) => n >= 0));
});

test('Daisycon: keuzehulp, checklist en merken blijven onafhankelijk van deze links', () => {
  for (const f of ['src/lib/checklist.js', 'src/lib/match.js', 'src/lib/merken.js', 'src/assets/js/keuzehulp.js', 'src/assets/js/vergelijk.js']) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /si=19832|si=17689|si=16978|si=924\b|jf79\.net|lt45\.net|partners\.nextenergy\.nl|essentIsolatie|energieContract/);
  }
  assert.equal(existsSync('dist/js/lib/partnerlinks.js'), false);
  const alle = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? alle(p) : [p]; });
  for (const f of alle('dist/js')) {
    assert.doesNotMatch(readFileSync(f, 'utf8'), /si=19832|si=17689|si=16978|si=924\b|jf79\.net|lt45\.net|partners\.nextenergy\.nl/, f);
  }
  assert.deepEqual(ranglijst(), ['daikin', 'nefitbosch', 'vaillant', 'mitsubishi', 'itho', 'panasonic', 'quatt', 'remeha']);
});

test('Daisycon: Essent Isolatie alleen op isolatiepagina\'s, energiepartners alleen op stroompagina\'s', () => {
  const essent = [];
  const perVendor = Object.fromEntries(ENERGIE_CONTRACTEN.map((p) => [p.id, []]));
  for (const f of files('dist')) {
    const url = padVan(f);
    const h = readFileSync(f, 'utf8');
    if (h.includes('data-vendor="essent-isolatie"')) essent.push(url);
    for (const id of Object.keys(perVendor)) if (h.includes(`data-vendor="${id}"`)) perVendor[id].push(url);
  }
  assert.deepEqual(essent.sort(), [...ESSENT_PADEN].sort());
  for (const id of Object.keys(perVendor)) assert.deepEqual(perVendor[id].sort(), [...ENERGIE_PADEN].sort(), id);
  for (const p of ENERGIE_PADEN) {
    const h = lees(p);
    const iE = h.indexOf('data-vendor="energiedirect"');
    const iF = h.indexOf('data-vendor="frankenergie"');
    const iN = h.indexOf('data-vendor="nextenergy"');
    assert.ok(iE >= 0 && iE < iF && iF < iN, p);
    assert.match(h, /alfabetisch op naam/);
    assert.match(h, new RegExp(esc(ENERGIEDIRECT_URL).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(h, new RegExp(esc(FRANK_ENERGIE_URL).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(h, new RegExp(esc(NEXTENERGY_URL).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(h, /Sommige links zijn partnerlinks; het advies van de keuzehulp verandert daar nooit door\./);
  }
  for (const p of ESSENT_PADEN) {
    const h = lees(p);
    assert.match(h, /data-vendor="essent-isolatie"/);
    assert.match(h, new RegExp(esc(ESSENT_ISOLATIE_URL).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(h, /<span class="ecta-label">Partnerlink<\/span>/);
  }
  const q = lees('/warmtepomp-keuzehulp/');
  assert.doesNotMatch(q, /essent-isolatie|energiedirect|frankenergie|nextenergy/);
});

test('Daisycon: datumlift 30-11 alleen op de gewijzigde pagina\'s en /privacy/', () => {
  assert.equal(DAISYCON_UPD, '2026-11-30');
  const sm = readFileSync('dist/sitemap.xml', 'utf8');
  const lm = [...sm.matchAll(/<loc>https:\/\/warmtepompenmatch\.nl([^<]*)<\/loc><lastmod>([^<]*)<\/lastmod>/g)];
  const op30 = lm.filter((m) => m[2] === '2026-11-30').map((m) => m[1]).sort();
  // Een latere laag (Golf 1, 3-12) gaat voor: revisieDatum bepaalt de verwachte datum.
  assert.deepEqual(op30, [...new Set([...DAISYCON_PADEN, ...STIJLFIX_PADEN, ...TRAFFIC_PADEN, ...WONING_PADEN, ...PICTO_PADEN])].filter((p) => revisieDatum(p) === '2026-11-30').sort());
  for (const p of DAISYCON_PADEN) {
    const h = lees(p);
    const d = revisieDatum(p);
    assert.ok(d >= '2026-11-30', p);
    assert.ok(h.includes(`Laatst bijgewerkt <time datetime="${d}">`), p);
    assert.ok(h.includes(`"dateModified":"${d}"`), p);
  }
  assert.match(lees('/hybride-warmtepomp-kosten/'), /"datePublished":"2026-10-20"/);
  assert.match(lees('/warmtepomp-terugverdientijd/'), /"datePublished":"2026-10-17"/);
  assert.match(lees('/is-mijn-huis-geschikt-voor-een-warmtepomp/'), /"datePublished":"2026-10-17"/);
  assert.doesNotMatch(readFileSync('src/pages.mjs', 'utf8'), /partnerBlok\('[^']*(?:beste|goedkoop|bespaar|€)/i);
});
