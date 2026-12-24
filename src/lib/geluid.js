// Geluid van de buitenunit op de erfgrens (24-12-2026). Puntbron: geluidsdruk = geluidsvermogen - (20 log afstand + 9, 6 of 3 dB),
// afhankelijk van harde vlakken binnen 3 meter (tabel Omgevingsdienst Twente). Grenzen: Bbl artikel 4.107 en 4.108:
// 40 dB van 19:00 tot 07:00 uur, 45 dB overdag als de unit meerdere standen heeft. Marge 3 dB.
// Dit is niet de officiële rekentool bij de Omgevingsregeling (bijlage XVII).
export const GRENS = { nacht: 40, dag: 45 };
export const MARGE = 3;
export const SCHERM = 5; // dicht scherm: minstens 10 kg/m2, 1,8 m hoog, zonder naden
export const PLEK = {
  vrij: { naam: 'Vrij: geen muur binnen 3 meter', af: 9 },
  muur: { naam: 'Bij één muur of schuur (binnen 3 meter)', af: 6 },
  hoek: { naam: 'In een hoek van twee muren', af: 3 },
};
export const BRON = {
  lw: { naam: 'Geluidsvermogen (LwA)', r: null },
  m1: { naam: 'Geluid op 1 meter', r: 1 },
  m3: { naam: 'Geluid op 3 meter', r: 3 },
  m5: { naam: 'Geluid op 5 meter', r: 5 },
};
export const HOOGTE = { grond: { naam: 'Op de grond' }, gevel: { naam: 'Aan de gevel' }, dak: { naam: 'Op een (plat) dak' } };
const get = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const klem = (v, a, b, d) => { const n = get(v); return n === null ? d : Math.min(b, Math.max(a, n)); };
export const naarVermogen = (db, soort) => (BRON[soort]?.r ? db + 20 * Math.log10(BRON[soort].r) + 9 : db);
export const afname = (r, plek) => 20 * Math.log10(Math.max(0.5, r)) + (PLEK[plek] || PLEK.muur).af;

/** Is alles ingevuld wat we nodig hebben? */
export const compleet = (i = {}) => get(i.db) > 0 && get(i.afstand) > 0 && (!i.raam || get(i.raamafstand) > 0);

export function geluid(inv = {}) {
  const soort = BRON[inv.soort] ? inv.soort : 'lw';
  const plek = PLEK[inv.plek] ? inv.plek : 'muur';
  const lw = naarVermogen(klem(inv.db, 15, 90, 57), soort);
  const nachtIngevuld = get(inv.dbnacht) > 0;
  const lwNacht = nachtIngevuld ? naarVermogen(klem(inv.dbnacht, 15, 90, 57), soort) : lw;
  const afstand = klem(inv.afstand, 0.5, 100, 4);
  const tonaal = klem(inv.tonaal, 0, 6, 0);
  const omkasting = klem(inv.omkasting, 0, 8, 0);
  // Een scherm telt alleen voor een unit op de grond: op dak of gevel kijkt het geluid eroverheen.
  const scherm = inv.scherm && (inv.hoogte || 'grond') === 'grond' ? SCHERM : 0;
  const bron = (l) => l + tonaal + MARGE - omkasting;
  // Raam van een andere woning op hetzelfde perceel, of achter het scherm: zonder schermwerking gerekend.
  const punt = (naam, r, sch) => {
    const af = afname(r, plek);
    const nacht = bron(lwNacht) - af - sch; const dag = bron(lw) - af - sch;
    // Zonder aparte avond- en nachtstand geldt de grens van 40 dB het hele etmaal.
    const grensDag = nachtIngevuld ? GRENS.dag : GRENS.nacht;
    return { naam, r, af, scherm: sch, nacht, dag, grensDag, okNacht: nacht <= GRENS.nacht + 1e-9, okDag: dag <= grensDag + 1e-9 };
  };
  const punten = [punt('Erfgrens', afstand, scherm)];
  if (inv.raam && get(inv.raamafstand) > 0) punten.push(punt('Raam of deur van de andere woning', klem(inv.raamafstand, 0.5, 100, 6), 0));
  const over = Math.max(...punten.flatMap((p) => [p.nacht - GRENS.nacht, p.dag - p.grensDag]));
  // Hoe stil moet de unit zijn, en hoe ver moet hij staan, om overal te voldoen?
  const maxNacht = Math.min(...punten.map((p) => GRENS.nacht + p.af + p.scherm)) - tonaal - MARGE + omkasting;
  const maxDag = Math.min(...punten.map((p) => p.grensDag + p.af + p.scherm)) - tonaal - MARGE + omkasting;
  const minAfstand = (pl, sch = scherm) => Math.max(0.5, 10 ** ((Math.max(bron(lwNacht) - GRENS.nacht, bron(lw) - punten[0].grensDag) - sch - PLEK[pl].af) / 20));
  const wissel = (w) => { const g = geluidKaal({ ...inv, ...w }); return over - g; };
  const maatregelen = [];
  if (plek !== 'vrij') maatregelen.push({ naam: plek === 'hoek' ? 'Uit de hoek, bij één muur' : 'Vrij opstellen, 3 meter van de muur', minder: wissel({ plek: plek === 'hoek' ? 'muur' : 'vrij' }) });
  maatregelen.push({ naam: '1 meter verder van de erfgrens', minder: wissel({ afstand: afstand + 1, ...(inv.raam ? { raamafstand: get(inv.raamafstand) + 1 } : {}) }) });
  if (!scherm && (inv.hoogte || 'grond') === 'grond') maatregelen.push({ naam: 'Dicht scherm op de erfgrens (1,8 meter, minstens 10 kg per m²)', minder: wissel({ scherm: true }) });
  if (omkasting < 5) maatregelen.push({ naam: 'Omkasting van 5 dB', minder: wissel({ omkasting: 5 }) });
  return { lw, lwNacht, nachtIngevuld, afstand, plek, tonaal, omkasting, scherm, punten, ok: over <= 1e-9, over, maxNacht, maxDag, minAfstand: { vrij: minAfstand('vrij'), muur: minAfstand('muur'), hoek: minAfstand('hoek') }, maatregelen: maatregelen.filter((m) => m.minder > 0.05).sort((a, b) => b.minder - a.minder) };
}
// Alleen de overschrijding, voor de vergelijking van maatregelen (geen eindeloze herhaling).
function geluidKaal(inv) {
  const soort = BRON[inv.soort] ? inv.soort : 'lw'; const plek = PLEK[inv.plek] ? inv.plek : 'muur';
  const lw = naarVermogen(klem(inv.db, 15, 90, 57), soort); const n = get(inv.dbnacht) > 0;
  const lwN = n ? naarVermogen(klem(inv.dbnacht, 15, 90, 57), soort) : lw;
  const c = klem(inv.tonaal, 0, 6, 0) + MARGE - klem(inv.omkasting, 0, 8, 0);
  const sch = inv.scherm && (inv.hoogte || 'grond') === 'grond' ? SCHERM : 0;
  const p = [[klem(inv.afstand, 0.5, 101, 4), sch]];
  if (inv.raam && get(inv.raamafstand) > 0) p.push([klem(inv.raamafstand, 0.5, 101, 6), 0]);
  return Math.max(...p.flatMap(([r, s]) => [lwN + c - afname(r, plek) - s - GRENS.nacht, lw + c - afname(r, plek) - s - (n ? GRENS.dag : GRENS.nacht)]));
}
