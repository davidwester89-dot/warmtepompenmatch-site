// Warmteverliesberekening hele woning. Rekent met ./lib/warmteverlies.js. Niets verlaat de browser.
import { warmteverlies, advies, geometrie, scenarios, POST_NAMEN } from './lib/warmteverlies.js';
import { FUNCTIES, sjabloon, perRuimte } from './lib/ruimtes.js';

const $ = (id) => document.getElementById(id);
const form = $('wv-form');
const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
// 24-12: geen vermogen op de toolpagina (ook niet geblurd); kW, W en watt per kamer staan alleen in het betaalde rapport.
const VERBERG = document.getElementById('wv-result')?.dataset.verberg === '1';
// Uitkomsten niet kopiëren: geen selectie, kopieer- of contextmenu in het uitkomstblok en de kamertabel (invoervelden blijven werken).
if (VERBERG) for (const el of [document.getElementById('wv-result'), document.getElementById('per-ruimte')]) {
  if (!el) continue;
  for (const ev of ['copy', 'cut', 'contextmenu', 'selectstart', 'dragstart']) el.addEventListener(ev, (e) => { if (!e.target.closest('input, select')) e.preventDefault(); });
}
const waarde = (name) => form.querySelector(`[name="${name}"]:checked`)?.value ?? form.elements[name]?.value;

function invoer() {
  const opp = {};
  for (const k of ['gevel', 'glas', 'dak', 'vloer']) opp[k] = $(`wv-opp-${k}`).value;
  return {
    type: waarde('type'), bouwjaar: $('wv-bouwjaar').value, m2: $('wv-m2').value, lagen: $('wv-lagen').value, positie: $('wv-positie').value,
    glas: $('wv-glas').value, ventilatie: $('wv-ventilatie').value, kieren: $('wv-kieren').value, binnen: $('wv-binnen').value,
    nachtverlaging: $('wv-nacht').checked, iso: { gevel: $('wv-iso-gevel').checked, dak: $('wv-iso-dak').checked, vloer: $('wv-iso-vloer').checked }, opp,
    ...(kamers ? { ruimtes: kamers } : {}),
  };
}

