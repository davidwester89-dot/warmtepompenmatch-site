// Aanvullende AVG-blokken voor /privacy/ (audit beveiliging & juridisch 20-10-2026, punt A.6 / F1).
// Alleen vaststaande feiten: cookielooptijd uit consent.js (cookie_expires), GA4-bewaartermijn uit de property-instelling.
// "Wie is verantwoordelijk?" staat hier bewust NIET in: dat volgt na het KvK-besluit.
import { RESULTAAT_AAN } from './lib/vervolg.js';
export const PRIVACY_UPDATED = '2026-12-27';

const NETWERKEN = [
  { re: /(^|\.)pxf\.io$|impact\.com$/, naam: 'Impact', privacy: 'https://impact.com/privacy-policy/' },
  // Daisycon-tracking, media 445224: glp8.net (Huisassist 22344, Essent Isolatie 19832),
  // jf79.net (Frank Energie 16978), lt45.net (energiedirect 924), plus oudere hosts.
  { re: /(^|\.)glp8\.net$|(^|\.)jf79\.net$|(^|\.)lt45\.net$|(^|\.)partners\.nextenergy\.nl$|ds1\.nl$|daisycon\./, naam: 'Daisycon', privacy: 'https://daisycon.com/en/legal-information/privacy-policy/' },
  // Groenpand-trackinglink (analytics.groenpand.nl, TT-campagne 40779) en standaard TradeTracker-hosts.
  { re: /(^|\.)analytics\.groenpand\.nl$|(^|\.)tradetracker\.net$|(^|\.)tradetracker\.com$/, naam: 'TradeTracker', privacy: 'https://tradetracker.com/nl/privacy-policy/' },
];

/** Privacybeleid van de netwerken (geen affiliate-links; tests laten deze URL's toe). */
export const NETWERK_PRIVACY = NETWERKEN.map((n) => n.privacy);

/** Welke affiliatenetwerken zitten achter de huidige partnerlinks? Onbekend netwerk = bouwfout, zodat de tekst nooit achterloopt. */
export function netwerkenVan(partnerlinks) {
  const uit = [];
  for (const url of Object.values(partnerlinks || {})) {
    const host = new URL(url).hostname;
    const n = NETWERKEN.find((x) => x.re.test(host));
    if (!n) throw new Error(`Onbekend affiliatenetwerk voor ${host}: vul privacy-avg.mjs aan`);
    if (!uit.includes(n)) uit.push(n);
  }
  return uit;
}

/** Cookietabel. storageKey = sleutel van de cookiekeuze (localStorage én first-party cookie, consent.js). */
export function cookieTabel(gaId, storageKey) {
  return `<div class="tbl table-wrap" tabindex="0" role="region" aria-label="Tabel: cookies en opslag"><table><thead><tr><th scope="col">Naam</th><th scope="col">Van</th><th scope="col">Waarvoor</th><th scope="col">Looptijd</th></tr></thead><tbody>
<tr><td><code>_ga</code></td><td>Google Analytics, alleen na toestemming</td><td>Herkent je browser met een willekeurig nummer, zodat we bezoekers kunnen tellen</td><td>365 dagen, verlengd bij elk bezoek</td></tr>
<tr><td><code>_ga_${gaId.replace(/^G-/, '')}</code></td><td>Google Analytics, alleen na toestemming</td><td>Houdt je bezoek (sessie) bij</td><td>365 dagen, verlengd bij elk bezoek</td></tr>
<tr><td><code>${storageKey}</code> (cookie en lokale opslag)</td><td>Deze site</td><td>Onthoudt of je statistieken hebt geaccepteerd of alleen essentieel hebt gekozen</td><td>12 maanden</td></tr>
</tbody></table></div>`;
}

