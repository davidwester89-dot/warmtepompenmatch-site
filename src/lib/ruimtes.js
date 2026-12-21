// Warmteverlies per ruimte (21-12-2026), op basis van de opbouw van ISSO 51 (woningen):
// per vertrek transmissie naar buiten, naar de grond/kruipruimte, naar de buren en naar onverwarmde ruimten,
// plus ventilatie, infiltratie en opwarmtoeslag; daarna het vermogen voor de hele woning (opwekker).
// Openbare uitgangspunten (geen tabellen uit de ISSO-publicatie): -10 °C buiten, temperaturen per vertrekfunctie,
// ventilatie volgens het Bouwbesluit, buren op 15 °C. Niets verlaat de browser.
import { BOUWJAREN, NAISOLATIE, GLAS, BUITEN, geometrie } from './warmteverlies.js';

export const FUNCTIES = {
  woonkamer: { naam: 'Woonkamer', t: 22, verblijf: true },
  keuken: { naam: 'Keuken', t: 22, verblijf: true, afzuig: 21 },
  slaapkamer: { naam: 'Slaapkamer', t: 20, verblijf: true },
  werkkamer: { naam: 'Werk- of hobbykamer', t: 20, verblijf: true },
  badkamer: { naam: 'Badkamer', t: 22, afzuig: 14 },
  toilet: { naam: 'Toilet', t: 18, afzuig: 7 },
  hal: { naam: 'Hal of overloop', t: 18 },
  zolder: { naam: 'Verwarmde zolder', t: 20, verblijf: true },
};
export const BUREN_T = 15; // aangrenzende woning, verwarmd maar mogelijk lager gestookt
export const GROND_F = 0.5; // vloer op kruipruimte of zand: temperatuurverschil half zo groot
export const ONVERW_F = 0.5; // grens met onverwarmde ruimte (garage, berging, koude zolder)
export const VENT_VERBLIJF = 0.9; // dm³/s per m² verblijfsgebied (Bouwbesluit), minimaal 7 dm³/s per ruimte
export const QV10 = { tochtig: 1.5, normaal: 1.0, dicht: 0.5 }; // luchtdoorlatendheid qv;10 in dm³/s per m² vloer
export const INF_F = 0.15; // deel van qv;10 dat bij ontwerpcondities binnenlekt
export const Z = 0.5; // infiltratie niet aan alle kanten tegelijk (woning als geheel)
export const BUREN_GELIJK = 0.5; // niet alle buren tegelijk koud: voor de woning als geheel telt de helft
export const OPWARM_M2 = 8; // W/m² bij nachtverlaging
export const U_BUREN = 2.2; // ongeïsoleerde woningscheidende wand of vloer
const r1 = (x) => Math.round(x * 10) / 10;

