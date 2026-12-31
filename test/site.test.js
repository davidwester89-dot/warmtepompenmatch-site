import { peerst } from '../src/parts.mjs';
import { AUTEURS, auteurVoor } from '../src/auteurs.mjs';
import { zonderSubid } from '../src/subid-per-pagina.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { buildLive, buildPreview, htmlFiles, read, DOMAIN } from './helpers.js';
import { IDS, MERKEN } from '../src/lib/merken.js';
import { PARTNERLINKS, GROENPAND_TT_URL, ESSENT_ISOLATIE_URL, ENERGIEDIRECT_URL, FRANK_ENERGIE_URL, DELTA_ENERGIE_URL, ESSENT_URL } from '../src/lib/partnerlinks.js';
import { ranglijst, score } from '../src/lib/checklist.js';
import { loadPosts } from '../src/blog.mjs';

const VERBODEN = [/Dave/i, /Wester/i, /batterijmatch/i, /goodfellas/i, /reddit/i, /geraadpleegd op/i, /check altijd/i, /controleer altijd/i, /kan veranderen/i, /dit is geen advies/i, /shopmatch-site/i];
const NEP = [/★/, /aggregateRating/, /reviewCount/, /ratingValue/, /sterren/i, /klantbeoordeling/i, /AI-gegenereerd/i, /gemaakt met AI/i, /\bAI-disclaimer/i, /trustpilot/i];

const HUISASSIST_ECTA = /^https:\/\/glp8\.net\/c\/\?si=22344&amp;li=1962824&amp;wi=445224&amp;ws=wpm-(?:[a-z0-9-]+-(?:top|eind)|huisassist-warmtepomp-offertes-blog-\d+)&amp;dl=warmtepomp%2Fvergelijk%2F$/; // Huisassist in E-CTA A/C sinds 2-12 + eigen partnerblog 9-12

