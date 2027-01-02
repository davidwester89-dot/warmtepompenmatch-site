import { SITE, esc, ORG, GA_ID, ICONS, fmtDate } from './layout.mjs';
import { AUTEUR } from './auteurs.mjs';
import { KEUZEHULP_HREF, KEUZEHULP_KNOP } from './cta-copy.mjs';
import { SOCIAL_POSTS } from './social-posts.mjs';
import { woningIcoon } from './woning-iconen.mjs';
import { kopkolom } from './sectie-iconen.mjs';
import { PRIVACY_UPDATED, cookieTabel, partnerNetwerk, grondslag, doorgifte, bewaartermijnen, rechten, rapportPrivacy, resultaatPrivacy } from './privacy-avg.mjs';
import { CONSENT_KEY } from './lib/consent.js';
import { PARTNERLINKS, GROENPAND_TT_URL, HUISASSIST_URL, ESSENT_ISOLATIE_URL, ENERGIEDIRECT_URL, FRANK_ENERGIE_URL, essentIsolatieKnop, energieContractKnoppen } from './lib/partnerlinks.js';
import { homeBody } from './home.mjs';
import { IDS, CHECKED, FEATURES, STERK_IN } from './lib/merken.js';
import { knop } from './lib/partnerlinks.js';
import { VRAGEN } from './lib/match.js';
import { TYPES, bereken, isde2026, isde2027, isdeVerschil, GASPRIJS, STROOMPRIJS, VASTRECHT_GAS } from './lib/kosten.js';
import { GROEPEN, PUNTEN, IDS_PUNTEN, ranglijst, metType } from './lib/checklist.js';
import { PRIJS_LBL, PRIJSLIJST, prijsCel, peerst, ptag, isPartner, M, by, bron, B, featureBronnen, matchCta, article, faqHtml, pcard, matrix, methodBox, fv, checklistTable, aanbodTekst, logoImg, eur } from './parts.mjs';
import { leadCta, privacyOffertes } from './offerte.mjs';
import { koopBlok, meerBerekeningen, RAPPORT_WORKER } from './rapporten.mjs';
import { PRIJZEN, RAPPORTEN, exclBtw } from './lib/prijzen.js';
import { LEADS_AAN } from './leads.config.mjs';
import { MODELLEN, QUATT, POSTEN as OC_POSTEN } from './lib/offertecheck.js';
import { warmteverlies, advies as wvAdvies, WONINGTYPES, BOUWJAREN, GLAS, VENTILATIE, KIEREN } from './lib/warmteverlies.js';
import { maatBlok, maatVs, maatBronnen } from './maten.mjs';
import { RESULTAAT_WORKER, RESULTAAT_AAN, mailBlok } from './lib/vervolg.js';
import { VS3, VS3_UPD, rijen as vs3Rijen, standaardFaq, LBL, NIET_VERGELIJKBAAR } from './vs-reeks.mjs';
// Checklistscores weggehaald (29-10-2026): bijgewerkt-datum, lastmod en dateModified van alle pagina's die een score toonden.
// (Daarvoor: quatt, remeha, vaillant en nefitbosch 2026-10-26, de rest 2026-10-17.)
export const SCORE_WEG = '2026-10-29';
// Home-FAQ over verdienen via partnerlinks (24-11). Stijl 30-11: "Gratis, zonder account" stond twee keer in de hero; de trustbar houdt het, de quizregel niet.
// Keuzehulp-start 30-11: pijl op de woningkaarten en de regel onder de kaarten weg. Datumlift 30-11.
// Hero-illustratie 30-11: pijlpunten weg, ventilator en luchtstroom bewegen. Zelfde datum.
export const HOME_UPD = '2026-11-30';
// Pictogrammen bij de vijf woningtypes (30-11). Lastmod en dateModified van /warmtepomp-keuzehulp/.
// De zichtbare bijgewerkt-stempel bestond al via de Huisassist-lift en schuift mee; geen tweede stempel.
export const WONING_UPD = '2026-11-30';
export const WONING_PADEN = new Set(['/warmtepomp-keuzehulp/']);
// Golf A (push 2-12): de PICTO_UPD-regexlift (elke <article> met <h2> → 30-11) is uit build.mjs. Die lift tilde elke nieuwe
// artikelpagina ongemerkt naar 30-11. Vaste vloer voor de vier pagina's die live op 30-11 staan en geen latere laag hebben,
// zodat hun lastmod/dateModified niet terugvalt (L7: nooit terug). Dist byte-gelijk aan cfae9ab na deze stap.
export const VAST_1130 = '2026-11-30';
export const VAST_1130_PADEN = new Set(['/blog/warmtepomp-huren-of-kopen/', '/blog/warmtepompboiler-kosten/', '/blog/warmtepomp-offerte-vergelijken/', '/over/']);
// Logo's van de merken in de tabellen (30-10-2026): bijgewerkt-datum, lastmod en dateModified van die pagina's (L7). Blogs: updated in de frontmatter.
export const LOGO_UPD = '2026-10-30';
export const LOGO_PADEN = new Set(['/merken/quatt/', '/merken/daikin/', '/warmtepomp-geluid/']);
// 'Niet vermeld' overal dezelfde uitleg (externe feedback nov): /vergelijken/, /over/, de merkpagina's (checklistzin) en hub /merken/ (L7, pushdatum).
export const EF_UPD = '2026-11-03';
// Hub /gidsen/ (L7-hubregel D, SC 02-11): max(deploy eigen laatste bodywijziging, deploy nieuwste kind) = 2026-10-30 (kinderen live 30-10 12:51 CET).
export const GIDSEN_UPD = '2026-11-09';
export const EF_PADEN = new Set(['/vergelijken/', '/over/', '/merken/', '/merken/daikin/', '/merken/itho-daalderop/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/', '/merken/panasonic/', '/merken/quatt/', '/merken/remeha/', '/merken/vaillant/']);
export const bijgewerkt = (pg, upd) => ({ ...pg, lastmod: upd, stamp: { ...pg.stamp, updated: upd }, ...(pg.article ? { article: { ...pg.article, updated: upd } } : {}), ...(pg.schema ? { schema: pg.schema.map((x, j) => (j === 0 && 'dateModified' in x ? { ...x, dateModified: upd } : x)) } : {}) });

// Controledatum per merk (plan 6-12, taak 5): de datum waarop de gegevens van dat merk het laatst opnieuw zijn nagelopen
// (prijslijsten Itho Daalderop en Remeha 19-11, materiaallijsten Nefit Bosch 2-12). Overige merken: CHECKED.
export const CONTROLE = { itho: '2026-11-19', remeha: '2026-11-19', nefitbosch: '2026-12-02' };
const controle = (...ids) => ids.map((id) => CONTROLE[id] || CHECKED).sort().at(-1);
const LAATSTE_CONTROLE = Object.values(CONTROLE).sort().at(-1);
const RANG = ranglijst();
const PRANG = peerst(RANG); // overzichten: partners eerst (Dave 2-12)
const logo = (id, maat = 'md') => logoImg(id, { maat });
const komma = (n) => String(n).replace('.', ',');
const jr = (n) => n.toFixed(1).replace('.', ',');
const H = bereken({ type: 'hybride', gas: 1360 });
const AE = bereken({ type: 'allelectric', gas: 950 });
const typeLijst = (type) => metType(type).map((id) => `<a href="/merken/${M[id].slug}/">${esc(M[id].naam)}</a>`).join(', ');
const faqSchema = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });

// ---- Home ----
const homeFaq = [
  ['Hybride of all-electric: wat past bij mijn huis?', 'Is je huis matig of slecht geïsoleerd, dan past een hybride warmtepomp naast je cv-ketel. Een all-electric warmtepomp vraagt minstens redelijke isolatie: Rc 2,5 in dak en vloer, een geïsoleerde spouwmuur en hr++-glas. Zie <a href="/hybride-of-all-electric/">hybride of all-electric</a>.'],
  ['Hoeveel subsidie krijg ik in 2027?', 'Voor je eerste lucht-waterwarmtepomp € 1.025 plus € 120 per kW, € 250 extra bij energielabel A+++ en € 200 bij slimme sturing. Een hybride van 4 kW met A+++ geeft € 1.755, met slimme sturing € 1.955. Zie <a href="/isde-subsidie-warmtepomp-2026/">ISDE-subsidie 2027</a>.'],
  ['Hoe komt de volgorde tot stand?', 'Partners staan bovenaan, met de tag Official Partner. Daarna kijken we naar 10 vaste punten, zoals het aanbod (hybride, all-electric, bodem, lucht-lucht), propaan, garantie en of de prijs openbaar is. Merken die meer van die punten zelf noemen, staan hoger. Het advies van de keuzehulp volgt alleen je huis. Zie <a href="/over/#methode">zo vergelijken we</a>.'],
  ['Verdient WarmtepompenMatch aan de merken?', 'Ja, via partnerlinks. Die herken je aan de tag Official Partner. Vraag je via zo\'n link bijvoorbeeld een offerte aan, dan kunnen wij daardoor een vergoeding krijgen. Dat kost jou niets extra. In overzichten staan partners bovenaan; in het advies van de keuzehulp telt het nooit mee.'],
];
const MERKEN_NAAM = Object.fromEntries(Object.entries(M).map(([id, m]) => [id, m.naam]));
const VS = [['/vergelijken/quatt-vs-remeha/', 'Quatt of Remeha', 'Twee hybrides met propaan: vaste prijs of via de installateur.'], ['/vergelijken/daikin-vs-mitsubishi-electric/', 'Daikin of Mitsubishi Electric', 'Twee Japanse merken met lucht-water en lucht-lucht.'], ['/vergelijken/vaillant-vs-nefit-bosch/', 'Vaillant of Nefit Bosch', 'Twee grote ketelmerken met propaanwarmtepompen.'], ['/vergelijken/quatt-vs-nefit-bosch/', 'Quatt of Nefit Bosch', 'Twee hybrides met propaan: vaste prijs of 7 jaar onderdelengarantie.'], ['/vergelijken/vaillant-vs-daikin/', 'Vaillant of Daikin', 'Allebei stil en met propaan; het verschil zit in de garantie.'], ['/vergelijken/remeha-vs-vaillant/', 'Remeha of Vaillant', 'Twee ketelmerken: lijstprijzen of een bodemwarmtepomp.'], ['/vergelijken/daikin-vs-panasonic/', 'Daikin of Panasonic', 'Twee Japanse merken: breed aanbod of water tot 75 °C.'], ['/vergelijken/remeha-vs-nefit-bosch/', 'Remeha of Nefit Bosch', 'Twee ketelmerken met een prijslijst: lagere lijstprijs of 7 jaar garantie.'], ...VS3.map((x) => [`/vergelijken/${x.slug}/`, `${MERKEN_NAAM[x.a]} of ${MERKEN_NAAM[x.b]}`, x.kaart])];
// Bodywijziging (L7): /vergelijken/ en home krijgen VSLOGO_UPD.
export const VSLOGO_UPD = '2026-12-05';
export const VSLOGO_PADEN = new Set(['/vergelijken/']);
// Groenpand-knop korter ("Remeha-offerte via Groenpand") en uitlegzin boven de merkentabel weg (Dave 5-12). Bodywijziging (L7).
export const GPKNOP_UPD = '2026-12-05';
export const GPKNOP_PADEN = new Set(['/merken/', '/merken/remeha/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/remeha-vs-nefit-bosch/', '/vergelijken/remeha-vs-vaillant/']);
// Merkvergelijking: logo × logo in plaats van een pijltjes-icoon (Dave 5-12). Merk-ids uit de slug (quatt-vs-remeha).
const VS_ID = { 'mitsubishi-electric': 'mitsubishi', 'nefit-bosch': 'nefitbosch', 'itho-daalderop': 'itho' };
const vsLogos = (h) => `<span class="vsl" aria-hidden="true">${h.split('/').filter(Boolean).pop().split('-vs-').map((s) => `<span class="vsl-t">${logoImg(VS_ID[s] || s, { maat: 'sm' }).replace(/alt="[^"]*"/, 'alt=""')}</span>`).join('<span class="vsl-x">×</span>')}</span>`;
const vsCards = (n = VS.length) => `<div class="grid cards">${VS.slice(0, n).map(([h, t, d]) => `<a class="card" href="${h}">${vsLogos(h)}<h3>${esc(t)}</h3><p>${esc(d)}</p><span class="more">Bekijk de vergelijking →</span></a>`).join('')}</div>`;
const GIDSLINKS = [['/warmtepomp-kosten/', 'Wat kost een warmtepomp in 2027?'], ['/hybride-warmtepomp-kosten/', 'Wat kost een hybride warmtepomp in 2027?'], ['/blog/beste-hybride-warmtepomp/', 'De beste hybride warmtepomp van 2026'], ['/blog/lucht-lucht-warmtepomp-kosten/', 'Lucht-lucht warmtepomp: prijs en kosten'], ['/merken/itho-daalderop/', 'Itho Daalderop prijslijst 2027'], ['/warmtepomp-terugverdientijd/', 'Terugverdientijd van een warmtepomp'], ['/isde-subsidie-warmtepomp-2026/', 'ISDE-subsidie voor een warmtepomp in 2027'], ['/hybride-of-all-electric/', 'Hybride of all-electric: wat past bij jouw huis?'], ['/warmtepomp-geluid/', 'Warmtepomp en geluid: regels en afstand'], ['/is-mijn-huis-geschikt-voor-een-warmtepomp/', 'Is mijn huis geschikt voor een warmtepomp?']];

export const home = {
  path: '/', title: 'Warmtepomp kiezen? Vergelijk eerst | WarmtepompenMatch', ogTitle: 'WarmtepompenMatch: welke warmtepomp past bij jouw huis?', h1: 'De warmtepomp die bij je huis past.', og: 'home', lastmod: SCORE_WEG,
  description: 'Hybride of all-electric? Doe de keuzehulp, vergelijk 8 merken op een vaste checklist en zie wat een warmtepomp kost met de ISDE-subsidie van 2026.',
  // WebPage met dateModified: elke lastmod-lift vereist dateModified (les 19-11 / SEO 23-11). FAQPage blijft erna.
  schema: [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Warmtepomp kiezen? Vergelijk eerst.', url: SITE.domain + '/', description: 'Hybride of all-electric? Doe de keuzehulp, vergelijk 8 merken op een vaste checklist en zie wat een warmtepomp kost met de ISDE-subsidie van 2026.', inLanguage: 'nl-NL', dateModified: HOME_UPD },
    faqSchema(homeFaq),
  ],
  full: true, noCta: true, scripts: ['/js/home.js'],
  body: homeBody({ faq: homeFaq, gidsen: GIDSLINKS, vs: VS.slice(0, 3), bijgewerkt: SCORE_WEG }),
};

// ---- Keuzehulp ----
export const quiz = {
  path: '/warmtepomp-keuzehulp/', title: 'Warmtepomp keuzehulp: welke past bij jouw huis?', h1: 'Welke warmtepomp past bij jouw huis?', crumb: 'Keuzehulp', og: 'match', noCta: true, lastmod: SCORE_WEG,
  description: 'Zes vragen over je huis, isolatie, budget en gasverbruik. Je krijgt advies (hybride of all-electric) met kosten, ISDE-subsidie, besparing en merken.',
  scripts: ['/js/keuzehulp.js'], connect: RESULTAAT_AAN ? RESULTAAT_WORKER : undefined, // alleen als je je resultaat laat mailen
  schema: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'WarmtepompenMatch keuzehulp', url: SITE.domain + '/warmtepomp-keuzehulp/', inLanguage: 'nl-NL', isAccessibleForFree: true, publisher: ORG, dateModified: WONING_UPD }],
  body: `<h1>Welke warmtepomp past bij jouw huis?</h1><p class="lead">Beantwoord ${VRAGEN.length} korte vragen. Je ziet meteen welk type past, wat het kost, hoeveel subsidie je krijgt en wanneer je het terugverdient. Liever zelf vergelijken? Bekijk <a href="/merken/">alle warmtepompmerken op een rij</a>.</p>
<div class="mgrid">
<form id="form" class="quiz card" novalidate>
<div class="qprog"><p id="q-prog" aria-live="polite">0 van ${VRAGEN.length} vragen beantwoord</p><div class="qbar"><span id="q-bar"></span></div></div>
${VRAGEN.map((v, i) => `<fieldset class="q"><legend>${i + 1}. ${esc(v.vraag)}</legend>${v.hint ? `<p class="hint">${esc(v.hint)}</p>` : ''}<div class="opts">${v.opties.map(([val, t]) => `<label><input type="radio" name="${v.id}" value="${val}" required><span>${v.id === 'woning' ? woningIcoon(val) : ''}${esc(t)}</span></label>`).join('')}</div></fieldset>`).join('')}
<div class="qdone"><button class="btn" type="submit">Toon mijn advies</button><p class="sub">Gratis, zonder account. Je antwoorden blijven in je browser${RESULTAAT_AAN ? ', tenzij je je resultaat laat mailen' : ''}.</p></div>
</form>
<aside class="card mpanel" id="result" aria-live="polite"><h2>Jouw advies</h2><p class="mwait">Beantwoord de vragen. Je advies verschijnt hier, met kosten, subsidie en de merken die het leveren.</p><p class="sub">Of bekijk <a href="/vergelijken/">alle 8 merken naast elkaar</a>.</p></aside>
</div>
<noscript><p class="alert">De keuzehulp werkt met JavaScript. Hoe het advies tot stand komt, lees je hieronder bij <a href="#methode">zo werkt de keuzehulp</a>, en de regels in <a href="/hybride-of-all-electric/">hybride of all-electric</a>.</p></noscript>
<section class="method" id="methode"><h2>Zo werkt de keuzehulp</h2><ol><li><strong>Eerst je isolatie.</strong> Milieu Centraal: all-electric vraagt minstens redelijke isolatie (Rc 2,5 in dak en vloer, geïsoleerde spouw, hr++-glas). Weet je het niet, dan schatten we het uit het bouwjaar: vanaf 1992 meestal redelijk, vanaf 2009 goed.</li><li><strong>Dan je voorkeur en budget.</strong> Bij redelijke of goede isolatie volgt het advies je voorkeur. Weet je het niet, dan all-electric vanaf een budget van € 20.000, anders een hybride die later volledig elektrisch kan.</li><li><strong>Dan de cijfers.</strong> Kosten en subsidie zijn de gemiddelden van Milieu Centraal; de besparing rekenen we met jouw gasverbruik, gas à € ${komma(GASPRIJS)} per m³ en stroom à € ${komma(STROOMPRIJS)} per kWh (afgeleid uit de rekenvoorbeelden van Milieu Centraal).</li><li><strong>Merken:</strong> alleen merken die het type aanbieden, op het aantal checklistpunten. Partnerlinks tellen nooit mee.</li></ol><p class="src bronregel">Bronnen: <a href="https://www.milieucentraal.nl/energie-besparen/duurzaam-verwarmen-en-koelen/volledig-elektrische-warmtepomp/" rel="noopener">Milieu Centraal: volledige warmtepomp</a> · <a href="https://www.milieucentraal.nl/energie-besparen/duurzaam-verwarmen-en-koelen/hybride-warmtepomp/" rel="noopener">Milieu Centraal: hybride warmtepomp</a> · <a href="https://www.rvo.nl/subsidies-financiering/isde/isde-wat-wijzigt-er-2026" rel="noopener">RVO: ISDE 2026</a></p></section>`,
};

