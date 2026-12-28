// Homepage in de rustige stijl (27-12-2026). Vormgeving: src/assets/css/apple.css; keuzehulp, geluid en prijscheck: src/assets/js/home.js.
// Zonder JavaScript werkt vraag 1 ook: elk antwoord is een link naar /warmtepomp-keuzehulp/ met de keuze ingevuld.
import { esc, fmtDate } from './layout.mjs';
import { KEUZEHULP_HREF, KEUZEHULP_KNOP } from './cta-copy.mjs';
import { woningIcoon } from './woning-iconen.mjs';
import { VRAGEN } from './lib/match.js';
import { TYPES } from './lib/kosten.js';
import { M, eur, faqHtml, isPartner, logoImg, peerst, ptag } from './parts.mjs';
import { ranglijst } from './lib/checklist.js';
import { knop } from './lib/partnerlinks.js';

const geld = (n) => eur(n).replace(' ', '\u00a0');
const plaat = (n, lui) => `<img${n.includes('rooster') ? ' class="wp-rooster"' : ''} src="/img/home/${n}-800.webp" srcset="/img/home/${n}-800.webp 800w, /img/home/${n}-1600.webp 1600w" sizes="(min-width:790px) 960px, 122vw" width="1600" height="1376" alt=""${lui ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async">`;
const blad = (n, lui) => `<div class="wp-fan"><img src="/img/home/${n}-360.webp" srcset="/img/home/${n}-360.webp 360w, /img/home/${n}-720.webp 720w" sizes="(min-width:790px) 420px, 53vw" width="720" height="720" alt=""${lui ? ' loading="lazy"' : ''} decoding="async"></div>`;
const unit = (s, lui) => `<div class="wp-unit" ${lui ? 'aria-hidden="true"' : 'role="img" aria-label="Buitenunit van een warmtepomp met een draaiende ventilator"'}>${plaat(s, lui)}${blad(lui ? 'blad-nacht' : 'blad', lui)}${plaat(`${s}-rooster`, lui)}</div>`;
const PRIJZEN = [['hybride', 'Hybride', '/hybride-warmtepomp-kosten/', 'groot'], ['allelectric', 'All-electric', '/warmtepomp-kosten/', 'groot'], ['bodem', 'Bodem', '/warmtepomp-kosten/', 'klein'], ['luchtlucht', 'Lucht-lucht', '/blog/lucht-lucht-warmtepomp-kosten/', 'klein']];
const tegel = ([k, naam, href, cls]) => { const t = TYPES[k]; return `<a class="${cls}" href="${href}"><h3>${naam}</h3><p class="p">${geld(t.kosten)}</p><span>${t.subsidie ? `${geld(t.kosten - t.subsidie)} na subsidie` : 'Geen ISDE-subsidie'}</span></a>`; };
const lijst = (l) => `<ul class="gidslijst">${l.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul>`;
const v1 = VRAGEN[0];

