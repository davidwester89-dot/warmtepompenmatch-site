// Conversie-design + partners eerst (Dave 2-12-2026). Betalende partners staan bovenaan in overzichten, met de tag Official Partner.
// De keuzehulp blijft eerlijk. Eigen bodywijziging op deze pagina's; de partnerzin wordt hier korter.
export const DR_UPD = '2026-12-02';
export const DR_PADEN = new Set(['/', '/merken/', '/vergelijken/', '/over/']);
export const PEERST_PADEN = new Set(['/', '/merken/', '/vergelijken/']);
export const NOOT_KORT = '<p class="pnoot">Sommige links zijn partnerlinks.</p>';
export const kortNoot = (path, html, noot) => (PEERST_PADEN.has(path) ? html.replaceAll(noot, NOOT_KORT) : html);
// Sitecheck 2-12 avond: de partnerzin zei "dat verandert de volgorde nooit", maar partners staan nu bovenaan.
// Nieuwe zin noemt de keuzehulp; bodywijziging op deze pagina's (lastmod 2-12).
export const NOOT_PADEN = new Set(['/hybride-of-all-electric/', '/hybride-warmtepomp-kosten/', '/is-mijn-huis-geschikt-voor-een-warmtepomp/', '/terugverdientijd-berekenen/', '/vergelijken/quatt-vs-remeha/', '/warmtepomp-terugverdientijd/']);
// Dave 3-12-2026: label "Partnerlink" onder partnerknoppen weg (Official Partner-tag is genoeg). FAQ op home en privacy noemen nu de tag; bodywijziging (lastmod 3-12).
export const PL_UPD = '2026-12-03';
