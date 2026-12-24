// Rapport na betaling (warmteverlies, geluid, radiatoren of koellast): stand ophalen bij wpm-rapport, rapport + factuur tonen, printen als PDF.
import { warmteverlies, advies, scenarios, WONINGTYPES, BOUWJAREN, GLAS, VENTILATIE, KIEREN, BUITEN, POST_NAMEN } from './lib/warmteverlies.js';
import { perRuimte, FUNCTIES, BUREN_T } from './lib/ruimtes.js';
import { geluidSecties, radiatorSecties, koellastSecties } from './lib/rapport-secties.js';
import { RAPPORTEN } from './lib/prijzen.js';

const box = document.getElementById('wvr');
const W = box.dataset.worker;
const k = new URLSearchParams(location.search).get('k') || '';
const nl = (n, d = 0) => Number(n).toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
const eur = (c) => '€ ' + nl(c / 100, 2);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const datum = (iso) => new Date(iso || Date.now()).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' });
const AFGIFTE = { oud: 'Gewone radiatoren', lt: 'Grote of lage-temperatuurradiatoren', vloer: 'Vloerverwarming' };
const POSITIE = { midden: 'Tussen andere woningen', boven: 'Bovenste verdieping', onder: 'Begane grond' };
const SOORT = {
  allelectric: 'Je woning is geschikt voor een all-electric warmtepomp, mits de radiatoren of vloerverwarming genoeg warmte geven bij een lage aanvoertemperatuur.',
  'hybride-of-isoleren': 'Een hybride warmtepomp past nu. Voor all-electric loont het om eerst te isoleren of grotere radiatoren te plaatsen.',
  hybride: 'Je woning verliest veel warmte. Kies een hybride warmtepomp en isoleer eerst waar het kan.',
};
const st = (t) => { const p = document.getElementById('wvr-status'); if (p) p.textContent = t; };

