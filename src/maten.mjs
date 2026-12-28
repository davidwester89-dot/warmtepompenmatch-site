// Buitenunits op schaal (27-12-2026): maten in cm uit de documentatie van het merk, naast een kliko (240 l) en een wasmachine.
// Per merk één model dat voor een gewone woning past. Alleen tijdens de build; de tekening is een kleine inline SVG.
import { esc } from './layout.mjs';

// b = breedte, h = hoogte, d = diepte (cm, afgerond). db = geluidsdruk op 3 meter die het merk zelf noemt.
export const MATEN = {
  quatt: { naam: 'Quatt', model: 'Quatt Hybrid (één unit)', b: 105, h: 70, d: 38, zin: 'Lager dan een wasmachine en bijna twee keer zo breed. Bij de Hybrid Duo staan er twee.', bron: ['Quatt: afmetingen Quatt Hybrid', 'https://www.quatt.io/waarom-quatt/hybride-warmtepomp/specificaties-unit'] },
  daikin: { naam: 'Daikin', model: 'Daikin Altherma 4 H', b: 122, h: 96, d: 54, db: 28, zin: 'Iets lager dan een kliko en zo breed als twee wasmachines naast elkaar.', bron: ['Daikin: maten Altherma 4 H', 'https://catalogues.daikin.eu/flipbooks/EN/General_catalogue/03heating/108/'] },
  mitsubishi: { naam: 'Mitsubishi Electric', model: 'Ecodan PUZ-WZ (5 en 6 kW)', b: 105, h: 102, d: 50, zin: 'Bijna zo hoog als een kliko en anderhalf keer zo breed.', bron: ['Mitsubishi Electric: programma Ecodan (PDF)', 'https://www.mitsubishi-les.com/de-m/dam-upload/cbecodannl.pdf?rev=277862'] },
  vaillant: { naam: 'Vaillant', model: 'aroTHERM plus (3 en 5 kW)', b: 110, h: 77, d: 45, db: 27.5, zin: 'Iets lager dan een wasmachine en bijna twee keer zo breed. De 7 kW is 97 cm hoog, de 10 en 12 kW zijn 157 cm hoog.', bron: ['Vaillant: technische fiche aroTHERM plus (PDF)', 'https://www.vaillant.be/arotherm-plus/vai-166-tf-arothermplus-vwl230v-02-1762998.pdf'] },
  nefitbosch: { naam: 'Nefit Bosch', model: 'Compress 5800i AW (4 tot 7 kW)', b: 110, h: 80, d: 54, db: 26.5, zin: 'Bijna zo hoog als een wasmachine en bijna twee keer zo breed.', bron: ['Nefit Bosch: brochure Compress 5800i AW (PDF)', 'https://www.woonwijzerwinkel.nl/wp-content/uploads/2022/12/Brochure-Nefit-Bosch-monoblock-Compress-5800i-AW.pdf'] },
  itho: { naam: 'Itho Daalderop', model: 'Amber 65 en 95', b: 125, h: 86, d: 44, zin: 'Zo hoog als een wasmachine en twee keer zo breed.', bron: ['Itho Daalderop: leaflet Amber (PDF)', 'https://ithodaalderop.compano.com/Data/Environments/000001/Attachment/Bijlage/Leaflet%20Amber_WEB.pdf'] },
  remeha: { naam: 'Remeha', model: 'Elga Ace (6 kW)', b: 88, h: 63, d: 35, zin: 'Een slag groter dan een flinke reiskoffer.', bron: ['New Heating: maten Remeha Elga Ace 6 kW', 'https://new-heating.com/en/remeha-elga-ace-awhpt-outdoor-unit-6-kw.html'] },
  panasonic: { naam: 'Panasonic', model: 'Aquarea L (5 tot 9 kW)', b: 98, h: 100, d: 43, zin: 'Iets lager dan een kliko en ruim een derde breder.', bron: ['Panasonic: brochure Aquarea L (PDF)', 'https://www.panasonicproclub.com/uploads/NL/catalogues/Aquarea%20L%20Brochure%20NL%20LR.pdf'] },
  intergas: { naam: 'Intergas', model: 'Xtend Eco 5', b: 101, h: 72, d: 38, zin: 'Lager dan een wasmachine en ruim anderhalf keer zo breed.', bron: ['Intergas: installatievoorschrift Xtend Eco (PDF)', 'https://www.intergas-verwarming.nl/app/uploads/2025/12/88104400e-Installatievoorschrift-Xtend-Eco.pdf'] },
  nibe: { naam: 'NIBE', model: 'S2125', b: 113, h: 108, d: 62, zin: 'Zo hoog als een kliko en ruim anderhalf keer zo breed.', bron: ['Duurzaam Thuislab: NIBE S2125, maten en geluid', 'https://duurzaamthuislab.nl/posts/nibe-warmtepomp-review-2026/'] },
  lg: { naam: 'LG', model: 'Therma V R290 (7 en 9 kW)', b: 132, h: 102, d: 52, zin: 'Iets lager dan een kliko en bijna twee keer zo breed.', bron: ['LG: datablad Therma V R290 Monobloc (PDF)', 'https://www.heizungsdiscount24.de/pdf/LG-Waermepumpe-Therma-V-R290-Monobloc-HM091HF-Datenblatt.pdf'] },
};
const KLIKO = { b: 58, h: 107 };
const WAS = { b: 60, h: 85 };

