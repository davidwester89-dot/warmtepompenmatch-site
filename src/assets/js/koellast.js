// Koellast per kamer. Rekent met ./lib/koellast.js. Niets verlaat de browser tot je bestelt.
import { KAMERS, ZON, ZONWERING, POST, startKamers, koellast, compleet } from './lib/koellast.js';
import { initBestel, geenKopie } from './bestel.js';

const $ = (id) => document.getElementById(id);
const form = $('kl-form'); const lijst = $('kl-kamers');
const v = (n) => form.elements[n]?.value ?? '';
const woning = () => ({ bouwjaar: v('bouwjaar'), glas: v('glas'), massa: v('massa'), isoDak: form.elements['iso-dak'].checked, buiten: v('buiten'), binnen: v('binnen') });
let kamers = startKamers();
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]);
const opts = (o, sel) => Object.entries(o).map(([k, x]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${x.naam}</option>`).join('');
const komma = (x) => esc(String(x ?? '').replace('.', ','));
const nl = (n) => n.toLocaleString('nl-NL', { maximumFractionDigits: 0 });
geenKopie($('wv-result'));

function teken() {
  lijst.innerHTML = kamers.map((k, i) => `<fieldset class="km" data-i="${i}"><legend>${KAMERS[k.functie].naam}</legend><button type="button" class="km-weg" data-weg aria-label="Verwijder ${KAMERS[k.functie].naam.toLowerCase()}">×</button>
<div class="km-rij"><div class="field"><label for="kl-${i}-f">Kamer</label><select id="kl-${i}-f" data-k="functie">${opts(KAMERS, k.functie)}</select></div><div class="field"><label for="kl-${i}-m">Vloer</label><div class="inline"><input type="text" inputmode="decimal" id="kl-${i}-m" data-k="m2" value="${komma(k.m2)}"><span class="unit">m²</span></div></div><div class="field"><label for="kl-${i}-p">Personen</label><input type="text" inputmode="numeric" id="kl-${i}-p" data-k="personen" value="${komma(k.personen)}" placeholder="${KAMERS[k.functie].pers}"></div></div>
${k.ramen.map((r, j) => `<div class="km-rij" data-j="${j}"><div class="field"><label for="kl-${i}-${j}-g">Ramen</label><div class="inline"><input type="text" inputmode="decimal" id="kl-${i}-${j}-g" data-r="glas" value="${komma(r.glas)}"><span class="unit">m²</span></div></div><div class="field"><label for="kl-${i}-${j}-k">Kant</label><select id="kl-${i}-${j}-k" data-r="kant">${opts(ZON, r.kant)}</select></div>${k.ramen.length > 1 ? `<button type="button" class="km-weg" data-weg-r aria-label="Verwijder ramen ${j + 1}">×</button>` : ''}</div>`).join('')}
<button type="button" class="km-plus" data-plus-r>Ramen aan een andere kant</button>
<div class="km-rij"><div class="field"><label for="kl-${i}-z">Zonwering</label><select id="kl-${i}-z" data-k="zonwering">${opts(ZONWERING, k.zonwering)}</select></div><label class="check"><input type="checkbox" data-k="dak"${k.dak ? ' checked' : ''}><span>Direct onder het dak</span></label></div></fieldset>`).join('');
  reken();
}
function reken() {
  const klaar = compleet(kamers);
  $('kl-leeg').hidden = klaar; $('kl-klaar').hidden = !klaar;
  if (!klaar) return;
  // Alleen aandelen en volgorde; watt per kamer en het vermogen staan in het rapport.
  const r = koellast(woning(), kamers);
  const rij = Object.entries(r.posten).filter(([, w]) => w > 0.5).sort((a, b) => b[1] - a[1]);
  $('kl-posten').innerHTML = rij.map(([p, w]) => `<tr><td>${POST[p]}</td><td class="wv-balk"><span style="width:${Math.round((w / rij[0][1]) * 100)}%"></span></td><td>${nl((w / r.totaal) * 100)}%</td></tr>`).join('');
  $('kl-volgorde').innerHTML = [...r.kamers].sort((a, b) => b.wm2 - a.wm2).map((x) => `<li>${x.naam}</li>`).join('');
  const min = r.kamers.map((x) => ({ naam: x.naam, p: (1 - x.metScreen / x.watt) * 100 })).filter((x) => x.p >= 3).sort((a, b) => b.p - a.p);
  $('kl-screen').innerHTML = min.length ? min.map((x) => `<li><strong>${x.naam}:</strong> ${nl(x.p)}% minder koeling nodig</li>`).join('') : '<li>Je hebt overal al buitenzonwering of weinig zon.</li>';
}
form.addEventListener('input', (e) => { if (!lijst.contains(e.target)) reken(); });
form.addEventListener('submit', (e) => e.preventDefault());
lijst.addEventListener('input', (e) => {
  const i = Number(e.target.closest('[data-i]')?.dataset.i); const k = kamers[i]; if (!k) return;
  const w = e.target.type === 'checkbox' ? e.target.checked : e.target.value.replace(',', '.');
  if (e.target.dataset.r) k.ramen[Number(e.target.closest('[data-j]').dataset.j)][e.target.dataset.r] = w;
  if (e.target.dataset.k) k[e.target.dataset.k] = w;
  if (e.target.dataset.k === 'functie') { teken(); $(`kl-${i}-f`)?.focus(); return; }
  reken();
});
lijst.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const i = Number(b.closest('[data-i]').dataset.i);
  if ('weg' in b.dataset) kamers.splice(i, 1);
  if ('wegR' in b.dataset) kamers[i].ramen.splice(Number(b.closest('[data-j]').dataset.j), 1);
  if ('plusR' in b.dataset && kamers[i].ramen.length < 4) kamers[i].ramen.push({ glas: '', kant: 'w' });
  teken();
});
$('kl-plus').addEventListener('click', () => { if (kamers.length < 20) kamers.push({ functie: 'slaapkamer', m2: '12', ramen: [{ glas: '2', kant: 'z' }], zonwering: 'geen', dak: false, personen: '' }); teken(); });
teken();
initBestel({ product: 'koellast', invoer: () => ({ ...woning(), kamers }), mist: () => (compleet(kamers) ? '' : 'Vul eerst minstens één kamer in.'), naar: () => lijst });
