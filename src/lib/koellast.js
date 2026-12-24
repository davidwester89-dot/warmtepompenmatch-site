// Koellast per kamer (24-12-2026). Globale methode van Klimapedia (TU Delft e.a.), een vereenvoudiging van ISSO-publicatie 8:
// zon door glas (waarden per windrichting en tijdstip, met opslag in de bouwmassa), warmte door glas, gevel en dak, verse lucht,
// mensen en apparaten. Voelbare koellast; geen NEN 5067-berekening.
import { BOUWJAREN, NAISOLATIE, GLAS } from './warmteverlies.js';

export const UREN = [8, 9, 10, 13, 16]; // zonnetijd; zomertijd in Nederland is ongeveer 1 uur en 40 minuten later
export const KLOK = { 8: '9:40', 9: '10:40', 10: '11:40', 13: '14:40', 16: '17:40' };
// W/m2: [binnenzonwering licht, zwaar, buiten of geen zonwering licht, zwaar] en verloop over de dag.
export const ZON = {
  n: { naam: 'Noord', q: [140, 130, 110, 100], f: [0.7, 0.8, 0.9, 1, 0.9] },
  no: { naam: 'Noordoost', q: [490, 460, 330, 240], f: [1, 0.9, 0.8, 0.6, 0.5] },
  o: { naam: 'Oost', q: [680, 650, 470, 350], f: [0.9, 1, 0.9, 0.6, 0.5] },
  zo: { naam: 'Zuidoost', q: [650, 610, 450, 340], f: [0.7, 0.9, 1, 0.8, 0.6] },
  z: { naam: 'Zuid', q: [560, 530, 400, 310], f: [0.3, 0.5, 0.7, 1, 0.8] },
  zw: { naam: 'Zuidwest', q: [650, 620, 460, 360], f: [0.3, 0.3, 0.4, 0.7, 1] },
  w: { naam: 'West', q: [650, 620, 440, 340], f: [0.3, 0.3, 0.4, 0.5, 1] },
  nw: { naam: 'Noordwest', q: [350, 340, 240, 200], f: [0.4, 0.4, 0.5, 0.6, 1] },
  dak: { naam: 'Dakraam', q: [800, 760, 590, 480], f: [0.5, 0.6, 0.8, 1, 0.9] },
};
// Deel van de zonnewarmte dat binnenkomt: [zonder zonwering, binnenzonwering, buitenzonwering]. Triple: gangbare waarden.
export const ZTA = { enkel: [0.85, 0.55, 0.17], dubbel: [0.7, 0.5, 0.15], hrpp: [0.67, 0.48, 0.15], triple: [0.5, 0.38, 0.12] };
export const ZONWERING = { geen: { naam: 'Geen zonwering', i: 0 }, binnen: { naam: 'Binnen (gordijn, jaloezie)', i: 1 }, buiten: { naam: 'Buiten (screen, rolluik)', i: 2 } };
export const MASSA = { zwaar: { naam: 'Steen en beton', i: 1 }, licht: { naam: 'Houtbouw of lichte bouw', i: 0 } };
export const KAMERS = {
  woonkamer: { naam: 'Woonkamer', app: 5, pers: 3 },
  woonkeuken: { naam: 'Woonkamer met open keuken', app: 8, pers: 3 },
  slaapkamer: { naam: 'Slaapkamer', app: 2, pers: 2 },
  werkkamer: { naam: 'Werkkamer', app: 10, pers: 1 },
  zolder: { naam: 'Zolderkamer', app: 3, pers: 1 },
};
export const PERSOON = 80; // W voelbaar, rustig zitten
export const DAK_EXTRA = 15; // zon op het dak: gemiddeld 15 graden warmer dan de buitenlucht
export const VLOERKOELING = 20; // W/m2, praktisch haalbaar (Klimapedia)
export const VOCHT = 0.15; // toeslag voor drogen van de lucht bij de keuze van een airco
const get = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : 0; };
const heeftGetal = (v) => String(v ?? '').trim() !== '' && Number.isFinite(parseFloat(String(v).replace(',', '.')));

