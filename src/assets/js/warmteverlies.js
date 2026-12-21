// Warmteverliesberekening hele woning. Rekent met ./lib/warmteverlies.js. Niets verlaat de browser.
import { warmteverlies, advies, geometrie, POST_NAMEN } from './lib/warmteverlies.js';

const $ = (id) => document.getElementById(id);
const form = $('wv-form');
const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
const waarde = (name) => form.querySelector(`[name="${name}"]:checked`)?.value ?? form.elements[name]?.value;

function invoer() {
  const opp = {};
  for (const k of ['gevel', 'glas', 'dak', 'vloer']) opp[k] = $(`wv-opp-${k}`).value;
  return {
    type: waarde('type'), bouwjaar: $('wv-bouwjaar').value, m2: $('wv-m2').value, lagen: $('wv-lagen').value, positie: $('wv-positie').value,
    glas: $('wv-glas').value, ventilatie: $('wv-ventilatie').value, kieren: $('wv-kieren').value, binnen: $('wv-binnen').value,
    nachtverlaging: $('wv-nacht').checked, iso: { gevel: $('wv-iso-gevel').checked, dak: $('wv-iso-dak').checked, vloer: $('wv-iso-vloer').checked }, opp,
  };
}

const SOORT = {
  allelectric: 'Je woning is geschikt voor een all-electric warmtepomp.',
  'hybride-of-isoleren': 'Een hybride warmtepomp past nu. Voor all-electric loont eerst isoleren of grotere radiatoren.',
  hybride: 'Je woning verliest veel warmte. Kies een hybride warmtepomp en isoleer eerst waar het kan.',
};

function reken() {
  const inv = invoer();
  $('wv-positie-veld').hidden = inv.type !== 'appartement';
  $('wv-lagen-veld').hidden = inv.type === 'appartement';
  const g = geometrie(inv);
  for (const k of ['gevel', 'glas', 'dak', 'vloer']) $(`wv-opp-${k}`).placeholder = nl(g[k]);
  const r = warmteverlies(inv);
  const a = advies(r, { radiatoren: $('wv-afgifte').value });
  $('wv-kw').textContent = `${nl(r.kw, 1)} kW`;
  $('wv-wm2').textContent = `${nl(r.wm2)} W per m² bij -10 °C buiten en ${nl(r.binnen)} °C binnen`;
  $('wv-label').textContent = { laag: 'Laag warmteverlies', gemiddeld: 'Gemiddeld warmteverlies', hoog: 'Hoog warmteverlies' }[a.label];
  $('wv-label').className = `wv-label ${a.label}`;
  $('wv-ae').textContent = `${a.allelectric} kW`;
  $('wv-hy').textContent = `${a.hybride} kW`;
  $('wv-soort').textContent = SOORT[a.soort];
  const rij = Object.entries(r.posten).filter(([, w]) => w > 0.5).sort((x, y) => y[1] - x[1]);
  $('wv-posten').innerHTML = rij.map(([p, w]) => `<tr><td>${POST_NAMEN[p]}</td><td>${nl(w)} W</td><td>${nl((w / r.totaal) * 100)}%</td></tr>`).join('') + `<tr class="total"><td>Totaal</td><td>${nl(r.totaal)} W</td><td>100%</td></tr>`;
  const grootste = rij[0] ? POST_NAMEN[rij[0][0]].toLowerCase() : '';
  $('wv-tip').textContent = grootste ? `Het meeste warmte verlies je via: ${grootste}.` : '';
}
form.addEventListener('input', reken);
form.addEventListener('change', reken);
form.addEventListener('submit', (e) => e.preventDefault());
reken();

// Betaald rapport: invoer naar wpm-rapport, daarna naar de betaalpagina van Mollie.
const koop = $('wv-koop-form');
if (koop) koop.addEventListener('submit', async (e) => {
  e.preventDefault();
  const st = $('wv-koop-status'); const knop = koop.querySelector('button');
  const email = $('wv-email').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { st.textContent = 'Vul een geldig e-mailadres in.'; $('wv-email').focus(); return; }
  knop.disabled = true; st.textContent = 'Je gaat naar de betaalpagina…';
  try {
    const inv = invoer(); inv.afgifte = $('wv-afgifte').value;
    const r = await fetch('https://wpm-rapport.matchteller.workers.dev/bestel', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ invoer: inv, naam: $('wv-naam').value.trim(), email }) });
    const j = await r.json();
    if (j.ok && /^https:\/\/[a-z0-9.-]*mollie\.com\//.test(j.checkout)) { location.href = j.checkout; return; }
    st.textContent = j.fout === 'nog niet actief' ? 'Het rapport is nog niet te koop. Probeer het later nog eens.' : 'Dat lukte niet. Probeer het nog eens.';
  } catch { st.textContent = 'Dat lukte niet. Controleer je verbinding en probeer het nog eens.'; }
  knop.disabled = false;
});
