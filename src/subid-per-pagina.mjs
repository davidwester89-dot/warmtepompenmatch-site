// SubID per pagina (nachtrun 7-12-2026): elke Daisycon-link (ws=) en TradeTracker-link (r=) met een lege
// subID krijgt bij de build "wpm-<slug>-<pos>", zodat het netwerkportaal laat zien welke pagina en welk blok
// de klik gaf (ook zonder cookie-akkoord, waar vendor_click mist). Al gevulde subID's (E-CTA) blijven staan.
// Alleen de subID verandert; doel-URL, deeplink en tekst niet.
import { slugVan } from './e-cta.mjs';
export const SUBID_UPD = '2026-12-07';
const DAISYCON = /^https:\/\/(?:glp8\.net|jf79\.net|lt45\.net|ds1\.nl)\/c\/\?/;
const TRADETRACKER = /^https:\/\/(?:tc\.tradetracker\.net\/\?|analytics\.groenpand\.nl\/c\?)/;
const schoon = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function subidWaarde(path, pos) {
  const slug = schoon(slugVan(path).replace(/\.html$/, '')) || 'home';
  return ['wpm', slug, schoon(pos || 'link')].filter(Boolean).join('-').slice(0, 60).replace(/-$/, '');
}
/** Vult lege ws=/r= in alle <a>-tags van een pagina. */
export function subidsPerPagina(html, path) {
  return html.replace(/<a\s[^>]*>/g, (tag) => {
    const m = tag.match(/\shref="([^"]+)"/);
    if (!m) return tag;
    const href = m[1].replace(/&amp;/g, '&');
    const param = DAISYCON.test(href) ? 'ws' : TRADETRACKER.test(href) ? 'r' : null;
    if (!param) return tag;
    const pos = (tag.match(/\sdata-(?:ecta-)?pos="([^"]*)"/) || [])[1];
    const leeg = new RegExp(`([?&])${param}=(?=&|$)`);
    if (!leeg.test(href)) return tag;
    const nieuw = href.replace(leeg, `$1${param}=${subidWaarde(path, pos)}`).replace(/&/g, '&amp;');
    return tag.replace(m[0], ` href="${nieuw}"`);
  });
}
/** Voor tests: subID's terug naar leeg, zodat een href weer gelijk is aan de exacte trackinglink uit de partnerkaart. */
export const zonderSubid = (s) => String(s).replace(/([?&](?:amp;)?(?:ws|r))=wpm-[a-z0-9-]*/g, '$1=');
