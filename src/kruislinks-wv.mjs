// Interne links naar de warmteverliesberekening (Dave 21-12: "zorg dat er genoeg traffic naartoe gaat"): home, alle merk- en
// vergelijkingspagina's met FAQ en de kosten-/keuzegidsen. Eén alinea vóór de FAQ.
export const WVLINK_UPD = '2026-12-21';
const VS = ['quatt-vs-remeha', 'daikin-vs-mitsubishi-electric', 'vaillant-vs-nefit-bosch', 'daikin-vs-panasonic', 'quatt-vs-nefit-bosch', 'vaillant-vs-daikin', 'remeha-vs-vaillant', 'remeha-vs-nefit-bosch', 'daikin-vs-nefit-bosch', 'daikin-vs-remeha', 'quatt-vs-vaillant', 'quatt-vs-daikin', 'itho-daalderop-vs-remeha', 'itho-daalderop-vs-nefit-bosch', 'itho-daalderop-vs-vaillant', 'mitsubishi-electric-vs-panasonic', 'mitsubishi-electric-vs-vaillant', 'mitsubishi-electric-vs-nefit-bosch', 'panasonic-vs-vaillant', 'quatt-vs-itho-daalderop', 'daikin-vs-itho-daalderop', 'mitsubishi-electric-vs-remeha', 'panasonic-vs-remeha', 'panasonic-vs-nefit-bosch', 'quatt-vs-mitsubishi-electric', 'quatt-vs-panasonic', 'itho-daalderop-vs-mitsubishi-electric', 'itho-daalderop-vs-panasonic'];
const MERK = ['daikin', 'mitsubishi-electric', 'vaillant', 'nefit-bosch', 'itho-daalderop', 'remeha'];
export const WVLINK_PADEN = new Set([
  // home bewust niet: eigen datumlogica (nieuwste posts); home linkt al via /gidsen/
  ...MERK.map((m) => `/merken/${m}/`),
  ...VS.map((v) => `/vergelijken/${v}/`),
  '/warmtepomp-kosten/', '/hybride-warmtepomp-kosten/', '/warmtepomp-terugverdientijd/', '/hybride-of-all-electric/',
  '/is-mijn-huis-geschikt-voor-een-warmtepomp/', '/blog/beste-hybride-warmtepomp/',
]);

const ALINEA = (p) => {
  const kop = p.path.startsWith('/vergelijken/') || p.path.startsWith('/merken/') ? 'Welk model past bij jouw huis?' : p.path.includes('kosten') || p.path.includes('terugverdientijd') ? 'Betaal niet voor een te grote warmtepomp' : 'Hoeveel vermogen heeft jouw huis nodig?';
  return `<aside class="card wv-link"><h2 class="h3">${kop}</h2><p>Het vermogen van je warmtepomp hangt af van het warmteverlies van je woning. Met onze <a href="/warmteverliesberekening/">warmteverliesberekening</a> vul je je woning in, voor het hele huis of per kamer. In het rapport van € 39 zie je het warmteverlies bij -10 °C en of hybride volstaat of all-electric past. Neem de uitkomst mee als je offertes vergelijkt.</p><p><a class="btn ghost sm" href="/warmteverliesberekening/">Bereken je warmteverlies</a></p></aside>`;
};

export function wvlink(p) {
  if (!WVLINK_PADEN.has(p.path) || typeof p.body !== 'string' || p.body.includes('class="card wv-link"')) return p;
  const i = p.body.indexOf('<h2>Veelgestelde vragen');
  if (i < 0) return p;
  return { ...p, body: p.body.slice(0, i) + ALINEA(p) + p.body.slice(i) };
}