const SECTIES = { warmteverlies: warmteSecties, geluid: geluidSecties, radiatoren: radiatorSecties, koellast: koellastSecties };
function warmteSecties(inv) {
  const r = warmteverlies(inv);
  const rr = Array.isArray(inv.ruimtes) && inv.ruimtes.length ? perRuimte(inv, inv.ruimtes) : null;
  const kop = rr ? { kw: rr.kw, wm2: rr.wm2 } : { kw: r.kw, wm2: r.wm2 };
  const a = advies(kop, { radiatoren: inv.afgifte });
  const g = r.geometrie;
  const sc = scenarios(inv);
  const bj = BOUWJAREN[inv.bouwjaar];
  const kb = bj ? bj.kb : 0.1;
  const rij = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
  const iso = ['gevel', 'dak', 'vloer'].filter((x) => inv.iso && inv.iso[x]).map((x) => ({ gevel: 'gevel', dak: 'dak', vloer: 'vloer' })[x]).join(', ') || 'niets na de bouw';
  const deel = [['gevel', 'Gevels (zonder ramen)', r.u.gevel + kb], ['glas', 'Ramen en deuren', r.u.glas], ['dak', 'Dak', r.u.dak + kb], ['vloer', 'Begane grondvloer', r.u.vloer + kb]].filter(([x]) => g[x] > 0);
  return `<section class="wvr-sam"><div><p class="sub">Warmteverlies bij ${BUITEN} °C buiten${rr ? ', met de temperatuur per kamer' : ` en ${nl(r.binnen)} °C binnen`}</p><p class="big">${nl(kop.kw, 1)} kW</p><p>${nl(kop.wm2)} W per m² woonoppervlak${rr ? ', berekend per kamer' : ''}</p></div><table class="kv"><tbody>${rij('All-electric warmtepomp, vermogen bij -10 °C', `${a.allelectric}&nbsp;kW`)}${rij('Hybride warmtepomp', `${a.hybride}&nbsp;kW`)}</tbody></table><p>${SOORT[a.soort]}</p></section>
${rr ? `<h2>Per kamer</h2><p>Elke kamer apart berekend, met de temperatuur per kamer en ${BUREN_T} °C bij de buren. Het vermogen per kamer is wat de radiator of vloerverwarming daar minimaal moet leveren.</p><table class="data"><thead><tr><th>Kamer</th><th class="n">m²</th><th class="n">°C</th><th class="n">Transmissie</th><th class="n">Ventilatie</th><th class="n">Infiltratie</th>${inv.nachtverlaging ? '<th class="n">Opwarmen</th>' : ''}<th class="n">Totaal</th></tr></thead><tbody>${rr.ruimtes.map((x) => `<tr><td>${esc(FUNCTIES[x.functie]?.naam || x.naam)}</td><td class="n">${nl(x.m2, 1)}</td><td class="n">${nl(x.t)}</td><td class="n">${nl(x.fiT)} W</td><td class="n">${nl(x.fiV)} W</td><td class="n">${nl(x.fiI)} W</td>${inv.nachtverlaging ? `<td class="n">${nl(x.fiO)} W</td>` : ''}<td class="n"><strong>${nl(x.totaal)} W</strong></td></tr>`).join('')}<tr class="total"><td>Opgeteld per kamer</td><td class="n">${nl(rr.m2)}</td><td></td><td></td><td></td><td></td>${inv.nachtverlaging ? '<td></td>' : ''}<td class="n">${nl(rr.somVertrekken)} W</td></tr><tr class="total"><td>Hele woning (warmtepomp)</td><td></td><td></td><td></td><td></td><td></td>${inv.nachtverlaging ? '<td></td>' : ''}<td class="n">${nl(rr.woning)} W</td></tr></tbody></table><p class="sub">De hele woning is kleiner dan de som van de kamers: de wind staat niet op alle gevels tegelijk en niet alle buren zijn tegelijk koud.</p>` : ''}
<h2>1. Je woning</h2><table class="kv"><tbody>${rij('Soort woning', esc(WONINGTYPES[inv.type]?.naam))}${inv.type === 'appartement' ? rij('Ligging', POSITIE[inv.positie] || POSITIE.midden) : rij('Verdiepingen', nl(g.lagen))}${rij('Bouwjaar', esc(bj?.naam))}${rij('Woonoppervlak', `${nl(g.m2)} m²`)}${rij('Nageïsoleerd', iso)}${rij('Ramen', esc(GLAS[inv.glas]?.naam || GLAS.hrpp.naam))}${rij('Ventilatie', esc(VENTILATIE[inv.ventilatie]?.naam || VENTILATIE.c.naam))}${rij('Tocht en kieren', esc(KIEREN[inv.kieren]?.naam || KIEREN.normaal.naam))}${rij('Verwarming', AFGIFTE[inv.afgifte] || AFGIFTE.oud)}${rij('Nachtverlaging', inv.nachtverlaging ? 'ja, met opwarmtoeslag' : 'nee')}</tbody></table>
<h2>2. Transmissie: gevels, ramen, dak en vloer</h2><table class="data"><thead><tr><th>Onderdeel</th><th class="n">Oppervlak</th><th class="n">U-waarde*</th><th class="n">Verlies</th></tr></thead><tbody>${deel.map(([x, n, u]) => `<tr><td>${n}</td><td class="n">${nl(g[x], 1)} m²</td><td class="n">${nl(u, 2)}</td><td class="n">${nl(r.posten[x])} W</td></tr>`).join('')}</tbody></table>
<p class="sub">* W/m²K, inclusief toeslag voor koudebruggen. De vloer telt voor de helft mee, omdat de kruipruimte warmer is dan buiten.${inv.opp && Object.values(inv.opp).some((x) => parseFloat(x) > 0) ? ' Oppervlakken deels zelf ingevuld.' : ' Oppervlakken geschat uit woonoppervlak, woningtype en verdiepingen.'}</p>
<h2>3. Ventilatie en kieren</h2><table class="kv"><tbody>${rij('Ventilatie', `${nl(r.posten.ventilatie)} W`)}${rij('Kieren (infiltratie)', `${nl(r.posten.infiltratie)} W`)}${r.posten.opwarmen ? rij('Opwarmtoeslag', `${nl(r.posten.opwarmen)} W`) : ''}<tr class="total"><td>${rr ? 'Totaal hele woning (snelle berekening)' : 'Totaal warmteverlies'}</td><td>${nl(r.totaal)} W</td></tr></tbody></table>${rr ? `<p class="sub">De onderdelen 2 tot en met 4 komen uit de snelle berekening, met 20 °C in het hele huis. Per kamer rekenen we strenger: 22 °C in woonkamer, keuken en badkamer en 15 °C bij de buren. Daardoor komt de berekening per kamer hoger uit, op ${nl(rr.woning / 1000, 1)} kW. Voor het vermogen van je warmtepomp gaan we uit van die hogere waarde.</p>` : ''}
<h2>4. Waar lekt de warmte weg?</h2><table class="data"><tbody>${Object.entries(r.posten).filter(([, w]) => w > 0.5).sort((x, y) => y[1] - x[1]).map(([p, w]) => `<tr><td>${POST_NAMEN[p]}</td><td class="n">${nl(w)} W</td><td class="n">${nl((w / r.totaal) * 100)}%</td></tr>`).join('')}</tbody></table>
<h2>5. Wat scheelt isoleren?</h2>${sc.length ? `<p>Per maatregel los berekend. Elke kilowatt minder maakt je warmtepomp kleiner en goedkoper.</p><table class="data"><thead><tr><th>Maatregel</th><th class="n">Minder verlies</th><th class="n">Nieuw verlies</th></tr></thead><tbody>${sc.map((s) => `<tr><td>${esc(s.naam)}</td><td class="n">${nl(s.minder, 1)} kW</td><td class="n">${nl(rr ? Math.max(0, rr.woning / 1000 - s.minder) : s.kw, 1)} kW</td></tr>`).join('')}</tbody></table>` : '<p>Je woning is al goed geïsoleerd. Er is weinig winst meer te halen.</p>'}
<h2>6. Vragen voor je installateur</h2><ol><li>Welk vermogen levert de warmtepomp bij -10 °C buiten (A-10/W35, of W45 tot W55 bij radiatoren)? Is dat minstens ${a.allelectric} kW bij all-electric?</li><li>Op welke warmteverliesberekening is het vermogen in de offerte gebaseerd?</li><li>Welke aanvoertemperatuur hebben mijn radiatoren nodig op een koude dag, en moeten er radiatoren worden vervangen?</li><li>Gaat de warmtepomp pendelen (aan/uit) bij zacht weer, en is hij niet te groot?</li><li>Wat kost het elektrische bijverwarmingselement per jaar, en hoe vaak springt het bij?</li></ol>
<h2>7. Zo is gerekend</h2><p>Op basis van de rekenmethode van ISSO 51 voor woningen: transmissie via gevels, ramen, dak en vloer (U-waarde × oppervlak × temperatuurverschil, met koudebruggen), naar de buren en naar onverwarmde ruimten, plus ventilatie volgens het Bouwbesluit, infiltratie en eventueel een opwarmtoeslag, bij een ontwerpbuitentemperatuur van -10 °C. ${rr ? 'Het warmteverlies is per kamer berekend en daarna voor de hele woning samengevoegd.' : 'Dit is een berekening voor de hele woning; voor radiatoren of vloerverwarming per kamer reken je per kamer.'} De isolatiewaarden zijn typisch voor het bouwjaar en je na-isolatie.</p>`;
}

