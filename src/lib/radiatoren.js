// Radiatorencheck (24-12-2026): warmteverlies per kamer (ruimtes.js) naast wat de radiator levert bij een lagere watertemperatuur.
// Afgifte volgens EN 442: P = P(75/65/20) x (dT/50)^n, met dT = gemiddelde watertemperatuur min kamertemperatuur.
// Watt per meter bij 75/65/20: technisch handboek Brugman 2024 (paneel), prijslijst Vasco 2026 (kolom, per lid).
import { sjabloon, perRuimte, FUNCTIES } from './ruimtes.js';

export const TYPES = {
  t10: { naam: 'Type 10: één plaat, zonder ribben', n: 1.29, w: { 400: 413, 500: 511, 600: 607, 900: 885 } },
  t11: { naam: 'Type 11: één plaat met ribben', n: 1.3, w: { 300: 523, 400: 666, 500: 802, 600: 932, 700: 1057, 900: 1295 } },
  t21: { naam: 'Type 21: twee platen, één laag ribben', n: 1.32, w: { 400: 985, 500: 1181, 600: 1368, 900: 1880 } },
  t22: { naam: 'Type 22: twee platen, twee lagen ribben', n: 1.34, w: { 300: 975, 400: 1241, 500: 1494, 600: 1738, 700: 1974, 900: 2429 } },
  t33: { naam: 'Type 33: drie platen, drie lagen ribben', n: 1.32, w: { 300: 1365, 400: 1744, 500: 2103, 600: 2444, 700: 2769, 900: 3376 } },
  k2: { naam: 'Ledenradiator, 2 kolommen', n: 1.31, lid: 0.045, w: { 400: 689, 500: 867, 600: 1022, 900: 1489 } },
  k3: { naam: 'Ledenradiator, 3 kolommen', n: 1.36, lid: 0.045, w: { 400: 956, 500: 1178, 600: 1400, 900: 2044 } },
  k4: { naam: 'Ledenradiator, 4 kolommen', n: 1.35, lid: 0.045, w: { 400: 1244, 500: 1533, 600: 1800, 900: 2600 } },
  watt: { naam: 'Ik weet het vermogen (watt bij 75/65/20)', n: 1.3 },
  vloer: { naam: 'Vloerverwarming (hele kamer)' },
};
export const VLOER_K = 4; // W per m2 per graad verschil tussen gemiddeld water en kamer: circa 50 W/m2 bij 35/30 en 20 graden
export const VLOER_MAX = 100; // W/m2, begrensd door de vloertemperatuur (29 graden)
export const REGIMES = [[75, 65], [55, 45], [45, 35], [35, 30]];
const get = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : 0; };

/** Watt per meter bij 75/65/20, tussen de hoogtes recht getrokken, daarbuiten naar verhouding. */
export function perMeter(type, hoogteMm) {
  const t = TYPES[type]; if (!t?.w) return 0;
  const h = Object.keys(t.w).map(Number).sort((a, b) => a - b); const x = Math.min(2200, Math.max(200, hoogteMm));
  if (x <= h[0]) return (t.w[h[0]] * x) / h[0];
  if (x >= h.at(-1)) return (t.w[h.at(-1)] * x) / h.at(-1);
  const i = h.findIndex((v) => v >= x); const [a, b] = [h[i - 1], h[i]];
  return t.w[a] + ((t.w[b] - t.w[a]) * (x - a)) / (b - a);
}
/** Vermogen bij 75/65/20 van een radiator: { type, h (cm), l (cm), watt }. */
export function normVermogen(r = {}) {
  if (r.type === 'watt') return get(r.watt);
  if (!TYPES[r.type]?.w || !get(r.h) || !get(r.l)) return 0;
  return perMeter(r.type, get(r.h) * 10) * (get(r.l) / 100);
}
export function afgifte(r, tGem, tKamer, m2 = 0) {
  const dT = Math.max(0, tGem - tKamer);
  if (r.type === 'vloer') return Math.min(VLOER_MAX, VLOER_K * dT) * m2;
  return normVermogen(r) * (dT / 50) ** (TYPES[r.type]?.n || 1.3);
}
export const gevuld = (k) => (k.radiatoren || []).some((r) => r.type === 'vloer' || normVermogen(r) > 0);

/** Kamers om mee te beginnen: uit de woning, zonder toilet; de gang en overloop kun je weghalen. */
export function startKamers(w) {
  return sjabloon(w).filter((r) => r.functie !== 'toilet').map((r) => ({ ...r, basis: r.m2, radiatoren: [{ type: 't22', h: '60', l: '' }] }));
}
/** Maten schalen mee als iemand de vloer van een kamer aanpast; ramen kun je los invullen. */
export function schaal(k) {
  const f = get(k.m2) && get(k.basis) ? get(k.m2) / get(k.basis) : 1;
  const wand = f > 0 ? Math.sqrt(f) : 1;
  return { ...k, m2: get(k.m2), gevel: get(k.gevel) * wand, glas: get(k.glas), dak: get(k.dak) * f, vloer: get(k.vloer) * f, buren: get(k.buren) * wand };
}
const STAP = 0.5;
/** Laagste aanvoer (retour 10 graden lager) waarbij de kamer warm blijft op een dag van -10 graden. */
export function nodigeAanvoer(k, watt, tKamer) {
  for (let a = 25; a <= 90; a += STAP) if (k.radiatoren.reduce((s, r) => s + afgifte(r, a - (r.type === 'vloer' ? 2.5 : 5), tKamer, k.m2), 0) >= watt) return a;
  return null;
}
export function radiatoren(w = {}, kamers = []) {
  const ks = kamers.filter(gevuld).map(schaal);
  const p = perRuimte(w, ks);
  const uit = ks.map((k, i) => {
    const r = p.ruimtes[i]; const nodig = r.totaal;
    const lever = Object.fromEntries(REGIMES.map(([a, b]) => [a, k.radiatoren.reduce((s, x) => s + afgifte(x, (a + b) / 2, r.t, k.m2), 0)]));
    const aanvoer = nodigeAanvoer(k, nodig, r.t);
    const vloer = k.radiatoren.some((x) => x.type === 'vloer');
    // Wat moet een radiator op papier (75/65/20) kunnen om het tekort bij 55/45 en 45/35 op te vangen?
    const norm = (a, b) => nodig / (((a + b) / 2 - r.t) / 50) ** 1.33;
    return { naam: FUNCTIES[k.functie]?.naam || 'Kamer', functie: k.functie, t: r.t, m2: k.m2, nodig, lever, norm: k.radiatoren.reduce((s, x) => s + normVermogen(x), 0), aanvoer, vloer, radiatoren: k.radiatoren, norm55: norm(55, 45), norm45: norm(45, 35), lengte: { t22: (norm(55, 45) / perMeter('t22', 600)) * 100, t33: (norm(55, 45) / perMeter('t33', 600)) * 100 }, ok55: aanvoer !== null && aanvoer <= 55, ok45: aanvoer !== null && aanvoer <= 45 };
  });
  const krap = [...uit].sort((a, b) => (b.aanvoer ?? 99) - (a.aanvoer ?? 99));
  const aanvoer = uit.length ? (uit.some((x) => x.aanvoer === null) ? null : Math.max(...uit.map((x) => x.aanvoer))) : null;
  const oordeel = !uit.length ? 'leeg' : aanvoer !== null && aanvoer <= 45 ? 'laag' : aanvoer !== null && aanvoer <= 55 ? 'midden' : 'hoog';
  return { kamers: uit, krap, aanvoer, oordeel };
}
