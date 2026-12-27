// Homepage: keuzehulp in zes schermen, geluid horen en prijscheck. Zelfde vragen en rekenregels als /warmtepomp-keuzehulp/ en /warmtepomp-offerte-check/.
// De antwoorden blijven in de browser.
import { advies, VRAGEN } from './lib/match.js';
import { MERKEN } from './lib/merken.js';
import { eur, jaarTekst } from './lib/kosten.js';
import { logoImg } from './lib/logos.js';
import { ROUTING } from './lib/leads.config.js';
import { categorieVan } from './lib/leads.js';
import { beoordeel } from './lib/offertecheck.js';
import { track } from './consent.js';

const BASE = document.body.dataset.base || '';
const $ = (id) => document.getElementById(id);
const geld = (n) => eur(n).replace(' ', '\u00a0');
const druk = (knoppen, aan) => knoppen.forEach((k) => k.setAttribute('aria-pressed', String(k === aan)));

// ---- Keuzehulp ----
const kh = $('kh');
const begin = kh.innerHTML;
let a = {}; let stap = 0;
const geteld = new Set();
const eenmaal = (naam, params, sleutel = naam) => { if (!geteld.has(sleutel)) { geteld.add(sleutel); track(naam, params); } };

function vraag() {
  if (!stap) { kh.innerHTML = begin; return; }
  const v = VRAGEN[stap];
  kh.innerHTML = `<p class="hero-q-step">Vraag ${stap + 1} van ${VRAGEN.length}</p><div class="hq-balk"><i style="width:${(stap + 1) / VRAGEN.length * 100}%"></i></div>`
    + `<div class="hq-in"><h2 tabindex="-1">${v.vraag}</h2>${v.hint ? `<p class="hq-hint">${v.hint}</p>` : ''}<div class="hero-q-opts">${v.opties.map(([w, t]) => `<button type="button" class="choice" data-v="${w}" aria-pressed="${a[v.id] === w}"><span class="choice-lbl">${t}</span></button>`).join('')}</div></div>`
    + '<div class="hq-onder"><button type="button" class="linkbtn" data-terug>Vorige vraag</button></div>';
}

function uitslag() {
  const r = advies(a); const c = r.reken; const cat = categorieVan(r.type);
  const volledig = `${BASE}/warmtepomp-keuzehulp/?${new URLSearchParams(a)}`.replace(/&/g, '&amp;');
  const knop = cat && ROUTING[cat] ? `<a class="btn" href="${BASE}/offerte/?m=${cat}" data-lead="${cat}" data-pos="home_keuzehulp">Ontvang offerte</a>` : '';
  kh.innerHTML = `<div class="hq-in"><p class="hero-q-step">Dit past bij jouw huis</p><h2 tabindex="-1">${r.naam}</h2><p class="hq-netto">${geld(c.netto)}</p><p class="intro">${c.subsidie ? 'gemiddeld, na subsidie en inclusief installatie' : 'gemiddeld, inclusief installatie'}</p>`
    + `<p class="actions">${knop}<a class="meer" href="${volledig}">Bekijk het volledige advies</a></p>`
    + `<dl class="hq-cijfers"><div><dt>ISDE-subsidie 2026</dt><dd>${c.subsidie ? geld(c.subsidie) : 'Geen'}</dd></div><div><dt>Besparing per jaar</dt><dd>${geld(c.besparing)}</dd></div><div><dt>Terugverdiend in</dt><dd>${jaarTekst(c.jaren)}</dd></div></dl>`
    + `<div class="hq-waarom">${r.notes.map((n) => `<p>${n}</p>`).join('')}</div>`
    + `<p class="hq-kop">Merken met dit type</p><div class="hq-merken">${r.merken.slice(0, 4).map((id) => `<a href="${BASE}/merken/${MERKEN[id].slug}/">${logoImg(id, { maat: 'sm', base: BASE })}</a>`).join('')}</div>`
    + '<div class="hq-onder"><button type="button" class="linkbtn" data-terug>Vorige vraag</button><button type="button" class="linkbtn" data-opnieuw>Opnieuw beginnen</button></div></div>';
  eenmaal('result_view', { site: 'wpm', advies: r.type, bron: 'eigen' });
  eenmaal('quiz_complete', { advies: r.type });
}