export const startKamers = () => [
  { functie: 'woonkamer', m2: '35', ramen: [{ glas: '8', kant: 'z' }], zonwering: 'geen', dak: false, personen: '' },
  { functie: 'slaapkamer', m2: '14', ramen: [{ glas: '3', kant: 'o' }], zonwering: 'binnen', dak: false, personen: '' },
];
function kamer(w, k) {
  const bj = BOUWJAREN[w.bouwjaar] || BOUWJAREN['1975-1991'];
  const glas = GLAS[w.glas] ? w.glas : 'hrpp'; const uGlas = GLAS[glas].u;
  const uDak = w.isoDak ? Math.min(bj.dak, NAISOLATIE.dak) : bj.dak;
  const buiten = Math.min(38, Math.max(24, get(w.buiten) || 28)); const binnen = Math.min(27, Math.max(20, get(w.binnen) || 25));
  const dT = Math.max(0, buiten - binnen);
  const f = KAMERS[k.functie] || KAMERS.slaapkamer; const m2 = get(k.m2);
  const zw = (ZONWERING[k.zonwering] || ZONWERING.geen).i; const massa = (MASSA[w.massa] || MASSA.zwaar).i;
  const ramen = (k.ramen || []).filter((r) => get(r.glas) && ZON[r.kant]);
  const glasM2 = ramen.reduce((s, r) => s + get(r.glas), 0);
  const personen = heeftGetal(k.personen) ? Math.max(0, parseFloat(String(k.personen).replace(',', '.'))) : f.pers;
  const vast = {
    glas: glasM2 * uGlas * dT,
    dak: k.dak ? m2 * uDak * (dT + DAK_EXTRA) : 0,
    lucht: 1.2 * Math.max(7, 0.9 * m2) * dT, // verse lucht volgens het Bouwbesluit, op buitentemperatuur
    mensen: personen * PERSOON,
    apparaten: f.app * m2,
  };
  const som = Object.values(vast).reduce((s, x) => s + x, 0);
  const zon = UREN.map((_, i) => ramen.reduce((s, r) => s + get(r.glas) * ZTA[glas][zw] * ZON[r.kant].q[(zw === 1 ? 0 : 2) + massa] * ZON[r.kant].f[i], 0));
  return { naam: f.naam, functie: k.functie, m2, glasM2, personen, zonwering: k.zonwering || 'geen', dak: !!k.dak, vast, zon, perUur: zon.map((z) => z + som), buiten, binnen };
}
const piek = (rij) => rij.reduce((m, x, i) => (x > rij[m] ? i : m), 0);
const AIRCO = [2, 2.5, 3.5, 4.2, 5, 6, 7.1, 8.5, 10];
export const compleet = (ks = []) => ks.some((k) => get(k.m2) > 0);
export function koellast(w = {}, kamers = []) {
  const uit = kamers.filter((k) => get(k.m2)).map((k) => {
    const r = kamer(w, k); const i = piek(r.perUur); const watt = r.perUur[i];
    const metScreen = k.zonwering === 'buiten' ? watt : Math.max(...kamer(w, { ...k, zonwering: 'buiten' }).perUur);
    const nodig = (watt * (1 + VOCHT)) / 1000;
    return { ...r, watt, uur: UREN[i], wm2: watt / r.m2, posten: { zon: r.zon[i], ...r.vast }, metScreen, vloerOk: watt <= VLOERKOELING * r.m2, vloerOkScreen: metScreen <= VLOERKOELING * r.m2, airco: AIRCO.find((a) => a >= nodig - 0.05) ?? Math.ceil(nodig), aircoScreen: AIRCO.find((a) => a >= (metScreen * (1 + VOCHT)) / 1000 - 0.05) ?? Math.ceil((metScreen * (1 + VOCHT)) / 1000) };
  });
  const perUur = UREN.map((_, i) => uit.reduce((s, r) => s + r.perUur[i], 0)); const i = piek(perUur);
  const posten = {}; for (const r of uit) { const p = { zon: r.zon[i], ...r.vast }; for (const k in p) posten[k] = (posten[k] || 0) + p[k]; }
  const m2 = uit.reduce((s, r) => s + r.m2, 0);
  return { kamers: uit, totaal: uit.length ? perUur[i] : 0, uur: UREN[i], perUur, posten, m2, wm2: m2 ? perUur[i] / m2 : 0, som: uit.reduce((s, r) => s + r.watt, 0) };
}
export const POST = { zon: 'Zon door de ramen', glas: 'Warmte door het glas', dak: 'Warm dak', lucht: 'Warme buitenlucht', mensen: 'Mensen', apparaten: 'Apparaten en licht' };
