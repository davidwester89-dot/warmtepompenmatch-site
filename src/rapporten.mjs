// Betaalde rapporten (24-12-2026): bestelblok en verwijsblok voor alle vier, plus de pagina's voor geluid, radiatoren en koellast.
import { SITE, ORG } from './layout.mjs';
import { esc } from './layout.mjs';
import { faqHtml } from './parts.mjs';
import { leadCta } from './offerte.mjs';
import { woningIcoon } from './woning-iconen.mjs';
import { PRIJZEN, RAPPORTEN, LOGO_PRIJS, exclBtw } from './lib/prijzen.js';
import { WONINGTYPES, BOUWJAREN, GLAS, VENTILATIE, KIEREN } from './lib/warmteverlies.js';
import { PLEK, BRON, HOOGTE, geluid } from './lib/geluid.js';
import { MASSA } from './lib/koellast.js';
import { TYPES, perMeter } from './lib/radiatoren.js';

export const RAPPORTEN_UPD = '2026-12-24';
export const RAPPORT_WORKER = 'https://wpm-rapport.matchteller.workers.dev';
export const LOS = Object.keys(RAPPORTEN).reduce((s, k) => s + PRIJZEN[k], 0); // vier losse rapporten samen
/** Bestelblok. o: { kop, tekst, punten } */
export const koopBlok = (product, o) => `<section class="card wv-koop" id="rapport" aria-labelledby="wv-koop-h"><div><h2 id="wv-koop-h">${o.kop}</h2><p>${o.tekst}</p><ul class="wv-koop-lijst">${o.punten.map((x) => `<li>${x}</li>`).join('')}</ul></div>
<form id="wv-koop-form" class="wv-koop-form" novalidate><fieldset class="wv-keuze"><legend class="sr-only">Wat wil je bestellen?</legend><label><input type="radio" name="keuze" value="los" checked><span><strong>Alleen dit rapport</strong> € ${PRIJZEN[product]}</span></label><label><input type="radio" name="keuze" value="pakket"><span><strong>Alle vier de rapporten</strong> € ${PRIJZEN.pakket} in plaats van € ${LOS}<small>Warmteverlies, geluid, radiatoren en koellast</small></span></label></fieldset><p class="wv-prijs" id="wv-prijs">€ ${PRIJZEN[product]} <small>incl. btw, eenmalig</small></p><div class="field"><label for="wv-naam">Naam</label><input type="text" id="wv-naam" name="naam" autocomplete="name" maxlength="80"></div><div class="field"><label for="wv-email">E-mailadres</label><input type="email" id="wv-email" name="email" autocomplete="email" required maxlength="120"></div><label class="wv-zak-check"><input type="checkbox" id="wv-zak"> Ik reken af als bedrijf</label><fieldset class="wv-zak" id="wv-zak-velden" hidden><legend class="sr-only">Bedrijfsgegevens voor de factuur</legend><div class="field"><label for="wv-bedrijf">Bedrijfsnaam</label><input type="text" id="wv-bedrijf" autocomplete="organization" maxlength="100"></div><div class="field"><label for="wv-btwnr">Btw-nummer <small>(optioneel)</small></label><input type="text" id="wv-btwnr" maxlength="20" placeholder="NL123456789B01"></div><div class="field"><label for="wv-adres">Adres</label><input type="text" id="wv-adres" autocomplete="street-address" maxlength="100"></div><div class="wv-zak-rij"><div class="field"><label for="wv-postcode">Postcode</label><input type="text" id="wv-postcode" autocomplete="postal-code" maxlength="12"></div><div class="field"><label for="wv-plaats">Plaats</label><input type="text" id="wv-plaats" autocomplete="address-level2" maxlength="60"></div></div><div class="field"><label for="wv-land">Land</label><select id="wv-land" autocomplete="country"><option value="NL">Nederland</option><option value="BE">België</option><option value="DE">Duitsland</option><option value="LU">Luxemburg</option><option value="FR">Frankrijk</option></select></div><label class="wv-zak-check"><input type="checkbox" id="wv-logo-aan"> Eigen logo op het rapport <small>(+ € ${LOGO_PRIJS})</small></label><div class="field" id="wv-logo-veld" hidden><label for="wv-logo">Je logo <small>(PNG, JPG of WebP)</small></label><input type="file" id="wv-logo" accept="image/png,image/jpeg,image/webp"><img id="wv-logo-voorbeeld" class="wv-logo-vb" alt="" hidden></div><p class="sub" id="wv-zak-excl">€ ${exclBtw(PRIJZEN[product])} excl. btw. Met een geldig btw-nummer uit een ander EU-land wordt de btw verlegd.</p></fieldset><label class="wv-akkoord"><input type="checkbox" id="wv-akkoord" required> <span>Ik ga akkoord met de <a href="/voorwaarden/" target="_blank" rel="noopener">algemene voorwaarden</a>, begrijp dat het rapport een indicatie is en wil het direct na betaling ontvangen. Daarmee vervalt mijn herroepingsrecht.</span></label><button type="submit" class="btn">Betaal en download je rapport</button><p class="sub" id="wv-koop-status" aria-live="polite"></p><p class="sub">Betalen via Mollie, bijvoorbeeld met iDEAL. Het rapport is gebaseerd op je invoer hierboven.</p></form></section>`;

