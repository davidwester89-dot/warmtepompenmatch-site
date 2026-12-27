// wpm-resultaat (27-12-2026): mailt het advies uit de keuzehulp of de uitkomst van de offertecheck als PDF.
// POST /          {soort, email, herinner?, website (honeypot), ...} -> {ok}. keuzehulp: antwoorden, zon. offertecheck: type, prijs, kw, model, posten, eerste.
// GET/POST /stop?c=<code>   herinnering uitzetten
// De inhoud rekenen we hier zelf uit met dezelfde code als de site; vrije tekst van de bezoeker komt nooit in de mail.
// Bindingen: DB (D1 klikteller, tabel wpm_resultaat), MAIL (service mailsync, route assistent.intern/wpm-mail), RL (rate limit 5 per minuut), ZOUT (secret, willekeurig).
// Tabel: hash + dag voor de daglimiet; email en link alleen als de bezoeker om de herinnering vraagt. Herinneren en opruimen doet mailsync (wpmHerinner).
import { VRAGEN, OPTIES, compleet, advies, label } from '../src/lib/match.js';
import { isdeLw, eur, jaarTekst } from '../src/lib/kosten.js';
import { MERKEN } from '../src/lib/merken.js';
import { MODELLEN, QUATT, POSTEN, beoordeel } from '../src/lib/offertecheck.js';
import { ZON, zonAdvies, isolatieLink } from '../src/lib/vervolg.js';

