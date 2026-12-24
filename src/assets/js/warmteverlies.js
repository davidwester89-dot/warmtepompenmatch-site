// Warmteverliesberekening hele woning. Rekent met ./lib/warmteverlies.js in de browser; alleen een gekozen plattegrond gaat naar de AI-worker.
import { warmteverlies, advies, geometrie, scenarios, POST_NAMEN } from './lib/warmteverlies.js';
import { FUNCTIES, sjabloon, perRuimte, uitPlattegrond, stapelTekeningen } from './lib/ruimtes.js';
import { initBestel, geenKopie } from './bestel.js';

const $ = (id) => document.getElementById(id);
const form = $('wv-form');
const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
// 24-12: geen vermogen op de toolpagina (ook niet geblurd); kW, W en watt per kamer staan alleen in het betaalde rapport.
const VERBERG = document.getElementById('wv-result')?.dataset.verberg === '1';
if (VERBERG) geenKopie(document.getElementById('wv-result'), document.getElementById('per-ruimte'));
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
  $('wv-r-rijen').innerHTML = kamers.map((k, i) => `<tr data-i="${i}"><td><select data-k="functie" aria-label="Soort kamer ${i + 1}">${fOpts(k.functie)}</select></td>${VELD.map((v) => `<td><input type="text" inputmode="decimal" data-k="${v}"${v === 'm2' && k.geschat ? ' class="wv-geschat"' : ''} value="${String(k[v] ?? 0).replace('.', ',')}" aria-label="${v} kamer ${i + 1}"></td>`).join('')}<td><input type="text" inputmode="decimal" data-k="t" value="${k.t ?? ''}" placeholder="${FUNCTIES[k.functie].t}" aria-label="Temperatuur kamer ${i + 1}"></td><td class="n" data-uit="${i}"></td><td><button type="button" class="wv-r-weg" data-weg="${i}" aria-label="Verwijder kamer ${i + 1}">×</button></td></tr>`).join('');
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
  const hint = $('wv-r-hint'); const hintTekst = hint.textContent;
  const toon = (lijst, tekst) => { kamers = lijst; hint.textContent = tekst; $('wv-r').hidden = false; rStart.hidden = true; tekenKamers(); };
  const verdeel = () => { $('wv-pg-stand').hidden = true; toon(sjabloon(invoer()), hintTekst); };
  rStart.addEventListener('click', verdeel);
  $('wv-r-reset').addEventListener('click', verdeel);
  $('wv-r-plus').addEventListener('click', () => { kamers.push({ functie: 'slaapkamer', naam: 'Slaapkamer', m2: 10, h: 2.6, gevel: 6, glas: 2, dak: 0, vloer: 0, buren: 0, onverwarmd: 0 }); tekenKamers(); });
  $('wv-r-rijen').addEventListener('input', (e) => {
    const tr = e.target.closest('tr'); const k = e.target.dataset.k; if (!tr || !k) return;
    const i = Number(tr.dataset.i);
    if (k === 'm2' && kamers[i].geschat) { delete kamers[i].geschat; e.target.classList.remove('wv-geschat'); }
    kamers[i][k] = k === 'functie' ? e.target.value : e.target.value.replace(',', '.');
    if (k === 'functie') { kamers[i].naam = FUNCTIES[e.target.value].naam; tr.querySelector('[data-k="t"]').placeholder = FUNCTIES[e.target.value].t; }
    rekenKamers();
  });
  $('wv-r-rijen').addEventListener('click', (e) => { const b = e.target.closest('[data-weg]'); if (!b) return; kamers.splice(Number(b.dataset.weg), 1); tekenKamers(); });

  // ---- Plattegrond uploaden: verkleinen in de browser, laten lezen, tabel vullen ----
  const WORKER = 'https://offertecheck.matchteller.workers.dev/plattegrond'; const MAX_BEELDEN = 4;
  const knop = $('wv-pg-knop'); const bestand = $('wv-pg'); const stand = $('wv-pg-stand');
  let m2Zelf = false; $('wv-m2').addEventListener('input', () => { m2Zelf = true; });
  const meld = (t, fout = false) => { stand.hidden = false; stand.textContent = t; stand.classList.toggle('fout', fout); };
  const verklein = (file) => new Promise((ok, nee) => {
    const f = new FileReader(); f.onerror = nee;
    f.onload = () => {
      const img = new Image(); img.onerror = nee;
      img.onload = () => {
        const s = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL('image/jpeg', 0.85));
      };
      img.src = f.result;
    };
    f.readAsDataURL(file);
  });
  const FOUT = { limiet: 'Je hebt vandaag al veel plattegronden geüpload. Vul de kamers zelf in of probeer het later.', onderwerp: 'We herkennen hier geen plattegrond in. Probeer een duidelijke, rechte afbeelding.', beeld: 'Deze afbeelding kunnen we niet openen. Kies een foto of schermafbeelding (JPG of PNG).' };
  const lees = async (file) => {
    let beeld; try { beeld = await verklein(file); } catch { throw new Error('beeld'); }
    const r = await fetch(WORKER, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ beeld }) });
    const j = await r.json(); if (!j.ok) throw new Error(j.fout || ''); return j.ruimtes;
  };
  knop.addEventListener('click', () => bestand.click());
  bestand.addEventListener('change', async () => {
    const files = [...bestand.files].slice(0, MAX_BEELDEN); if (!files.length) return;
    knop.disabled = true; const gelezen = []; let fout = null;
    for (const [i, f] of files.entries()) {
      meld(files.length > 1 ? `We lezen plattegrond ${i + 1} van ${files.length}. Dit duurt ongeveer 15 seconden per tekening.` : 'We lezen je plattegrond. Dit duurt ongeveer 15 seconden.');
      try { gelezen.push(await lees(f)); } catch (e) { fout = e.message; if (fout === 'limiet') break; }
    }
    knop.disabled = false; bestand.value = '';
    const alle = stapelTekeningen(gelezen); const lijst = uitPlattegrond(invoer(), alle);
    if (!lijst) { meld(FOUT[fout] || 'Het lezen lukt nu even niet. Probeer het later of verdeel je woning zelf in kamers.', true); return; }
    // Verdiepingen en woonoppervlak bovenaan meenemen, tenzij je het oppervlak zelf hebt ingevuld.
    const lagen = Math.max(...lijst.map((k) => k.laag)) + 1;
    if (lagen <= 3 && lagen > Number($('wv-lagen').value)) $('wv-lagen').value = String(lagen);
    if (!m2Zelf) $('wv-m2').value = String(Math.round(lijst.reduce((s, k) => s + k.m2, 0)));
    const n = alle.filter((r) => FUNCTIES[r.functie]).length; const g = lijst.filter((k) => k.geschat).length; const extra = lijst.length - n;
    meld([`${n} ${n === 1 ? 'kamer' : 'kamers'} gelezen.`, g ? `Bij ${g} ${g === 1 ? 'kamer stond' : 'kamers stond'} geen maat op de tekening: controleer de gele vakjes.` : '', extra > 0 ? 'Van de andere verdiepingen hebben we de kamers geschat.' : '', files.length > gelezen.length ? `${files.length - gelezen.length} van de ${files.length} afbeeldingen konden we niet lezen.` : ''].filter(Boolean).join(' '));
    toon(lijst, 'De vloer per kamer komt van je plattegrond. Gevels, ramen, dak en buren hebben we geschat uit je woningtype. Pas de maten aan waar nodig; alle oppervlakken in m².');
    reken();
  });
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

// Betaald rapport: zie bestel.js.
initBestel({ product: 'warmteverlies', invoer: () => ({ ...invoer(), afgifte: $('wv-afgifte').value }) });