// ---- Merkpagina's ----
const RELATED = {
  quatt: [['/vergelijken/quatt-vs-remeha/', 'Quatt of Remeha'], ['/vergelijken/quatt-vs-nefit-bosch/', 'Quatt of Nefit Bosch'], ['/hybride-warmtepomp-kosten/', 'Wat kost een hybride warmtepomp?']], remeha: [['/vergelijken/quatt-vs-remeha/', 'Quatt of Remeha'], ['/vergelijken/remeha-vs-vaillant/', 'Remeha of Vaillant'], ['/hybride-warmtepomp-kosten/', 'Wat kost een hybride warmtepomp?']],
  daikin: [['/vergelijken/daikin-vs-mitsubishi-electric/', 'Daikin of Mitsubishi Electric'], ['/vergelijken/vaillant-vs-daikin/', 'Vaillant of Daikin'], ['/vergelijken/daikin-vs-panasonic/', 'Daikin of Panasonic']], mitsubishi: [['/vergelijken/daikin-vs-mitsubishi-electric/', 'Daikin of Mitsubishi Electric']],
  vaillant: [['/blog/vaillant-hybride-warmtepomp/', 'Vaillant hybride warmtepomp: prijs en ISDE'], ['/vergelijken/vaillant-vs-nefit-bosch/', 'Vaillant of Nefit Bosch'], ['/vergelijken/vaillant-vs-daikin/', 'Vaillant of Daikin'], ['/vergelijken/remeha-vs-vaillant/', 'Remeha of Vaillant']], nefitbosch: [['/vergelijken/vaillant-vs-nefit-bosch/', 'Vaillant of Nefit Bosch'], ['/vergelijken/quatt-vs-nefit-bosch/', 'Quatt of Nefit Bosch']],
  itho: [['/warmtepomp-kosten/', 'Wat kost een warmtepomp?'], ['/hybride-warmtepomp-kosten/', 'Wat kost een hybride warmtepomp?'], ['/vergelijken/quatt-vs-remeha/', 'Quatt of Remeha']], panasonic: [['/vergelijken/daikin-vs-panasonic/', 'Daikin of Panasonic'], ['/hybride-of-all-electric/', 'Hybride of all-electric']],
};
// Contextlink naar de vergelijking die dicht bij pagina 1 staat (GSC wk 43: quatt-vs-remeha pos. 5, vaillant-vs-nefit-bosch pos. 10).
const VS_CONTEXT = {
  quatt: '<p>Twijfel je tussen Quatt en Remeha? Allebei leveren ze een hybride warmtepomp, maar Quatt noemt een vaste prijs en Remeha verkoopt via de installateur. Zie <a href="/vergelijken/quatt-vs-remeha/">Quatt of Remeha: welke hybride warmtepomp kies je?</a></p><p>Twijfel je tussen Quatt en Weheat? Prijzen, modellen en het verschil tussen die twee staan in <a href="/blog/weheat-warmtepomp/">Weheat warmtepomp: prijs, modellen en voor wie</a>.</p>',
  remeha: '<p>Twijfel je tussen Remeha en Quatt? Allebei leveren ze een hybride warmtepomp, maar Quatt noemt een vaste prijs en Remeha verkoopt via de installateur. Zie <a href="/vergelijken/quatt-vs-remeha/">Quatt of Remeha: welke hybride warmtepomp kies je?</a></p>',
  vaillant: '<p>Zoek je de Vaillant hybride warmtepomp, de aroTHERM plus naast je cv-ketel? Prijs, vermogen en ISDE per model staan in <a href="/blog/vaillant-hybride-warmtepomp/">Vaillant hybride warmtepomp: prijs, modellen en ISDE</a>.</p><p>Twijfel je tussen Vaillant en Nefit Bosch? Het zijn twee grote ketelmerken met propaanwarmtepompen. Zie <a href="/vergelijken/vaillant-vs-nefit-bosch/">Vaillant of Nefit Bosch: welke warmtepomp kies je?</a></p>',
  nefitbosch: '<p>Twijfel je tussen Nefit Bosch en Vaillant? Het zijn twee grote ketelmerken met propaanwarmtepompen. Zie <a href="/vergelijken/vaillant-vs-nefit-bosch/">Vaillant of Nefit Bosch: welke warmtepomp kies je?</a></p>',
};
// Contextlink lucht-lucht (SEO wk46, 12-11-2026): "daikin warmtepomp lucht lucht prijs" landt op /merken/daikin/; link naar de prijsblog. Bodywijziging: LL_UPD (L7).
export const LL_UPD = '2026-11-12';
// L7: /merken/daikin/ (contextlink) en hub /merken/. Home (leestijd van deze blog in 'Nieuw op de blog') krijgt LL_UPD via homeUpd in build.mjs.
export const LL_PADEN = new Set(['/merken/', '/merken/daikin/']);
// Onbetaalde merkknoppen neutraal (besluit Moneymaker 17-11, zoals TM dee721c): knop wordt bronlink "Bron: Merk" (src/lib/partnerlinks.js).
// Zichtbare bodywijziging alleen op deze 12 pagina's: L7 naar de pushdatum. Hub /vergelijken/ heeft geen eigen bodywijziging en
// blijft staan (bodyOnlyHubs in scripts/l7.config.mjs); /merken/ wijzigt zelf (merkkaarten) en gaat dus wel mee.
export const NEUTRAAL_UPD = '2026-11-25';
export const NEUTRAAL_PADEN = new Set(['/merken/', '/merken/daikin/', '/merken/itho-daalderop/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/', '/merken/panasonic/', '/merken/quatt/', '/merken/remeha/', '/merken/vaillant/', '/vergelijken/daikin-vs-mitsubishi-electric/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/vaillant-vs-nefit-bosch/']);
const LL_CONTEXT = {
  mitsubishi: '<p>Mitsubishi Electric heeft ook airconditioning die verwarmt: een lucht-luchtwarmtepomp. Wat die kost, met en zonder extra binnenunits, lees je bij <a href="/blog/lucht-lucht-warmtepomp-kosten/">lucht-lucht warmtepomp prijs</a>.</p>',
  vaillant: '<p>Vaillant heeft ook airconditioning die verwarmt: een lucht-luchtwarmtepomp. Wat die kost, met en zonder extra binnenunits, lees je bij <a href="/blog/lucht-lucht-warmtepomp-kosten/">lucht-lucht warmtepomp prijs</a>.</p>',
  nefitbosch: '<p>Nefit Bosch heeft ook airconditioning die verwarmt: een lucht-luchtwarmtepomp. Wat die kost, met en zonder extra binnenunits, lees je bij <a href="/blog/lucht-lucht-warmtepomp-kosten/">lucht-lucht warmtepomp prijs</a>.</p>',
  panasonic: '<p>Panasonic heeft ook airconditioning die verwarmt: een lucht-luchtwarmtepomp. Wat die kost, met en zonder extra binnenunits, lees je bij <a href="/blog/lucht-lucht-warmtepomp-kosten/">lucht-lucht warmtepomp prijs</a>.</p>',
  daikin: '<p>Daikin verkoopt ook airconditioners die verwarmen: lucht-luchtwarmtepompen. De bedragen van Milieu Centraal en Vereniging Eigen Huis staan bij <a href="/blog/lucht-lucht-warmtepomp-kosten/">wat een lucht-luchtwarmtepomp kost</a>.</p><p>Welke thermostaat of app bij je Daikin hoort, lees je bij <a href="/blog/daikin-thermostaat-warmtepomp/">Daikin thermostaat voor je warmtepomp</a>.</p>',
};
// Upgrade positie 8–20, batch 1 (upgradelijst E-CTA-1 17-11, bouw 19-11, push 26-11): /merken/itho-daalderop/ en /merken/remeha/.
// Bewust hier en niet in src/lib/merken.js: die module gaat ook naar de client (keuzehulp/vergelijker) en blijft daardoor ongewijzigd.
// Checklist, FEATURES en ranglijst ongewijzigd. Alleen bedragen uit de eigen prijslijst van het merk (gecontroleerd 19-11-2026).
// Geen betaalde partner op WPM: geen merkknop, de bronlink en de keuzehulp-CTA blijven zoals ze zijn. Bodywijziging: UPGRADE_UPD (L7).
export const UPGRADE_UPD = '2026-11-26';
export const UPGRADE_PADEN = new Set(['/merken/itho-daalderop/', '/merken/remeha/']);
// Prijslijst-upgrade 2-12-2026 (plan verkeer, WPM prio 1): Nefit Bosch hybride Box-bedragen uit de materiaallijsten (prijspeil 1-7-2026).
export const PRIJS_UPD = '2026-12-02';
export const PRIJS_PADEN = new Set(['/merken/nefit-bosch/']);
// Groenpand-Remeha (SEO-review 484cf28): zichtbare knoptekst + partnerzin op deze pagina's, echte datumlift 26-11.
// /merken/remeha/ had al 26-11 via UPGRADE; /vergelijken/ (hub) heeft geen eigen bodywijziging en blijft staan (bodyOnlyHubs).
export const GROENPAND_UPD = '2026-11-26';
export const GROENPAND_PADEN = new Set(['/merken/', '/vergelijken/quatt-vs-remeha/', '/merken/remeha/']);
// AEO + CRO Golf 1 (push 3-12-2026): zichtbare bodywijziging op 4 top-URL's.
export const AEO_GOLF1_UPD = '2026-12-01';
export const AEO_GOLF1_PADEN = new Set(['/vergelijken/vaillant-vs-nefit-bosch/', '/hybride-warmtepomp-kosten/', '/blog/beste-hybride-warmtepomp/', '/blog/lucht-lucht-warmtepomp-kosten/']);
// CTA-copy (1-12, push 3-12 bovenop Golf 1): zichtbare knoptekst in <main> (niet nav/sticky/E-CTA, die tellen niet als body).
// Blog lucht-water warmtepomp prijs (SEO wk49 doel 1, push 2-12): nieuwe post (na PICTO), inlinks op /warmtepomp-kosten/ en de lucht-lucht-blog, /blog/ en home ('Nieuw op de blog'). Laatste in de keten in build.mjs.
// Golf A (vervroegd: push wo 2-12 op verzoek Dave, gepland was di 8-12): title/meta/H1 + prijsblok 'wat zit erin' op twee posts; /blog/ toont de nieuwe titels en meta (eigen bodywijziging).
export const GOLFA_UPD = '2026-12-02';
export const GOLFA_PADEN = new Set(['/blog/lucht-lucht-warmtepomp-kosten/', '/blog/beste-hybride-warmtepomp/', '/blog/']);
export const LW_UPD = '2026-12-02';
export const LW_PADEN = new Set(['/blog/lucht-water-warmtepomp-kosten/', '/warmtepomp-kosten/', '/blog/lucht-lucht-warmtepomp-kosten/', '/blog/', '/']);
// Spellingcheck (3-12-2026): typo 'trillingdempers' -> 'trillingsdempers' op /warmtepomp-geluid/ (L7).
export const SPELL_UPD = '2026-12-03';
export const SPELL_PADEN = new Set(['/warmtepomp-geluid/']);
// Prijzencheck (3-12-2026): ISDE 2027 is definitief (RVO, Staatscourant 27-11-2026); tekst 'voorgenomen' aangepast (L7).
// Partnerblog energiecontract (inhaalslag partnerblogs 3-12): nieuwe post + /blog/ (nieuwste post). Laatste in de keten in build.mjs.
// Partnerlinks naar de productpagina (3-12-2026): Groenpand -> /merken/remeha, Huisassist -> /warmtepomp/vergelijk/ (ook keuzehulp-client). Bodywijziging.
export const DEEPLINK_UPD = '2026-12-03';
export const DEEPLINK_PADEN = new Set(['/merken/', '/merken/remeha/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/remeha-vs-nefit-bosch/', '/vergelijken/remeha-vs-vaillant/', '/warmtepomp-keuzehulp/']);
export const PB_UPD = '2026-12-03';
export const PB_PADEN = new Set(['/blog/energiecontract-warmtepomp/', '/blog/']);
export const ISDE27_UPD = '2026-12-03';
// NextEnergy-knop weg (campagne gestopt, 3-12): body van deze pagina's verandert.
export const NEXT_UPD = '2026-12-03';
export const NEXT_PADEN = new Set(['/terugverdientijd-berekenen/']);
export const ISDE27_PADEN = new Set(['/blog/beste-hybride-warmtepomp/', '/blog/warmtepomp-huren-of-kopen/', '/blog/warmtepomp-offerte-vergelijken/', '/hybride-warmtepomp-kosten/', '/isde-subsidie-warmtepomp-2026/', '/warmtepomp-kosten/', '/warmtepomp-terugverdientijd/']);
// Offertemodule aan met Slimster (3-12-2026): offerteblok (leadCta) zichtbaar op gidsen en merkpagina's; /over/ wijzigt mee. Bodywijziging (L7).
export const OFFERTE_UPD = '2026-12-03';
export const OFFERTE_PADEN = new Set(['/hybride-of-all-electric/', '/merken/daikin/', '/merken/itho-daalderop/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/', '/merken/panasonic/', '/merken/quatt/', '/merken/vaillant/', '/over/']);
// Nachtrun 4-12-2026 (striking distance): interne links 'Nefit Bosch/Remeha prijslijst 2026' op de boilerblog tegen kannibalisatie op 'nefit prijslijst 2026' (L7).
export const NACHT_WPM_UPD = '2026-12-04';
export const NACHT_WPM_PADEN = new Set(['/blog/warmtepompboiler-kosten/']);
// Gesponsord artikel DeWarmte (4-12-2026): nieuwe post + /blog/ en home (nieuwste post). Laatste in de keten in build.mjs.
export const SPONSOR_UPD = '2026-12-04';
export const SPONSOR_PADEN = new Set(['/blog/dewarmte-warmtepomp-geluid/', '/blog/', '/']);
// Hybride-pagina's (4-12-2026): twee nieuwe posts + /blog/ en home + contextlink op /merken/vaillant/. Laatste in de keten in build.mjs.
export const HYBRIDE_UPD = '2026-12-04';
export const HYBRIDE_PADEN = new Set(['/blog/vaillant-hybride-warmtepomp/', '/blog/hybride-cv-ketel-kosten/', '/blog/', '/', '/merken/vaillant/']);
// Energiecontracten (5-12-2026): DELTA Energie en Essent erbij naast energiedirect en Frank Energie; body van de stroompagina's verandert (L7).
export const ENERGIE5_UPD = '2026-12-05';
export const ENERGIE5_PADEN = new Set(['/blog/energiecontract-warmtepomp/', '/hybride-warmtepomp-kosten/', '/terugverdientijd-berekenen/', '/warmtepomp-terugverdientijd/']);
// Energiecontract-kaarten één knop per partner (Dave 6-12): losse naamkop weg, body van de blog verandert (L7).
export const EKAART6_UPD = '2026-12-06';
export const EKAART6_PADEN = new Set(['/blog/energiecontract-warmtepomp/']);
// Prijsstudie warmtepompen per merk 2027 (5-12-2026, routekaart §6.6 verdiende links): nieuwe post + /blog/ en home. Laatste in de keten in build.mjs.
export const STUDIE_UPD = '2026-12-05';
export const STUDIE_PADEN = new Set(['/blog/warmtepomp-prijzen-per-merk-2027/', '/blog/', '/']);
// Partnerblog Remeha Elga Ace via Groenpand (8-12-2026): nieuwe post + inlink op beste-hybride + /blog/ en home. Laatste in de keten in build.mjs.
export const PB8_UPD = '2026-12-08';
export const PB8_PADEN = new Set(['/blog/remeha-elga-ace/', '/blog/beste-hybride-warmtepomp/', '/blog/', '/']);
// Partnerblog Huisassist warmtepompoffertes (9-12-2026): nieuwe post + inlinks offerte-vergelijken en warmtepomp-kosten + /blog/ en home. Laatste in de keten in build.mjs.
export const PB9_UPD = '2026-12-09';
export const PB9_PADEN = new Set(['/blog/huisassist-warmtepomp-offertes/', '/blog/warmtepomp-offerte-vergelijken/', '/warmtepomp-kosten/', '/blog/', '/']);
// Nachtrun 10-12-2026: nieuwe post cv-ketel huren of kopen + inlink vanaf warmtepomp-huren-of-kopen + /blog/ en home. Laatste in de keten in build.mjs.
export const NACHT10_UPD = '2026-12-10';
export const NACHT10_PADEN = new Set(['/blog/cv-ketel-huren-of-kopen/', '/blog/warmtepomp-huren-of-kopen/', '/blog/', '/']);
// Gedragsmeting (13-12-2026): privacy noemt nu klik-, scroll- en leestijdmeting (bodywijziging).
export const GEDRAG_UPD = '2026-12-13';
export const GEDRAG_PADEN = new Set(['/privacy/']);
// Taalronde 14-12-2026: kleine taalfixes (home-FAQ partnerlinks, rekenhulp-link Remeha-blog). Bodywijziging (L7). Laatste in de keten in build.mjs.
export const TAAL14_UPD = '2026-12-14';
export const TAAL14_PADEN = new Set(['/', '/blog/remeha-elga-ace/', '/blog/lucht-water-warmtepomp-kosten/' /* lucht-waterwarmtepomp in lopende tekst (Dave 14-12) */, '/vergelijken/' /* uitleg- en tellerregel onder merkenfilter weg (Dave 14-12) */]);
// Blogs top 4 15-12-2026: nieuwe post warmtepomp zonder buitenunit + inlink vanaf warmtepomp-geluid + /blog/ en home. Laatste in de keten in build.mjs.
export const BU15_UPD = '2026-12-15';
export const BU15_PADEN = new Set(['/blog/warmtepomp-zonder-buitenunit/', '/warmtepomp-geluid/', '/blog/', '/']);
// Blogs top 4 18-12-2026: nieuwe post Daikin thermostaat + inlink vanaf /merken/daikin/ + /blog/ en home. Laatste in de keten in build.mjs.
// Taalronde 19-12: komma na bijzin vooraan (remeha-elga-ace). Bodywijziging: TAAL19_UPD (L7).
export const TAAL19_UPD = '2026-12-19';
export const TAAL19_PADEN = new Set(['/blog/remeha-elga-ace/']);
// Taalronde 20-12: woordvolgorde (vaillant-hybride), 'kosten verwarming en warm water' (hybride-cv-ketel-kosten), 'Meer over het merk' (daikin-thermostaat). L7.
export const TAAL20_UPD = '2026-12-20';
// Taalronde 21-12: komma na bijzin 'Hoe dat werkt, lees je' (Nefit Bosch, ISDE-alinea).
export const TAAL21_UPD = '2026-12-21';
export const TAAL21_PADEN = new Set(['/merken/nefit-bosch/', '/warmtepomp-keuzehulp/' /* laadt js/lib/merken.js client-side */]);
// Zoekronde WPM 20-12 (GSC 3 mnd, Dave koos punten 2-5): merkpagina's Daikin/Vaillant/Mitsubishi uitgebreid, lucht-lucht-inlinks, geluid: afstand tot het huis.
export const ZOEK20_UPD = '2026-12-20';
// Zoekronde 21-12 (punt 2): vs-pagina Daikin/Mitsubishi met modellen (Altherma vs Ecodan) en airco (GSC: 'daikin of mitsubishi airco' pos 78, 'daikin altherma 3 of mitsubishi ecodan' pos 31).
export const ZOEK21_UPD = '2026-12-21';
// Jaarwissel 2027 (punt 1 zoekronde, Dave 20-12): titels naar 2027, Nefit Bosch prijspeil 1-1-2027, Remeha prijslijst 2027. Kostengidsen/ISDE/Quatt/Itho bewust nog niet (ISDE 2027 doorrekenen).
export const JAAR27_UPD = '2026-12-31';
// ISDE 2027 doorgerekend (1-1-2027, op voorstel na punt 1): kostengidsen, rekentools, ISDE-pagina, Quatt (na ISDE 2027), blogs met ISDE-bedragen.
export const ISDE27B_UPD = '2027-01-01';
export const ISDE27B_PADEN = new Set(['/vergelijken/daikin-vs-itho-daalderop/', '/vergelijken/itho-daalderop-vs-mitsubishi-electric/', '/vergelijken/itho-daalderop-vs-nefit-bosch/', '/vergelijken/itho-daalderop-vs-panasonic/', '/vergelijken/itho-daalderop-vs-remeha/', '/vergelijken/itho-daalderop-vs-vaillant/' /* Itho Daalderop prijslijst 2027, nachtrun 1-1 */, '/', '/blog/', '/blog/beste-all-electric-warmtepomp/', '/blog/beste-hybride-warmtepomp/', '/blog/cv-ketel-huren-of-kopen/', '/blog/huisassist-warmtepomp-offertes/', '/blog/hybride-cv-ketel-kosten/', '/blog/intergas-warmtepomp/', '/blog/lg-warmtepomp/', '/blog/lucht-lucht-warmtepomp-kosten/', '/blog/lucht-water-warmtepomp-kosten/', '/blog/nibe-warmtepomp/', '/blog/remeha-elga-ace/', '/blog/vaillant-hybride-warmtepomp/', '/blog/warmtepomp-huren-of-kopen/', '/blog/warmtepomp-offerte-vergelijken/', '/blog/warmtepomp-prijzen-per-merk-2027/', '/blog/warmtepomp-zonder-buitenunit/', '/blog/warmtepompboiler-kosten/', '/blog/weheat-warmtepomp/', '/gidsen/', '/hybride-of-all-electric/', '/hybride-warmtepomp-kosten/', '/isde-subsidie-berekenen/', '/isde-subsidie-warmtepomp-2026/', '/merken/', '/merken/daikin/', '/merken/itho-daalderop/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/', '/merken/panasonic/', '/merken/quatt/', '/merken/remeha/', '/merken/vaillant/', '/terugverdientijd-berekenen/', '/vergelijken/quatt-vs-daikin/', '/vergelijken/quatt-vs-itho-daalderop/', '/vergelijken/quatt-vs-mitsubishi-electric/', '/vergelijken/quatt-vs-nefit-bosch/', '/vergelijken/quatt-vs-panasonic/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/quatt-vs-vaillant/', '/warmtepomp-keuzehulp/', '/warmtepomp-kosten/', '/warmtepomp-offerte-check/', '/warmtepomp-terugverdientijd/']);
export const JAAR27_PADEN = new Set(['/', '/merken/daikin/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/', '/merken/panasonic/', '/merken/remeha/', '/merken/vaillant/', '/vergelijken/', '/vergelijken/daikin-vs-itho-daalderop/', '/vergelijken/daikin-vs-mitsubishi-electric/', '/vergelijken/daikin-vs-nefit-bosch/', '/vergelijken/daikin-vs-panasonic/', '/vergelijken/daikin-vs-remeha/', '/vergelijken/itho-daalderop-vs-mitsubishi-electric/', '/vergelijken/itho-daalderop-vs-nefit-bosch/', '/vergelijken/itho-daalderop-vs-panasonic/', '/vergelijken/itho-daalderop-vs-remeha/', '/vergelijken/itho-daalderop-vs-vaillant/', '/vergelijken/mitsubishi-electric-vs-nefit-bosch/', '/vergelijken/mitsubishi-electric-vs-panasonic/', '/vergelijken/mitsubishi-electric-vs-remeha/', '/vergelijken/mitsubishi-electric-vs-vaillant/', '/vergelijken/panasonic-vs-nefit-bosch/', '/vergelijken/panasonic-vs-remeha/', '/vergelijken/panasonic-vs-vaillant/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/remeha-vs-nefit-bosch/', '/vergelijken/remeha-vs-vaillant/', '/vergelijken/vaillant-vs-daikin/', '/vergelijken/vaillant-vs-nefit-bosch/', '/warmtepomp-keuzehulp/']);
// ISDE-budget 2026 op (RVO, gecheckt 21-12-2026). Na 5-1-2027 weghalen of herschrijven.
export const ISDE_BUDGET_NOTE = '<p class="alert"><strong>ISDE 2027 aanvragen kan vanaf dinsdag 5 januari 2027, 12:00 uur.</strong> Kocht je uiterlijk 31 december 2026, dan houd je met bewijs van aankoop het bedrag per kW van 2026, ook als je in 2027 aanvraagt (<a href="https://www.rvo.nl/subsidies-financiering/isde/woningeigenaren/warmtepomp" rel="noopener">RVO</a>).</p>';
export const ZOEK21_PADEN = new Set(['/vergelijken/daikin-vs-mitsubishi-electric/', '/', '/blog/cv-ketel-huren-of-kopen/' /* lease-sectie + BKR (GSC 'cv ketel leasen' pos 17-29) */, '/hybride-of-all-electric/' /* inlink beste all-electric */, '/blog/', '/isde-subsidie-warmtepomp-2026/', '/isde-subsidie-berekenen/' /* ISDE-budget 2026 op (RVO) */]);
export const ZOEK20_PADEN = new Set(['/merken/daikin/', '/merken/vaillant/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/', '/merken/panasonic/', '/warmtepomp-geluid/', '/warmtepomp-kosten/', '/blog/lucht-lucht-warmtepomp-kosten/']);
export const TAAL20_PADEN = new Set(['/blog/vaillant-hybride-warmtepomp/', '/blog/hybride-cv-ketel-kosten/', '/blog/daikin-thermostaat-warmtepomp/', '/merken/vaillant/' /* GSC 20-12: link naar Vaillant-hybrideblog bovenaan (kannibalisatie 'vaillant hybride') */]);
// Taalronde 22-12: kromme zin (warmteverliesberekening), linktekst toolblok (beste all-electric), 'Moet je je ketel' (cv-ketel). L7.
// Zoekronde 26-12 (GSC + Ahrefs): terugverdientijd warmtepomp, luchtwarmtepomp kosten, cv ketel huren, hybride warmtepomp prijs. L7.
// Nachtrun 27-12: Weheat-pagina met inlinks vanaf Quatt en twee blogs. L7.
export const TAAL27_UPD = '2026-12-27';
export const TAAL27_PADEN = new Set(['/blog/warmtepomp-offerte-vergelijken/', '/blog/warmtepompboiler-kosten/', '/blog/cv-ketel-huren-of-kopen/', '/blog/warmtepomp-huren-of-kopen/', '/blog/dewarmte-warmtepomp-geluid/']); // taalronde 27-12
export const TAAL0201_UPD = '2027-01-02';
export const TAAL0201_PADEN = new Set(['/blog/beste-hybride-warmtepomp/', '/blog/bodemwarmtepomp-kosten/', '/is-mijn-huis-geschikt-voor-een-warmtepomp/']); // taalronde 2-1
export const TAAL31_UPD = '2026-12-31';
export const TAAL31_PADEN = new Set(['/blog/beste-hybride-warmtepomp/', '/blog/daikin-thermostaat-warmtepomp/', '/blog/energiecontract-warmtepomp/']); // taalronde 31-12
export const TAAL30_UPD = '2026-12-30';
export const TAAL30_PADEN = new Set(['/blog/stilste-warmtepomp/', '/blog/warmtepompboiler-kosten/']); // taalronde 30-12
export const TAAL29_UPD = '2026-12-29';
export const TAAL29_PADEN = new Set(['/blog/weheat-warmtepomp/', '/', '/blog/', '/merken/', '/blog/stilste-warmtepomp/' /* blogs top 4 29-12 */]); // taalronde 29-12
export const TAAL28_UPD = '2026-12-28';
export const TAAL28_PADEN = new Set(['/', '/blog/warmtepomp-onderhoud-kosten/', '/warmtepomp-geluid/', '/merken/itho-daalderop/', '/blog/lg-warmtepomp/', '/blog/nibe-warmtepomp/', '/blog/intergas-warmtepomp/', '/blog/hoe-groot-is-een-warmtepomp/', '/merken/daikin/', '/merken/nefit-bosch/', '/merken/remeha/', '/merken/vaillant/', '/vergelijken/daikin-vs-itho-daalderop/', '/vergelijken/daikin-vs-mitsubishi-electric/', '/vergelijken/daikin-vs-nefit-bosch/', '/vergelijken/daikin-vs-panasonic/', '/vergelijken/daikin-vs-remeha/', '/vergelijken/itho-daalderop-vs-nefit-bosch/', '/vergelijken/itho-daalderop-vs-remeha/', '/vergelijken/itho-daalderop-vs-vaillant/', '/vergelijken/mitsubishi-electric-vs-nefit-bosch/', '/vergelijken/mitsubishi-electric-vs-remeha/', '/vergelijken/mitsubishi-electric-vs-vaillant/', '/vergelijken/panasonic-vs-nefit-bosch/', '/vergelijken/panasonic-vs-remeha/', '/vergelijken/panasonic-vs-vaillant/', '/vergelijken/quatt-vs-daikin/', '/vergelijken/quatt-vs-nefit-bosch/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/quatt-vs-vaillant/', '/vergelijken/remeha-vs-nefit-bosch/', '/vergelijken/remeha-vs-vaillant/', '/vergelijken/vaillant-vs-daikin/', '/vergelijken/vaillant-vs-nefit-bosch/']); // taalronde + weekcheck (bronlinks) 28-12
export const NACHT27_UPD = '2026-12-27';
export const NACHT27_PADEN = new Set(['/', '/blog/', '/merken/quatt/', '/blog/beste-all-electric-warmtepomp/', '/blog/warmtepomp-prijzen-per-merk-2027/']);
// Verbeterronde 27-12 (Dave): maten op schaal en foto's, geluid horen, vervolgvraag zon/accu, resultaat per mail, merken Intergas/LG/NIBE, installateurs, verhaal Dave. L7.
export const ADVIES27_UPD = '2026-12-27';
export const ADVIES27_PAD = (p) => /^\/(merken|vergelijken)\/./.test(p) || ['/merken/', '/warmtepomp-keuzehulp/', '/warmtepomp-offerte-check/', '/warmtepomp-geluid/', '/over/', '/contact/', '/privacy/', '/installateurs/', '/blog/weheat-warmtepomp/'].includes(p);
export const ZOEK26_UPD = '2026-12-26';
export const ZOEK26_PADEN = new Set(['/warmtepomp-terugverdientijd/', '/blog/lucht-lucht-warmtepomp-kosten/', '/blog/cv-ketel-huren-of-kopen/', '/hybride-warmtepomp-kosten/', '/gidsen/', '/blog/' /* omschrijving en leestijd op de kaarten */]);
export const TAAL26_UPD = '2026-12-26';
export const TAAL26_PADEN = new Set(['/blog/warmtepomp-onderhoud-kosten/']); // taalronde 26-12
export const TAAL25_UPD = '2026-12-25';
export const TAAL25_PADEN = new Set(['/radiator-vermogen-berekenen/', '/koelvermogen-berekenen/', '/warmteverliesberekening/', '/', '/blog/', '/blog/warmtepomp-huren-of-kopen/' /* blogs top 4 25-12: onderhoudsblog + inlink */]); // taalronde 25-12
export const TAAL24_UPD = '2026-12-24';
export const TAAL24_PADEN = new Set(['/warmteverliesberekening/', '/hybride-warmtepomp-kosten/', '/privacy/' /* betaald rapport */]); // taalronde 24-12
export const TAAL23_UPD = '2026-12-23';
export const TAAL23_PADEN = new Set(['/blog/lucht-water-warmtepomp-kosten/']); // taalronde 23-12
export const TAAL22_UPD = '2026-12-22';
export const TAAL22_PADEN = new Set(['/warmteverliesberekening/', '/blog/beste-all-electric-warmtepomp/', '/blog/cv-ketel-huren-of-kopen/', '/blog/hybride-cv-ketel-kosten/', '/blog/warmtepomp-prijzen-per-merk-2027/', '/blog/vaillant-hybride-warmtepomp/']);
// Semrush-ronde 22-12: h1 anders dan title (6x), nofollow weg op home, dode Vaillant-bron, inlink DeWarmte-artikel, contact uitgebreid. L7.
export const SEM22_UPD = '2026-12-22';
export const SEM22_PADEN = new Set(['/', '/blog/', '/gidsen/' /* hubs tonen de nieuwe h1's */, '/contact/', '/warmtepomp-geluid/', '/is-mijn-huis-geschikt-voor-een-warmtepomp/', '/blog/warmtepompboiler-kosten/', '/blog/huisassist-warmtepomp-offertes/', '/blog/lucht-water-warmtepomp-kosten/', '/blog/remeha-elga-ace/', '/blog/warmtepomp-huren-of-kopen/', '/blog/warmtepomp-zonder-buitenunit/']);
export const TH18_UPD = '2026-12-18';
export const TH18_PADEN = new Set(['/blog/daikin-thermostaat-warmtepomp/', '/merken/daikin/', '/blog/', '/']);
export const CTA_UPD = '2026-12-01';
export const CTA_PADEN = new Set([
  '/', '/blog/',
  '/merken/', '/merken/daikin/', '/merken/itho-daalderop/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/',
  '/merken/panasonic/', '/merken/quatt/', '/merken/remeha/', '/merken/vaillant/',
  '/vergelijken/', '/vergelijken/daikin-vs-mitsubishi-electric/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/vaillant-vs-nefit-bosch/',
  '/gidsen/', '/warmtepomp-kosten/', '/hybride-warmtepomp-kosten/', '/warmtepomp-terugverdientijd/',
  '/isde-subsidie-warmtepomp-2026/', '/hybride-of-all-electric/', '/warmtepomp-geluid/',
  '/is-mijn-huis-geschikt-voor-een-warmtepomp/', '/terugverdientijd-berekenen/',
  '/warmtepomp-keuzehulp/',
]);
const UPGRADE = {
  daikin: {
    // Zoekronde 20-12-2026 (GSC 3 mnd: 'daikin warmtepomp' 701 vert. pos 61): modellen per situatie, geluid en FAQ. Feiten van daikin.nl (gecontroleerd 20-12).
    title: 'Daikin warmtepomp 2027: modellen, geluid en prijs',
    description: 'Daikin warmtepomp: Altherma 4 H met propaan (28 dB op 3 meter), Altherma 3 H HT, hybride, bodem en airco. Welk model past en wat het kost.',
    lijnen: [['Daikin Altherma H Hybride', 'Hybride warmtepompset naast je cv-ketel'], ['Daikin Altherma 3 H HT', 'Lucht-water, hoge temperatuur: vervangt je cv-ketel en houdt je radiatoren'], ['Daikin Altherma 3 M', 'Lucht-water, lage temperatuur']],
    extra: '<h2>Welke Daikin past bij jouw huis?</h2><ul><li><strong>Je houdt je cv-ketel:</strong> de Daikin Altherma H Hybride. Bij zacht weer, bijvoorbeeld 7 °C buiten, werkt alleen de warmtepomp. Bij kou, zoals -5 °C, werken warmtepomp en ketel samen. Rond -10 °C schakelt het systeem over op gas.</li><li><strong>Je gaat van het gas af en houdt je radiatoren:</strong> een hogetemperatuurwarmtepomp, zoals de Altherma 3 H HT. Daikin noemt die een vervanging van je bestaande ketel.</li><li><strong>Je huis is goed geïsoleerd, met lage aanvoertemperaturen zoals vloerverwarming:</strong> een lagetemperatuurwarmtepomp, zoals de Altherma 3 M.</li><li><strong>Je wilt geen buitenunit:</strong> de bodemwarmtepomp Altherma 3 GEO. Wat dat kost, lees je bij <a href="/blog/warmtepomp-zonder-buitenunit/">warmtepomp zonder buitenunit</a>.</li></ul><p>Twijfel je tussen hybride en all-electric? Lees <a href="/hybride-of-all-electric/">hybride of all-electric</a>.</p><h2>Hoe stil is een Daikin warmtepomp?</h2><p>Daikin noemt voor de Altherma 4 H 28 decibel op 3 meter afstand, en noemt hem de stilste warmtepomp in zijn klasse. Binnendelen maken volgens Daikin ongeveer 30 dB(A). Buitendelen zitten tussen 40 en 62 dB(A), afhankelijk van maat en type. Vergelijk zulke getallen alleen op dezelfde afstand. Wat er op de erfgrens van je buren mag aankomen, lees je in <a href="/warmtepomp-geluid/">warmtepomp en geluid</a>.</p>',
    faq: [
      ['Wat kost een Daikin warmtepomp?', 'Daikin noemt geen consumentenprijzen op de eigen site; je koopt via een installateur en de prijs staat in je offerte. Ter indicatie voor alle merken: een hybride warmtepomp kost gemiddeld € 6.200 en een all-electric € 12.000, inclusief installatie en btw, vóór ISDE (Milieu Centraal). Zie <a href="/warmtepomp-kosten/">wat een warmtepomp kost</a>.'],
      ['Wat kost een Daikin lucht-lucht warmtepomp?', 'Daikin zet geen airco-prijzen op de pagina zelf; op de airco-pagina van Daikin vraag je een prijslijst per mail aan. Vereniging Eigen Huis noemt voor een lucht-luchtwarmtepomp € 1.500 tot € 3.500 met één binnenunit en € 3.000 tot € 6.000 als multi-split. Zie <a href="/blog/lucht-lucht-warmtepomp-kosten/">lucht-lucht warmtepomp prijs</a>.'],
      ['Welke Daikin warmtepomp werkt met propaan?', 'De Daikin Altherma 4 H werkt met propaan (R-290). Daikin noemt voor dit model 28 decibel op 3 meter afstand.'],
      ['Kan een Daikin hybride warmtepomp ook alleen op gas?', 'Ja. Daikin beschrijft dat de Altherma H Hybride bij zacht weer alleen de warmtepomp gebruikt, bij kou warmtepomp en ketel samen, en rond -10 °C overschakelt op gas.'],
    ],
    bronnen: [['Daikin Altherma H Hybride', 'https://www.daikin.nl/nl_nl/consument/products-and-advice/product-categories/heat-pumps/hybrid-heat-pumps/daikin-altherma-h-hybrid.html'], ['Daikin Altherma 4 H W', 'https://www.daikin.nl/nl_nl/consument/products-and-advice/product-categories/heat-pumps/air-to-water-heat-pumps/daikin-altherma-4-h-w.html'], ['Daikin Altherma 3 H HT W', 'https://www.daikin.nl/nl_nl/consument/products-and-advice/product-categories/heat-pumps/air-to-water-heat-pumps/daikin-altherma-3-h-ht-w.html'], ['Daikin Altherma 3 M', 'https://www.daikin.nl/nl_nl/consument/products-and-advice/product-categories/heat-pumps/air-to-water-heat-pumps/daikin-altherma-3-m.html'], ['Daikin lucht-luchtwarmtepompen', 'https://www.daikin.nl/nl_nl/consument/products-and-advice/product-categories/heat-pumps/air-to-air-heat-pumps.html']],
  },
  vaillant: {
    // Zoekronde 20-12-2026 ('vaillant warmtepomp' 325 vert. pos 71): alle aroTHERM-lijnen, plaatsing en FAQ. Hybride blijft bij de Vaillant-hybrideblog (kannibalisatie, PR 84).
    title: 'Vaillant warmtepomp 2027: aroTHERM-modellen en prijs',
    description: 'Vaillant warmtepomp: aroTHERM plus (3 tot 12 kW, 27,5 dB(A) op 3 meter), aroTHERM pro tot 70 °C en perform tot 20 kW. Richtprijs en checklist.',
    lijnen: [['aroTHERM pro', 'Lucht-water, R290, 5 tot 11 kW, cv-aanvoer tot 70 °C; de compactste van Vaillant'], ['aroTHERM perform', 'Lucht-water, 15 of 20 kW, voor grote woningen'], ['uniTOWER', 'Binnenunit met boiler van 190 liter voor warm water'], ['aroSTOR plus', 'Warmtepompboiler voor alleen warm water, 200 of 260 liter, R290']],
    extra: '<h2>Welke Vaillant past bij jouw huis?</h2><ul><li><strong>Je wilt zo stil mogelijk:</strong> de aroTHERM plus, 3 tot 12 kW, met 27,5 dB(A) op 3 meter. Volgens Vaillant heeft hij een kleinere veiligheidszone dan andere R290-warmtepompen, die minimaal een meter rondom het buitendeel nodig hebben.</li><li><strong>Je houdt je radiatoren:</strong> de aroTHERM pro, 5 tot 11 kW, met een cv-aanvoer tot 70 °C. Vaillant noemt hem de compactste warmtepomp in het aanbod.</li><li><strong>Je hebt een grote woning:</strong> de aroTHERM perform, in 15 of 20 kW.</li><li><strong>Je wilt alleen warm water:</strong> de warmtepompboiler aroSTOR plus, met 200 of 260 liter, voor huishoudens tot zes personen.</li><li><strong>Je houdt je cv-ketel:</strong> een hybride systeem. Prijs en modellen staan bij <a href="/blog/vaillant-hybride-warmtepomp/">Vaillant hybride warmtepomp</a>.</li></ul><h2>Waar zet je de buitenunit?</h2><p>Vaillant raadt 30 tot 50 cm afstand tussen de warmtepomp en de muur van je huis aan, voor een vrije luchtstroom, makkelijk onderhoud en minder geluid. Zet de warmtepomp verder dicht bij het huis, zodat er weinig warmte verloren gaat in de leidingen. Wat er op de erfgrens mag, lees je in <a href="/warmtepomp-geluid/">warmtepomp en geluid</a>.</p>',
    faq: [
      ['Wat kost een Vaillant warmtepomp?', 'Vaillant noemt geen prijs per model, wel een richtprijs voor een lucht-waterwarmtepomp: € 7.000 tot € 15.000 aanschaf plus € 3.000 tot € 5.000 installatie, samen € 10.000 tot € 20.000, vóór ISDE-subsidie. Vaillant rekent met een vrijstaande woning van 120 m². Wat je echt betaalt, staat in de offerte van je installateur.'],
      ['Wat is het verschil tussen de aroTHERM plus en de aroTHERM pro?', 'De aroTHERM plus (3 tot 12 kW) is volgens Vaillant de stilste lucht-waterwarmtepomp in het aanbod, met 27,5 dB(A) op 3 meter. De aroTHERM pro (5 tot 11 kW) is de compactste en levert een cv-aanvoer tot 70 °C, handig als je je radiatoren houdt. Beide werken met propaan (R290).'],
      ['Hoeveel garantie geeft Vaillant op een warmtepomp?', 'Vaillant geeft 2 jaar garantie, plus 3 jaar extra als de installateur die aanvraagt. Op de productpagina’s noemt Vaillant dat samen 5 jaar gratis garantie.'],
    ],
    bronnen: [['Vaillant aroTHERM pro', 'https://www.vaillant.nl/producten/arotherm-pro-7-1/'], ['Vaillant aroTHERM perform', 'https://www.vaillant.nl/producten/arotherm-perform-vwl-8-1/'], ['Vaillant aroSTOR plus', 'https://www.vaillant.nl/producten/arostor-plus-6/'], ['Vaillant: locatie van de warmtepomp', 'https://www.vaillant.nl/advies/technologie-begrijpen/warmtepompen/locatie-van-de-warmtepomp/']],
  },
  mitsubishi: {
    // Zoekronde 20-12-2026 ('warmtepomp mitsubishi' 180 + 'mitsubishi warmtepomp' 121 vert., pos 73-74): Ecodan-lijnen, 50 °C-test en FAQ. Feiten van mitsubishicomfort.nl (20-12).
    title: 'Mitsubishi Electric warmtepomp 2027: Ecodan-modellen',
    description: 'Mitsubishi Electric warmtepomp: Ecodan monoblock met propaan (4 tot 12 kW, water tot 75 °C), Ecodan split tot 15 kW en de hybride. Welk model past.',
    lijnen: [['Ecodan monoblock R290', '4 tot 12 kW, met cilinderunit of hydrobox; water tot 75 °C bij -15 °C buiten'], ['Ecodan split (all-electric)', 'Tot 15 kW, warm tapwater tot 60 °C, energielabel A+++'], ['Ecodan hybride', 'Werkt met alle cv-ketels, maakt ook warm water en kan koelen']],
    extra: '<h2>Welke Ecodan past bij jouw huis?</h2><ul><li><strong>Je houdt je cv-ketel:</strong> de Ecodan hybride (All-Electric Ready). Mitsubishi Electric noemt hem geschikt voor alle cv-ketels. Hij maakt ook warm water en kan koelen. Later stap je over op volledig elektrisch.</li><li><strong>Bestaande bouw met radiatoren:</strong> de Ecodan monoblock met propaan (R290), van 4 tot 12 kW. Volgens Mitsubishi Electric maakt hij water tot 75 °C, ook bij -15 °C buiten.</li><li><strong>Je gaat meteen all-electric:</strong> de Ecodan split, tot 15 kW, met warm tapwater tot 60 °C.</li></ul><h2>Doe eerst de 50 °C-test</h2><p>Mitsubishi Electric raadt een eenvoudige test aan: zet je cv-ketel op een maximale aanvoertemperatuur van 50 °C. Blijft het comfortabel warm, dan kan een warmtepomp het waarschijnlijk ook. Voor woningen van na 2000 is volgens het merk vaak meteen een volledig elektrische warmtepomp mogelijk. Lees ook <a href="/is-mijn-huis-geschikt-voor-een-warmtepomp/">is mijn huis geschikt voor een warmtepomp?</a></p><h2>Hoe stil is een Ecodan?</h2><p>Voor de Ecodan split noemt Mitsubishi Electric een geluidsdrukniveau van 40 dB voor het buitendeel en 29 dB voor het binnendeel, op 1 meter afstand (EN 12102, bij 0/35 °C). Andere merken noemen hun waarde vaak op 3 meter; vergelijk alleen waarden op dezelfde afstand. Meer in <a href="/warmtepomp-geluid/">warmtepomp en geluid</a>.</p>',
    faq: [
      ['Wat kost een Mitsubishi Electric warmtepomp?', 'Mitsubishi Electric noemt geen consumentenprijzen op de eigen site; je koopt via een installateur en de prijs staat in je offerte. Ter indicatie voor alle merken: een hybride warmtepomp kost gemiddeld € 6.200 en een all-electric € 12.000, inclusief installatie en btw, vóór ISDE (Milieu Centraal). Zie <a href="/warmtepomp-kosten/">wat een warmtepomp kost</a>.'],
      ['Werkt de Ecodan hybride met elke cv-ketel?', 'Volgens Mitsubishi Electric werkt de All-Electric Ready hybride warmtepomp samen met alle cv-ketels. Hij maakt ook warm water en kan koelen.'],
      ['Welke Mitsubishi Electric warmtepomp werkt met propaan?', 'De Ecodan monoblock R290, van 4 tot 12 kW. Volgens Mitsubishi Electric maakt hij water tot 75 °C, ook bij -15 °C buiten.'],
    ],
    bronnen: [['Mitsubishi Electric Ecodan monoblock R290', 'https://mitsubishicomfort.nl/producten/ecodan-monoblock-r290-warmtepomp/'], ['Mitsubishi Electric Ecodan hybride', 'https://mitsubishicomfort.nl/producten/all-electric-ready-hybride-warmtepomp/'], ['Mitsubishi Electric Ecodan all-electric', 'https://mitsubishicomfort.nl/producten/ecodan-all-electric-warmtepomp/']],
  },
  nefitbosch: {
    // Nachtrun 18-12-2026: CTR-title (pos 3-9 op 'nefit prijslijst 2026', 0 kliks in 28d): laagste bedrag uit de tabel in title + meta.
    // Jaarwissel 2027 (31-12-2026): materiaallijsten met prijspeil 1-1-2027 staan online; bedragen afgerond op hele euro's.
    title: 'Nefit Bosch prijslijst 2027: hybride vanaf € 7.796 excl. btw',
    description: 'Nefit Bosch prijslijst 2027: de Compress 5800i AW hybride Box kost bruto € 7.796 (4 kW) tot € 8.693 (7 kW), excl. btw, prijspeil 1-1-2027. Met checklist.',
    prijsH2: 'Nefit Bosch prijslijst 2027',
    rijen: [['Compress 5800i AW hybride Box, 4 kW', '€ 7.796'], ['Compress 5800i AW hybride Box, 5 kW', '€ 8.245'], ['Compress 5800i AW hybride Box, 7 kW', '€ 8.693']],
    prijsNoot: 'Hybride Box: standaard materiaallijsten Compress 5800i AW 4, 5 en 7 hybride Box (buitenunit, hybride set box en toebehoren, zonder cv-ketel), gecontroleerd op 31 december 2026, prijspeil 1 januari 2027',
    faq: [
      ['Wat kost een Nefit Bosch hybride warmtepomp volgens de prijslijst 2027?', 'In de standaard materiaallijsten van Nefit Bosch (prijspeil 1 januari 2027) kost een Compress 5800i AW hybride Box bruto € 7.796 (4 kW), € 8.245 (5 kW) of € 8.693 (7 kW), exclusief btw. Dat is de buitenunit met de hybride set box en standaard toebehoren. De cv-ketel en de installatie komen erbij. Wat je echt betaalt, staat in de offerte van je installateur. Zie ook <a href="/hybride-warmtepomp-kosten/">wat een hybride warmtepomp kost</a>.'],
      ['Wat kost een Nefit Bosch all-electric warmtepomp?', 'Volgens dezelfde materiaallijsten kost een Compress 5800i AW Tower all-electric bruto € 10.964 (5 kW), € 11.412 (7 kW) of € 14.117 (10 kW), exclusief btw en installatie. De Tower is een binnenunit met boiler voor warm tapwater.'],
      ['Waar vind ik de Nefit Bosch prijslijst?', 'Nefit Bosch zet per warmtepomp een <a href="https://www.nefit-bosch.nl/professioneel/installateurs/documenten/materiaaloverzichten/" rel="noopener">standaard materiaallijst</a> op de site, met bruto prijzen exclusief btw voor installateurs. Netto prijzen en voorwaarden lopen via de groothandel.'],
    ],
  },
  itho: {
    // Nachtrun 1-1-2027: prijslijst per 1-1-2027 (pdf nagekeken 1-1, p. 2-6), zoekvraag 'itho daalderop warmtepomp prijs' (pos 11) in title, prijs per model boven de modellen.
    title: 'Itho Daalderop warmtepomp prijs 2027: Amber 65, 95, 120',
    description: 'Itho Daalderop warmtepomp prijs 2027: Amber 65 € 4.991, Amber 95 € 5.726, Amber 120 € 6.777 (bruto, excl. btw). Met btw, ISDE en prijs na subsidie.',
    h1: 'Itho Daalderop warmtepomp: prijs per model, aanbod en checklist',
    prijsH2: 'Itho Daalderop prijslijst 2027',
    prijsBoven: true,
    lead: 'Een Itho Daalderop warmtepomp (Amber, met propaan) kost volgens de prijslijst 2027 € 4.991 (6,5 kW), € 5.726 (9,5 kW) of € 6.777 (12 kW): bruto lijstprijs, exclusief btw en installatie. Itho Daalderop is een Nederlands merk met de Amber-monoblock voor hybride of all-electric en bodemwarmtepompen, gemaakt in Tiel.',
    lijnen: [['Amber 120', 'Grootste Amber-monoblock: maximaal 11,9 kW verwarmingsvermogen (bij A7/W35), modulerend 4,2 tot 11,6 kW, geluidsvermogen 56 dB, buitendeel 949 × 1255 × 460 mm en 138 kg']],
    prijsNoot: 'Bedragen gecontroleerd op 1 januari 2027 in de prijslijst per 1-1-2027. Itho Daalderop schrijft dat prijzen in de loop van het jaar kunnen veranderen.',
    extra: '<h2>Wat kost de Amber met btw en na subsidie?</h2><p>De lijstprijs is exclusief btw. Met 21% btw en de ISDE van 2027 ziet de prijs van het toestel er zo uit:</p><div class="table-wrap"><table class="data stack"><thead><tr><th scope="col">Model</th><th scope="col">Incl. 21% btw</th><th scope="col">ISDE 2027</th><th scope="col">Na subsidie</th></tr></thead><tbody><tr><th scope="row">Amber 65 (6,5 kW)</th><td class="n" data-l="Incl. 21% btw">€ 6.039</td><td class="n" data-l="ISDE 2027">€ 1.755</td><td class="n" data-l="Na subsidie">€ 4.284</td></tr><tr><th scope="row">Amber 95 (9,5 kW)</th><td class="n" data-l="Incl. 21% btw">€ 6.928</td><td class="n" data-l="ISDE 2027">€ 1.995</td><td class="n" data-l="Na subsidie">€ 4.933</td></tr><tr><th scope="row">Amber 120 (12 kW)</th><td class="n" data-l="Incl. 21% btw">€ 8.200</td><td class="n" data-l="ISDE 2027">€ 2.235</td><td class="n" data-l="Na subsidie">€ 5.965</td></tr></tbody></table></div><p>Het subsidiabel vermogen is volgens RVO 4 kW voor de Amber 65, 6 kW voor de Amber 95 en 8 kW voor de Amber 120. Dat is lager dan het getal in de prijslijst, en daarop rekenen we de ISDE. Reken je eigen bedrag na met de <a href="/isde-subsidie-berekenen/">ISDE-rekentool</a>. De installatie komt er nog bij: vraag om een totaalprijs en leg die naast de <a href="/warmtepomp-offerte-check/">offertecheck</a>.</p><h2>Wat komt er bij all-electric bij?</h2><p>Bij een hybride opstelling maakt je cv-ketel het warme water. Ga je all-electric, dan heb je een voorraadvat nodig. Dit staat daarvoor in de prijslijst, samen met de andere warmtepompen van het merk:</p><div class="table-wrap"><table class="data stack"><thead><tr><th scope="col">Onderdeel of toestel</th><th scope="col">Prijslijst 2027, excl. btw</th></tr></thead><tbody><tr><th scope="row">Voorraadvat I-WPV voor de Amber, 150 tot 270 liter</th><td class="n" data-l="Prijslijst 2027, excl. btw">€ 1.740 tot € 2.066</td></tr><tr><th scope="row">3-wegklep voor tapwater (Amber)</th><td class="n" data-l="Prijslijst 2027, excl. btw">€ 183</td></tr><tr><th scope="row">Vincent V45-Combi, lucht-water 4,5 kW, binnen geplaatst</th><td class="n" data-l="Prijslijst 2027, excl. btw">€ 4.996</td></tr><tr><th scope="row">WPU 6G bodemwarmtepomp met glycol en elektrisch element, 1,8 tot 5,5 kW</th><td class="n" data-l="Prijslijst 2027, excl. btw">€ 7.441 tot € 10.084</td></tr></tbody></table></div><p>Wil je geen buitenunit in de tuin? Lees dan eerst <a href="/blog/warmtepomp-zonder-buitenunit/">warmtepomp zonder buitenunit</a>.</p>',
    faq: [
      ['Wat kost een Itho Daalderop warmtepomp?', 'Volgens de prijslijst van Itho Daalderop per 1 januari 2027 kost de Amber-monoblock bruto € 4.991 (Amber 65, 6,5 kW), € 5.726 (Amber 95, 9,5 kW) of € 6.777 (Amber 120, 12 kW), exclusief btw. Dat is de warmtepomp zelf. Toebehoren, zoals een voorraadvat voor warm tapwater bij all-electric, en de installatie komen erbij. Wat je echt betaalt, staat in de offerte van je installateur. Zie ook <a href="/hybride-warmtepomp-kosten/">wat een hybride warmtepomp kost</a>.'],
      ['Is de Itho Daalderop Amber duurder geworden in 2027?', 'Ja, ongeveer 5%. De Amber 65 ging van € 4.750 naar € 4.991, de Amber 95 van € 5.450 naar € 5.726 en de Amber 120 van € 6.450 naar € 6.777 (bruto, exclusief btw). Ook de ISDE-subsidie is in 2027 lager dan in 2026.'],
      ['Wat is de Itho Daalderop Amber 120?', 'De grootste van de drie Amber-monoblocks: 12 kW in de prijslijst, maximaal 11,9 kW verwarmingsvermogen bij A7/W35 volgens de productpagina. Net als de Amber 65 en 95 werkt hij met propaan (R290) en kan hij ook koelen. De bruto adviesprijs is € 6.777 exclusief btw (prijslijst per 1-1-2027).'],
      ['Kan een Itho Daalderop Amber hybride?', 'Ja. Itho Daalderop noemt Amber geschikt voor een hybride opstelling naast de cv-ketel en voor all-electric zonder cv-ketel. Wat bij jouw huis past, lees je in <a href="/hybride-of-all-electric/">hybride of all-electric</a>.'],
    ],
    bronnen: [['RVO: Amber 65, meldcode KA24520', 'https://www.rvo.nl/meldcodes-warmtepompen/ka24520-itho-daalderop-amber-65'], ['RVO: Amber 95, meldcode KA24521', 'https://www.rvo.nl/meldcodes-warmtepompen/ka24521-itho-daalderop-amber-95'], ['RVO: Amber 120, meldcode KA24522', 'https://www.rvo.nl/meldcodes-warmtepompen/ka24522-itho-daalderop-amber-120']],
  },
  remeha: {
    // Nachtrun 18-12-2026: CTR-title (pos 7-10 op 'remeha prijslijst (2026)', 0 kliks in 28d): laagste bedrag uit de FAQ in title + meta.
    // Jaarwissel 2027 (31-12-2026): product-prijslijst 2027 online (hoofdstuk 5, document 9-12-2026). Mercuria Ace staat daar niet meer in; all-electric = Confida 40E.
    title: 'Remeha warmtepomp prijslijst 2027: vanaf € 3.154 excl. btw',
    description: 'Remeha prijslijst 2027: Elga Ace hybride vanaf € 3.154, Confida 10 met propaan € 4.010 en Confida 40E all-electric vanaf € 4.834, excl. btw. Met checklist.',
    prijsH2: 'Remeha prijslijst 2027',
    rijen: [['Confida 10 met buitendeel Confida MB 400-4 (propaan), 4 kW', '€ 4.010']],
    prijsNoot: 'Bedragen gecontroleerd op 31 december 2026 in hoofdstuk 5 (Warmtepompen voor de woningbouw) van de product-prijslijst 2027 (document van 9 december 2026).',
    extra: '<h2>Remeha warmtepomp met propaan</h2><p>Remeha heeft twee propaan-monoblocks: de Confida 10 en de Confida 40, leverbaar van 4 tot en met 14 kW, in enkel- en driefase. De Confida 10 kan als hybride naast je cv-ketel, als All-electric Ready en als all-electric. De Confida 40 noemt Remeha geschikt voor meerdere circuits; in de prijslijst heet de hybride versie Confida 40H en de all-electric versie Confida 40E. Propaan (R290) zit in het buitendeel Confida MB 400. De Elga Ace en de Elga Ace All-in-one werken volgens de prijslijst met R32, niet met propaan.</p><p class="src bronregel">Bron: <a href="https://www.remeha.nl/producten/warmtepompen/hybride-warmtepompen" rel="noopener">Remeha hybride warmtepompen</a> · <a href="https://www.remeha.nl/zakelijk/documentatie/product-prijslijst" rel="noopener">Remeha product-prijslijst 2027, hoofdstuk 5</a></p>',
    faq: [
      ['Wat kost een Remeha warmtepomp volgens de prijslijst 2027?', 'In de product-prijslijst 2027 (hoofdstuk 5) kost een Elga Ace hybride set van 4 kW € 3.154 en van 6 kW € 4.038, net als in 2026. Een Confida 40E all-electric set met propaan kost € 4.834 (4 kW), € 4.936 (6 kW) of € 5.477 (9 kW). Dat zijn bruto lijstprijzen voor binnen- en buitendeel samen, exclusief btw en installatie. Wat je bij een installateur betaalt, staat in je offerte.'],
      ['Heeft Remeha een warmtepomp met propaan?', 'Ja. De Confida 10 en de Confida 40 met het buitendeel Confida MB 400 werken met propaan (R290), van 4 tot en met 14 kW. Een Confida 10-set met het buitendeel van 4 kW staat in de prijslijst 2027 voor € 4.010 exclusief btw. De Elga Ace werkt met R32.'],
      ['Waar vind ik de Remeha prijslijst 2027?', 'Remeha zet de <a href="https://www.remeha.nl/zakelijk/documentatie/product-prijslijst" rel="noopener">product-prijslijst</a> op de eigen site, in z’n geheel of per hoofdstuk. De warmtepompen voor woningen staan in hoofdstuk 5. De prijzen zijn exclusief btw en bedoeld voor installateurs.'],
    ],
  },
};
// Huisassist in het bestaande offerteblok van de keuzehulp-uitslag (JS): L7 telt client-side uitslag, datumlift 24-11.
export const HUISASSIST_UPD = '2026-11-24';
export const HUISASSIST_PADEN = new Set(['/warmtepomp-keuzehulp/']);
// Daisycon media 445224 (30-11): isolatie- en energiecontractpartners, los van PARTNERLINKS.
// De keuzehulp en de checklist lezen deze knoppen niet. Energiepartners staan alfabetisch op naam.
export const DAISYCON_UPD = '2026-11-30';
// Traffic 30-11: de twee vergelijkingen die al klikken trekken linken naar de kostengids en krijgen de keuzehulp
// direct na het snelle antwoord, meetbaar via het bestaande vendor_click (vendor keuzehulp, niet op commissie).
// Hub /vergelijken/ heeft geen eigen bodywijziging en blijft staan (bodyOnlyHubs).
export const TRAFFIC_UPD = '2026-11-30';
export const TRAFFIC_PADEN = new Set(['/vergelijken/quatt-vs-remeha/', '/vergelijken/vaillant-vs-nefit-bosch/']);
export const ESSENT_PADEN = new Set(['/is-mijn-huis-geschikt-voor-een-warmtepomp/', '/hybride-of-all-electric/', '/hybride-warmtepomp-kosten/']);
export const ENERGIE_PADEN = new Set(['/warmtepomp-terugverdientijd/', '/hybride-warmtepomp-kosten/', '/terugverdientijd-berekenen/', '/blog/energiecontract-warmtepomp/']); // + partnerblog 3-12
export const DAISYCON_PADEN = new Set([...ESSENT_PADEN, ...ENERGIE_PADEN]);
const partnerBlok = (zin, knoppen) => `<p>${zin}</p><div class="out">${knoppen}</div>`;
const typeVan = (id) => (FEATURES[id].hybride.v === 'ja' ? 'hybride' : 'allelectric');
const merkPagesRaw = IDS.map((id) => {
  const p = M[id];
  const u = UPGRADE[id] || {};
  const faqAll = (p.faq || u.faq) ? [...(p.faq || []), ...(u.faq || [])] : null;
  const path = `/merken/${p.slug}/`;
  const h1 = u.h1 || `${p.naam} warmtepomp: aanbod, checklist en voor wie`;
  const pos = RANG.indexOf(id) + 1;
  const alt = RANG.filter((x) => x !== id).slice(0, 3);
  const jr = 2027; // jaarwissel: Quatt sinds 1-1-2027 ook 2027 (prijzen na ISDE 2027)
  const t = u.title || [`${p.naam} warmtepomp ${jr}: aanbod en checklist`, `${p.naam} warmtepomp ${jr}`].find((x) => x.length <= 60);
  const d = u.description || [`${p.naam} warmtepomp: ${aanbodTekst(id).toLowerCase()}. De checklist van 10 punten met bron, sterke punten, aandachtspunten en voor wie het past.`, `${p.naam} warmtepomp: ${aanbodTekst(id).toLowerCase()}. Checklist van 10 punten met bron, sterke punten en voor wie het past.`, `${p.naam} warmtepomp: ${aanbodTekst(id).toLowerCase()}. Checklist van 10 punten met bron en voor wie het past.`, `${p.naam} warmtepomp: aanbod, checklist van 10 punten met bron en voor wie het past.`].find((x) => x.length <= 155);
  const prijsBlok = p.prijzen
    ? `<h2>Prijzen</h2><p class="sub">Zoals ${esc(p.naam)} ze op de eigen site toont.</p><div class="table-wrap"><table class="data stack"><thead><tr><th scope="col">Model</th><th scope="col">Prijs</th><th scope="col">Toelichting</th></tr></thead><tbody>${p.prijzen.map(([n, pr, w]) => `<tr><th scope="row">${esc(n)}</th><td data-l="Prijs"><strong>${esc(pr)}</strong></td><td data-l="Toelichting">${esc(w)}</td></tr>`).join('')}</tbody></table></div>`
    : `<h2${PRIJSLIJST.has(id) ? ' id="prijslijst"' : ''}>${esc(u.prijsH2 || 'Prijzen (indicatief)')}</h2><p>${esc(p.naam)} noemt geen consumentenprijzen op de eigen site; je koopt via een installateur en de prijs staat in je offerte.</p>${p.indicatief ? `<p class="sub">${esc(p.indicatief.intro)}</p><div class="table-wrap"><table class="data stack"><caption class="sr-only">Indicatieve prijzen ${esc(p.naam)}</caption><thead><tr><th scope="col">Model</th><th scope="col">Indicatieve prijs</th></tr></thead><tbody>${[...p.indicatief.rijen, ...(u.rijen || [])].map(([n, pr]) => `<tr><th scope="row">${esc(n)}</th><td data-l="Indicatieve prijs"><strong>${esc(pr)}</strong> <span class="plbl">${esc(PRIJSLIJST.has(id) ? LBL.lijst : LBL.richt)}</span></td></tr>`).join('')}</tbody></table></div><p class="src bronregel">Indicatief. Bron: <a href="${p.indicatief.bron[1]}" rel="noopener">${esc(p.indicatief.bron[0])}</a>${u.prijsNoot ? `. ${esc(u.prijsNoot)}` : ''}</p>` : ''}<p>Indicatief voor alle merken: een hybride warmtepomp kost gemiddeld ${eur(TYPES.hybride.kosten)} en een all-electric ${eur(TYPES.allelectric.kosten)} (${LBL.mc}, Milieu Centraal).${p.indicatief ? ` ${NIET_VERGELIJKBAAR}` : ''} Zie <a href="/warmtepomp-kosten/">wat een warmtepomp kost</a> en <a href="/isde-subsidie-warmtepomp-2026/">de ISDE-subsidie</a>.</p>`;
  return {
    ...article({ path, title: t, h1, description: d, og: `merk-${id}`, parents: [['/merken/', 'Merken']], faq: faqAll }),
    ...(p.extraChecked ? { stamp: { checked: p.extraChecked }, lastmod: p.extraChecked } : {}),
    ...(CONTROLE[id] ? { stamp: { checked: CONTROLE[id] } } : {}),
    navPath: '/merken/',
    body: `<article><div class="phead"><span class="phead-logo">${logoImg(id, { maat: 'lg', eager: true })}</span><span class="tag best">${esc(STERK_IN[id])}</span></div><h1>${esc(h1)}</h1>${by()}<p class="lead">${esc(u.lead || p.kort)}</p>${VS_CONTEXT[id] || ''}
<div class="pcard first"><div class="pc-head"><span class="sc-lbl">Aanbod</span><p class="pc-price"><strong>${esc(aanbodTekst(id))}</strong></p></div>
<ul class="pc-facts"><li><span>Propaan (R290)</span><span>${fv(FEATURES[id].propaan, false)}</span></li><li><span>${PRIJS_LBL}</span><span>${prijsCel(id)}</span></li><li><span>Garantie 5 jaar</span><span>${fv(FEATURES[id].garantie, false)}</span></li><li><span>Plek in de vergelijking</span><span>${pos} van ${IDS.length}</span></li></ul>
<div class="pc-cta">${knop(id, 'merk_top')}<a href="${KEUZEHULP_HREF}">Past het bij mijn huis? ${KEUZEHULP_KNOP} →</a></div></div>
${u.prijsBoven ? prijsBlok + (u.extra || '') : ''}<h2>Modellen</h2><div class="table-wrap"><table class="data stack"><thead><tr><th scope="col">Model of lijn</th><th scope="col">Wat</th></tr></thead><tbody>${[...p.lijnen, ...(u.lijnen || [])].map(([n, w]) => `<tr><th scope="row">${esc(n)}</th><td data-l="Wat">${esc(w)}</td></tr>`).join('')}</tbody></table></div>
${LL_CONTEXT[id] || ''}${p.extra || ''}${maatBlok(id)}${u.prijsBoven ? '' : prijsBlok + (u.extra || '')}
<h2>Checklist: wat biedt ${esc(p.naam)}?</h2><p class="sub">Tien vaste punten, uit de site van het merk. Niet vermeld levert geen punt op, net als nee. <a href="/over/#methode">Zo tellen we</a></p>${checklistTable(id)}
<h2>Sterk en let op</h2><div class="pm"><div class="card plus"><h3>Sterk</h3><ul>${p.plus.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="card min"><h3>Let op</h3><ul>${p.min.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
<h2>Voor wie?</h2><p>${esc(p.voor)}</p>
${faqAll ? faqHtml(faqAll) : ''}${leadCta(typeVan(id), 'merk')}
<div class="out">${knop(id, 'merk_bottom')}</div>
<h2>Alternatieven</h2><ul class="gidslijst">${alt.map((x) => `<li class="withlogo">${logo(x, 'sm')}<a href="/merken/${M[x].slug}/">${esc(M[x].naam)}</a> · ${esc(STERK_IN[x])}</li>`).join('')}${(RELATED[id] || []).map(([h, tt]) => `<li><a href="${h}">${esc(tt)}</a></li>`).join('')}<li><a href="/vergelijken/">Alle merken naast elkaar</a></li></ul>
<p class="sub">Alle merken: ${IDS.filter((x) => x !== id).map((x) => `<a href="/merken/${M[x].slug}/">${esc(M[x].naam)}</a>`).join(' · ')}</p>
<h2>Vergelijk ${esc(p.naam)} met een ander merk</h2><ul class="gidslijst">${VS.filter(([h]) => h.split('/')[2].split('-vs-').some((sl) => (VS_ID[sl] || sl) === id)).map(([h, tt, dd]) => `<li><a href="${h}">${esc(tt)}</a> · ${esc(dd)}</li>`).join('')}</ul>
<h2>Voor je tekent</h2><ul class="gidslijst"><li><a href="/blog/warmtepomp-offerte-vergelijken/">Warmtepompoffertes vergelijken in 6 stappen</a></li><li><a href="/isde-subsidie-warmtepomp-2026/">ISDE-subsidie 2027: bedragen en voorwaarden</a></li><li><a href="/warmtepomp-kosten/">Wat kost een warmtepomp in 2027?</a></li></ul>
<p class="sub">Installeer je ${esc(p.naam)}? Lees hoe je als <a href="/installateurs/">installateur Official Partner</a> wordt.</p>
${matchCta(`Past ${esc(p.naam)} bij jouw huis?`)}${bron([...p.bronnen, ...(u.bronnen || [])], featureBronnen(id), maatBronnen(id))}</article>`,
  };
});