/** Kaarten naar de andere berekeningen. */
export const meerBerekeningen = (product) => `<section class="wv-meer-b"><h2>Meer berekeningen voor je warmtepomp</h2><div class="grid cards">${Object.entries(RAPPORTEN).filter(([k]) => k !== product).map(([, r]) => `<a class="card" href="${r.pad}"><h3>${r.kort}</h3><p>${r.wat}</p><span class="more">Naar de rekentool →</span></a>`).join('')}</div></section>`;

const sel = (o, def) => Object.entries(o).map(([k, v]) => `<option value="${k}"${k === def ? ' selected' : ''}>${esc(v.naam)}</option>`).join('');
const veld = (id, label, inhoud, hint = '', attrs = '') => `<div class="field"${attrs}><label for="${id}">${label}</label>${inhoud}${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
const getalveld = (id, name, eenheid, value = '', ph = '') => `<div class="inline"><input type="text" inputmode="decimal" id="${id}" name="${name}" value="${value}"${ph ? ` placeholder="${ph}"` : ''}><span class="unit">${eenheid}</span></div>`;
const check = (name, label) => `<label class="check"><input type="checkbox" name="${name}"><span>${label}</span></label>`;
const slot = (tekst, knop, cta) => `<p class="wv-slot"><strong>Je uitkomst staat klaar.</strong> ${tekst}</p><p><a class="btn" href="#rapport" data-cta="${cta}">${knop}</a></p>`;
const faqSchema = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
const pagina = (p, faq) => ({
  og: 'home', noCta: false, lastmod: RAPPORTEN_UPD, stamp: { updated: RAPPORTEN_UPD }, connect: RAPPORT_WORKER, parents: [['/gidsen/', 'Gidsen']], navPath: '/gidsen/', ...p,
  schema: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: p.h1, url: SITE.domain + p.path, description: p.description, inLanguage: 'nl-NL', isAccessibleForFree: true, publisher: ORG, datePublished: RAPPORTEN_UPD, dateModified: RAPPORTEN_UPD }, faqSchema(faq)],
});
const opslag = (p) => ['Slaan jullie mijn gegevens op?', `Tijdens het invullen niet: de berekening gebeurt in je eigen browser. Bestel je het rapport van € ${p}, dan slaan we je invoer, naam en e-mailadres op voor de levering, de factuur en onze boekhouding. Meer staat in <a href="/privacy/#rapport">privacy en cookies</a>.`];

// ---- Geluid van de buitenunit ----
const nl1 = (x) => x.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const minM = (db, plek) => nl1(Math.ceil(geluid({ db, soort: 'lw', plek, afstand: 5 }).minAfstand[plek] * 10 - 1e-9) / 10);
const glTabel = () => `<div class="table-wrap"><table class="data stack"><caption class="sr-only">Afstand tot de erfgrens per geluidsvermogen</caption><thead><tr><th scope="col">Geluidsvermogen (LwA)</th><th scope="col">Vrij</th><th scope="col">Bij één muur</th><th scope="col">In een hoek</th></tr></thead><tbody>${[50, 53, 56, 59, 62].map((d) => `<tr><th scope="row">${d} dB</th><td class="n" data-l="Vrij">${minM(d, 'vrij')} m</td><td class="n" data-l="Bij één muur">${minM(d, 'muur')} m</td><td class="n" data-l="In een hoek">${minM(d, 'hoek')} m</td></tr>`).join('')}</tbody></table></div>`;
const glFaq = [
  ['Hoeveel geluid mag een warmtepomp maken?', 'Op de erfgrens met een andere woning hoogstens 40 dB van 19:00 tot 07:00 uur. Overdag mag het 45 dB zijn als de unit meerdere standen heeft. Dat staat in artikel 4.107 van het Besluit bouwwerken leefomgeving. Alle regels lees je in <a href="/warmtepomp-geluid/">warmtepomp en geluid</a>.'],
  ['Waar vind ik het geluidsvermogen van mijn warmtepomp?', 'Op het energielabel en het productblad, als LwA of geluidsvermogen buiten, in dB. Zie je alleen het geluid op 1 of 3 meter, kies dat dan in de rekentool. Wij rekenen het om.'],
  ['Wat kost een geluidsberekening voor een warmtepomp?', `Een adviesbureau vraagt ongeveer € 115 tot € 200. Ons rapport kost € ${PRIJZEN.geluid} en is een indicatie op basis van je eigen invoer.`],
  ['Is dit de officiële geluidsberekening?', 'Nee. De overheid heeft een eigen rekentool bij de Omgevingsregeling. Vraagt je gemeente om bewijs, of zijn er al klachten, laat dan die berekening maken. Met ons rapport weet je vooraf of een plek kansrijk is en hoe stil de unit moet zijn.'],
  ['Helpt een schutting tegen het geluid?', 'Alleen een scherm zonder kieren van minstens 1,8 meter hoog en 10 kg per m². Dan reken je met 5 dB minder. Een gewone schutting met kieren helpt nauwelijks.'],
  opslag(PRIJZEN.geluid),
];
export const geluidTool = pagina({
  path: RAPPORTEN.geluid.pad, title: 'Geluidsberekening warmtepomp: mag hij daar staan?', h1: 'Geluidsberekening voor je warmtepomp', crumb: 'Geluidsberekening',
  description: 'Bereken het geluid van je warmtepomp op de erfgrens: 40 dB in de avond en nacht. Vul de unit, de plek en de afstand in en krijg je uitkomst als rapport.',
  scripts: ['/js/geluid.js'],
  body: `<h1>Geluidsberekening voor je warmtepomp</h1><p class="lead">Een buitenunit mag op de erfgrens van de buren hoogstens 40 dB maken in de avond en nacht. Vul in welke unit je wilt en waar hij komt. Je ziet meteen welke maatregel het meeste scheelt. Of de unit daar mag staan en hoe stil hij moet zijn, lees je in je rapport van € ${PRIJZEN.geluid}.</p>