test('build (productie): pagina’s, sitemap, robots, IndexNow, CNAME, huisregels', () => {
  buildLive();
  const html = htmlFiles();
  assert.equal(html.length, 67 /* + /installateurs/ 27-12 */ + loadPosts().length); // + drie berekeningen en /rapport/ (noindex, 24-12) + /voorwaarden/ (noindex, 21-12) + /warmteverliesberekening/rapport/ (noindex, 21-12) // + /warmteverliesberekening/ (21-12) + /links/ (link-in-bio social, 9-12) // + 20 vs-pagina's en /contact/ (6-12) + /warmtepomp-offerte-check/ (5-12) + /isde-subsidie-berekenen/ (3-12) + /offerte/ en /offerte/bedankt/ (noindex, Slimster 3-12) // 27 (incl. /hybride-warmtepomp-kosten/) + 5 vs-pagina's (2-12) + blogindex + gepubliceerde blogposts (datum <= vandaag)
  const sm = read('dist/sitemap.xml');
  assert.equal((sm.match(/<loc>/g) || []).length, html.length - 7); // + /voorwaarden/ (noindex); zonder 404, de twee noindex-offertepagina's en /links/ (link-in-bio)
  assert.match(read('dist/robots.txt'), /Sitemap: https:\/\/warmtepompenmatch.nl\/sitemap.xml/);
  assert.equal(read('dist/CNAME').trim(), 'warmtepompenmatch.nl');
  const key = readdirSync('dist').find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  assert.ok(key && read(join('dist', key)) === key.replace('.txt', ''), 'IndexNow-sleutelbestand');
  assert.equal(read('dist/urls.txt').trim().split('\n').length, html.length - 7); // + /voorwaarden/ (noindex)
  // Daisycon-verificatie (media WarmtepompenMatch 445224, 5-11-2026): alleen op de homepage.
  assert.ok(read('dist/index.html').includes('<meta name="e08923fead07e26" content="c805cc3c2262098e1a99fce841da04b0" />'), 'Daisycon-meta op /');
  for (const f of html) if (f !== join('dist', 'index.html')) assert.ok(!read(f).includes('e08923fead07e26'), `${f}: Daisycon-meta hoort alleen op /`);
  for (const f of html) {
    const s = read(f);
    for (const r of [...VERBODEN, ...NEP]) if (!(f === join('dist', 'over', 'index.html') && r.source === 'Dave')) /* verhaal over Dave 27-12 */ assert.ok(!r.test(s), `${f} bevat ${r}`);
    if (!f.endsWith('404.html') && !f.includes(join('dist', 'offerte')) && !f.includes(join('dist', 'links')) && !f.includes(join('rapport', 'index.html')) && !f.includes(join('dist', 'voorwaarden'))) { assert.match(s, /<link rel="canonical" href="https:\/\/warmtepompenmatch.nl\//); assert.ok(!s.includes('noindex'), f); }
    const title = s.match(/<title>(.*?)<\/title>/)[1]; assert.ok(title.length <= 60, `${f}: titel te lang (${title.length})`);
    assert.match(s, /Ook van ons/); assert.match(s, /https:\/\/thuisaccumatch.nl\//);
    const net = s.slice(s.indexOf('<div class="net">'), s.indexOf('<p class="fine">'));
    const netItems = [...net.matchAll(/<li><a href="([^"]+)">([^<]+)<b>([^<]+)<\/b>([^<]*)<\/a><span> · ([^<]+)<\/span><\/li>/g)];
    assert.equal(netItems.length, (net.match(/<a /g) || []).length, `${f}: netwerkfooter alleen kale links`);
    assert.doesNotMatch(net, /\brel=/, `${f}: netwerkfooter zonder rel`);
    assert.ok(!net.includes('warmtepompenmatch.nl'), `${f}: eigen site niet in de netwerkfooter`);
    assert.deepEqual(netItems.map((m) => [m[1], `${m[2]}${m[3]}${m[4]}`, m[5]]), [
      ['https://verduurzaammatch.nl/', 'VerduurzaamMatch.nl', 'Huis verduurzamen'],
      ['https://thuisaccumatch.nl/', 'ThuisaccuMatch.nl', 'Thuisaccu kiezen'],
      ['https://matchcheck.nl/', 'Onderdeel van Matchcheck', 'Alle vergelijkers'],
    ], `${f}: netwerkfooter`);
    for (const m of s.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(m[1]);
    for (const m of s.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      const p = m[1]; const t = p.endsWith('/') ? join('dist', p, 'index.html') : join('dist', p);
      assert.ok(existsSync(t), `${f}: kapotte link ${p}`);
    }
    for (const m of s.matchAll(/<a [^>]*data-partner-slot="([^"]+)"[^>]*>/g)) {
      const href = m[0].match(/href="([^"]+)"/)[1];
      assert.equal(href, MERKEN[m[1]].url, `${f}: ${m[1]}`); assert.match(m[0], /rel="noopener"/);
    }
    assert.ok(!/class="partner"/.test(s), `${f}: partnerlabel zonder goedgekeurde partner`);
    const sponsoredOk = new Set([GROENPAND_TT_URL, ESSENT_ISOLATIE_URL, ENERGIEDIRECT_URL, FRANK_ENERGIE_URL, DELTA_ENERGIE_URL, ESSENT_URL, 'https://www.dewarmte.nl/producten/' /* gesponsord artikel 4-12 */].map((u) => u.replace(/&/g, '&amp;')));
    for (const [tag] of s.matchAll(/<a\b[^>]*>/g)) {
      if (!/rel="[^"]*sponsored/.test(tag)) continue;
      const href = (tag.match(/href="([^"]*)"/) || [])[1] || '';
      assert.ok(sponsoredOk.has(zonderSubid(href)) || HUISASSIST_ECTA.test(href), `${f}: onverwachte sponsored link ${tag}`);
      assert.match(tag, /rel="sponsored nofollow noopener"/);
      assert.match(tag, /data-vendor="[^"]+"/);
      assert.match(tag, /data-cta="outbound"/);
    }
    if (/<article/.test(s) && /class="src">Door/.test(s)) { assert.ok(s.includes(`Door ${auteurVoor(f)}`), f); assert.doesNotMatch(s, /Redactie|\{\{AUTEUR\}\}/); }
    // Logo's: lokaal, vaste maat, alt = merknaam.
    for (const m of s.matchAll(/<img class="plogo plogo-(sm|md|lg)[^"]*" src="\/logos\/([a-z]+)\.svg" alt="([^"]+)" width="(\d+)" height="(\d+)"/g)) {
      assert.equal(m[3], MERKEN[m[2]].naam);
      assert.deepEqual([m[4], m[5]], { sm: ['100', '30'], md: ['120', '36'], lg: ['160', '48'] }[m[1]]);
    }
    assert.ok(!/<img(?![^>]*\balt=)/.test(s), `${f}: img zonder alt`);
  }
  for (const id of IDS) assert.ok(existsSync(`dist/logos/${id}.svg`), `logo ${id}`);
});

test('build: componenten, vergelijking in vaste volgorde, keuzehulp en rekenhulp', () => {
  buildLive();
  const css = read('src/assets/css/style.css');
  assert.match(css, /--brand:#2f7a3a/); assert.match(css, /font-family:Inter/);
  assert.ok(!/#b44d22|#0e6b63|#4b3fc4/i.test(css), 'geen BM-, VM- of SM-accent');
  const v = read('dist/vergelijken/index.html');
  const rows = [...v.matchAll(/<tr data-id="(\w+)" data-naam="[^"]+" data-score="([\d.]+)"/g)];
  assert.deepEqual(rows.map((r) => r[1]), peerst(ranglijst())); // partners eerst (Dave 2-12)
  for (const [, id, sc] of rows) assert.equal(Number(sc), score(id).totaal);
  const h = read('dist/index.html');
  for (const k of ['class="hero-q"', 'class="logobar"', 'href="/over/#methode"', 'src="/js/home.js"', '<h1>De warmtepomp die bij je huis past.</h1>']) assert.ok(h.includes(k), k);
  // Offerteroute op de homepage: kop, boven de vouw, prijscheck en slot, alle vier gemeten via data-lead.
  for (const pos of ['kop', 'home_hero', 'home_prijscheck', 'home_slot']) assert.match(h, new RegExp(`href="/offerte/" data-lead="warmtepomp" data-pos="${pos}"`), pos);
  for (const w of [800, 1600]) for (const n of ['dag', 'dag-rooster', 'nacht', 'nacht-rooster']) assert.ok(existsSync(`dist/img/home/${n}-${w}.webp`), `${n}-${w}`);
  assert.equal((h.match(/class="logo-tile"/g) || []).length, 8);
  const q = read('dist/warmtepomp-keuzehulp/index.html');
  assert.match(q, /id="result"/); assert.match(q, /Zo werkt de keuzehulp/); assert.equal((q.match(/<fieldset class="q">/g) || []).length, 6);
  const woningIds = ['appartement', 'tussen', 'hoek', 'twee', 'vrijstaand'];
  const paden = [...h.matchAll(/<svg class="wico"[^>]*>([\s\S]*?)<\/svg>/g)].map((m) => m[1]);
  assert.equal(paden.length, 5, 'homepage: vijf woningpictogrammen');
  assert.equal(new Set(paden).size, 5, 'homepage: uniek pad per woningtype');
  for (const id of woningIds) assert.match(h, new RegExp(`href="/warmtepomp-keuzehulp/\\?woning=${id}"><svg class="wico"`), id);
  assert.equal((h.match(/class="choice-go"/g) || []).length, 0, 'keuzehulp-start: geen pijl op de antwoordkaarten');
  assert.doesNotMatch(h, /hero-q-foot|Daarna nog \d+ korte vragen/, 'keuzehulp-start: geen hint onder de kaarten');
  for (const label of ['Appartement', 'Tussenwoning', 'Hoekwoning', '2-onder-1-kap', 'Vrijstaand']) assert.match(h, new RegExp(`<span class="choice-lbl">${label}</span>`), label);
  const velden = [...q.matchAll(/<fieldset class="q">([\s\S]*?)<\/fieldset>/g)].map((m) => m[1]);
  assert.equal((velden[0].match(/class="wico"/g) || []).length, 5, 'keuzehulp: iconen alleen bij woning');
  for (const veld of velden.slice(1)) assert.equal((veld.match(/class="wico"/g) || []).length, 0);
  for (const id of woningIds) assert.match(velden[0], new RegExp(`name="woning" value="${id}" required><span><svg class="wico"`), id);
  for (const f of htmlFiles()) {
    const n = (read(f).match(/class="wico"/g) || []).length;
    const pad = '/' + f.replace(/^dist\/?/, '').replace(/index\.html$/, '');
    assert.equal(n, pad === '/' || pad === '/warmtepomp-keuzehulp/' || pad === '/warmteverliesberekening/' /* woningtype 21-12 */ || pad === '/radiator-vermogen-berekenen/' /* 24-12 */ ? 5 : 0, pad);
  }
  assert.match(read('src/offerte.mjs'), /name === 'woning' \? woningIcoon\(k\)/);
  const c = read('dist/terugverdientijd-berekenen/index.html');
  assert.match(c, /id="r-jaren"/); assert.match(c, /src="\/js\/rekenhulp.js"/);
  for (const id of IDS) assert.match(read(`dist/merken/${MERKEN[id].slug}/index.html`), /Checklist: wat biedt/);
  const isde = read('dist/isde-subsidie-warmtepomp-2026/index.html');
  for (const t of ['€ 1.025', '€ 225', '€ 200', '€ 2.125', '24 maanden', '1 januari 2019', '€ 120 per kW', '31 december 2026']) assert.ok(isde.includes(t), `ISDE-pagina mist ${t}`);
  assert.match(read('dist/merken/quatt/index.html'), /€ 4\.449/);
  // blog: index, RSS, menu, homepage en de eerste post met kopfoto en schema
  assert.ok(existsSync('dist/blog/index.html') && existsSync('dist/blog/feed.xml'), 'blogindex en RSS');
  assert.ok(/href="\/blog\/"/.test(h), 'bloglink in menu');
  assert.match(h, /Nieuw op de blog/);
  assert.match(read('dist/sitemap.xml'), /\/blog\/warmtepomp-offerte-vergelijken\//);
  assert.match(read('dist/blog/feed.xml'), /<item>[\s\S]*warmtepomp-offerte-vergelijken/);
  const post = read('dist/blog/warmtepomp-offerte-vergelijken/index.html');
  assert.ok(AUTEURS.some((n) => post.includes(`Door ${n} `)), 'auteursnaam'); assert.doesNotMatch(post, /Redactie/);
  assert.match(post, /<figure class="post-hero"><img src="\/img\/blog\/warmtepomp-offerte-vergelijken-1200\.webp" srcset="[^"]+600w[^"]+1200w" [^>]*width="1200" height="630" alt="[^"]{20,}"/);
  for (const w of [600, 900, 1200]) assert.ok(existsSync(`dist/img/blog/warmtepomp-offerte-vergelijken-${w}.webp`), `webp ${w}`);
  assert.ok(!existsSync('dist/img/blog/BRONNEN.md'), 'fotobronnen niet in dist');
  // beste hybride: kopfoto en sectiefoto (zonder bijschrift), bron in BRONNEN.md
  const hyb = read('dist/blog/beste-hybride-warmtepomp/index.html');
  assert.match(hyb, /<figure class="post-hero"><img src="\/img\/blog\/beste-hybride-warmtepomp-1200\.webp" [^>]*alt="[^"]{20,}"[^>]*><\/figure>/);
  assert.match(hyb, /<figure class="post-fig"><img src="\/img\/blog\/hybride-warmtepomp-rijtjeshuizen-1200\.webp" [^>]*alt="[^"]{20,}" loading="lazy"[^>]*><\/figure>/);
  assert.ok(!/<figcaption/.test(hyb), 'geen bijschriften');
  for (const n of ['beste-hybride-warmtepomp', 'hybride-warmtepomp-rijtjeshuizen']) {
    for (const w of [600, 900, 1200]) assert.ok(existsSync(`dist/img/blog/${n}-${w}.webp`), `${n} ${w}`);
    assert.ok(read('src/assets/img/blog/BRONNEN.md').includes(`## ${n}-{600,900,1200}.webp`), `bron ${n}`);
  }
  const types = [...post.matchAll(/"@type":"(\w+)"/g)].map((m) => m[1]);
  for (const t of ['BlogPosting', 'HowTo', 'HowToStep', 'FAQPage', 'BreadcrumbList', 'ImageObject']) assert.ok(types.includes(t), `schema ${t}`);
  assert.equal(types.filter((t) => t === 'HowToStep').length, 6);
  // interne links naar de blog vanuit gidsen en merkpagina's
  assert.match(read('dist/warmtepomp-kosten/index.html'), /<h2>Lees ook<\/h2>[\s\S]*href="\/blog\/warmtepomp-offerte-vergelijken\/"/);
  assert.match(read('dist/merken/remeha/index.html'), /<h2>Voor je tekent<\/h2>/);
  // indicatieve prijzen met bron
  assert.match(read('dist/merken/remeha/index.html'), /<h2[^>]*>Remeha prijslijst 2027<\/h2>[\s\S]*€ 3\.154/); // H2 sinds upgrade 26-11
  assert.ok(existsSync('dist/site.webmanifest') && existsSync('dist/icon-512.png'), 'manifest');
  assert.match(h, /<link rel="manifest" href="\/site\.webmanifest">/);
  assert.equal(Object.keys(PARTNERLINKS).length, 0);
});

test('build (test-site): noindex overal, Disallow, BASE-paden, geen CNAME, preview-balk', () => {
  buildPreview();
  for (const f of htmlFiles()) {
    const s = read(f);
    assert.match(s, /<meta name="robots" content="noindex">/, f);
    assert.match(s, /url\(\/warmtepompenmatch-site\/fonts\/inter-400\.woff2\)/, `${f}: fontpad zonder BASE`);
    assert.match(s, /Testversie van WarmtepompenMatch.nl, nog niet live/);
  }
  const s = read('dist/index.html');
  assert.match(s, /href="\/warmtepompenmatch-site\/warmtepomp-keuzehulp\/"/);
  assert.match(s, /<link rel="canonical" href="https:\/\/warmtepompenmatch.nl\/">/);
  assert.equal(read('dist/robots.txt'), 'User-agent: *\nDisallow: /\n');
  assert.ok(!existsSync('dist/CNAME'));
  // Ook met GO_LIVE=1 en een BASE nooit een CNAME (veiligheid).
});

test('blog: post van 20-10-2026 staat pas vanaf die datum in loadPosts', () => {
  const slugs = (d) => loadPosts('content/blog', d).map((p) => p.slug);
  assert.ok(!slugs('2026-10-19').includes('beste-hybride-warmtepomp'), 'niet op 19-10');
  assert.ok(slugs('2026-10-20').includes('beste-hybride-warmtepomp'), 'wel op 20-10');
});

test('mobiele header: compacte breakpoint t/m 419px (geen overloop op 361-413px, iPhone 375/390)', () => {
  const css = read('src/assets/css/style.css');
  assert.match(css, /@media\(max-width:419px\)\{header\.site \.wrap\{gap:8px\}[^]*?details\.menu \.menu-txt\{position:absolute/);
  assert.ok(!css.includes('@media(max-width:374px)'), 'oude breakpoint 374px weg');
});

test('interne links naar /blog/beste-hybride-warmtepomp/ vanuit 3 pagina’s, elk met een eigen ankertekst', () => {
  buildLive();
  const ankers = ['hybride-of-all-electric', 'vergelijken', 'warmtepomp-kosten'].map((p) => {
    const s = read(`dist/${p}/index.html`);
    const m = s.match(/<a href="\/blog\/beste-hybride-warmtepomp\/">([^<]+)<\/a>/);
    assert.ok(m, `/${p}/ linkt niet naar de blog`);
    assert.ok(!/^beste hybride warmtepomp$/i.test(m[1].trim()), `/${p}/: geen exacte-match-anker`);
    return m[1].trim().toLowerCase();
  });
  assert.equal(new Set(ankers).size, 3, `ankers moeten verschillen: ${ankers.join(' | ')}`);
});

test('hybride warmtepomp kosten: eigen gids op WM (verhuisd van VM), in sitemap en gelinkt vanuit 3 pagina’s', () => {
  const s = read('dist/hybride-warmtepomp-kosten/index.html');
  assert.match(s, /<link rel="canonical" href="https:\/\/warmtepompenmatch.nl\/hybride-warmtepomp-kosten\/">/);
  assert.match(s, /"@type":"Article"/); assert.match(s, /"@type":"FAQPage"/); assert.match(s, /"@type":"BreadcrumbList"/);
  assert.match(s, /milieucentraal\.nl\/energie-besparen\/duurzaam-verwarmen-en-koelen\/hybride-warmtepomp\//);
  assert.match(read('dist/sitemap.xml'), /<loc>https:\/\/warmtepompenmatch.nl\/hybride-warmtepomp-kosten\/<\/loc>/);
  for (const p of ['hybride-of-all-electric', 'warmtepomp-kosten', 'blog/beste-hybride-warmtepomp']) assert.match(read(`dist/${p}/index.html`), /href="\/hybride-warmtepomp-kosten\/"/, p);
  assert.ok(!read('dist/warmtepomp-kosten/index.html').includes('verduurzaammatch.nl/hybride-warmtepomp-kosten'));
});