/** U-waarden voor de woning: uit bouwjaar en na-isolatie, eigen waarden winnen. */
export function uWaarden(w = {}) {
  const bj = BOUWJAREN[w.bouwjaar] || BOUWJAREN['1975-1991'];
  const iso = w.iso || {};
  const eigen = w.u || {};
  const get = (k, std) => { const n = parseFloat(String(eigen[k] ?? '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : std; };
  return {
    gevel: get('gevel', iso.gevel ? Math.min(bj.gevel, NAISOLATIE.gevel) : bj.gevel),
    dak: get('dak', iso.dak ? Math.min(bj.dak, NAISOLATIE.dak) : bj.dak),
    vloer: get('vloer', iso.vloer ? Math.min(bj.vloer, NAISOLATIE.vloer) : bj.vloer),
    glas: get('glas', (GLAS[w.glas] || GLAS.hrpp).u),
    kb: bj.kb,
  };
}

// Verdeling van een woonlaag over vertrekken (aandeel vloer, aandeel buitengevel).
const LAAG = {
  begane: [['woonkamer', 0.5, 0.5], ['keuken', 0.25, 0.3], ['hal', 0.17, 0.2], ['toilet', 0.08, 0]],
  verdieping: [['slaapkamer', 0.3, 0.35], ['slaapkamer', 0.22, 0.3], ['slaapkamer', 0.15, 0.2], ['badkamer', 0.13, 0.15], ['hal', 0.2, 0]],
  zolder: [['zolder', 1, 1]],
  appartement: [['woonkamer', 0.38, 0.45], ['keuken', 0.12, 0.15], ['slaapkamer', 0.17, 0.2], ['slaapkamer', 0.12, 0.15], ['badkamer', 0.07, 0.05], ['toilet', 0.03, 0], ['hal', 0.11, 0]],
};

/** Snelle start: vertrekken uit woningtype, m², verdiepingen en ligging. Alle maten zijn daarna aan te passen. */
export function sjabloon(inv = {}) {
  const g = geometrie(inv);
  const L = g.lagen; const voet = g.m2 / L; const h = 2.6;
  const app = inv.type === 'appartement';
  const lagen = app ? ['appartement'] : L === 1 ? ['begane'] : L === 2 ? ['begane', 'verdieping'] : ['begane', 'verdieping', 'zolder'];
  const gevelPerLaag = (g.gevel + g.glas) / L; const glasPerLaag = g.glas / L;
  // woningscheidende wanden: tussenwoning 2 zijden, hoek en twee-onder-een-kap 1 zijde
  const diepte = Math.max(6, voet / Math.max(4, Math.sqrt(voet)));
  const burenZijden = { tussen: 2, hoek: 1, twee: 1, vrijstaand: 0, appartement: 2 }[inv.type] ?? 2;
  const burenPerLaag = burenZijden * diepte * h;
  const ruimtes = [];
  lagen.forEach((laag, i) => {
    const boven = i === lagen.length - 1; const onder = i === 0;
    for (const [f, aV, aG] of LAAG[laag]) {
      const m2 = voet * aV;
      const glas = glasPerLaag * aG; const gevel = Math.max(0, gevelPerLaag * aG - glas);
      ruimtes.push({
        functie: f, naam: FUNCTIES[f].naam, m2: r1(m2), h,
        gevel: r1(gevel), glas: r1(glas),
        dak: boven && (!app || inv.positie === 'boven') ? r1(m2 * (app ? 1 : 1.2)) : 0,
        vloer: onder && (!app || inv.positie === 'onder') ? r1(m2) : 0,
        buren: r1(burenPerLaag * aV + (app ? (inv.positie !== 'boven' ? m2 : 0) + (inv.positie !== 'onder' ? m2 : 0) : 0)),
        onverwarmd: 0,
      });
    }
  });
  return ruimtes;
}

/** Warmteverlies per vertrek en voor de hele woning. w = woninginstellingen, ruimtes = lijst vertrekken. */
export function perRuimte(w = {}, ruimtes = []) {
  const u = uWaarden(w);
  const sys = w.ventilatie || 'c';
  const wtw = sys === 'd' ? 0.8 : 0;
  const qv10 = QV10[w.kieren] ?? QV10.normaal;
  const tb = Number.isFinite(parseFloat(w.buren)) ? parseFloat(w.buren) : BUREN_T;
  const num = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : 0; };
  const totM2 = ruimtes.reduce((s, r) => s + num(r.m2), 0) || 1;
  const totBuiten = ruimtes.reduce((s, r) => s + num(r.gevel) + num(r.glas) + num(r.dak), 0) || 1;
  const qiWoning = qv10 * INF_F * totM2; // dm³/s
  const uit = ruimtes.map((r) => {
    const f = FUNCTIES[r.functie] || FUNCTIES.slaapkamer;
    const ti = num(r.t) || f.t; const dT = ti - BUITEN;
    const m2 = num(r.m2);
    const t = {
      gevel: num(r.gevel) * (u.gevel + u.kb) * dT,
      glas: num(r.glas) * u.glas * dT,
      dak: num(r.dak) * (u.dak + u.kb) * dT,
      vloer: num(r.vloer) * (u.vloer + u.kb) * GROND_F * dT,
      buren: num(r.buren) * U_BUREN * Math.max(0, ti - tb),
      onverwarmd: num(r.onverwarmd) * (u.gevel + u.kb) * ONVERW_F * dT,
    };
    // ventilatie: verse buitenlucht komt binnen in verblijfsruimten; overige ruimten krijgen overstroomlucht van binnen
    const qv = f.verblijf ? Math.max(7, VENT_VERBLIJF * m2) : 0;
    const tToevoer = BUITEN + wtw * (ti - BUITEN);
    const fiV = 1.2 * qv * (ti - tToevoer);
    const aandeel = (num(r.gevel) + num(r.glas) + num(r.dak)) / totBuiten;
    const fiI = 1.2 * qiWoning * aandeel * dT;
    const fiO = w.nachtverlaging ? OPWARM_M2 * m2 : 0;
    const fiT = Object.values(t).reduce((s, x) => s + x, 0);
    return { naam: r.naam || f.naam, functie: r.functie, t: ti, m2, transmissie: t, fiT, fiB: t.buren, fiV, fiI, fiO, totaal: fiT + fiV + fiI + fiO };
  });
  // woning (opwekker): infiltratie met z, buren met gelijktijdigheid, de rest opgeteld
  const som = (k) => uit.reduce((s, r) => s + r[k], 0);
  const woning = som('fiT') - (1 - BUREN_GELIJK) * som('fiB') + som('fiV') + Z * som('fiI') + som('fiO');
  return { ruimtes: uit, somVertrekken: som('totaal'), woning, kw: woning / 1000, m2: totM2, wm2: woning / totM2, u, qv10, buren: tb };
}