// ---- Per kamer ----
let kamers = null;
const VELD = ['m2', 'gevel', 'glas', 'dak', 'vloer', 'buren', 'onverwarmd'];
const fOpts = (sel) => Object.entries(FUNCTIES).map(([k, f]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${f.naam}</option>`).join('');
function tekenKamers() {
  $('wv-r-rijen').innerHTML = kamers.map((k, i) => `<tr data-i="${i}"><td><select data-k="functie" aria-label="Soort kamer ${i + 1}">${fOpts(k.functie)}</select></td>${VELD.map((v) => `<td><input type="text" inputmode="decimal" data-k="${v}" value="${String(k[v] ?? 0).replace('.', ',')}" aria-label="${v} kamer ${i + 1}"></td>`).join('')}<td><input type="text" inputmode="decimal" data-k="t" value="${k.t ?? ''}" placeholder="${FUNCTIES[k.functie].t}" aria-label="Temperatuur kamer ${i + 1}"></td><td class="n" data-uit="${i}"></td><td><button type="button" class="wv-r-weg" data-weg="${i}" aria-label="Verwijder kamer ${i + 1}">×</button></td></tr>`).join('');
  rekenKamers();
}
function rekenKamers() {
  if (!kamers) return;
  const w = invoer();
  const r = perRuimte(w, kamers);
  r.ruimtes.forEach((x, i) => { const c = document.querySelector(`[data-uit="${i}"]`); if (c) c.textContent = VERBERG ? `${nl((x.totaal / r.somVertrekken) * 100)}%` : `${nl(x.totaal)} W`; });
  if ($('wv-r-kw')) $('wv-r-kw').textContent = `${nl(r.kw, 1)} kW voor de hele woning`;
  $('wv-r-sub').textContent = VERBERG ? 'Per kamer zie je hier het aandeel in het totale verlies. Het vermogen per kamer in watt, voor je radiatoren of vloerverwarming, staat in je rapport.' : `${nl(r.wm2)} W per m². Opgeteld per kamer: ${nl(r.somVertrekken / 1000, 1)} kW (zo groot moeten de radiatoren samen zijn).`;
}
const rStart = $('wv-r-start');
if (rStart) {
  const verdeel = () => { kamers = sjabloon(invoer()); $('wv-r').hidden = false; rStart.hidden = true; tekenKamers(); };
  rStart.addEventListener('click', verdeel);
  $('wv-r-reset').addEventListener('click', verdeel);
  $('wv-r-plus').addEventListener('click', () => { kamers.push({ functie: 'slaapkamer', naam: 'Slaapkamer', m2: 10, h: 2.6, gevel: 6, glas: 2, dak: 0, vloer: 0, buren: 0, onverwarmd: 0 }); tekenKamers(); });
  $('wv-r-rijen').addEventListener('input', (e) => {
    const tr = e.target.closest('tr'); const k = e.target.dataset.k; if (!tr || !k) return;
    const i = Number(tr.dataset.i);
    kamers[i][k] = k === 'functie' ? e.target.value : e.target.value.replace(',', '.');
    if (k === 'functie') { kamers[i].naam = FUNCTIES[e.target.value].naam; tr.querySelector('[data-k="t"]').placeholder = FUNCTIES[e.target.value].t; }
    rekenKamers();
  });
  $('wv-r-rijen').addEventListener('click', (e) => { const b = e.target.closest('[data-weg]'); if (!b) return; kamers.splice(Number(b.dataset.weg), 1); tekenKamers(); });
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
  if (!VERBERG) $('wv-kw').textContent = `${nl(r.kw, 1)} kW`;
  if (!VERBERG) $('wv-wm2').textContent = (`${nl(r.wm2)} W per m² bij -10 °C buiten en ${nl(r.binnen)} °C binnen`);
  $('wv-label').textContent = { laag: 'Laag warmteverlies', gemiddeld: 'Gemiddeld warmteverlies', hoog: 'Hoog warmteverlies' }[a.label];
  $('wv-label').className = `wv-label ${a.label}`;
  if (!VERBERG) $('wv-ae').textContent = `${a.allelectric} kW`;
  if (!VERBERG) $('wv-hy').textContent = `${a.hybride} kW`;
  $('wv-soort').textContent = SOORT[a.soort];
  const rij = Object.entries(r.posten).filter(([, w]) => w > 0.5).sort((x, y) => y[1] - x[1]);
  $('wv-posten').innerHTML = rij.map(([p, w]) => (VERBERG ? `<tr><td>${POST_NAMEN[p]}</td><td class="wv-balk"><span style="width:${Math.round((w / rij[0][1]) * 100)}%"></span></td><td>${nl((w / r.totaal) * 100)}%</td></tr>` : `<tr><td>${POST_NAMEN[p]}</td><td>${nl(w)} W</td><td>${nl((w / r.totaal) * 100)}%</td></tr>`)).join('') + (VERBERG ? '' : `<tr class="total"><td>Totaal</td><td>${nl(r.totaal)} W</td><td>100%</td></tr>`);
  const grootste = rij[0] ? POST_NAMEN[rij[0][0]].toLowerCase() : '';
  $('wv-tip').textContent = grootste ? `Het meeste warmte verlies je via: ${grootste}.` : '';
  const iso = $('wv-iso');
  if (iso) { const sc = scenarios(inv).slice(0, 3); iso.innerHTML = sc.length ? sc.map((x) => `<li><strong>${x.naam}:</strong> ${nl((x.minder * 1000 / r.totaal) * 100)}% minder warmteverlies</li>`).join('') : '<li>Je woning is al goed geïsoleerd.</li>'; }
  rekenKamers();
}
form.addEventListener('input', reken);
form.addEventListener('change', reken);
form.addEventListener('submit', (e) => e.preventDefault());
reken();

// Betaald rapport: invoer naar wpm-rapport, daarna naar de betaalpagina van Mollie.
const koop = $('wv-koop-form');
if (koop && $('wv-zak')) $('wv-zak').addEventListener('change', (e) => { $('wv-zak-velden').hidden = !e.target.checked; if (e.target.checked) $('wv-bedrijf').focus(); });
// Eigen logo (alleen zakelijk, + € 5): in de browser verkleind tot een PNG van max. 600 x 240 px.
let logo = null;
const prijsTekst = () => {
  const aan = !!($('wv-zak') && $('wv-zak').checked && $('wv-logo-aan') && $('wv-logo-aan').checked);
  if ($('wv-prijs')) $('wv-prijs').innerHTML = `€ ${aan ? 44 : 39} <small>incl. btw, eenmalig</small>`;
  if ($('wv-zak-excl')) $('wv-zak-excl').textContent = `€ ${aan ? '36,36' : '32,23'} excl. btw. Met een geldig btw-nummer uit een ander EU-land wordt de btw verlegd.`;
};
if (koop && $('wv-logo-aan')) {
  $('wv-zak').addEventListener('change', prijsTekst);
  $('wv-logo-aan').addEventListener('change', (e) => { $('wv-logo-veld').hidden = !e.target.checked; prijsTekst(); });
  $('wv-logo').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0]; logo = null; $('wv-logo-voorbeeld').hidden = true;
    if (!f || !/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 10e6) return;
    const img = new Image(), fr = new FileReader(); // data-URL: de CSP staat geen blob: toe
    img.onload = () => {
      const s = Math.min(1, 600 / img.naturalWidth, 240 / img.naturalHeight);
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * s)); c.height = Math.max(1, Math.round(img.naturalHeight * s));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      logo = c.toDataURL('image/png'); if (logo.length > 300000) logo = null;
      if (logo) { $('wv-logo-voorbeeld').src = logo; $('wv-logo-voorbeeld').hidden = false; }
    };
    fr.onload = () => { img.src = fr.result; };
    fr.readAsDataURL(f);
  });
}
const zakelijk = () => {
  if (!$('wv-zak') || !$('wv-zak').checked) return null;
  return { bedrijf: $('wv-bedrijf').value.trim(), btwnr: $('wv-btwnr').value.trim(), adres: $('wv-adres').value.trim(), postcode: $('wv-postcode').value.trim(), plaats: $('wv-plaats').value.trim(), land: $('wv-land').value };
};
if (koop) koop.addEventListener('submit', async (e) => {
  e.preventDefault();
  const st = $('wv-koop-status'); const knop = koop.querySelector('button');
  const email = $('wv-email').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { st.textContent = 'Vul een geldig e-mailadres in.'; $('wv-email').focus(); return; }
  if (!$('wv-akkoord').checked) { st.textContent = 'Vink aan dat je akkoord gaat met de voorwaarden.'; $('wv-akkoord').focus(); return; }
  const zak = zakelijk();
  if (zak && zak.bedrijf.length < 2) { st.textContent = 'Vul je bedrijfsnaam in.'; $('wv-bedrijf').focus(); return; }
  const metLogo = !!(zak && $('wv-logo-aan') && $('wv-logo-aan').checked);
  if (metLogo && !logo) { st.textContent = 'Kies je logo (PNG, JPG of WebP), of vink het logo uit.'; $('wv-logo').focus(); return; }
  knop.disabled = true; st.textContent = 'Je gaat naar de betaalpagina…';
  try {
    const inv = invoer(); inv.afgifte = $('wv-afgifte').value;
    const r = await fetch('https://wpm-rapport.matchteller.workers.dev/bestel', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ invoer: inv, naam: $('wv-naam').value.trim(), email, akkoord: true, ...(zak ? { zakelijk: zak } : {}), ...(metLogo ? { logo } : {}) }) });
    const j = await r.json();
    if (j.ok && /^https:\/\/[a-z0-9.-]*mollie\.com\//.test(j.checkout)) { location.href = j.checkout; return; }
    st.textContent = j.fout === 'akkoord' ? 'Vink aan dat je akkoord gaat met de voorwaarden.' : j.fout === 'logo' ? 'Je logo lukte niet. Kies een ander bestand.' : j.fout === 'nog niet actief' ? 'Het rapport is nog niet te koop. Probeer het later nog eens.' : 'Dat lukte niet. Probeer het nog eens.';
  } catch { st.textContent = 'Dat lukte niet. Controleer je verbinding en probeer het nog eens.'; }
  knop.disabled = false;
});