/** De andere rapporten uit een pakket: al gemaakt, of nog te maken met de rekentool. */
function pakketBlok(d) {
  if (!d.pakket) return '';
  const rest = Object.entries(RAPPORTEN).filter(([p]) => p !== d.product);
  return `<section class="card wvr-pakket"><h2 class="h3">Je andere rapporten</h2><p>Ze zijn al betaald. Vul de rekentool in en maak het rapport wanneer je wilt.</p><ul>${rest.map(([p, x]) => { const s = d.pakket.klaar[p]; const nieuw = `${x.pad}?pakket=${d.pakket.sleutel}`; return `<li><strong>${x.naam}</strong> ${s ? `<a href="/rapport/?k=${s}">Bekijk je rapport</a>${s === d.pakket.sleutel ? '' : ` of <a href="${nieuw}">maak het opnieuw</a>`}` : `<a href="${nieuw}">Maak dit rapport</a>`}</li>`; }).join('')}</ul></section>`;
}

function rapport(d) {
  const naam = (RAPPORTEN[d.product] || RAPPORTEN.warmteverlies).naam;
  const excl = d.verlegd ? d.incl : Math.round(d.incl / 1.21), btw = d.incl - excl;
  const logoExcl = d.logo ? 413 : 0; // € 5 incl. btw = € 4,13 excl.
  const lg = typeof d.logo === 'string' && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(d.logo) ? d.logo : '';
  const z = d.zakelijk;
  const v = d.verkoper || [];
  return `<div class="wvr-acties"><button type="button" class="btn" id="wvr-print">Download als PDF</button><span class="sub">Kies bij printen "Opslaan als PDF". ${d.factuurnr ? `Je krijgt de link ook per mail op ${esc(d.email)}.` : 'Bewaar ook de link van deze pagina.'}</span></div>
${pakketBlok(d)}<article class="wvr-doc">
<header class="wvr-kop${lg ? ' wvr-kop-logo' : ''}">${lg ? `<img class="wvr-klantlogo" src="${lg}" alt="${esc(d.zakelijk?.bedrijf || 'Logo')}">` : '<p class="wvr-merk">WarmtepompenMatch</p>'}<h1>${naam}</h1><p class="sub">${esc(lg && d.zakelijk?.bedrijf ? d.zakelijk.bedrijf + ', ' : '')}${esc(d.naam ? d.naam + ', ' : '')}${datum(d.datum)}${d.factuurnr ? ` · rapport ${esc(d.factuurnr)}` : ''}</p></header>
${(SECTIES[d.product] || warmteSecties)(d.invoer)}
</article>
${d.factuurnr ? `<article class="wvr-doc wvr-factuur"><header class="wvr-kop"><p class="wvr-merk">WarmtepompenMatch</p><h2>Factuur ${esc(d.factuurnr)}</h2></header>
<div class="wvr-partijen"><div><p><strong>WarmtepompenMatch</strong><br>handelsnaam van Matchcheck<br>${v.map(esc).join('<br>')}<br>info@warmtepompenmatch.nl</p></div><div><p><strong>Aan</strong><br>${z ? `${esc(z.bedrijf)}<br>${d.naam ? `t.a.v. ${esc(d.naam)}<br>` : ''}${z.adres ? esc(z.adres) + '<br>' : ''}${z.postcode || z.plaats ? esc(`${z.postcode} ${z.plaats}`.trim()) + '<br>' : ''}${z.land && z.land !== 'NL' ? esc(z.land) + '<br>' : ''}${z.btwnr ? 'Btw-nummer: ' + esc(z.btwnr) + '<br>' : ''}` : `${esc(d.naam || '')}${d.naam ? '<br>' : ''}`}${esc(d.email)}</p><p>Factuurdatum: ${datum(d.datum)}<br>Leverdatum: ${datum(d.datum)}</p></div></div>
<table class="data"><thead><tr><th>Omschrijving</th><th class="n">Bedrag</th></tr></thead><tbody><tr><td>${d.pakket ? 'Pakket van vier rapporten: warmteverlies, geluid, radiatoren en koellast (digitaal, PDF)' : `${naam} (digitaal, PDF)`}</td><td class="n">${eur(excl - logoExcl)}</td></tr>${logoExcl ? `<tr><td>Eigen logo op het rapport</td><td class="n">${eur(logoExcl)}</td></tr>` : ''}<tr><td>${d.verlegd ? 'Btw verlegd naar de afnemer' : 'Btw 21%'}</td><td class="n">${eur(btw)}</td></tr><tr class="total"><td><strong>Totaal</strong></td><td class="n"><strong>${eur(d.incl)}</strong></td></tr></tbody></table>
<p>Betaald op ${datum(d.datum)}${d.methode ? ` via ${d.methode === 'ideal' ? 'iDEAL' : esc(d.methode)}` : ''}. Je hoeft niets meer te betalen.</p><p class="sub">${z ? '' : 'Je stemde bij de bestelling in met directe levering. Je herroepingsrecht is daarmee vervallen (artikel 6:230p, onder g, BW). '}Op deze aankoop zijn onze algemene voorwaarden van toepassing: warmtepompenmatch.nl/voorwaarden/.</p>${d.verlegd ? '<p class="sub">Btw verlegd: de afnemer draagt de btw af (artikel 196 Btw-richtlijn).</p>' : ''}</article>` : ''}`;
}

