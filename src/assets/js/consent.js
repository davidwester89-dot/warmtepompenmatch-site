// Cookiebanner en Google Analytics 4. Doet niets als er geen Metings-ID is (data-ga op <body> ontbreekt).
// gtag.js wordt pas geladen na "Accepteren". "Alleen essentieel" = choice denied. Logica: ./lib/consent.js (getest).
import { createConsent, isInternal } from './lib/consent.js';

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

/** Cookieloze funnelteller offertepagina (zelfde D1-teller als partnerkliks, telt ook zonder toestemming).
 *  Alleen stap en type (bijv. slimster_formulier / offerte_hybride), nooit invoer, geen cookies, geen IP of ID. */
export function ktOfferte(stap, maatregel) {
  try {
    if (isInternal(store) || navigator.webdriver) return;
    let bron = 'onbekend';
    try { bron = sessionStorage.getItem('kt_bron') || (document.referrer ? 'onbekend' : 'direct'); } catch {}
    const w = window.innerWidth || 1200, grof = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    const app = w < 768 ? 'mobiel' : (grof && w < 1280 ? 'tablet' : 'desktop');
    const body = JSON.stringify({ s: 'wpm', p: location.pathname, l: 'slimster_' + stap, t: 'offerte', b: bron, d: app, k: 'offerte_' + (maatregel || 'onbekend') });
    fetch('https://klikteller.matchteller.workers.dev/', { method: 'POST', body, keepalive: true, credentials: 'omit', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } }).catch(() => {});
  } catch {}
}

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

