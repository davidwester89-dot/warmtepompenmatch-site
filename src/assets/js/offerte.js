// Offertemodule, korte route (6-12-2026): hoogstens één keuze (alleen als die partner of product bepaalt), knop (geen vinkje meer sinds 7-12, aanvraag en privacy regelt Slimster in het eigen formulier), dan meteen het formulier van de partner.
// Contactgegevens vult de bezoeker in bij de partner (iframe, embed of doorverwijzing). Niets naar onze server, niets in localStorage.
import { LEADS, ROUTING } from './lib/leads.config.js';
import { CATEGORIEEN, iframeUrl, analytics } from './lib/leads.js';
import { track, ktOfferte } from './consent.js';
// Partnernoot hier lokaal (zelfde tekst als PARTNER_NOOT in src/lib/partnerlinks.js): partnerlinks.js is build-time en gaat niet naar de client.
const metNoot = (html) => html + '<p class="pnoot">Sommige links zijn partnerlinks; het advies van de keuzehulp verandert daar nooit door.</p>';

const form = document.getElementById('lead');
const fout = document.getElementById('l-fout');
const vak = document.getElementById('l-partner');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const keuze = () => { const v = new FormData(form).get('maatregel'); return v && v in CATEGORIEEN && ROUTING[v] ? v : null; };
let gestart = false, verder = false;

// ?m=… vanuit een gids, merkpagina of de match: keuze alvast invullen.
const m = new URLSearchParams(location.search).get('m');
if (m && m in CATEGORIEEN && ROUTING[m]) {
  const verborgen = form.querySelector('input[type="hidden"][name="maatregel"]');
  if (verborgen) verborgen.value = m;
  else { const el = form.querySelector(`input[name="maatregel"][value="${m}"]`); if (el) el.checked = true; }
}
ktOfferte('offertepagina', keuze());

function toonPartner() {
  const p = LEADS[ROUTING[keuze()]];
  if (!p) return;
  document.querySelectorAll('[data-pnaam]').forEach((el) => { el.textContent = p.naam; });
  document.querySelectorAll('[data-pmax]').forEach((el) => { el.textContent = String(p.max); });
  document.querySelector('[data-pprivacy]').href = p.privacy;
}
function start() { if (gestart) return; gestart = true; track('lead_form_start', analytics({ maatregel: keuze() }, ROUTING[keuze()])); }
function meld(tekst, el) { fout.textContent = tekst; fout.hidden = false; el?.focus(); }

form.addEventListener('change', (e) => { if (!e.isTrusted) return; start(); if (e.target.name === 'maatregel') { toonPartner(); fout.hidden = true; } });

const BASE = document.body.dataset.base || '';
const bedankt = (a, id) => `${BASE}/offerte/bedankt/?m=${encodeURIComponent(a.maatregel)}&p=${encodeURIComponent(id)}`;
const geladen = (a, id) => { track('lead_partner_view', analytics(a, id)); ktOfferte('formulier', a.maatregel); };

