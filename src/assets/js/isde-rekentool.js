// ISDE-rekentool: kopen in 2026 of in 2027. Rekent met ./lib/kosten.js. Niets verlaat de browser.
import { isdeVerschil, eur, ISDE_MAX_KW } from './lib/kosten.js';

const $ = (id) => document.getElementById(id);
const form = $('isde-form');
const kwVan = () => { const v = parseFloat(String($('kw').value).replace(',', '.')); return Number.isFinite(v) ? Math.min(ISDE_MAX_KW, Math.max(0, v)) : 0; };
const DEADLINE = new Date('2027-01-01T00:00:00+01:00');

function dagen() {
  const ms = DEADLINE - Date.now();
  const el = $('r-dagen');
  if (!el) return ms > 0;
  if (ms <= 0) { el.textContent = 'De overgangsregeling is voorbij: kopen in 2026 kan niet meer.'; return false; }
  const d = Math.ceil(ms / 86400000);
  el.textContent = d === 1 ? 'Nog 1 dag om te kopen tegen de regels van 2026.' : `Nog ${d} dagen om te kopen tegen de regels van 2026.`;
  return true;
}

function vul(prefix, r) {
  $(`${prefix}-start`).textContent = eur(r.delen.start);
  $(`${prefix}-kw`).textContent = eur(r.delen.vermogen);
  $(`${prefix}-label`).textContent = eur(r.delen.label);
  $(`${prefix}-slim`).textContent = eur(r.delen.slim);
  $(`${prefix}-tot`).textContent = eur(r.totaal);
}

function reken() {
  const eerste = form.querySelector('input[name="eerste"]:checked')?.value !== 'nee';
  const v = isdeVerschil({ kw: kwVan(), aPlus3: $('aplus').checked, slim: $('slim').checked, eerste });
  vul('a', v.k2026); vul('b', v.k2027);
  $('r-2026').textContent = eur(v.k2026.totaal);
  $('r-2027').textContent = eur(v.k2027.totaal);
  const open = dagen();
  const big = $('r-big'); const sub = $('r-sub');
  if (!open) { big.textContent = eur(v.k2027.totaal); sub.textContent = 'ISDE-subsidie bij aankoop in 2027'; big.className = 'big'; return; }
  if (v.verschil > 0) { big.textContent = `${eur(v.verschil)} meer`; sub.textContent = 'als je uiterlijk 31 december 2026 koopt'; big.className = 'big pos'; }
  else if (v.verschil < 0) { big.textContent = `${eur(-v.verschil)} meer`; sub.textContent = 'als je in 2027 koopt'; big.className = 'big neg'; }
  else { big.textContent = 'Gelijk'; sub.textContent = 'in 2026 en in 2027'; big.className = 'big'; }
}
form.addEventListener('input', reken);
form.addEventListener('change', reken);
form.addEventListener('submit', (e) => e.preventDefault());
reken();

const kopie = $('embed-kopie');
if (kopie) kopie.addEventListener('click', async () => {
  const code = $('embed-code');
  try { await navigator.clipboard.writeText(code.value); kopie.textContent = 'Gekopieerd'; }
  catch { code.select(); kopie.textContent = 'Selecteer en kopieer'; }
});
