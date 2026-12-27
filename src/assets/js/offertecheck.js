// Offertecheck warmtepomp. Prijsoordeel en ISDE rekent ./lib/offertecheck.js in de browser.
// Alleen bij "Check mijn offerte" gaat de geplakte tekst, zonder e-mail, telefoon, IBAN, postcode en adres, naar onze AI-worker.
// De offertetekst wordt niet opgeslagen. De uitkomst mailen (./lib/vervolg.js) stuurt alleen de ingevulde velden naar worker wpm-resultaat.
// Werkt de AI niet, dan blijft de check werken met wat de site zelf uit de tekst leest.
import { leesOfferte, beoordeel, anonimiseer, MODELLEN, QUATT, BTW, MERKPAGINA } from './lib/offertecheck.js';
import { eur } from './lib/kosten.js';
import { koppelMail } from './lib/vervolg.js';

const AI_URL = 'https://offertecheck.matchteller.workers.dev/';
const $ = (id) => document.getElementById(id);
const form = $('oc-form');
const ALLE = [...MODELLEN, ...QUATT];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const getal = (v) => { const n = parseFloat(String(v || '').replace(/[€\s]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
let posten = new Set();
let ai = null;
let merk = null; // herkend in de offertetekst, ook als het model niet in de prijslijst staat
const BASE = document.body.dataset.base || '';

function invoer() {
  const mi = $('oc-model').value;
  let prijs = getal($('oc-prijs').value);
  if (prijs && $('oc-btw').value === 'excl') prijs = Math.round(prijs * BTW);
  return { type: $('oc-type').value, prijs, kw: getal($('oc-kw').value), model: mi === '' ? null : ALLE[Number(mi)], posten: [...posten], eerste: $('oc-eerste').checked };
}

function toon() {
  const v = invoer();
  const out = $('oc-uitkomst');
  $('oc-mail').hidden = !v.prijs;
  if (!v.prijs) { out.hidden = true; return; }
  const r = beoordeel(v);
  out.hidden = false;
  const o = r.oordeel;
  $('oc-oordeel').textContent = o.tekst;
  $('oc-oordeel').className = `big oc-${o.id}`;
  const pct = Math.round((r.ratio - 1) * 100);
  $('oc-vergelijk').textContent = `${eur(r.prijs)} is ${pct === 0 ? 'gelijk aan' : `${Math.abs(pct)}% ${pct > 0 ? 'meer' : 'minder'} dan`} het ${r.refNaam}: ${eur(r.ref)}.`;
  $('oc-uitleg').textContent = o.uitleg + (r.dureLijst ? ' Dit model heeft een hoge lijstprijs, dus een offerte boven het gemiddelde is logischer.' : '');
  const lijst = $('oc-lijst');
  if (v.model && v.model.incl) { lijst.hidden = false; lijst.textContent = `Lijstprijs ${v.model.merk} ${v.model.model}: ${eur(v.model.incl)} inclusief btw, zonder installatie. Voor installatie, materiaal en extra's rekent deze offerte dan ${eur(Math.max(0, r.restNaLijst))}.`; }
  else lijst.hidden = true;
  const isde = $('oc-isde');
  if (r.isde) {
    const verschil = r.isde.k2026 - r.isde.k2027;
    isde.innerHTML = `<tr><td>ISDE bij tekenen uiterlijk 31-12-2026</td><td>${eur(r.isde.k2026)}</td></tr><tr><td>ISDE bij tekenen in 2027</td><td>${eur(r.isde.k2027)}</td></tr><tr class="total"><td>Jij betaalt na subsidie (2026)</td><td>${eur(r.netto2026)}</td></tr>`;
    $('oc-isde-noot').textContent = (r.isde.bron === 'meldcode' ? 'ISDE volgens de meldcode van dit model.' : `ISDE gerekend op ${String(v.kw).replace('.', ',')} kW met energielabel A+++. Het juiste vermogen staat bij de meldcode.`) + (verschil > 0 && Date.now() < Date.parse('2027-01-01T00:00:00+01:00') ? ` Teken je vóór 1 januari, dan krijg je ${eur(verschil)} meer.` : '');
    $('oc-isde-blok').hidden = false;
  } else $('oc-isde-blok').hidden = true;
  $('oc-ontbreekt').innerHTML = r.ontbreekt.length ? r.ontbreekt.map((p) => `<li>${esc(p.naam)}</li>`).join('') : '<li>Alle vaste posten staan erin.</li>';
  $('oc-aanwezig').innerHTML = r.aanwezig.length ? r.aanwezig.map((p) => `<li>${esc(p.naam)}</li>`).join('') : '<li>Geen van de vaste posten herkend.</li>';
  $('oc-vragen').innerHTML = r.vragen.map((q) => `<li>${esc(q)}</li>`).join('');
  const mk = v.model?.merk || merk;
  $('oc-merk').hidden = !MERKPAGINA[mk];
  if (MERKPAGINA[mk]) $('oc-merk').innerHTML = `Lees ook: <a href="${BASE}${MERKPAGINA[mk]}">prijzen, modellen en geluid van ${esc(mk)}</a>.`;
  if (window.gtag) window.gtag('event', 'offertecheck', { oordeel: o.id, type: r.type });
}

function vulVelden(r) {
  if (r.type) $('oc-type').value = r.type;
  if (r.model) $('oc-model').value = String(ALLE.indexOf(r.model));
  if (r.kw) $('oc-kw').value = String(r.kw).replace('.', ',');
  if (r.prijs) { $('oc-prijs').value = Math.round(r.prijs).toLocaleString('nl-NL'); $('oc-btw').value = r.inclBtw === false ? 'excl' : 'incl'; }
  posten = new Set(r.posten);
  zetVinkjes();
}
function zetVinkjes() { form.querySelectorAll('input[name="post"]').forEach((c) => { c.checked = posten.has(c.value); }); }

function toonAi(a) {
  const blok = $('oc-ai');
  const zinnen = [a.samenvatting, ...a.opvallend].filter(Boolean);
  if (!zinnen.length) { blok.hidden = true; return; }
  $('oc-ai-tekst').innerHTML = (a.samenvatting ? `<p>${esc(a.samenvatting)}</p>` : '') + (a.opvallend.length ? `<ul>${a.opvallend.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
  blok.hidden = false;
}

async function vraagAi(tekst) {
  const st = $('oc-status');
  st.textContent = 'De AI leest je offerte…';
  try {
    const res = await fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tekst: anonimiseer(tekst).slice(0, 6000), website: $('oc-web').value }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || !j.ok) { st.textContent = j.fout === 'onderwerp' ? 'De AI herkent dit niet als offerte voor een warmtepomp. Vul de velden zelf in.' : j.fout === 'limiet' ? 'Je hebt de AI al vaak gebruikt. De check hieronder werkt zonder AI.' : 'De AI is nu niet bereikbaar. De check hieronder werkt zonder AI.'; return; }
    ai = j.ai;
    if (!merk && MERKPAGINA[ai.merk]) merk = ai.merk;
    // De AI vult alleen aan wat de site zelf niet vond; posten worden samengevoegd.
    const eigen = leesOfferte(tekst);
    const model = eigen.model || ALLE.find((m) => ai.model && (m.re.test(ai.model) || m.re.test(`${ai.merk} ${ai.model}`))) || null;
    vulVelden({ type: eigen.type || ai.type, model, kw: eigen.kw || ai.kw, prijs: eigen.prijs || ai.prijs, inclBtw: eigen.prijs ? eigen.inclBtw : true, posten: [...new Set([...eigen.posten, ...ai.posten])] });
    toonAi(ai);
    st.textContent = 'Klaar. Klopt een veld niet? Pas het aan, de uitkomst rekent mee.';
    toon();
  } catch { st.textContent = 'De AI is nu niet bereikbaar. De check hieronder werkt zonder AI.'; }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const tekst = $('oc-tekst').value.trim();
  ai = null; merk = leesOfferte(tekst).merk || null; $('oc-ai').hidden = true;
  if (tekst.length >= 30) { vulVelden(leesOfferte(tekst)); vraagAi(tekst); }
  else $('oc-status').textContent = tekst ? 'Plak wat meer tekst uit je offerte, of vul de velden zelf in.' : 'Vul de velden in, of plak eerst je offerte.';
  toon();
  if (!$('oc-prijs').value) $('oc-prijs').focus();
  else $('oc-uitkomst').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
form.addEventListener('change', (e) => {
  if (e.target.name === 'post') { if (e.target.checked) posten.add(e.target.value); else posten.delete(e.target.value); }
  if (e.target.id === 'oc-model' && e.target.value !== '') { const m = ALLE[Number(e.target.value)]; if (m.type !== 'beide') $('oc-type').value = m.type; }
  if (e.target.id !== 'oc-tekst') toon();
});
form.querySelectorAll('#oc-prijs, #oc-kw').forEach((el) => el.addEventListener('input', toon));

// Uitkomst per e-mail, en de link uit die mail die de velden weer invult.
const naam = (m) => `${m.merk} ${m.model}`;
koppelMail($('oc-mail'), () => { const v = invoer(); return v.prijs ? { soort: 'offertecheck', type: v.type, prijs: v.prijs, kw: v.kw, model: v.model ? naam(v.model) : '', posten: v.posten, eerste: v.eerste } : null; }, () => window.gtag && window.gtag('event', 'resultaat_mail', { bron: 'offertecheck' }));
const q = new URLSearchParams(location.search);
if (getal(q.get('prijs'))) {
  if ([...$('oc-type').options].some((o) => o.value === q.get('type'))) $('oc-type').value = q.get('type');
  vulVelden({ prijs: getal(q.get('prijs')), kw: getal(q.get('kw')), model: ALLE.find((m) => naam(m) === q.get('model')) || null, posten: (q.get('posten') || '').split(',') });
  $('oc-eerste').checked = q.get('eerste') !== '0';
  toon();
}