async function laad(poging = 0) {
  if (!/^[0-9a-f]{32}$/.test(k)) { st('Deze link is niet compleet. Gebruik de link uit je betaling.'); return; }
  try {
    const r = await fetch(`${W}/status/${k}`, { cache: 'no-store' });
    const d = await r.json();
    if (d.ok && d.status === 'betaald') {
      box.innerHTML = rapport(d);
      document.getElementById('wvr-print').addEventListener('click', () => window.print());
      // De bevestigingsmail meteen laten versturen; lukt dit niet, dan gaat hij binnen een half uur vanzelf.
      if (d.factuurnr) fetch('https://mailsync.matchteller.workers.dev/rapport/mail', { method: 'POST' }).catch(() => {});
      return;
    }
    if (d.ok && ['canceled', 'expired', 'failed'].includes(d.mollie)) { st('De betaling is niet gelukt. Ga terug naar de rekentool en probeer het opnieuw.'); return; }
    if (poging < 20) { st('We wachten op de bevestiging van je betaling…'); setTimeout(() => laad(poging + 1), 3000); return; }
    st('Je betaling is nog niet binnen. Ververs deze pagina over een paar minuten.');
  } catch { st('Je rapport is nu niet op te halen. Ververs de pagina over een minuut.'); }
}
laad();
