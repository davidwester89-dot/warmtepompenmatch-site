// Kruislinks naar verwante zustersites (energiegroep, Dave 9-12 "alle 4"): de drukste WPM-pagina's (GSC 28d) verwijzen in de tekst
// naar de VM-pagina waar de isolatie-offerte staat en naar de TAM-kostenpagina. Eén alinea vóór de FAQ, geen extra knop.
export const ZUSLINK_UPD = '2026-12-10';
export const ZUSLINK_PADEN = new Set([
  '/vergelijken/vaillant-vs-nefit-bosch/',
  '/vergelijken/quatt-vs-remeha/',
  '/vergelijken/remeha-vs-vaillant/',
  '/blog/beste-hybride-warmtepomp/',
  '/merken/nefit-bosch/',
]);

const ALINEA = '<p class="zuslink">Een warmtepomp verwarmt het zuinigst in een goed geïsoleerd huis. Wat isoleren kost en hoe je offertes vergelijkt, lees je bij VerduurzaamMatch: <a href="https://verduurzaammatch.nl/spouwmuurisolatie-kosten/">spouwmuurisolatie kosten</a> en <a href="https://verduurzaammatch.nl/blog/huis-isoleren-kosten/">huis isoleren kosten</a>. Heb je zonnepanelen, kijk dan ook <a href="https://thuisaccumatch.nl/thuisaccu-kosten/">wat een thuisaccu kost</a>.</p>';

export function zuslink(p) {
  if (!ZUSLINK_PADEN.has(p.path) || typeof p.body !== 'string') return p;
  const i = p.body.indexOf('<h2>Veelgestelde vragen');
  if (i < 0) return p;
  return { ...p, body: p.body.slice(0, i) + ALINEA + p.body.slice(i) };
}
