// Offertecheck warmtepomp (5-12-2026). Puur: draait in de browser en in de tests. Geen opslag, geen netwerk.
// Prijzen: prijsstudie per merk 2027 (/blog/warmtepomp-prijzen-per-merk-2027/, lijstprijzen excl. btw; Nefit Bosch prijspeil 1-1-2027, Mercuria Ace uit de Remeha-lijst 2026), ISDE uit RVO-meldcodes
// en de gemiddelden van Milieu Centraal in ./kosten.js (TYPES). De AI vult hooguit velden in; het oordeel komt altijd uit deze code.
import { TYPES, isdeLw } from './kosten.js';

export const BTW = 1.21;
// [merk, model, type, lijstprijs excl. btw, ISDE 2026, ISDE 2027 zonder slim-bonus, zoekpatroon]
export const MODELLEN = [
  ['Remeha', 'Elga Ace 4 kW', 'hybride', 3154, 1700, 1385, /elga\s*ace\s*4/i],
  ['Remeha', 'Elga Ace 6 kW', 'hybride', 4038, 2150, 1625, /elga\s*ace\s*6/i],
  ['Remeha', 'Confida 10', 'beide', 4010, 2350, 1875, /confida/i],
  ['Remeha', 'Mercuria Ace E 4,5 kW', 'allelectric', 4364, 2350, 1875, /mercuria\s*ace\s*e?\s*4/i],
  ['Remeha', 'Mercuria Ace E 8 kW', 'allelectric', 5424, 2575, 1995, /mercuria\s*ace\s*e?\s*8/i],
  ['Intergas', 'Xtend 5 kW', 'hybride', 3652, 1925, 1505, /xtend(?!\s*eco)/i],
  ['Intergas', 'Xceed 6 kW', 'allelectric', 4892, 2350, 1875, /xceed\s*6/i],
  ['Intergas', 'Xceed 8 kW', 'allelectric', 5582, 3025, 2235, /xceed\s*8/i],
  ['Intergas', 'Xceed 12 kW', 'allelectric', 6237, 3250, 2355, /xceed\s*12/i],
  ['Itho Daalderop', 'Amber 65', 'beide', 4991, 2125, 1755, /amber\s*65/i],
  ['Itho Daalderop', 'Amber 95', 'beide', 5726, 2575, 1995, /amber\s*95/i],
  ['Itho Daalderop', 'Amber 120', 'beide', 6777, 3025, 2235, /amber\s*120/i],
  ['Nefit Bosch', 'Compress 5800i AW 4 hybride', 'hybride', 7796, 2125, 1755, /5800i?\s*aw\s*4\b/i],
  ['Nefit Bosch', 'Compress 5800i AW 5 hybride', 'hybride', 8245, 2375, 1745, /5800i?\s*aw\s*5\b/i],
  ['Nefit Bosch', 'Compress 5800i AW 7 hybride', 'hybride', 8693, 2375, 1745, /5800i?\s*aw\s*7\b/i],
  ['Nefit Bosch', 'Compress 5800i AW 10 Tower', 'allelectric', 14117, 3250, 2355, /5800i?\s*aw\s*10/i],
].map(([merk, model, type, excl, isde26, isde27, re]) => ({ merk, model, type, excl, incl: Math.round(excl * BTW), isde26, isde27, re }));

// Quatt: vaste prijs inclusief basisinstallatie (quatt.io), ISDE zoals Quatt rekent.
export const QUATT = [
  { merk: 'Quatt', model: 'Hybrid Duo', type: 'hybride', vast: 10024, isde26: 4625, isde27: 2945, re: /quatt[\s\S]{0,40}duo|hybrid\s*duo/i },
  { merk: 'Quatt', model: 'Hybrid Single', type: 'hybride', vast: 7274, isde26: 2825, isde27: 1985, re: /quatt|hybrid\s*single/i },
];

