// /privacy/ + home-FAQ bij partnerlinks Groenpand/TradeTracker en Huisassist/Daisycon.
// Privacy-datumlift 30-11 (Daisycon-hosts). Home-FAQ is ongewijzigd; de hero wel (stijl 30-11), dus de homedatum is 30-11.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { PRIVACY_UPDATED, netwerkenVan } from '../src/privacy-avg.mjs';
import { GROENPAND_TT_URL, HUISASSIST_URL, ESSENT_ISOLATIE_URL, ENERGIEDIRECT_URL, FRANK_ENERGIE_URL, NEXTENERGY_URL, PARTNERLINKS } from '../src/lib/partnerlinks.js';
import { revisieDatum } from './nuchter-datums-helper.mjs';

execSync('node build.mjs', { env: { ...process.env, BASE: '', PREVIEW: '' }, stdio: 'ignore' });
const lees = (p) => readFileSync(`dist${p === '/' ? '/index.html' : p + 'index.html'}`, 'utf8');
const homeD = revisieDatum('/', '2026-11-30');

test('privacy-partners: lastmod 2026-11-30, TradeTracker en Daisycon, geen verzonnen cookies', () => {
  assert.equal(PRIVACY_UPDATED, '2026-11-30');
  assert.equal(Object.keys(PARTNERLINKS).length, 0);
  const nw = netwerkenVan({ groenpand: GROENPAND_TT_URL, huisassist: HUISASSIST_URL, essentisolatie: ESSENT_ISOLATIE_URL, energiedirect: ENERGIEDIRECT_URL, frankenergie: FRANK_ENERGIE_URL, nextenergy: NEXTENERGY_URL });
  assert.deepEqual(nw.map((n) => n.naam), ['TradeTracker', 'Daisycon']);
  const h = lees('/privacy/');
  assert.match(h, /Laatst bijgewerkt <time datetime="2026-11-30">/);
  assert.match(h, /Sommige knoppen zijn partnerlinks/);
  assert.match(h, /<span class="ecta-label">Partnerlink<\/span>/);
  assert.match(h, /rel="sponsored nofollow noopener"/);
  assert.match(h, /dan kunnen wij daardoor een vergoeding krijgen/);
  assert.match(h, /Dat kost jou niets extra/);
  assert.match(h, /via de affiliatenetwerken TradeTracker en Daisycon/);
  assert.doesNotMatch(h, /via het affiliatenetwerk TradeTracker en Daisycon/);
  assert.match(h, /TradeTracker/);
  assert.match(h, /Daisycon/);
  assert.match(h, /href="https:\/\/tradetracker.com\/nl\/privacy-policy\/"/);
  assert.match(h, /href="https:\/\/daisycon.com\/en\/legal-information\/privacy-policy\/"/);
  assert.match(h, /analytics\.groenpand\.nl/);
  assert.match(h, /glp8\.net/);
  assert.match(h, /jf79\.net/);
  assert.match(h, /lt45\.net/);
  assert.match(h, /partners\.nextenergy\.nl/);
  assert.match(h, /Essent Isolatie/);
  assert.match(h, /Frank Energie/);
  assert.match(h, /NextEnergy/);
  assert.match(h, /energiedirect/);
  assert.match(h, /zet zelf geen cookies bij die klik/);
  assert.doesNotMatch(h, /__tdat40779/); // geen onbevestigde cookienaam
  assert.doesNotMatch(h, /Op dit moment staan er geen partnerlinks/);
  assert.doesNotMatch(h, /Impact/);
  const sm = readFileSync('dist/sitemap.xml', 'utf8');
  assert.match(sm, /<loc>https:\/\/warmtepompenmatch\.nl\/privacy\/<\/loc><lastmod>2026-11-30<\/lastmod>/);
  assert.ok(sm.includes(`<loc>https://warmtepompenmatch.nl/</loc><lastmod>${homeD}</lastmod>`));
});

test('home-FAQ: verdienen via partnerlinks, homedatum 30-11 (hero-stijl, FAQ ongewijzigd)', () => {
  const h = lees('/');
  assert.match(h, /Verdient WarmtepompenMatch aan de merken\?/);
  assert.match(h, /Ja, via partnerlinks/);
  assert.doesNotMatch(h, /Nu niet\. Komt er later een partnerlink/);
  assert.match(h, new RegExp(`bijgewerkt op <time datetime="${homeD}">`));
  assert.match(h, /"name":"Verdient WarmtepompenMatch aan de merken\?"/);
  assert.match(h, /Ja, via partnerlinks/);
});
