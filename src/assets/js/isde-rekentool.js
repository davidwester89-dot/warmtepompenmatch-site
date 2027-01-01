// ISDE-rekentool 2027 (sinds 1-1-2027: hoofduitkomst = 2027; bedrag 2026 alleen voor wie in 2026 kocht). Rekent met ./lib/kosten.js. Niets verlaat de browser.
import { isdeVerschil, eur, ISDE_MAX_KW } from './lib/kosten.js';

const $ = (id) => document.getElementById(id);
const form = $('isde-form');
const kwVan = () => { const v = parseFloat(String($('kw').value).replace(',', '.')); return Number.isFinite(v) ? Math.min(ISDE_MAX_KW, Math.max(0, v)) : 0; };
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
  const big = $('r-big'); const sub = $('r-sub');
  big.textContent = eur(v.k2027.totaal); sub.textContent = 'ISDE-subsidie bij aankoop in 2027'; big.className = 'big';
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
