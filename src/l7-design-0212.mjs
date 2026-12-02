// Conversie-design + partners eerst (Dave 2-12-2026). Betalende partners staan bovenaan in overzichten, met de tag Partner.
// De keuzehulp blijft eerlijk. Eigen bodywijziging op deze pagina's; de partnerzin wordt hier korter.
export const DR_UPD = '2026-12-02';
export const DR_PADEN = new Set(['/', '/merken/', '/vergelijken/', '/over/']);
export const PEERST_PADEN = new Set(['/', '/merken/', '/vergelijken/']);
export const NOOT_KORT = '<p class="pnoot">Sommige links zijn partnerlinks.</p>';
export const kortNoot = (path, html, noot) => (PEERST_PADEN.has(path) ? html.replaceAll(noot, NOOT_KORT) : html);
