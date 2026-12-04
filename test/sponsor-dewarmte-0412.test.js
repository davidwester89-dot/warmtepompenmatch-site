// Gesponsord artikel DeWarmte (4-12-2026): label, rel=sponsored naar /producten/, minimaal 12 maanden online (t/m 4-12-2027).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const P = 'dist/blog/dewarmte-warmtepomp-geluid/index.html';
test('DeWarmte-artikel: gesponsord label en sponsored links naar /producten/', () => {
  assert.ok(existsSync(P), 'pagina gebouwd');
  const h = readFileSync(P, 'utf8');
  assert.match(h, /<p class="sponsor-label">Gesponsord artikel in samenwerking met DeWarmte<\/p>/);
  const links = [...h.matchAll(/<a [^>]*href="https:\/\/www\.dewarmte\.nl\/[^"]*"[^>]*>/g)].map((m) => m[0]);
  assert.ok(links.length >= 2, 'tekstlink + knop');
  for (const l of links) {
    assert.match(l, /href="https:\/\/www\.dewarmte\.nl\/producten\/"/, 'alleen naar /producten/');
    assert.match(l, /rel="sponsored nofollow noopener"/, 'rel sponsored');
  }
  assert.match(h, /<h2 id="[^"]+">Hoe stil is de Pomp RM\?<\/h2>/, 'kop aangepast');
  assert.match(h, /href="\/warmtepomp-keuzehulp\/"/, 'interne link keuzehulp');
});
test('DeWarmte-artikel blijft staan tot minimaal 4-12-2027', () => {
  const md = readFileSync('content/blog/2026-12-04-dewarmte-warmtepomp-geluid.md', 'utf8');
  assert.match(md, /^sponsor_tot: 2027-12-04$/m);
  assert.match(md, /^sponsor_url: https:\/\/www\.dewarmte\.nl\/producten\/$/m);
});
