// Bevestigingsmail na betaling van een rapport. Dit blok staat in de worker mailsync (vóór "export default"), die het postvak
// info@warmtepompenmatch.nl beheert. Aanroep: elk half uur via de cron en direct via POST /rapport/mail vanaf de rapportpagina.
// Gebruikt van mailsync: b64, b64b, wrap76, esc, fcEur, fcDatum, FC_VIA, mnAanhef, msHtmlNaarTekst, smtpVerstuur, HANDTEKENING.
// D1 wpm_rapport: gemaild (tijd of 'fout') en mail_pogingen (hoogstens 20, dus ongeveer tien uur proberen).
const WR_VAN = "info@warmtepompenmatch.nl", WR_SITE = "https://warmtepompenmatch.nl", WR_AV = "algemene-voorwaarden-warmtepompenmatch.pdf";
const WR_NAAM = { warmteverlies: "Warmteverliesrapport", geluid: "Geluidsrapport warmtepomp", radiatoren: "Radiatorenrapport", koellast: "Koellastrapport" };
async function wpmVoorwaarden() {
  try {
    const r = await fetch(`${WR_SITE}/voorwaarden/${WR_AV}`); if (!r.ok) return null;
    const b = new Uint8Array(await r.arrayBuffer());
    return b.length > 1000 && b.length < 600000 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 ? b : null;
  } catch (e) { return null; }
}
function wpmMail(aan, onderwerp, aanhef, voor, tabel, knop, na, pdf, pdfNaam = WR_AV) {
  const F = "font-family:Arial,Helvetica,sans-serif", G = "#2f7a3a", p = (a) => `<p style="margin:0 0 14px 0">${esc(a)}</p>`;
  const lijn = (i) => (i < tabel.length - 1 ? "border-bottom:1px solid #e3e8e3" : "");
  const kaart = tabel.length ? `<table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 20px 0;border:1px solid #d5ddd6;border-collapse:separate;border-radius:10px">${tabel.map(([k, v], i) => `<tr><td valign="top" width="150" style="${F};font-size:13px;line-height:20px;color:#5f6b63;padding:10px 10px 10px 16px;${lijn(i)}">${esc(k)}</td><td valign="top" style="${F};font-size:14px;line-height:20px;color:#1a1a1a;font-weight:bold;padding:10px 16px 10px 0;${lijn(i)}">${esc(v)}</td></tr>`).join("")}</table>` : "";
  const kn = knop ? `<table cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px 0"><tr><td bgcolor="${G}" style="background:${G};border-radius:8px;padding:12px 20px"><a href="${esc(knop.url)}" style="${F};font-size:14px;font-weight:bold;color:#ffffff;text-decoration:none">${esc(knop.tekst)}</a></td></tr></table>` : "";
  const html = `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;padding:0;background:#ffffff"><div style="${F};font-size:14px;line-height:22px;color:#1a1a1a;max-width:560px">${p(aanhef)}${voor.map(p).join("")}${kaart}${kn}${na.map(p).join("")}<p style="margin:0 0 16px 0">Met vriendelijke groet,</p></div>${HANDTEKENING[WR_VAN] || "<p>WarmtepompenMatch</p>"}</body></html>`;
  const alt = "=_wa_" + crypto.randomUUID().replace(/-/g, ""), mix = "=_wm_" + crypto.randomUUID().replace(/-/g, "");
  const deel = (type, s) => `--${alt}\r\nContent-Type: ${type}; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${wrap76(b64(s))}`;
  const kop = [`From: =?UTF-8?B?${b64("WarmtepompenMatch")}?= <${WR_VAN}>`, `To: <${aan}>`, `Subject: =?UTF-8?B?${b64(onderwerp)}?=`, `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`, `Message-ID: <wr-${crypto.randomUUID()}@warmtepompenmatch.nl>`, "MIME-Version: 1.0", `Content-Type: multipart/mixed; boundary="${mix}"`];
  const bijlage = pdf ? `--${mix}\r\nContent-Type: application/pdf; name="${pdfNaam}"\r\nContent-Disposition: attachment; filename="${pdfNaam}"\r\nContent-Transfer-Encoding: base64\r\n\r\n${wrap76(b64b(pdf))}` : "";
  const body = `--${mix}\r\nContent-Type: multipart/alternative; boundary="${alt}"\r\n\r\n${deel("text/plain", msHtmlNaarTekst(html))}${deel("text/html", html)}--${alt}--\r\n${bijlage}--${mix}--\r\n`;
  return { onderwerp, html, bytes: new TextEncoder().encode(kop.join("\r\n") + "\r\n\r\n" + body) };
}
function wpmBevestiging(b, pdf) {
  const naam = b.pakket ? "Pakket van vier rapporten" : WR_NAAM[b.product] || WR_NAAM.warmteverlies;
  const via = FC_VIA[String(b.mollie_methode || "")];
  return wpmMail(b.email, `Je ${b.pakket ? "rapporten staan" : "rapport staat"} klaar (${b.factuurnr})`, mnAanhef(b.naam),
    [b.pakket ? "Bedankt voor je bestelling. Je eerste rapport staat klaar. Op dezelfde pagina maak je de andere drie, die zijn al betaald." : "Bedankt voor je bestelling. Je rapport staat klaar.", "Bewaar deze mail: met de knop open je je rapport en je factuur altijd opnieuw."],
    [["Bestelling", naam + (b.logo_aan ? ", met eigen logo" : "")], ["Factuurnummer", b.factuurnr], ["Bedrag", `${fcEur(b.incl)} ${b.verlegd ? "(btw verlegd)" : "inclusief btw"}`], ["Betaald op", fcDatum(new Date(b.betaald_op)) + (via ? `, via ${via}` : "")]],
    { tekst: "Open rapport en factuur", url: `${WR_SITE}/rapport/?k=${b.sleutel}` },
    [...(b.zakelijk ? [] : ["Je hebt bij je bestelling gevraagd om directe levering en verklaard dat je daarmee je herroepingsrecht verliest. De bedenktijd van 14 dagen is daarom vervallen (artikel 6:230p, onder g, BW)." + (b.pakket ? " Voor rapporten uit je pakket die je nog niet hebt gemaakt, kun je binnen 14 dagen na je bestelling wel je geld terugvragen: antwoord dan op deze mail." : "")]),
      `Het rapport is een indicatie op basis van je eigen invoer. Onze algemene voorwaarden ${pdf ? "vind je in de bijlage" : `staan op ${WR_SITE}/voorwaarden/`}.`, "Klopt er iets niet of heb je een vraag? Antwoord op deze mail."], pdf);
}
async function wpmRapportMail(env) {
  const pw = env.PW_WARMTEPOMPENMATCH || env.MAIL_PW; if (!pw) return { fout: "geen wachtwoord" };
  const { results } = await env.DB.prepare(`SELECT sleutel, email, naam, product, pakket, factuurnr, incl, verlegd, zakelijk, betaald_op, mollie_methode, test, logo IS NOT NULL AS logo_aan, mail_pogingen FROM wpm_rapport WHERE status = 'betaald' AND factuurnr IS NOT NULL AND gemaild IS NULL AND mail_pogingen < 20 ORDER BY betaald_op LIMIT 5`).all();
  if (!results || !results.length) return { verstuurd: 0 };
  const pdf = await wpmVoorwaarden(); let n = 0;
  for (const b of results) {
    // Eerst claimen: de cron en de rapportpagina kunnen tegelijk komen.
    const slot = await env.DB.prepare(`UPDATE wpm_rapport SET gemaild = ?2, mail_pogingen = mail_pogingen + 1 WHERE sleutel = ?1 AND gemaild IS NULL`).bind(b.sleutel, new Date().toISOString()).run();
    if (!slot.meta || slot.meta.changes !== 1) continue;
    try { await smtpVerstuur(WR_VAN, pw, WR_VAN, [b.email], wpmBevestiging(b, pdf).bytes); n++; }
    catch (e) { await env.DB.prepare(`UPDATE wpm_rapport SET gemaild = ?2 WHERE sleutel = ?1`).bind(b.sleutel, b.mail_pogingen >= 19 ? "fout" : null).run(); continue; }
    // Melding van de verkoop in het eigen postvak; mislukt die, dan is de klant toch gemaild.
    try { await smtpVerstuur(WR_VAN, pw, WR_VAN, [WR_VAN], wpmMail(WR_VAN, `Verkocht: ${b.factuurnr} ${fcEur(b.incl)}${b.test ? " (test)" : ""}`, "Nieuwe verkoop.", [], [["Rapport", b.pakket ? "Pakket van vier" : WR_NAAM[b.product] || ""], ["Factuur", b.factuurnr], ["Bedrag", fcEur(b.incl)], ["Klant", b.email]], null, []).bytes); } catch (e) {}
  }
  return { verstuurd: n };
}
async function wpmRapportRoute(req, env) {
  const kop = { "access-control-allow-origin": WR_SITE, "cache-control": "no-store", "content-type": "application/json" };
  if (req.method !== "POST") return new Response("{}", { status: 405, headers: kop });
  try { await wpmRapportMail(env); } catch (e) {}
  return new Response('{"ok":true}', { headers: kop });
}
// Resultaat per e-mail (worker wpm-resultaat, 27-12): POST assistent.intern/wpm-mail, alleen via de service binding.
async function wpmLosseMail(req, env) {
  const antw = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
  const pw = env.PW_WARMTEPOMPENMATCH || env.MAIL_PW; if (!pw) return antw({ fout: "geen wachtwoord" }, 500);
  let d; try { d = await req.json(); } catch (e) { return antw({ fout: "ongeldig" }, 400); }
  const aan = String(d.aan || "").trim(), naam = String(d.pdfNaam || "");
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}$/i.test(aan) || !d.onderwerp || !/^[a-z0-9-]+\.pdf$/.test(naam)) return antw({ fout: "velden" }, 422);
  try {
    const pdf = Uint8Array.from(atob(String(d.pdf || "")), (c) => c.charCodeAt(0));
    await smtpVerstuur(WR_VAN, pw, WR_VAN, [aan], wpmMail(aan, String(d.onderwerp), "Hallo,", d.voor || [], d.tabel || [], d.knop || null, d.na || [], pdf, naam).bytes);
    return antw({ ok: true });
  } catch (e) { return antw({ fout: String(e.message || e).slice(0, 200) }, 502); }
}
// Elk half uur via de cron: de ene herinnering na twee weken (alleen met vinkje), daarna adres en link wissen. Oude tellers gaan na twee dagen weg.
async function wpmHerinner(env) {
  const dag = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Amsterdam" });
  await env.DB.prepare(`DELETE FROM wpm_resultaat WHERE dag < ?1 AND herinner_op IS NULL`).bind(new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10)).run();
  const uur = Number(new Date().toLocaleString("nl-NL", { timeZone: "Europe/Amsterdam", hour: "numeric" })); if (uur < 9 || uur > 20) return;
  const pw = env.PW_WARMTEPOMPENMATCH || env.MAIL_PW; if (!pw) return;
  const { results } = await env.DB.prepare(`SELECT code, email, link FROM wpm_resultaat WHERE herinner_op <= ?1 LIMIT 5`).bind(dag).all();
  for (const b of results || []) {
    // Eerst wissen, dan sturen: liever geen herinnering dan twee keer dezelfde.
    const weg = await env.DB.prepare(`DELETE FROM wpm_resultaat WHERE code = ?1`).bind(b.code).run();
    if (!weg.meta || weg.meta.changes !== 1) continue;
    try { await smtpVerstuur(WR_VAN, pw, WR_VAN, [b.email], wpmMail(b.email, "Je warmtepomp: tijd om offertes te vergelijken", "Hallo,", ["Twee weken geleden vroeg je om een herinnering. Leg een paar offertes naast elkaar voordat je kiest: de prijs en wat erbij zit verschillen per installateur."], [], { tekst: "Vergelijk offertes", url: b.link }, [`Heb je al een offerte? Controleer hem gratis op ${WR_SITE}/warmtepomp-offerte-check/.`, "Dit was de enige herinnering. We hebben je e-mailadres gewist."], null).bytes); } catch (e) {}
  }
}
