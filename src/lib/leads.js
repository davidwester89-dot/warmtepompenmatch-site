// Offertemodule WarmtepompenMatch (overgenomen van VerduurzaamMatch, branch leadtest-offerte, aangepast naar één categorie).
// Regels:
// - LEADPARTNERS: alleen goedgekeurde partners. Leeg = geen offertepagina, geen offerteknoppen, geen formulieren.
//   Sinds 3-12-2026: Slimster (partnerovereenkomst 3-12, €20 per netto aanvraag, exclusief per aanvraag, max. 4 installateurs).
// - Elke aanvraag gaat naar precies één partner.
// - Contactgegevens vult de bezoeker in het formulier van de partner in (iframe of doorverwijzing). Wij ontvangen en bewaren ze niet.
// - De keuzehulp (match.js) en de checklist lezen dit bestand NOOIT: offertepartners hebben geen invloed op advies, score of volgorde.
// - Naar Analytics gaan alleen type, termijn en partner-id. Nooit postcode of andere invoer.

export const CATEGORIEEN = {
  hybride: { naam: 'Hybride warmtepomp', kort: 'naast je cv-ketel', maatregelen: ['hybride'], gids: '/hybride-of-all-electric/' },
  allelectric: { naam: 'All-electric warmtepomp', kort: 'volledig van het gas af', maatregelen: ['allelectric', 'bodem'], gids: '/hybride-of-all-electric/' },
};
export const WANNEER = { direct: 'Binnen 3 maanden', half: 'Over 3 tot 6 maanden', later: 'Later dan 6 maanden', orienteren: 'Ik oriënteer me nog' };
export const POSTCODE_RE = /^[1-9][0-9]{3} ?[A-Za-z]{2}$/;

/**
 * Goedgekeurde offertepartners. Volgorde = voorkeur per categorie.
 * type 'iframe': formulier van de partner op onze pagina (url + origin verplicht; prefill: ons veld -> hun parameter).
 * type 'redirect': trackinglink naar het formulier op de site van de partner.
 * type 'embed': script van de partner dat het formulier in een container zet (script = https-url, origins = https-origins voor de CSP,
 *   product = productcode van de partner). Laadt pas na het toestemmingsvinkje en een klik.
 * Voorbeeld (pas invullen na goedkeuring en akkoord):
 * quatt: { naam: 'Quatt', type: 'redirect', url: 'https://…', privacy: 'https://www.quatt.io/privacy', voor: ['hybride', 'allelectric'], max: 1 },
 */
export const LEADPARTNERS = {
  slimster: {
    naam: 'Slimster', type: 'embed',
    script: 'https://slimster.nl/embed/01a23ca8-7bd6-800f-813b-233c7179ae26/embed.js',
    origins: ['https://slimster.nl', 'https://*.slimster.nl'],
    product: 'HeatPump',
    privacy: 'https://slimster.nl/over/privacy-en-cookiebeleid/',
    voor: ['hybride', 'allelectric'], max: 4,
  },
};

/** Alleen voor een preview-build (LEADS_PREVIEW=1): nepformulier dat niets verstuurt of bewaart. */
export const VOORBEELD = {
  voorbeeld: { naam: 'Voorbeeldpartner', type: 'voorbeeld', privacy: '/privacy/#offertes', voor: Object.keys(CATEGORIEEN), max: 4 },
};

export function actievePartners({ preview = false, partners = LEADPARTNERS } = {}) {
  const p = Object.keys(partners).length ? partners : preview ? VOORBEELD : {};
  for (const [id, x] of Object.entries(p)) {
    if (!x.naam || !Array.isArray(x.voor) || !x.voor.every((c) => c in CATEGORIEEN)) throw new Error(`Leadpartner ${id}: naam/voor ongeldig`);
    if (x.type === 'iframe' && !(/^https:\/\//.test(x.url) && /^https:\/\/[^/]+$/.test(x.origin) && x.url.startsWith(x.origin))) throw new Error(`Leadpartner ${id}: iframe vraagt https-url binnen origin`);
    if (x.type === 'redirect' && !/^https:\/\//.test(x.url)) throw new Error(`Leadpartner ${id}: redirect vraagt https-url`);
    if (x.type === 'embed' && !(/^https:\/\/[^/]+\/.+\.js$/.test(x.script) && Array.isArray(x.origins) && x.origins.length && x.origins.every((o) => /^https:\/\/(\*\.)?[a-z0-9.-]+$/.test(o)) && x.origins.some((o) => x.script.startsWith(o + '/')) && /^[A-Za-z]+$/.test(x.product || ''))) throw new Error(`Leadpartner ${id}: embed vraagt https-script binnen origins en een product`);
    if (!['iframe', 'redirect', 'embed', 'voorbeeld'].includes(x.type)) throw new Error(`Leadpartner ${id}: onbekend type ${x.type}`);
  }
  return p;
}

/** Per categorie precies één partner: de eerste in de lijst. */
export function routing(partners) {
  const r = {};
  for (const [id, x] of Object.entries(partners)) for (const c of x.voor) if (!r[c]) r[c] = id;
  return r;
}

export const categorieVan = (type) => Object.keys(CATEGORIEEN).find((c) => CATEGORIEEN[c].maatregelen.includes(type)) || null;

export function valideer(a, woningen, bouwjaren) {
  const fout = {};
  if (!(a.maatregel in CATEGORIEEN)) fout.maatregel = 'Kies een type warmtepomp.';
  if (!POSTCODE_RE.test(String(a.postcode || '').trim())) fout.postcode = 'Vul een postcode in zoals 1234 AB.';
  if (!(a.woning in woningen)) fout.woning = 'Kies je woningtype.';
  if (!(a.bouwjaar in bouwjaren)) fout.bouwjaar = 'Kies het bouwjaar.';
  if (!(a.wanneer in WANNEER)) fout.wanneer = 'Kies wanneer je wilt beginnen.';
  return fout;
}

export const normPostcode = (s) => String(s || '').trim().toUpperCase().replace(/^(\d{4}) ?([A-Z]{2})$/, '$1 $2');

/** Iframe-URL met alleen de velden die de partner wil (prefill) en een sub-id. Geen contactgegevens. */
export function iframeUrl(partner, a, subid = 'wpm') {
  const u = new URL(partner.url);
  for (const [ons, hun] of Object.entries(partner.prefill || {})) {
    if (!['maatregel', 'postcode', 'woning', 'bouwjaar', 'wanneer'].includes(ons)) continue;
    const v = ons === 'postcode' ? normPostcode(a.postcode) : a[ons];
    if (v) u.searchParams.set(hun, v);
  }
  if (partner.subidParam) u.searchParams.set(partner.subidParam, `${subid}_${a.maatregel}`);
  return u.toString();
}

/** Parameters voor GA4. Bewust zonder postcode, woning of bouwjaar. */
export const analytics = (a, partnerId) => ({ maatregel: a.maatregel in CATEGORIEEN ? a.maatregel : 'onbekend', termijn: a.wanneer in WANNEER ? a.wanneer : 'onbekend', partner: partnerId || 'geen' });

/** Origins voor frame-src in de CSP (iframe- en embed-partners). */
export const frameOrigins = (partners) => [...new Set(Object.values(partners).flatMap((x) => (x.type === 'iframe' ? [x.origin] : x.type === 'embed' ? x.origins : [])))];
/** Origins voor script-, connect-, img- en form-action in de CSP (alleen embed-partners: hun script bouwt het formulier). */
export const embedOrigins = (partners) => [...new Set(Object.values(partners).filter((x) => x.type === 'embed').flatMap((x) => x.origins))];