<div class="grid calc"><form class="calc-form card" id="gl-form" novalidate>
${veld('gl-db', 'Geluid van de buitenunit', getalveld('gl-db', 'db', 'dB', '', 'Bijv. 57'), 'Staat op het energielabel en het productblad.')}
${veld('gl-soort', 'Welke waarde is dat?', `<select id="gl-soort" name="soort">${sel(BRON, 'lw')}</select>`)}
${veld('gl-nacht', 'Geluid in de stille stand', getalveld('gl-nacht', 'dbnacht', 'dB'), 'Alleen invullen als de unit een aparte stand voor avond en nacht heeft.')}
${veld('gl-hoogte', 'Waar komt de unit?', `<select id="gl-hoogte" name="hoogte">${sel(HOOGTE, 'grond')}</select>`)}
${veld('gl-plek', 'Wat staat er in de buurt?', `<select id="gl-plek" name="plek">${sel(PLEK, 'muur')}</select>`, 'Muren weerkaatsen geluid, ook die van je eigen huis.')}
${veld('gl-afstand', 'Afstand tot de erfgrens', getalveld('gl-afstand', 'afstand', 'meter', '', 'Bijv. 4'), 'Kortste afstand van de unit tot de grens met de buren.')}
<div id="gl-scherm-veld">${check('scherm', 'Er staat een dicht scherm op de erfgrens (1,8 meter hoog, zonder kieren, minstens 10 kg per m²)')}</div>
<details class="wv-meer"><summary>Meer instellingen</summary>
${veld('gl-omkasting', 'Omkasting: hoeveel dB minder?', getalveld('gl-omkasting', 'omkasting', 'dB'), 'Opgave van de leverancier, meestal 2 tot 5 dB.')}
${veld('gl-tonaal', 'Toeslag voor bromtoon', getalveld('gl-tonaal', 'tonaal', 'dB'), 'Opgave van de fabrikant, 0 tot 6 dB. Onbekend? Laat leeg.')}
${check('raam', 'Er is ook een raam of deur van een andere woning op hetzelfde perceel, zoals een bovenwoning, of een raam dat boven het scherm uitkijkt')}
${veld('gl-raam', 'Afstand tot dat raam', getalveld('gl-raam', 'raamafstand', 'meter'), '', ' id="gl-raam-veld" hidden')}
</details></form>
<aside class="card result" id="wv-result" aria-live="polite" data-verberg="1"><h2>Jouw buitenunit</h2><p id="gl-leeg">Vul het geluid van de unit en de afstand tot de erfgrens in.</p><div id="gl-klaar" hidden>${slot('In je rapport: hoeveel dB er op de erfgrens aankomt, of dat mag, hoe stil de unit op deze plek moet zijn en hoe ver hij van de grens moet staan.', 'Bekijk je geluidsberekening', 'geluid_uitkomst')}<details open><summary>Wat scheelt een maatregel?</summary><table class="kv wv-tab"><caption class="sr-only">Minder geluid per maatregel</caption><tbody id="gl-maat"></tbody></table></details></div></aside></div>
${koopBlok('geluid', { kop: 'Je geluidsrapport als PDF', tekst: 'Alles over de plek van je buitenunit op papier. Leg het naast je offerte of laat het aan je buren zien.', punten: ['Geluid op de erfgrens, overdag en \'s nachts', 'Hoogste geluidsvermogen dat op deze plek past', 'Kleinste afstand vrij, bij een muur en in een hoek', 'Welke maatregel genoeg is', 'Direct te downloaden, met factuur'] })}
${leadCta('allelectric', 'geluid_tool')}
<section class="prose"><h2>Hoe ver moet een warmtepomp van de erfgrens staan?</h2><p>De wet noemt geen afstand in meters, alleen het geluid dat bij de buren mag aankomen. Hoe ver dat is, hangt af van het geluidsvermogen van de unit en van de muren eromheen. Dit zijn de afstanden voor 40 dB in de avond en nacht, met 3 dB marge:</p>${glTabel()}
<h2>Waarom de plek zoveel uitmaakt</h2><p>Een muur kaatst het geluid terug. Bij één muur komt er 3 dB meer bij de buren aan dan bij een vrije plek, in een hoek zelfs 6 dB. Daardoor moet dezelfde unit in een hoek twee keer zo ver van de erfgrens staan. Twee keer zo ver weg scheelt 6 dB. Nog geen unit gekozen? <a href="/vergelijken/">Vergelijk warmtepompen per merk</a> en let op het geluidsvermogen.</p>
<h2>Zo rekent deze tool</h2><p>We beginnen met het geluidsvermogen van de unit en tellen er 3 dB marge bij op. Daarna gaat er geluid af door de afstand, een dicht scherm of een omkasting. De afname per meter komt uit de tabel van <a href="https://www.odtwente.nl/kennisbank/warmtepomp-airco-en-geluid/" rel="noopener">Omgevingsdienst Twente</a>, de grenzen uit het <a href="https://iplo.nl/regelgeving/regels-voor-activiteiten/technische-bouwactiviteit/nieuwbouw/rijksregels/geluid-bouwwerkinstallaties/" rel="noopener">Besluit bouwwerken leefomgeving</a>. Het is een indicatie en niet de officiële berekening voor je gemeente.</p>
${faqHtml(glFaq)}</section>${meerBerekeningen('geluid')}`,
}, glFaq);

// ---- Radiatorencheck ----
const w22 = perMeter('t22', 600);
const pct = (dT, n) => Math.round((dT / 50) ** n * 100);
const rdTabel = () => `<div class="table-wrap"><table class="data stack"><caption class="sr-only">Vermogen per meter radiator van 60 cm hoog</caption><thead><tr><th scope="col">Radiator, 60 cm hoog</th><th scope="col">75/65 °C</th><th scope="col">55/45 °C</th><th scope="col">45/35 °C</th></tr></thead><tbody>${['t11', 't21', 't22', 't33'].map((t) => { const w = perMeter(t, 600); const f = (dT) => `${(Math.round((w * (dT / 50) ** TYPES[t].n) / 10) * 10).toLocaleString('nl-NL')} W`; return `<tr><th scope="row">${TYPES[t].naam.split(':')[0]}</th><td class="n" data-l="75/65 °C">${f(50)}</td><td class="n" data-l="55/45 °C">${f(30)}</td><td class="n" data-l="45/35 °C">${f(20)}</td></tr>`; }).join('')}</tbody></table></div>`;
const rdFaq = [
  ['Hoe bereken ik het vermogen van een radiator?', `Kijk welk type je hebt en meet de hoogte en de lengte. Een radiator type 22 van 60 cm hoog geeft ongeveer ${(Math.round(w22 / 50) * 50).toLocaleString('nl-NL')} W per meter bij water van 75 graden. Bij een warmtepomp is het water koeler en geeft dezelfde radiator veel minder.`],
  ['Hoe zie ik welk type radiator ik heb?', 'Kijk van bovenaf in de radiator. Het eerste cijfer is het aantal platen, het tweede het aantal lagen ribben ertussen. Type 22 heeft dus twee platen en twee lagen ribben.'],
  ['Zijn mijn radiatoren geschikt voor een warmtepomp?', 'Dat hangt af van het warmteverlies van de kamer en de maat van de radiator. Wordt je huis op een koude dag warm met een aanvoer van 55 °C, dan passen je radiatoren bij de meeste warmtepompen. Hoe lager de temperatuur, hoe zuiniger de warmtepomp.'],
  ['Hoeveel vermogen verliest een radiator bij lage temperatuur?', `Bij water van 55/45 °C geeft een radiator nog ongeveer ${pct(30, 1.3)}% van het vermogen op papier, bij 45/35 °C ongeveer ${pct(20, 1.3)}%. Dat geldt bij 20 °C in de kamer.`],
  ['Moet ik al mijn radiatoren vervangen?', 'Meestal niet. Vaak is de radiator in één of twee kamers te klein, zoals in de woonkamer of de badkamer. Die kamers bepalen hoe warm het water voor het hele huis moet zijn. Ventilatoren onder de radiator zijn soms ook genoeg.'],
  opslag(PRIJZEN.radiatoren),
];
export const radiatorTool = pagina({
  path: RAPPORTEN.radiatoren.pad, title: 'Radiator vermogen berekenen voor je warmtepomp', h1: 'Radiator vermogen berekenen voor een warmtepomp', crumb: 'Radiatoren berekenen',
  description: 'Bereken per kamer het vermogen van je radiatoren bij 55 en 45 graden en zie in je rapport of ze groot genoeg zijn voor een warmtepomp.',
  scripts: ['/js/radiatoren.js'],
  body: `<h1>Radiator vermogen berekenen voor een warmtepomp</h1><p class="lead">Een warmtepomp werkt met koeler water dan een cv-ketel. Je radiatoren geven dan minder warmte. Vul je woning en je radiatoren in en zie welke kamer het krapst zit. Het vermogen per kamer, de watertemperatuur die je nodig hebt en welke radiatoren groter moeten, staan in je rapport van € ${PRIJZEN.radiatoren}.</p>
