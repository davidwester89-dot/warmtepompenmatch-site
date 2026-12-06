// Offertemodule, korte route (6-12-2026): hoogstens één keuze (alleen als die partner of product bepaalt), toestemmingsvinkje, dan meteen het formulier van de partner.
// Contactgegevens vult de bezoeker in bij de partner (iframe, embed of doorverwijzing). Niets naar onze server, niets in localStorage.
import { LEADS, ROUTING } from './lib/leads.config.js';
import { CATEGORIEEN, iframeUrl, analytics } from './lib/leads.js';
import { track, ktOfferte } from './consent.js';
// Partnernoot hier lokaal (zelfde tekst als PARTNER_NOOT in src/lib/partnerlinks.js): partnerlinks.js is build-time en gaat niet naar de client.
const metNoot = (html) => html + '<p class="pnoot">Sommige links zijn partnerlinks; het advies van de keuzehulp verandert daar nooit door.</p>';

const form = document.getElementById('lead');
const ok = document.getElementById('l-ok'), fout = document.getElementById('l-fout');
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
  form.querySelectorAll('[data-pnaam]').forEach((el) => { el.textContent = p.naam; });
  form.querySelectorAll('[data-pmax]').forEach((el) => { el.textContent = String(p.max); });
  form.querySelector('[data-pprivacy]').href = p.privacy;
}
function start() { if (gestart) return; gestart = true; track('lead_form_start', analytics({ maatregel: keuze() }, ROUTING[keuze()])); }
function meld(tekst, el) { fout.textContent = tekst; fout.hidden = false; el?.focus(); }

form.addEventListener('change', (e) => { if (!e.isTrusted) return; start(); if (e.target.name === 'maatregel') { toonPartner(); fout.hidden = true; } if (e.target === ok && ok.checked) fout.hidden = true; });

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
// Embed (Slimster): pas na toestemming + klik het script van de partner laden; dat zet het formulier in de container.
function embed(a, id, p) {
  const box = document.createElement('div');
  box.id = 'slimster-form-container'; box.className = 'pembed'; box.style.width = '100%'; box.style.minHeight = '400px';
  vak.replaceChildren(box);
  const terug = new URL(bedankt(a, id), location.origin).href;
  const mislukt = () => { vak.innerHTML = `<p class="alert">Het formulier van ${p.naam} kon niet laden. Probeer het later opnieuw of zet een adblocker voor deze pagina uit.</p>`; track('lead_partner_error', analytics(a, id)); };
  const s = document.createElement('script');
  s.src = p.script; s.async = true; s.referrerPolicy = 'strict-origin-when-cross-origin';
  s.onload = () => {
    try { const f = new window.SlimsterEmbed(p.product, terug, true, false); f.embed(box.id); geladen(a, id); } catch { mislukt(); }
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
  if (!ok.checked) { meld('Zet een vinkje als je verder wilt. Zonder toestemming sturen we niets door.', ok); return; }
  fout.hidden = true;
  if (verder) return; verder = true;
  const a = { maatregel: c }, id = ROUTING[c], p = LEADS[id];
  track('lead_consent', analytics(a, id));
  form.hidden = true;
  if (p.type === 'iframe') iframe(a, id, p); else if (p.type === 'embed') embed(a, id, p); else if (p.type === 'redirect') redirect(a, id, p); else voorbeeld(a, id);
  vak.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
});
