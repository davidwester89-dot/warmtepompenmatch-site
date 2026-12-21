// Warmteverliesberekening hele woning (21-12-2026). Vereenvoudigde methode naar het voorbeeld van ISSO 51:
// transmissie (U-waarde x oppervlak x temperatuurverschil, met toeslag voor koudebruggen) plus ventilatie en infiltratie,
// bij een ontwerpbuitentemperatuur van -10 °C. Indicatief voor de hele woning, geen berekening per ruimte.
// Draait in de browser en in de build; niets verlaat de browser.

export const BUITEN = -10; // ontwerpbuitentemperatuur ISSO 51
export const VERDIEPING_H = 2.7; // bruto hoogte per bouwlaag (m)

export const WONINGTYPES = {
  appartement: { naam: 'Appartement', diepte: 10, gevels: (b, d) => 2 * b },
  tussen: { naam: 'Tussenwoning', diepte: 9, gevels: (b, d) => 2 * b },
  hoek: { naam: 'Hoekwoning', diepte: 9, gevels: (b, d) => 2 * b + d },
  twee: { naam: 'Twee-onder-een-kap', diepte: 9.5, gevels: (b, d) => 2 * b + d },
  vrijstaand: { naam: 'Vrijstaand', diepte: null, gevels: (b, d) => 2 * (b + d) },
};

// U-waarden (W/m²K) zoals gebouwd, per bouwperiode (typisch NL; Rc-eisen Bouwbesluit vanaf 1992). Koudebrugtoeslag kb.
export const BOUWJAREN = {
  voor1945: { naam: 'Voor 1945', gevel: 2.0, dak: 2.5, vloer: 2.2, kb: 0.1 },
  '1945-1974': { naam: '1945 tot 1975', gevel: 1.5, dak: 1.8, vloer: 1.8, kb: 0.1 },
  '1975-1991': { naam: '1975 tot 1992', gevel: 0.65, dak: 0.65, vloer: 0.9, kb: 0.1 },
  '1992-2005': { naam: '1992 tot 2006', gevel: 0.36, dak: 0.36, vloer: 0.36, kb: 0.05 },
  '2006-2014': { naam: '2006 tot 2015', gevel: 0.3, dak: 0.3, vloer: 0.33, kb: 0.05 },
  vanaf2015: { naam: '2015 of later', gevel: 0.21, dak: 0.16, vloer: 0.27, kb: 0.05 },
};
// Na-isolatie: U-waarde na spouwmuur-, dak- of vloerisolatie (nooit slechter dan zoals gebouwd).
export const NAISOLATIE = { gevel: 0.55, dak: 0.3, vloer: 0.35 };
// Glas inclusief kozijn (W/m²K).
export const GLAS = { enkel: { naam: 'Enkel glas', u: 5.2 }, dubbel: { naam: 'Dubbel glas', u: 2.9 }, hrpp: { naam: 'HR++ glas', u: 1.8 }, triple: { naam: 'Triple glas', u: 1.2 } };
// Ventilatie: luchtvolume (dm³/s per m² vloer) en deel dat de warmteterugwinning terugwint.
export const VENTILATIE = {
  natuurlijk: { naam: 'Roosters en klepraampjes (natuurlijk)', q: 0.4, wtw: 0 },
  c: { naam: 'Mechanische afzuiging (systeem C)', q: 0.35, wtw: 0 },
  d: { naam: 'Balansventilatie met wtw (systeem D)', q: 0.35, wtw: 0.8 },
};
// Infiltratie via kieren (dm³/s per m² vloer).
export const KIEREN = { tochtig: { naam: 'Tochtig', q: 0.3 }, normaal: { naam: 'Gemiddeld', q: 0.15 }, dicht: { naam: 'Goed afgedicht', q: 0.05 } };
export const VLOER_FACTOR = 0.5; // vloer boven kruipruimte of op zand: kleiner temperatuurverschil
export const GLAS_DEEL = 0.25; // deel van de gevel dat raam of deur is
export const LUCHT = 1.2; // W per dm³/s per K
export const OPWARM = 0.1; // toeslag bij nachtverlaging

const num = (v, d) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : d; };

/** Schat de oppervlakken van gevel, glas, dak en vloer uit vloeroppervlak, type en bouwlagen. */
export function geometrie({ type = 'tussen', m2 = 120, lagen = 2, positie = 'midden' } = {}) {
  const t = WONINGTYPES[type] || WONINGTYPES.tussen;
  const A = num(m2, 120); const L = type === 'appartement' ? 1 : Math.min(4, Math.max(1, Math.round(num(lagen, 2))));
  const voet = A / L;
  const d = t.diepte ?? Math.sqrt(voet); const b = voet / d;
  const bruto = t.gevels(b, d) * VERDIEPING_H * L;
  const glas = bruto * GLAS_DEEL;
  const heeftDak = type !== 'appartement' || positie === 'boven';
  const heeftVloer = type !== 'appartement' || positie === 'onder';
  return { m2: A, lagen: L, gevel: bruto - glas, glas, dak: heeftDak ? voet * (type === 'appartement' ? 1 : 1.2) : 0, vloer: heeftVloer ? voet : 0 };
}