<div class="grid calc"><form class="calc-form card" id="rd-form" novalidate>
<fieldset class="q"><legend>Soort woning</legend><div class="opts">${Object.entries(WONINGTYPES).map(([k, v]) => `<label><input type="radio" name="type" value="${k}"${k === 'tussen' ? ' checked' : ''}><span>${woningIcoon(k)}${esc(v.naam)}</span></label>`).join('')}</div></fieldset>
<div class="oc-grid">${veld('rd-bouwjaar', 'Bouwjaar', `<select id="rd-bouwjaar" name="bouwjaar">${sel(BOUWJAREN, '1975-1991')}</select>`)}
${veld('rd-m2', 'Woonoppervlak', getalveld('rd-m2', 'm2', 'm²', '120'))}
${veld('rd-lagen', 'Verdiepingen', '<select id="rd-lagen" name="lagen"><option value="1">1</option><option value="2" selected>2</option><option value="3">3 (met verwarmde zolder)</option></select>', '', ' id="rd-lagen-veld"')}
${veld('rd-positie', 'Ligging appartement', '<select id="rd-positie" name="positie"><option value="midden">Tussen andere woningen</option><option value="boven">Bovenste verdieping</option><option value="onder">Begane grond</option></select>', '', ' id="rd-positie-veld" hidden')}
${veld('rd-glas', 'Ramen', `<select id="rd-glas" name="glas">${sel(GLAS, 'hrpp')}</select>`)}
${veld('rd-vent', 'Ventilatie', `<select id="rd-vent" name="ventilatie">${sel(VENTILATIE, 'c')}</select>`)}
${veld('rd-kieren', 'Tocht en kieren', `<select id="rd-kieren" name="kieren">${sel(KIEREN, 'normaal')}</select>`)}</div>
<fieldset class="q"><legend>Wat is er later geïsoleerd?</legend>${check('iso-gevel', 'Spouwmuur of gevel')}${check('iso-dak', 'Dak')}${check('iso-vloer', 'Vloer of bodem')}</fieldset>
<h2 class="h3">Je kamers en radiatoren</h2><p class="hint">We hebben je woning alvast in kamers verdeeld. Meet per kamer de hoogte en de lengte van de radiator. Kamers zonder maten slaan we over.</p>
<div id="rd-kamers"></div><div class="actions"><button type="button" class="btn ghost sm" id="rd-plus">Kamer toevoegen</button><button type="button" class="btn ghost sm" id="rd-reset">Opnieuw verdelen</button></div>
</form>
<aside class="card result km-vast" id="wv-result" aria-live="polite" data-verberg="1"><h2>Jouw radiatoren</h2><p id="rd-leeg">Vul bij minstens één kamer de lengte van de radiator in.</p><div id="rd-klaar" hidden>${slot('In je rapport: hoeveel watt elke kamer nodig heeft, wat je radiatoren leveren bij 55 en 45 °C, hoe warm het water moet zijn en welke radiatoren groter moeten.', 'Bekijk je radiatorenberekening', 'radiator_uitkomst')}<p class="sub" id="rd-teller"></p><details open><summary>Van krap naar ruim</summary><ol class="wv-iso" id="rd-volgorde"></ol><p class="sub">De krapste kamer bepaalt hoe warm het water moet zijn.</p></details></div></aside></div>
${koopBlok('radiatoren', { kop: 'Je radiatorenrapport als PDF', tekst: 'Per kamer zwart op wit of je radiator groot genoeg is. Zo weet je vooraf wat er moet gebeuren en controleer je de offerte van je installateur.', punten: ['Warmteverlies per kamer bij -10 °C', 'Vermogen van je radiatoren bij 55 en 45 °C', 'De aanvoertemperatuur die je huis nodig heeft', 'Nieuwe maat voor elke radiator die te klein is', 'Direct te downloaden, met factuur'] })}
${leadCta('allelectric', 'radiator_tool')}
<section class="prose"><h2>Hoeveel watt geeft een radiator?</h2><p>Fabrikanten noemen het vermogen bij water van 75 graden aanvoer en 65 graden retour. Een warmtepomp werkt het liefst met 35 tot 55 graden. Zoveel blijft er dan over per meter radiator, bij 20 °C in de kamer:</p>${rdTabel()}
<h2>Welke temperatuur heb je nodig?</h2><p>Hoe koeler het water, hoe minder stroom de warmtepomp gebruikt. Met 45 graden zit je goed voor een zuinige all-electric warmtepomp. Tot 55 graden kan bijna elke warmtepomp het aan. Heb je meer nodig, dan kun je eerst isoleren, grotere radiatoren plaatsen of kiezen voor <a href="/hybride-of-all-electric/">hybride</a>.</p>
<h2>Test het op een koude dag</h2><p>Zet de aanvoertemperatuur van je cv-ketel op 55 graden en kijk of elke kamer warm wordt. De kamer die achterblijft, is de kamer waar de radiator te klein is. De berekening laat zien hoeveel groter hij moet zijn.</p>
<h2>Zo rekent deze tool</h2><p>Voor elke kamer berekenen we het warmteverlies bij -10 °C op basis van ISSO 51, net als in de <a href="/warmteverliesberekening/">warmteverliesberekening</a>. Daarnaast leggen we wat je radiator levert bij minder heet water, volgens de norm EN 442. Het vermogen per type is een gangbare waarde. Staat het precieze vermogen op je radiator of in de papieren, vul dat dan in.</p>
${faqHtml(rdFaq)}</section>${meerBerekeningen('radiatoren')}`,
}, rdFaq);

// ---- Koellast ----
const klFaq = [
  ['Hoe bereken ik het koelvermogen voor een kamer?', 'Tel de warmte op die op een warme dag binnenkomt: zon door de ramen, warme lucht, het dak, mensen en apparaten. In de meeste kamers is de zon veruit de grootste post. Een vast getal per m² klopt daarom vaak niet.'],
  ['Hoeveel watt koeling heb je nodig per m²?', 'Een kamer op het noorden of met screens heeft vaak genoeg aan 20 tot 40 W per m². Een woonkamer met veel glas op het westen zonder zonwering kan boven de 60 W per m² komen.'],
  ['Kan mijn warmtepomp het huis koelen?', 'Veel lucht-water warmtepompen kunnen koelen via vloerverwarming of ventilatorconvectoren. Via de vloer haal je ongeveer 20 W per m². Dat haalt de scherpe kantjes eraf, maar is op een hete dag zonder zonwering vaak te weinig.'],
  ['Kun je koelen met gewone radiatoren?', 'Nauwelijks. Radiatoren geven weinig koude af en er kan condens op komen. Gebruik liever vloerkoeling, een ventilatorconvector of een airco.'],
  ['Wat scheelt buitenzonwering?', 'Een screen of rolluik houdt het grootste deel van de zonnewarmte tegen. Een gordijn binnen helpt veel minder, omdat de warmte dan al in de kamer is.'],
  ['Is dit een berekening volgens NEN 5067?', 'Nee. We gebruiken een eenvoudigere methode die op ISSO-publicatie 8 lijkt. Voor een groot systeem of een bouwaanvraag laat je een adviesbureau rekenen.'],
  opslag(PRIJZEN.koellast),
];
export const koellastTool = pagina({
  path: RAPPORTEN.koellast.pad, title: 'Koelvermogen berekenen per kamer (koellast)', h1: 'Koelvermogen berekenen per kamer', crumb: 'Koelvermogen berekenen',
  description: 'Bereken de koellast per kamer: hoeveel koelvermogen je nodig hebt, of vloerkoeling met je warmtepomp genoeg is en wat zonwering scheelt.',
  scripts: ['/js/koellast.js'],
  body: `<h1>Koelvermogen berekenen per kamer</h1><p class="lead">Wil je met je warmtepomp of een airco koelen, dan moet je weten hoeveel warmte er op een zomerdag binnenkomt: de koellast. Vul je kamers in en zie waar de warmte vandaan komt en wat zonwering scheelt. Het koelvermogen per kamer en of vloerkoeling genoeg is, staan in je rapport van € ${PRIJZEN.koellast}.</p>
