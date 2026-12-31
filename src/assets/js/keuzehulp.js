// WarmtepompenMatch keuzehulp: leest de antwoorden, rekent met ./lib/match.js en toont het advies.
// De antwoorden blijven in de browser, behalve als de bezoeker zelf zijn advies laat mailen (./lib/vervolg.js).
import { advies, compleet, VRAGEN, label } from './lib/match.js';
import { MERKEN, STERK_IN } from './lib/merken.js';
import { TYPES, bereken, eur, jaarTekst } from './lib/kosten.js';
import { logoImg } from './lib/logos.js';
import { LEADS, ROUTING } from './lib/leads.config.js';
import { categorieVan } from './lib/leads.js';
import { huisassistKnop } from './lib/huisassist-cta.js';
import { ZON, zonAdvies, isolatieLink, mailBlok, koppelMail } from './lib/vervolg.js';
import { track } from './consent.js';

const BASE = document.body.dataset.base || '';
const form = document.getElementById('form');
// Statistieken (alleen na toestemming, zie consent.js): start = eerste eigen antwoord,
// afgerond = de uitslag verschijnt na een eigen antwoord. Elk één keer per paginaweergave, nooit de antwoorden zelf.
let qStart = false, qDone = false;
const quizStart = () => { if (!qStart) { qStart = true; track('quiz_start', {}); } };
const quizKlaar = (params) => { if (qStart && !qDone) qDone = track('quiz_complete', params); };
// E5 (29-10): quiz_step = eerste eigen antwoord per vraag (step = vraagnummer), result_view = uitslag getoond
// (ook via gedeelde link: bron 'link'). Elk één keer per paginaweergave; nooit de antwoorden zelf.
const stappen = new Set();
let rView = false;
const quizStap = (name) => { const i = VRAGEN.findIndex((v) => v.id === name); if (i < 0 || stappen.has(i)) return; stappen.add(i); track('quiz_step', { step: String(i + 1), site: 'wpm' }); };
const resultaat = (advies) => { if (!rView) rView = track('result_view', { site: 'wpm', advies, bron: qStart ? 'eigen' : 'link' }); };
form.addEventListener('change', (e) => { if (e.isTrusted) { quizStart(); if (e.target && e.target.name) quizStap(e.target.name); } });
const out = document.getElementById('result');
const prog = document.getElementById('q-prog');
const bar = document.getElementById('q-bar');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const WACHT = out.innerHTML;
const GIDS = { hybride: '/hybride-of-all-electric/', allelectric: '/hybride-of-all-electric/', bodem: '/warmtepomp-kosten/', luchtlucht: '/is-mijn-huis-geschikt-voor-een-warmtepomp/' };

function antwoorden() {
  const fd = new FormData(form); const a = {};
  for (const v of VRAGEN) if (fd.get(v.id)) a[v.id] = fd.get(v.id);
  return a;
}
// Offerteknop in de uitslag: bestaande plek. Huisassist (MM-OK 19-11) als partnerlink.
// Interne offertemodule blijft uit (LEADPARTNERS leeg, geen /offerte/-pagina's). Verandert niets aan advies of volgorde.
function offerte(type, naam) {
  const c = categorieVan(type);
  if (!c) return '';
  if (ROUTING[c]) return `<p class="leadlink"><a class="btn" href="${BASE}/offerte/?m=${c}" data-lead="${c}" data-pos="keuzehulp">Ontvang offerte</a></p>`;
  return `<p class="leadlink">${huisassistKnop('keuzehulp')}</p>`;
}
function alt(k, gas) {
  const t = TYPES[k]; const r = bereken({ type: k, gas });
  return `<li><strong>${esc(t.naam)}</strong>: gemiddeld ${eur(t.kosten)}${t.subsidie ? `, subsidie ${eur(t.subsidie)}` : ', geen ISDE'}${r ? `, terugverdiend in ${jaarTekst(r.jaren)}` : ''}. <a href="${BASE}${GIDS[k]}">Lees meer</a></li>`;
}

