// Sectiepictogrammen: elke kop in de tweekoloms-layout heeft een lijnicoon, en reduced-motion zet de animatie uit.
import { test } from 'node:test';
import { VS3 } from '../src/vs-reeks.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadPosts, postPage } from '../src/blog.mjs';
import { home, guides, merkPages, vsPages, over, privacy } from '../src/pages.mjs';
import { PICTO_PADEN, VS2_NIEUW } from './nuchter-datums-helper.mjs';
import { icoonVoor, iconenInHtml, metKopkolommen, topElementen, SLEUTEL } from '../src/sectie-iconen.mjs';

const css = readFileSync(new URL('../src/assets/css/style.css', import.meta.url), 'utf8');
const svgOk = (html) => {
  const svgs = [...html.matchAll(/<svg\b[^>]*class="kop-svg"[^>]*>/g)].map((m) => m[0]);
  assert.ok(svgs.length, 'minstens één pictogram');
  for (const tag of svgs) {
    assert.match(tag, /aria-hidden="true"/);
    assert.match(tag, /focusable="false"/);
  }
};

test('trefwoordtabel: onderwerp naar icoon, onbekend naar algemeen', () => {
  assert.deepEqual(
    ['stappenplan', 'kosten', 'subsidie', 'lening', 'zonnepanelen', 'warmtepomp', 'thuisaccu', 'isolatie'].map((w) => icoonVoor(w)),
    ['stappen', 'kosten', 'subsidie', 'lening', 'zonnepanelen', 'warmtepomp', 'accu', 'isolatie'],
  );
  assert.equal(icoonVoor('Wat kost verduurzamen en wat levert het op?'), 'kosten');
  assert.equal(icoonVoor('Zonnepanelen na de salderingsregeling'), 'zonnepanelen');
  assert.equal(icoonVoor('Energiebespaarlening'), 'lening');
  assert.equal(icoonVoor('Een kop zonder herkenbaar onderwerp'), 'algemeen');
  assert.equal(new Set(SLEUTEL.map(([, s]) => s)).has('algemeen'), false);
});

test('elke topniveau-kop in een artikel krijgt de kolom, pictogrammen nooit dubbel', () => {
  const posts = loadPosts();
  const paginas = [...guides, ...merkPages, ...vsPages, over, privacy, ...posts.map((p) => postPage(p, posts))];
  assert.deepEqual(paginas.map((p) => p.path).sort(), [...PICTO_PADEN, ...VS2_NIEUW, ...VS3.map((x) => `/vergelijken/${x.slug}/`) /* reeks 6-12 */].sort()); // vs-pagina's van 2-12 krijgen de iconen vanaf de start
  for (const p of paginas) {
    const uit = iconenInHtml(p.body);
    let verwacht = 0;
    for (const m of p.body.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/gi)) {
      verwacht += topElementen(m[1]).filter((n) => /^<h2\b/i.test(n)).length;
    }
    const kolommen = uit.match(/class="kop-na"/g) || [];
    assert.equal(kolommen.length, verwacht, p.path);
    // Dave 14-12: elk pictogram hooguit één keer per pagina en nooit het algemene huisje als opvulling.
    const icos = [...uit.matchAll(/data-ico="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(icos.length <= verwacht, p.path);
    assert.equal(new Set(icos).size, icos.length, p.path + ' geen dubbel pictogram');
    assert.ok(!icos.includes('algemeen'), p.path + ' geen algemeen pictogram');
    if (icos.length) svgOk(uit);
  }
});

test('homepage: elke tweekoloms-sectie heeft een icoon', () => {
  const homeUit = home.body;
  const kolommen = homeUit.match(/class="kopkolom"/g) || [];
  const rijen = homeUit.match(/class="kop-rij"/g) || [];
  assert.equal(kolommen.length, 4, 'soorten, merken, werkwijze, vergelijkingen');
  assert.equal(rijen.length, 1, 'gidsen; de blogkolom komt uit latestHtml');
  assert.equal((homeUit.match(/data-ico="/g) || []).length, 5);
  svgOk(homeUit);
  assert.match(homeUit, /data-ico="warmtepomp"/);
  assert.match(homeUit, /data-ico="merken"/);
  assert.match(homeUit, /data-ico="stappen"/);
  assert.match(homeUit, /data-ico="vergelijk"/);
  assert.match(homeUit, /data-ico="gids"/);
});

test('reduced-motion zet de pictogram-animatie uit en de maat is gereserveerd', () => {
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)\{\s*\.kop-ico,\.kop-ico \*\{animation:none!important\}/);
  assert.match(css, /\.kop-ico\{[^}]*width:64px;height:64px/);
  assert.match(css, /\.kopkolom \.kop-ico\{width:152px;height:152px/);
  assert.match(css, /@keyframes kop-zweef/);
  const leeg = metKopkolommen('<h2>Kosten</h2><p>x</p>');
  assert.match(leeg, /data-ico="kosten"/);
  assert.match(leeg, /width="64" height="64"/);
});