<div class="grid calc"><form class="calc-form card" id="kl-form" novalidate><div class="oc-grid">
${veld('kl-bouwjaar', 'Bouwjaar', `<select id="kl-bouwjaar" name="bouwjaar">${sel(BOUWJAREN, '1975-1991')}</select>`)}
${veld('kl-glas', 'Soort glas', `<select id="kl-glas" name="glas">${sel(GLAS, 'hrpp')}</select>`)}
${veld('kl-massa', 'Muren en vloeren', `<select id="kl-massa" name="massa">${sel(MASSA, 'zwaar')}</select>`)}
${veld('kl-buiten', 'Buitentemperatuur', '<select id="kl-buiten" name="buiten"><option value="28" selected>Warme dag, 28 °C</option><option value="32">Hete dag, 32 °C</option><option value="35">Hittegolf, 35 °C</option></select>')}
${veld('kl-binnen', 'Gewenste temperatuur binnen', getalveld('kl-binnen', 'binnen', '°C', '25'))}</div>
${check('iso-dak', 'Het dak is later geïsoleerd')}
<h2 class="h3">Kamers die je wilt koelen</h2><p class="hint">Pas de voorbeeldkamers aan naar je eigen huis.</p>
<div id="kl-kamers"></div><div class="actions"><button type="button" class="btn ghost sm" id="kl-plus">Kamer toevoegen</button></div>
</form>
<aside class="card result km-vast" id="wv-result" aria-live="polite" data-verberg="1"><h2>Jouw koellast</h2><p id="kl-leeg" hidden>Vul minstens één kamer in.</p><div id="kl-klaar">${slot('In je rapport: het koelvermogen per kamer en voor alle kamers samen, of vloerkoeling genoeg is, welke airco past en wat er overblijft met zonwering.', 'Bekijk je koellastberekening', 'koellast_uitkomst')}<details open><summary>Waar komt de warmte vandaan?</summary><table class="kv wv-tab"><caption class="sr-only">Opbouw koellast</caption><tbody id="kl-posten"></tbody></table></details><details open><summary>Wat scheelt buitenzonwering?</summary><ul class="wv-iso" id="kl-screen"></ul></details><details open><summary>Van warm naar koel</summary><ol class="wv-iso" id="kl-volgorde"></ol></details></div></aside></div>
${koopBlok('koellast', { kop: 'Je koellastrapport als PDF', tekst: 'Weet hoeveel koeling elke kamer nodig heeft voordat je een airco koopt of je warmtepomp laat koelen.', punten: ['Koelvermogen per kamer en samen', 'Of vloerkoeling per kamer genoeg is', 'Passende maat airco, met en zonder zonwering', 'Hoe laat het in welke kamer het warmst is', 'Direct te downloaden, met factuur'] })}
${leadCta('allelectric', 'koellast_tool')}
<section class="prose"><h2>Wat is koellast?</h2><p>De koellast is de warmte die je op een warme dag uit een kamer moet halen om hem koel te houden, in watt. Het is het omgekeerde van het <a href="/warmteverliesberekening/">warmteverlies</a> in de winter. Met alleen het vloeroppervlak kom je er niet: twee kamers van dezelfde maat kunnen een factor drie verschillen door de zon.</p>
<h2>Zon op het westen telt het zwaarst</h2><p>Ramen op het oosten vangen de ochtendzon, als het buiten nog koel is. Op het westen valt de zon binnen als het huis al is opgewarmd. Op het zuiden staat de zon in de zomer hoog en komt er per m² glas iets minder binnen. Buitenzonwering houdt ongeveer driekwart van die warmte tegen.</p>
<h2>Koelen met een warmtepomp of een airco?</h2><p>Een warmtepomp met vloerverwarming koelt stil en zuinig, maar het vermogen is beperkt tot ongeveer 20 W per m². Kouder water kan niet, want dan ontstaat er condens. Een <a href="/blog/lucht-lucht-warmtepomp-kosten/">lucht-lucht warmtepomp</a> (airco) koelt sneller en droogt de lucht ook. Begin met zonwering: dan kan het systeem kleiner.</p>
<h2>Zo rekent deze tool</h2><p>We volgen de globale methode van kennisbank <a href="https://klimapedia.nl/module/globale-koelbehoefteberekening/" rel="noopener">Klimapedia</a>. Per kamer tellen we op vijf momenten van de dag de zon, het glas, het dak, verse lucht, mensen en apparaten op. Zware muren en vloeren dempen de piek. Het hoogste moment telt. De uitkomst is een indicatie op basis van je eigen invoer.</p>
${faqHtml(klFaq)}</section>${meerBerekeningen('koellast')}`,
}, klFaq);

/** Rapportpagina voor alle producten (noindex): de browser haalt de stand op bij wpm-rapport en maakt het rapport. */
export const rapportPagina = {
  path: '/rapport/', title: `Je rapport | ${SITE.name}`, h1: 'Je rapport', crumb: 'Rapport', og: 'home', noindex: true, noCta: true,
  description: `Je rapport van ${SITE.name}.`, scripts: ['/js/warmteverlies-rapport.js'], connect: `${RAPPORT_WORKER} https://mailsync.matchteller.workers.dev`,
  body: `<div class="wvr" id="wvr" data-worker="${RAPPORT_WORKER}"><h1>Je rapport</h1><p class="lead" id="wvr-status">Even geduld, we halen je rapport op.</p></div>`,
};
export const RAPPORT_PAGINAS = [geluidTool, radiatorTool, koellastTool, rapportPagina];
