// Vervolgvraag over zonnepanelen en thuisaccu, en het blok "resultaat per e-mail" (27-12-2026).
// Puur: gebruikt door de keuzehulp, de offertecheck en worker/wpm-resultaat.js. Beide zijn vrijwillig en staan onder de offerteknop.
export const RESULTAAT_WORKER = 'https://wpm-resultaat.matchteller.workers.dev';
// Pas aan zetten als worker wpm-resultaat en de route in mailsync live staan. Uit = geen mailblok, geen extra CSP en geen privacytekst erover.
export const RESULTAAT_AAN = false;
export const ZON = [['geen', 'Geen van beide'], ['panelen', 'Zonnepanelen'], ['beide', 'Zonnepanelen en thuisaccu']];
const VM = 'https://verduurzaammatch.nl'; const TAM = 'https://thuisaccumatch.nl';
const kwhTekst = (kwh) => (kwh ? `ongeveer ${Math.round(kwh / 100) * 100 >= 1000 ? (Math.round(kwh / 100) * 100).toLocaleString('nl-NL') : Math.round(kwh / 100) * 100} kWh` : 'meer stroom');

/** Advies bij het antwoord op de vraag. kwh = extra stroom per jaar uit bereken(). Geeft { tekst, links: [[tekst, url]] } of null. */
export function zonAdvies(zon, kwh) {
  if (zon === 'panelen') return { tekst: `Deze warmtepomp gebruikt ${kwhTekst(kwh)} per jaar, vooral in de winter. Je panelen leveren dan weinig. In het voor- en najaar draait hij wel deels op je eigen stroom. Het salderen stopt op 1 januari 2027, dus stroom die je zelf gebruikt wordt meer waard. Een thuisaccu helpt vooral van april tot oktober.`, links: [['Past een thuisaccu bij je warmtepomp?', `${TAM}/blog/thuisbatterij-en-warmtepomp/`], ['Wat kost een thuisaccu?', `${TAM}/thuisaccu-kosten/`]] };
  if (zon === 'beide') return { tekst: `Deze warmtepomp gebruikt ${kwhTekst(kwh)} per jaar, vooral in de winter. Je accu raakt dan zelden vol met zonnestroom. Vraag de installateur of warmtepomp en accu samen te sturen zijn. Voor een warmtepomp die RVO als slim aanmerkt, krijg je in 2027 € 200 extra ISDE.`, links: [['Thuisaccu en warmtepomp slim combineren', `${TAM}/blog/thuisbatterij-en-warmtepomp/`], ['Thuisaccu met een dynamisch contract', `${TAM}/thuisaccu-dynamisch-energiecontract/`]] };
  if (zon === 'geen') return { tekst: `Deze warmtepomp gebruikt ${kwhTekst(kwh)} per jaar, die je helemaal inkoopt. Zonnepanelen leveren een deel daarvan, vooral in het voor- en najaar. Ze zijn geen voorwaarde voor een warmtepomp.`, links: [['Wat kosten zonnepanelen?', `${VM}/blog/zonnepanelen-kosten-2026/`]] };
  return null;
}
/** Bij matige of slechte isolatie eerst naar de isolatiekosten. */
export const isolatieLink = (niveau) => (niveau === 'slecht' || niveau === 'matig' ? ['Wat kost het om je huis te isoleren?', `${VM}/blog/huis-isoleren-kosten/`] : null);

/** Formulier "resultaat per e-mail". soort = 'advies' (keuzehulp) of 'uitkomst' (offertecheck). */
export const mailBlok = (soort, base = '') => (!RESULTAAT_AAN ? '' : `<section class="vervolg" aria-labelledby="rm-kop"><h3 id="rm-kop">Later rustig nalezen?</h3><form class="rm" novalidate><div class="field"><label for="rm-mail">Stuur mijn ${soort} als PDF naar</label><input type="email" id="rm-mail" name="email" autocomplete="email" inputmode="email" placeholder="jij@voorbeeld.nl" required></div><input type="text" name="website" tabindex="-1" autocomplete="off" class="sr-only" aria-hidden="true"><label class="check"><input type="checkbox" name="herinner"><span>Herinner me over twee weken één keer om offertes te vergelijken</span></label><button type="submit" class="btn ghost">Mail mijn ${soort}</button><p class="sub">Alleen voor deze mail, geen nieuwsbrief. <a href="${base}/privacy/#resultaatmail">Privacy</a></p><p class="rm-stand" role="status" aria-live="polite"></p></form></section>`);

/** Koppelt het formulier. gegevens() geeft wat de worker nodig heeft, of null als er geen resultaat is. */
export function koppelMail(wortel, gegevens, klaar) {
  const f = wortel.querySelector('form.rm');
  if (!f) return;
  const stand = f.querySelector('.rm-stand'); const knop = f.querySelector('button');
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); e.stopPropagation();
    const email = f.elements.email.value.trim(); const d = gegevens();
    if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}$/i.test(email)) { stand.textContent = 'Vul een geldig e-mailadres in.'; f.elements.email.focus(); return; }
    if (!d) return;
    knop.disabled = true; stand.textContent = 'Versturen…';
    try {
      const r = await fetch(`${RESULTAAT_WORKER}/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, email, herinner: f.elements.herinner.checked, website: f.elements.website.value }) });
      if (r.status === 429) { stand.textContent = 'Je hebt dit vandaag al een paar keer gebruikt. Probeer het morgen weer.'; return; }
      if (!r.ok) throw new Error('fout');
      stand.textContent = 'Verstuurd. Kijk ook even in je spam als je hem niet ziet.'; f.elements.email.value = '';
      if (klaar) klaar();
    } catch { stand.textContent = 'Versturen lukte niet. Probeer het straks nog eens, of bewaar de link van deze pagina.'; } finally { knop.disabled = false; }
  });
}