// Voorbeeldformulier (alleen preview): verstuurt en bewaart niets.
function voorbeeld(a, id) {
  vak.innerHTML = `<div class="pframe" role="group" aria-label="Formulier van de offertepartner"><p class="pkop"><span>Formulier van de offertepartner</span><span class="partner">voorbeeld</span></p>
<form id="l-demo" class="pform" novalidate><label class="fld"><span>Naam</span><input name="naam" autocomplete="name" required></label>
<label class="fld"><span>Postcode en huisnummer</span><input name="adres" autocomplete="postal-code" required></label>
<label class="fld"><span>E-mail</span><input type="email" name="email" autocomplete="email" required></label>
<label class="fld"><span>Telefoon</span><input type="tel" name="tel" autocomplete="tel" required></label>
<button class="btn" type="submit">Offertes aanvragen</button><p class="src">Preview: dit voorbeeld verstuurt niets. Live staat hier het formulier van de partner.</p></form></div>`;
  const f = document.getElementById('l-demo');
  f.addEventListener('submit', (e) => { e.preventDefault(); f.reset(); location.href = bedankt(a, id); });
}
function iframe(a, id, p) {
  const fr = document.createElement('iframe');
  fr.src = iframeUrl(p, a); fr.title = `Offerteformulier van ${p.naam}`; fr.className = 'pframe-if';
  fr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  fr.setAttribute('sandbox', 'allow-scripts allow-forms allow-same-origin allow-popups allow-top-navigation-by-user-activation');
  fr.addEventListener('load', () => geladen(a, id), { once: true });
  vak.replaceChildren(fr);
  if (p.klaar && p.klaar.bericht) {
    addEventListener('message', (e) => {
      if (e.origin !== p.origin) return;
      const d = typeof e.data === 'string' ? e.data : JSON.stringify(e.data || '');
      if (d.includes(p.klaar.bericht)) location.href = bedankt(a, id);
    });
  }
}
// 18-12: de vaste kop (sticky header) viel over de stappenbalk van Slimster bij "Volgende". Slimster scrolt nu tot onder de kop.
const kopHoogte = () => { const h = document.querySelector('header.site'); return h ? Math.ceil(h.getBoundingClientRect().height) + 12 : 12; };
// 18-12: voortgang in het Slimster-formulier tellen (D1, cookieloos). Slimster stuurt postMessages: first-interaction, step (1-3), form-error, submit/redirect.
// We tellen alleen het stapnummer of het soort event, nooit veldnamen of invoer. Elke stap hoogstens één keer per paginabezoek.
function volgSlimster(a, p) {
  // origins gaan niet mee naar de client (leads.config.js); daarom het domein van het partnerscript.
  const host = new URL(p.script).hostname;
  const mag = (o) => o === 'https://' + host || (o.startsWith('https://') && o.endsWith('.' + host));
  const gehad = new Set();
  const een = (stap) => { if (gehad.has(stap)) return; gehad.add(stap); ktOfferte(stap, a.maatregel); };
  addEventListener('message', (e) => {
    if (!mag(e.origin)) return;
    let ev; try { ev = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
    if (!ev || typeof ev.type !== 'string') return;
    if (ev.type === 'first-interaction') een('begonnen');
    else if (ev.type === 'step' && (ev.value === 2 || ev.value === 3)) een('stap' + ev.value);
    else if (ev.type === 'form-error' && ev.value === true) een('fout_stap' + (gehad.has('stap3') ? 3 : gehad.has('stap2') ? 2 : 1));
    else if (ev.type === 'submit' || ev.type === 'redirect') een('verstuurd');
  });
}
// Embed (Slimster): pas na klik het script van de partner laden; dat zet het formulier in de container.
function embed(a, id, p) {
  const box = document.createElement('div');
  box.id = 'slimster-form-container'; box.className = 'pembed'; box.style.width = '100%'; box.style.minHeight = '400px';
  vak.replaceChildren(box);
  const terug = new URL(bedankt(a, id), location.origin).href;
  const mislukt = () => { vak.innerHTML = `<p class="alert">Het formulier van ${p.naam} kon niet laden. Probeer het later opnieuw of zet een adblocker voor deze pagina uit.</p>`; track('lead_partner_error', analytics(a, id)); };
  const s = document.createElement('script');
  s.src = p.script; s.async = true; s.referrerPolicy = 'strict-origin-when-cross-origin';
  s.onload = () => {
    try { const f = new window.SlimsterEmbed(p.product, terug, true, false); f.setOffsetTop(kopHoogte()); f.embed(box.id); geladen(a, id); volgSlimster(a, p); } catch { mislukt(); }
  };
  s.onerror = mislukt;
  document.head.appendChild(s);
}
function redirect(a, id, p) {
  vak.innerHTML = metNoot(`<p><a class="btn" href="${p.url}" rel="sponsored nofollow noopener" target="_blank" data-lead-out="${id}">Naar het formulier van ${p.naam}</a></p><p class="src">Het formulier opent in een nieuw venster op de site van ${p.naam}.</p>`);
  vak.querySelector('a').addEventListener('click', () => track('lead_partner_click', analytics(a, id)));
}
form.addEventListener('submit', (e) => {
  e.preventDefault(); start();
  const c = keuze();
  if (!c) { meld('Maak eerst een keuze.', form.querySelector('input[name="maatregel"]')); return; }
  fout.hidden = true;
  open(c, true);
});
// 7-12: wie op "Offertes aanvragen" klikte, ziet meteen het formulier van de partner (geen tussenklik).
// Alleen als er niets te kiezen is (één product, of ?m=… uit de match/gids); anders eerst de keuze.
function open(c, scroll) {
  if (verder) return; verder = true;
  const a = { maatregel: c }, id = ROUTING[c], p = LEADS[id];
  track('lead_consent', analytics(a, id));
  form.hidden = true;
  const lab = document.getElementById('l-label'), rep = document.querySelector('.report');
  if (rep) rep.after(lab); // 7-12: partnervermelding helemaal onderaan, onder 'Fout gezien?'
  lab.hidden = false;
  if (p.type === 'iframe') iframe(a, id, p); else if (p.type === 'embed') embed(a, id, p); else if (p.type === 'redirect') redirect(a, id, p); else voorbeeld(a, id);
  if (scroll) vak.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
}
if (keuze()) open(keuze(), false);
