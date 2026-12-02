// Golf A (opdracht t572u, push di 8-12-2026): title/meta/H1 + prijsblok (wat zit erin) op twee blogposts.
// L7: de twee posts en hub /blog/ (kaarten tonen de nieuwe titel en meta) dragen 2026-12-08; geen andere pagina lift; pictogrammen liften niet meer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildLive, htmlFiles, read } from './helpers.js';
import { GOLFA_UPD, GOLFA_PADEN } from '../src/pages.mjs';

const unesc = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"');
const PAGES = {
  '/blog/lucht-lucht-warmtepomp-kosten/': { title: 'Lucht-lucht warmtepomp kosten 2026: prijzen per type', h1: 'Lucht-lucht warmtepomp kosten en prijzen in 2026', meta: 'Wat kost een lucht-lucht warmtepomp in 2026? Bekijk de prijzen per aantal binnenunits, met uitleg over installatie en lopende kosten.' },
  '/blog/beste-hybride-warmtepomp/': { title: 'Beste hybride warmtepomp 2026: vergelijking en keuzehulp', h1: 'De beste hybride warmtepomp van 2026', meta: 'Welke hybride warmtepomp past bij jouw woning? Vergelijk de beste modellen van 2026 op prijs, rendement en combinatie met je cv-ketel.' },
};

test('Golf A: title ≤60, meta 120-155, H1 en prijsblok met wat wel en niet in de prijs zit', () => {
  buildLive();
  assert.equal(GOLFA_UPD, '2026-12-08');
  for (const [pad, w] of Object.entries(PAGES)) {
    const h = read(`dist${pad}index.html`);
    const t = unesc(h.match(/<title>([^<]*)<\/title>/)[1]);
    const d = unesc(h.match(/<meta name="description" content="([^"]*)"/)[1]);
    assert.equal(t, w.title); assert.ok(t.length <= 60, `${pad} title ${t.length}`);
    assert.equal(d, w.meta); assert.ok(d.length >= 120 && d.length <= 155, `${pad} meta ${d.length}`);
    assert.equal((h.match(/<h1[\s>]/g) || []).length, 1);
    assert.equal(unesc(h.match(/<h1[^>]*>([^<]*)<\/h1>/)[1]), w.h1);
    const main = h.split('<main')[1].split('</main>')[0];
    assert.match(main, /2026/); assert.match(main, /<h2[^>]*>[^<]*wel en niet in de prijs|<h2[^>]*>Prijs in 2026: wat zit erin en wat niet\?/);
    assert.match(main, /€ \d\.\d{3}/);
    assert.ok(!/Reddit/i.test(main));
  }
  const ll = read('dist/blog/lucht-lucht-warmtepomp-kosten/index.html');
  assert.match(ll, /Prijs per aantal binnenunits in 2026/);
  assert.match(ll, /Installatie en montage/); assert.match(ll, /Leidingwerk/); assert.match(ll, /Elektra/); assert.match(ll, /Btw/); assert.match(ll, /Subsidie/);
  assert.match(ll, /<th>Aantal binnenunits<\/th>/);
  const hy = read('dist/blog/beste-hybride-warmtepomp/index.html');
  for (const w of ['Nieuwe cv-ketel', 'Waterzijdig inregelen', 'Elektra', 'Btw', 'Subsidie \\(ISDE\\)', 'Plaatsen']) assert.match(hy, new RegExp(w));
  assert.match(hy, /eigenhuis\.nl\/kennisbank\/wat-kost-een-warmtepomp-5016/);
});

test('Golf A L7: twee posts en hub /blog/ op de pushdatum, geen andere pagina erbij', () => {
  buildLive();
  const sm = read('dist/sitemap.xml');
  const op = [...sm.matchAll(/<loc>https:\/\/warmtepompenmatch\.nl([^<]*)<\/loc><lastmod>2026-12-08<\/lastmod>/g)].map((m) => m[1]).sort();
  assert.deepEqual(op, [...GOLFA_PADEN].sort());
  for (const pad of GOLFA_PADEN) {
    const h = read(`dist${pad}index.html`);
    assert.match(h, /bijgewerkt (op )?<time datetime="2026-12-08">/i, pad);
    assert.match(h, /"dateModified": ?"2026-12-08"/, pad);
  }
  assert.match(read('dist/blog/beste-hybride-warmtepomp/index.html'), /article:modified_time" content="2026-12-08"/);
});

test('Golf A: pictogrammen liften niet (PICTO_UPD weg); keuzehulp en home blijven staan', () => {
  buildLive();
  const build = readFileSync('build.mjs', 'utf8');
  assert.ok(!/bijgewerkt\(p, PICTO/.test(build), 'geen regex-lift op <article>+h2 meer');
  const sm = read('dist/sitemap.xml');
  for (const [pad, d] of [['/warmtepomp-keuzehulp/', '2026-12-01'], ['/', '2026-12-02'], ['/warmtepomp-kosten/', '2026-12-02'], ['/blog/lucht-water-warmtepomp-kosten/', '2026-12-02'], ['/blog/warmtepomp-huren-of-kopen/', '2026-11-30'], ['/blog/warmtepompboiler-kosten/', '2026-11-30'], ['/blog/warmtepomp-offerte-vergelijken/', '2026-11-30'], ['/over/', '2026-11-30']]) {
    assert.ok(sm.includes(`<loc>https://warmtepompenmatch.nl${pad}</loc><lastmod>${d}</lastmod>`), `${pad} blijft ${d}`);
  }
});
