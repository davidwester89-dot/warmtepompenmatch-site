// Cookiebanner en Google Analytics 4. Doet niets als er geen Metings-ID is (data-ga op <body> ontbreekt).
// gtag.js wordt pas geladen na "Accepteren". "Alleen essentieel" = choice denied. Logica: ./lib/consent.js (getest).
import { createConsent } from './lib/consent.js';

const body = document.body;
const gaId = body.dataset.ga || '';
let store;
try { store = window.localStorage; } catch { store = { getItem: () => null, setItem() {} }; }

const consent = createConsent({
  gaId, storage: store, doc: document, win: window, hostname: location.hostname,
  load(src) { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); },
});

/** Stuur een event naar Analytics, alleen als de bezoeker toestemming gaf. Geen persoonsgegevens of invoer meegeven. */
export const track = (name, params) => consent.track(name, params);

const BASE = body.dataset.base || '';
const TOOLS = { [BASE + '/warmtepomp-keuzehulp/']: 'warmtepomp_keuzehulp', [BASE + '/terugverdientijd-berekenen/']: 'terugverdientijd' };

const dialog = document.getElementById('consent');
let returnFocus = null;

function wallOpen() {
  return dialog && !dialog.hidden;
}

function setPressed() {
  const c = consent.choice();
  dialog.querySelectorAll('button[data-c]').forEach((b) => {
    const on = (b.dataset.c === 'yes' && c === 'granted') || (b.dataset.c === 'essential' && c === 'denied');
    if (c) b.setAttribute('aria-pressed', String(on));
    else b.removeAttribute('aria-pressed');
  });
}

function close() {
  if (!dialog) return;
  const wasInside = dialog.contains(document.activeElement);
  dialog.hidden = true;
  document.documentElement.classList.add('consent-set');
  if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
  else if (wasInside) {
    const m = document.getElementById('inhoud');
    if (m) { if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); }
  }
  returnFocus = null;
}

function open(focus) {
  if (!dialog) return;
  document.documentElement.classList.remove('consent-set');
  dialog.hidden = false;
  // Banner, geen muur: niets wordt inert. Alleen ruimte onderaan zodat de footer bereikbaar blijft.
  document.documentElement.style.setProperty('--consent-h', `${dialog.offsetHeight}px`);
  setPressed();
  if (focus) {
    returnFocus = document.activeElement;
    const btn = dialog.querySelector('button');
    if (btn) btn.focus();
  }
}

function choose(ok) {
  if (ok) consent.accept(); else consent.reject();
  const msg = document.querySelector('.consent-status');
  if (msg) msg.textContent = ok ? 'Bedankt, statistieken staan aan.' : 'Statistieken staan uit.';
  close();
}

if (dialog) {
  dialog.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-c]');
    if (!b) return;
    choose(b.dataset.c === 'yes');
  });
}

document.addEventListener('keydown', (e) => {
  if (!wallOpen()) return;
  if (e.key === 'Escape') {
    // Eerste bezoek: niet sluiten zonder keuze. Na een keuze (opnieuw geopend via de footer) wel.
    if (consent.choice()) { e.preventDefault(); close(); }
    return;
  }
});

window.addEventListener('resize', () => { if (wallOpen()) document.documentElement.style.setProperty('--consent-h', `${dialog.offsetHeight}px`); });

if (consent.enabled) {
  if (consent.init()) open(false);
  else close();
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-consent-open], a[data-vendor], a[data-tool], a[data-lead]');
    if (!t) return;
    if (t.matches('[data-consent-open]')) { e.preventDefault(); open(true); return; }
    if (t.dataset.vendor) track('vendor_click', { vendor: t.dataset.vendor, page: location.pathname, position: t.dataset.pos, cta_type: t.dataset.cta });
    // anonieme klikteller (geen cookies/IP; telt ook zonder toestemming): alleen site, pagina en partner
    if (t.dataset.vendor) try { fetch('https://klikteller.matchteller.workers.dev/', { method: 'POST', body: JSON.stringify({ s: 'wpm', p: location.pathname, l: t.dataset.vendor }), keepalive: true, credentials: 'omit', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } }).catch(function () {}); } catch (err) {}
    if (t.dataset.tool) track('calculator_use', { tool_name: t.dataset.tool });
    if (t.dataset.lead) track('lead_cta_click', { maatregel: t.dataset.lead, page: location.pathname, position: t.dataset.pos });
  });
  const tool = TOOLS[location.pathname];
  const form = document.getElementById('form');
  if (tool && form) {
    let used = false;
    const once = (e) => { if (used || !e.isTrusted) return; used = true; track('calculator_use', { tool_name: tool }); };
    form.addEventListener('input', once);
    form.addEventListener('change', once);
    form.addEventListener('click', (e) => { if (e.target.closest('button')) once(e); });
  }
}