export const homeBody = ({ faq, gidsen, vs, bijgewerkt }) => {
  const merken = peerst(ranglijst());
  return `<section class="hs-top hs-mid"><div class="wrap">
<h1>De warmtepomp die bij je huis past.</h1>
<p class="intro">Zes vragen. Daarna weet je welke soort past, wat hij kost en hoeveel subsidie je krijgt.</p>
<p class="actions"><a class="btn" href="#keuzehulp" data-cta="home_hero">${KEUZEHULP_KNOP}</a><a class="meer" href="/offerte/" data-lead="warmtepomp" data-pos="home_hero">Vraag direct offertes aan</a></p>
</div>
${unit('dag', false)}
</section>

<section class="hs hs-vlak hs-mid" id="keuzehulp"><div class="wrap"><div class="hero-q" id="kh">
<p class="hero-q-step">Vraag 1 van ${VRAGEN.length}</p><div class="hq-balk"><i style="width:${100 / VRAGEN.length}%"></i></div>
<div><h2 tabindex="-1">${esc(v1.vraag)}</h2><div class="hero-q-opts">${v1.opties.map(([v, t]) => `<a class="choice" data-v="${v}" data-cta="home_keuzehulp" href="${KEUZEHULP_HREF}?woning=${v}">${woningIcoon(v)}<span class="choice-lbl">${esc(t)}</span></a>`).join('')}</div></div>
</div></div></section>

<section class="hs hs-nacht hs-mid" id="geluid"><div class="wrap">
<h2>Hoor hoe stil.</h2>
<p class="intro">Volgens de fabrikanten maken de stilste buitenunits 26,5 tot 28&nbsp;dB op 3 meter. Een tikkende klok zit op 30.</p>
<div class="schakel" id="db" role="group" aria-label="Kies een geluidsniveau" hidden>${[60, 40, 30].map((d) => `<button type="button" aria-pressed="false" data-db="${d}">${d} dB</button>`).join('')}</div>
<p class="hoor" id="hoor" role="status" hidden>Begin met 60 dB en zet je volume zo hard als een gewoon gesprek.</p>
<a class="meer" href="/geluidsberekening-warmtepomp/">Bereken het geluid bij je buren</a>
</div>
${unit('nacht', true)}
</section>

<section class="hs" id="kosten"><div class="wrap">
<div class="hs-mid"><h2>Dit kost een warmtepomp.</h2><p class="intro">Gemiddeld, inclusief installatie.</p></div>
<div class="prijsblok">${PRIJZEN.map(tegel).join('')}</div>
<p class="hs-bron hs-mid">Gemiddelden van Milieu Centraal, met ISDE-subsidie 2026.</p>
</div></section>

<section class="hs hs-vlak hs-mid" id="offerte"><div class="wrap">
<h2>Heb je al een offerte?</h2>
<p class="intro">Zie meteen of het totaalbedrag klopt met het gemiddelde.</p>
<div class="prijscheck" id="pc" hidden>
<div class="schakel" role="group" aria-label="Soort warmtepomp"><button type="button" data-s="hybride" aria-pressed="true">Hybride</button><button type="button" data-s="allelectric" aria-pressed="false">All-electric</button></div>
<output class="pc-bedrag" id="pc-bedrag" for="pc-prijs"></output>
<input type="range" id="pc-prijs" min="3000" max="20000" step="100" value="7400" aria-label="Totaalbedrag van je offerte, inclusief btw">
<div class="pc-oordeel" id="pc-oordeel" role="status"></div>
</div>
<p class="actions"><a class="btn" href="/warmtepomp-offerte-check/" data-cta="home_offertecheck">Check de hele offerte</a><a class="meer" href="/offerte/" data-lead="warmtepomp" data-pos="home_prijscheck">Vergelijk met andere offertes</a></p>
</div></section>

<section class="hs hs-mid" id="merken"><div class="wrap">
<h2>Acht merken. Eén checklist.</h2>
<p class="intro">Elk merk langs dezelfde tien punten, met de bron erbij.</p>
<div class="logobar"><div class="logos eight">${merken.map((id) => `<a class="logo-tile" href="/merken/${M[id].slug}/">${logoImg(id)}</a>`).join('')}</div></div>
<a class="meer" href="/vergelijken/">Vergelijk alle merken</a>
${merken.filter(isPartner).map((id) => `<p class="hs-partner">${knop(id, 'home_tabel', 'btn ghost')} ${ptag(id)}</p>`).join('')}
<p class="hs-bron">Merkgegevens bijgewerkt op <time datetime="${bijgewerkt}">${fmtDate(bijgewerkt)}</time>. <a href="/over/#methode">Zo vergelijken we</a></p>
</div></section>

<section class="hs hs-vlak"><div class="wrap">
<div class="leesrij"><h2>Verder lezen.</h2>${lijst([...gidsen, ['/gidsen/', 'Alle gidsen']])}</div>
<div class="leesrij"><h2>Merk tegen merk.</h2>${lijst([...vs, ['/vergelijken/', 'Alle vergelijkingen']])}</div>
<div class="leesrij">{{latest}}</div>
<div class="leesrij faq">${faqHtml(faq).replace('</h2>', '</h2><div>')}</div></div>
</div></section>

<section class="hs hs-mid"><div class="wrap">
<h2>Klaar voor de volgende stap?</h2>
<p class="intro">Vraag gratis en vrijblijvend offertes aan bij installateurs in de buurt.</p>
<p class="actions"><a class="btn" href="/offerte/" data-lead="warmtepomp" data-pos="home_slot">Ontvang offerte</a><a class="meer" href="${KEUZEHULP_HREF}" data-cta="home_slot">Doe eerst de keuzehulp</a></p>
</div></section>`;
};
