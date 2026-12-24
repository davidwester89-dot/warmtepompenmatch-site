// Radiatorencheck. Rekent met ./lib/radiatoren.js. Niets verlaat de browser tot je bestelt.
import { TYPES, startKamers, radiatoren, gevuld } from './lib/radiatoren.js';
import { FUNCTIES } from './lib/ruimtes.js';
import { initBestel, geenKopie } from './bestel.js';

const $ = (id) => document.getElementById(id);
const form = $('rd-form'); const lijst = $('rd-kamers');
const v = (n) => form.elements[n]?.value ?? '';
const c = (n) => !!form.elements[n]?.checked;
const woning = () => ({ type: v('type'), bouwjaar: v('bouwjaar'), m2: v('m2'), lagen: v('lagen'), positie: v('positie'), glas: v('glas'), ventilatie: v('ventilatie'), kieren: v('kieren'), iso: { gevel: c('iso-gevel'), dak: c('iso-dak'), vloer: c('iso-vloer') } });
let kamers = []; let aangepast = false;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]);
const opts = (o, sel) => Object.entries(o).map(([k, x]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${x.naam}</option>`).join('');
const komma = (x) => esc(String(x ?? '').replace('.', ','));
geenKopie($('wv-result'));

function radiator(r, i, j, n) {
  const id = `rd-${i}-${j}`;
  const maat = r.type === 'vloer' ? '' : r.type === 'watt' ? `<div class="field"><label for="${id}-w">Vermogen</label><div class="inline"><input type="text" inputmode="decimal" id="${id}-w" data-r="watt" value="${komma(r.watt)}"><span class="unit">W</span></div></div>`
    : `<div class="field"><label for="${id}-h">Hoogte</label><div class="inline"><input type="text" inputmode="decimal" id="${id}-h" data-r="h" value="${komma(r.h)}"><span class="unit">cm</span></div></div><div class="field"><label for="${id}-l">Lengte</label><div class="inline"><input type="text" inputmode="decimal" id="${id}-l" data-r="l" value="${komma(r.l)}"><span class="unit">cm</span></div></div>`;
  return `<div class="km-rij" data-j="${j}"><div class="field km-breed"><label for="${id}-t">Radiator${n > 1 ? ` ${j + 1}` : ''}</label><select id="${id}-t" data-r="type">${opts(TYPES, r.type)}</select></div>${maat}${n > 1 ? `<button type="button" class="km-weg" data-weg-r aria-label="Verwijder radiator ${j + 1}">×</button>` : ''}</div>`;
}
function teken() {
  lijst.innerHTML = kamers.map((k, i) => `<fieldset class="km" data-i="${i}"><legend>${FUNCTIES[k.functie].naam}</legend><button type="button" class="km-weg" data-weg aria-label="Verwijder ${FUNCTIES[k.functie].naam.toLowerCase()}">×</button>
<div class="km-rij"><div class="field"><label for="rd-${i}-f">Kamer</label><select id="rd-${i}-f" data-k="functie">${opts(FUNCTIES, k.functie)}</select></div><div class="field"><label for="rd-${i}-m">Vloer</label><div class="inline"><input type="text" inputmode="decimal" id="rd-${i}-m" data-k="m2" value="${komma(k.m2)}"><span class="unit">m²</span></div></div><div class="field"><label for="rd-${i}-g">Ramen</label><div class="inline"><input type="text" inputmode="decimal" id="rd-${i}-g" data-k="glas" value="${komma(k.glas)}"><span class="unit">m²</span></div></div></div>
${k.radiatoren.map((r, j) => radiator(r, i, j, k.radiatoren.length)).join('')}<button type="button" class="km-plus" data-plus-r>Nog een radiator in deze kamer</button></fieldset>`).join('');
  reken();
}
function reken() {
  $('rd-positie-veld').hidden = v('type') !== 'appartement'; $('rd-lagen-veld').hidden = v('type') === 'appartement';
  const vol = kamers.filter(gevuld).length;
  $('rd-leeg').hidden = vol > 0; $('rd-klaar').hidden = vol === 0;
  if (!vol) return;
  $('rd-teller').textContent = vol < kamers.length ? `Je hebt ${vol} van de ${kamers.length} kamers ingevuld. Alleen die komen in je rapport.` : 'Alle kamers zijn ingevuld.';
  // Alleen de volgorde; watt en graden per kamer staan in het rapport.
  $('rd-volgorde').innerHTML = radiatoren(woning(), kamers).krap.map((x) => `<li>${x.naam}</li>`).join('');
}
const opnieuw = () => { kamers = startKamers(woning()); aangepast = false; teken(); };
form.addEventListener('input', (e) => { if (lijst.contains(e.target)) return; if (!aangepast && ['type', 'm2', 'lagen', 'positie'].includes(e.target.name)) opnieuw(); else reken(); });
form.addEventListener('submit', (e) => e.preventDefault());
lijst.addEventListener('input', (e) => {
  const i = Number(e.target.closest('[data-i]')?.dataset.i); const k = kamers[i]; if (!k) return;
  aangepast = true; const w = e.target.value.replace(',', '.');
  if (e.target.dataset.k) { k[e.target.dataset.k] = w; if (e.target.dataset.k === 'functie') { teken(); $(`rd-${i}-f`)?.focus(); return; } }
  if (e.target.dataset.r) { const j = Number(e.target.closest('[data-j]').dataset.j); k.radiatoren[j][e.target.dataset.r] = w; if (e.target.dataset.r === 'type') { teken(); $(`rd-${i}-${j}-t`)?.focus(); return; } }
  reken();
});
lijst.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const i = Number(b.closest('[data-i]').dataset.i); aangepast = true;
  if ('weg' in b.dataset) kamers.splice(i, 1);
  if ('wegR' in b.dataset) kamers[i].radiatoren.splice(Number(b.closest('[data-j]').dataset.j), 1);
  if ('plusR' in b.dataset && kamers[i].radiatoren.length < 5) kamers[i].radiatoren.push({ type: 't22', h: '60', l: '' });
  teken();
});
$('rd-plus').addEventListener('click', () => { aangepast = true; if (kamers.length < 25) kamers.push({ functie: 'slaapkamer', m2: 10, basis: 10, gevel: 6, glas: 2, dak: 0, vloer: 0, buren: 0, onverwarmd: 0, radiatoren: [{ type: 't22', h: '60', l: '' }] }); teken(); });
$('rd-reset').addEventListener('click', opnieuw);
opnieuw();
initBestel({ product: 'radiatoren', invoer: () => ({ ...woning(), kamers: kamers.filter(gevuld) }), mist: () => (kamers.some(gevuld) ? '' : 'Vul eerst de lengte van je radiatoren in.'), naar: () => lijst });
