import { revisieDatum } from './nuchter-datums-helper.mjs';
// Bodywijziging 12-11-2026: lucht-lucht deep-dive (hoofdverwarming, onderhoud) en contextlink vanaf /merken/daikin/.
// L7: dateModified, zichtbare bijgewerkt-regel en lastmod = pushdatum op de blog, /merken/daikin/, hub /merken/ en home (leestijd).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LL_UPD } from '../src/pages.mjs';
import { loadPosts } from '../src/blog.mjs';

const lees = (p) => readFileSync(`dist${p}index.html`, 'utf8');
const sm = () => readFileSync('dist/sitemap.xml', 'utf8');
const esc = (p) => p.replace(/[/.]/g, '\\$&');

test('L7 12-11: blog lucht-lucht en /merken/daikin/ dragen de pushdatum', () => {
  assert.equal(LL_UPD, '2026-11-12');
  for (const p of ['/blog/lucht-lucht-warmtepomp-kosten/', '/merken/daikin/']) {
    const h = lees(p);
    assert.match(h, new RegExp(`"dateModified": ?"${revisieDatum(p, LL_UPD)}"`), p);
    assert.match(h, new RegExp(`bijgewerkt <time datetime="${revisieDatum(p, LL_UPD)}">`), p);
    assert.match(sm(), new RegExp(`${esc(p)}</loc><lastmod>${revisieDatum(p, LL_UPD)}</lastmod>`), p);
  }
  // Home toont 'Nieuw op de blog' (3 nieuwste posts): hubregel D, datum = nieuwste van eigen datum (HOME_UPD via revisieDatum) en die posts (zie score-weg-2910).
  const verwacht = (p) => (p === '/' ? [revisieDatum(p, LL_UPD), ...loadPosts().slice(0, 3).map((x) => x.date)].sort().at(-1) : revisieDatum(p, LL_UPD));
  for (const p of ['/merken/', '/']) {
    assert.match(lees(p), new RegExp(`bijgewerkt (op )?<time datetime="${verwacht(p)}">`, 'i'), p);
    assert.match(sm(), new RegExp(`${esc(p)}</loc><lastmod>${verwacht(p)}</lastmod>`), p);
  }
});

test('lucht-lucht: title/meta Golf A (2-12), H2\'s van 12-11 en contextlink', () => {
  const h = lees('/blog/lucht-lucht-warmtepomp-kosten/');
  const t = h.match(/<title>([^<]+)<\/title>/)[1].replace(/&amp;/g, '&');
  const d = h.match(/<meta name="description" content="([^"]+)"/)[1];
  // Golf A (2-12) vervangt de title van 41d6eaa (7-11) en PR #17 ('… Prijs per bron 2026'): één versie.
  assert.equal(t, 'Luchtwarmtepomp kosten 2027: lucht-lucht warmtepomp prijs'); // jaarwissel 1-1-2027 // zoekronde 26-12: 'luchtwarmtepomp kosten' (Ahrefs >100, GSC pos 15)
  assert.equal(d, 'Luchtwarmtepomp kosten: lucht-lucht € 1.500 tot € 3.500 met één binnenunit, multi-split tot € 6.000. Lucht-water gemiddeld € 6.200. Met subsidie.');
  assert.ok(d.length >= 120 && d.length <= 155, String(d.length));
  assert.match(h, /<h2[^>]*>Als hoofdverwarming: wat kost dat\?<\/h2>/);
  assert.match(h, /<h2[^>]*>Onderhoud: wat kost het\?<\/h2>/);
  assert.match(h, /href="\/merken\/daikin\/"/);
  assert.match(lees('/merken/daikin/'), /<a href="\/blog\/lucht-lucht-warmtepomp-kosten\/">/);
});