kh.addEventListener('click', (e) => {
  const b = e.target.closest('[data-v],[data-terug],[data-opnieuw]');
  if (!b || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  if (b.dataset.v) {
    if (e.isTrusted) { eenmaal('quiz_start', {}); eenmaal('quiz_step', { step: String(stap + 1), site: 'wpm' }, `stap${stap}`); }
    a[VRAGEN[stap].id] = b.dataset.v; stap++;
  } else if ('terug' in b.dataset) stap--;
  else { a = {}; stap = 0; }
  if (stap < VRAGEN.length) vraag(); else uitslag();
  kh.querySelector('h2').focus({ preventScroll: true });
  if (kh.getBoundingClientRect().top < 56 || stap === VRAGEN.length) $('keuzehulp').scrollIntoView();
});

// ---- Prijscheck ----
const pc = $('pc'); const prijs = $('pc-prijs');
let soort = 'hybride';
function toonPrijs() {
  const o = beoordeel({ type: soort, prijs: prijs.value });
  $('pc-bedrag').textContent = geld(prijs.value);
  prijs.style.setProperty('--p', `${(prijs.value - prijs.min) / (prijs.max - prijs.min) * 100}%`);
  prijs.setAttribute('aria-valuetext', geld(prijs.value));
  $('pc-oordeel').innerHTML = `<strong>${o.oordeel.tekst}</strong><p>${o.oordeel.uitleg} Gemiddeld is het ${geld(o.ref)}.</p>`;
}
prijs.addEventListener('input', toonPrijs);
pc.querySelector('.schakel').addEventListener('click', (e) => {
  const b = e.target.closest('[data-s]');
  if (!b) return;
  soort = b.dataset.s;
  druk(pc.querySelectorAll('[data-s]'), b);
  prijs.value = soort === 'hybride' ? 7400 : 13500;
  toonPrijs();
});
toonPrijs();
pc.hidden = false;

// ---- Geluid: zelfde opbouw als geluid-horen.js ----
const AC = window.AudioContext || window.webkitAudioContext;
if (AC) {
  const TEKST = {
    60: 'Dit is 60 dB, een gewoon gesprek. Zet nu je volume goed en kies daarna 40 dB.',
    40: 'Dit is 40 dB. Harder mag het ’s nachts niet zijn op de grens met je buren.',
    30: 'Dit is 30 dB, een tikkende klok. De stilste units zitten daar op 3 meter nog onder.',
  };
  const db = $('db'); const hoor = $('hoor'); const uitleg = hoor.textContent;
  const knoppen = db.querySelectorAll('[data-db]');
  let ctx; let bron = []; let klok;
  const stop = () => { clearTimeout(klok); bron.forEach((b) => b.stop()); bron = []; druk(knoppen, null); };
  const speel = (niveau) => {
    ctx = ctx || new AC();
    ctx.resume();
    const sterkte = ctx.createGain();
    sterkte.gain.value = 0;
    sterkte.gain.linearRampToValueAtTime(0.6 * 10 ** ((niveau - 60) / 20), ctx.currentTime + 0.4);
    sterkte.connect(ctx.destination);
    const n = ctx.sampleRate * 2; const buf = ctx.createBuffer(1, n, ctx.sampleRate); const d = buf.getChannelData(0);
    let v = 0;
    for (let i = 0; i < n; i++) { v = 0.97 * v + 0.03 * (Math.random() * 2 - 1); d[i] = v * 5; }
    const ruis = ctx.createBufferSource(); ruis.buffer = buf; ruis.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    ruis.connect(lp).connect(sterkte);
    const toon = ctx.createOscillator(); toon.frequency.value = 150;
    const tg = ctx.createGain(); tg.gain.value = 0.06;
    toon.connect(tg).connect(sterkte);
    ruis.start(); toon.start();
    bron = [ruis, toon];
    klok = setTimeout(() => { stop(); hoor.textContent = uitleg; }, 10000);
  };
  db.addEventListener('click', (e) => {
    const k = e.target.closest('[data-db]');
    if (!k) return;
    const aan = k.getAttribute('aria-pressed') === 'true';
    stop();
    if (aan) { hoor.textContent = uitleg; return; }
    druk(knoppen, k);
    hoor.textContent = TEKST[k.dataset.db];
    speel(Number(k.dataset.db));
  });
  db.hidden = false; hoor.hidden = false;
}