const SITE = 'https://warmtepompenmatch.nl'; const ZELF = 'https://wpm-resultaat.matchteller.workers.dev';
const PER_ADRES = 3; const PER_DAG = 150; const WACHT_DAGEN = 14;
const EMAIL = /^[^\s@<>,;"()\\]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
// Soort warmtepomp -> categorie van de offertepagina.
const OFFERTE = { hybride: '?m=hybride', allelectric: '?m=allelectric', bodem: '?m=allelectric', luchtlucht: '' };

/** Controleert de invoer en maakt de inhoud van mail en PDF. Geeft null bij onbekende waarden. */
export function maakInhoud(d) {
  if (d && d.soort === 'keuzehulp') return uitKeuzehulp(d);
  if (d && d.soort === 'offertecheck') return uitOffertecheck(d);
  return null;
}
function uitKeuzehulp(d) {
  const a = {};
  for (const v of VRAGEN) { const x = String(d.antwoorden?.[v.id] ?? ''); if (!Object.hasOwn(OPTIES[v.id], x)) return null; a[v.id] = x; }
  if (!compleet(a)) return null;
  const zon = ZON.some(([v]) => v === d.zon) ? d.zon : '';
  const r = advies(a); const c = r.reken; const oud = a.bouwjaar !== '2019';
  const isde = (jaar) => (oud ? eur(isdeLw({ jaar, kw: r.type === 'hybride' ? 4 : 8 }).totaal) : 'Geen (huis van 2019 of later)');
  const z = zonAdvies(zon, c.kwh); const iso = isolatieLink(r.iso.niveau);
  const kern = [['Advies', r.naam], ['Gemiddelde kosten', `${eur(c.kosten)}, inclusief installatie`], ['Besparing per jaar', eur(c.besparing)], ['Terugverdientijd', jaarTekst(c.jaren)]];
  return {
    onderwerp: 'Je warmtepompadvies en subsidieoverzicht', titel: 'Jouw warmtepompadvies', bestand: 'warmtepompadvies.pdf',
    voor: ['Je vroeg om je advies van WarmtepompenMatch. Het hele overzicht zit als PDF bij deze mail.'], tabel: kern,
    knop: { tekst: 'Open je advies', url: `${SITE}/warmtepomp-keuzehulp/?${new URLSearchParams({ ...a, ...(zon ? { zon } : {}) })}` },
    offerte: `${SITE}/offerte/${OFFERTE[r.type]}`,
    pdf: [
      { tabel: kern },
      { kop: 'Je subsidie', tabel: [['ISDE bij tekenen uiterlijk 31-12-2026', isde(2026)], ['ISDE bij tekenen in 2027', isde(2027)]], tekst: [`Gerekend met een warmtepomp van ${r.type === 'hybride' ? 4 : 8} kW en energielabel A+++. Het exacte bedrag hangt af van het model en de meldcode.`], links: [['Reken je subsidie na', `${SITE}/isde-subsidie-berekenen/`]] },
      { kop: 'Waarom dit advies', punten: r.notes },
      ...(z || iso ? [{ kop: 'Zonnepanelen, thuisaccu en isolatie', tekst: z ? [z.tekst] : [], links: [...(z ? z.links : []), ...(iso ? [iso] : [])] }] : []),
      { kop: 'Merken met dit type', punten: r.merken.slice(0, 4).map((id) => MERKEN[id].naam), links: [['Vergelijk alle merken', `${SITE}/vergelijken/`]] },
      { kop: 'Volgende stap', tekst: ['Vraag meer dan één offerte aan en laat een installateur bij je thuis het warmteverlies berekenen.'], links: [['Vergelijk offertes', `${SITE}/offerte/${OFFERTE[r.type]}`], ['Check een offerte die je al hebt', `${SITE}/warmtepomp-offerte-check/`]] },
      { kop: 'Je antwoorden', tabel: VRAGEN.map((v) => [v.vraag, label(v.id, a[v.id])]) },
    ],
  };
}
function uitOffertecheck(d) {
  const type = Object.hasOwn(OFFERTE, String(d.type)) ? String(d.type) : null; const prijs = Math.round(Number(d.prijs));
  if (!type || !(prijs >= 100 && prijs <= 200000)) return null;
  const kw = Number(d.kw) > 0 && Number(d.kw) <= 100 ? Number(d.kw) : null;
  const model = [...MODELLEN, ...QUATT].find((m) => `${m.merk} ${m.model}` === d.model) || null;
  const posten = POSTEN.map((p) => p.id).filter((id) => Array.isArray(d.posten) && d.posten.includes(id)); const eerste = d.eerste !== false;
  const r = beoordeel({ type, prijs, kw, model, posten, eerste });
  const pct = Math.round((r.ratio - 1) * 100);
  const kern = [['Je offerte', `${eur(prijs)} inclusief btw`], ['Oordeel', r.oordeel.tekst], ['Vergeleken met', `${eur(r.ref)} (${pct === 0 ? 'gelijk' : `${Math.abs(pct)}% ${pct > 0 ? 'hoger' : 'lager'}`})`], ...(model ? [['Model', `${model.merk} ${model.model}`]] : [])];
  const q = new URLSearchParams({ prijs, type, ...(kw ? { kw: String(kw).replace('.', ',') } : {}), ...(model ? { model: `${model.merk} ${model.model}` } : {}), ...(posten.length ? { posten: posten.join(',') } : {}), ...(eerste ? {} : { eerste: '0' }) });
  return {
    onderwerp: 'De uitkomst van je offertecheck', titel: 'De uitkomst van je offertecheck', bestand: 'offertecheck-warmtepomp.pdf',
    voor: ['Je vroeg om de uitkomst van je offertecheck. Het hele overzicht zit als PDF bij deze mail, met de vragen die je de installateur kunt stellen.'], tabel: kern,
    knop: { tekst: 'Open je offertecheck', url: `${SITE}/warmtepomp-offerte-check/?${q}` }, offerte: `${SITE}/offerte/${OFFERTE[type]}`,
    pdf: [
      { tabel: kern, tekst: [r.oordeel.uitleg, `Vergeleken met: ${r.refNaam}.`] },
      ...(r.isde ? [{ kop: 'Je subsidie', tabel: [['ISDE bij tekenen uiterlijk 31-12-2026', eur(r.isde.k2026)], ['ISDE bij tekenen in 2027', eur(r.isde.k2027)], ['Jij betaalt na subsidie (2026)', eur(r.netto2026)], ['Jij betaalt na subsidie (2027)', eur(r.netto2027)]] }] : []),
      { kop: 'Dit staat er niet in', punten: r.ontbreekt.length ? r.ontbreekt.map((p) => p.naam) : ['Alle vaste posten staan erin.'] },
      { kop: 'Vragen aan de installateur', punten: r.vragen },
      { kop: 'Volgende stap', tekst: ['Leg er een tweede offerte naast. Zo weet je of de prijs en de posten kloppen.'], links: [['Vergelijk offertes', `${SITE}/offerte/${OFFERTE[type]}`]] },
    ],
  };
}

// --- PDF (A4, Helvetica, geen bibliotheek) ---
// Breedtes van Helvetica voor teken 32 t/m 126, in duizendsten van de lettergrootte.
const BR = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
const breed = (s, pt, vet) => [...s].reduce((n, c) => n + (BR[c.charCodeAt(0) - 32] ?? 556), 0) * pt / 1000 * (vet ? 1.07 : 1);
const WIN = { '€': 0x80, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96 };
const win = (s) => [...s].map((c) => { const n = WIN[c] ?? c.charCodeAt(0); return n < 256 ? String.fromCharCode(n) : '?'; }).join('');
const pdfTekst = (s) => win(s).replace(/[\\()]/g, '\\$&');
function regels(s, pt, max, vet) {
  const uit = []; let r = '';
  for (const w of String(s).split(/\s+/)) { const p = r ? `${r} ${w}` : w; if (r && breed(p, pt, vet) > max) { uit.push(r); r = w; } else r = p; }
  return r ? [...uit, r] : uit;
}
export function maakPdf(inhoud, datum = new Date()) {
  const L = 56; const B = 595 - 2 * L; const paginas = []; let p; let y;
  const GROEN = '0.114 0.29 0.192'; const TEKST = '0.082 0.129 0.102'; const GRIJS = '0.337 0.38 0.353';
  const nieuw = () => { p = { ops: [], links: [] }; paginas.push(p); y = 780; };
  const ruimte = (n) => { if (y - n < 60) nieuw(); };
  const zet = (s, x, pt, { vet, kleur = TEKST } = {}) => p.ops.push(`BT ${kleur} rg /${vet ? 'F2' : 'F1'} ${pt} Tf ${x} ${y.toFixed(1)} Td (${pdfTekst(s)}) Tj ET`);
  const alinea = (s, pt = 10.5, x = L, o = {}) => { for (const r of regels(s, pt, B - (x - L), o.vet)) { ruimte(pt + 5); y -= pt + 5; zet(r, x, pt, o); } };
  nieuw();
  p.ops.push(`${GROEN} rg 0 800 595 42 re f`); y = 815; zet('WarmtepompenMatch.nl', L, 14, { vet: true, kleur: '1 1 1' });
  y = 775; alinea(inhoud.titel, 20, L, { vet: true, kleur: GROEN });
  alinea(`Gemaakt op ${datum.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' })}`, 9.5, L, { kleur: GRIJS }); y -= 6;
  for (const b of inhoud.pdf) {
    if (b.kop) { ruimte(64); y -= 14; alinea(b.kop, 13, L, { vet: true, kleur: GROEN }); y -= 2; }
    for (const [k, v] of b.tabel || []) {
      const kr = regels(k, 10.5, 215); const vr = regels(v, 10.5, B - 232, true); const n = Math.max(kr.length, vr.length);
      ruimte(n * 14 + 9); const top = y;
      for (let i = 0; i < n; i++) { y -= 14; if (kr[i]) zet(kr[i], L, 10.5, { kleur: GRIJS }); if (vr[i]) zet(vr[i], L + 232, 10.5, { vet: true }); }
      y = top - n * 14 - 7; p.ops.push(`0.84 0.87 0.84 RG 0.6 w ${L} ${y.toFixed(1)} m ${L + B} ${y.toFixed(1)} l S`);
    }
    if (b.tabel) y -= 3;
    for (const t of b.tekst || []) alinea(t);
    for (const t of b.punten || []) { const rs = regels(t, 10.5, B - 14); rs.forEach((r, i) => { ruimte(16); y -= 15.5; if (!i) zet('•', L + 2, 10.5); zet(r, L + 14, 10.5); }); }
    for (const [t, url] of b.links || []) { ruimte(18); y -= 16.5; zet(t, L, 10.5, { vet: true, kleur: '0.184 0.478 0.227' }); p.links.push([L, y - 3, L + breed(t, 10.5, true), y + 10, url]); }
  }
  ruimte(40); y -= 12; alinea('Dit is een indicatie op basis van je eigen antwoorden en gemiddelden. Je kunt er geen rechten aan ontlenen.', 9, L, { kleur: GRIJS });
  // Objecten: 1 catalogus, 2 paginalijst, 3 en 4 lettertypen, daarna per pagina: pagina, inhoud en links.
  const obj = [null, '<< /Type /Catalog /Pages 2 0 R /Lang (nl-NL) >>', null, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
  const kids = [];
  for (const q of paginas) {
    const s = q.ops.join('\n'); const nr = obj.length; kids.push(`${nr} 0 R`); obj.push(null, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
    const an = q.links.map(([a, b, c, d, u]) => { obj.push(`<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [${[a, b, c, d].map((n) => n.toFixed(1)).join(' ')}] /A << /S /URI /URI (${pdfTekst(u)}) >> >>`); return `${obj.length - 1} 0 R`; });
    obj[nr] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${nr + 1} 0 R /Annots [${an.join(' ')}] >>`;
  }
  obj[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;
  let uit = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const plek = [];
  for (let i = 1; i < obj.length; i++) { plek[i] = uit.length; uit += `${i} 0 obj\n${obj[i]}\nendobj\n`; }
  const x = uit.length;
  uit += `xref\n0 ${obj.length}\n0000000000 65535 f \n${plek.slice(1).map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${obj.length} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return Uint8Array.from(uit, (c) => c.charCodeAt(0));
}

// --- Verzoeken ---
const kop = { 'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': SITE, 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type', vary: 'origin' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: kop });
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s); };
const dagNL = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });
const pagina = (tekst, knop = '') => new Response(`<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Herinnering | WarmtepompenMatch</title></head><body style="font:17px/1.6 system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 20px;color:#15211a"><h1 style="font-size:1.5rem">Herinnering</h1><p>${tekst}</p>${knop}<p><a href="${SITE}/" style="color:#1d4a31">Naar WarmtepompenMatch</a></p></body></html>`, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/stop') {
      const c = u.searchParams.get('c') || '';
      if (!/^[0-9a-f]{32}$/.test(c)) return pagina('Deze link klopt niet.');
      if (req.method !== 'POST') return pagina('Wil je geen herinnering meer krijgen?', '<form method="post"><button style="font:inherit;font-weight:700;padding:12px 20px;border:0;border-radius:10px;background:#1d4a31;color:#fff;cursor:pointer">Zet de herinnering uit</button></form>');
      await env.DB.prepare('DELETE FROM wpm_resultaat WHERE code = ?1').bind(c).run();
      return pagina('De herinnering staat uit. Je e-mailadres is gewist.');
    }
    if (req.method === 'OPTIONS') return new Response(null, { headers: kop });
    if (req.method !== 'POST' || u.pathname !== '/') return json({ fout: 'niet gevonden' }, 404);
    if (req.headers.get('origin') !== SITE) return json({ fout: 'herkomst' }, 403);
    if (env.RL && !(await env.RL.limit({ key: req.headers.get('cf-connecting-ip') || 'x' })).success) return json({ fout: 'limiet' }, 429);
    const ruw = await req.text(); if (ruw.length > 4000) return json({ fout: 'te groot' }, 413);
    let d; try { d = JSON.parse(ruw); } catch { return json({ fout: 'ongeldig' }, 400); }
    if (d?.website) return json({ ok: true }); // honeypot
    const email = String(d?.email || '').trim().toLowerCase();
    if (email.length > 160 || !EMAIL.test(email)) return json({ fout: 'email' }, 422);
    const inhoud = maakInhoud(d); if (!inhoud) return json({ fout: 'velden' }, 422);
    const dag = dagNL(); const hash = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${env.ZOUT}|${email}`)));
    const n = await env.DB.prepare('SELECT COUNT(*) AS totaal, COALESCE(SUM(hash = ?2), 0) AS adres FROM wpm_resultaat WHERE dag = ?1').bind(dag, hash).first();
    if (n.totaal >= PER_DAG || n.adres >= PER_ADRES) return json({ fout: 'limiet' }, 429);
    const herinner = d.herinner === true; const code = hex(crypto.getRandomValues(new Uint8Array(16)));
    const na = [`Offertes van installateurs vergelijken kan gratis via ${SITE}/offerte/.`,
      ...(herinner ? [`Je krijgt over twee weken één herinnering. Toch niet? Zet hem uit via ${ZELF}/stop?c=${code}`] : []), 'Heb je een vraag? Antwoord op deze mail.'];
    const r = await env.MAIL.fetch('https://assistent.intern/wpm-mail', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ aan: email, onderwerp: inhoud.onderwerp, voor: inhoud.voor, tabel: inhoud.tabel, knop: inhoud.knop, na, pdfNaam: inhoud.bestand, pdf: b64(maakPdf(inhoud)) }) });
    if (!r.ok) return json({ fout: 'mail' }, 502);
    // Pas na een geslaagde mail vastleggen. Zonder herinnering bewaren we geen adres en geen antwoorden.
    await env.DB.prepare('INSERT INTO wpm_resultaat (dag, hash, soort, code, herinner_op, email, link) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)')
      .bind(dag, hash, d.soort, code, herinner ? dagNL(Date.now() + WACHT_DAGEN * 864e5) : null, herinner ? email : null, herinner ? inhoud.offerte : null).run();
    return json({ ok: true });
  },
};