/** Uitleg bij partnerlinks. Alleen netwerken waarvan een URL in partnerlinks staat. Geen verzonnen cookies. */
export function partnerNetwerk(siteNaam, partnerlinks) {
  const nw = netwerkenVan(partnerlinks);
  if (!nw.length) return `<p>Op dit moment staan er geen partnerlinks op deze site. Komen die er, dan worden ze bij de knoppen vermeld en noemen we hier het affiliatenetwerk.</p>`;
  const lijst = nw.map((n) => `<a href="${n.privacy}" rel="noopener">${n.naam}</a>`).join(' en ');
  const namen = nw.map((n) => n.naam).join(' en ');
  const viaNet = nw.length === 1 ? `het affiliatenetwerk ${namen}` : `de affiliatenetwerken ${namen}`;
  let html = `<p>Sommige knoppen zijn partnerlinks. Die herken je aan de tag Official Partner; de link heeft rel="sponsored nofollow noopener". Klik je daarop en sluit je bijvoorbeeld een offerte of een overeenkomst af, dan kunnen wij daardoor een vergoeding krijgen. Dat kost jou niets extra en verandert het advies van de keuzehulp niet. In overzichten staan partners bovenaan, met de tag Official Partner. De klik loopt via ${viaNet}; zie het privacybeleid van ${lijst}.</p>`;
  const urls = Object.values(partnerlinks || {});
  if (urls.some((u) => /analytics\.groenpand\.nl/i.test(u))) {
    html += `<p>Een deel van die partnerlinks gaat naar Groenpand (installateur van Remeha) via TradeTracker. Een klik gaat eerst naar analytics.groenpand.nl en komt daarna terecht op groenpand.nl (met utm_campaign=tradetracker). ${siteNaam} zet zelf geen cookies bij die klik.</p>`;
  }
  // Volgorde: bestaande Huisassist, daarna Essent Isolatie (zelfde host), daarna energiepartners op naam.
  const daisy = [];
  if (urls.some((u) => /glp8\.net/i.test(u) && /(?:^|[?&])si=22344(?:&|$)/.test(u))) daisy.push('Huisassist (glp8.net)');
  if (urls.some((u) => /glp8\.net/i.test(u) && /(?:^|[?&])si=19832(?:&|$)/.test(u))) daisy.push('Essent Isolatie (glp8.net)');
  if (urls.some((u) => /lt45\.net/i.test(u))) daisy.push('energiedirect (lt45.net)');
  if (urls.some((u) => /jf79\.net/i.test(u))) daisy.push('Frank Energie (jf79.net)');
  if (daisy.length) {
    const wie = daisy.length === 1 ? daisy[0] : `${daisy.slice(0, -1).join(', ')} en ${daisy[daisy.length - 1]}`;
    html += `<p>Een deel van die partnerlinks gaat via Daisycon: ${wie}. ${siteNaam} zet zelf geen cookies bij die klik. Over cookies van Daisycon of die adverteerders zijn ons geen looptijden bekend.</p>`;
  }
  return html;
}

export function grondslag() {
  return `<h2>Op welke grond?</h2><ul>
<li><strong>Statistieken (Google Analytics):</strong> alleen met je toestemming (artikel 6 lid 1 sub a AVG). Ook voor het plaatsen van de cookies vragen we toestemming (artikel 11.7a Telecommunicatiewet).</li>
<li><strong>Klik- en bezoekteller:</strong> we meten anoniem hoe vaak een pagina bekeken wordt, op welke links en knoppen geklikt wordt, hoe ver er gescrold wordt en hoeveel seconden er actief gelezen wordt: alleen de datum, de pagina, de tekst en het doel van de link of knop, de soort bron (bijvoorbeeld Google), het soort apparaat en een willekeurige code die alleen in dit tabblad bestaat (sessionStorage) en verdwijnt zodra je het sluit. Zonder cookies, zonder naam en zonder IP-adres, dus ook zonder toestemming. We bewaren dit maximaal 13 maanden. Grond: gerechtvaardigd belang (artikel 6 lid 1 sub f AVG), namelijk weten welke vergelijkingen bezoekers echt verder helpen. De telling loopt via Cloudflare. Cloudflare ziet technisch je IP-adres om het verzoek af te handelen, maar wij ontvangen en bewaren het niet.</li>
<li><strong>E-mail aan ons:</strong> we gebruiken je bericht en e-mailadres om je vraag te beantwoorden. Dat is ons gerechtvaardigd belang (artikel 6 lid 1 sub f AVG).</li>
<li><strong>Hosting:</strong> technische gegevens zoals je IP-adres zijn nodig om de site veilig te leveren. Ook dat is gerechtvaardigd belang (artikel 6 lid 1 sub f AVG).</li></ul>`;
}

/** Betaald warmteverliesrapport (keuze Dave 24-12). Velden en opslag volgens worker/rapport/wpm-rapport.js, termijn volgens /voorwaarden/ art. 12. */
export function rapportPrivacy() {
  return `<h2 id="rapport">Rapporten bestellen</h2><p>Het invullen van de rekentools voor <a href="/warmteverliesberekening/">warmteverlies</a>, <a href="/geluidsberekening-warmtepomp/">geluid</a>, <a href="/radiator-vermogen-berekenen/">radiatoren</a> en <a href="/koelvermogen-berekenen/">koelvermogen</a> gebeurt in je browser. Bestel je een rapport, dan slaan we op wat je over je woning hebt ingevuld, je naam, je e-mailadres en de gegevens van je betaling. Reken je af als bedrijf, dan bewaren we ook je bedrijfsnaam, adres en btw-nummer, en je logo als je dat op het rapport laat zetten. Een btw-nummer uit een ander EU-land controleren we bij VIES, de controledienst van de Europese Commissie.</p>
<p>We gebruiken deze gegevens om het rapport te leveren en je bestelling af te handelen (uitvoering van de overeenkomst, artikel 6 lid 1 sub b AVG) en voor de factuur en onze boekhouding (wettelijke plicht, artikel 6 lid 1 sub c AVG). Voor de boekhouding bewaren we ze 7 jaar. De bestelling staat in een database bij Cloudflare. Na de betaling mailen we je een bevestiging; onze e-mail loopt via STRATO. Betalen gaat via Mollie; zie het <a href="https://www.mollie.com/nl/privacy" rel="noopener">privacybeleid van Mollie</a>.</p>`;
}