// 18-12: op de offertepagina's de cookiebanner niet vanzelf tonen: op mobiel dekte hij een derde van het offerteformulier af.
// Zonder keuze laadt Google Analytics niet; via de footer blijft de banner te openen.
const OFFERTE = /^\/offerte\//.test(location.pathname);
if (consent.enabled) {
  if (consent.init() && !OFFERTE) open(false);
  else close();
  // Anonieme klikteller (geen cookies, geen IP, geen ID's; telt ook zonder toestemming).
  // Stuurt per partnerklik: site, pagina, partner, doel (host+pad van de link), bron van het bezoek, apparaattype en knoppositie.
  // De bron (bijv. "google" of "chatgpt") staat alleen tijdens dit tabblad in sessionStorage; niets wordt aan een persoon gekoppeld.
  var ktBron = (function () {
    var K = "kt_bron", eigen = location.hostname.replace(/^www\./, ""), lijst = [
      [/(^|\.)gemini\.google\./, "gemini"], [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, "chatgpt"], [/(^|\.)perplexity\.ai$/, "perplexity"],
      [/(^|\.)copilot\.microsoft\.com$/, "copilot"], [/(^|\.)claude\.ai$/, "claude"], [/(^|\.)google\./, "google"], [/(^|\.)bing\.com$/, "bing"],
      [/(^|\.)duckduckgo\.com$/, "duckduckgo"], [/(^|\.)ecosia\.org$/, "ecosia"], [/(^|\.)yahoo\./, "yahoo"], [/(^|\.)(facebook\.com|fb\.com)$/, "facebook"],
      [/(^|\.)instagram\.com$/, "instagram"], [/(^|\.)reddit\.com$/, "reddit"], [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"], [/(^|\.)tiktok\.com$/, "tiktok"],
      [/(^|\.)(linkedin\.com|lnkd\.in)$/, "linkedin"], [/(^|\.)(x\.com|twitter\.com|t\.co)$/, "x"], [/(^|\.)discord(app)?\.com$/, "discord"],
      [/(^|\.)pinterest\./, "pinterest"], [/(^|\.)whatsapp\.(com|net)$/, "whatsapp"]
    ], bron = null, opgeslagen = null;
    try { opgeslagen = sessionStorage.getItem(K); } catch (e) {}
    try {
      var utm = new URLSearchParams(location.search).get("utm_source");
      if (utm) bron = "utm-" + utm.toLowerCase().replace(/[^a-z0-9.-]/g, "").slice(0, 30);
      else if (!document.referrer) bron = opgeslagen ? null : "direct";
      else {
        var h = new URL(document.referrer).hostname.replace(/^www\./, "");
        if (h !== eigen) {
          bron = h.replace(/[^a-z0-9.-]/g, "").slice(0, 40);
          for (var i = 0; i < lijst.length; i++) if (lijst[i][0].test(h)) { bron = lijst[i][1]; break; }
        }
      }
    } catch (e) {}
    if (bron) { try { sessionStorage.setItem(K, bron); } catch (e) {} return bron; }
    return opgeslagen || "intern";
  })();
  function ktKlik(site, a, partner) {
    try {
      var doel = "";
      try {
        var u = new URL(a.href, location.href);
        // netwerk-redirects (Daisycon, Awin, TradeTracker): het echte productadres staat in een parameter
        u.searchParams.forEach(function (v) { if (/^https?:\/\//.test(v)) { try { u = new URL(v); } catch (e) {} } });
        doel = u.hostname.replace(/^www\./, "") + u.pathname;
      } catch (e) {}
      var w = window.innerWidth || 1200, grof = window.matchMedia && matchMedia("(pointer: coarse)").matches;
      var app = w < 768 ? "mobiel" : (grof && w < 1280 ? "tablet" : "desktop");
      var body = JSON.stringify({ s: site, p: location.pathname, l: partner, t: doel, b: ktBron, d: app, k: (a.dataset && (a.dataset.pos || a.dataset.cta)) || "" });
      fetch("https://klikteller.matchteller.workers.dev/", { method: "POST", body: body, keepalive: true, credentials: "omit", mode: "no-cors", headers: { "Content-Type": "text/plain" } }).catch(function () {});
    } catch (err) {}
  }
  // Gedragsmeting (13-12-2026): waarop bezoekers klikken (alle links en knoppen) en hoe lang en hoe ver ze actief lezen.
  // Geen cookies, geen IP, geen persoonsgegevens: alleen een willekeurige code per tabblad (sessionStorage kt_sid), pagina,
  // bron, apparaattype, scrolldiepte en actieve seconden (tabblad zichtbaar en in de laatste 30 s bewogen, gescrold of getikt).
  // Eigen bezoeken: open eenmalig ?intern=1 of ?eigen=1 (uit: =0); die tellen als test en nooit mee.
  (function ktGedrag(site, bron) {
    try {
      if (typeof fetch !== "function" || !document.addEventListener) return;
      var KT = "https://klikteller.matchteller.workers.dev/stap", ss = null, ls = null;
      try { ss = window.sessionStorage; } catch (e) {}
      try { ls = window.localStorage; } catch (e) {}
      var get = function (st, k) { try { return st ? st.getItem(k) : null; } catch (e) { return null; } };
      var put = function (st, k, v) { try { if (st) { if (v === null) st.removeItem(k); else st.setItem(k, v); } } catch (e) {} };
      var q = new URLSearchParams(location.search);
      if (q.get("eigen") === "1" || q.get("intern") === "1") put(ls, "kt_eigen", "1");
      if (q.get("eigen") === "0" || q.get("intern") === "0") put(ls, "kt_eigen", null);
      var eigen = get(ls, "kt_eigen") === "1" || get(ls, "bm_intern") === "1";
      var sid = get(ss, "kt_sid");
      if (!sid || !/^[0-9a-f]{12}$/.test(sid)) { sid = ""; for (var i = 0; i < 12; i++) sid += "0123456789abcdef"[Math.floor(Math.random() * 16)]; put(ss, "kt_sid", sid); }
      var w = window.innerWidth || 1200, grof = window.matchMedia && matchMedia("(pointer: coarse)").matches;
      var app = w < 768 ? "mobiel" : (grof && w < 1280 ? "tablet" : "desktop");
      var maxSc = 0, sec = 0, act = Date.now(), verstuurd = -1;
      var pos = function () {
        var d = document.documentElement, hgt = Math.max(d.scrollHeight - window.innerHeight, 1);
        if (d.scrollHeight <= window.innerHeight * 1.05) return 100;
        return Math.min(100, Math.max(0, Math.round((window.scrollY || d.scrollTop || 0) / hgt * 100)));
      };
      var meet = function () { var p = pos(); if (p > maxSc) maxSc = p; };
      var stuur = function (st, x, sc) {
        try {
          var b = { s: site, i: sid, st: st, p: location.pathname, b: bron, d: app, x: x || "", sc: sc, sec: Math.round(sec) };
          if (eigen) b.e = 1;
          if (navigator.webdriver) b.w = 1;
          fetch(KT, { method: "POST", body: JSON.stringify(b), keepalive: true, credentials: "omit", mode: "no-cors", headers: { "Content-Type": "text/plain" } }).catch(function () {});
        } catch (e) {}
      };
      var bezig = function () { act = Date.now(); };
      ["scroll", "mousemove", "keydown", "touchstart", "pointerdown", "wheel"].forEach(function (t) { window.addEventListener(t, bezig, { passive: true }); });
      window.addEventListener("scroll", meet, { passive: true });
      setInterval(function () { if (document.visibilityState === "visible" && Date.now() - act < 30000) sec += 1; }, 1000);
      var verlaat = function () { meet(); var s = Math.round(sec); if (s === verstuurd) return; verstuurd = s; stuur("leest", "", maxSc); };
      document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") verlaat(); else bezig(); });
      window.addEventListener("pagehide", verlaat);
      stuur("bekeken", "", null);
      setTimeout(meet, 1500);
      var slug = function (v, max) {
        v = String(v || "").toLowerCase();
        if (v.normalize) v = v.normalize("NFD").replace(/[̀-ͯ]/g, "");
        return v.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, max);
      };
      document.addEventListener("click", function (e) {
        try {
          var el = e.target && e.target.closest ? e.target.closest("a, button, summary, [role=button], input[type=submit], input[type=button]") : null;
          if (!el) return;
          var img = el.querySelector && el.querySelector("img[alt]");
          var tekst = slug(el.getAttribute("aria-label") || (el.textContent || "").trim() || el.value || el.getAttribute("title") || (img && img.alt) || el.id, 40) || "zonder-tekst";
          var href = el.tagName === "A" ? (el.getAttribute("href") || "") : "", soort = "knop", doel = "";
          if (el.getAttribute("data-vendor") || el.getAttribute("data-lead") || /\bsponsored\b/.test(el.getAttribute("rel") || "")) soort = "partner";
          if (/^tel:/i.test(href)) soort = "bel";
          else if (/^mailto:/i.test(href)) soort = "mail";
          else if (href.charAt(0) === "#") { if (soort !== "partner") soort = "anker"; doel = href.slice(1); }
          else if (href && !/^javascript:/i.test(href)) {
            var u = new URL(href, location.href);
            if (soort === "partner") u.searchParams.forEach(function (v) { if (/^https?:\/\//.test(v)) { try { u = new URL(v); } catch (er) {} } });
            var h = u.hostname.replace(/^www\./, "");
            if (h === location.hostname.replace(/^www\./, "")) { if (soort !== "partner") soort = "intern"; doel = u.pathname + (u.hash || ""); }
            else { if (soort !== "partner") soort = "extern"; doel = h + u.pathname; }
          }
          var zone = el.closest("[class*=consent]:not(html):not(body), [id*=consent], [class*=cookie]:not(html):not(body), [id*=cookie]") ? "cookie"
            : el.closest("header, nav") ? "menu" : el.closest("footer") ? "footer" : "inhoud";
          meet();
          stuur("klik-" + soort, zone + "__" + tekst + "__" + doel.replace(/[^\w\-./]/g, "").slice(0, 70), pos());
        } catch (er) {}
      }, true);
    } catch (err) {}
  })("wpm", ktBron);
  // Cookieloze bezoekteller: één telling per paginaweergave (site, pagina, bron, apparaattype). Geen cookies, geen IP, geen ID.
  // Intern verkeer (?intern=1) en geautomatiseerde browsers tellen niet mee.
  (function ktBezoek() {
    try {
      if (isInternal(store) || navigator.webdriver) return;
      var w = window.innerWidth || 1200, grof = window.matchMedia && matchMedia("(pointer: coarse)").matches;
      var app = w < 768 ? "mobiel" : (grof && w < 1280 ? "tablet" : "desktop");
      var body = JSON.stringify({ s: "wpm", p: location.pathname, b: ktBron, d: app });
      fetch("https://klikteller.matchteller.workers.dev/bezoek", { method: "POST", body: body, keepalive: true, credentials: "omit", mode: "no-cors", headers: { "Content-Type": "text/plain" } }).catch(function () {});
    } catch (err) {}
  })();
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-consent-open], a[data-vendor], a[data-tool], a[data-lead]');
    if (!t) return;
    if (t.matches('[data-consent-open]')) { e.preventDefault(); open(true); return; }
    if (t.dataset.vendor) track('vendor_click', { vendor: t.dataset.vendor, page: location.pathname, position: t.dataset.pos, cta_type: t.dataset.cta });
    if (t.dataset.vendor) ktKlik('wpm', t, t.dataset.vendor);
    // Offerteknoppen (data-lead) zonder data-vendor gaan naar onze offertestap van de leadpartner (Slimster): ook tellen in D1.
    if (t.dataset.lead && !t.dataset.vendor) ktKlik('wpm', t, 'slimster');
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

// Exit-intent (Matchcheck, 9-12-2026): wie de pagina wil verlaten, ziet nog één keer de belangrijkste partnerknop of offertestap van deze pagina.
// Cookieloos: alleen sessionStorage "kt_exit" (max. 1x per tabblad-sessie). Desktop: muis naar de bovenrand. Mobiel: snel terugscrollen.
// De knop is een kopie van de eerste partner-/offerteknop op de pagina met data-pos="exit"; de bestaande klikteller (ktKlik) telt hem zo mee.
(function () {
  try {
    var K = "kt_exit", d = document, w = window;
    var ss = null; try { ss = w.sessionStorage; } catch (e) {}
    if (!ss || ss.getItem(K) || !d.querySelector) return;
    if (/\/(offerte|contact|privacy|disclaimer|bedankt|over|over-ons|over-matchcheck|404)(\/|\.html|$)/.test(location.pathname)) return;
    var en = /^en/i.test(d.documentElement.lang || "");
    var start = Date.now(), toon;

    function kandidaat() {
      var root = d.querySelector("main") || d.body, lijst = root.querySelectorAll('a[data-vendor], a[data-lead], a[rel~="sponsored"]');
      var reserve = null;
      for (var i = 0; i < lijst.length; i++) {
        var a = lijst[i];
        if (a.closest("nav, header, footer, #consent, .kt-exit, .src-h, .sources, details:not([open])")) continue;
        if ((a.textContent || "").replace(/\s+/g, " ").trim().length < 4) continue;
        if (!a.offsetParent && a.getClientRects().length === 0) continue;
        var bgc = w.getComputedStyle(a).backgroundColor;
        if (bgc && bgc !== "transparent" && !/rgba\(.*,\s*0\)$/.test(bgc)) return a; // knop met eigen kleur gaat voor
        if (!reserve) reserve = a;
      }
      return reserve;
    }
    function bannerOpen() {
      var c = d.getElementById("consent");
      var g = d.getElementById("cookie-banner");
      return (c && !c.hidden) || (g && !g.hidden && g.getClientRects().length > 0) || d.documentElement.classList.contains("gf-consent-needed");
    }
    function sluit(el) {
      el.classList.remove("kt-exit--in");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 250);
    }
    toon = function () {
      if (ss.getItem(K) || bannerOpen()) return;
      var a = kandidaat();
      if (!a) return;
      ss.setItem(K, "1");
      var st = w.getComputedStyle(a), bg = st.backgroundColor, kl = st.color;
      if (!bg || bg === "transparent" || /rgba\(.*,\s*0\)$/.test(bg)) { bg = kl; kl = "#fff"; }
      var css = d.createElement("style");
      css.textContent = ".kt-exit{position:fixed;right:20px;bottom:20px;z-index:2147483000;max-width:360px;width:calc(100% - 40px);box-sizing:border-box;background:#fff;color:#1a1a1a;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.22);border:1px solid rgba(128,128,128,.28);padding:18px 18px 16px;font:inherit;transform:translateY(24px);opacity:0;transition:transform .25s ease,opacity .25s ease}" +
        ".kt-exit--in{transform:none;opacity:1}.kt-exit__kop{margin:0 28px 12px 0;font-weight:700;font-size:1.05rem;line-height:1.3}" +
        ".kt-exit__x{position:absolute;top:8px;right:8px;width:32px;height:32px;border:0;background:none;color:#555;font-size:22px;line-height:1;cursor:pointer;border-radius:50%}.kt-exit__x:hover{background:#f0f0f0}" +
        ".kt-exit a.kt-exit__knop{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;padding:12px 16px;border-radius:10px;font-weight:700;text-decoration:none;text-align:center;line-height:1.25}" +
        ".kt-exit a.kt-exit__knop img{width:20px;height:20px;object-fit:contain;flex:none;margin:0}" +
        "@media (max-width:640px){.kt-exit{right:10px;left:10px;bottom:10px;width:auto;max-width:none}}" +
        "@media (prefers-reduced-motion:reduce){.kt-exit{transition:none}}";
      d.head.appendChild(css);
      var box = d.createElement("div");
      box.className = "kt-exit";
      var bs = w.getComputedStyle(d.body), bb = bs.backgroundColor;
      if (bb && bb !== "transparent" && !/rgba\(.*,\s*0\)$/.test(bb)) { box.style.background = bb; box.style.color = bs.color; }
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-label", en ? "Before you go" : "Voordat je gaat");
      var kop = d.createElement("p");
      kop.className = "kt-exit__kop";
      kop.textContent = en ? "Before you go" : "Voordat je gaat";
      var x = d.createElement("button");
      x.type = "button"; x.className = "kt-exit__x"; x.setAttribute("aria-label", en ? "Close" : "Sluiten"); x.textContent = "×";
      var k = a.cloneNode(true);
      k.removeAttribute("id"); k.removeAttribute("data-ecta-pos");
      k.className = "kt-exit__knop";
      k.setAttribute("data-pos", "exit");
      k.style.background = bg; k.style.color = kl; if (parseFloat(st.borderRadius) > 0) k.style.borderRadius = st.borderRadius;
      box.appendChild(x); box.appendChild(kop); box.appendChild(k);
      d.body.appendChild(box);
      requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("kt-exit--in"); }); });
      x.addEventListener("click", function () { sluit(box); });
      k.addEventListener("click", function () { setTimeout(function () { sluit(box); }, 50); });
      d.addEventListener("keydown", function (e) { if (e.key === "Escape") sluit(box); });
    };

    // Wie al op een partner- of offerteknop klikte, krijgt niets meer te zien.
    d.addEventListener("click", function (e) {
      var t = e.target && e.target.closest && e.target.closest('a[data-vendor], a[data-lead], a[rel~="sponsored"]');
      if (t) { try { ss.setItem(K, "1"); } catch (err) {} }
    }, true);

    var fijn = w.matchMedia && w.matchMedia("(pointer: fine)").matches;
    if (fijn) {
      d.addEventListener("mouseout", function (e) {
        if (e.relatedTarget || e.clientY > 8 || Date.now() - start < 6000) return;
        toon();
      });
    } else {
      var maxY = 0, vorigY = w.scrollY || 0, vorigT = Date.now();
      w.addEventListener("scroll", function () {
        var y = w.scrollY || 0, t = Date.now(), vh = w.innerHeight || 700;
        if (y > maxY) maxY = y;
        var dt = t - vorigT;
        if (dt > 0 && dt < 400 && vorigY - y > 0.25 * vh && maxY > 1.5 * vh && y > 300 && t - start > 10000) toon();
        if (dt >= 300) { vorigY = y; vorigT = t; }
      }, { passive: true });
    }
  } catch (err) {}
})();