// Pagina per merk: merkpagina (vergelijking) of eigen artikel.
export const MERKPAGINA = { Quatt: '/merken/quatt/', Remeha: '/merken/remeha/', 'Itho Daalderop': '/merken/itho-daalderop/', 'Nefit Bosch': '/merken/nefit-bosch/', Vaillant: '/merken/vaillant/', Daikin: '/merken/daikin/', 'Mitsubishi Electric': '/merken/mitsubishi-electric/', Panasonic: '/merken/panasonic/', Intergas: '/blog/intergas-warmtepomp/', NIBE: '/blog/nibe-warmtepomp/', LG: '/blog/lg-warmtepomp/', Weheat: '/blog/weheat-warmtepomp/', DeWarmte: '/blog/dewarmte-warmtepomp-geluid/' };
export const MERKNAMEN = ['Quatt', 'Remeha', 'Intergas', 'Itho Daalderop', 'Nefit Bosch', 'Vaillant', 'Daikin', 'Mitsubishi Electric', 'Panasonic', 'Atlantic', 'Alpha Innotec', 'LG', 'Samsung', 'Toshiba', 'Weheat', 'Adlår', 'Feenstra', 'DeWarmte', 'Elga', 'NIBE', 'Viessmann', 'Bosch', 'Nefit'];
const MERK_RE = [['Nefit Bosch', /nefit|bosch/i], ['Itho Daalderop', /itho|daalderop/i], ['Remeha', /remeha|elga|mercuria|confida/i], ['Intergas', /intergas|xtend|xceed/i], ['Quatt', /quatt/i], ['Vaillant', /vaillant|arotherm/i], ['Daikin', /daikin|altherma/i], ['Mitsubishi Electric', /mitsubishi|ecodan/i], ['Panasonic', /panasonic|aquarea/i], ['Atlantic', /atlantic/i], ['Alpha Innotec', /alpha\s*innotec/i], ['NIBE', /\bnibe\b/i], ['Viessmann', /viessmann|vitocal/i], ['Weheat', /weheat/i], ['DeWarmte', /dewarmte/i], ['LG', /\bLG\b|therma\s*v/], ['Samsung', /samsung/i], ['Toshiba', /toshiba/i]];

// Posten die in een complete offerte horen. kern = altijd vragen als het ontbreekt; alleen = alleen voor dit type.
export const POSTEN = [
  { id: 'installatie', naam: 'Installatie en montage', re: /install|montage|monteren|plaatsen|aansluiten/i, kern: true, vraag: 'Zit de complete installatie in de prijs, en hoeveel uur en mensen rekent u?' },
  { id: 'buitenunit', naam: 'Plaatsing buitenunit (muursteun, dempers of tegels)', re: /muursteun|wandconsole|console|trillingsdemper|dempers|betonblok|tegels|opstelling|grondconsole|buitenunit|buitendeel/i, kern: true, vraag: 'Waar komt de buitenunit, en zitten de steun of tegels en trillingsdempers in de prijs?' },
  { id: 'leidingwerk', naam: 'Leidingwerk naar binnen', re: /leiding|leidingwerk|cv-leiding|aanvoer|retour|isolatie van leidingen|meters? leiding/i, kern: true, vraag: 'Hoeveel meter leiding is gerekend, en wat kost elke meter extra?' },
  { id: 'elektra', naam: 'Elektra (groep, aardlek, meterkast)', re: /elektra|elektrisch|groep|aardlek|meterkast|krachtstroom|3-fase|driefase|bekabeling|kabel/i, kern: true, vraag: 'Is een eigen groep in de meterkast nodig, en zit die in de prijs?' },
  { id: 'inregelen', naam: 'Inregelen en opstarten', re: /inregel|waterzijdig|inbedrijf|in bedrijf stellen|opstart|ingebruikname|oplevering/i, kern: true, vraag: 'Regelt u de installatie waterzijdig in en stelt u de stooklijn af bij oplevering?' },
  { id: 'warmteverlies', naam: 'Warmteverliesberekening', re: /warmteverlies|transmissie|warmtebehoefte|ISSO|opname|vermogensberekening/i, kern: true, vraag: 'Op basis van welke warmteverliesberekening heeft u het vermogen gekozen?' },
  { id: 'condens', naam: 'Afvoer van condenswater', re: /condens|afvoer/i, kern: false, vraag: 'Hoe wordt het condenswater van de buitenunit afgevoerd?' },
  { id: 'thermostaat', naam: 'Thermostaat of regeling', re: /thermostaat|regeling|opentherm|bediening|app\b/i, kern: false, vraag: 'Welke thermostaat of regeling hoort erbij, en werkt mijn huidige thermostaat nog?' },
  { id: 'garantie', naam: 'Garantie (apparaat en installatie)', re: /garantie|waarborg/i, kern: true, vraag: 'Hoeveel jaar garantie geeft u op het apparaat en op de installatie, en wat valt erbuiten?' },
  { id: 'isde', naam: 'Hulp bij ISDE-subsidie en meldcode', re: /isde|subsidie|meldcode|rvo/i, kern: true, vraag: 'Wat is de meldcode van deze warmtepomp, en helpt u met de ISDE-aanvraag?' },
  { id: 'boiler', naam: 'Boiler voor warm water', re: /boiler|tapwater|warm water|sww|tank/i, kern: true, alleen: 'allelectric', vraag: 'Hoe groot is de boiler, en is die groot genoeg voor ons huishouden?' },
  { id: 'buffervat', naam: 'Buffervat', re: /buffer/i, kern: false, alleen: 'allelectric', vraag: 'Is een buffervat nodig bij mijn installatie, en zit het in de prijs?' },
  { id: 'cvketel', naam: 'Samenwerking met je cv-ketel', re: /cv-?ketel|ketel|hr-?ketel|combiketel/i, kern: true, alleen: 'hybride', vraag: 'Werkt de warmtepomp met mijn huidige cv-ketel, of moet die ook vervangen worden?' },
];

