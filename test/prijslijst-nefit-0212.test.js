// Prijslijst-upgrade 2-12-2026: /merken/nefit-bosch/ krijgt title/meta, H2 'Nefit Bosch prijslijst 2026',
// drie hybride Box-bedragen uit de materiaallijsten (prijspeil 1-7-2026), FAQ + FAQPage en L7 op 2026-12-02. Geen merkknop.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { PRIJS_UPD, PRIJS_PADEN } from '../src/pages.mjs';

execSync('node build.mjs', { env: { ...process.env, BASE: '', PREVIEW: '' }, stdio: 'ignore' });
const h = readFileSync('dist/merken/nefit-bosch/index.html', 'utf8');
const title = (x) => (x.match(/<title>([^<]*)<\/title>/) || [])[1];
const meta = (x, n) => (x.match(new RegExp(`<meta name="${n}" content="([^"]*)"`)) || [])[1];

test('nefit prijslijst: title en meta binnen de lengte', () => {
  assert.equal(title(h), 'Nefit Bosch prijslijst 2027: hybride vanaf € 7.796 excl. btw');
  assert.ok(title(h).length <= 60);
  assert.ok(meta(h, 'description').length <= 155, meta(h, 'description'));
});

test('nefit prijslijst: H2 met Tower- en hybride Box-bedragen en bron', () => {
  assert.match(h, /<h2[^>]*>Nefit Bosch prijslijst 2027<\/h2>[\s\S]*€ 10\.964[\s\S]*€ 7\.796[\s\S]*€ 8\.245[\s\S]*€ 8\.693[\s\S]*prijspeil 1 januari 2027/ /* jaarwissel 31-12 */);
  assert.match(h, /materiaaloverzichten/);
});

test('nefit prijslijst: FAQ met 3 vragen en FAQPage; L7 2026-12-02 alleen op deze pagina', () => {
  assert.match(h, /"@type":"FAQPage"/);
  assert.match(h, /<summary>Wat kost een Nefit Bosch hybride warmtepomp volgens de prijslijst 2027\?<\/summary>/);
  assert.equal(PRIJS_UPD, '2026-12-02');
  assert.deepEqual([...PRIJS_PADEN], ['/merken/nefit-bosch/']);
  assert.match(h, /"dateModified":"2027-01-01/); // ISDE 2027 1-1 (lijst in merkpagina-sjabloon); daarvoor jaarwissel 2027 31-12; daarvoor bronlink 28-12; daarvoor maten van de buitenunit 27-12; daarvoor uitkomst warmteverlies geblurd 24-12 (tekstblok); daarvoor taalronde 21-12 (komma ISDE-alinea); daarvoor zoekronde 20-12 (lucht-lucht-inlink); daarvoor kruislinks zustersites 10-12; daarvoor offerteknop bovenaan 7-12; daarvoor verbeterplan 6-12 tilt de pagina verder (daarvoor offerteblok Slimster 3-12)
});