// Vrijwillige vervolgvraag onder de offerteknop: zonnepanelen of thuisaccu. Verandert het advies niet.
let zon = '';
const linkLijst = (l) => `<ul>${l.map(([t, u]) => `<li><a href="${u}" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>`;
const zonHtml = (r) => {
  const z = zonAdvies(zon, r.reken.kwh); const iso = isolatieLink(r.iso.niveau);
  const links = [...(z ? z.links : []), ...(iso ? [iso] : [])];
  return (z ? `<p>${esc(z.tekst)}</p>` : '') + (links.length ? linkLijst(links) : '');
};
const zonBlok = (r) => `<section class="vervolg" id="zon" aria-labelledby="zon-kop"><h3 id="zon-kop">Heb je zonnepanelen of een thuisaccu?</h3><div class="opts" role="radiogroup" aria-labelledby="zon-kop">${ZON.map(([v, t]) => `<label><input type="radio" name="zon" value="${v}"${v === zon ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div><div id="zon-uit">${zonHtml(r)}</div></section>`;
const zetUrl = (a) => history.replaceState(null, '', `${location.pathname}?${new URLSearchParams({ ...a, ...(zon ? { zon } : {}) })}`);

function toon(a, scroll) {
  const r = advies(a); const c = r.reken;
  const merken = r.merken.slice(0, 4);
  let off;
  out.innerHTML = `<h2>Jouw advies</h2><p class="big">${esc(r.naam)}</p><p class="pc-price">${esc(TYPES[r.type].kort)}</p>`
    + `<table class="kv"><tbody><tr><td>Gemiddelde kosten</td><td>${eur(c.kosten)}</td></tr><tr><td>ISDE-subsidie 2027</td><td>${c.subsidie ? eur(c.subsidie) : 'Geen (huis van 2019 of later)'}</td></tr><tr><td>Besparing per jaar</td><td>${eur(c.besparing)}</td></tr><tr class="total"><td>Terugverdientijd</td><td>${jaarTekst(c.jaren)}</td></tr></tbody></table>`
    + (off = offerte(r.type, r.naam))
    + zonBlok(r) + mailBlok('advies', BASE)
    + `<p class="src">Met jouw gasverbruik (${esc(label('gas', a.gas))}) en de gemiddelden van Milieu Centraal. <a href="${BASE}/terugverdientijd-berekenen/">Reken na met je offerte</a></p>`
    + `<ul class="why">${r.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`
    + (r.alternatieven.length ? `<h3>Ook het overwegen waard</h3><ul class="why">${r.alternatieven.map((k) => alt(k, Number(a.gas))).join('')}</ul>` : '')
    + `<h3>Merken met een ${esc(r.naam.toLowerCase())}</h3><ol class="mtop">${merken.map((id, i) => {
      const p = MERKEN[id];
      return `<li${i === 0 ? ' class="first"' : ''}><div class="mhead">${logoImg(id, { maat: 'sm', base: BASE })}<h3>${esc(p.naam)}</h3></div><p class="pc-price">${esc(STERK_IN[id])}</p><div class="mini-cta"><a href="${BASE}/merken/${p.slug}/">Alles over ${esc(p.naam)}</a></div></li>`;
    }).join('')}</ol>`
    + (r.merken.length > merken.length ? `<p><a href="${BASE}/vergelijken/">Alle ${r.merken.length} merken met dit type vergelijken</a></p>` : '')
    + `<p class="mlinks"><button type="button" class="linkbtn" id="m-reset">Opnieuw beginnen</button><button type="button" class="linkbtn" id="m-share">Deel of bewaar: kopieer de link</button></p>`
    + `<p class="sub">Merken op het aantal checklistpunten, bij gelijke stand op naam. Partnerlinks tellen niet mee.</p>`;
  zetUrl(a);
  document.getElementById('zon').addEventListener('change', (e) => { zon = e.target.value; document.getElementById('zon-uit').innerHTML = zonHtml(r); zetUrl(a); });
  koppelMail(out, () => ({ soort: 'keuzehulp', antwoorden: a, zon }), () => track('resultaat_mail', { site: 'wpm', bron: 'keuzehulp' }));
  document.getElementById('m-reset').addEventListener('click', () => { form.reset(); zon = ''; history.replaceState(null, '', location.pathname); update(); out.innerHTML = WACHT; form.querySelector('input').focus(); });
  document.getElementById('m-share').addEventListener('click', async (e) => { try { await navigator.clipboard.writeText(location.href); e.target.textContent = 'Link gekopieerd'; } catch { e.target.textContent = location.href; } });
  resultaat(r.type);
  quizKlaar({ advies: r.type });
  if (scroll && matchMedia('(max-width: 899px)').matches) out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

function update() {
  const a = antwoorden(); const n = Object.keys(a).length;
  prog.textContent = `${n} van ${VRAGEN.length} vragen beantwoord`;
  bar.style.width = `${(n / VRAGEN.length) * 100}%`;
  return a;
}

const params = new URLSearchParams(location.search);
for (const v of VRAGEN) { const val = params.get(v.id); const el = val && form.querySelector(`input[name="${v.id}"][value="${CSS.escape(val)}"]`); if (el) el.checked = true; }
if (ZON.some(([v]) => v === params.get('zon'))) zon = params.get('zon');
const start = update();
if (compleet(start)) toon(start, false);

form.addEventListener('change', () => { const a = update(); if (compleet(a)) toon(a, false); });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.isTrusted) quizStart();
  const a = update();
  if (!compleet(a)) {
    const open = VRAGEN.find((v) => !a[v.id]);
    const el = form.querySelector(`input[name="${open.id}"]`);
    if (el) el.focus();
    out.innerHTML = `<h2>Jouw advies</h2><p class="alert">Beantwoord nog: ${esc(open.vraag)}</p>`;
    return;
  }
  toon(a, true);
});