/** Resultaat per e-mail (27-12). Velden en termijnen volgens worker/wpm-resultaat.js. */
export function resultaatPrivacy() {
  return `<h2 id="resultaatmail">Resultaat per e-mail</h2><p>Laat je je advies uit de keuzehulp of de uitkomst van de offertecheck mailen, dan gebruiken we je e-mailadres om die ene mail te sturen. Je antwoorden gaan mee om de mail en de PDF te maken. We bewaren je e-mailadres en je antwoorden daarna niet in onze database en zetten je niet op een mailinglijst. De verstuurde mail loopt via STRATO. Tegen misbruik tellen we met een versleutelde code hoe vaak een adres dit op een dag gebruikt. Die code wissen we binnen drie dagen.</p>
<p>Alleen als je het vakje voor de herinnering aanvinkt, bewaren we je e-mailadres en de link naar je resultaat twee weken. Je krijgt dan één mail en daarna wissen we beide. Eerder stoppen kan met de link in de eerste mail. Grond: je verzoek (artikel 6 lid 1 sub b AVG) en voor de herinnering je toestemming (artikel 6 lid 1 sub a AVG). De database staat bij Cloudflare.</p>`;
}

export function doorgifte() {
  return `<h2>Gegevens buiten de EU</h2><p>Google (Google Analytics), GitHub (hosting) en Cloudflare (klik- en bezoekteller${RESULTAAT_AAN ? ', resultaat per e-mail' : ''} en bestellingen van het rapport) kunnen gegevens verwerken in de Verenigde Staten. Google LLC, GitHub, Inc. en Cloudflare, Inc. doen mee aan het EU-US Data Privacy Framework. De Europese Commissie heeft besloten dat gegevens bij deelnemende bedrijven voldoende beschermd zijn (<a href="https://eur-lex.europa.eu/eli/dec_impl/2023/1795/oj" rel="noopener">besluit (EU) 2023/1795</a>). Je kunt de deelnemers opzoeken in de <a href="https://www.dataprivacyframework.gov/list" rel="noopener">DPF-lijst</a>.</p>`;
}

/** eventMaanden: GA4-instelling "Bewaring van gebeurtenisgegevens" van deze property. */
export function bewaartermijnen(eventMaanden) {
  return `<h2 id="bewaren">Bewaartermijnen</h2><ul>
<li><strong>Google Analytics:</strong> gegevens over bezoeken en klikken bewaart Google ${eventMaanden} maanden, gegevens op gebruikersniveau maximaal 14 maanden. Daarna worden ze automatisch verwijderd. Totalen in rapporten, zonder gegevens per bezoeker, blijven bestaan.</li>
<li><strong>Cookies:</strong> zie de tabel hierboven.</li>
<li><strong>Bestelling van een rapport:</strong> 7 jaar, voor onze boekhouding.</li>
${RESULTAAT_AAN ? '<li><strong>Resultaat per e-mail:</strong> je adres niet, of twee weken als je om een herinnering vraagt.</li>\n' : ''}<li><strong>E-mail:</strong> zolang nodig is om je vraag te beantwoorden.</li></ul>`;
}

export function rechten(email) {
  return `<h2>Je rechten</h2><p>Je hebt recht op inzage, correctie, verwijdering, beperking van de verwerking, bezwaar en overdraagbaarheid van je gegevens. Gaf je toestemming voor statistieken, dan kun je die altijd intrekken via <a href="/privacy/#cookies" data-consent-open>Cookie-instellingen</a>. Dat geldt vanaf dat moment.</p>
<p>We hebben zelf weinig gegevens die naar jou te herleiden zijn: statistieken hangen aan een willekeurig nummer in je browser, niet aan je naam. Een verzoek stuur je naar <a href="mailto:${email}">${email}</a>. We reageren binnen een maand. Een klacht kun je indienen bij de Autoriteit Persoonsgegevens.</p>`;
}
