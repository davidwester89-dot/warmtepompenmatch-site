// Nachtrun 7-12-2026: subID per pagina op Daisycon (ws=) en TradeTracker (r=). Doel-URL en deeplink blijven exact.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import { subidsPerPagina, subidWaarde, zonderSubid } from '../src/subid-per-pagina.mjs';
import { GROENPAND_TT_URL, ENERGIEDIRECT_URL } from '../src/lib/partnerlinks.js';

const esc = (u) => u.replace(/&/g, '&amp;');
test('subidWaarde: wpm-<slug>-<pos>, alleen a-z0-9-, max 60', () => {
  assert.equal(subidWaarde('/', 'home_tabel'), 'wpm-home-home-tabel');
  assert.equal(subidWaarde('/merken/remeha/', 'merk_top'), 'wpm-remeha-merk-top');
  assert.equal(subidWaarde('/blog/energiecontract-warmtepomp/', 'blog_1'), 'wpm-energiecontract-warmtepomp-blog-1');
  assert.equal(subidWaarde('/x/', undefined), 'wpm-x-link');
  assert.ok(subidWaarde('/' + 'a'.repeat(80) + '/', 'pos').length <= 60);
});
test('subidsPerPagina: vult alleen lege ws=/r=, laat gevulde en andere links staan', () => {
  const h = `<a class="btn" href="${esc(ENERGIEDIRECT_URL)}" data-pos="tvt">x</a><a href="${esc(GROENPAND_TT_URL)}" data-pos="lijst">y</a><a href="https://glp8.net/c/?si=1&amp;ws=al-gezet&amp;dl=x" data-pos="p">z</a><a href="https://example.com/?ws=">w</a>`;
  const o = subidsPerPagina(h, '/merken/');
  assert.match(o, /lt45\.net\/c\/\?si=924&amp;li=55221&amp;wi=445224&amp;ws=wpm-merken-tvt&amp;dl=energie%2Fenergiecontract"/);
  assert.match(o, /a=519643&amp;r=wpm-merken-lijst&amp;u=%2Fmerken%2Fremeha"/);
  assert.match(o, /ws=al-gezet/);
  assert.match(o, /example\.com\/\?ws="/);
  assert.equal(zonderSubid(o), zonderSubid(h));
});
test('build: geen enkele Daisycon-/TradeTracker-link meer met lege subID', () => {
  execSync('node build.mjs', { env: { ...process.env, BASE: '', PREVIEW: '' }, stdio: 'ignore' });
  const files = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : p.endsWith('.html') ? [p] : []; });
  let n = 0;
  for (const f of files('dist')) for (const [, href] of readFileSync(f, 'utf8').matchAll(/href="(https:\/\/(?:glp8\.net|jf79\.net|lt45\.net|ds1\.nl|analytics\.groenpand\.nl|tc\.tradetracker\.net)[^"]*)"/g)) {
    n++;
    assert.doesNotMatch(href, /[?&](?:amp;)?(?:ws|r)=(?:&|$)/, `${f}: ${href}`);
  }
  assert.ok(n >= 20, `te weinig partnerlinks gevonden (${n})`);
});