// Alle merkpagina's: bijgewerkt-datum, lastmod en dateModified = SCORE_WEG (scores weg). De controledatum (stamp.checked) blijft.
export const merkPages = merkPagesRaw.map((pg) => bijgewerkt(pg, SCORE_WEG));
export const merkHub = {
  path: '/merken/', title: 'Warmtepomp merken 2027: 8 merken op een rij', h1: 'Alle warmtepompmerken op een rij', crumb: 'Merken', og: 'merken', stamp: { checked: CHECKED, updated: SCORE_WEG }, lastmod: SCORE_WEG,
  description: 'Quatt, Daikin, Mitsubishi Electric, Vaillant, Nefit Bosch, Itho Daalderop, Remeha en Panasonic: per merk het aanbod, de checklist en voor wie het past.',
  // CollectionPage met dateModified: elke lastmod-lift vereist dateModified (les 19-11 / SEO-review inhaal L2).
  schema: [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Alle warmtepompmerken op een rij', url: SITE.domain + '/merken/', description: 'Quatt, Daikin, Mitsubishi Electric, Vaillant, Nefit Bosch, Itho Daalderop, Remeha en Panasonic: per merk het aanbod, de checklist en voor wie het past.', inLanguage: 'nl-NL', dateModified: SCORE_WEG },
    { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: PRANG.map((id, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.domain}/merken/${M[id].slug}/`, name: M[id].naam })) },
  ],
  body: `<h1>Alle warmtepompmerken op een rij</h1><p class="lead">Acht merken die in Nederland warmtepompen leveren.</p>
<div class="actions"><a class="btn" href="${KEUZEHULP_HREF}">${KEUZEHULP_KNOP}</a><a class="btn ghost" href="/vergelijken/">Filter en vergelijk</a></div>
<ol class="plist">${PRANG.map((id, i) => pcard(id, { rank: i + 1, pos: 'lijst' })).join('')}</ol>
<h2>Meer merken</h2><p>Van deze merken lees je prijzen, modellen en subsidie in een eigen artikel. Ze staan niet in de vergelijkingstabel.</p><ul class="gidslijst"><li><a href="/blog/intergas-warmtepomp/">Intergas warmtepomp</a> · Xtend hybride en Xceed all-electric</li><li><a href="/blog/lg-warmtepomp/">LG warmtepomp</a> · Therma V met propaan, tot 75 °C</li><li><a href="/blog/nibe-warmtepomp/">NIBE warmtepomp</a> · lucht, bodem of ventilatielucht</li><li><a href="/blog/weheat-warmtepomp/">Weheat warmtepomp</a> · Flint, Sparrow en Blackbird</li></ul>
<p>Zoek je vooral een stille buitenunit? Bekijk de <a href="/blog/stilste-warmtepomp/">stilste warmtepomp</a> per merk, met de dB-waarden die de merken zelf noemen.</p>
<p class="sub">Installeer je warmtepompen? Lees hoe je als <a href="/installateurs/">installateur Official Partner</a> wordt.</p>
${methodBox()}`,
};

// ---- Vergelijken ----
const FILTERS = ['hybride', 'allelectric', 'bodem', 'luchtlucht', 'propaan', 'koelen', 'app', 'prijs'];
const sel = (id, label, opts) => `<div class="field"><label for="${id}">${label}</label><select id="${id}" name="${id}">${opts.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></div>`;
export const vsHub = {
  path: '/vergelijken/', title: 'Warmtepompen vergelijken 2027 | WarmtepompenMatch', h1: 'Warmtepompen vergelijken', crumb: 'Vergelijken', og: 'vergelijken', stamp: { checked: CHECKED, updated: SCORE_WEG }, lastmod: SCORE_WEG,
  scripts: ['/js/vergelijk.js'],
  description: 'Acht warmtepompmerken in één tabel: hybride, all-electric, bodem, lucht-lucht, propaan, koelen, app, prijs en garantie. Filter op wat jij nodig hebt.',
  // CollectionPage met dateModified: elke lastmod-lift vereist dateModified (les 19-11).
  schema: [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Warmtepompen vergelijken', url: SITE.domain + '/vergelijken/', description: 'Acht warmtepompmerken in één tabel: hybride, all-electric, bodem, lucht-lucht, propaan, koelen, app, prijs en garantie. Filter op wat jij nodig hebt.', inLanguage: 'nl-NL', dateModified: SCORE_WEG },
  ],
  body: `<h1>Warmtepompen vergelijken (2027)</h1><p class="lead">Acht merken op 10 vaste punten. Filter op wat jij zoekt. Zoek je een hybride? In onze blog staan <a href="/blog/beste-hybride-warmtepomp/">de hybride modellen per merk naast elkaar</a>.</p>
<div class="actions"><a class="btn" href="${KEUZEHULP_HREF}">${KEUZEHULP_KNOP}</a></div>
<form class="filters card" id="filters" aria-labelledby="h-f"><h2 id="h-f">Filter de merken</h2>
<fieldset class="q"><legend>Moet het merk hebben</legend><div class="fchecks">${FILTERS.map((k) => `<label class="check"><input type="checkbox" name="need" value="${k}"><span>${esc(PUNTEN[k].lang)}</span></label>`).join('')}</div></fieldset>
</form>
<div class="sortbar"><h2 style="margin:0">Alle merken naast elkaar</h2>${sel('f-sort', 'Sorteer op', [['standaard', 'Standaard'], ['score', 'Meeste checklistpunten'], ['naam', 'Naam']])}</div>
${matrix(PRANG)}
<p class="empty" id="f-empty" hidden>Geen merk voldoet aan alles. Zet een filter uit of <a href="/warmtepomp-keuzehulp/">start de keuzehulp</a>.</p>
<p class="src bronregel">De bron van elk punt staat op de pagina van elk merk.</p>
${methodBox()}
<h2>Twee merken naast elkaar</h2>${vsCards()}${matchCta()}`,
};

const sideRow = (label, a, b) => `<tr><th scope="row">${label}</th><td>${a}</td><td>${b}</td></tr>`;
const KOSTEN_LINK = '<p>Wat een hybride precies kost, met en zonder nieuwe cv-ketel, staat bij <a href="/hybride-warmtepomp-kosten/">kosten van een hybride warmtepomp</a>.</p>';
const cmp = ({ slug, a, b, h1, title, description, intro, rows, kiesA, kiesB, faq, landing = false, date, kosten = KOSTEN_LINK, extra = '', extraBronnen = [] }) => {
  const side = (id, kies, posn) => `<div class="card"><span class="pc-logo">${logo(id)}</span><span class="tag best">${esc(STERK_IN[id])}</span><h2>${esc(M[id].naam)}</h2><p class="pc-price"><strong>${esc(aanbodTekst(id))}</strong></p><p class="lbl" style="margin-top:14px">Kies ${esc(M[id].naam)} als</p><ul>${kies.map((x) => `<li>${x}</li>`).join('')}</ul><div class="out"><a href="/merken/${M[id].slug}/">Alles over ${esc(M[id].naam)} →</a></div></div>`;
  const cta = landing ? matchCta('Twijfel je nog tussen deze twee?', 'vs_antwoord') : matchCta();
  return {
    ...article({ path: `/vergelijken/${slug}/`, title, h1, description, og: `vs-${slug}`, parents: [['/vergelijken/', 'Vergelijken']], faq, ...(date ? { date } : {}) }),
    ...(landing ? { meetCta: true } : {}),
    navPath: '/vergelijken/',
    body: `<article><h1>${esc(h1)}</h1>${by(date)}<p class="lead">${intro}</p>
<h2>Snel antwoord</h2><div class="verdict">${side(a, kiesA, 'vs_a')}${side(b, kiesB, 'vs_b')}</div>
${landing ? kosten + cta : ''}
<h2>Verschillen</h2><div class="table-wrap"><table class="data side"><thead><tr><th scope="col"></th><th scope="col"><span class="thlogo">${logo(a, 'sm')}</span>${esc(M[a].naam)}</th><th scope="col"><span class="thlogo">${logo(b, 'sm')}</span>${esc(M[b].naam)}</th></tr></thead><tbody>${rows.map((r) => sideRow(...r)).join('')}</tbody></table></div>
${extra}${maatVs(a, b)}<h2>Checklist naast elkaar</h2><p class="sub">Tien vaste punten uit de sites van de merken. <a href="/over/#methode">Zo tellen we</a></p>
<div class="table-wrap"><table class="data side"><thead><tr><th scope="col">Checklistpunt</th><th scope="col"><span class="thlogo">${logo(a, 'sm')}</span>${esc(M[a].naam)}</th><th scope="col"><span class="thlogo">${logo(b, 'sm')}</span>${esc(M[b].naam)}</th></tr></thead><tbody>${GROEPEN.map((g) => `<tr><th colspan="3" scope="colgroup" style="background:var(--sand)">${esc(g.naam)}</th></tr>${g.punten.map((k) => sideRow(esc(PUNTEN[k].lang), fv(FEATURES[a][k]), fv(FEATURES[b][k]))).join('')}`).join('')}</tbody></table></div>
<div class="out">${knop(a, 'vs_a', 'btn ghost')}${knop(b, 'vs_b', 'btn ghost')}</div>
${faqHtml(faq)}${landing ? '' : cta}<p>Meer weten? <a href="/merken/${M[a].slug}/">${esc(M[a].naam)}</a> · <a href="/merken/${M[b].slug}/">${esc(M[b].naam)}</a> · <a href="/vergelijken/">alle merken</a></p>${bron(M[a].bronnen, M[b].bronnen, featureBronnen(a, b), extraBronnen, [a, b].flatMap((x) => maatBronnen(x).slice(0, 1)))}</article>`,
  };
};

const vsPagesOud = [
  cmp({
    slug: 'quatt-vs-remeha', a: 'quatt', b: 'remeha', h1: 'Quatt of Remeha: welke hybride warmtepomp kies je?',
    title: 'Quatt vs Remeha 2027: hybride warmtepomp',
    description: 'Quatt Hybrid met vaste prijs vanaf € 5.289 na subsidie, of Remeha Elga Ace en Confida via de installateur. De verschillen in aanbod, garantie en koelen.',
    intro: 'Allebei leveren ze een hybride warmtepomp met propaan en een all-electric model. Quatt verkoopt en installeert zelf, met vaste prijzen op de site. Remeha verkoopt via installateurs en noemt geen prijzen.',
    rows: [['Hybride', 'Hybrid Single (7 kW) en Duo (14 kW)', 'Elga Ace en Confida'], ['All-electric', 'Quatt All-Electric', 'Mercuria Ace en Confida'], ['Prijs op de site', 'Ja: Hybrid Single € 5.289, Duo € 7.079 (na ISDE 2027, incl. basisinstallatie)', 'Niet vermeld'], ['Koelen', 'Met de add-on Chill, via de radiatoren', 'Verwarmen en koelen (all-electric)'], ['Garantie', '2 jaar product, 1 jaar installatie', '2 jaar fabrieksgarantie; tot 10 jaar met een betaald garantieplan via de installateur'], ['Kopen', 'Direct bij Quatt, eigen monteurs', 'Via een installateur']],
    kiesA: ['je vooraf een vaste prijs wilt, inclusief installatie', 'je de subsidieaanvraag uit handen wilt geven', 'je later van hybride naar all-electric wilt (Duo is All-Electric Ready)'],
    kiesB: ['je al een Remeha-ketel hebt en met je eigen installateur werkt', 'je ook wilt koelen met een all-electric model'],
    faq: [['Is Quatt goedkoper dan Remeha?', 'Quatt noemt vaste prijzen: Hybrid Single € 5.289 en Duo € 7.079, inclusief basisinstallatie en na ISDE 2027 (na ISDE 2026 was dat € 4.449 en € 5.399). Remeha noemt geen prijzen; de prijs hoor je van je installateur. Gemiddeld kost een hybride warmtepomp € 6.200 vóór subsidie (Milieu Centraal). Zie <a href="/hybride-warmtepomp-kosten/">wat een hybride warmtepomp kost</a>.'], ['Werken beide met propaan?', 'Ja. Quatt Hybrid werkt met propaan, en Remeha heeft de Confida-monoblock met propaan.']],
    landing: true,
  }),
  cmp({
    slug: 'daikin-vs-mitsubishi-electric', a: 'daikin', b: 'mitsubishi', h1: 'Daikin of Mitsubishi Electric: welke warmtepomp?',
    title: 'Daikin vs Mitsubishi Electric: warmtepomp en airco 2027',
    description: 'Daikin Altherma of Mitsubishi Ecodan, en welke airco? Modellen, propaan, geluid, bodem en garantie van beide Japanse merken naast elkaar.',
    intro: 'Twee Japanse merken die je via een installateur koopt. Beide hebben lucht-waterwarmtepompen met propaan en airconditioners. Daikin heeft ook een bodemwarmtepomp.',
    rows: [['Lucht-water met propaan', 'Altherma 4 H (R-290)', 'Ecodan monoblock (R290)'], ['Hybride', 'Ja', 'Ja, All-Electric Ready'], ['Bodem', 'Altherma 3 GEO', 'Niet vermeld'], ['App', 'Onecta', 'MELCloud Home'], ['Koelen met lucht-water', 'Ja', 'Ja'], ['Garantie', 'Tot 5 jaar na registratie (Stand By Me)', '3 jaar op onderdelen, via de installateur'], ['Installateur vinden', 'Installateurzoeker', 'Comfort Coach']],
    kiesA: ['je ook een bodemwarmtepomp wilt overwegen', 'je garantie tot 5 jaar wilt (na registratie)'],
    kiesB: ['je een hybride wilt die later all-electric kan', 'je hulp wilt bij het vinden van een installateur (Comfort Coach)'],
    faq: [['Wat kost een Daikin of Mitsubishi warmtepomp?', 'Beide merken noemen geen consumentenprijzen; je koopt via een installateur. Gemiddeld kost een all-electric lucht-waterwarmtepomp € 12.000 vóór subsidie (Milieu Centraal).'], ['Kunnen beide koelen?', 'Ja. Daikin noemt verwarmen en koelen, en Mitsubishi Electric schrijft dat de Ecodan-warmtepompen ook kunnen koelen. Volgens Mitsubishi Electric is dat geen airco: je krijgt geen koude luchtstroom zoals in een auto.'], ['Daikin Altherma 3 of Mitsubishi Ecodan: wat is het verschil?', 'Allebei zijn het lucht-waterwarmtepompen die je via een installateur koopt. Daikin heeft in de Altherma 3-lijn een hogetemperatuurmodel (3 H HT) dat je cv-ketel vervangt, en de Altherma 4 H met propaan op 28 dB op 3 meter. Mitsubishi Electric heeft de Ecodan split tot 15 kW en de Ecodan monoblock met propaan, die water tot 75 °C maakt bij -15 °C buiten. Daikin heeft ook een bodemwarmtepomp; Mitsubishi Electric noemt er geen.'], ['Daikin of Mitsubishi airco: welke kies je?', 'Beide hebben wandmodellen, vloer- en plafondmodellen. Mitsubishi Electric heeft met de RZ-lijn een airco met propaan; Daikin noemt multi-split met maximaal vijf binnendelen op één buitendeel. Prijzen staan bij geen van beide op de site; Daikin stuurt een prijslijst per mail. Wat een lucht-luchtwarmtepomp gemiddeld kost, lees je bij <a href="/blog/lucht-lucht-warmtepomp-kosten/">lucht-lucht warmtepomp prijs</a>.']],
    extra: '<h2>Daikin Altherma of Mitsubishi Ecodan: de modellen</h2><p>Zoek je een lucht-waterwarmtepomp, dan vergelijk je de Daikin Altherma met de Mitsubishi Ecodan. Dit noemen de merken zelf:</p><div class="table-wrap"><table class="data side"><thead><tr><th scope="col"></th><th scope="col">Daikin</th><th scope="col">Mitsubishi Electric</th></tr></thead><tbody><tr><th scope="row">Hybride naast je cv-ketel</th><td>Altherma H Hybride: bij zacht weer alleen de warmtepomp, rond -10 °C op gas</td><td>Ecodan hybride (All-Electric Ready): werkt met alle cv-ketels, maakt ook warm water</td></tr><tr><th scope="row">Lucht-water met propaan</th><td>Altherma 4 H (R-290), 28 dB op 3 meter</td><td>Ecodan monoblock R290, 4 tot 12 kW, water tot 75 °C bij -15 °C buiten</td></tr><tr><th scope="row">Hoge temperatuur (radiatoren houden)</th><td>Altherma 3 H HT, vervangt je cv-ketel</td><td>Ecodan monoblock R290 (water tot 75 °C)</td></tr><tr><th scope="row">All-electric split</th><td>Altherma 3-lijn</td><td>Ecodan split, tot 15 kW, warm tapwater tot 60 °C</td></tr><tr><th scope="row">Bodem</th><td>Altherma 3 GEO</td><td>Niet vermeld</td></tr><tr><th scope="row">Geluid buitendeel</th><td>28 dB op 3 meter (Altherma 4 H)</td><td>40 dB op 1 meter (Ecodan split)</td></tr></tbody></table></div><p>Vergelijk geluid alleen op dezelfde afstand: Daikin noemt 3 meter, Mitsubishi Electric 1 meter. Lees <a href="/warmtepomp-geluid/">warmtepomp en geluid</a>.</p><h2>Daikin of Mitsubishi airco</h2><p>Beide merken verkopen airconditioners die ook verwarmen: lucht-luchtwarmtepompen. De lijnen op een rij:</p><div class="table-wrap"><table class="data side"><thead><tr><th scope="col"></th><th scope="col">Daikin</th><th scope="col">Mitsubishi Electric</th></tr></thead><tbody><tr><th scope="row">Wandmodellen</th><td>Emura, Stylish, Ururu Sarara, Comfora, Sensira</td><td>Diamond-lijn (MSZ-LN), Design-lijn (MSZ-EF), Standaard-lijn (MSZ-AY), Basis-lijn (MSZ-HR)</td></tr><tr><th scope="row">Met propaan (R290)</th><td>Niet vermeld op de overzichtspagina</td><td>RZ-lijn (MSZ-RZ)</td></tr><tr><th scope="row">Vloer en plafond</th><td>Perfera vloermodel, plafondinbouwmodel</td><td>Vloer-unit (MFZ-KT), cassette-unit (MLZ-KP)</td></tr><tr><th scope="row">Meerdere kamers</th><td>Multi-split: één buitendeel met maximaal vijf binnendelen</td><td>Niet vermeld op de overzichtspagina</td></tr><tr><th scope="row">Prijs</th><td>Prijslijst per mail aan te vragen</td><td>Geen prijzen op de site</td></tr></tbody></table></div><p>Wat een lucht-luchtwarmtepomp kost, met één of meer binnenunits, lees je bij <a href="/blog/lucht-lucht-warmtepomp-kosten/">lucht-lucht warmtepomp prijs</a>. Voor een lucht-luchtwarmtepomp krijg je geen ISDE-subsidie.</p>',
    extraBronnen: [['Daikin Altherma H Hybride', 'https://www.daikin.nl/nl_nl/consument/products-and-advice/product-categories/heat-pumps/hybrid-heat-pumps/daikin-altherma-h-hybrid.html'], ['Daikin Altherma 3 H HT W', 'https://www.daikin.nl/nl_nl/consument/products-and-advice/product-categories/heat-pumps/air-to-water-heat-pumps/daikin-altherma-3-h-ht-w.html'], ['Daikin airco (lucht-lucht)', 'https://www.daikin.nl/nl_nl/consument/products-and-advice/product-categories/heat-pumps/air-to-air-heat-pumps.html'], ['Mitsubishi Electric Ecodan monoblock R290', 'https://mitsubishicomfort.nl/producten/ecodan-monoblock-r290-warmtepomp/'], ['Mitsubishi Electric Ecodan all-electric', 'https://mitsubishicomfort.nl/producten/ecodan-all-electric-warmtepomp/'], ['Mitsubishi Electric airconditioners', 'https://mitsubishicomfort.nl/producten/?productcategory=airconditioners']],
  }),
  cmp({
    slug: 'vaillant-vs-nefit-bosch', a: 'vaillant', b: 'nefitbosch', h1: 'Vaillant of Nefit Bosch: welke warmtepomp kies je?',
    title: 'Vaillant vs Nefit Bosch warmtepomp 2027',
    description: 'Vaillant aroTHERM plus of Nefit Bosch Compress 5800i? Allebei met propaan en stil. Verschillen in geluid, bodem, koelen en garantie naast elkaar.',
    intro: 'Vaillant (aroTHERM plus, 3 tot 12 kW, 27,5 dB(A) op 3 meter) en Nefit Bosch (Compress 5800i AW, 26,5 dB(A) op 3 meter) bieden allebei stille lucht-waterwarmtepompen met propaan (R290) voor hybride en all-electric. Kies Vaillant voor direct leverbare bodem- en brede vermogenskeuze, of Nefit Bosch voor 7 jaar onderdelengarantie bij inbedrijfname door het merk.',
    rows: [['Lucht-water', 'aroTHERM plus, 3 tot 12 kW', 'Compress 5800i AW, hybride en all-electric'], ['Geluid op 3 meter', '27,5 dB(A)', '26,5 dB(A)'], ['Bodem', 'geoCOMPACT exclusive (R290)', 'Compress 7801i LW(M) (R290), eind 2026'], ['Koelen met lucht-water', 'Ja', 'Ja, alle all-electric modellen'], ['App', 'myVAILLANT', 'HomeCom Easy'], ['Garantie', '2 jaar, plus 3 jaar als de installateur die aanvraagt', '7 jaar op onderdelen bij inbedrijfname door Nefit Bosch']],
    kiesA: ['je een lucht-waterwarmtepomp zoekt in vermogens van 3 tot 12 kW', 'je nu al een bodemwarmtepomp met propaan wilt'],
    kiesB: ['je als hybride wilt beginnen en later all-electric wilt', 'je de langste garantie op onderdelen wilt (7 jaar, met inbedrijfname door Nefit Bosch)'],
    faq: [
      ['Welke is stiller, Vaillant of Nefit Bosch?', 'Volgens de merken zelf: Nefit Bosch Compress 5800i AW 26,5 dB(A) op 3 meter, Vaillant aroTHERM plus 27,5 dB(A) op 3 meter. Het verschil is klein; de plek van de buitenunit telt meer. Zie <a href="/warmtepomp-geluid/">warmtepomp en geluid</a>.'],
      ['Hebben beide een bodemwarmtepomp?', 'Ja. Vaillant heeft de geoCOMPACT exclusive, Nefit Bosch de Compress 7801i LW(M), die eind 2026 komt.'],
      ['Wat kost een Vaillant of Nefit Bosch warmtepomp?', 'Beide merken noemen geen consumentenprijzen op de eigen site; de totaalprijs staat in de offerte van je installateur. Gemiddeld kost een hybride warmtepomp € 6.200 en een all-electric lucht-waterwarmtepomp € 12.000 vóór ISDE-subsidie (Milieu Centraal).'],
      ['Welk merk geeft de langste garantie?', 'Nefit Bosch geeft 7 jaar garantie op onderdelen bij inbedrijfname door Nefit Bosch. Vaillant geeft 2 jaar garantie, plus 3 jaar extra als de installateur die aanvraagt.'],
    ],
    landing: true,
  }),
].map((pg) => bijgewerkt(pg, pg.path === '/vergelijken/vaillant-vs-nefit-bosch/' ? '2026-12-01' : SCORE_WEG));

// Vier nieuwe vergelijkingen (actie 8 affiliate-analyse 2-12-2026): vs-pagina's ranken al op positie 4-5, dus meer paren.
// Alleen feiten uit src/lib/merken.js (bron per merk, gecontroleerd), UPGRADE (Remeha-prijslijst 19-11) en de geluidsgids.
// Huisassist-offerteknop via E-CTA-1 (OFFERTE), merkknoppen blijven neutraal (Remeha: Groenpand, zoals overal).
export const VS2_UPD = '2026-12-02';
const LW_KOSTEN_LINK = '<p>Wat een lucht-waterwarmtepomp kost, met en zonder subsidie, staat bij <a href="/blog/lucht-water-warmtepomp-kosten/">lucht-water warmtepomp prijs 2026</a>.</p>';
const vsPagesNieuw = [
  cmp({
    slug: 'daikin-vs-panasonic', a: 'daikin', b: 'panasonic', h1: 'Daikin of Panasonic: welke warmtepomp kies je?', date: VS2_UPD, landing: true, kosten: LW_KOSTEN_LINK,
    title: 'Daikin vs Panasonic warmtepomp 2027: verschillen',
    description: 'Daikin Altherma of Panasonic Aquarea? Twee Japanse merken met propaan. De verschillen in hybride, bodem, watertemperatuur, koelen en garantie op een rij.',
    intro: 'Daikin en Panasonic zijn twee Japanse merken die je via een installateur koopt. Allebei hebben ze een lucht-waterwarmtepomp met propaan (R290) en airconditioners. Kies Daikin als je ook een hybride of bodemwarmtepomp wilt overwegen. Kies Panasonic als je meteen all-electric wilt en hoge watertemperaturen nodig hebt: de Aquarea L-serie levert water tot 75 °C.',
    rows: [['Lucht-water met propaan', 'Altherma 4 H (R-290)', 'Aquarea L-serie (R290), water tot 75 °C'], ['Hybride', 'Ja, naast je cv-ketel', 'Niet vermeld'], ['Bodem', 'Altherma 3 GEO', 'Niet vermeld'], ['Lucht-lucht (airco)', 'Ja', 'Ja'], ['App', 'Onecta', 'Bediening via app'], ['Garantie', 'Tot 5 jaar na registratie (Stand By Me)', '2 jaar; 5 jaar via een Panasonic PRO Partner'], ['Kopen', 'Via een installateur', 'Via een installateur']],
    kiesA: ['je wilt beginnen met een hybride naast je cv-ketel', 'je ook een bodemwarmtepomp wilt overwegen', 'je tot 5 jaar garantie wilt door de warmtepomp te registreren'],
    kiesB: ['je meteen all-electric wilt en water tot 75 °C nodig hebt', 'je installateur Panasonic PRO Partner is (dan 5 jaar garantie)'],
    faq: [
      ['Wat is het verschil tussen Daikin en Panasonic?', 'Daikin heeft hybride, all-electric, bodem en lucht-lucht. Panasonic noemt op de consumentensite lucht-water (Aquarea) en airconditioners, maar geen hybride of bodemwarmtepomp. De Aquarea L-serie levert water tot 75 °C. Beide werken met propaan (R290).'],
      ['Wat kost een Daikin of Panasonic warmtepomp?', 'Beide merken noemen geen consumentenprijzen; je koopt via een installateur. Gemiddeld kost een all-electric lucht-waterwarmtepomp € 12.000 vóór subsidie (Milieu Centraal). Zie <a href="/blog/lucht-water-warmtepomp-kosten/">wat een lucht-waterwarmtepomp kost</a>.'],
      ['Welk merk geeft de langste garantie?', 'Daikin geeft tot 5 jaar garantie als je de warmtepomp registreert (Stand By Me). Panasonic geeft standaard 2 jaar, en 5 jaar als een Panasonic PRO Partner de installatie doet.'],
      ['Kunnen beide koelen?', 'Ja. Daikin noemt verwarmen en koelen, en de Aquarea L-serie van Panasonic kan ook koelen. Beide merken verkopen daarnaast airconditioners (lucht-lucht).'],
    ],
  }),
  cmp({
    slug: 'quatt-vs-nefit-bosch', a: 'quatt', b: 'nefitbosch', h1: 'Quatt of Nefit Bosch: welke hybride warmtepomp kies je?', date: VS2_UPD, landing: true,
    title: 'Quatt vs Nefit Bosch 2027: hybride warmtepomp',
    description: 'Quatt Hybrid met vaste prijs vanaf € 5.289 na subsidie, of Nefit Bosch Compress 5800i AW via de installateur. De verschillen in prijs, koelen en garantie.',
    intro: 'Quatt en Nefit Bosch leveren allebei een hybride warmtepomp met propaan en een all-electric model. Quatt verkoopt en installeert zelf, met vaste prijzen: de Hybrid Single (7 kW) kost € 5.289 na ISDE 2027. Nefit Bosch verkoopt via installateurs en geeft 7 jaar garantie op onderdelen als Nefit Bosch de inbedrijfname doet.',
    rows: [['Hybride', 'Hybrid Single (7 kW) en Duo (14 kW)', 'Compress 5800i AW en 2000 AWF'], ['All-electric', 'Quatt All-Electric', 'Compress 5800i AW, 3800i AW en 2000 AWF'], ['Later all-electric', 'Hybrid Duo is All-Electric Ready', 'Alle hybride warmtepompen zijn all-electric ready'], ['Prijs', 'Hybrid Single € 5.289, Duo € 7.079 (na ISDE 2027, incl. basisinstallatie)', 'Geen consumentenprijs; materiaallijst Compress 5800i AW Tower all-electric 7 kW € 11.412 (bruto, excl. btw en installatie)'], ['Bodem', 'Niet vermeld', 'Compress 7000 LW; Compress 7801i LW(M) eind 2026'], ['Koelen', 'Met de add-on Chill, via de radiatoren', 'Ja, alle all-electric modellen'], ['Garantie', '2 jaar product, 1 jaar installatie', '7 jaar op onderdelen bij inbedrijfname door Nefit Bosch'], ['Kopen', 'Direct bij Quatt, eigen monteurs', 'Via een installateur']],
    kiesA: ['je vooraf een vaste prijs wilt, inclusief installatie', 'je de subsidieaanvraag uit handen wilt geven', 'je één partij wilt voor de warmtepomp en de installatie'],
    kiesB: ['je al een cv-ketel van Nefit Bosch hebt (die zijn allemaal geschikt voor hybride)', 'je de langste garantie op onderdelen wilt (7 jaar, met inbedrijfname door Nefit Bosch)', 'je ook een bodemwarmtepomp wilt overwegen'],
    faq: [
      ['Is Quatt goedkoper dan Nefit Bosch?', 'Quatt noemt vaste prijzen: Hybrid Single € 5.289 en Duo € 7.079, inclusief basisinstallatie en na ISDE 2027 (na ISDE 2026 was dat € 4.449 en € 5.399). Nefit Bosch noemt geen consumentenprijzen; de prijs staat in de offerte van je installateur. Gemiddeld kost een hybride warmtepomp € 6.200 vóór subsidie (Milieu Centraal). Zie <a href="/hybride-warmtepomp-kosten/">wat een hybride warmtepomp kost</a>.'],
      ['Past een Nefit Bosch hybride op mijn huidige cv-ketel?', 'Nefit Bosch schrijft dat al zijn eigen cv-ketels geschikt zijn voor hybride gebruik. Heb je een ketel van een ander merk, vraag dan je installateur of die samenwerkt met de warmtepomp.'],
      ['Welk merk geeft de langste garantie?', 'Nefit Bosch geeft 7 jaar garantie op onderdelen als Nefit Bosch de inbedrijfname doet. Quatt geeft standaard 2 jaar productgarantie en 1 jaar installatiegarantie.'],
      ['Kan ik later van hybride naar all-electric?', 'Ja, bij allebei. De Quatt Hybrid Duo is All-Electric Ready. Volgens Nefit Bosch zijn alle hybride warmtepompen van het merk all-electric ready. Zie <a href="/hybride-of-all-electric/">hybride of all-electric</a>.'],
    ],
  }),
  cmp({
    slug: 'vaillant-vs-daikin', a: 'vaillant', b: 'daikin', h1: 'Vaillant of Daikin: welke warmtepomp kies je?', date: VS2_UPD, landing: true, kosten: LW_KOSTEN_LINK,
    title: 'Vaillant vs Daikin warmtepomp 2027: verschillen',
    description: 'Vaillant aroTHERM plus of Daikin Altherma 4 H? Allebei met propaan en stil. De verschillen in geluid, bodem, koelen, app en garantie naast elkaar.',
    intro: 'Vaillant (aroTHERM plus, 3 tot 12 kW, 27,5 dB(A) op 3 meter) en Daikin (Altherma 4 H, 28 dB op 3 meter) hebben allebei een lucht-waterwarmtepomp met propaan, een bodemwarmtepomp, hybride systemen en airco. Het grootste verschil zit in de garantie: Vaillant 2 jaar plus 3 jaar via de installateur, Daikin tot 5 jaar na registratie.',
    rows: [['Lucht-water met propaan', 'aroTHERM plus (R290), 3 tot 12 kW', 'Altherma 4 H (R-290)'], ['Geluid op 3 meter', '27,5 dB(A)', '28 dB'], ['Bodem', 'geoCOMPACT exclusive (R290)', 'Altherma 3 GEO'], ['Hybride', 'Ja, warmtepomp met cv-ketel', 'Ja, naast je cv-ketel'], ['Koelen met lucht-water', 'Ja', 'Ja'], ['App', 'myVAILLANT', 'Onecta'], ['Garantie', '2 jaar, plus 3 jaar als de installateur die aanvraagt', 'Tot 5 jaar na registratie (Stand By Me)'], ['Richtprijs van het merk', '€ 10.000 tot € 20.000 voor lucht-water, inclusief installatie, vóór ISDE', 'Niet vermeld']],
    kiesA: ['je een lucht-waterwarmtepomp zoekt in vermogens van 3 tot 12 kW', 'je vooraf een richtprijs van het merk wilt zien', 'je installateur de extra 3 jaar garantie voor je aanvraagt'],
    kiesB: ['je zelf tot 5 jaar garantie wilt regelen door te registreren', 'je installateur al met Daikin werkt'],
    faq: [
      ['Welke is stiller, Vaillant of Daikin?', 'Volgens de merken zelf: Vaillant aroTHERM plus 27,5 dB(A) op 3 meter en Daikin Altherma 4 H 28 dB op 3 meter. Het verschil is klein; de plek van de buitenunit telt meer. Zie <a href="/warmtepomp-geluid/">warmtepomp en geluid</a>.'],
      ['Wat kost een Vaillant of Daikin warmtepomp?', 'Daikin noemt geen consumentenprijzen. Vaillant noemt een richtprijs voor een lucht-waterwarmtepomp: € 7.000 tot € 15.000 aanschaf en € 3.000 tot € 5.000 installatie, samen € 10.000 tot € 20.000 vóór ISDE-subsidie, voor een vrijstaande woning van 120 m². De echte prijs staat in je offerte.'],
      ['Hebben beide een bodemwarmtepomp?', 'Ja. Vaillant heeft de geoCOMPACT exclusive met propaan (R290), Daikin de Altherma 3 GEO.'],
      ['Welk merk geeft de langste garantie?', 'Allebei tot 5 jaar, op een andere manier. Daikin geeft tot 5 jaar als je de warmtepomp registreert (Stand By Me). Vaillant geeft 2 jaar, plus 3 jaar extra als de installateur die aanvraagt.'],
    ],
  }),
  cmp({
    slug: 'remeha-vs-vaillant', a: 'remeha', b: 'vaillant', h1: 'Remeha of Vaillant: welke warmtepomp kies je?', date: VS2_UPD, landing: true,
    title: 'Remeha vs Vaillant warmtepomp 2027: verschillen',
    description: 'Remeha Elga Ace en Confida of Vaillant aroTHERM plus? Twee ketelmerken met propaanwarmtepompen. De verschillen in aanbod, prijs en garantie op een rij.',
    intro: 'Remeha en Vaillant zijn twee ketelmerken die je via een installateur koopt. Allebei hebben ze een hybride en een all-electric warmtepomp met propaan. Vaillant heeft ook een bodemwarmtepomp en noemt 27,5 dB(A) op 3 meter voor de aroTHERM plus. Remeha publiceert lijstprijzen: een Elga Ace hybride van 4 kW kost € 3.154 exclusief btw en installatie.',
    rows: [['Hybride', 'Elga Ace en Confida', 'Hybride systemen (warmtepomp met cv-ketel)'], ['All-electric', 'Mercuria Ace en Confida', 'aroTHERM plus, 3 tot 12 kW'], ['Propaan (R290)', 'Confida, 4 tot 14 kW (Elga Ace werkt met R32)', 'aroTHERM plus'], ['Bodem', 'Niet vermeld', 'geoCOMPACT exclusive (R290)'], ['Koelen', 'Ja, de all-electric modellen', 'Ja, de aroTHERM plus'], ['App', 'Remeha Home-app', 'myVAILLANT'], ['Prijs', 'Prijslijst 2027: Elga Ace 4 kW € 3.154, Confida 40E 4 kW € 4.834 (bruto, excl. btw en installatie)', 'Richtprijs lucht-water € 10.000 tot € 20.000, inclusief installatie, vóór ISDE'], ['Garantie', '2 jaar; tot 10 jaar met een betaald garantieplan via de installateur', '2 jaar, plus 3 jaar als de installateur die aanvraagt']],
    kiesA: ['je al een Remeha-ketel hebt en met je eigen installateur werkt', 'je vooraf lijstprijzen wilt zien (prijslijst 2027)', 'je de garantie wilt verlengen tot 10 jaar (betaald plan)'],
    kiesB: ['je ook een bodemwarmtepomp wilt overwegen', 'je een stille buitenunit zoekt (27,5 dB(A) op 3 meter)'],
    faq: [
      ['Wat kost een Remeha of Vaillant warmtepomp?', 'In de product-prijslijst 2027 van Remeha kost een Elga Ace hybride van 4 kW € 3.154 en een Confida 40E all-electric van 4 kW € 4.834, bruto en exclusief btw en installatie. Vaillant noemt een richtprijs van € 10.000 tot € 20.000 voor een lucht-waterwarmtepomp inclusief installatie, vóór ISDE-subsidie. De echte prijs staat in je offerte.'],
      ['Werken beide met propaan?', 'Ja. Bij Remeha werken de Confida 10 en Confida 40 met propaan (R290); de Elga Ace werkt met R32. Bij Vaillant werken de aroTHERM plus en de bodemwarmtepomp geoCOMPACT exclusive met propaan.'],
      ['Welk merk geeft de langste garantie?', 'Standaard geven beide 2 jaar. Bij Vaillant komt er 3 jaar bij als de installateur die aanvraagt. Bij Remeha kun je via de installateur tegen betaling verlengen tot 10 jaar (Onderdelen Garantie Plan).'],
      ['Heeft Remeha een bodemwarmtepomp?', 'Niet op de consumentensite. Vaillant heeft de geoCOMPACT exclusive met propaan. Ook Daikin, Nefit Bosch en Itho Daalderop hebben een bodemwarmtepomp; zie <a href="/vergelijken/">alle merken naast elkaar</a>.'],
    ],
  }),
  cmp({
    slug: 'remeha-vs-nefit-bosch', a: 'remeha', b: 'nefitbosch', h1: 'Remeha of Nefit Bosch: welke hybride warmtepomp kies je?', date: VS2_UPD, landing: true,
    title: 'Remeha vs Nefit Bosch warmtepomp 2027: prijzen',
    description: 'Remeha Elga Ace of Nefit Bosch Compress 5800i AW? Twee ketelmerken met een prijslijst 2027. De verschillen in prijs, propaan, bodem en garantie.',
    intro: 'Remeha en Nefit Bosch zijn twee ketelmerken die je via een installateur koopt, allebei met een hybride en een all-electric warmtepomp. Remeha is in de lijstprijzen goedkoper: een Elga Ace hybride van 4 kW kost € 3.154. Nefit Bosch geeft 7 jaar garantie op onderdelen en heeft ook een bodemwarmtepomp. Alle bedragen zijn bruto, exclusief btw en installatie.',
    rows: [['Hybride', 'Elga Ace (R32) en Confida (propaan)', 'Compress 5800i AW (propaan) en 2000 AWF'], ['All-electric', 'Mercuria Ace en Confida', 'Compress 5800i AW, 3800i AW en 2000 AWF'], ['Lijstprijs hybride 4 kW', 'Elga Ace: € 3.154 (binnen- en buitendeel)', 'Compress 5800i AW hybride Box: € 7.796 (buitenunit, set box en toebehoren)'], ['Lijstprijs all-electric', 'Confida 40E 4 kW: € 4.834 (propaan)', 'Compress 5800i AW Tower 5 kW: € 10.964 (met boiler)'], ['Bodem', 'Niet op de consumentensite', 'Compress 7801i LW(M), eind 2026'], ['Koelen', 'Ja, de all-electric modellen', 'Ja, alle all-electric modellen'], ['App', 'Remeha Home-app', 'HomeCom Easy'], ['Garantie', '2 jaar; tot 10 jaar met een betaald garantieplan via de installateur', '7 jaar op onderdelen bij inbedrijfname door Nefit Bosch']],
    kiesA: ['je al een Remeha-ketel hebt', 'je de laagste lijstprijs zoekt voor een hybride', 'je zelf kiest of je de garantie verlengt (betaald plan tot 10 jaar)'],
    kiesB: ['je al een Nefit Bosch-ketel hebt (die zijn allemaal geschikt voor hybride)', 'je 7 jaar garantie op onderdelen wilt', 'je een propaanhybride wilt die later all-electric kan, of een bodemwarmtepomp overweegt'],
    faq: [
      ['Is Remeha goedkoper dan Nefit Bosch?', 'In de lijstprijzen wel. Een Remeha Elga Ace hybride van 4 kW kost € 3.154 (prijslijst 2027). Een Nefit Bosch Compress 5800i AW hybride Box van 4 kW kost € 7.796 in de materiaallijst (prijspeil 1 januari 2027), maar daar zitten toebehoren bij. Allebei bruto, exclusief btw en installatie. Zie <a href="/hybride-warmtepomp-kosten/">wat een hybride warmtepomp kost</a>.'],
      ['Werken Remeha en Nefit Bosch met propaan?', 'Ja, maar niet elk model. Bij Remeha werkt de Confida met propaan (R290); de Elga Ace werkt met R32. Bij Nefit Bosch werkt de Compress 5800i AW met propaan.'],
      ['Welk merk geeft de langste garantie?', 'Nefit Bosch geeft 7 jaar garantie op onderdelen als Nefit Bosch de inbedrijfname doet. Remeha geeft standaard 2 jaar; via de installateur kun je tegen betaling verlengen tot 10 jaar.'],
      ['Past een hybride op mijn huidige cv-ketel?', 'Nefit Bosch schrijft dat al zijn eigen cv-ketels geschikt zijn voor hybride gebruik. Remeha noemt de Elga Ace en Confida als hybride naast de cv-ketel. Heb je een ketel van een ander merk, vraag dan je installateur. Zie <a href="/hybride-of-all-electric/">hybride of all-electric</a>.'],
    ],
  }),
].map((pg) => bijgewerkt(pg, VS2_UPD));
// Merk-vs-merk-reeks compleet (plan 6-12-2026, taak 1): de 20 ontbrekende paren uit src/vs-reeks.mjs, zelfde template als hierboven.
const vsTitel = (A, B) => { const j = 2027; return [`${A} vs ${B} warmtepomp ${j}: verschillen`, `${A} vs ${B} warmtepomp ${j}`, `${A} vs ${B} warmtepomp`].find((x) => x.length <= 60); };
const vsMeta = (A, B) => [`${A} of ${B}? De verschillen in aanbod, propaan, bodem, prijs en garantie naast elkaar, met bron, en voor wie welk merk past.`, `${A} of ${B}? Verschillen in aanbod, propaan, bodem, prijs en garantie naast elkaar, met bron, en voor wie welk merk past.`, `${A} of ${B}? Verschillen in aanbod, prijs en garantie naast elkaar, met bron, en voor wie welk merk past.`].find((x) => x.length <= 155);
const vsPagesReeks = VS3.map((x) => {
  const A = M[x.a].naam; const B = M[x.b].naam;
  const geenHybride = FEATURES[x.a].hybride.v !== 'ja' || FEATURES[x.b].hybride.v !== 'ja';
  return cmp({
    slug: x.slug, a: x.a, b: x.b, h1: `${A} of ${B}: welke warmtepomp kies je?`, date: VS3_UPD, landing: true, ...(geenHybride ? { kosten: LW_KOSTEN_LINK } : {}),
    title: vsTitel(A, B), description: vsMeta(A, B), intro: x.intro, rows: vs3Rijen(x.a, x.b), kiesA: x.kiesA, kiesB: x.kiesB,
    faq: standaardFaq(x.a, x.b, M, x.verschil),
  });
}).map((pg, i) => ({ ...pg, stamp: { ...pg.stamp, checked: controle(VS3[i].a, VS3[i].b) } })).map((pg) => bijgewerkt(pg, VS3_UPD));
export const vsPages = [...vsPagesOud, ...vsPagesNieuw, ...vsPagesReeks];
// Verbeterplan 6-12-2026 (taken 1-5, 7): zichtbare bodywijzigingen op deze pagina's (L7: pushdatum overal). Laatste in de keten in build.mjs.
// Merkpagina's: blok "Vergelijk met", prijskolomnaam/prijslabels; hubs: nieuwe kaarten en kolomnaam; blogs: title/H1/intro en kruislinks; /over/: partners en wie.
export const VERBETER_UPD = '2026-12-06';
export const VERBETER_PADEN = new Set(['/hybride-of-all-electric/', '/isde-subsidie-berekenen/', '/isde-subsidie-warmtepomp-2026/', '/warmtepomp-kosten/', '/warmtepomp-offerte-check/', '/', '/privacy/', '/merken/', '/vergelijken/', '/over/', '/blog/', '/hybride-warmtepomp-kosten/', '/blog/beste-hybride-warmtepomp/', '/blog/lucht-lucht-warmtepomp-kosten/', '/blog/warmtepompboiler-kosten/', ...IDS.map((id) => `/merken/${M[id].slug}/`)]);
// Inlinks naar de nieuwe vergelijkingen: hub /vergelijken/ (kaarten) en alle 8 merkpagina's (regel "Vergelijkingen:", plus Alternatieven bij de 6 merken in een nieuw paar). Eigen bodywijziging: VS2_UPD (L7).
export const VS2_PADEN = new Set(['/vergelijken/', '/merken/daikin/', '/merken/itho-daalderop/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/', '/merken/panasonic/', '/merken/quatt/', '/merken/remeha/', '/merken/vaillant/']);

// ---- Gidsen ----
const G = [['/gidsen/', 'Gidsen']];
const kostenFaq = [
  ['Wat kost een hybride warmtepomp?', 'Gemiddeld € 6.200 inclusief installatie voor 4 kW, of € 8.300 met een nieuwe cv-ketel erbij. Met € 1.755 ISDE-subsidie (2027, A+++) betaal je netto ongeveer € 4.445 (prijs: Milieu Centraal, subsidie: RVO).'],
  ['Wat kost een all-electric warmtepomp?', 'Gemiddeld € 12.000 voor een lucht-waterwarmtepomp van 8 kW met buitenunit. De ISDE-subsidie is in 2027 dan € 2.235 bij energielabel A+++ (RVO).'],
  ['Waarom is een bodemwarmtepomp zo duur?', 'Er moet een bron in de grond worden geboord. Milieu Centraal noemt gemiddeld € 30.000 voor 8 kW, met € 4.425 subsidie in het voorbeeld. Voor bodemwarmtepompen blijft de ISDE in 2027 gelijk.'],
];
export const kosten = {
  ...article({ path: '/warmtepomp-kosten/', title: 'Wat kost een warmtepomp in 2027? Alle prijzen', h1: 'Wat kost een warmtepomp in 2027?', description: 'Hybride gemiddeld € 6.200, all-electric € 12.000, bodem € 30.000. De kosten per type, de ISDE-subsidie van 2027 en wat je netto betaalt.', og: 'warmtepomp-kosten', parents: G, faq: kostenFaq }),
  navPath: '/gidsen/',
  body: `<article class="prose"><h1>Wat kost een warmtepomp in 2027?</h1>${by()}<p class="lead">Een hybride warmtepomp kost gemiddeld ${eur(TYPES.hybride.kosten)}, een all-electric ${eur(TYPES.allelectric.kosten)}. Dat zijn de gemiddelden van Milieu Centraal, inclusief installatie en vóór subsidie.</p>
<h2>Kosten per type</h2><div class="table-wrap"><table class="data stack"><thead><tr><th scope="col">Type</th><th scope="col">Gemiddeld</th><th scope="col">ISDE 2027</th><th scope="col">Netto</th></tr></thead><tbody>${['hybride', 'allelectric', 'bodem', 'luchtlucht'].map((k) => { const t = TYPES[k]; return `<tr><th scope="row">${esc(t.naam)}<span class="fnote">${esc(t.kort)}</span></th><td class="n" data-l="Gemiddeld">${eur(t.kosten)}</td><td class="n" data-l="ISDE-subsidie">${t.subsidie ? eur(t.subsidie) : 'Geen ISDE'}</td><td class="n" data-l="Netto">${eur(t.kosten - t.subsidie)}</td></tr>`; }).join('')}<tr><th scope="row">Ventilatiewarmtepomp<span class="fnote">Haalt warmte uit ventilatielucht</span></th><td class="n" data-l="Gemiddeld">€ 6.500</td><td class="n" data-l="ISDE-subsidie">€ 1.515</td><td class="n" data-l="Netto">€ 4.985</td></tr></tbody></table></div>
<p>De ISDE in de tabel is het bedrag van 2027 voor een warmtepomp met energielabel A+++, zonder de bonus van € 200 voor slimme sturing (RVO). De gemiddelde prijzen komen van Milieu Centraal.</p>
<p>Wil je bij een hybride ook een nieuwe cv-ketel, dan noemt Milieu Centraal gemiddeld € 8.300. Een lucht-luchtwarmtepomp (single-split airco) krijgt geen ISDE-subsidie; wat die kost, lees je bij <a href="/blog/lucht-lucht-warmtepomp-kosten/">lucht-lucht warmtepomp prijs</a>. Monoblock of split, en wat je na ISDE betaalt, lees je in <a href="/blog/lucht-water-warmtepomp-kosten/">lucht-water warmtepomp prijs</a>.</p>
<p>Alleen een hybride? Prijs met en zonder nieuwe cv-ketel, vermogen en terugverdientijd staan bij <a href="/hybride-warmtepomp-kosten/">wat een hybride warmtepomp kost</a>.</p>
<h2>Merken met een vaste prijs</h2><p>Van de <a href="/merken/">acht merken die we vergelijken</a> noemt alleen <a href="/merken/quatt/">Quatt</a> consumentenprijzen op de eigen site: Hybrid Single (7 kW) € 5.289 en Hybrid Duo (14 kW) € 7.079, beide inclusief basisinstallatie en na aftrek van de ISDE-subsidie van 2027 (€ 1.985 en € 2.945 volgens Quatt). Quatt noemt zelf nog de prijzen na ISDE 2026: € 4.449 en € 5.399. All-Electric kost bij Quatt vanaf € 8.949 na ISDE 2026. De andere merken verkopen via installateurs; de prijs staat dan in je offerte. Meerdere offertes tegelijk vraag je aan via <a href="/blog/huisassist-warmtepomp-offertes/">Huisassist</a>. Twijfel je tussen merken? Lees hoe je <a href="/blog/beste-hybride-warmtepomp/">hybride warmtepompen per situatie vergelijkt</a>.</p>
<h2>Wat bepaalt de prijs?</h2><ul><li><strong>Vermogen in kW.</strong> Meer vermogen kost meer, maar levert ook meer subsidie op (€ 120 per kW in 2027).</li><li><strong>Type.</strong> Hybride is het goedkoopst, bodem het duurst.</li><li><strong>Installatie.</strong> Leidingen, een extra groep in de meterkast of een boilervat voor warm water. Een hybride installeren duurt 1 tot 2 dagen.</li><li><strong>Isolatie.</strong> Voor all-electric moet je huis minstens redelijk geïsoleerd zijn. Isoleer je eerst, dan komen die kosten erbij, maar binnen 24 maanden verdubbelt de ISDE voor de isolatiemaatregel. Wat bijvoorbeeld <a href="https://verduurzaammatch.nl/spouwmuurisolatie-kosten/">spouwmuurisolatie kost en oplevert</a>, lees je op VerduurzaamMatch.</li></ul>
<h2>Subsidie in 2027</h2><p>Sinds 1 januari 2027 is de ISDE voor lucht-waterwarmtepompen € 120 per kW in plaats van € 225. Daar staan een hogere labelbonus (€ 250) en een bonus van € 200 voor slimme sturing tegenover. Een hybride van 4 kW krijgt zo € 1.755, of € 1.955 als hij slim kan communiceren. Kocht je uiterlijk 31 december 2026, dan houd je met bewijs van aankoop het bedrag per kW van 2026. Zie <a href="/isde-subsidie-warmtepomp-2026/">ISDE-subsidie 2027</a>.</p>
<p>Geen spaargeld? Met de <a href="https://verduurzaammatch.nl/blog/energiebespaarlening-warmtefonds/">Energiebespaarlening van het Warmtefonds</a> leen je voor een warmtepomp; onder € 60.000 verzamelinkomen tegen 0% rente.</p>
<p><a class="btn" href="/terugverdientijd-berekenen/" data-tool="terugverdientijd">Bereken je terugverdientijd</a></p>
${leadCta('hybride', 'gids_kosten')}${faqHtml(kostenFaq)}${matchCta('Welke warmtepomp past bij jouw budget?')}${bron(B('mcHybride', 'mcVolledig', 'mcTypes', 'rvo2026', 'rvo2027'), [['Quatt Hybrid prijs', 'https://www.quatt.io/waarom-quatt/hybride-warmtepomp/prijs-kopen'], ['Quatt All-Electric prijs', 'https://www.quatt.io/waarom-quatt/all-electric-warmtepomp/prijs-kopen']])}</article>`,
};

// Besparing per jaar met een hybride (Milieu Centraal): matig, redelijk en goed geïsoleerd. Ook gebruikt op /hybride-warmtepomp-kosten/.
const HK_BESPARING = [['Tussenwoning', 480, 420, 250], ['Hoekwoning', 590, 520, 330], ['2-onder-1-kapwoning', 680, 610, 390], ['Vrijstaande woning', 1020, 910, 610]];
const tvtJaar = (besparing) => jr(Math.round((H.netto / besparing) * 10) / 10);
const TVT_ISDE27 = 1955; // rekenvoorbeeld RVO 2027: 4 kW, A+++, slimme aansturing
const TVT_ISDE26 = TYPES.hybride.subsidie2026; // gekocht in 2026: 4 kW, A+++
const tvtFaq = [
  ['Wat is de terugverdientijd van een warmtepomp?', `Een hybride warmtepomp verdien je in ongeveer ${jr(H.jaren)} jaar terug en een all-electric warmtepomp in ongeveer ${jr(AE.jaren)} jaar. Dat is onze rekensom met de gemiddelde prijs, de ISDE-subsidie van 2027 en de besparing uit de voorbeelden van Milieu Centraal.`],
  ['Hoe snel verdien je een hybride warmtepomp terug?', `In het voorbeeld van Milieu Centraal (matig geïsoleerde hoekwoning, 1.360 m³ gas) bespaar je ongeveer € 600 per jaar. Met hun prijzen (€ 1,37 per m³ gas, 21 cent per kWh) en zonder afronding is dat ${eur(H.besparing)}. Met ${eur(H.netto)} netto na subsidie is dat ${jr(H.jaren)} jaar (onze rekensom).`],
  ['Hoe snel verdien je een all-electric warmtepomp terug?', `In het voorbeeld van Milieu Centraal (goed geïsoleerde hoekwoning, 950 m³ gas) bespaar je ongeveer € 1.000 per jaar, inclusief het vastrecht voor gas. Met ${eur(AE.netto)} netto is dat ${jr(AE.jaren)} jaar (onze rekensom).`],
  ['Is de terugverdientijd in 2027 langer dan in 2026?', `Een beetje. Een hybride van 4 kW met A+++ kreeg in 2026 ${eur(TVT_ISDE26)} subsidie, in 2027 is dat ${eur(H.subsidie)}. Daarmee gaat de terugverdientijd van ongeveer ${jr(Math.round(((H.kosten - TVT_ISDE26) / H.besparing) * 10) / 10)} naar ${jr(H.jaren)} jaar (onze rekensom). Kan de warmtepomp slim communiceren, dan krijg je in 2027 ${eur(TVT_ISDE27)} en is het ongeveer ${jr(Math.round(((H.kosten - TVT_ISDE27) / H.besparing) * 10) / 10)} jaar.`],
];
export const terugverdientijd = {
  ...article({ path: '/warmtepomp-terugverdientijd/', title: 'Terugverdientijd warmtepomp: hybride en all-electric', h1: 'Terugverdientijd warmtepomp: hoe snel verdien je hem terug?', description: `De terugverdientijd van een warmtepomp is ongeveer ${jr(H.jaren)} jaar voor hybride en ${jr(AE.jaren)} jaar voor all-electric. Zie het per woningtype en reken het zelf uit.`, og: 'warmtepomp-terugverdientijd', parents: G, faq: tvtFaq }),
  navPath: '/gidsen/',
  body: `<article class="prose"><h1>Terugverdientijd warmtepomp: hoe snel verdien je hem terug?</h1>${by()}<p class="lead">De terugverdientijd van een warmtepomp is ongeveer ${jr(H.jaren)} jaar voor een hybride en ${jr(AE.jaren)} jaar voor all-electric. Dat is onze rekensom met de voorbeelden van Milieu Centraal: wat je na subsidie betaalt, gedeeld door wat je per jaar bespaart. Wil je het voor je eigen huis weten? Gebruik de rekentool: <a href="/terugverdientijd-berekenen/" data-tool="terugverdientijd">terugverdientijd warmtepomp berekenen</a>.</p>
<h2>Twee voorbeelden</h2><div class="table-wrap"><table class="data stack"><thead><tr><th scope="col"></th><th scope="col">Hybride</th><th scope="col">All-electric</th></tr></thead><tbody>
<tr><th scope="row">Woning</th><td data-l="Hybride">Matig geïsoleerde hoekwoning</td><td data-l="All-electric">Goed geïsoleerde hoekwoning</td></tr>
<tr><th scope="row">Gas vóór</th><td data-l="Hybride">1.360 m³ + 310 kWh: € 1.950 per jaar</td><td data-l="All-electric">950 m³ + 250 kWh: € 1.360 per jaar, plus € 360 vastrecht gas</td></tr>
<tr><th scope="row">Na</th><td data-l="Hybride">680 m³ + 1.925 kWh: € 1.350 per jaar</td><td data-l="All-electric">3.400 kWh: € 720 per jaar</td></tr>
<tr><th scope="row">Besparing per jaar</th><td data-l="Hybride">${eur(H.besparing)}${H.besparing !== 600 ? ' (afgerond € 600)' : ''}</td><td data-l="All-electric">${eur(AE.besparing)}</td></tr>
<tr><th scope="row">Netto investering</th><td data-l="Hybride">${eur(H.kosten)} − ${eur(H.subsidie)} = ${eur(H.netto)}</td><td data-l="All-electric">${eur(AE.kosten)} − ${eur(AE.subsidie)} = ${eur(AE.netto)}</td></tr>
<tr><th scope="row">Terugverdientijd</th><td data-l="Hybride"><strong>${jr(H.jaren)} jaar</strong></td><td data-l="All-electric"><strong>${jr(AE.jaren)} jaar</strong></td></tr>
</tbody></table></div>
<p>Verbruik en bedragen per jaar komen uit de rekenvoorbeelden van Milieu Centraal (hybride: besparing € 600 in hun tabel). We rekenen met de prijzen van Milieu Centraal: € ${komma(GASPRIJS)} per m³ gas en € ${komma(STROOMPRIJS)} per kWh stroom, de verwachte gemiddelden voor 2026-2040. Zonder afronding komt de hybride dan op ${eur(H.besparing)} besparing per jaar. ThuisaccuMatch rekent voor stroom met het CBS (~€ 0,26). Een hybride gaat ongeveer 15 jaar mee.</p>
<h2>Terugverdientijd hybride warmtepomp per woningtype</h2><p>Hoe slechter je huis is geïsoleerd, hoe meer gas een hybride bespaart en hoe sneller je hem terugverdient. We delen ${eur(H.netto)} (de prijs na ISDE 2027) door de besparing per jaar die Milieu Centraal per woning noemt:</p>
<div class="table-wrap"><table class="data stack"><caption class="sr-only">Terugverdientijd van een hybride warmtepomp van 4 kW, per woningtype en isolatie</caption><thead><tr><th scope="col">Woning</th><th scope="col">Matig geïsoleerd</th><th scope="col">Redelijk</th><th scope="col">Goed</th></tr></thead><tbody>${HK_BESPARING.filter(([w]) => !/Vrijstaand/.test(w)).map(([w, a, b, c]) => `<tr><th scope="row">${w}</th><td class="n" data-l="Matig geïsoleerd">${tvtJaar(a)} jaar</td><td class="n" data-l="Redelijk">${tvtJaar(b)} jaar</td><td class="n" data-l="Goed">${tvtJaar(c)} jaar</td></tr>`).join('')}</tbody></table></div>
<p>Een vrijstaande woning staat er niet bij: daar heb je vaak meer dan 4 kW nodig en dan is de prijs hoger. In een goed geïsoleerde tussenwoning duurt het langer dan de ongeveer 15 jaar die een hybride meegaat. Kijk dan ook naar <a href="/hybride-of-all-electric/">all-electric</a>. Wat er in de prijs zit, lees je bij <a href="/hybride-warmtepomp-kosten/">hybride warmtepomp kosten</a>.</p>
<h2>Wat maakt het sneller of langzamer?</h2><ul><li><strong>Meer gasverbruik</strong> = meer besparing, dus sneller terugverdiend.</li><li><strong>Van het gas af.</strong> Met all-electric vervalt het vastrecht voor gas (€ ${VASTRECHT_GAS} per jaar in het voorbeeld).</li><li><strong>Isolatie.</strong> Een goed geïsoleerd huis heeft een kleinere warmtepomp nodig en verbruikt minder stroom. Wat isoleren zelf bespaart, reken je uit met de <a href="https://verduurzaammatch.nl/besparing-berekenen/">besparingscalculator voor isolatie</a> op VerduurzaamMatch.</li><li><strong>Subsidie.</strong> Sinds 2027 is de ISDE voor lucht-water € 120 per kW. Een warmtepomp met slimme sturing (EEBus, S2 of Matter) krijgt € 200 extra en verdient zich dus iets sneller terug.</li></ul>
<p>Overweeg je een dynamisch energiecontract of een thuisaccu naast je warmtepomp? Hoe dat werkt en wat de risico's zijn, lees je bij <a href="https://thuisaccumatch.nl/thuisaccu-dynamisch-energiecontract/">thuisaccu met een dynamisch energiecontract</a> op ThuisaccuMatch.</p>
${partnerBlok('Voor het extra stroomverbruik van een warmtepomp staan hier partnerlinks voor een energiecontract. De volgorde is alfabetisch op naam.', energieContractKnoppen('tvt'))}
<p><a class="btn" href="/terugverdientijd-berekenen/" data-tool="terugverdientijd">Reken het uit met jouw gasverbruik</a></p>
${faqHtml(tvtFaq)}${matchCta()}${bron(B('mcHybride', 'mcVolledig', 'rvo2026', 'rvo2027'))}</article>`,
};

const isdeFaq = [
  ['Hoeveel ISDE krijg ik voor een hybride warmtepomp in 2027?', 'Voor je eerste lucht-waterwarmtepomp € 1.025 plus € 120 per kW, plus € 250 bij energielabel A+++ en € 200 bij slimme sturing (EEBus, S2 of Matter). Een hybride van 4 kW met A+++ geeft € 1.755, met slimme sturing € 1.955. Je krijgt altijd minimaal € 500.'],
  ['Mag ik de warmtepomp zelf installeren?', 'Nee. Voor ISDE moet een bouwinstallatiebedrijf de volledige installatie doen.'],
  ['Wanneer moet ik de subsidie aanvragen?', 'Na de installatie, binnen 24 maanden. Je hebt de DigiD-app nodig of DigiD met sms-controle.'],
  ['Wat is er in 2027 veranderd?', 'Voor lucht-water € 120 per kW in plaats van € 225, een nieuwe bonus van € 200 voor slimme sturing (EEBus, S2 of Matter) en € 250 in plaats van € 200 bij A+++ (Staatscourant 27 november 2026). Kocht je uiterlijk 31 december 2026, dan houd je met bewijs het bedrag per kW van 2026.'],
  ['Ik kocht in 2026 en laat in 2027 installeren. Welk bedrag krijg ik?', 'Het bedrag van 2026: € 1.025 plus € 225 per kW, plus € 200 bij A+++. Je hebt dan een opdracht of opdrachtbevestiging, een getekende offerte of een schriftelijke bevestiging van het installatiebedrijf uit 2026 nodig. De bonus voor slimme sturing en de hogere labelbonus van 2027 krijg je dan niet.'],
];
export const isde = {
  ...article({ path: '/isde-subsidie-warmtepomp-2026/', title: 'ISDE-subsidie warmtepomp 2027: bedragen en regels', h1: 'ISDE-subsidie voor een warmtepomp in 2027', description: 'ISDE 2027 voor een warmtepomp: € 1.025 plus € 120 per kW, € 250 bij A+++ en € 200 bij slimme sturing. Voorbeeld 4 kW: € 1.755. Alle voorwaarden.', og: 'isde-subsidie-warmtepomp-2026', parents: G, faq: isdeFaq }),
  navPath: '/gidsen/',
  body: `<article class="prose"><h1>ISDE-subsidie voor een warmtepomp in 2027</h1>${by()}<p class="lead">Met de ISDE (Investeringssubsidie duurzame energie en energiebesparing) krijg je een deel van je warmtepomp terug van RVO. Sinds 1 januari 2027 krijg je voor een lucht-waterwarmtepomp minder per kW, maar wel een bonus voor slimme sturing.</p>
${ISDE_BUDGET_NOTE}
<h2>Bedragen in 2027</h2><div class="table-wrap"><table class="data stack"><thead><tr><th scope="col">Onderdeel</th><th scope="col">2027</th><th scope="col">Gekocht in 2026</th></tr></thead><tbody>
<tr><th scope="row">Startbedrag, eerste lucht-waterwarmtepomp</th><td class="n" data-l="2027">€ 1.025</td><td class="n" data-l="Gekocht in 2026">€ 1.025</td></tr>
<tr><th scope="row">Per kW vermogen, vanaf de eerste kW</th><td class="n" data-l="2027">€ 120</td><td class="n" data-l="Gekocht in 2026">€ 225</td></tr>
<tr><th scope="row">Bonus energielabel A+++</th><td class="n" data-l="2027">€ 250</td><td class="n" data-l="Gekocht in 2026">€ 200</td></tr>
<tr><th scope="row">Bonus slimme sturing (EEBus, S2 of Matter)</th><td class="n" data-l="2027">€ 200</td><td class="n" data-l="Gekocht in 2026">Geen</td></tr>
<tr><th scope="row">Tweede of volgende lucht-waterwarmtepomp</th><td class="n" data-l="2027">Alleen € 120 per kW</td><td class="n" data-l="Gekocht in 2026">Alleen € 225 per kW</td></tr>
<tr><th scope="row">Minimaal</th><td class="n" data-l="2027">€ 500</td><td class="n" data-l="Gekocht in 2026">€ 500</td></tr>
</tbody></table></div>
<p><strong>Voorbeeld:</strong> een hybride van 4 kW met A+++ geeft in 2027 € 1.025 + 4 × € 120 + € 250 = ${eur(isde2027(4))}, met slimme sturing ${eur(isde2027(4, true, true))}. Een all-electric van 8 kW met A+++ geeft ${eur(isde2027(8))}, met slimme sturing ${eur(isde2027(8, true, true))}.</p>
<p>Voor warmtepompboilers, grond-water- en water-waterwarmtepompen blijven de bedragen per kW gelijk. Split lucht-waterwarmtepompen met een vulgewicht onder 3 kg en een koudemiddel met een GWP boven 750 krijgen geen subsidie. Aanvragen voor 2027 kan vanaf 5 januari 2027, 12:00 uur.</p>
<h2>Voorwaarden</h2><ul><li>De warmtepomp is <strong>nieuw</strong> en staat op de <strong>meldcodelijst</strong> van RVO.</li><li>Een <strong>bouwinstallatiebedrijf</strong> doet de volledige installatie. Zelf installeren mag niet.</li><li>Je huis is gebouwd <strong>vóór 1 januari 2019</strong>, of de omgevingsvergunning is aangevraagd vóór 1 juli 2018.</li><li>Je vraagt aan <strong>na de installatie</strong>, binnen <strong>24 maanden</strong>.</li><li>Je hebt de <strong>DigiD-app</strong> nodig of DigiD met sms-controle.</li><li>Bij de aanvraag: meldcode, factuur en betaalbewijs met datum, installatiedatum en de gegevens van het installatiebedrijf.</li></ul>
<p><strong>Tip:</strong> isoleer je binnen 24 maanden ook, dan verdubbelt het subsidiebedrag voor de isolatiemaatregel. De bedragen per m² staan bij <a href="https://verduurzaammatch.nl/subsidie-isde/">ISDE-subsidie voor isolatie</a> op VerduurzaamMatch.</p>
<h2>Wat is er in 2027 veranderd?</h2><p>De wijzigingen staan sinds 27 november 2026 in de Staatscourant:</p><ul><li>Lucht-water: <strong>€ 120 per kW</strong> in plaats van € 225.</li><li>Een nieuwe bonus van <strong>€ 200 voor slimme sturing</strong> (EEBus, S2 of Matter).</li><li>De bonus voor A+++ is nu <strong>€ 250</strong>. Rekenvoorbeeld van RVO: € 1.955 voor een slimme warmtepomp van 4 kW.</li></ul>
<h2>Gekocht in 2026, geïnstalleerd in 2027</h2><p>Kocht je <strong>uiterlijk 31 december 2026</strong> en kun je dat aantonen, dan houd je € 225 per kW. Als bewijs telt een opdracht of opdrachtbevestiging, een getekende offerte of een schriftelijke bevestiging van het installatiebedrijf uit 2026. De bonus voor slimme sturing en de hogere labelbonus krijg je dan niet. Voor een hybride van 4 kW met A+++ is dat ${eur(isde2026(4))}.</p>
<div class="actions"><a class="btn" href="/isde-subsidie-berekenen/" data-tool="isde">Bereken je ISDE-subsidie</a><a class="btn ghost" href="/terugverdientijd-berekenen/" data-tool="terugverdientijd">Bereken je terugverdientijd</a></div>
${leadCta('hybride', 'gids_isde')}${faqHtml(isdeFaq)}${matchCta()}${bron(B('rvo2026', 'rvoWp', 'rvo2027'))}</article>`,
};

const haeFaq = [
  ['Is all-electric beter dan hybride?', 'Niet altijd. All-electric bespaart meer en je gaat van het gas af, maar je huis moet minstens redelijk geïsoleerd zijn. Is dat niet zo, dan is een hybride de betere eerste stap.'],
  ['Kan ik later van hybride naar all-electric?', 'Ja, als je een hybride kiest die "all-electric ready" is. Milieu Centraal raadt dat aan. Bij Quatt is de Hybrid Duo All-Electric Ready, bij Mitsubishi Electric de Ecodan hybride.'],
  ['Komt er een warmtenet in mijn wijk?', 'Vraag het je gemeente. Komt er binnen 5 jaar een warmtenet, dan is een hybride volgens Milieu Centraal niet logisch.'],
];
export const hybrideAe = {
  ...article({ path: '/hybride-of-all-electric/', title: 'Hybride of all-electric warmtepomp: wat past?', h1: 'Hybride of all-electric: wat past bij jouw huis?', description: 'Hybride werkt naast je cv-ketel en bespaart 60 tot 70% gas voor verwarming. All-electric vraagt redelijke isolatie. Zo kies je wat past.', og: 'hybride-of-all-electric', parents: G, faq: haeFaq }),
  navPath: '/gidsen/',
  body: `<article class="prose"><h1>Hybride of all-electric: wat past bij jouw huis?</h1>${by()}<p class="lead">De vraag is vooral: hoe goed is je huis geïsoleerd? Matig geïsoleerd: begin met een hybride. Minstens redelijk geïsoleerd: all-electric kan.</p>
<h2>Op een rij</h2><div class="table-wrap"><table class="data stack"><thead><tr><th scope="col"></th><th scope="col">Hybride</th><th scope="col">All-electric</th></tr></thead><tbody>
<tr><th scope="row">Hoe het werkt</th><td data-l="Hybride">Warmtepomp naast je cv-ketel; de ketel springt bij als het koud is</td><td data-l="All-electric">Alleen de warmtepomp, ook voor warm water (met boilervat)</td></tr>
<tr><th scope="row">Gemiddelde kosten</th><td data-l="Hybride">${eur(TYPES.hybride.kosten)} (4 kW)</td><td data-l="All-electric">${eur(TYPES.allelectric.kosten)} (8 kW)</td></tr>
<tr><th scope="row">ISDE 2027</th><td data-l="Hybride">${eur(TYPES.hybride.subsidie)}</td><td data-l="All-electric">${eur(TYPES.allelectric.subsidie)}</td></tr>
<tr><th scope="row">Besparing</th><td data-l="Hybride">60 tot 70% minder gas voor verwarming; ongeveer ${eur(H.besparing)} per jaar in ons rekenvoorbeeld</td><td data-l="All-electric">Geen gas meer; ongeveer ${eur(AE.besparing)} per jaar in ons rekenvoorbeeld</td></tr>
<tr><th scope="row">Isolatie nodig</th><td data-l="Hybride">Werkt ook bij matige isolatie</td><td data-l="All-electric">Minstens redelijk: Rc 2,5 dak en vloer, geïsoleerde spouw, hr++-glas</td></tr>
<tr><th scope="row">Radiatoren</th><td data-l="Hybride">Bestaande radiatoren blijven</td><td data-l="All-electric">Lage temperatuur; soms grotere radiatoren of vloerverwarming</td></tr>
<tr><th scope="row">Gasaansluiting</th><td data-l="Hybride">Blijft</td><td data-l="All-electric">Kan eruit: geen vastrecht gas (€ ${VASTRECHT_GAS} per jaar)</td></tr>
</tbody></table></div>
<p>Wat een hybride precies kost, met en zonder nieuwe cv-ketel: <a href="/hybride-warmtepomp-kosten/">kosten van een hybride warmtepomp</a>.</p>
<h2>Kies hybride als</h2><ul><li>je huis matig of slecht geïsoleerd is;</li><li>je budget onder de € 10.000 ligt;</li><li>je eerst wilt isoleren en later volledig elektrisch wilt (kies dan "all-electric ready").</li></ul>
<h2>Kies all-electric als</h2><ul><li>je huis minstens redelijk geïsoleerd is (Rc 2,5 in dak en vloer, geïsoleerde spouw, hr++-glas). Kosten van die stappen: <a href="https://verduurzaammatch.nl/spouwmuurisolatie-kosten/">spouw</a>, <a href="https://verduurzaammatch.nl/dakisolatie-kosten/">dak</a> en <a href="https://verduurzaammatch.nl/vloerisolatie-kosten/">vloer</a> op VerduurzaamMatch. Milieu Centraal: huizen van 1992 tot 2000 zijn vaak redelijk geïsoleerd, vanaf 2000 beter en vanaf 2009 goed tot zeer goed. Bij oudere huizen hangt het af van wat er later is verbeterd;</li><li>je helemaal van het gas af wilt;</li><li>je ruimte hebt voor een boilervat: ongeveer 80 liter voor 2 personen, 150 liter voor 4 en 220 liter voor 6.</li></ul>
${partnerBlok('Wil je eerst isoleren, dan is Essent Isolatie een partner voor die stap.', essentIsolatieKnop('hybride-ae'))}
<h2>Welke merken leveren wat?</h2><p><strong>Hybride:</strong> ${typeLijst('hybride')}. Lees ook <a href="/blog/beste-hybride-warmtepomp/">welke hybride warmtepomp het beste bij je huis past</a>.</p><p><strong>All-electric:</strong> ${typeLijst('allelectric')}. Lees ook <a href="/blog/beste-all-electric-warmtepomp/">welke all-electric warmtepomp het beste bij je huis past</a>.</p><p><strong>Bodem:</strong> ${typeLijst('bodem')}.</p>
${leadCta('hybride', 'gids_hae')}${faqHtml(haeFaq)}${matchCta('Wat past bij jouw huis?')}${bron(B('mcHybride', 'mcVolledig', 'rvo2027'))}</article>`,
};

const hkFaq = [
  ['Wat kost een hybride warmtepomp inclusief installatie?', 'Een hybride warmtepomp van 4 kW met buitenunit kost zo’n € 6.200, inclusief btw en plaatsen. Met een nieuwe cv-ketel erbij is dat ongeveer € 8.300. De ISDE-subsidie gaat daar nog af (Milieu Centraal, peildatum 20 oktober 2026).'],
  ['Hoeveel subsidie krijg ik in 2027 voor een hybride warmtepomp?', 'Voor je eerste lucht-waterwarmtepomp € 1.025 plus € 120 per kW, plus € 250 bij energielabel A+++ en € 200 bij slimme sturing. Voor een hybride van 4 kW met A+++ is dat € 1.755, met slimme sturing € 1.955. Je krijgt altijd minimaal € 500 (RVO).'],
  ['Is de subsidie in 2027 lager dan in 2026?', 'Ja. In 2027 krijg je voor een lucht-waterwarmtepomp € 120 per kW in plaats van € 225, met een hogere labelbonus en een bonus voor slimme aansturing (Staatscourant 27 november 2026). Kocht je uiterlijk 31 december 2026 en kun je dat aantonen, dan geldt het bedrag per kW van 2026.'],
  ['Hoe snel verdien ik een hybride warmtepomp terug?', `In het rekenvoorbeeld van Milieu Centraal (matig geïsoleerde hoekwoning) bespaar je ongeveer € 600 per jaar. Met de ISDE van 2027 is dat ongeveer ${String(Math.round(((TYPES.hybride.kosten - TYPES.hybride.subsidie) / 600) * 10) / 10).replace('.', ',')} jaar (onze rekensom), zonder subsidie ongeveer ${String(Math.round((TYPES.hybride.kosten / 600) * 10) / 10).replace('.', ',')} jaar (onze rekensom). Milieu Centraal rekent met € 1,37 per m³ gas en 21 cent per kWh.`],
  ['Welk vermogen heb ik nodig?', 'Een hybride warmtepomp heeft een vermogen van 2 tot 6 kW. Hoeveel je nodig hebt, hangt af van hoe groot je huis is en hoe goed het geïsoleerd is. Milieu Centraal gaat uit van 4 kW: dat is meestal genoeg voor een tussenwoning, hoekwoning of kleine 2-onder-1-kapwoning.'],
  ['Moet mijn huis goed geïsoleerd zijn?', 'Voor een hybride niet per se: die kan ook bij matige isolatie. Maar hoe beter je isoleert, hoe meer gas je bespaart. Bij slechte isolatie moet de cv-ketel vaker bijspringen en werkt de warmtepomp minder zuinig (Milieu Centraal).'],
  ['Mag ik een hybride warmtepomp zelf installeren?', 'Niet als je ISDE-subsidie wilt. Een bouwinstallatiebedrijf moet de volledige installatie doen. Daarna vraag je de subsidie aan, binnen 24 maanden (RVO).'],
];
const HK_PEIL = '2026-10-20';
const hkPeil = `<p class="src bronregel">Peildatum ${fmtDate(HK_PEIL)}.</p>`;
// Lijstprijzen excl. btw: zelfde bronnen en bedragen als content/blog/2026-12-05-warmtepomp-prijzen-per-merk-2027.md (test bewaakt dat).
const HK_LIJST = [['Remeha Elga Ace, 4 kW', 3154], ['Remeha Elga Ace, 6 kW', 4038], ['Itho Daalderop Amber 65', 4991], ['Itho Daalderop Amber 95', 5726], ['Nefit Bosch Compress 5800i AW, 4 kW', 7796], ['Nefit Bosch Compress 5800i AW, 5 kW', 8245], ['Nefit Bosch Compress 5800i AW, 7 kW', 8693]];
const hkNetto = TYPES.hybride.kosten - TYPES.hybride.subsidie;
const hkJaar = (n) => String(Math.round((n / 600) * 10) / 10).replace('.', ',');
export const hybrideKosten = {
  ...article({ path: '/hybride-warmtepomp-kosten/', title: 'Hybride warmtepomp kosten 2027: prijs en installatie', h1: 'Wat kost een hybride warmtepomp in 2027?', description: 'Een hybride warmtepomp kost gemiddeld € 6.200 met installatie, € 8.300 met nieuwe cv-ketel. ISDE 2027 bij 4 kW: € 1.755. Plus vermogen en terugverdientijd.', og: 'hybride-warmtepomp-kosten', parents: G, date: '2026-10-20', faq: hkFaq }),
  stamp: { checked: HK_PEIL },
  crumb: 'Hybride warmtepomp kosten',
  navPath: '/gidsen/',
  body: `<article class="prose"><h1>Wat kost een hybride warmtepomp in 2027?</h1>${by('2026-10-20')}<p class="lead">Een hybride warmtepomp van 4 kW kost gemiddeld ${eur(TYPES.hybride.kosten)}, inclusief btw en plaatsen. Na ${eur(TYPES.hybride.subsidie)} ISDE-subsidie betaal je zo’n ${eur(hkNetto)}. Hij werkt samen met je cv-ketel. Zo bespaar je ongeveer 60% gas voor verwarming, en met goede isolatie nog meer (Milieu Centraal).</p>
<p class="note"><strong>Direct rekenen of kiezen:</strong> <a href="/warmtepomp-keuzehulp/">doe de warmtepomp-keuzehulp</a> om te zien welk vermogen bij jouw huis past, of <a href="/terugverdientijd-berekenen/">bereken je terugverdientijd</a>.</p>
<h2>Hybride warmtepomp prijs inclusief installatie</h2><div class="table-wrap"><table class="data stack"><thead><tr><th scope="col">Situatie</th><th scope="col">Prijs (incl. btw en plaatsen)</th><th scope="col">ISDE 2027</th><th scope="col">Netto</th></tr></thead><tbody>
<tr><th scope="row">Hybride, 4 kW, bij je bestaande cv-ketel</th><td class="n" data-l="Prijs">${eur(TYPES.hybride.kosten)}</td><td class="n" data-l="ISDE 2027">${eur(TYPES.hybride.subsidie)}</td><td class="n" data-l="Netto">${eur(hkNetto)}</td></tr>
<tr><th scope="row">Hybride, 4 kW, met nieuwe cv-ketel erbij</th><td class="n" data-l="Prijs">€ 8.300</td><td class="n" data-l="ISDE 2027">${eur(TYPES.hybride.subsidie)}</td><td class="n" data-l="Netto">${eur(8300 - TYPES.hybride.subsidie)}</td></tr>
</tbody></table></div>${hkPeil}
<p>Moet je cv-ketel ook vervangen? Wat een hybride cv-ketel kost, met en zonder nieuwe ketel, lees je in <a href="/blog/hybride-cv-ketel-kosten/">hybride cv-ketel kosten</a>. Welk merk past, staat in <a href="/blog/beste-hybride-warmtepomp/">de beste hybride warmtepomp</a>.</p>
<p>Dit zijn de gemiddelden van Milieu Centraal. De subsidie in de tabel is het bedrag van 2027 voor een warmtepomp met energielabel A+++, zonder de bonus van € 200 voor slimme sturing. Wat jij precies betaalt, staat in je offerte.</p>
<p>Vraag daarom altijd om een totaalprijs inclusief plaatsen. Dan vergelijk je offertes eerlijk. Hoe je dat aanpakt, lees je in <a href="/blog/warmtepomp-offerte-vergelijken/">warmtepompoffertes vergelijken</a>. Wil je de prijzen van alle typen naast elkaar zien? Kijk dan bij <a href="/warmtepomp-kosten/">wat een warmtepomp kost</a>.</p>
<h2>Wat wordt er geplaatst?</h2><ul><li><strong>Buiten:</strong> een buitenunit, iets groter dan een airco. Die komt in de tuin of op het dak van je huis of aanbouw. Let op de geluidsregels: zie <a href="/warmtepomp-geluid/">warmtepomp en geluid</a>.</li><li><strong>Binnen:</strong> een binnenunit naast de cv-ketel, ongeveer half zo groot als de ketel.</li><li><strong>De cv-ketel blijft.</strong> Die springt bij op heel koude dagen en levert het warme water.</li><li><strong>Nieuwe ketel tegelijk?</strong> Is je ketel aan vervanging toe, dan laat je hem meteen samen met de warmtepomp plaatsen. Dat is het verschil tussen ${eur(TYPES.hybride.kosten)} en € 8.300.</li></ul>
<h2>Hybride warmtepomp prijzen per merk</h2><p>Een paar merken zetten een lijstprijs voor installateurs online. Zo zie je wat het apparaat zelf kost, dus zonder installatie:</p>
<div class="table-wrap"><table class="data stack"><caption class="sr-only">Lijstprijzen van hybride warmtepompen per merk</caption><thead><tr><th scope="col">Merk en model</th><th scope="col">Lijstprijs excl. btw</th><th scope="col">Incl. btw</th></tr></thead><tbody>${HK_LIJST.map(([m, ex]) => `<tr><th scope="row">${m}</th><td class="n" data-l="Excl. btw">${eur(ex)}</td><td class="n" data-l="Incl. btw">${eur(Math.round(ex * 1.21))}</td></tr>`).join('')}</tbody></table></div>
<p>Dit zijn bruto lijstprijzen. Bij Nefit Bosch zitten de hybride set en toebehoren erbij, bij Itho Daalderop gaat het alleen om de warmtepomp. Je installateur rekent zijn eigen prijs, en het plaatsen komt erbij. Alle modellen, ook all-electric, staan in <a href="/blog/warmtepomp-prijzen-per-merk-2027/">warmtepomp prijzen per merk</a>.</p>
<h2>Merken met een vaste prijs</h2><p>De meeste merken verkopen via installateurs, en dan staat de prijs pas in je offerte. Van de <a href="/merken/">acht merken die we vergelijken</a> noemt alleen <a href="/merken/quatt/">Quatt</a> consumentenprijzen op de eigen site. De Hybrid Single (7 kW) kost € 5.289 en de Hybrid Duo (14 kW) € 7.079, allebei inclusief basisinstallatie en na aftrek van de ISDE van 2027 (€ 1.985 en € 2.945 volgens Quatt). Quatt noemt zelf nog de prijzen na ISDE 2026: € 4.449 en € 5.399. Welke merken nog meer een hybride leveren: ${typeLijst('hybride')}.</p>
<p>Welk merk past bij jouw situatie? In <a href="/blog/beste-hybride-warmtepomp/">de beste hybride warmtepomp</a> zetten we zeven merken naast elkaar met hun eigen opgaven van rendement, geluid en vermogen.</p>
<h2>Welk vermogen past?</h2><p>Een hybride warmtepomp heeft een vermogen van 2 tot 6 kW. Hoeveel je nodig hebt, hangt af van de grootte van je huis en de isolatie. Milieu Centraal rekent met 4 kW. Dat past meestal bij een tussenwoning, hoekwoning of kleine 2-onder-1-kapwoning.</p>
<p>Meer vermogen kost meer, maar levert ook meer subsidie op: in 2027 € 120 per kW. Een hybride van 6 kW met A+++ geeft zo ${eur(isde2027(6))} ISDE. Ga je de komende jaren isoleren? Dan raadt Milieu Centraal een hybride met een groter vermogen aan, een zogenaamde all-electric-ready warmtepomp. Die zet je later om naar all-electric, zonder nieuw apparaat. Je hebt dan wel een voorraadvat voor warm water nodig (een boiler). Kies ook een warmtepomp die kan moduleren tot onder 2 kW, anders werkt hij in het voor- en najaar minder zuinig.</p>
<h2>Subsidie in 2027</h2><p>Voor je eerste lucht-waterwarmtepomp krijg je in 2027 € 1.025 + € 120 per kW + € 250 bij energielabel A+++, plus € 200 als de warmtepomp slim kan communiceren (EEBus, S2 of Matter). Voor een hybride van 4 kW is dat € 1.755, of € 1.955 met slimme sturing. Je krijgt altijd minimaal € 500. Een bouwinstallatiebedrijf moet de volledige installatie doen. En je vraagt de subsidie aan nadat de warmtepomp geplaatst is, binnen 24 maanden (RVO).</p>
<h2>Gekocht in 2026?</h2><p>In 2026 was de subsidie € 225 per kW: € 2.125 voor een hybride van 4 kW met A+++. Kocht je uiterlijk 31 december 2026 en laat je pas in 2027 installeren? Dan geldt een overgangsregeling: je houdt het bedrag van € 225 per kW. Bewaar dan bewijs van aankoop, zoals een getekende offerte uit 2026. De bonus voor slimme aansturing en de hogere labelbonus krijg je in dat geval niet. Alle regels staan bij <a href="/isde-subsidie-warmtepomp-2026/">ISDE-subsidie warmtepomp 2027</a>.</p>
<h2>Wat kost een hybride per jaar aan energie?</h2><p>Je verbruikt minder gas, maar meer stroom. Milieu Centraal rekent dat voor aan de hand van een matig geïsoleerde hoekwoning. Met alleen een hr-ketel betaal je daar € 1.950 per jaar voor verwarming en warm water (1.360 m³ gas en 310 kWh stroom). Met een hybride van 4 kW erbij is dat € 1.350 (680 m³ gas en 1.925 kWh stroom). Dat scheelt € 600 per jaar.</p>
<p>Milieu Centraal rekent met een gasprijs van € 1,37 per m³ en 21 cent per kWh stroom. Dat zijn de gemiddelde prijzen die het verwacht voor de jaren 2026 tot 2040; de besparing komt immers elk jaar terug. Milieu Centraal noemt in de lopende tekst ongeveer € 625 en in de tabel per woningtype hieronder € 590. Wij rekenen met de € 600 uit het rekenvoorbeeld.</p>
${partnerBlok('De stroomprijs in dit rekenvoorbeeld is een gemiddelde van Milieu Centraal. Voor een energiecontract staan hier partnerlinks, alfabetisch op naam.', energieContractKnoppen('hybride-stroom'))}
<div class="table-wrap"><table class="data stack"><caption>Besparing per jaar met een hybride warmtepomp, per woningtype en isolatie (Milieu Centraal)</caption><thead><tr><th scope="col">Woning</th><th scope="col">Matig</th><th scope="col">Redelijk</th><th scope="col">Goed</th></tr></thead><tbody>${HK_BESPARING.map(([w, a, b, c]) => `<tr><th scope="row">${w}</th><td class="n" data-l="Matig">${eur(a)}</td><td class="n" data-l="Redelijk">${eur(b)}</td><td class="n" data-l="Goed">${eur(c)}</td></tr>`).join('')}</tbody></table></div>${hkPeil}
<p>Een goed geïsoleerd huis verbruikt al minder gas en bespaart dus minder. Milieu Centraal noemt 4 kW geschikt voor een tussenwoning, hoekwoning of kleine 2-onder-1-kap. Voor een vrijstaande woning heb je mogelijk meer vermogen nodig, en dan is de prijs ook hoger.</p>
<h2>Terugverdientijd</h2><p>De terugverdientijd is wat je netto betaalt, gedeeld door wat je per jaar bespaart. Voor de hoekwoning van Milieu Centraal is dat (${eur(TYPES.hybride.kosten)} − ${eur(TYPES.hybride.subsidie)}) / € 600 = ongeveer ${hkJaar(hkNetto)} jaar (onze rekensom). Zonder subsidie is het ${eur(TYPES.hybride.kosten)} / € 600 = ongeveer ${hkJaar(TYPES.hybride.kosten)} jaar (onze rekensom). De rekenhulp rekent zonder afronding met ${eur(H.besparing)} en komt zo op ${jr(H.jaren)} jaar. Een hybride gaat ongeveer 15 jaar mee.</p>
<p>Deze uitkomst geldt alleen bij de aannames hierboven: € 1,37 per m³ gas, 21 cent per kWh, 4 kW, de gemiddelde prijs van € 6.200 en een matig geïsoleerde hoekwoning. Een hogere stroomprijs of duurdere offerte maakt het langer, een hogere gasprijs korter. Reken het uit met je eigen verbruik in de <a href="/terugverdientijd-berekenen/" data-tool="terugverdientijd">rekenhulp</a>, of bekijk de <a href="/warmtepomp-terugverdientijd/">terugverdientijd van een warmtepomp per woningtype</a>.</p>
<h2>Hybride of all-electric?</h2><p>Een hybride kan bijna altijd, ook bij matige isolatie. Heb je toch een nieuwe cv-ketel nodig, dan adviseert Milieu Centraal er meteen een hybride bij te nemen. Is de ketel nog goed, begin dan eerst met isoleren. Welke isolatiestap bij jouw huis het meest oplevert, lees je bij <a href="https://verduurzaammatch.nl/blog/huis-verduurzamen-waar-beginnen/">huis verduurzamen: welke maatregel eerst</a> op VerduurzaamMatch.</p>
${partnerBlok('Essent Isolatie is een partner voor die isolatiestap.', essentIsolatieKnop('hybride-iso'))}
<p>All-electric past pas als je huis minstens redelijk geïsoleerd is: 8 tot 12 cm dak- en vloerisolatie (Rc 2,5 of meer), een geïsoleerde spouwmuur en hr++-glas. Een all-electric van 8 kW kost gemiddeld ${eur(TYPES.allelectric.kosten)}, met ${eur(TYPES.allelectric.subsidie)} ISDE in 2027. In het voorbeeld van Milieu Centraal (goed geïsoleerde hoekwoning) bespaar je € 1.000 per jaar, inclusief het vastrecht van de gasaansluiting dat wegvalt. Dan verdien je hem in ongeveer ${jr(Math.round(((TYPES.allelectric.kosten - TYPES.allelectric.subsidie) / 1000) * 10) / 10)} jaar (onze rekensom) terug. Twijfel je? Lees <a href="/hybride-of-all-electric/">hybride of all-electric</a> en <a href="/is-mijn-huis-geschikt-voor-een-warmtepomp/">is mijn huis geschikt?</a>, of doe de <a href="/warmtepomp-keuzehulp/" data-tool="keuzehulp">keuzehulp</a>.</p>
<h2>Zo houd je de kosten laag</h2><ul><li><strong>Vergelijk minstens drie offertes</strong> op totaalprijs, vermogen en energielabel. Zet merken naast elkaar bij <a href="/vergelijken/">warmtepompen vergelijken</a>.</li><li><strong>Isoleer in dezelfde periode.</strong> Doe je binnen 24 maanden ook een isolatiemaatregel, dan verdubbelt de ISDE voor die isolatie (RVO). Hoeveel dat per m² is, staat bij <a href="https://verduurzaammatch.nl/subsidie-isde/">de ISDE-bedragen voor dak, vloer, spouw en glas</a> op VerduurzaamMatch.</li><li><strong>Kies een slimme warmtepomp.</strong> Kan hij communiceren via EEBus, S2 of Matter, dan krijg je in 2027 € 200 extra ISDE.</li></ul>
<p>Weet je welk type je wilt, maar twijfel je over het merk? Lees <a href="/blog/beste-hybride-warmtepomp/">de beste hybride warmtepomp per situatie</a>.</p>
${leadCta('hybride', 'gids_hybride_kosten')}${faqHtml(hkFaq)}${matchCta('Welke hybride past bij jouw huis?')}${bron(B('mcHybride', 'mcVolledig', 'rvo2026', 'rvoWp', 'rvo2027'), [['Quatt: wat kost een hybride warmtepomp?', 'https://www.quatt.io/waarom-quatt/hybride-warmtepomp/prijs-kopen']])}</article>`,
};

const geluidFaq = [
  ['Hoeveel geluid mag een warmtepomp maken?', 'Maximaal 40 dB op de perceelsgrens met het erf van een andere woning (artikel 4.107 lid 2 Bbl), berekend volgens de Omgevingsregeling. Die 40 dB geldt in de avond en nacht (19:00 tot 07:00 uur). Overdag mag 45 dB als de installatie meerdere standen heeft. Bij een andere woning op hetzelfde perceel geldt de 40 dB bij een te openen raam of deur van die woning.'],
  ['Heb ik een vergunning nodig voor de buitenunit?', 'Meestal niet. Warmtepompen tot 1 meter hoog en 2 m² zijn meestal vergunningvrij (artikel 2.29 Bbl). De geluidsregels gelden wel altijd.'],
  ['Hoe ver moet een warmtepomp van de erfgrens staan?', 'De wet noemt geen minimale afstand in meters. De regel is dat er op de erfgrens van de buren niet meer dan 40 dB mag aankomen. Hoe ver dat is, hangt af van je unit en de plek. Als vuistregel adviseert het Nationaal Programma Lokale Warmtetransitie 3 tot 4 meter als de unit vrij staat (minstens 2 meter van een gevel) en 4 tot 5 meter als hij tegen een gevel of berging staat.'],
  ['Hoe dicht mag een warmtepomp bij de erfgrens staan?', 'Het Bbl legt geen afstand vast, alleen de 40 dB op de erfgrens. Staat je unit dichterbij, dan heb je een stillere unit of afscherming nodig: een volledig gesloten scherm van minstens 10 kg per m² of een omkasting. Op het platte dak van een berging vlak bij de erfgrens is de kans groot dat je de 40 dB niet haalt (Omgevingsdienst Twente).'],
  ['Wat is de stilste warmtepomp?', 'Dat kun je alleen vergelijken met dezelfde soort waarde. Op 3 meter noemen de merken zelf: Nefit Bosch Compress 5800i AW 26,5 dB(A), Vaillant aroTHERM plus 27,5 dB(A) en Daikin Altherma 4 H 28 dB. Daikin en Vaillant noemen hun model elk de stilste in hun aanbod of klasse.'],
  ['Hoe ver kan een warmtepomp van het huis staan?', 'Bij een monoblock lopen er waterleidingen tussen buitenunit en huis. Nefit Bosch noemt doorgaans maximaal 20 meter enkele leidinglengte; daarboven kan de circulatiepomp te weinig opvoerhoogte hebben en neemt het warmteverlies toe. Vaillant adviseert de warmtepomp dicht bij het huis te zetten, met 30 tot 50 cm tussen unit en muur. Houd rondom de unit minstens 50 cm vrij (Nefit Bosch).'],
  ['Wat als mijn warmtepomp aan de regel voldoet, maar de buren last hebben?', 'Dat kan. Ook als je aan de 40 dB voldoet, kunnen buren het geluid hinderlijk vinden; de een is gevoeliger dan de ander (Omgevingsdienst Twente). Kies daarom een plek uit het zicht van de buren en zo ver mogelijk van hun slaapkamer.'],
];
// Geluid zichtbaar en hoorbaar (27-12): vergelijkingswaarden uit de RIVM-tabel; het fragment laat alleen het verschil horen.
const DB_LADDER = [[20, 'Druppelende kraan op 1 meter'], [27, 'Stille buitenunits op 3 meter', 'wp'], [30, 'Tikkende klok op 1 meter'], [40, 'Grens op de erfgrens, avond en nacht', 'grens'], [45, 'Grens overdag', 'grens'], [50, 'Radio op de achtergrond'], [60, 'Normaal gesprek op 1 meter']];
const GELUID_HOREN = `<h2 id="horen">Hoe hard is 40 dB?</h2><p>40 dB zit tussen een tikkende klok (30 dB) en een radio op de achtergrond (50 dB) in. Elke 10 dB erbij klinkt voor de meeste mensen ongeveer twee keer zo hard (RIVM). Volgens de fabrikanten maken de stilste buitenunits in de tabel verderop 26,5 tot 28 dB(A) op 3 meter.</p>
<ul class="dbl" aria-label="Geluid in dB">${DB_LADDER.map(([n, t, k]) => `<li${k ? ` class="${k}"` : ''}><span class="dbl-t">${t}</span><span class="dbl-b"><span style="width:${Math.round((n / 60) * 100)}%"></span></span><b>${n} dB</b></li>`).join('')}</ul>
<div class="card dbh" id="dbh" hidden><h3>Luister naar het verschil</h3><p>Start met 60 dB en zet je volume zo dat het ongeveer zo hard klinkt als iemand die naast je praat. Laat je volume daarna staan en kies 40 dB.</p><div class="opts" role="group" aria-label="Kies een geluidsniveau">${[[60, 'gesprek'], [45, 'grens overdag'], [40, 'grens in de nacht'], [30, 'tikkende klok']].map(([n, t]) => `<button type="button" class="btn ghost" data-db="${n}" aria-pressed="false">${n} dB <small>${t}</small></button>`).join('')}</div><p class="sub" id="dbh-stand" aria-live="polite">Het geluid is een nagemaakte ventilator. Je hoort het verschil tussen de niveaus, niet het exacte geluid van een merk.</p></div>`;
export const geluid = {
  ...article({ path: '/warmtepomp-geluid/', title: 'Warmtepomp geluid en erfgrens: regels en afstand', h1: 'Warmtepomp en geluid: regels en afstand tot de erfgrens', description: 'Een warmtepomp mag 40 dB maken op de erfgrens van de buren. Wat de wet zegt over afstand, hoe ver de buitenunit moet staan en wat een scherm doet.', og: 'warmtepomp-geluid', parents: G, faq: geluidFaq }),
  crumb: 'Warmtepomp en geluid', scripts: ['/js/geluid-horen.js'],
  navPath: '/gidsen/',
  body: `<article class="prose"><h1>Warmtepomp en geluid: regels en afstand tot de erfgrens</h1>${by()}<p class="lead">De buitenunit van een lucht-waterwarmtepomp maakt geluid. Volgens Milieu Centraal heeft 72% van de eigenaren daar nooit last van. Voor de buren gelden vaste regels.</p>
<h2>De regels</h2><ul><li>Maximaal <strong>40 dB op de erfgrens</strong> van de buren, in de avond en nacht (19:00 tot 07:00 uur).</li><li>Overdag (07:00 tot 19:00 uur) mag <strong>45 dB</strong> als de installatie meerdere standen heeft.</li><li>Een andere woning op hetzelfde terrein, zoals een bovenwoning: de 40 dB geldt bij een <strong>open raam of deur</strong> van die woning.</li><li>Warmtepompen tot 1 meter hoog en 2 m² zijn meestal <strong>vergunningvrij</strong>. Je gemeente kan in het omgevingsplan regels opnemen.</li></ul>
${GELUID_HOREN}
<h2>Hoe ver moet een warmtepomp van de erfgrens staan?</h2><p>De wet noemt geen vaste afstand in meters. Het Besluit bouwwerken leefomgeving (Bbl) regelt alleen hoeveel geluid er bij de buren mag aankomen: ten hoogste <strong>40 dB</strong> (artikel 4.107 lid 2). Die 40 dB meet je niet zomaar met een geluidsmeter. Hij wordt berekend volgens de regels van de Omgevingsregeling (artikel 5.59 en bijlage XVII); de overheid heeft daar een rekentool voor. Hoe ver je buitenunit moet staan, hangt dus af van hoe hard hij is en waar hij staat.</p>
<ul><li><strong>Waar de 40 dB telt:</strong> op de perceelsgrens met het erf van een andere woning. Grenst jouw erf niet direct aan dat van een andere woning, bijvoorbeeld omdat er een stoep of plantsoen tussen ligt? Dan geldt deze grens op de perceelsgrens niet.</li><li><strong>Woning op hetzelfde perceel</strong>, zoals in een appartementencomplex: daar telt de 40 dB bij een te openen raam of deur van een kamer van die woning (artikel 4.108 lid 3 Bbl).</li><li><strong>Avond en nacht of overdag:</strong> 40 dB geldt van 19:00 tot 07:00 uur. Overdag mag een unit met meerdere standen 45 dB maken.</li><li><strong>Vuistregel, geen wet:</strong> het Nationaal Programma Lokale Warmtetransitie adviseert 3 tot 4 meter tot de erfgrens als de unit vrij staat (minstens 2 meter van een gevel), en 4 tot 5 meter als hij tegen een gevel of berging staat.</li></ul>
<p>Je gemeente kan voor een gewone warmtepomp bij een woning geen strengere geluidsregels stellen: die staan volledig in het Bbl.</p>
<h2>Zo reken je het uit</h2><p>Omgevingsdienst Twente legt het zo uit: noemt de leverancier het geluid op 1 meter, tel er 9 dB bij op voor het bronvermogen. Tel daarna nog 3 dB op als marge. Voorbeeld: 48 dB op 1 meter + 9 + 3 = 60 dB bronvermogen. Om op 40 dB uit te komen moet het geluid dan 20 dB afnemen over de afstand tot de erfgrens.</p>
<p>Met de tabel van Omgevingsdienst Twente kom je in dat voorbeeld uit op minstens 3,5 meter als er geen hard vlak binnen 3 meter van de unit staat, 5 meter met een muur in de buurt en 7 meter in een hoek.</p>
<p>Voor je eigen unit en plek gebruik je de <a href="/geluidsberekening-warmtepomp/">geluidsberekening voor je warmtepomp</a>.</p>
<h2>Afscherming en plaatsing</h2><ul><li><strong>Scherm:</strong> volledig gesloten, minstens 1,8 meter hoog en idealiter minstens 10 kg per m². De meeste schuttingen hebben kieren en helpen weinig.</li><li><strong>Omkasting:</strong> NPLW rekent op ongeveer 5 dB(A) minder, afhankelijk van merk en type. Omgevingsdienst Twente noemt meestal 2 tot 5 dB en hooguit 8 dB.</li><li><strong>Trillingdempers</strong> als de unit aan de gevel of op het dak hangt. NPLW noemt dempers met een statische vering van ongeveer 5 millimeter.</li></ul>
<h2>Op het dak, in de berging of aan de voorgevel</h2><ul><li><strong>Plat dak van de berging:</strong> vaak dicht bij de erfgrens en bij slaapkamers. Dan is de kans groot dat je de 40 dB niet haalt, en afschermen is lastig (Omgevingsdienst Twente).</li><li><strong>In een berging:</strong> neem extra maatregelen, zoals een geluidsisolerend rooster of geluidsabsorberend materiaal binnen (NPLW).</li><li><strong>Voorgevel in een smalle straat</strong> of een kleine achtertuin: soms past een buitenunit niet. Denk dan aan een bodem- of pvt-warmtepomp (NPLW). Wat die opties kosten, lees je bij <a href="/blog/warmtepomp-zonder-buitenunit/">warmtepomp zonder buitenunit</a>.</li></ul>
<h2>Zo lees je de dB(A) op een productblad</h2><ul><li><strong>Op afstand</strong> ("28 dB(A) op 3 meter") is wat je daar hoort. Vergelijk alleen waarden op dezelfde afstand. Een voorbeeld met uitleg staat in <a href="/blog/dewarmte-warmtepomp-geluid/">hoe stil is de warmtepomp van DeWarmte</a> (gesponsord artikel).</li><li><strong>Geluidsvermogen</strong> is het totale geluid van de unit en dus altijd hoger. Staat er alleen een waarde op 1 meter, tel er dan 9 dB bij op, plus 3 dB marge (Omgevingsdienst Twente).</li><li><strong>Brommen of piepen</strong> (tonaal geluid) vinden mensen extra hinderlijk; daarvoor geldt een toeslag van 1 tot 6 dB. NPLW adviseert een laag geluidsvermogen of een stille modus.</li><li><strong>Kloppen of dreunen via muur of dak?</strong> Laat de installateur de bevestiging en de trillingsdempers nakijken.</li></ul>
<h2>Hoe ver kan een warmtepomp van het huis staan?</h2><p>Dat hangt af van het type. Bij een monoblock lopen er waterleidingen van de buitenunit naar binnen. Nefit Bosch adviseert die afstand zo kort mogelijk te houden: doorgaans is <strong>20 meter enkele leidinglengte</strong> het maximum. Is de afstand groter, dan kan de circulatiepomp in de unit te weinig opvoerhoogte hebben en gaat er meer warmte verloren in de leidingen. Bij een split-warmtepomp loopt er koudemiddel tussen buiten- en binnenunit; de toegestane leidinglengte staat dan in de installatievoorschriften van het model.</p><ul><li><strong>Tot de muur:</strong> Vaillant raadt 30 tot 50 cm tussen de unit en de muur van je huis aan, voor een vrije luchtstroom, makkelijk onderhoud en minder geluid.</li><li><strong>Rondom vrij:</strong> houd minstens 50 cm rondom de buitenunit vrij (Nefit Bosch).</li><li><strong>Tot de buren:</strong> daar telt de 40 dB op de erfgrens, zie hierboven.</li></ul>
<h2>Ook binnen bij de buren geldt een grens</h2><p>In een verblijfsruimte van de buren mag een installatie voor warmte- of koudeopwekking ten hoogste 30 dB veroorzaken, bepaald volgens NEN 5077 (artikel 4.107 lid 1 Bbl). Dat telt vooral bij een unit tegen een gemeenschappelijke muur.</p>
<h2>Praat vooraf met je buren</h2><p>Zien je buren de unit niet, dan is de kans op hinder kleiner (Omgevingsdienst Twente). Vertel vooraf waar de unit komt en welk model het wordt.</p>
<h2>Hoe stil zijn de merken?</h2><div class="table-wrap"><table class="data stack"><thead><tr><th scope="col">Model</th><th scope="col">Geluid</th></tr></thead><tbody><tr><th scope="row"><a href="/merken/nefit-bosch/">Nefit Bosch Compress 5800i AW</a></th><td data-l="Geluid">26,5 dB(A) op 3 meter</td></tr><tr><th scope="row"><a href="/merken/vaillant/">Vaillant aroTHERM plus</a></th><td data-l="Geluid">27,5 dB(A) op 3 meter</td></tr><tr><th scope="row"><a href="/merken/daikin/">Daikin Altherma 4 H</a></th><td data-l="Geluid">28 dB op 3 meter</td></tr><tr><th scope="row"><a href="/merken/itho-daalderop/">Itho Daalderop Amber</a></th><td data-l="Geluid">Geluidsvermogen 54 tot 56 dB</td></tr><tr><th scope="row"><a href="/merken/mitsubishi-electric/">Mitsubishi Electric Ecodan split</a></th><td data-l="Geluid">Buitendeel 40 dB op 1 meter</td></tr></tbody></table></div>
<p>Let op het verschil: geluid op een afstand (dB(A) op 3 meter) is iets anders dan het geluidsvermogen van de bron. Vergelijk dus dezelfde soort waarde. Mitsubishi Electric noemt de waarde op 1 meter, niet op 3 meter. De andere merken uit onze vergelijking noemen geen vergelijkbaar getal op hun consumentensite.</p>
${faqHtml(geluidFaq)}${matchCta()}${bron([['RIVM: vergelijking geluidsniveau verschillende geluiden (PDF)', 'https://www.rivm.nl/sites/default/files/2024-12/Infographic_Visuals%20vliegtuiggeluiden_TG.pdf'], ['RIVM: grondbeginselen geluid', 'https://www.rivm.nl/ggd-richtlijn-mmk-omgevingsgeluid/achtergronden-wetten-regels-beleid/grondbeginselen-geluid'], ['Besluit bouwwerken leefomgeving, artikel 4.107 en 4.108', 'https://wetten.overheid.nl/jci1.3:c:BWBR0041297&hoofdstuk=4&afdeling=4.2&paragraaf=4.2.6&artikel=4.107'], ['IPLO: geluid van bouwwerkinstallaties', 'https://iplo.nl/regelgeving/regels-voor-activiteiten/technische-bouwactiviteit/nieuwbouw/rijksregels/geluid-bouwwerkinstallaties/'], ['Omgevingsdienst Twente: warmtepomp, airco en geluid', 'https://www.odtwente.nl/kennisbank/warmtepomp-airco-en-geluid/'], ['IPLO: ruimtelijke inpassing warmtepomp', 'https://iplo.nl/thema/toepassing-regels-praktijk/warmtepomp/ruimtelijke-inpassing/'], ['NPLW: omgaan met geluid van warmtepompen', 'https://www.nplw.nl/warmte-en-ruimte/omgaan-met-geluid-warmtepompen']], B('mcVolledig'), [['Nefit Bosch all-electric', 'https://www.nefit-bosch.nl/producten/warmtepompen/all-electric-warmtepompen/'], ['Vaillant aroTHERM plus', 'https://www.vaillant.nl/producten/arothermplus/'], ['Daikin Altherma 4 H', 'https://www.daikin.nl/nl_nl/consument/products-and-advice/product-categories/heat-pumps/air-to-water-heat-pumps/daikin-altherma-4.html'], ['Itho Daalderop Amber', 'https://www.ithodaalderop.nl/amber'], ['Mitsubishi Electric Ecodan all-electric', 'https://mitsubishicomfort.nl/producten/ecodan-all-electric-warmtepomp/'], ['Nefit Bosch: leidingdiametertabellen Compress 5800i AW en 2000 AWF', 'https://www.nefit-bosch.nl/producten/warmtepompen/leidingdiametertabellen-compress-5800-2000/'], ['Nefit Bosch: de buitenunit van een warmtepomp', 'https://www.nefit-bosch.nl/producten/warmtepompen/warmtepomp-buitenunit/'], ['Vaillant: locatie van de warmtepomp', 'https://www.vaillant.nl/advies/technologie-begrijpen/warmtepompen/locatie-van-de-warmtepomp/']])}</article>`,
};

// Uitgebreid 23-10-2026 (Bbl 4.107, ODT, NPLW, Daikin opnieuw gecontroleerd). Datum bij push gelijkzetten aan de pushdatum.
geluid.stamp = { checked: '2026-10-23' };
geluid.lastmod = '2026-10-23';
geluid.article = { ...geluid.article, updated: '2026-10-23' };
geluid.schema[0].dateModified = '2026-10-23';

const geschiktFaq = [
  ['Is mijn huis geschikt voor een hybride warmtepomp?', 'Bijna altijd, als je een cv-ketel met radiatoren hebt. Een hybride werkt met water van 30 tot 55 °C en je bestaande radiatoren; de ketel springt bij als het koud is.'],
  ['Wanneer is mijn huis geschikt voor all-electric?', 'Als het minstens redelijk geïsoleerd is: Rc 2,5 in dak en vloer, een geïsoleerde spouwmuur en hr++-glas. Huizen vanaf 1992 voldoen daar vaak aan.'],
  ['Kan een warmtepomp in een appartement?', 'Vaak wel, maar je hebt een plek nodig voor de buitenunit en overlegt met je VvE.'],
];
export const geschikt = {
  ...article({ path: '/is-mijn-huis-geschikt-voor-een-warmtepomp/', title: 'Is mijn huis geschikt voor een warmtepomp?', h1: 'Is je huis geschikt voor een warmtepomp? Check deze 5 punten', description: 'Hybride past bijna altijd. All-electric vraagt redelijke isolatie (Rc 2,5, spouw, hr++). Check bouwjaar, radiatoren, ruimte en buitenunit in vijf stappen.', og: 'is-mijn-huis-geschikt', parents: G, faq: geschiktFaq }),
  navPath: '/gidsen/',
  body: `<article class="prose"><h1>Is je huis geschikt voor een warmtepomp? Check deze 5 punten</h1>${by()}<p class="lead">Een hybride warmtepomp past in bijna elk huis met een cv-ketel. Voor all-electric moet je huis minstens redelijk geïsoleerd zijn. Loop deze vijf punten langs.</p>
<h2>1. Isolatie</h2><p>Milieu Centraal noemt als minimum voor all-electric: Rc 2,5 in dak en vloer, een geïsoleerde spouwmuur en hr++-glas. Mist er isolatie? Op VerduurzaamMatch zie je wat <a href="https://verduurzaammatch.nl/spouwmuurisolatie-kosten/">spouwmuurisolatie</a>, <a href="https://verduurzaammatch.nl/dakisolatie-kosten/">dakisolatie</a> en <a href="https://verduurzaammatch.nl/vloerisolatie-kosten/">vloerisolatie</a> kosten, en <a href="https://verduurzaammatch.nl/blog/huis-verduurzamen-waar-beginnen/">welke maatregel eerst</a>. Weet je het niet? Kijk naar het bouwjaar:</p><div class="table-wrap"><table class="data stack"><thead><tr><th scope="col">Bouwjaar</th><th scope="col">Isolatie meestal</th><th scope="col">Advies</th></tr></thead><tbody><tr><th scope="row">Voor 1992</th><td data-l="Isolatie">Hangt af van latere verbeteringen</td><td data-l="Advies">Hybride, of eerst isoleren</td></tr><tr><th scope="row">1992 tot 2000</th><td data-l="Isolatie">Redelijk</td><td data-l="Advies">All-electric kan</td></tr><tr><th scope="row">2000 tot 2009</th><td data-l="Isolatie">Beter</td><td data-l="Advies">All-electric kan</td></tr><tr><th scope="row">Vanaf 2009</th><td data-l="Isolatie">Goed tot zeer goed</td><td data-l="Advies">All-electric</td></tr></tbody></table></div>
<p>ISDE-subsidie krijg je alleen voor huizen van vóór 2019 (of met een vergunning aangevraagd vóór 1 juli 2018).</p>
${partnerBlok('Ontbreekt er isolatie voor een all-electric warmtepomp, dan is Essent Isolatie een partner voor die stap.', essentIsolatieKnop('geschikt'))}
<h2>2. Radiatoren</h2><p>Een cv-ketel verwarmt water tot 60 à 80 °C, een warmtepomp tot 30 à 55 °C. Een hybride werkt met je bestaande radiatoren. Bij all-electric heb je soms grotere radiatoren of vloerverwarming nodig.</p>
<h2>3. Ruimte binnen</h2><p>All-electric verwarmt ook je tapwater, met een boilervat: ongeveer 80 liter voor 2 personen, 150 liter voor 4 en 220 liter voor 6. Je hebt binnen dus ruimte nodig voor dat vat.</p>
<h2>4. Plek voor de buitenunit</h2><p>De buitenunit mag op de erfgrens van de buren maximaal 40 dB maken. Vrijstaand houd je 3 tot 4 meter afstand, tegen een gevel 4 tot 5 meter. Zie <a href="/warmtepomp-geluid/">warmtepomp en geluid</a>.</p>
<h2>5. Toekomst van je wijk</h2><p>Volgens Milieu Centraal is een hybride niet logisch als er binnen 5 jaar een warmtenet komt. Vraag het je gemeente.</p>
<h2>Andere opties</h2><ul><li><strong>Ventilatiewarmtepomp:</strong> haalt warmte uit ventilatielucht, gemiddeld € 6.500 met € 1.675 subsidie.</li><li><strong>Lucht-luchtwarmtepomp:</strong> een airco die ook verwarmt, vanaf ongeveer € 2.500 voor een single-split. Geen ISDE en minder comfort als enige verwarming. De bedragen per bron staan bij <a href="/blog/lucht-lucht-warmtepomp-kosten/">lucht-lucht warmtepomp kosten</a>.</li><li><strong>Hogetemperatuurwarmtepomp:</strong> alleen voor uitzonderingen, zoals monumenten.</li></ul>
${faqHtml(geschiktFaq)}${matchCta('Check je huis in 1 minuut')}${bron(B('mcVolledig', 'mcHybride', 'mcTypes', 'rvoWp'), [['Omgevingsdienst Twente: warmtepomp, airco en geluid', 'https://www.odtwente.nl/kennisbank/warmtepomp-airco-en-geluid/'], ['NPLW: omgaan met geluid van warmtepompen', 'https://www.nplw.nl/warmte-en-ruimte/omgaan-met-geluid-warmtepompen']])}</article>`,
};
// Lees ook: per gids drie verwante pagina's (incl. de blog), net boven de bronnen.
const OFFERTEBLOG = ['/blog/warmtepomp-offerte-vergelijken/', 'Warmtepompoffertes vergelijken in 6 stappen'];
const LEESOOK = {
  '/hybride-warmtepomp-kosten/': [['/warmtepomp-kosten/', 'Wat kost een warmtepomp in 2027?'], ['/isde-subsidie-warmtepomp-2026/', 'ISDE-subsidie 2027'], OFFERTEBLOG],
  '/warmtepomp-kosten/': [OFFERTEBLOG, ['/isde-subsidie-warmtepomp-2026/', 'ISDE-subsidie 2027: bedragen en regels'], ['/hybride-of-all-electric/', 'Hybride of all-electric: wat past bij jouw huis?']],
  '/warmtepomp-terugverdientijd/': [['/warmtepomp-kosten/', 'Wat kost een warmtepomp in 2027?'], ['/isde-subsidie-warmtepomp-2026/', 'ISDE-subsidie 2027'], OFFERTEBLOG],
  '/isde-subsidie-warmtepomp-2026/': [OFFERTEBLOG, ['/hybride-warmtepomp-kosten/', 'Wat kost een hybride warmtepomp in 2027?'], ['/vergelijken/', 'Alle 8 merken naast elkaar']],
  '/hybride-of-all-electric/': [['/is-mijn-huis-geschikt-voor-een-warmtepomp/', 'Is mijn huis geschikt?'], ['/warmtepomp-kosten/', 'Wat kost een warmtepomp in 2027?'], OFFERTEBLOG],
  '/warmtepomp-geluid/': [['/is-mijn-huis-geschikt-voor-een-warmtepomp/', 'Is mijn huis geschikt?'], OFFERTEBLOG, ['/vergelijken/', 'Alle 8 merken naast elkaar']],
  '/is-mijn-huis-geschikt-voor-een-warmtepomp/': [['/hybride-of-all-electric/', 'Hybride of all-electric?'], ['/warmtepomp-geluid/', 'Warmtepomp en geluid'], OFFERTEBLOG],
};
const leesOok = (path) => (LEESOOK[path] ? `<h2>Lees ook</h2><ul class="gidslijst">${LEESOOK[path].map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul>` : '');
const BIJGEWERKT = { '/hybride-warmtepomp-kosten/': '2026-12-01', '/warmtepomp-kosten/': '2026-10-20', '/warmtepomp-terugverdientijd/': '2026-10-26', '/isde-subsidie-warmtepomp-2026/': '2026-10-20', '/hybride-of-all-electric/': '2026-10-20', '/is-mijn-huis-geschikt-voor-een-warmtepomp/': '2026-11-09' };
export const guides = [kosten, hybrideKosten, terugverdientijd, isde, hybrideAe, geluid, geschikt].map((x) => (BIJGEWERKT[x.path] ? { ...x, lastmod: BIJGEWERKT[x.path], ...(x.path === '/is-mijn-huis-geschikt-voor-een-warmtepomp/' ? { stamp: { checked: BIJGEWERKT[x.path], updated: BIJGEWERKT[x.path] } } : {}), article: { ...x.article, updated: BIJGEWERKT[x.path] }, schema: x.schema.map((o) => (o['@type'] === 'Article' ? { ...o, dateModified: BIJGEWERKT[x.path] } : o)) } : x)).map((g) => {
  const i = g.body.lastIndexOf('<p class="src bronregel">Bronnen:');
  return i < 0 ? g : { ...g, body: g.body.slice(0, i) + leesOok(g.path) + g.body.slice(i) };
});

// ---- Rekenhulp ----
const num = (id, label, val, unit, hint, attrs = '') => `<div class="field"><label for="${id}">${label}</label><div class="inline"><input type="text" inputmode="decimal" id="${id}" name="${id}" value="${val}" ${attrs}><span class="unit">${unit}</span></div>${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
export const calc = {
  path: '/terugverdientijd-berekenen/', title: 'Terugverdientijd warmtepomp berekenen: rekentool 2027', lastmod: '2026-10-26', h1: 'Terugverdientijd van je warmtepomp berekenen', crumb: 'Rekenhulp', og: 'rekenhulp', noCta: false,
  description: 'Bereken hoeveel je bespaart met een hybride of all-electric warmtepomp, hoeveel ISDE-subsidie je krijgt in 2027 en na hoeveel jaar je het terugverdient.',
  scripts: ['/js/rekenhulp.js'],
  schema: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Terugverdientijd warmtepomp berekenen', url: SITE.domain + '/terugverdientijd-berekenen/', inLanguage: 'nl-NL', isAccessibleForFree: true, publisher: ORG, dateModified: '2026-10-26' }],
  body: `<h1>Terugverdientijd van je warmtepomp berekenen</h1><p class="lead">Vul je gasverbruik in. De rest staat op de gemiddelden van Milieu Centraal en de ISDE-bedragen van 2027; pas ze aan met de cijfers uit je offerte.</p>
<div class="grid calc">
<form class="calc-form card" id="form" novalidate>
<fieldset class="q"><legend>Welk type?</legend><div class="opts"><label><input type="radio" name="type" value="hybride" checked><span>Hybride</span></label><label><input type="radio" name="type" value="allelectric"><span>All-electric</span></label></div></fieldset>
${num('gas', 'Gasverbruik per jaar', 1360, 'm³', 'Staat op je jaarafrekening.')}
${num('kosten', 'Investering, inclusief installatie', TYPES.hybride.kosten, '€', 'Gemiddelde van Milieu Centraal. Vul de prijs uit je offerte in.')}
${num('kw', 'Vermogen', TYPES.hybride.kw, 'kW', 'Voor de ISDE: € 1.025 + € 120 per kW.')}
<label class="check"><input type="checkbox" id="aplus" name="aplus" checked><span>Energielabel A+++ (€ 250 extra subsidie)</span></label>
<label class="check"><input type="checkbox" id="slim" name="slim"><span>Slimme sturing: EEBus, S2 of Matter (€ 200 extra subsidie)</span></label>
<details><summary>Energieprijzen aanpassen</summary>${num('gasprijs', 'Gasprijs', komma(GASPRIJS), '€ per m³', '')}${num('stroomprijs', 'Stroomprijs', komma(STROOMPRIJS), '€ per kWh', '')}</details>
</form>
<aside class="card result" id="result" aria-live="polite"><h2>Jouw uitkomst</h2><p class="big" id="r-jaren">${jr(H.jaren)} jaar</p><p class="sub">terugverdientijd</p>
<table class="kv"><tbody><tr><td>Besparing per jaar</td><td id="r-besp">${eur(H.besparing)}</td></tr><tr><td>Minder gas</td><td id="r-m3">${H.m3.toLocaleString('nl-NL')} m³</td></tr><tr><td>Extra stroom</td><td id="r-kwh">${H.kwh.toLocaleString('nl-NL')} kWh</td></tr><tr><td>Investering</td><td id="r-kost">${eur(H.kosten)}</td></tr><tr><td>ISDE-subsidie 2027</td><td id="r-sub">${eur(H.subsidie)}</td></tr><tr class="total"><td>Netto</td><td id="r-net">${eur(H.netto)}</td></tr></tbody></table>
<p class="src bronregel" id="r-noot">Hybride: de helft van je gas valt weg, per bespaarde m³ komt er 2,4 kWh stroom bij (rekenvoorbeeld Milieu Centraal).</p></aside>
</div>
<section class="method" id="methode"><h2>Zo rekenen we</h2><ul><li><strong>Hybride:</strong> in het rekenvoorbeeld van Milieu Centraal (verwarming + warm water) valt de helft van je totale gasverbruik weg (1.360 naar 680 m³), omdat de cv-ketel het warme tapwater blijft maken. Voor alleen verwarming noemt Milieu Centraal 60 à 70% minder gas. Per bespaarde m³ komt er 2,375 kWh stroom bij.</li><li><strong>All-electric:</strong> al je gas valt weg. Per bespaarde m³ komt er 3,3 kWh stroom bij en het vastrecht voor gas (€ ${VASTRECHT_GAS} per jaar) vervalt.</li><li><strong>Prijzen:</strong> gas € ${komma(GASPRIJS)} per m³ en stroom € ${komma(STROOMPRIJS)} per kWh: de gemiddelde prijzen die Milieu Centraal voor 2026-2040 verwacht (niet te verwarren met de CBS-stroomprijs op ThuisaccuMatch). Je kunt ze hierboven aanpassen.</li><li><strong>ISDE 2027:</strong> € 1.025 + € 120 per kW + € 250 bij A+++ + € 200 bij slimme sturing, minimaal € 500. Voor een tweede lucht-waterwarmtepomp geldt alleen € 120 per kW. Kocht je in 2026, dan geldt € 225 per kW en € 200 bij A+++, zonder bonus voor slimme sturing.</li></ul><p class="src bronregel">Bronnen: <a href="https://www.milieucentraal.nl/energie-besparen/duurzaam-verwarmen-en-koelen/hybride-warmtepomp/" rel="noopener">Milieu Centraal: hybride warmtepomp</a> · <a href="https://www.milieucentraal.nl/energie-besparen/duurzaam-verwarmen-en-koelen/volledig-elektrische-warmtepomp/" rel="noopener">Milieu Centraal: volledige warmtepomp</a> · <a href="https://www.rvo.nl/subsidies-financiering/isde/isde-wat-wijzigt-er-2026" rel="noopener">RVO: ISDE 2026</a></p></section>
${partnerBlok('De stroomprijs hierboven is het gemiddelde van Milieu Centraal. Voor een energiecontract staan hier partnerlinks, alfabetisch op naam.', energieContractKnoppen('rekenhulp'))}
<p>Meer uitleg: <a href="/warmtepomp-terugverdientijd/">terugverdientijd van een warmtepomp</a> · <a href="/isde-subsidie-warmtepomp-2026/">ISDE-subsidie 2027</a> · <a href="/warmtepomp-keuzehulp/">welke warmtepomp past?</a></p>`,
};

// ---- ISDE-rekentool: kopen in 2026 of 2027 (3-12-2026, linkwaardige tool) ----
export const ISDETOOL_UPD = '2026-12-03';
// Hub /gidsen/ krijgt een kaart naar de rekentool: bodywijziging, lift naar de pushdatum (L7).
export const ISDETOOL_PADEN = new Set(['/gidsen/']);
const isdeToolFaq = [
  ['Hoeveel ISDE krijg ik in 2027 voor een warmtepomp?', 'Voor je eerste lucht-waterwarmtepomp € 1.025 plus € 120 per kW, € 250 bij energielabel A+++ en € 200 als de warmtepomp slim kan communiceren (EEBus, S2 of Matter). Een slimme warmtepomp van 4 kW met A+++ geeft € 1.955.'],
  ['Krijg ik het bedrag van 2026 als ik in 2026 kocht en in 2027 laat installeren?', 'Ja. Je hebt dan een opdracht of opdrachtbevestiging uit 2026 nodig, een getekende offerte of een schriftelijke bevestiging van het installatiebedrijf. Je krijgt € 225 per kW, maar niet de bonus voor slimme sturing en niet de hogere labelbonus van 2027.'],
  ['Welk vermogen vul ik in?', 'Het thermisch vermogen bij de bivalente temperatuur. Dat staat bij de meldcode van je warmtepomp op de meldcodelijst van RVO en is vaak lager dan het vermogen in de folder. Je installateur kan het opzoeken.'],
  ['Wat levert slimme sturing op?', 'In 2027 € 200 extra, als je warmtepomp kan communiceren via EEBus, S2 of Matter. Een hybride van 4 kW met A+++ krijgt dan € 1.955 in plaats van € 1.755. Vraag je installateur of je model dat kan; het staat ook bij de meldcode van RVO.'],
  ['Geldt dit ook voor een bodemwarmtepomp of warmtepompboiler?', 'Nee. Alleen het bedrag per kW voor lucht-waterwarmtepompen daalt. Voor de andere soorten warmtepompen blijven de bedragen per kW gelijk. Deze rekentool rekent met lucht-water, ook hybride.'],
];
const ISDE_RIJEN = [3, 4, 5, 6, 8, 10, 12, 14, 16];
const isdeTabel = () => `<div class="table-wrap"><table class="data stack" id="tabel-per-kw"><caption class="sr-only">ISDE per vermogen, eerste lucht-waterwarmtepomp met energielabel A+++</caption><thead><tr><th scope="col">Vermogen</th><th scope="col">2027, niet slim</th><th scope="col">2027, slimme sturing</th><th scope="col">Gekocht in 2026</th></tr></thead><tbody>${ISDE_RIJEN.map((kw) => { const s = isdeVerschil({ kw, slim: true }); const n = isdeVerschil({ kw, slim: false }); return `<tr><th scope="row">${kw} kW</th><td class="n" data-l="2027, niet slim"><strong>${eur(n.k2027.totaal)}</strong></td><td class="n" data-l="2027, slimme sturing">${eur(s.k2027.totaal)}</td><td class="n" data-l="Gekocht in 2026">${eur(s.k2026.totaal)}</td></tr>`; }).join('')}</tbody></table></div>`;
const D0 = isdeVerschil({ kw: 4, slim: false });
const rijIsde = (pre, r, jaar) => `<table class="kv"><caption class="sr-only">Opbouw ${jaar}</caption><tbody><tr><td>Startbedrag</td><td id="${pre}-start">${eur(r.delen.start)}</td></tr><tr><td>Vermogen</td><td id="${pre}-kw">${eur(r.delen.vermogen)}</td></tr><tr><td>Energielabel A+++</td><td id="${pre}-label">${eur(r.delen.label)}</td></tr><tr><td>Slimme sturing</td><td id="${pre}-slim">${eur(r.delen.slim)}</td></tr><tr class="total"><td>Totaal ${jaar}</td><td id="${pre}-tot">${eur(r.totaal)}</td></tr></tbody></table>`;
const EMBED = `<p>Hoeveel ISDE-subsidie krijg je in 2027 voor je warmtepomp? Reken het uit met de <a href="https://warmtepompenmatch.nl/isde-subsidie-berekenen/">ISDE-rekentool van WarmtepompenMatch</a>.</p>`;
export const isdeTool = {
  path: '/isde-subsidie-berekenen/', title: 'ISDE-subsidie warmtepomp berekenen: rekentool 2027', lastmod: ISDETOOL_UPD, h1: 'ISDE-subsidie voor je warmtepomp berekenen', crumb: 'ISDE-rekentool', og: 'isde-subsidie-warmtepomp-2026', noCta: false,
  description: 'Bereken je ISDE-subsidie 2027 voor een hybride of all-electric warmtepomp, met slimme sturing of zonder. Kocht je in 2026? Dan zie je ook dat bedrag.',
  stamp: { updated: ISDETOOL_UPD },
  scripts: ['/js/isde-rekentool.js'],
  schema: [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: 'ISDE-subsidie warmtepomp berekenen', url: SITE.domain + '/isde-subsidie-berekenen/', description: 'Bereken je ISDE-subsidie voor een warmtepomp in 2027, en bij aankoop in 2026.', inLanguage: 'nl-NL', isAccessibleForFree: true, publisher: ORG, datePublished: ISDETOOL_UPD, dateModified: ISDETOOL_UPD },
    faqSchema(isdeToolFaq),
  ],
  body: `<h1>ISDE-subsidie voor je warmtepomp berekenen</h1><p class="lead">Sinds 1 januari 2027 is de ISDE voor een lucht-waterwarmtepomp € 120 per kW, met € 250 bij A+++ en € 200 voor slimme sturing. Vul je warmtepomp in en zie wat je krijgt. Kocht je uiterlijk 31 december 2026, dan zie je ook het bedrag van 2026.</p>
${ISDE_BUDGET_NOTE}
<div class="grid calc">
<form class="calc-form card" id="isde-form" novalidate>
<div class="field"><label for="kw">Vermogen van je warmtepomp</label><div class="inline"><input type="text" inputmode="decimal" id="kw" name="kw" value="4"><span class="unit">kW</span></div><span class="hint">Het vermogen bij je meldcode op de lijst van RVO. Een hybride is meestal 3 tot 5 kW, een all-electric 6 tot 12 kW.</span></div>
<label class="check"><input type="checkbox" id="aplus" name="aplus" checked><span>Energielabel A+++</span></label>
<label class="check"><input type="checkbox" id="slim" name="slim"><span>Slimme sturing (EEBus, S2 of Matter)</span></label>
<fieldset class="q"><legend>Je eerste lucht-waterwarmtepomp op dit adres?</legend><div class="opts"><label><input type="radio" name="eerste" value="ja" checked><span>Ja</span></label><label><input type="radio" name="eerste" value="nee"><span>Nee, een tweede</span></label></div></fieldset>
</form>
<aside class="card result" id="result" aria-live="polite"><h2>Jouw uitkomst</h2><p class="big" id="r-big">${eur(D0.k2027.totaal)}</p><p class="sub" id="r-sub">ISDE-subsidie bij aankoop in 2027</p>
<table class="kv"><tbody><tr><td>Gekocht in 2027</td><td id="r-2027">${eur(D0.k2027.totaal)}</td></tr><tr><td>Gekocht uiterlijk 31-12-2026</td><td id="r-2026">${eur(D0.k2026.totaal)}</td></tr></tbody></table>
<details><summary>Opbouw per jaar</summary>${rijIsde('b', D0.k2027, 2027)}${rijIsde('a', D0.k2026, 2026)}</details></aside>
</div>
${leadCta('hybride', 'isde_tool')}
<section class="prose"><h2>ISDE per vermogen in 2027</h2><p>Voor je eerste lucht-waterwarmtepomp met energielabel A+++. Ter vergelijking staat erbij wat je kreeg als je in 2026 kocht.</p>${isdeTabel()}
<p>Een hybride van 4 kW met slimme sturing krijgt in 2027 € 170 minder dan in 2026, een all-electric van 10 kW € 800 minder.</p>
<h2>Kocht je in 2026? Dit telt als bewijs</h2><ul><li>Een <strong>opdracht of opdrachtbevestiging</strong> uit 2026.</li><li>Een <strong>getekende offerte</strong>, ook digitaal getekend.</li><li>Een <strong>schriftelijke bevestiging</strong> van het installatiebedrijf, ook digitaal.</li></ul><p>De installatie mag in 2027 zijn: dan krijg je € 225 per kW, zonder de bonus voor slimme sturing. Je vraagt de subsidie aan na de installatie, binnen 24 maanden. Aanvragen kan vanaf 5 januari 2027, 12:00 uur.</p>
<h2>Nog geen offerte?</h2><p>Vergelijk offertes van installateurs bij jou in de buurt, of kijk eerst <a href="/warmtepomp-keuzehulp/">welke warmtepomp bij je huis past</a>. Wat je met de subsidie terugverdient, reken je uit met de <a href="/terugverdientijd-berekenen/">rekenhulp terugverdientijd</a>. Alle voorwaarden staan bij <a href="/isde-subsidie-warmtepomp-2026/">ISDE-subsidie voor een warmtepomp</a>.</p>
${faqHtml(isdeToolFaq)}
<details class="embed"><summary>Deel de rekentool op je site of forum</summary><label for="embed-code" class="sr-only">Code om te delen</label><textarea id="embed-code" rows="3" readonly>${esc(EMBED)}</textarea><div class="actions"><button type="button" class="btn ghost sm" id="embed-kopie">Kopieer de code</button></div></details>
${bron(B('rvo2027', 'rvoWp', 'rvo2026'))}</section>`,
};

// ---- Offertecheck warmtepomp met AI (5-12-2026, gratis tool; Workers AI, geen opslag) ----
export const OFFERTECHECK_UPD = '2026-12-05';
const ocFaq = [
  ['Hoe weet ik of mijn warmtepompofferte te duur is?', 'Vergelijk de totaalprijs inclusief btw met het gemiddelde voor jouw type: een hybride warmtepomp kost gemiddeld € 6.200 inclusief installatie, een all-electric lucht-waterwarmtepomp € 12.000 (Milieu Centraal). Ligt je offerte er meer dan 40% boven, vraag dan zeker een tweede offerte. Kijk ook of alle posten erin staan: een lage prijs zonder elektra of inregelen valt later vaak duurder uit.'],
  ['Wat moet er in een offerte voor een warmtepomp staan?', 'Merk, type en vermogen, de installatie en de plaatsing van de buitenunit, leidingwerk, elektra in de meterkast, inregelen en opstarten, garantie op apparaat en installatie, en de meldcode voor de ISDE-subsidie. Bij all-electric ook de boiler en eventueel een buffervat; bij een hybride hoe de warmtepomp samenwerkt met je cv-ketel.'],
  ['Bewaren jullie mijn offerte?', 'Nee. Het prijsoordeel en de subsidie rekent je eigen browser uit. Alleen als je op de knop drukt, gaat de tekst naar ons AI-model om hem uit te lezen. Vooraf halen we e-mailadressen, telefoonnummers, IBAN, postcode en straat met huisnummer eruit. De tekst wordt daarna niet opgeslagen. Haal je naam er zelf uit voor de zekerheid.'],
  ['Hoe betrouwbaar is de AI?', 'De AI leest alleen je offerte uit: merk, vermogen, prijs en welke posten erin staan. Dat kan misgaan, daarom zie je alle velden en kun je ze aanpassen. Het oordeel over de prijs en de ISDE komt niet van de AI, maar uit vaste cijfers: de gemiddelden van Milieu Centraal, de lijstprijzen uit onze prijsstudie en de ISDE-bedragen van RVO.'],
  ['Hoeveel ISDE-subsidie krijg ik op mijn offerte?', 'Voor een eerste lucht-waterwarmtepomp in 2027 € 1.025 plus € 120 per kW, plus € 250 bij energielabel A+++ en € 200 voor slimme sturing. Tekende je de offerte uiterlijk 31 december 2026, dan gelden de bedragen van 2026 (€ 225 per kW, € 200 bij A+++), ook als de installatie in 2027 is.'],
  ['Kost de offertecheck iets?', 'Nee. De check is gratis en je hoeft geen account te maken. WarmtepompenMatch kan een vergoeding krijgen als je via ons offertes aanvraagt bij een partner.'],
];
const ocModelOpts = () => [...MODELLEN.map((m, i) => [i, `${m.merk} ${m.model}`]), ...QUATT.map((m, i) => [MODELLEN.length + i, `${m.merk} ${m.model}`])].sort((a, b) => a[1].localeCompare(b[1], 'nl')).map(([i, n]) => `<option value="${i}">${esc(n)}</option>`).join('');
const ocPosten = () => OC_POSTEN.map((p) => `<label class="check"><input type="checkbox" name="post" value="${p.id}"><span>${esc(p.naam)}${p.alleen ? ` <small>(${p.alleen === 'hybride' ? 'hybride' : 'all-electric'})</small>` : ''}</span></label>`).join('');
const OC_EMBED = `<p>Offerte voor een warmtepomp gekregen? Check de prijs en de subsidie met de <a href="https://warmtepompenmatch.nl/warmtepomp-offerte-check/">gratis offertecheck van WarmtepompenMatch</a>.</p>`;
const ocVb = MODELLEN.find((m) => m.model === 'Elga Ace 4 kW');
export const offertecheck = {
  path: '/warmtepomp-offerte-check/', title: 'Warmtepomp offerte checken: is je prijs te hoog? (gratis)', lastmod: OFFERTECHECK_UPD, h1: 'Offerte voor je warmtepomp checken', crumb: 'Offertecheck', og: 'home', noCta: false,
  description: 'Plak je warmtepompofferte en zie direct of de prijs past bij het gemiddelde en de lijstprijs per merk, hoeveel ISDE je krijgt en welke posten ontbreken. Gratis.',
  stamp: { updated: OFFERTECHECK_UPD },
  scripts: ['/js/offertecheck.js'],
  connect: `https://offertecheck.matchteller.workers.dev${RESULTAAT_AAN ? ` ${RESULTAAT_WORKER}` : ''}`, // AI-worker (Workers AI), alleen op deze pagina in de CSP
  schema: [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Offertecheck warmtepomp', url: SITE.domain + '/warmtepomp-offerte-check/', description: 'Check de prijs, de ISDE-subsidie en de posten van je offerte voor een warmtepomp.', inLanguage: 'nl-NL', isAccessibleForFree: true, publisher: ORG, datePublished: OFFERTECHECK_UPD, dateModified: OFFERTECHECK_UPD },
    faqSchema(ocFaq),
  ],
  body: `<h1>Offerte voor je warmtepomp checken</h1><p class="lead">Plak de tekst van je offerte en zie in een minuut of de prijs klopt met het gemiddelde en de lijstprijs van het merk, hoeveel ISDE-subsidie je krijgt en welke posten ontbreken. Met vijf vragen om aan je installateur te stellen.</p>
<form class="card oc-form" id="oc-form" novalidate>
<div class="field"><label for="oc-tekst">Plak hier je offerte</label><textarea id="oc-tekst" name="tekst" rows="8" maxlength="12000" placeholder="Bijvoorbeeld: Levering en installatie Remeha Elga Ace 4 kW hybride warmtepomp, montage buitenunit op muursteun, elektra, inregelen. Totaal € 6.950 incl. btw"></textarea><span class="hint">Haal je naam eruit. E-mail, telefoon, IBAN en adres halen we zelf weg.</span></div>
<input type="text" id="oc-web" name="website" tabindex="-1" autocomplete="off" class="sr-only" aria-hidden="true">
<p class="oc-ai-melding">Deze check gebruikt AI om je offerte uit te lezen. We bewaren je offertetekst niet.</p>
<div class="actions"><button type="submit" class="btn">Check mijn offerte</button></div>
<p class="sub" id="oc-status" aria-live="polite"></p>
<details class="oc-velden" open><summary>Gegevens uit je offerte</summary>
<div class="oc-grid">
<div class="field"><label for="oc-type">Soort warmtepomp</label><select id="oc-type" name="type"><option value="hybride">Hybride</option><option value="allelectric">All-electric lucht-water</option><option value="bodem">Bodemwarmtepomp</option><option value="luchtlucht">Lucht-lucht (airco)</option></select></div>
<div class="field"><label for="oc-model">Model <span class="hint">als het in de lijst staat</span></label><select id="oc-model" name="model"><option value="">Ander merk of model</option>${ocModelOpts()}</select></div>
<div class="field"><label for="oc-kw">Vermogen</label><div class="inline"><input type="text" inputmode="decimal" id="oc-kw" name="kw" placeholder="4"><span class="unit">kW</span></div></div>
<div class="field"><label for="oc-prijs">Totaalprijs</label><div class="inline"><span class="unit">€</span><input type="text" inputmode="decimal" id="oc-prijs" name="prijs" placeholder="6.950"><select id="oc-btw" name="btw" aria-label="Btw"><option value="incl">incl. btw</option><option value="excl">excl. btw</option></select></div></div>
</div>
<label class="check"><input type="checkbox" id="oc-eerste" checked><span>Mijn eerste lucht-waterwarmtepomp op dit adres</span></label>
<fieldset class="oc-posten"><legend>Wat staat er in de offerte?</legend>${ocPosten()}</fieldset>
</details>
</form>
<section class="card result oc-uitkomst" id="oc-uitkomst" aria-live="polite" hidden><h2>Jouw uitkomst</h2>
<p class="big" id="oc-oordeel"></p><p id="oc-vergelijk"></p><p class="sub" id="oc-uitleg"></p><p class="sub" id="oc-lijst" hidden></p>
<div id="oc-isde-blok" hidden><h3>Subsidie</h3><table class="kv"><tbody id="oc-isde"></tbody></table><p class="sub" id="oc-isde-noot"></p></div>
<div class="oc-ai" id="oc-ai" hidden><h3>Wat de AI in je offerte ziet</h3><p class="oc-ai-label">Door AI geschreven</p><div id="oc-ai-tekst" data-ai-generated="true"></div></div>
<div class="oc-kolommen"><div><h3>Ontbreekt of niet genoemd</h3><ul id="oc-ontbreekt"></ul></div><div><h3>Staat erin</h3><ul id="oc-aanwezig"></ul></div></div>
<h3>Vijf vragen voor je installateur</h3><ol id="oc-vragen"></ol>
<p id="oc-merk" hidden></p>
</section>
${leadCta('hybride', 'offertecheck')}
<div id="oc-mail" hidden>${mailBlok('uitkomst')}</div>
<section class="prose"><h2>Wat checkt de offertecheck?</h2><ul><li><strong>Prijs:</strong> je totaalprijs tegenover het gemiddelde van Milieu Centraal voor jouw soort warmtepomp, of de vaste prijs van Quatt.</li><li><strong>Lijstprijs per merk:</strong> staat je model in onze <a href="/blog/warmtepomp-prijzen-per-merk-2027/">prijsstudie per merk</a>, dan zie je de lijstprijs van het apparaat en wat er overblijft voor installatie en materiaal.</li><li><strong>ISDE-subsidie:</strong> het bedrag bij tekenen in 2027 (en als je in 2026 tekende), en wat je na subsidie betaalt.</li><li><strong>Posten:</strong> welke vaste onderdelen van een complete offerte ontbreken.</li><li><strong>Vragen:</strong> vijf vragen om je installateur te stellen voordat je tekent.</li></ul>
<h2>Wat kost een warmtepomp gemiddeld?</h2><div class="table-wrap"><table class="data stack"><caption class="sr-only">Gemiddelde prijs per soort warmtepomp inclusief installatie</caption><thead><tr><th scope="col">Soort</th><th scope="col">Gemiddeld incl. installatie</th><th scope="col">Zo oordeelt de check</th></tr></thead><tbody>${['hybride', 'allelectric', 'bodem'].map((k) => `<tr><th scope="row">${esc(TYPES[k].naam)}</th><td class="n" data-l="Gemiddeld incl. installatie">${eur(TYPES[k].kosten)}</td><td data-l="Zo oordeelt de check">tot ${eur(TYPES[k].kosten * 1.15)} rond het gemiddelde, boven ${eur(TYPES[k].kosten * 1.4)} ruim erboven</td></tr>`).join('')}</tbody></table></div>
<p>Een voorbeeld: een offerte van € 6.950 voor een Remeha Elga Ace 4 kW ligt 12% boven het gemiddelde voor een hybride. De lijstprijs van het apparaat is ${eur(ocVb.incl)} inclusief btw, dus de installateur rekent ${eur(6950 - ocVb.incl)} voor installatie en materiaal. Je krijgt ${eur(ocVb.isde27)} ISDE als je in 2027 tekent; wie in 2026 tekende, krijgt ${eur(ocVb.isde26)}.</p>
<h2>Wat hoort er in een complete offerte?</h2><p>Een offerte zegt pas iets als je weet wat erin zit. Let op deze posten:</p><ul>${OC_POSTEN.map((p) => `<li><strong>${esc(p.naam)}</strong>${p.alleen ? ` (${p.alleen === 'hybride' ? 'bij een hybride' : 'bij all-electric'})` : ''}</li>`).join('')}</ul><p>Ontbreekt een post, dan is dat niet altijd fout. Soms is iets niet nodig, of staat het onder een andere naam. Vraag het na, en laat het op de offerte zetten.</p>
<h2>Zo herken je een te dure of te vage offerte</h2><ul><li>Er staat één totaalbedrag zonder uitsplitsing.</li><li>Meerwerk of leidingwerk op nacalculatie, zonder prijs per meter.</li><li>Geen vermogen of geen warmteverliesberekening: dan weet je niet of de warmtepomp past.</li><li>Een hoge aanbetaling voordat er iets geleverd is.</li><li>Een korte geldigheid met druk om snel te tekenen.</li></ul><p>Twijfel je, vraag dan twee of drie offertes aan. Dan zie je vanzelf waar de verschillen zitten. Lees ook <a href="/blog/warmtepomp-offerte-vergelijken/">warmtepomp-offertes vergelijken</a>.</p>
<h2>Tekende je in 2026?</h2><p>Sinds 1 januari 2027 is de ISDE voor een lucht-waterwarmtepomp € 120 per kW in plaats van € 225. Tekende je de offerte uiterlijk 31 december 2026, dan krijg je nog het bedrag van 2026, ook als de installateur pas in 2027 komt. Reken het per vermogen uit met de <a href="/isde-subsidie-berekenen/">ISDE-rekentool</a>.</p>
${faqHtml(ocFaq)}
<details class="embed"><summary>Deel de offertecheck op je site of forum</summary><label for="embed-code" class="sr-only">Code om te delen</label><textarea id="embed-code" rows="3" readonly>${esc(OC_EMBED)}</textarea></details>
${bron(B('mcHybride', 'mcVolledig', 'rvoWp', 'rvo2027'))}</section>`,
};

// ---- Warmteverliesberekening hele woning (21-12-2026, gratis tool; rekent in de browser, niets opslaan) ----
export const WARMTEVERLIES_UPD = '2026-12-21';
// 23-12: laten maken + transmissieberekening + zelf maken (zoekdata Ahrefs), alleen de toolpagina.
export const WV23_UPD = '2026-12-23';
export const WV23_PADEN = new Set(['/warmteverliesberekening/']);
// Betaald rapport; prijzen in lib/prijzen.js. Aan zodra worker wpm-rapport een Mollie-sleutel heeft.
export const RAPPORT_OPEN = true;
// Dave 24-12: vermogen en uitkomsten op de toolpagina geblurd (tijdens en na invullen); de uitkomst staat in het betaalde rapport.
export const WV_VERBERG = RAPPORT_OPEN;
export const WV24_UPD = '2026-12-24';
export const WV24_EXTRA = ['/warmtepomp-geluid/', '/warmteverliesberekening/', '/gidsen/', '/voorwaarden/', '/privacy/', '/blog/beste-all-electric-warmtepomp/']; // + alle WVLINK_PADEN (tekst blok)
export const RAPPORT23_UPD = '2026-12-23'; // L7: koopknop rapport aan (Mollie goedgekeurd 23-12)
export const RAPPORT23_PADEN = new Set(['/warmteverliesberekening/']);
export const WARMTEVERLIES_PADEN = new Set(['/gidsen/', '/warmteverliesberekening/']); // L7: hub krijgt kaart naar de nieuwe rekentool
const wvFaq = [
  ['Wat kost een warmteverliesberekening laten maken?', `Een adviesbureau rekent voor een bestaande woning ongeveer € 130 tot € 820 inclusief btw. Een berekening van de hele woning vanaf tekening zit aan de onderkant, een berekening per ruimte met opname bij je thuis aan de bovenkant. Met deze rekentool vul je je woning zelf in. Het vermogen en de opbouw per kamer krijg je in ons rapport van € ${PRIJZEN.warmteverlies}. Dat is een indicatie op basis van je eigen invoer.`],
  ['Is een transmissieberekening hetzelfde als een warmteverliesberekening?', 'In de praktijk wel. Installateurs zeggen vaak transmissieberekening, omdat transmissie (warmte die door gevels, ramen, dak en vloer weglekt) het grootste deel van het warmteverlies is. Een volledige berekening telt daar ventilatie, infiltratie en eventueel een opwarmtoeslag bij op. Deze tool rekent al die posten mee.'],
  ['Kan ik een warmteverliesberekening zelf maken?', `Ja, met deze rekentool. Vul je woningtype, bouwjaar, woonoppervlak, isolatie en ventilatie in. Je ziet meteen waar de meeste warmte weglekt, welk deel elke kamer vraagt en wat isoleren scheelt. Het warmteverlies bij -10 °C, het vermogen en de opbouw per kamer staan in je rapport van € ${PRIJZEN.warmteverlies}. Weet je de oppervlakken van gevels, ramen en dak, of de maten per kamer, vul die dan in voor een nauwkeuriger uitkomst. Het blijft een indicatie: we meten niets op in je woning.`],
  ['Wat is een warmteverliesberekening?', 'Een berekening van hoeveel warmte je huis verliest op een koude dag, uitgedrukt in watt of kilowatt. In Nederland rekent men met een buitentemperatuur van -10 °C (ISSO 51). Het warmteverlies is de basis voor het vermogen van je warmtepomp: te klein en het huis wordt niet warm, te groot en de warmtepomp gaat pendelen (aan/uit), wat rendement en levensduur kost.'],
  ['Hoe nauwkeurig is deze rekentool?', 'De snelle berekening is een schatting voor de hele woning. Met ‘Uitgebreid: per kamer rekenen’ reken je elke kamer apart, op basis van de rekenmethode van ISSO 51: met temperaturen per kamer, de buren, de vloer, het dak en de ventilatie. Vul daar je echte maten in voor de beste uitkomst. We rekenen met typische isolatiewaarden per bouwjaar; een adviesbureau meet die bij je thuis.'],
  ['Hoeveel watt per m² is normaal?', 'Een nieuwe woning verliest ongeveer 25 tot 35 W per m², een woning uit de jaren 80 of 90 die goed is nageïsoleerd 40 tot 60 W per m². Een oud, niet geïsoleerd huis kan boven de 100 W per m² komen. De vuistregel van 50 W per m² zit er bij nieuwe huizen vaak een factor twee naast.'],
  ['Welk vermogen warmtepomp heb ik nodig?', 'Voor een all-electric warmtepomp moet het vermogen bij -10 °C buiten minstens even groot zijn als het warmteverlies. Let op: fabrikanten noemen vaak het vermogen bij +7 °C, en dat is hoger. Een hybride warmtepomp hoeft maar 40 tot 50% van het warmteverlies te leveren, de cv-ketel springt bij op de koudste dagen. Bereken je ISDE per vermogen met de <a href="/isde-subsidie-berekenen/">ISDE-rekentool</a>.'],
  ['Moet de installateur een warmteverliesberekening maken?', 'Het is niet verplicht voor de ISDE-subsidie, maar een goede installateur rekent het vermogen uit voordat hij een offerte maakt. Staat er geen berekening of onderbouwing van het vermogen in je offerte, vraag er dan naar. Check je offerte met de <a href="/warmtepomp-offerte-check/">gratis offertecheck</a>.'],
  ['Kan ik mijn plattegrond uploaden?', 'Ja. Klik onder ‘Uitgebreid: per kamer rekenen’ op ‘Plattegrond uploaden’ en kies een foto of schermafbeelding, bijvoorbeeld van Funda. Je kunt meerdere verdiepingen tegelijk kiezen, van beneden naar boven. AI leest de kamers en de vierkante meters en vult de tabel in. Gevels en ramen schatten we uit je woningtype. Controleer de maten en pas ze aan waar nodig.'],
  ['Slaan jullie mijn gegevens op?', `Tijdens het invullen niet. De berekening gebeurt in je eigen browser en we vragen geen adres of e-mail. Upload je een plattegrond, dan leest een AI-model van Cloudflare de afbeelding; die bewaren we niet. Bestel je het rapport van € ${PRIJZEN.warmteverlies}, dan slaan we je invoer, naam en e-mailadres op, en als je als bedrijf afrekent ook je bedrijfsgegevens. Die gebruiken we voor de levering, de factuur en onze boekhouding. Meer staat in de <a href="/voorwaarden/">algemene voorwaarden</a>.`],
];
const wvSel = (o, def) => Object.entries(o).map(([k, v]) => `<option value="${k}"${k === def ? ' selected' : ''}>${esc(v.naam)}</option>`).join('');
const WV_EMBED = `<p>Hoeveel warmte verliest je huis? Reken het uit met de <a href="https://warmtepompenmatch.nl/warmteverliesberekening/">warmteverliesberekening van WarmtepompenMatch</a>.</p>`;
const WV_VB = [
  ['Appartement uit 2000, 80 m²', { type: 'appartement', bouwjaar: '1992-2005', m2: 80 }],
  ['Tussenwoning uit 1985, 120 m², HR++ glas', { type: 'tussen', bouwjaar: '1975-1991', m2: 120, lagen: 2 }],
  ['Twee-onder-een-kap uit 1998, 150 m²', { type: 'twee', bouwjaar: '1992-2005', m2: 150, lagen: 2 }],
  ['Jaren-30-hoekwoning, 140 m², nageïsoleerd', { type: 'hoek', bouwjaar: 'voor1945', m2: 140, lagen: 3, iso: { gevel: 1, dak: 1, vloer: 1 } }],
  ['Vrijstaand uit 2018, 160 m², balansventilatie', { type: 'vrijstaand', bouwjaar: 'vanaf2015', m2: 160, lagen: 2, glas: 'triple', ventilatie: 'd', kieren: 'dicht' }],
];
const wvVbTabel = () => `<div class="table-wrap"><table class="data stack"><caption class="sr-only">Voorbeelden warmteverlies per woning</caption><thead><tr><th scope="col">Woning</th><th scope="col">Warmteverlies</th><th scope="col">Per m²</th><th scope="col">All-electric</th><th scope="col">Hybride</th></tr></thead><tbody>${WV_VB.map(([n, i]) => { const r = warmteverlies(i); const a = wvAdvies(r); return `<tr><th scope="row">${esc(n)}</th><td class="n" data-l="Warmteverlies">${r.kw.toLocaleString('nl-NL', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} kW</td><td class="n" data-l="Per m²">${Math.round(r.wm2)} W</td><td class="n" data-l="All-electric">${a.allelectric} kW</td><td class="n" data-l="Hybride">${a.hybride} kW</td></tr>`; }).join('')}</tbody></table></div>`;
const wvKoop = () => (RAPPORT_OPEN ? koopBlok('warmteverlies', { kop: 'Je warmteverliesrapport als PDF', tekst: 'Alles uit deze berekening netjes op papier: je invoer, de oppervlakken en isolatiewaarden, het warmteverlies per kamer en per post, het vermogen voor hybride en all-electric, wat elke isolatiemaatregel scheelt en vragen voor je installateur. Leg het naast je offerte.', punten: ['Direct te downloaden na betaling', 'Met factuur op je naam of je bedrijf', 'Per kamer en voor de hele woning', 'Een adviesbureau rekent € 130 tot € 820'] }) : '');
const WV0 = warmteverlies({ type: 'tussen', bouwjaar: '1975-1991', m2: 120, lagen: 2 });
const WVA0 = wvAdvies(WV0);
export const warmteverliesTool = {
  path: '/warmteverliesberekening/', title: 'Warmteverliesberekening woning, ook per kamer (ISSO 51)', lastmod: WARMTEVERLIES_UPD, h1: 'Warmteverliesberekening voor je woning', crumb: 'Warmteverliesberekening', og: 'home', noCta: false,
  description: 'Vul je woning in en krijg je warmteverliesberekening (transmissieberekening) als rapport: warmteverlies bij -10 °C, per kamer, en het vermogen dat past.',
  stamp: { updated: WARMTEVERLIES_UPD },
  scripts: ['/js/warmteverlies.js'],
  connect: `${RAPPORT_OPEN ? RAPPORT_WORKER + ' ' : ''}https://offertecheck.matchteller.workers.dev`, // rapport + plattegrond lezen (Workers AI)
  schema: [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Warmteverliesberekening woning', url: SITE.domain + '/warmteverliesberekening/', description: 'Bereken het warmteverlies van je woning en het vermogen van je warmtepomp.', inLanguage: 'nl-NL', isAccessibleForFree: true, publisher: ORG, datePublished: WARMTEVERLIES_UPD, dateModified: WARMTEVERLIES_UPD },
    faqSchema(wvFaq),
  ],
  body: `<h1>Warmteverliesberekening voor je woning</h1><p class="lead">Een warmtepomp is een maatpak: het vermogen moet passen bij hoeveel warmte je huis verliest. Vul je woning in en zie in een minuut waar de warmte weglekt, welke kamer het meeste vraagt en wat isoleren scheelt. Je warmteverlies bij -10 °C en het vermogen dat je nodig hebt, staan daarna in je rapport van € ${PRIJZEN.warmteverlies}.</p>
<div class="grid calc">
<form class="calc-form card" id="wv-form" novalidate>
<fieldset class="q"><legend>Soort woning</legend><div class="opts">${Object.entries(WONINGTYPES).map(([k, v]) => `<label><input type="radio" name="type" value="${k}"${k === 'tussen' ? ' checked' : ''}><span>${woningIcoon(k)}${esc(v.naam)}</span></label>`).join('')}</div></fieldset>
<div class="field"><label for="wv-bouwjaar">Bouwjaar</label><select id="wv-bouwjaar" name="bouwjaar">${wvSel(BOUWJAREN, '1975-1991')}</select></div>
<div class="field"><label for="wv-m2">Woonoppervlak (verwarmd)</label><div class="inline"><input type="text" inputmode="decimal" id="wv-m2" name="m2" value="120"><span class="unit">m²</span></div><span class="hint">Staat op je energielabel of in de WOZ-gegevens (gebruiksoppervlakte).</span></div>
<div class="field" id="wv-lagen-veld"><label for="wv-lagen">Aantal verdiepingen</label><select id="wv-lagen" name="lagen"><option value="1">1</option><option value="2" selected>2</option><option value="3">3 (met verwarmde zolder)</option></select></div>
<div class="field" id="wv-positie-veld" hidden><label for="wv-positie">Ligging appartement</label><select id="wv-positie" name="positie"><option value="midden">Tussen andere woningen</option><option value="boven">Bovenste verdieping (eigen dak)</option><option value="onder">Begane grond (eigen vloer)</option></select></div>
<fieldset class="q"><legend>Wat is er nageïsoleerd?</legend><label class="check"><input type="checkbox" id="wv-iso-gevel"><span>Spouwmuur of gevel</span></label><label class="check"><input type="checkbox" id="wv-iso-dak"><span>Dak</span></label><label class="check"><input type="checkbox" id="wv-iso-vloer"><span>Vloer of bodem</span></label><span class="hint">Alleen aanvinken als het later is geïsoleerd. Wat bij de bouw al geïsoleerd was, zit in het bouwjaar.</span></fieldset>
<div class="field"><label for="wv-glas">Ramen</label><select id="wv-glas" name="glas">${wvSel(GLAS, 'hrpp')}</select></div>
<div class="field"><label for="wv-ventilatie">Ventilatie</label><select id="wv-ventilatie" name="ventilatie">${wvSel(VENTILATIE, 'c')}</select></div>
<div class="field"><label for="wv-kieren">Tocht en kieren</label><select id="wv-kieren" name="kieren">${wvSel(KIEREN, 'normaal')}</select></div>
<div class="field"><label for="wv-afgifte">Verwarming in huis</label><select id="wv-afgifte" name="afgifte"><option value="oud">Gewone radiatoren</option><option value="lt">Grote of lage-temperatuurradiatoren</option><option value="vloer">Vloerverwarming</option></select></div>
<details class="wv-meer"><summary>Meer instellingen en eigen maten</summary>
<div class="field"><label for="wv-binnen">Binnentemperatuur</label><div class="inline"><input type="text" inputmode="decimal" id="wv-binnen" name="binnen" value="20"><span class="unit">°C</span></div></div>
<label class="check"><input type="checkbox" id="wv-nacht"><span>Ik zet de thermostaat 's nachts lager (opwarmtoeslag)</span></label>
<p class="hint">Ken je de echte oppervlakken? Vul ze in, anders rekenen we met de schatting.</p>
<div class="oc-grid">${[['gevel', 'Gevels zonder ramen'], ['glas', 'Ramen en deuren'], ['dak', 'Dak'], ['vloer', 'Begane grondvloer']].map(([k, n]) => `<div class="field"><label for="wv-opp-${k}">${n}</label><div class="inline"><input type="text" inputmode="decimal" id="wv-opp-${k}" name="opp-${k}"><span class="unit">m²</span></div></div>`).join('')}</div>
</details>
</form>
<aside class="card result" id="wv-result" aria-live="polite"${WV_VERBERG ? ' data-verberg="1"' : ''}><h2>Jouw warmteverlies</h2>${WV_VERBERG ? '' : `<p class="big" id="wv-kw">${WV0.kw.toLocaleString('nl-NL', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} kW</p>`}${WV_VERBERG ? '<p class="wv-slot"><strong>Je uitkomst staat klaar.</strong> In je rapport: het vermogen bij -10 °C, hoeveel kW all-electric of hybride, de watt per kamer voor je radiatoren en hoeveel kW kleiner je warmtepomp kan na isoleren.</p><p><a class="btn" href="#rapport" data-cta="wv_blur">Bekijk je warmteverliesberekening</a></p>' : ''}${WV_VERBERG ? '' : `<p class="sub" id="wv-wm2">${Math.round(WV0.wm2)} W per m² bij -10 °C buiten en 20 °C binnen</p>`}<p><span class="wv-label ${WVA0.label}" id="wv-label">Gemiddeld warmteverlies</span></p>
${WV_VERBERG ? '' : `<table class="kv"><caption class="sr-only">Vermogen warmtepomp</caption><tbody><tr><td>All-electric warmtepomp, vermogen bij -10 °C</td><td id="wv-ae">${WVA0.allelectric} kW</td></tr><tr><td>Hybride warmtepomp</td><td id="wv-hy">${WVA0.hybride} kW</td></tr></tbody></table>`}
<p id="wv-soort"></p>
<details open><summary>Waar lekt de warmte weg?</summary><table class="kv"><caption class="sr-only">Opbouw warmteverlies</caption><tbody id="wv-posten"></tbody></table><p class="sub" id="wv-tip"></p></details>${WV_VERBERG ? '<details open><summary>Wat scheelt isoleren?</summary><ul class="wv-iso" id="wv-iso"></ul><p class="sub">Hoeveel kW kleiner je warmtepomp dan kan, staat in je rapport.</p></details>' : ''}
<p class="sub">Een snelle schatting voor de hele woning. Per kamer rekenen kan hieronder.</p>${RAPPORT_OPEN && !WV_VERBERG ? '<p><a class="btn ghost sm" href="#rapport">Download als PDF-rapport</a></p>' : ''}</aside>
</div>
<section class="card wv-ruimtes${WV_VERBERG ? ' wv-geen-kopie' : ''}" id="per-ruimte" aria-labelledby="wv-r-h"><h2 id="wv-r-h">Uitgebreid: per kamer rekenen</h2><p>Zo rekent ook een adviesbureau: elke kamer apart, met de juiste temperatuur (woonkamer en badkamer 22 °C, slaapkamer 20 °C), de muren naar de buren, de vloer, het dak en de ventilatie. Dan weet je ook hoeveel vermogen de radiator of vloerverwarming per kamer moet leveren.</p><div class="actions"><button type="button" class="btn" id="wv-r-start">Verdeel mijn woning in kamers</button><button type="button" class="btn ghost" id="wv-pg-knop">Plattegrond uploaden</button><input type="file" id="wv-pg" accept="image/jpeg,image/png,image/webp" multiple hidden aria-label="Plattegrond kiezen"></div>
<p class="hint">Met een plattegrond, bijvoorbeeld van Funda, vullen we de kamers en vierkante meters voor je in. AI leest de afbeelding, we bewaren hem niet.</p><p class="wv-pg-stand" id="wv-pg-stand" role="status" hidden></p>
<div id="wv-r" hidden><p class="hint" id="wv-r-hint">We verdelen je woning uit de gegevens hierboven. Pas de maten per kamer aan; alle oppervlakken in m².</p><div class="table-wrap"><table class="data wv-r-tabel"><thead><tr><th scope="col">Kamer</th><th scope="col">Vloer</th><th scope="col">Gevel</th><th scope="col">Ramen</th><th scope="col">Dak</th><th scope="col">Vloer op grond</th><th scope="col">Wand/vloer buren</th><th scope="col">Naar onverwarmd</th><th scope="col">°C</th><th scope="col">Verlies</th><th scope="col"><span class="sr-only">Verwijder</span></th></tr></thead><tbody id="wv-r-rijen"></tbody></table></div><div class="actions"><button type="button" class="btn ghost sm" id="wv-r-plus">Kamer toevoegen</button><button type="button" class="btn ghost sm" id="wv-r-reset">Opnieuw verdelen</button></div>
<div class="wv-r-uit" aria-live="polite">${WV_VERBERG ? '' : '<p class="big" id="wv-r-kw"></p>'}<p class="sub" id="wv-r-sub"></p>${WV_VERBERG ? '<p><a class="btn" href="#rapport" data-cta="wv_blur_kamer">Bekijk je warmteverliesberekening per kamer</a></p>' : ''}</div></div></section>
${wvKoop()}
${leadCta('hybride', 'warmteverlies')}
<section class="prose"><h2>Warmteverliesberekening laten maken: wat kost het?</h2><p>Een adviesbureau rekent voor een bestaande woning ongeveer € 130 tot € 820 inclusief btw. Het verschil zit in de aanpak: een berekening van de hele woning vanaf de bouwtekening is het goedkoopst, een berekening per ruimte met een opname bij je thuis het duurst. Die laatste heb je nodig als je vloerverwarming laat aanleggen of radiatoren per kamer wilt kiezen. Sommige installateurs maken de berekening gratis bij de offerte, andere rekenen er apart kosten voor.</p><p>Wil je eerst zelf weten welk vermogen past, of de offerte van je installateur controleren? Dan vul je hier je woning in, voor de hele woning of per kamer. Je uitkomst krijg je als rapport van € ${PRIJZEN.warmteverlies}, met het vermogen en de opbouw per kamer en per post. Dat is een indicatie op basis van je eigen invoer, geen opname bij je thuis. Laat de installateur het vermogen altijd zelf controleren.</p>
<h2>Transmissieberekening of warmteverliesberekening?</h2><p>Installateurs spreken vaak van een transmissieberekening. Ze bedoelen hetzelfde: hoeveel warmte je huis verliest op een koude dag. Strikt genomen is transmissie alleen de warmte die door gevels, ramen, dak en vloer weglekt. Een volledige warmteverliesberekening telt daar de ventilatie, de kieren en eventueel een opwarmtoeslag bij op. Deze tool rekent al die posten mee, op basis van ISSO 51.</p>
<h2>Waarom een warmteverliesberekening zo belangrijk is</h2><p>Bij een cv-ketel maakte het vermogen weinig uit: een ketel van 24 kW kan bijna elk huis warm stoken. Een warmtepomp werkt anders. Is hij te klein, dan wordt het op koude dagen niet warm en springt het elektrische element bij, en dat is duur. Is hij te groot, dan zal de warmtepomp gaan pendelen (aan/uit). Dat kost rendement en de compressor slijt sneller. Veel huiseigenaren vertrouwen op het vermogen dat de installateur kiest, zonder te weten waar dat op gebaseerd is. Met je eigen warmteverlies kun je de offerte controleren.</p>
<h2>Zo rekent deze tool</h2><p>We rekenen op basis van ISSO 51, de Nederlandse methode voor het warmteverlies van woningen. De snelle berekening doet dat voor het hele huis, de uitgebreide per kamer, met 22 °C in woonkamer, keuken en badkamer, 20 °C in slaapkamers en 15 °C bij de buren:</p><ul><li><strong>Transmissie:</strong> per gevel, raam, dak en vloer de isolatiewaarde (U-waarde) maal het oppervlak maal het temperatuurverschil, met een toeslag voor koudebruggen. De vloer telt minder mee, omdat de kruipruimte warmer is dan de buitenlucht.</li><li><strong>Ventilatie en infiltratie:</strong> de verse lucht die je huis binnenkomt via roosters, ventilatie en kieren moet ook worden opgewarmd. Balansventilatie met warmteterugwinning scheelt hier veel.</li><li><strong>Ontwerpcondities:</strong> -10 °C buiten en 20 °C binnen, tenzij je iets anders kiest.</li></ul><p>De isolatiewaarden per bouwjaar zijn typische waarden voor Nederlandse woningen. De oppervlakken schatten we uit je woonoppervlak, het aantal verdiepingen en het woningtype. Een kwart van de gevel rekenen we als raam of deur.</p>
<h2>Voorbeelden: warmteverlies per woning</h2><p>Zo komt de rekentool uit voor vijf veelvoorkomende woningen (verder standaardinstellingen):</p>${wvVbTabel()}

<h2>Hybride of all-electric?</h2><p>Een <strong>hybride warmtepomp</strong> werkt samen met je cv-ketel. Hij hoeft maar 40 tot 50% van het warmteverlies te leveren en doet dan toch het grootste deel van het jaar het werk. Een <strong>all-electric warmtepomp</strong> verwarmt alles zelf en moet bij -10 °C het hele warmteverlies leveren. Verliest je huis meer dan 40 tot 60 W per m², dan kun je beter eerst isoleren. Ook heb je radiatoren nodig die genoeg warmte geven bij lage temperatuur. Twijfel je? De <a href="/warmtepomp-keuzehulp/">keuzehulp</a> zet het op een rij, en in <a href="/hybride-of-all-electric/">hybride of all-electric</a> lees je de verschillen.</p>
<h2>Let op het vermogen in de offerte</h2><p>Fabrikanten noemen vaak het vermogen bij +7 °C buiten. Bij -10 °C levert dezelfde warmtepomp soms 30% minder. Vraag de installateur naar het vermogen bij A-10/W35 (vloerverwarming) of A-10/W45 tot W55 (radiatoren) en leg het naast je warmteverlies. Staat er geen onderbouwing van het vermogen in je offerte, vraag er dan naar. Je kunt je offerte ook checken met de <a href="/warmtepomp-offerte-check/">offertecheck</a> en je subsidie uitrekenen met de <a href="/isde-subsidie-berekenen/">ISDE-rekentool</a>.</p>
<h2>Warmteverlies verlagen: waar begin je?</h2><p>Kijk in de opbouw welke post het grootst is. Bij oudere huizen zijn dat vaak de gevels en het dak, bij huizen uit de jaren 80 en 90 de ramen en de ventilatie. Spouwmuurisolatie is meestal de goedkoopste stap, HR++ of triple glas helpt vooral bij veel raamoppervlak, en kieren dichten kost bijna niets. Elke kilowatt minder warmteverlies maakt je warmtepomp kleiner en goedkoper.</p>
${faqHtml(wvFaq)}
<details class="embed"><summary>Deel de rekentool op je site of forum</summary><label for="embed-code" class="sr-only">Code om te delen</label><textarea id="embed-code" rows="3" readonly>${esc(WV_EMBED)}</textarea></details></section>${meerBerekeningen('warmteverlies')}`,
};


// Rapportpagina na betaling (noindex): de browser haalt de stand op bij wpm-rapport en maakt het rapport met js/lib/warmteverlies.js.
export const warmteverliesRapport = {
  path: '/warmteverliesberekening/rapport/', title: 'Je warmteverliesrapport | WarmtepompenMatch', h1: 'Je warmteverliesrapport', crumb: 'Rapport', og: 'home', noindex: true, noCta: true,
  description: 'Je warmteverliesrapport van WarmtepompenMatch.',
  scripts: ['/js/warmteverlies-rapport.js'], connect: `${RAPPORT_WORKER} https://mailsync.matchteller.workers.dev`,
  body: `<div class="wvr" id="wvr" data-worker="${RAPPORT_WORKER}"><h1>Je warmteverliesrapport</h1><p class="lead" id="wvr-status">Even geduld, we halen je rapport op.</p></div>`,
};

export const gidsHub = {
  path: '/gidsen/', title: 'Gidsen over warmtepompen | WarmtepompenMatch', h1: 'Warmtepomp kiezen: alle gidsen', crumb: 'Gidsen', og: 'gidsen',
  // L7-hubregel D gold zolang de hub zelf niet wijzigde. CTA-copy 3-12 is een eigen bodywijziging: lastmod + dateModified mee.
  stamp: { updated: GIDSEN_UPD }, lastmod: GIDSEN_UPD,
  description: 'Gidsen over de kosten van een warmtepomp, de terugverdientijd, de ISDE-subsidie van 2026, hybride of all-electric, geluid en of je huis geschikt is.',
  schema: [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Warmtepomp kiezen: alle gidsen', url: SITE.domain + '/gidsen/', description: 'Gidsen over de kosten van een warmtepomp, de terugverdientijd, de ISDE-subsidie van 2026, hybride of all-electric, geluid en of je huis geschikt is.', inLanguage: 'nl-NL', dateModified: GIDSEN_UPD },
  ],
  body: `<h1>Warmtepomp kiezen: alle gidsen</h1><div class="grid cards two">${guides.map((g) => `<a class="card" href="${g.path}"><h2 class="h3">${esc(g.h1)}</h2><p>${esc(g.description)}</p><span class="more">Lees de gids →</span></a>`).join('')}<a class="card" href="/isde-subsidie-berekenen/"><h2 class="h3">ISDE-rekentool: kopen in 2026 of 2027?</h2><p>${esc(isdeTool.description)}</p><span class="more">Naar de rekentool →</span></a><a class="card" href="/warmteverliesberekening/"><h2 class="h3">Warmteverliesberekening: welk vermogen past?</h2><p>Vul je woning in en krijg je warmteverlies bij -10 °C en het vermogen dat je nodig hebt in een rapport.</p><span class="more">Naar de rekentool →</span></a>${['geluid', 'radiatoren', 'koellast'].map((k) => `<a class="card" href="${RAPPORTEN[k].pad}"><h2 class="h3">${{ geluid: 'Geluidsberekening buitenunit', radiatoren: 'Radiator vermogen berekenen', koellast: 'Koelvermogen berekenen' }[k]}</h2><p>${RAPPORTEN[k].wat}</p><span class="more">Naar de rekentool →</span></a>`).join('')}<a class="card" href="/terugverdientijd-berekenen/"><h2 class="h3">Rekenhulp: terugverdientijd berekenen</h2><p>${esc(calc.description)}</p><span class="more">Naar de rekenhulp →</span></a></div>${matchCta()}`,
};

// ---- Statisch ----
export const over = {
  path: '/over/', title: 'Over WarmtepompenMatch: wie we zijn en hoe we werken', h1: 'Over ons', crumb: 'Over ons', og: 'home', stamp: { updated: SCORE_WEG }, lastmod: SCORE_WEG,
  description: 'WarmtepompenMatch helpt huiseigenaren kiezen tussen hybride en all-electric en tussen merken. Hoe we gegevens controleren en hoe we onafhankelijk blijven.',
  schema: [{ '@context': 'https://schema.org', '@type': 'AboutPage', name: 'Over WarmtepompenMatch', about: ORG }],
  body: `<article class="prose"><h1>Over ons</h1><p class="lead">WarmtepompenMatch komt van het team achter BoekhoudMatch, VerduurzaamMatch en ShopMatch. We horen steeds dezelfde vragen: hybride of all-electric, welk merk, en wat kost het nu echt?</p>
<p>Veel informatie over warmtepompen komt van installateurs en merken die je hun eigen product willen verkopen. Wij zetten de merken naast elkaar met wat ze zelf op hun site zetten, en rekenen met de onafhankelijke cijfers van Milieu Centraal en RVO.</p>
<h2>Hoe we werken</h2><ul><li><strong>Alleen de bron.</strong> Elk checklistpunt komt van de site van het merk, elk bedrag van Milieu Centraal, RVO of het merk zelf, met link.</li><li><strong>Niets verzonnen.</strong> Staat iets niet op de site van het merk, dan staat er "niet vermeld". We plaatsen geen reviews of beoordelingen.</li><li><strong>Onafhankelijk.</strong> We installeren geen warmtepompen en verkopen niets.</li><li><strong>Partners staan bovenaan</strong> in overzichten, met de tag Official Partner. In het advies van de keuzehulp tellen ze nooit mee. Partnerlinks worden bij de knoppen vermeld.</li></ul>
<h2 id="partners">Welke partijen zijn partner?</h2><p>We verdienen aan partnerlinks. Een partner herken je aan de tag Official Partner of aan een knop met de naam van de partner. Er zijn drie soorten:</p><ul><li><strong>Merkpartner.</strong> Een partij die één merk levert of laat installeren. Bij ons is dat Groenpand voor Remeha. Daarom heeft Remeha in de vergelijkingstabel de tag Official Partner en staat Remeha in overzichten bovenaan.</li><li><strong>Offertepartners.</strong> Slimster en Huisassist brengen je in contact met installateurs voor een offerte, voor elk merk. Ze horen bij geen enkel merk. Daarom staan ze in een eigen blok en niet in de merkentabel.</li><li><strong>Energie en isolatie.</strong> Voor een energiecontract of isolatie linken we naar DELTA Energie, energiedirect, Essent, Frank Energie en Essent Isolatie.</li></ul><p>In de keuzehulp en in de checklist tellen partners nooit mee.</p>
<h2 id="dave">Hoi, ik ben Dave</h2><div class="maker"><img src="/img/dave-480.webp" srcset="/img/dave-480.webp 480w, /img/dave-800.webp 800w" sizes="(max-width: 640px) 60vw, 240px" width="480" height="600" alt="Dave van WarmtepompenMatch" loading="lazy" decoding="async"><div><p>Ik maak en onderhoud WarmtepompenMatch. Stuur je een mail, dan krijg je mij.</p><p>Een warmtepomp is een grote uitgave, en bijna iedereen die erover vertelt, wil er een verkopen. Ik verkoop ze niet en installeer ze niet. Ik zet naast elkaar wat merken en overheid zelf opschrijven, zodat jij met een rustig hoofd aan een offerte begint.</p><p>Ik hou van kort en duidelijk. Een vergelijking moet je in een paar minuten verder helpen, ook op je telefoon. Daar bekijk ik elke pagina zelf ook eerst op.</p><p>In mijn vrije tijd zit ik graag in de racesimulator.</p><p>Zie je een bedrag dat niet klopt? <a href="/contact/">Laat het me weten</a>, dan pas ik het aan.</p></div></div>
<h2 id="wie">Wie zit erachter?</h2><p>WarmtepompenMatch is onderdeel van <a href="https://matchcheck.nl/" rel="noopener">Matchcheck</a>, uit Nederland (KvK 42213411). Bij elk bedrag hoort een bron. Elk bedrag en elk checklistpunt controleren we bij de bron, en een correctie verwerken we met een nieuwe datum op de pagina. We installeren geen warmtepompen en verkopen niets. Een vraag of een fout gezien? Kijk op de <a href="/contact/">contactpagina</a>.</p>
</article>${methodBox()}<article class="prose"><h2>Wat telt de checklist?</h2><ul>${GROEPEN.map((g) => `<li><strong>${esc(g.naam)}:</strong> ${g.punten.map((k) => esc(PUNTEN[k].lang[0].toLowerCase() + PUNTEN[k].lang.slice(1))).join(', ')}.</li>`).join('')}</ul><p>"Standaard minstens 5 jaar garantie" is ja als het merk dat zonder voorwaarden geeft, deels als het alleen met een voorwaarde kan (zoals registratie of inbedrijfname door het merk) en nee als de standaardgarantie korter is. Noemt een merk een punt niet op de eigen site, dan staat er "niet vermeld". Dat levert geen punt op, net als nee. Zo kan een merk in de volgorde lager uitkomen omdat het minder openbaar maakt. In de keuzehulp tonen we alleen merken die het geadviseerde type zelf noemen (ja of deels), in dezelfde volgorde. Mist er iets? Mail ons, dan passen we het aan met bron.</p>
<p>Fout gezien? Mail naar <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>${LEADS_AAN ? `<p>Offertes vraag je aan via een offertepartner. ${SITE.name} is geen partij bij de offerte of de opdracht en ontvangt een vergoeding per aanvraag.</p>` : ''}</article>`,
};

// Installateurs (27-12): bestaande vaste prijs van Official Partner, bestellen gaat via matchcheck.nl.
const instFaq = [
  ['Wat kost Official Partner?', 'Official Partner kost € 295 per jaar voor één site, exclusief btw. Een gesponsord artikel van 12 maanden kost eenmalig € 295 exclusief btw.'],
  ['Kan ik betalen voor een beter advies in de keuzehulp?', 'Nee. De keuzehulp en de checklist volgen alleen het huis en de antwoorden van de bezoeker. Als partner sta je bovenaan in een overzicht, herkenbaar met de tag Official Partner.'],
  ['Kan ik eerst de bezoekcijfers zien?', 'Ja. Die vraag je gratis aan via het formulier op Matchcheck. Je krijgt ze voordat je betaalt.'],
  ['Moet ik een merk vertegenwoordigen?', 'Nee, maar het helpt wel. Installeer je vooral één of twee merken, dan past een plek op die merkpagina\'s het best. Zeg bij je aanvraag met welke merken en in welke regio je werkt.'],
];
export const installateurs = {
  path: '/installateurs/', title: 'Installateur? Word Official Partner | WarmtepompenMatch', h1: 'Official Partner worden als installateur', crumb: 'Voor installateurs', og: 'home', noCta: true, stamp: { updated: ADVIES27_UPD }, lastmod: ADVIES27_UPD,
  description: 'Installeer je warmtepompen? Als Official Partner sta je met logo en link bij het merk dat je plaatst. Vaste prijs van € 295 per jaar, excl. btw.',
  schema: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Official Partner worden als installateur', url: SITE.domain + '/installateurs/', inLanguage: 'nl-NL', dateModified: ADVIES27_UPD, about: ORG }, faqSchema(instFaq)],
  body: `<article class="prose"><h1>Official Partner worden als installateur</h1><p class="lead">Op WarmtepompenMatch komen huiseigenaren die een merk of een offerte aan het vergelijken zijn. Installeer jij warmtepompen, dan kun je daar staan op het moment dat ze kiezen.</p>
<p><a class="btn" href="https://matchcheck.nl/adverteren-en-samenwerken/#bestellen" data-cta="installateur_aanvraag">Official Partner aanvragen</a></p>
<h2>Wat krijg je?</h2><ul><li><strong>Een plek bij jouw merk.</strong> Je logo en een knop naar je eigen site, op de pagina van het merk dat je installeert en bovenaan in het overzicht waar je past.</li><li><strong>De tag Official Partner.</strong> Bezoekers zien dat het een betaalde plek is. Dat houdt het eerlijk.</li><li><strong>Je werkgebied erbij.</strong> Werk je in een regio, dan zetten we die bij je naam.</li></ul>
<h2>Wat kost het?</h2><p>Official Partner kost <strong>€ 295 per jaar</strong>, exclusief btw. Wil je liever een artikel over jouw werk of aanpak, dan kan een gesponsord artikel: eenmalig € 295 exclusief btw, 12 maanden online, met één link naar je site.</p>
<h2>Wat verandert er niet?</h2><p>De <a href="/warmtepomp-keuzehulp/">keuzehulp</a> en de checklist blijven onafhankelijk. Partners tellen daar niet mee. We plaatsen geen beoordelingen en beloven geen aantal aanvragen.</p>
<h2>Zo werkt het</h2><ol><li>Je vult het formulier in op Matchcheck, het bedrijf achter deze site. Kies WarmtepompenMatch en noem je merken en regio.</li><li>Je krijgt uiterlijk de volgende werkdag antwoord. Wil je eerst cijfers zien, kies dan "Eerst de cijfers ontvangen".</li><li>Je keurt de plaatsing goed voordat hij online gaat.</li></ol>
<p><a class="btn" href="https://matchcheck.nl/adverteren-en-samenwerken/#bestellen" data-cta="installateur_aanvraag">Official Partner aanvragen</a></p>
${faqHtml(instFaq)}</article>`,
};

// Contactpagina (plan 6-12, taak 5): naast de mailto een echte pagina; het formulier is dat van matchcheck.nl (zelfde postvak).
export const contact = {
  path: '/contact/', title: 'Contact | WarmtepompenMatch', h1: 'Contact', crumb: 'Contact', og: 'home', stamp: { updated: '2026-12-06' }, lastmod: '2026-12-06',
  description: 'Een vraag, een fout in een bedrag of een samenwerking? Mail WarmtepompenMatch of gebruik het contactformulier. Je krijgt binnen twee werkdagen antwoord.',
  schema: [{ '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact WarmtepompenMatch', url: SITE.domain + '/contact/', inLanguage: 'nl-NL', dateModified: '2026-12-06', about: ORG }],
  body: `<article class="prose"><h1>Contact</h1><p class="lead">Een vraag over een merk, een fout in een bedrag of een idee voor de site? Mail ons of gebruik het contactformulier. Je krijgt binnen twee werkdagen antwoord.</p>
<h2>Mail of formulier</h2><ul><li><strong>E-mail:</strong> <a href="mailto:${SITE.email}" data-cta="contact_mail">${SITE.email}</a></li><li><strong>Contactformulier:</strong> <a href="https://matchcheck.nl/contact/" rel="noopener">contactformulier van Matchcheck</a>. Kies bij "Waar gaat het over?" voor WarmtepompenMatch.</li></ul>
<h2>Fout gezien?</h2><p>Klopt een bedrag of een checklistpunt niet meer? Stuur de link van de pagina en, als je die hebt, de bron mee. Dan passen we het aan, met bron en controledatum.</p>
<h2>Advies of een offerte</h2><p>We geven geen persoonlijk installatieadvies en maken zelf geen offertes. Welk type bij je huis past, zie je in de <a href="${KEUZEHULP_HREF}">keuzehulp</a>. Hoe we vergelijken, staat op <a href="/over/">over ons</a>.</p>
<h2>Vaak snel gevonden op de site</h2><ul><li><strong>Kosten:</strong> bekijk <a href="/warmtepomp-kosten/">wat een warmtepomp kost</a>, met prijzen per type.</li><li><strong>Subsidie:</strong> reken je bedrag uit met de <a href="/isde-subsidie-berekenen/">ISDE-rekentool</a>. De aanvraag zelf doe je bij RVO.</li><li><strong>Offerte in huis?</strong> Leg de prijs en de posten langs de <a href="/warmtepomp-offerte-check/">offertecheck</a>.</li><li><strong>Offerte aangevraagd via een partner?</strong> Neem voor je afspraak of offerte contact op met die partij. Wij kunnen je aanvraag niet inzien of wijzigen.</li></ul>
<h2>Adverteren of samenwerken</h2><p>Ben je installateur? Lees wat <a href="/installateurs/">Official Partner voor installateurs</a> inhoudt en wat het kost. Voor andere partners en merken: zie <a href="https://matchcheck.nl/adverteren-en-samenwerken/" rel="noopener">adverteren en samenwerken bij Matchcheck</a>. Partners tellen nooit mee in de keuzehulp of de checklist.</p>
<p class="sub">WarmtepompenMatch is onderdeel van Matchcheck · Uit Nederland · KvK 42213411</p></article>`,
};

export const privacy = {
  path: '/privacy/', title: 'Privacy en cookies | WarmtepompenMatch', h1: 'Privacy en cookies', crumb: 'Privacy', og: 'home', lastmod: PRIVACY_UPDATED, stamp: { updated: PRIVACY_UPDATED },
  description: `Hoe WarmtepompenMatch met gegevens omgaat: geen account, antwoorden blijven in je browser${RESULTAAT_AAN ? ', tenzij je ze laat mailen' : ''}. Statistieken alleen na toestemming.`,
  // WebPage met dateModified: elke lastmod-lift vereist dateModified (les 19-11 / SEO 23-11).
  schema: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Privacy en cookies', url: SITE.domain + '/privacy/', description: `Hoe WarmtepompenMatch met gegevens omgaat: geen account, antwoorden blijven in je browser${RESULTAAT_AAN ? ', tenzij je ze laat mailen' : ''}. Statistieken alleen na toestemming.`, inLanguage: 'nl-NL', dateModified: PRIVACY_UPDATED }],
  body: `<article class="prose"><h1>Privacy en cookies</h1>
<p>Vragen? Mail naar <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
<h2>Wie is verantwoordelijk?</h2><p>Verantwoordelijk voor de verwerking van persoonsgegevens op deze site: ${SITE.name}, <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
<h2>Welke gegevens?</h2><p>Je antwoorden in de keuzehulp en de rekenhulp blijven in je browser. We slaan ze niet op en sturen ze nergens heen${RESULTAAT_AAN ? ', behalve als je zelf vraagt om je <a href="#resultaatmail">resultaat per e-mail</a>' : ''}. Alleen een <a href="#plattegrond">plattegrond</a> die je zelf uploadt, gaat naar een AI-model om hem te lezen. We vragen daarbij geen naam, e-mailadres of andere persoonsgegevens. Die hebben we alleen nodig als je ${RESULTAAT_AAN ? 'je resultaat laat mailen (alleen je e-mailadres) of ' : ''}een betaald <a href="#rapport">rapport</a> bestelt.</p>
${GA_ID ? `<h2 id="cookies">Cookies en statistieken</h2><p>We gebruiken geen advertentiecookies. Statistieken met Google Analytics zetten we alleen aan als je in de cookiemelding op "Accepteren" klikt. Kies je "Alleen essentieel", dan laden we Google Analytics niet en gaat er niets naar Google.</p>
<p>Geef je toestemming, dan plaatst Google Analytics cookies (zoals <code>_ga</code>) en meten we welke pagina's bezocht worden en op welke knoppen en links wordt geklikt. Google Analytics 4 slaat geen IP-adressen op. We gebruiken de gegevens alleen voor statistieken (zie <a href="#bewaren">bewaartermijnen</a>). Google verwerkt de gegevens als verwerker; zie het <a href="https://policies.google.com/privacy" rel="noopener">privacybeleid van Google</a>.</p>
<p>Je keuze bewaren we 12 maanden in je browser: in lokale opslag (<code>${CONSENT_KEY}</code>) en in een cookie van deze site met dezelfde naam. De cookie geldt alleen via https (Secure), met SameSite=Lax en pad /. Je kunt je keuze altijd wijzigen via <a href="/privacy/#cookies" data-consent-open>Cookie-instellingen</a> (ook onderaan elke pagina). Kies je daarna "Alleen essentieel", dan stoppen we Google Analytics en wissen we de <code>_ga</code>-cookies.</p>
<h3>Welke cookies en opslag?</h3>${cookieTabel(GA_ID, CONSENT_KEY)}` : '<h2 id="cookies">Cookies en statistieken</h2><p>We plaatsen geen cookies: geen advertentiecookies en geen statistiekcookies. Zetten we later statistieken aan, dan vragen we eerst je toestemming in een cookiemelding en passen we deze pagina aan.</p>'}
<h2>Links naar merken</h2><p>Klik je door naar een merk, dan geldt de privacyverklaring van dat merk.</p>
${partnerNetwerk(SITE.name, { ...PARTNERLINKS, groenpand: GROENPAND_TT_URL, huisassist: HUISASSIST_URL, essentisolatie: ESSENT_ISOLATIE_URL, energiedirect: ENERGIEDIRECT_URL, frankenergie: FRANK_ENERGIE_URL })}
${privacyOffertes()}
${RAPPORT_OPEN ? rapportPrivacy() : ''}
${RESULTAAT_AAN ? resultaatPrivacy() : ''}
${grondslag()}
${doorgifte()}
${bewaartermijnen(14)}
<h2 id="offertecheck">Offertecheck met AI</h2><p>In de <a href="/warmtepomp-offerte-check/">offertecheck</a> kun je de tekst van een offerte plakken. Het prijsoordeel en de subsidie rekent je browser uit. Druk je op de knop, dan halen we eerst e-mailadressen, telefoonnummers, IBAN, postcode en straat met huisnummer uit de tekst, en sturen we de rest naar een AI-taalmodel van Cloudflare (Workers AI) om hem uit te lezen. We slaan de tekst en de uitkomst niet op. Cloudflare bewaart de tekst niet en gebruikt hem niet voor training. Tegen misbruik tellen we per dag hoe vaak een versleuteld IP-adres de check gebruikt; die teller verloopt na 24 uur.</p>
<h2 id="plattegrond">Plattegrond lezen met AI</h2><p>In de <a href="/warmteverliesberekening/">warmteverliesberekening</a> kun je een plattegrond uploaden. Je browser verkleint de afbeelding en stuurt hem naar een AI-model van Cloudflare (Workers AI), dat de kamers en maten leest. We slaan de afbeelding en de uitkomst niet op. Cloudflare bewaart de afbeelding niet en gebruikt hem niet voor training. Staat er een naam of adres op je tekening, knip dat er dan eerst af. Tegen misbruik tellen we per dag hoe vaak een versleuteld IP-adres dit gebruikt; die teller verloopt na 24 uur.</p>
<h2>Hosting</h2><p>De site draait op GitHub Pages. GitHub verwerkt technische gegevens zoals je IP-adres om de site te leveren (zie het <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">privacybeleid van GitHub</a>).</p>
${rechten(SITE.email)}</article>`,
};

// Link-in-bio voor Instagram/Facebook (proef social 9-12): noindex, niet in sitemap.
export const links = {
  path: '/links/', title: 'Links | WarmtepompenMatch', h1: 'Uit onze posts', crumb: 'Links', og: 'home', noindex: true, scripts: ['/js/links.js'],
  description: 'Alle artikelen en rekentools uit onze posts op Facebook en Instagram, nieuwste bovenaan.',
  body: `<article class="prose"><h1>Uit onze posts</h1><p class="lead">Hier vind je alles waar we het over hebben op Facebook en Instagram. De nieuwste staat bovenaan.</p><p><a class="btn" href="${KEUZEHULP_HREF}" data-cta="links_keuzehulp">${KEUZEHULP_KNOP}</a></p></article>
<div class="grid cards two">${SOCIAL_POSTS.map((x) => `<a class="card" data-d="${x.d}" href="${x.h}"><h2 class="h3">${esc(x.k)}</h2><p>${esc(x.s)}</p><span class="more">Lees verder →</span></a>`).join('')}</div>`,
};

export const notfound = {
  path: '/404.html', title: 'Pagina niet gevonden | WarmtepompenMatch', h1: 'Niet gevonden', noindex: true, og: 'home',
  description: 'Deze pagina bestaat niet.',
  body: `<div class="notfound"><h1>Deze pagina bestaat niet</h1><div class="actions"><a class="btn" href="${KEUZEHULP_HREF}">${KEUZEHULP_KNOP}</a><a class="btn ghost" href="/merken/">Alle merken</a><a class="btn ghost" href="/">Homepage</a></div></div>`,
};

// Algemene voorwaarden (21-12, Dave: warmteverliesberekening is een indicatie). Noindex; verkopergegevens (adres) haalt de pagina
// bij wpm-rapport /verkoper (D1 instelling.factuur_verkoper), zodat het adres niet in deze publieke repo staat.
export const VOORWAARDEN_UPD = '2026-12-28';
export const voorwaarden = {
  path: '/voorwaarden/', title: 'Algemene voorwaarden | WarmtepompenMatch', h1: 'Algemene voorwaarden', crumb: 'Voorwaarden', og: 'home', noindex: true, noCta: true,
  description: 'Algemene voorwaarden van WarmtepompenMatch voor de rapporten: een indicatieve berekening, levering, herroeping en aansprakelijkheid.',
  stamp: { updated: VOORWAARDEN_UPD }, lastmod: VOORWAARDEN_UPD,
  scripts: ['/js/voorwaarden.js'], connect: RAPPORT_WORKER,
  body: `<article class="prose"><h1>Algemene voorwaarden</h1><p class="lead">Deze voorwaarden gelden voor de rapporten die je op WarmtepompenMatch koopt: warmteverlies, geluid, radiatoren en koellast. Het invullen van de rekentools en de rest van de site gebruik je zonder account en zonder kosten.</p>
<p class="sub">Versie 5, 28 december 2026. <a href="/voorwaarden/algemene-voorwaarden-warmtepompenmatch.pdf">Download als PDF</a></p>
<h2>1. Wie wij zijn</h2><p>WarmtepompenMatch is een handelsnaam van Matchcheck, ingeschreven bij de Kamer van Koophandel onder nummer 42213411. <span id="vw-adres">Ons vestigingsadres staat op warmtepompenmatch.nl/voorwaarden/ en op de factuur.</span> Je bereikt ons via <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
<h2>2. Begrippen</h2><ul><li><strong>Rapport:</strong> het warmteverliesrapport, geluidsrapport, radiatorenrapport of koellastrapport als digitale inhoud (webpagina die je als PDF bewaart of print), met factuur.</li><li><strong>Pakket:</strong> de vier rapporten samen in één bestelling, voor één woning.</li><li><strong>Koper:</strong> wie het rapport bestelt. Dat is een <strong>consument</strong> (je koopt als privépersoon) of een <strong>zakelijke koper</strong> (je koopt voor een bedrijf of beroep).</li><li><strong>Invoer:</strong> de gegevens over je woning die je zelf in de rekentool invult.</li></ul>
<h2>3. Toepasselijkheid</h2><p>Deze voorwaarden gelden voor elke bestelling van een rapport. Voorwaarden van een zakelijke koper gelden niet, ook niet als die naar ons zijn verwezen. Bij een consument gaan dwingende regels uit de wet altijd voor.</p>
<h2>4. Wat het rapport wel en niet is</h2><ol><li>Het rapport is een <strong>indicatieve berekening</strong>: van het warmteverlies en het vermogen dat een warmtepomp ongeveer nodig heeft, van het geluid van een buitenunit, van het vermogen van je radiatoren of van de koellast. Het is bedoeld als hulpmiddel bij je oriëntatie en om offertes te vergelijken.</li><li>De berekening van het warmteverlies (ook in het radiatorenrapport) volgt de rekenmethode <strong>op basis van ISSO 51</strong> (transmissie, ventilatie, infiltratie en opwarmtoeslag bij -10 °C buiten). Het rapport is geen gecertificeerde of door ISSO goedgekeurde berekening en geen volledige ISSO 51-berekening door een erkend adviseur. Niet elke tabelwaarde of correctiefactor uit de publicatie wordt overgenomen.</li><li>Het geluidsrapport is <strong>niet de officiële berekening</strong> volgens bijlage XVII van de Omgevingsregeling en geen bewijs dat je buitenunit aan het Besluit bouwwerken leefomgeving voldoet. Het is ook geen vergunning en geen garantie dat je gemeente akkoord gaat of dat je buren geen last krijgen. Het koellastrapport is geen berekening volgens NEN 5067.</li><li>We meten niets op in je woning. Oppervlakken, isolatiewaarden, ventilatie en luchtdichtheid zijn schattingen op basis van je invoer, het bouwjaar en gangbare standaardwaarden. Wijkt je woning daarvan af, dan wijkt de uitkomst ook af.</li><li>Het rapport vervangt niet de berekening, het advies of de verantwoordelijkheid van je installateur. Laat de installateur het vermogen, de afgiftesystemen en de plek van de buitenunit altijd zelf controleren voordat je een warmtepomp koopt. Het rapport is niet geschikt als bewijsstuk voor een subsidie, vergunning, energielabel of keuring.</li><li>Jij bent verantwoordelijk voor de juistheid en volledigheid van je invoer.</li></ol>
<h2>5. Bestellen en prijs</h2><ol><li>De overeenkomst komt tot stand zodra je de bestelling afrondt en de betaling geslaagd is.</li><li>Het warmteverliesrapport kost € ${PRIJZEN.warmteverlies}, het geluidsrapport € ${PRIJZEN.geluid}, het radiatorenrapport € ${PRIJZEN.radiatoren} en het koellastrapport € ${PRIJZEN.koellast}. Het pakket van vier kost € ${PRIJZEN.pakket}. Alle prijzen zijn inclusief 21% btw. Heeft een zakelijke koper een geldig btw-nummer uit een ander EU-land, dan wordt de btw verlegd en betaal je het bedrag zonder btw.</li><li>Zakelijke kopers kunnen hun eigen logo op het rapport laten zetten voor € 5 inclusief btw (€ 4,13 exclusief btw) extra per bestelling. Je verklaart dat je het logo mag gebruiken.</li><li>Een kennelijke fout in prijs of omschrijving bindt ons niet.</li></ol>
<h2>6. Betalen</h2><p>Je betaalt vooraf via Mollie, met de betaalmethoden die op de betaalpagina staan. Je krijgt een factuur op je naam of op naam van je bedrijf.</p>
<h2>7. Levering</h2><ol><li>Na de betaling zie je het rapport direct op je scherm en kun je het als PDF opslaan of printen. We mailen je ook de link naar je rapport en factuur. De link blijft minstens twaalf maanden werken. Bewaar je PDF zelf.</li><li>Bij een pakket krijg je direct het eerste rapport. De andere drie maak je zelf met de rekentools, via de links bij je eerste rapport. Dat kan tot twaalf maanden na de betaling en tot vijf keer per rapport.</li><li>Als consument heb je wettelijke garantie: het rapport moet zijn wat we hebben afgesproken. Werkt de link niet of zit er een fout van ons in het rapport, mail ons dan. We herstellen dat kosteloos. Lukt dat niet binnen een redelijke tijd, dan heb je recht op korting of op je geld terug, zoals de wet dat regelt.</li></ol>
<h2>8. Herroepingsrecht</h2><ol><li>Het rapport is digitale inhoud die niet op een fysieke drager wordt geleverd. Als consument heb je in principe 14 dagen bedenktijd. Die vervalt zodra de levering begint, als je daar vooraf uitdrukkelijk mee hebt ingestemd en hebt verklaard dat je daarmee je herroepingsrecht verliest (artikel 6:230p, onder g, BW). Dat doe je met het vinkje bij de bestelling. Je krijgt daarvan een bevestiging per e-mail. Bij een pakket begint de levering met het eerste rapport.</li><li>Zonder dat vinkje kun je niet bestellen, omdat we het rapport direct na de betaling leveren.</li><li>Heb je als consument het pakket gekocht en binnen 14 dagen na je bestelling spijt? Mail ons dan. Voor elk rapport uit het pakket dat je nog niet hebt gemaakt, betalen we binnen 14 dagen na je mail een kwart van de pakketprijs terug.</li><li>Zakelijke kopers hebben geen herroepingsrecht.</li></ol>
<h2>9. Aansprakelijkheid</h2><ol><li>Het rapport is een indicatie (artikel 4). Beslis daarom niet alleen op basis van het rapport over de keuze, het vermogen, de plaats, de aanschaf of de installatie van een warmtepomp, airco, radiatoren of isolatie. Voor een uitkomst die niet klopt door onjuiste of onvolledige invoer zijn we niet verantwoordelijk.</li><li>Ben je consument, dan gelden voor onze aansprakelijkheid de gewone regels uit de wet.</li><li>Ben je zakelijke koper, dan is onze aansprakelijkheid beperkt tot het bedrag dat je voor het rapport hebt betaald. We zijn dan niet aansprakelijk voor indirecte schade, zoals gevolgschade, gederfde winst of gemiste besparing, en niet voor schade door beslissingen op basis van het rapport. Je vordering vervalt als je de schade niet binnen een jaar nadat je die ontdekte bij ons meldt.</li><li>De beperkingen voor zakelijke kopers gelden niet bij opzet of bewuste roekeloosheid van ons.</li></ol>
<h2>10. Klachten</h2><p>Een klacht mail je naar <a href="mailto:${SITE.email}">${SITE.email}</a>, met je factuurnummer. We reageren binnen 14 dagen. Komen we er samen niet uit, dan kun je als consument naar de bevoegde rechter.</p>
<h2>11. Gebruik van het rapport</h2><p>Het rapport is voor je eigen gebruik: voor jezelf, je huisgenoten en de installateurs of adviseurs die je om een offerte vraagt. Een zakelijke koper mag het rapport, ook met eigen logo, geven aan de klant voor wie het is gemaakt. Los doorverkopen of aanbieden als eigen rekentool mag niet. De rekentool, teksten en opmaak blijven van ons.</p>
<h2>12. Privacy</h2><p>We gebruiken je naam, e-mailadres, bedrijfsgegevens, logo, betaalgegevens en invoer alleen om het rapport te leveren, te factureren en onze boekhouding te bewaren (7 jaar, wettelijke plicht). Meer staat in <a href="/privacy/">privacy en cookies</a>.</p>
<h2>13. Recht en geschillen</h2><p>Op deze voorwaarden en elke overeenkomst is Nederlands recht van toepassing. Geschillen gaan naar de bevoegde rechter in Nederland. Als consument houd je de bescherming van de dwingende regels van het land waar je woont.</p>
<h2>14. Wijzigingen</h2><p>We kunnen deze voorwaarden aanpassen. Voor je bestelling geldt de versie die gold op het moment van bestellen.</p>
</article>`,
};
