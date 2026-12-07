import test from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { actievePartners, routing, categorieVan, valideer, iframeUrl, analytics, frameOrigins, embedOrigins, LEADPARTNERS, CATEGORIEEN } from '../src/lib/leads.js';
import { OPTIES } from '../src/lib/match.js';
import { buildLive, htmlFiles } from './helpers.js';

const IF = { naam: 'X', type: 'iframe', url: 'https://x.nl/form?a=1', origin: 'https://x.nl', privacy: 'https://x.nl/p', voor: ['hybride'], max: 3, prefill: { postcode: 'pc', woning: 'type', email: 'mail' }, subidParam: 'sub' };
const RD = { naam: 'Y', type: 'redirect', url: 'https://y.nl/c?x', privacy: 'https://y.nl/p', voor: ['hybride', 'allelectric'], max: 1 };
const A = { maatregel: 'hybride', postcode: '3512ab', woning: 'hoek', bouwjaar: '1975', wanneer: 'direct' };

test('leads: Slimster actief (3-12); offertepagina noindex en niet in sitemap, embed-CSP alleen op /offerte/', () => {
  assert.deepEqual(Object.keys(LEADPARTNERS), ['slimster']);
  const s = LEADPARTNERS.slimster;
  assert.equal(s.type, 'embed'); assert.equal(s.max, 4); assert.equal(s.product, 'HeatPump');
  assert.deepEqual(s.voor, ['hybride', 'allelectric']);
  assert.match(s.script, /^https:\/\/slimster\.nl\/embed\/[0-9a-f-]+\/embed\.js$/);
  assert.deepEqual(embedOrigins(LEADPARTNERS), ['https://slimster.nl', 'https://*.slimster.nl']);
  buildLive();
  const o = readFileSync('dist/offerte/index.html', 'utf8');
  assert.match(o, /noindex/); assert.match(o, /maximaal 4 installateurs/);
  // korte route 6-12: geen eigen vragenlijst meer, vinkje + knop direct in beeld; hybride en all-electric gaan naar hetzelfde Slimster-product, dus geen keuze
  assert.match(o, /<input type="hidden" name="maatregel" value="hybride">/); assert.doesNotMatch(o, /data-q="(postcode|woning|bouwjaar|wanneer)"/);
  assert.ok(o.indexOf('id="l-door"') > 0 && o.indexOf('id="l-door"') < o.indexOf('<h2>Zo werkt het</h2>'));
  assert.ok(o.indexOf('id="l-label" hidden>Aanvraag via') > o.indexOf('id="l-partner"'), 'Slimster pas onder het formulier genoemd (Dave 7-12)');
  assert.doesNotMatch(o, /type="checkbox"/, "geen vinkje meer (7-12): aanvraag en privacy regelt Slimster in het eigen formulier");
  assert.match(o, /script-src[^;]*https:\/\/slimster\.nl/);
  assert.doesNotMatch(o, /<script[^>]+slimster\.nl/, 'script van Slimster pas na toestemming en klik, niet in de HTML');
  for (const f of htmlFiles()) if (!f.includes('offerte')) assert.doesNotMatch(readFileSync(f, 'utf8'), /script-src[^;]*slimster/, f);
  assert.match(readFileSync('dist/js/lib/leads.config.js', 'utf8'), /"slimster":\{"naam":"Slimster","type":"embed"/);
  assert.ok(!readFileSync('dist/sitemap.xml', 'utf8').includes('/offerte/'));
  assert.match(readFileSync('dist/hybride-warmtepomp-kosten/index.html', 'utf8'), /class="leadcta"/);
  assert.match(readFileSync('dist/js/offerte.js', 'utf8'), /track\('lead_consent'[\s\S]*p\.type === 'embed'/);
});
test('leads: één partner per categorie, eerste wint; validatie partners', () => {
  assert.deepEqual(routing(actievePartners({ partners: { x: IF, y: RD } })), { hybride: 'x', allelectric: 'y' });
  assert.equal(categorieVan('hybride'), 'hybride'); assert.equal(categorieVan('bodem'), 'allelectric'); assert.equal(categorieVan('luchtlucht'), null);
  assert.throws(() => actievePartners({ partners: { z: { ...IF, url: 'http://x.nl' } } }));
  assert.throws(() => actievePartners({ partners: { z: { ...IF, origin: 'https://ander.nl' } } }));
  assert.throws(() => actievePartners({ partners: { z: { ...RD, voor: ['zonnepanelen'] } } }));
});
test('leads: validatie, prefill zonder contactgegevens, GA zonder postcode', () => {
  assert.deepEqual(valideer(A, OPTIES.woning, OPTIES.bouwjaar), {});
  const f = valideer({ ...A, postcode: '0123 AB', wanneer: 'x' }, OPTIES.woning, OPTIES.bouwjaar);
  assert.ok(f.postcode && f.wanneer);
  const u = new URL(iframeUrl(IF, { ...A, email: 'a@b.nl' }));
  assert.equal(u.searchParams.get('pc'), '3512 AB'); assert.equal(u.searchParams.get('type'), 'hoek'); assert.equal(u.searchParams.get('mail'), null); assert.equal(u.searchParams.get('sub'), 'wpm_hybride');
  const g = analytics(A, 'x');
  assert.deepEqual(g, { maatregel: 'hybride', termijn: 'direct', partner: 'x' });
  assert.ok(!JSON.stringify(g).includes('3512'));
  assert.deepEqual(frameOrigins({ x: IF, y: RD }), ['https://x.nl']);
});
test('leads preview (LEADS_PREVIEW=1): offertepagina met toestemming, zonder label partnerlink, overal noindex', () => {
  execSync('node build.mjs', { stdio: 'ignore', env: { ...process.env, BASE: '', GO_LIVE: '', LEADS_PREVIEW: '1' } });
  try {
    const o = readFileSync('dist/offerte/index.html', 'utf8');
    assert.match(o, /name="robots" content="noindex"/);
    assert.doesNotMatch(o, /class="toestemming"/);
    assert.doesNotMatch(o, /<span class="partner">\s*partner ?link/i);
    for (const k of ['postcode', 'woning', 'bouwjaar', 'wanneer']) assert.doesNotMatch(o, new RegExp(`data-q="${k}"`));
    assert.doesNotMatch(o, /type="email"|type="tel"/);
    assert.match(o, /<input type="hidden" name="maatregel" value="hybride">/, 'één partner zonder productverschil: geen keuzevraag');
    assert.match(readFileSync('dist/isde-subsidie-warmtepomp-2026/index.html', 'utf8'), /class="leadcta"[\s\S]*data-lead="hybride"/);
    assert.match(readFileSync('dist/privacy/index.html', 'utf8'), /id="offertes"/);
    assert.equal(readFileSync('dist/robots.txt', 'utf8'), 'User-agent: *\nDisallow: /\n');
    const js = readFileSync('src/assets/js/offerte.js', 'utf8').replace(/^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(js, /fetch\(|sendBeacon|XMLHttpRequest|localStorage/);
    assert.doesNotMatch(js, /ok\.checked/);
    assert.match(js, /ktOfferte\('formulier'/, 'D1-funnelteller via consent.js, niet zelf fetchen');
  } finally { buildLive(); }
});