const unit = (x, y, m) => {
  const r = Math.min(m.h * 0.36, m.b * 0.27); const cx = x + m.b * 0.36; const cy = y + m.h / 2;
  return `<rect x="${x}" y="${y}" width="${m.b}" height="${m.h - 4}" rx="4" fill="#fff" stroke="#1d4a31" stroke-width="2"/><path d="M${x + 12} ${y + m.h - 4}v4M${x + m.b - 12} ${y + m.h - 4}v4" stroke="#1d4a31" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="#e3f0e5" stroke="#1d4a31" stroke-width="2"/>${[0.66, 0.33].map((f) => `<circle cx="${cx}" cy="${cy}" r="${(r * f).toFixed(1)}" fill="none" stroke="#1d4a31" stroke-width="1.2"/>`).join('')}<path d="M${x + m.b * 0.74} ${y + 6}v${m.h - 16}" stroke="#b6d3bb" stroke-width="2"/>`;
};
const kliko = (x, g) => `<path d="M${x + 4} ${g - 92}h50l-5 86h-40z" fill="#c9d6c6" stroke="#56615a" stroke-width="2" stroke-linejoin="round"/><rect x="${x}" y="${g - KLIKO.h}" width="${KLIKO.b}" height="15" rx="4" fill="#aebdab" stroke="#56615a" stroke-width="2"/><circle cx="${x + 13}" cy="${g - 7}" r="7" fill="#56615a"/>`;
const was = (x, g) => `<rect x="${x}" y="${g - WAS.h}" width="${WAS.b}" height="${WAS.h}" rx="3" fill="#eef1ed" stroke="#56615a" stroke-width="2"/><path d="M${x} ${g - 70}h${WAS.b}" stroke="#56615a" stroke-width="1.5"/><circle cx="${x + 30}" cy="${g - 35}" r="20" fill="#fff" stroke="#56615a" stroke-width="2"/><circle cx="${x + 49}" cy="${g - 77}" r="3" fill="#56615a"/>`;

/** Tekening op schaal: 1 of 2 units naast een kliko en een wasmachine. */
export function schaalSvg(ids) {
  const lijst = ids.map((id) => MATEN[id]);
  const gat = 26; const g = 118; let x = 10; let uit = ''; let lbl = '';
  const tekst = (mx, a, b) => `<text x="${mx}" y="${g + 17}" text-anchor="middle" font-weight="700">${esc(a)}</text><text x="${mx}" y="${g + 32}" text-anchor="middle" fill="#56615a">${esc(b)}</text>`;
  for (const m of lijst) { uit += unit(x, g - m.h, m); lbl += tekst(x + m.b / 2, m.naam, `${m.b} × ${m.h} cm`); x += m.b + gat; }
  uit += kliko(x, g); lbl += tekst(x + 29, 'Kliko', `${KLIKO.h} cm hoog`); x += KLIKO.b + gat + 6;
  if (lijst.length === 1) { uit += was(x, g); lbl += tekst(x + 30, 'Wasmachine', `${WAS.h} cm hoog`); x += WAS.b + 24; } else x += 8;
  const alt = `Op schaal getekend: ${lijst.map((m) => `${m.naam} ${m.model.replace(`${m.naam} `, '')} van ${m.b} bij ${m.h} cm`).join(', ')}, naast een kliko van ${KLIKO.h} cm hoog${lijst.length === 1 ? ` en een wasmachine van ${WAS.h} cm hoog` : ''}.`;
  return `<svg class="schaal" viewBox="0 0 ${x} ${g + 40}" role="img" aria-label="${esc(alt)}" font-family="inherit" font-size="12.5" fill="#15211a"><path d="M0 ${g}h${x}" stroke="#56615a" stroke-width="2"/>${uit}${lbl}</svg>`;
}
const cm = (m) => `${m.b} cm breed, ${m.h} cm hoog en ${m.d} cm diep`;
const komma = (n) => String(n).replace('.', ',');
const stil = (m) => (m.db ? `<p>${esc(m.naam)} noemt ${komma(m.db)} dB(A) op 3 meter. Dat ligt onder een tikkende klok op 1 meter (30 dB(A)). <a href="/warmtepomp-geluid/#horen">Luister naar het verschil tussen 30, 40 en 60 dB</a>.</p>` : '<p>Benieuwd hoe hard 40 dB is, de grens bij de buren in de avond en nacht? <a href="/warmtepomp-geluid/#horen">Luister naar het verschil</a>.</p>');