/** Warmteverlies in W bij -10 °C, met opbouw per post. */
export function warmteverlies(inv = {}) {
  const bj = BOUWJAREN[inv.bouwjaar] || BOUWJAREN['1975-1991'];
  const g = { ...geometrie(inv) };
  for (const k of ['gevel', 'glas', 'dak', 'vloer']) if (inv.opp && num(inv.opp[k], 0) > 0) g[k] = num(inv.opp[k], 0);
  const iso = inv.iso || {};
  const u = {
    gevel: iso.gevel ? Math.min(bj.gevel, NAISOLATIE.gevel) : bj.gevel,
    dak: iso.dak ? Math.min(bj.dak, NAISOLATIE.dak) : bj.dak,
    vloer: iso.vloer ? Math.min(bj.vloer, NAISOLATIE.vloer) : bj.vloer,
    glas: (GLAS[inv.glas] || GLAS.hrpp).u,
  };
  const binnen = Math.min(24, Math.max(16, num(inv.binnen, 20)));
  const dT = binnen - BUITEN;
  const H = {
    gevel: g.gevel * (u.gevel + bj.kb),
    glas: g.glas * u.glas,
    dak: g.dak * (u.dak + bj.kb),
    vloer: g.vloer * (u.vloer + bj.kb) * VLOER_FACTOR,
  };
  const v = VENTILATIE[inv.ventilatie] || VENTILATIE.c;
  const k = KIEREN[inv.kieren] || KIEREN.normaal;
  H.ventilatie = v.q * (1 - v.wtw) * g.m2 * LUCHT;
  H.infiltratie = k.q * g.m2 * LUCHT;
  const posten = Object.fromEntries(Object.entries(H).map(([p, h]) => [p, h * dT]));
  let totaal = Object.values(posten).reduce((s, x) => s + x, 0);
  const opwarm = inv.nachtverlaging ? totaal * OPWARM : 0;
  totaal += opwarm;
  return { totaal, kw: totaal / 1000, wm2: totaal / g.m2, posten: { ...posten, opwarmen: opwarm }, geometrie: g, u, binnen, dT };
}

const STAP = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16];
const omhoog = (kw) => STAP.find((s) => s >= kw - 0.05) ?? Math.ceil(kw);

/** Advies: welk vermogen past bij dit warmteverlies. */
export function advies(r, { radiatoren = 'gewoon' } = {}) {
  const kw = r.kw;
  const ae = omhoog(kw);
  const hy = Math.min(8, Math.max(3, omhoog(kw * 0.45)));
  const label = r.wm2 <= 40 ? 'laag' : r.wm2 <= 65 ? 'gemiddeld' : 'hoog';
  let soort;
  if (r.wm2 > 80) soort = 'hybride';
  else if (r.wm2 > 60 || radiatoren === 'oud') soort = 'hybride-of-isoleren';
  else soort = 'allelectric';
  return { allelectric: ae, hybride: hy, label, soort };
}

export const POST_NAMEN = { gevel: 'Gevels', glas: 'Ramen en deuren', dak: 'Dak', vloer: 'Begane grondvloer', ventilatie: 'Ventilatie', infiltratie: 'Kieren (infiltratie)', opwarmen: 'Opwarmtoeslag' };
/** Wat scheelt een maatregel? Elke maatregel los, ten opzichte van de huidige woning. Alleen maatregelen die iets veranderen. */
export function scenarios(inv = {}) {
  const basis = warmteverlies(inv).totaal;
  const iso = inv.iso || {};
  const opties = [
    ['Spouwmuur of gevel isoleren', !iso.gevel, { iso: { ...iso, gevel: true } }],
    ['Dak isoleren', !iso.dak, { iso: { ...iso, dak: true } }],
    ['Vloer isoleren', !iso.vloer, { iso: { ...iso, vloer: true } }],
    ['HR++ glas', ['enkel', 'dubbel'].includes(inv.glas), { glas: 'hrpp' }],
    ['Triple glas', inv.glas !== 'triple', { glas: 'triple' }],
    ['Kieren dichten', inv.kieren !== 'dicht', { kieren: inv.kieren === 'tochtig' ? 'normaal' : 'dicht' }],
    ['Balansventilatie met wtw', inv.ventilatie !== 'd', { ventilatie: 'd' }],
  ];
  return opties.filter(([, ok]) => ok).map(([naam, , w]) => { const r = warmteverlies({ ...inv, ...w }); return { naam, kw: r.kw, minder: (basis - r.totaal) / 1000 }; }).filter((s) => s.minder >= 0.1).sort((a, b) => b.minder - a.minder);
}
