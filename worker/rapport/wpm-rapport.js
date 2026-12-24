// wpm-rapport: betaald warmteverliesrapport (€ 39 incl. btw) voor warmtepompenmatch.nl via Mollie.
// Geen sleutels in de code: secret MOLLIE_KEY (Mollie-profiel WarmtepompenMatch). D1-binding DB (klikteller), tabel wpm_rapport.
// POST /bestel          {invoer, naam, email, zakelijk?, logo? (PNG data-URL, alleen zakelijk, + € 5)} -> rij in wpm_rapport + Mollie-betaling; antwoord {ok, checkout}
// GET  /verkoper       vestigingsadres voor /voorwaarden/ (alleen adres + postcode/plaats, geen btw-id)
// GET  /status/<sleutel> stand voor /warmteverliesberekening/rapport/; na betaling ook invoer, factuurnummer en verkoper
// POST /mollie/webhook   Mollie meldt een statuswijziging; we halen de betaling zelf op bij Mollie
// Met een testsleutel (test_…) kunnen alleen testbestellingen (e-mail op @matchcheck.nl of @warmtepompenmatch.nl) betalen.
const SITE = "https://warmtepompenmatch.nl", ZELF = "https://wpm-rapport.matchteller.workers.dev";
const PRIJS = 3900; // centen incl. 21% btw
const EXCL = Math.round(PRIJS / 1.21); // 3223: zakelijk EU-buitenland met geldig btw-nummer (btw verlegd)
const LOGO = 500, LOGO_EXCL = 413; // optie eigen logo (alleen zakelijk), Dave 24-12
const logoSchoon = (l) => (typeof l === "string" && l.length <= 300000 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(l) ? l : null);
const EU = /^(AT|BE|BG|CY|CZ|DE|DK|EE|EL|ES|FI|FR|HR|HU|IE|IT|LT|LU|LV|MT|NL|PL|PT|RO|SE|SI|SK)$/;
const kop = { "content-type": "application/json", "cache-control": "no-store", "access-control-allow-origin": SITE, "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type" };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: kop });
const bedrag = (c) => (c / 100).toFixed(2);
const schoon = (s, n) => String(s || "").replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
const isTest = (email) => /@(matchcheck|warmtepompenmatch)\.nl$/i.test(email);
const hex = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
const jaarNL = () => Number(new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Amsterdam" }).slice(0, 4));
// Alleen bekende velden van de rekentool bewaren (geen vrije tekst).
const VELDEN = { type: /^(appartement|tussen|hoek|twee|vrijstaand)$/, bouwjaar: /^(voor1945|1945-1974|1975-1991|1992-2005|2006-2014|vanaf2015)$/, positie: /^(midden|boven|onder)$/, glas: /^(enkel|dubbel|hrpp|triple)$/, ventilatie: /^(natuurlijk|c|d)$/, kieren: /^(tochtig|normaal|dicht)$/, afgifte: /^(oud|lt|vloer)$/ };
const FUNCTIE = /^(woonkamer|keuken|slaapkamer|werkkamer|badkamer|toilet|hal|zolder)$/;
const getal = (v, min, max) => { const n = parseFloat(String(v ?? "").replace(",", ".")); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
export function invoerSchoon(i) {
  if (!i || typeof i !== "object") return null;
  const o = {};
  for (const [k, re] of Object.entries(VELDEN)) if (re.test(String(i[k] || ""))) o[k] = String(i[k]);
  if (!o.type || !o.bouwjaar) return null;
  o.m2 = getal(i.m2, 15, 2000); if (!o.m2) return null;
  o.lagen = getal(i.lagen, 1, 4) || 2;
  o.binnen = getal(i.binnen, 16, 24) || 20;
  o.nachtverlaging = !!i.nachtverlaging;
  o.iso = { gevel: !!(i.iso && i.iso.gevel), dak: !!(i.iso && i.iso.dak), vloer: !!(i.iso && i.iso.vloer) };
  o.opp = {};
  for (const k of ["gevel", "glas", "dak", "vloer"]) { const n = getal(i.opp && i.opp[k], 0.1, 5000); if (n) o.opp[k] = n; }
  // kamers (per ruimte rekenen): maximaal 40, alleen bekende functies en getallen
  if (Array.isArray(i.ruimtes) && i.ruimtes.length) {
    o.ruimtes = i.ruimtes.slice(0, 40).filter((r) => r && FUNCTIE.test(String(r.functie || ""))).map((r) => {
      const k = { functie: String(r.functie) };
      for (const v of ["m2", "gevel", "glas", "dak", "vloer", "buren", "onverwarmd"]) k[v] = getal(r[v], 0, 2000) || 0;
      const t = getal(r.t, 10, 26); if (t) k.t = t;
      return k;
    }).filter((r) => r.m2 > 0);
    if (!o.ruimtes.length) delete o.ruimtes;
  }
  return o;
}
// Zakelijke gegevens voor de factuur. Btw-nummer: landcode + nummer, zonder spaties/punten (GR schrijven we als EL).
export function zakelijkSchoon(z) {
  if (!z || typeof z !== "object") return null;
  const bedrijf = schoon(z.bedrijf, 100);
  if (bedrijf.length < 2) return null;
  const o = { bedrijf, adres: schoon(z.adres, 100), postcode: schoon(z.postcode, 12).toUpperCase(), plaats: schoon(z.plaats, 60), land: /^[A-Z]{2}$/.test(String(z.land || "")) ? String(z.land) : "NL" };
  let b = String(z.btwnr || "").toUpperCase().replace(/[\s.\-]/g, "").replace(/^GR/, "EL");
  if (/^[A-Z]{2}[0-9A-Z]{2,13}$/.test(b) && EU.test(b.slice(0, 2))) o.btwnr = b;
  return o;
}
// Btw verlegd alleen bij een geldig btw-nummer uit een ander EU-land (VIES). Lukt de controle niet: gewoon 21%.
async function verlegd(z) {
  if (!z || !z.btwnr || z.btwnr.startsWith("NL")) return false;
  try {
    const r = await fetch(`https://ec.europa.eu/taxation_customs/vies/rest-api/ms/${z.btwnr.slice(0, 2)}/vat/${z.btwnr.slice(2)}`, { headers: { accept: "application/json" } });
    const j = await r.json();
    return !!(j && j.isValid === true);
  } catch (e) { return false; }
}
async function mollie(env, pad, body) {
  const r = await fetch("https://api.mollie.com/v2/" + pad, { method: body ? "POST" : "GET", headers: { authorization: "Bearer " + env.MOLLIE_KEY, ...(body ? { "content-type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) };
}
// Verwerkt één Mollie-betaling. Sleutel en bedrag moeten kloppen. Bij betaald krijgt de bestelling een factuurnummer WPM-JJJJ-NNN (test: WPM-TEST-NNN).
export async function verwerk(env, p) {
  const sleutel = p && p.metadata && String(p.metadata.rapport || "");
  if (!/^[0-9a-f]{32}$/.test(sleutel) || !/^tr_[A-Za-z0-9]+$/.test(String(p.id || ""))) return false;
  const b = await env.DB.prepare(`SELECT incl, status, test FROM wpm_rapport WHERE sleutel = ?1`).bind(sleutel).first();
  if (!b || !p.amount || p.amount.currency !== "EUR" || p.amount.value !== bedrag(b.incl)) return false;
  if (p.status === "paid") {
    if (b.status !== "betaald") {
      const jaar = jaarNL();
      const v = await env.DB.prepare(`SELECT COALESCE(MAX(volg), 0) + 1 AS n FROM wpm_rapport WHERE jaar = ?1 AND test = ?2`).bind(jaar, b.test ? 1 : 0).first();
      const n = String(v.n).padStart(3, "0");
      await env.DB.prepare(`UPDATE wpm_rapport SET status = 'betaald', betaald_op = ?2, mollie_id = ?3, mollie_status = 'paid', mollie_methode = ?4, jaar = ?5, volg = ?6, factuurnr = ?7 WHERE sleutel = ?1 AND status <> 'betaald'`)
        .bind(sleutel, p.paidAt || new Date().toISOString(), p.id, schoon(p.method, 20) || null, jaar, v.n, b.test ? `WPM-TEST-${n}` : `WPM-${jaar}-${n}`).run();
    }
    return "betaald";
  }
  if (b.status !== "betaald") await env.DB.prepare(`UPDATE wpm_rapport SET mollie_status = ?2 WHERE sleutel = ?1 AND status <> 'betaald'`).bind(sleutel, schoon(p.status, 20)).run();
  return b.status === "betaald" ? "betaald" : "open";
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: kop });
    if (!env.MOLLIE_KEY || !env.DB) return json({ ok: false, fout: "nog niet actief" }, 503);
    const test = env.MOLLIE_KEY.startsWith("test_");
    if (u.pathname === "/mollie/webhook") {
      if (req.method !== "POST") return new Response("", { status: 405 });
      try {
        const id = String(new URLSearchParams(await req.text()).get("id") || "");
        if (/^tr_[A-Za-z0-9]{6,40}$/.test(id)) { const r = await mollie(env, "payments/" + id); if (r.ok) await verwerk(env, r.j); else if (r.status !== 404) return new Response("", { status: 503 }); }
      } catch (e) { return new Response("", { status: 503 }); }
      return new Response("", { status: 200 });
    }
    if (u.pathname === "/verkoper" && req.method === "GET") {
      let v = [];
      try { const r = await env.DB.prepare(`SELECT waarde FROM instelling WHERE sleutel = 'factuur_verkoper'`).first(); v = String((r && r.waarde) || "").split("|").slice(1, 3).map((x) => schoon(x, 100)); } catch (e) {}
      return json({ ok: true, verkoper: v });
    }
    if (u.pathname === "/bestel" && req.method === "POST") {
      let d = null; try { d = await req.json(); } catch (e) {}
      const invoer = invoerSchoon(d && d.invoer);
      const email = schoon(d && d.email, 120).toLowerCase(), naam = schoon(d && d.naam, 80);
      if (!invoer) return json({ ok: false, fout: "invoer" }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return json({ ok: false, fout: "email" }, 400);
      if (test && !isTest(email)) return json({ ok: false, fout: "nog niet actief" }, 503);
      const zak = d && d.zakelijk ? zakelijkSchoon(d.zakelijk) : null;
      // akkoord met voorwaarden + (consument) directe levering en verlies herroepingsrecht, art. 6:230p sub g BW
      if (!d || d.akkoord !== true) return json({ ok: false, fout: "akkoord" }, 400);
      if (d && d.zakelijk && !zak) return json({ ok: false, fout: "bedrijf" }, 400);
      const logo = zak && d.logo ? logoSchoon(d.logo) : null;
      if (d.logo && !logo) return json({ ok: false, fout: "logo" }, 400);
      const vl = await verlegd(zak), prijs = (vl ? EXCL : PRIJS) + (logo ? (vl ? LOGO_EXCL : LOGO) : 0);
      const sleutel = hex(), nu = new Date().toISOString();
      await env.DB.prepare(`INSERT INTO wpm_rapport (sleutel, tijd, invoer, naam, email, incl, test, zakelijk, verlegd, akkoord, logo) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`).bind(sleutel, nu, JSON.stringify(invoer), naam || null, email, prijs, isTest(email) ? 1 : 0, zak ? JSON.stringify(zak) : null, vl ? 1 : 0, `voorwaarden v1 + directe levering, ${nu}`, logo).run();
      const r = await mollie(env, "payments", { amount: { currency: "EUR", value: bedrag(prijs) }, description: logo ? "Warmteverliesrapport WarmtepompenMatch + eigen logo" : "Warmteverliesrapport WarmtepompenMatch", redirectUrl: `${SITE}/warmteverliesberekening/rapport/?k=${sleutel}`, webhookUrl: `${ZELF}/mollie/webhook`, locale: "nl_NL", metadata: { rapport: sleutel } });
      const link = r.ok && r.j && r.j._links && r.j._links.checkout && r.j._links.checkout.href;
      if (!link || !/^https:\/\/[a-z0-9.-]*mollie\.com\//.test(link)) return json({ ok: false, fout: "betaling", mollie: schoon(r.j && (r.j.detail || r.j.title), 160) || null }, 502);
      await env.DB.prepare(`UPDATE wpm_rapport SET mollie_id = ?2, mollie_status = ?3, pogingen = 1 WHERE sleutel = ?1`).bind(sleutel, r.j.id, schoon(r.j.status || "open", 20)).run();
      return json({ ok: true, checkout: link, bedrag: prijs, verlegd: vl });
    }
    const m = u.pathname.match(/^\/status\/([0-9a-f]{32})$/);
    if (m && req.method === "GET") {
      const b = await env.DB.prepare(`SELECT * FROM wpm_rapport WHERE sleutel = ?1`).bind(m[1]).first();
      if (!b) return json({ ok: false, fout: "onbekend" }, 404);
      // klant is sneller terug dan de melding van Mollie: de betaling zelf navragen
      if (b.status !== "betaald" && b.mollie_id) { try { const r = await mollie(env, "payments/" + b.mollie_id); if (r.ok && (await verwerk(env, r.j)) === "betaald") return this.fetch(req, env); } catch (e) {} }
      if (b.status !== "betaald") return json({ ok: true, status: "open", mollie: b.mollie_status || "open" });
      let verkoper = [];
      try { const v = await env.DB.prepare(`SELECT waarde FROM instelling WHERE sleutel = 'factuur_verkoper'`).first(); verkoper = String((v && v.waarde) || "").split("|").slice(1, 5); } catch (e) {}
      return json({ ok: true, status: "betaald", invoer: JSON.parse(b.invoer), naam: b.naam, email: b.email, factuurnr: b.factuurnr, datum: b.betaald_op, methode: b.mollie_methode, incl: b.incl, zakelijk: b.zakelijk ? JSON.parse(b.zakelijk) : null, verlegd: !!b.verlegd, verkoper, logo: b.logo || null });
    }
    return json({ ok: false, fout: "onbekend" }, 404);
  },
};
