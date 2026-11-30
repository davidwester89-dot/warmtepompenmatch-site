// Lijniconen voor de vijf woningtypes (zelfde stijl als ICONS in layout.mjs: 24-viewBox, lijn 2, currentColor).
// Eén helper voor homepage, keuzehulp en offerte, zodat de pictogrammen niet uit elkaar lopen.
const svg = (d) => `<svg class="wico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

const WONING = {
  // Flat, meerdere verdiepingen, ramen.
  appartement: '<path d="M5 2.5h14V21.5H5z"/><path d="M8 5h2.4v2.2H8zM13.6 5H16v2.2h-2.4zM8 9h2.4v2.2H8zM13.6 9H16v2.2h-2.4zM8 13h2.4v2.2H8zM13.6 13H16v2.2h-2.4z"/><path d="M10.6 21.5V17.2h2.8V21.5"/>',
  // Rij: het huis in het midden, buren aan beide kanten.
  tussen: '<path d="M1.5 21.5V13L5 9.5 8.5 13V21.5"/><path d="M8.5 21.5V13L12 9.5 15.5 13V21.5"/><path d="M15.5 21.5V13L19 9.5 22.5 13V21.5"/><path d="M10.7 21.5v-3.8h2.6V21.5"/>',
  // Einde van de rij: één buur links, rechts een vrij gevelvlak.
  hoek: '<path d="M1.5 21.5V13.5L5.2 10 9 13.5V21.5"/><path d="M9 21.5V12.5L15 6.5 21 12.5V21.5"/><path d="M13.2 21.5v-4.2h3V21.5"/>',
  // Twee woningen onder een gespiegelde kap, met een gedeelde muur.
  twee: '<path d="M2 21.5V14L7.2 8.2 12 13.2 16.8 8.2 22 14V21.5"/><path d="M12 13.2V21.5"/><path d="M4.4 21.5v-3.6h2.5V21.5M17.1 21.5v-3.6h2.5V21.5"/>',
  // Eén huis, met ruimte aan beide kanten.
  vrijstaand: '<path d="M6 21.5V12.8L12 6.2 18 12.8V21.5"/><path d="M15.2 9.4V6.2h1.8v4"/><path d="M7.4 14.2h2.3v2.2H7.4z"/><path d="M10.4 21.5V16.2h3.2V21.5"/>',
};

/** Inline SVG voor een woningtype-id, of een lege string als het id geen woningtype is. */
export function woningIcoon(id) {
  return WONING[id] ? svg(WONING[id]) : '';
}