const getal = (s) => { const n = parseFloat(String(s).replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')); return Number.isFinite(n) ? n : null; };

/** Haalt privacygevoelige dingen weg voordat tekst de browser verlaat (e-mail, telefoon, IBAN, postcode, huisnummer met straat). */
export function anonimiseer(t) {
  return String(t || '')
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[e-mail]')
    .replace(/\bNL\d{2}\s?[A-Z]{4}(?:\s?\d){10}\b/gi, '[iban]')
    .replace(/(?:\+31|0031|\b0)[\s-]?(?:\d[\s-]?){9}\b/g, '[telefoon]')
    .replace(/\b\d{4}\s?[A-Z]{2}\b/g, '[postcode]')
    .replace(/\b([A-Z][a-zà-ÿ]+(?:straat|laan|weg|plein|singel|gracht|kade|dijk|hof|park|dreef|pad|steeg))\s+\d+\s?[a-zA-Z]?\b/g, '[adres]');
}

/** Leest merk, model, vermogen, prijs, type en posten uit geplakte offertetekst. Wat niet zeker is, blijft leeg. */
export function leesOfferte(tekst) {
  const t = String(tekst || '');
  const r = { merk: '', model: null, kw: null, prijs: null, inclBtw: null, type: '', posten: [] };
  r.model = MODELLEN.find((m) => m.re.test(t)) || QUATT.find((m) => m.re.test(t)) || null;
  if (r.model) r.merk = r.model.merk; else { const m = MERK_RE.find(([, re]) => re.test(t)); if (m) r.merk = m[0]; }
  const kw = [...t.matchAll(/(\d{1,2}(?:[.,]\d{1,2})?)\s?kw\b/gi)].map((m) => getal(m[1])).filter((n) => n >= 1 && n <= 40);
  if (kw.length) r.kw = kw[0];
  // Prijs: het bedrag naast totaal/incl. btw/te betalen, anders het hoogste bedrag in de tekst.
  const bedragen = [...t.matchAll(/(?:€|eur(?:o)?)\s?(\d{1,3}(?:[.\s]\d{3})+|\d{3,6})(?:[,.](\d{2}|-))?/gi)].map((m) => ({ n: getal(m[1].replace(/\s/g, '.')), i: m.index })).filter((b) => b.n >= 500 && b.n <= 80000);
  const totaalI = [...t.matchAll(/totaal|te betalen|incl(?:usief|\.)?\s*btw|totaalprijs|eindbedrag/gi)].map((m) => m.index);
  const bijTotaal = bedragen.filter((b) => totaalI.some((i) => b.i - i >= 0 && b.i - i < 80));
  const kies = bijTotaal.length ? bijTotaal.reduce((a, b) => (b.n > a.n ? b : a)) : bedragen.length ? bedragen.reduce((a, b) => (b.n > a.n ? b : a)) : null;
  if (kies) r.prijs = kies.n;
  if (/excl(?:usief|\.)?\s*btw/i.test(t) && !/incl(?:usief|\.)?\s*btw/i.test(t)) r.inclBtw = false; else if (/incl(?:usief|\.)?\s*btw/i.test(t)) r.inclBtw = true;
  if (/bodem|grond-?water|bron\b|lus\b/i.test(t)) r.type = 'bodem';
  else if (/hybride|hybrid/i.test(t)) r.type = 'hybride';
  else if (/all-?electric|volledig elektrisch|lucht-?water/i.test(t)) r.type = 'allelectric';
  else if (/lucht-?lucht|airco|split/i.test(t)) r.type = 'luchtlucht';
  else if (r.model && r.model.type !== 'beide') r.type = r.model.type;
  r.posten = POSTEN.filter((p) => p.re.test(t)).map((p) => p.id);
  return r;
}

export const OORDELEN = [
  { max: 0.8, id: 'laag', tekst: 'Onder het gemiddelde', uitleg: 'Een scherpe prijs. Check wel of alles erin zit: lage offertes laten vaak posten weg.' },
  { max: 1.15, id: 'normaal', tekst: 'Rond het gemiddelde', uitleg: 'De prijs past bij wat een warmtepomp van dit type gemiddeld kost.' },
  { max: 1.4, id: 'hoog', tekst: 'Boven het gemiddelde', uitleg: 'Niet per se te duur, maar vraag waar het verschil zit. Een tweede offerte maakt het verschil zichtbaar.' },
  { max: Infinity, id: 'zeerhoog', tekst: 'Ruim boven het gemiddelde', uitleg: 'Vraag zeker een of twee andere offertes aan voordat je tekent.' },
];

/**
 * Oordeel over de offerte. inv: { type, prijs (incl. btw), kw, model (uit MODELLEN/QUATT of null), posten: [ids], eerste: bool }.
 * Referentie = gemiddelde van Milieu Centraal voor het type (incl. installatie), of de vaste prijs van Quatt.
 */
export function beoordeel(inv) {
  const type = TYPES[inv.type] ? inv.type : (inv.model && inv.model.type !== 'beide' ? inv.model.type : 'hybride');
  const T = TYPES[type];
  const m = inv.model || null;
  const prijs = Number(inv.prijs) || 0;
  const ref = m && m.vast ? m.vast : T.kosten;
  const refNaam = m && m.vast ? `vaste prijs ${m.merk} ${m.model} inclusief basisinstallatie` : `gemiddelde voor een ${T.naam.toLowerCase()} inclusief installatie (Milieu Centraal)`;
  const ratio = prijs > 0 ? prijs / ref : null;
  let idx = ratio == null ? -1 : OORDELEN.findIndex((o) => ratio <= o.max);
  // Dure lijstprijs: het apparaat alleen kost al meer dan 70% van het gemiddelde. Dan is boven het gemiddelde logischer: een stap milder.
  const dureLijst = !!(m && m.incl && m.incl > 0.7 * ref);
  if (dureLijst && idx > 1) idx -= 1;
  const oordeel = idx >= 0 ? OORDELEN[idx] : null;
  const restNaLijst = m && m.incl && prijs > 0 ? prijs - m.incl : null;
  // ISDE: modelwaarden uit de meldcodelijst, anders gerekend op kW (energielabel A+++ aangenomen). Geen ISDE voor lucht-lucht.
  let isde = null;
  if (type !== 'luchtlucht') {
    if (m && inv.eerste !== false) isde = { k2026: m.isde26, k2027: m.isde27, bron: 'meldcode' };
    else if (type === 'bodem') isde = null; // bodem: andere bedragen per kW, niet in deze rekentool
    else if (Number(inv.kw) > 0) { const a = isdeLw({ jaar: 2026, kw: inv.kw, eerste: inv.eerste !== false }); const b = isdeLw({ jaar: 2027, kw: inv.kw, eerste: inv.eerste !== false }); isde = { k2026: a.totaal, k2027: b.totaal, bron: 'kw' }; }
  }
  const relevant = POSTEN.filter((p) => !p.alleen || p.alleen === type);
  const aanwezig = relevant.filter((p) => (inv.posten || []).includes(p.id));
  const ontbreekt = relevant.filter((p) => !(inv.posten || []).includes(p.id));
  const vragen = [...ontbreekt.filter((p) => p.kern), ...ontbreekt.filter((p) => !p.kern), ...aanwezig].slice(0, 5).map((p) => p.vraag);
  return { type, typeNaam: T.naam, prijs, ref, refNaam, ratio, oordeel, dureLijst, restNaLijst, isde, netto2026: isde && prijs ? prijs - isde.k2026 : null, netto2027: isde && prijs ? prijs - isde.k2027 : null, aanwezig, ontbreekt, vragen };
}
