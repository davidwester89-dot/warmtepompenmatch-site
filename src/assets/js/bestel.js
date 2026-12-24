// Bestelformulier voor de betaalde rapporten (warmteverlies, geluid, radiatoren, koellast en het pakket van vier).
// Invoer gaat pas bij het bestellen naar wpm-rapport; daarna naar de betaalpagina van Mollie.
import { PRIJZEN, LOGO_PRIJS, RAPPORTEN, exclBtw } from './lib/prijzen.js';

const WORKER = 'https://wpm-rapport.matchteller.workers.dev';
const $ = (id) => document.getElementById(id);
const post = async (pad, body) => (await fetch(WORKER + pad, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json();

/** Uitkomsten niet kopiëren: geen selectie, kopieer- of contextmenu; invoervelden blijven werken. */
export function geenKopie(...els) {
  for (const el of els) if (el) for (const ev of ['copy', 'cut', 'contextmenu', 'selectstart', 'dragstart']) el.addEventListener(ev, (e) => { if (!e.target.closest?.('input, select')) e.preventDefault(); });
}

/** product: sleutel uit PRIJZEN. invoer(): gegevens voor het rapport. mist(): tekst als er nog iets ontbreekt, anders ''. */
export function initBestel({ product, invoer, mist = () => '', naar }) {
  const koop = $('wv-koop-form'); if (!koop) return;
  const st = $('wv-koop-status');
  const pakket = () => koop.elements.keuze?.value === 'pakket';
  const metLogo = () => !!($('wv-zak').checked && $('wv-logo-aan').checked);
  const prijs = () => PRIJZEN[pakket() ? 'pakket' : product] + (metLogo() ? LOGO_PRIJS : 0);
  const toon = () => {
    $('wv-prijs').innerHTML = `€ ${prijs()} <small>incl. btw, eenmalig</small>`;
    $('wv-zak-excl').textContent = `€ ${exclBtw(prijs())} excl. btw. Met een geldig btw-nummer uit een ander EU-land wordt de btw verlegd.`;
  };
  koop.addEventListener('change', toon);
  $('wv-zak').addEventListener('change', (e) => { $('wv-zak-velden').hidden = !e.target.checked; if (e.target.checked) $('wv-bedrijf').focus(); });

  // Eigen logo (alleen zakelijk): in de browser verkleind tot een PNG van max. 600 x 240 px.
  let logo = null;
  $('wv-logo-aan').addEventListener('change', (e) => { $('wv-logo-veld').hidden = !e.target.checked; });
  $('wv-logo').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0]; logo = null; $('wv-logo-voorbeeld').hidden = true;
    if (!f || !/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 10e6) return;
    const img = new Image(), fr = new FileReader(); // data-URL: de CSP staat geen blob: toe
    img.onload = () => {
      const s = Math.min(1, 600 / img.naturalWidth, 240 / img.naturalHeight);
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * s)); c.height = Math.max(1, Math.round(img.naturalHeight * s));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      logo = c.toDataURL('image/png'); if (logo.length > 300000) logo = null;
      if (logo) { $('wv-logo-voorbeeld').src = logo; $('wv-logo-voorbeeld').hidden = false; }
    };
    fr.onload = () => { img.src = fr.result; };
    fr.readAsDataURL(f);
  });
  const zakelijk = () => ($('wv-zak').checked ? { bedrijf: $('wv-bedrijf').value.trim(), btwnr: $('wv-btwnr').value.trim(), adres: $('wv-adres').value.trim(), postcode: $('wv-postcode').value.trim(), plaats: $('wv-plaats').value.trim(), land: $('wv-land').value } : null);
  const eerstInvullen = (uit) => { const m = mist(); if (!m) return false; uit.textContent = m; naar?.()?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return true; };

  koop.addEventListener('submit', async (e) => {
    e.preventDefault();
    const knop = koop.querySelector('button');
    if (eerstInvullen(st)) return;
    const email = $('wv-email').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { st.textContent = 'Vul een geldig e-mailadres in.'; $('wv-email').focus(); return; }
    if (!$('wv-akkoord').checked) { st.textContent = 'Vink aan dat je akkoord gaat met de voorwaarden.'; $('wv-akkoord').focus(); return; }
    const zak = zakelijk();
    if (zak && zak.bedrijf.length < 2) { st.textContent = 'Vul je bedrijfsnaam in.'; $('wv-bedrijf').focus(); return; }
    if (metLogo() && !logo) { st.textContent = 'Kies je logo (PNG, JPG of WebP), of vink het logo uit.'; $('wv-logo').focus(); return; }
    knop.disabled = true; st.textContent = 'Je gaat naar de betaalpagina…';
    try {
      const j = await post('/bestel', { product, pakket: pakket(), prijs: prijs() * 100, invoer: invoer(), naam: $('wv-naam').value.trim(), email, akkoord: true, ...(zak ? { zakelijk: zak } : {}), ...(metLogo() ? { logo } : {}) });
      if (j.ok && /^https:\/\/[a-z0-9.-]*mollie\.com\//.test(j.checkout)) { location.href = j.checkout; return; }
      st.textContent = { akkoord: 'Vink aan dat je akkoord gaat met de voorwaarden.', logo: 'Je logo lukte niet. Kies een ander bestand.', prijs: 'De prijs is net gewijzigd. Ververs de pagina en probeer het opnieuw.', invoer: 'Er ontbreekt nog iets in je invoer. Kijk het formulier na.', 'nog niet actief': 'Het rapport is nog niet te koop. Probeer het later nog eens.' }[j.fout] || 'Dat lukte niet. Probeer het nog eens.';
    } catch { st.textContent = 'Dat lukte niet. Controleer je verbinding en probeer het nog eens.'; }
    knop.disabled = false;
  });

  // Pakket al gekocht: ?pakket=<sleutel> maakt dit rapport zonder nieuwe betaling.
  const sleutel = new URLSearchParams(location.search).get('pakket') || '';
  if (/^[0-9a-f]{32}$/.test(sleutel)) (async () => {
    let d; try { d = await (await fetch(`${WORKER}/status/${sleutel}`, { cache: 'no-store' })).json(); } catch { return; }
    if (!d.ok || d.status !== 'betaald' || !d.pakket || d.product === product) return;
    const vak = document.createElement('div'); vak.className = 'wv-koop-form';
    vak.innerHTML = `<p class="wv-prijs">Inbegrepen <small>in je pakket van vier</small></p><p>Je hebt dit rapport al betaald. Vul je gegevens in en maak het rapport.</p><p><button type="button" class="btn" id="wv-pakket-maak">Maak je ${RAPPORTEN[product].naam.toLowerCase()}</button></p><p class="sub" aria-live="polite"></p>`;
    koop.replaceWith(vak);
    const uit = vak.querySelector('.sub'); const knop = vak.querySelector('button');
    knop.addEventListener('click', async () => {
      if (eerstInvullen(uit)) return;
      knop.disabled = true; uit.textContent = 'We maken je rapport…';
      try {
        const j = await post('/pakket', { sleutel, product, invoer: invoer() });
        if (j.ok && /^[0-9a-f]{32}$/.test(j.sleutel)) { location.href = `/rapport/?k=${j.sleutel}`; return; }
        uit.textContent = j.fout === 'op' ? 'Je hebt dit rapport al vijf keer gemaakt. Mail ons als je het nog wilt aanpassen.' : 'Dat lukte niet. Kijk je invoer na en probeer het nog eens.';
      } catch { uit.textContent = 'Dat lukte niet. Controleer je verbinding en probeer het nog eens.'; }
      knop.disabled = false;
    });
  })();
  toon();
}