/** Echte foto's van geplaatste units, met vrije licentie. Bron en maker staan in de bronnenlijst onderaan de pagina. */
export const FOTOS = {
  vaillant: { naam: 'vaillant-buitenunit', b: 1280, h: 853, alt: 'Buitenunit Vaillant aroTHERM plus op een grindbed naast een huis, met een auto erachter', bron: ['Foto Vaillant: Mueller felix, CC BY-SA 4.0 (verkleind)', 'https://commons.wikimedia.org/wiki/File:W%C3%A4rmepumpe_Au%C3%9Feneinheit.jpg'] },
  mitsubishi: { naam: 'mitsubishi-buitenunit', b: 1280, h: 1200, alt: 'Buitenunit van Mitsubishi Electric met twee ventilatoren, op het gras tegen een witte muur', bron: ['Foto Mitsubishi Electric: Djm-leighpark, CC BY-SA 4.0 (bijgesneden)', 'https://commons.wikimedia.org/wiki/File:Tuppenny_Barn_heat_pump_unit.jpg'] },
};
export const fotoHtml = (f) => `<figure class="post-fig"><img src="/img/merken/${f.naam}-1200.webp" srcset="/img/merken/${f.naam}-600.webp 600w, /img/merken/${f.naam}-1200.webp 1200w" sizes="(max-width: 760px) calc(100vw - 40px), 700px" width="${f.b}" height="${f.h}" alt="${esc(f.alt)}" loading="lazy" decoding="async"></figure>`;

/** Blok voor een merkpagina. */
export function maatBlok(id) {
  const m = MATEN[id]; const f = FOTOS[id];
  return `<h2 id="maat">Hoe groot is de buitenunit van ${esc(m.naam)}?</h2><p>De ${esc(m.model)} ${/ en \d/.test(m.model.replace(/\(.*?\)/g, '')) ? 'zijn' : 'is'} ${cm(m)}. ${esc(m.zin)}</p>${schaalSvg([id])}${f ? fotoHtml(f) : ''}${stil(m)}`;
}
/** Blok voor een vergelijking van twee merken. */
export function maatVs(a, b) {
  const A = MATEN[a]; const B = MATEN[b];
  return `<h2 id="maat">Hoe groot zijn de buitenunits?</h2><p>Op schaal naast een kliko: links de ${esc(A.model)} (${cm(A)}), rechts de ${esc(B.model)} (${cm(B)}). Meer vermogen betekent vaak een grotere unit. Alle maten staan bij <a href="/blog/hoe-groot-is-een-warmtepomp/">hoe groot is een warmtepomp</a>.</p>${schaalSvg([a, b])}`;
}
export const maatBronnen = (...ids) => ids.flatMap((id) => [MATEN[id].bron, FOTOS[id]?.bron].filter(Boolean));

/** Tabel met alle maten, voor de blog. */
export const matenTabel = () => `<div class="table-wrap"><table class="data"><thead><tr><th>Merk en model</th><th>Breed</th><th>Hoog</th><th>Diep</th></tr></thead><tbody>${Object.values(MATEN).map((m) => `<tr><td>${esc(m.model.startsWith(m.naam) ? m.model : `${m.naam} ${m.model}`)}</td><td>${m.b} cm</td><td>${m.h} cm</td><td>${m.d} cm</td></tr>`).join('')}</tbody></table></div>`;
