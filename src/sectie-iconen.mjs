// Pictogrammen voor de tweekoloms-sectie: kop links, tekst rechts, leeg vlak onder de kop.
// Lijniconen in de huisstijl (currentColor, ronde lijnen, amber als accent). Geen plaatjes, geen webfont, geen JS.
// Sleutel = eerste treffende trefwoord; anders het algemene icoon, zodat geen sectie leeg blijft.

export const PICTO_UPD = '2026-11-30';

/** [trefwoord, slug]. Eerste treffer wint; specifiekere regels staan bovenaan. */
export const SLEUTEL = [
  ['stappenplan|\\bstappen\\b|werkwijze|zo werkt|zo rekenen|zo vergelijk', 'stappen'],
  ['subsidie|\\bisde\\b|voorwaarde|2027|na 2026', 'subsidie'],
  ['lening|warmtefonds|spaargeld', 'lening'],
  ['zonnepane', 'zonnepanelen'],
  ['thuisaccu|thuisbatterij|\\bbatterij\\b', 'accu'],
  ['isolatie|isoleren|spouw|hr\\+\\+', 'isolatie'],
  ['terugverdien', 'tijd'],
  ['geluid|\\bdb\\b|erfgrens|\\bstil\\b', 'geluid'],
  ['offerte|voor je tekent|\\bteken', 'offerte'],
  ['huren|\\bhuur\\b', 'huur'],
  ['kosten|\\bkost\\b|prijs|prijzen|bedrag|investering', 'kosten'],
  ['all-electric|allelectric', 'elektrisch'],
  ['hybride', 'hybride'],
  ['bodem|\\bgrond\\b', 'bodem'],
  ['warmtepomp|buitenunit|monoblock|\\bsplit\\b', 'warmtepomp'],
  ['\\bmerk', 'merken'],
  ['checklist|garantie|sterk en let op', 'checklist'],
  ['geschikt|woning|\\bhuis\\b', 'huis'],
  ['vrag|\\bfaq\\b', 'vraag'],
  ['\\bbron', 'bron'],
  ['gids|lees ook', 'gids'],
  ['\\bblog\\b|nieuw op', 'blog'],
  ['op een rij|verschil|snel antwoord|alternatief|voorbeeld|vergelijk', 'vergelijk'],
  ['\\bmodel', 'warmtepomp'],
  ['voor wie', 'persoon'],
];

const norm = (s) => String(s).replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

/** Alle passende slugs bij een koptekst, in volgorde van de tabel (zonder dubbelen). */
export function iconenVoor(tekst) {
  const t = norm(tekst);
  const uit = [];
  for (const [re, slug] of SLEUTEL) if (new RegExp(re, 'i').test(t) && !uit.includes(slug)) uit.push(slug);
  return uit;
}

/** Slug bij een koptekst. Onbekend → algemeen. */
export function icoonVoor(tekst) {
  const t = norm(tekst);
  for (const [re, slug] of SLEUTEL) if (new RegExp(re, 'i').test(t)) return slug;
  return 'algemeen';
}

const svg = (inner) => `<svg class="kop-svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

// Ventilator die langzaam draait, in een buitenunit.
const unit = (extra = '') => `<rect x="6" y="16" width="34" height="32" rx="4"/><circle cx="23" cy="32" r="9"/><g class="draai"><path d="M23 23.5v17M14.5 32h17M17 26l12 12M17 38l12-12"/></g><path d="M44 24c4 2 6 4 6 8s-2 6-6 8" class="accent"/>${extra}`;

const TEKEN = {
  warmtepomp: svg(unit()),
  hybride: svg(unit('<path d="M50 14c2 3 3.5 4.5 3.5 7a3.5 3.5 0 0 1-7 0c0-1.2.6-2.2 1.4-2.8.1 1.2.6 2 1.5 2.2-.2-2 .1-3.6.6-6.4" class="accent"/>')),
  elektrisch: svg(unit('<path d="M50 18l-4 8h5l-4 10" class="accent"/>')),
  bodem: svg(`<path d="M8 28h48M8 36h48M8 44h48" class="accent"/><rect x="22" y="8" width="20" height="16" rx="3"/><circle cx="32" cy="16" r="4"/><g class="draai"><path d="M32 12.5v7M28.5 16h7"/></g>`),
  kosten: svg(`<ellipse cx="24" cy="42" rx="14" ry="5.5"/><path d="M10 42v-8c0-3 6.3-5.5 14-5.5s14 2.5 14 5.5v8"/><ellipse cx="24" cy="34" rx="14" ry="5.5"/><g class="val"><ellipse cx="44" cy="20" rx="12" ry="5" class="accent"/><path d="M32 20v7c0 2.8 5.4 5 12 5s12-2.2 12-5v-7" class="accent"/><path d="M40 22.5c2-.2 3.2.6 3.2 1.8S42 26.2 40 26" class="accent"/></g>`),
  subsidie: svg(`<path d="M14 8h22l12 12v36H14z"/><path d="M36 8v12h12"/><path d="M22 30h18M22 38h18M22 46h10"/><circle cx="46" cy="48" r="9" class="accent"/><path d="M50 44.2c-1.6.6-2.6 1.6-2.6 2.8s1 2.2 2.6 2.8M41.5 45.6h8M41.5 48.4h8" class="accent"/>`),
  lening: svg(`<path d="M18 30c-6 0-10 4-10 9s4 8 10 8h22c7 0 12-3 14-8 1 2 1 4-1 6-4 4-10 6-16 6H22c-8 0-14-4-14-11"/><ellipse cx="36" cy="34" rx="16" ry="11"/><circle cx="46" cy="33" r="3.5"/><circle cx="28" cy="32" r="1.2" fill="currentColor" stroke="none"/><path d="M22 26c0-6 4-10 8-10" class="accent"/><path d="M24 48v6M40 48v6"/><path d="M30 34c2-.2 3.4.8 3.4 2.2S32 38.6 30 39M26 35.2h8M26 37.6h8"/>`),
  zonnepanelen: svg(`<circle cx="20" cy="20" r="6" class="accent"/><g class="draai"><path d="M20 6v5M20 29v5M6 20h5M29 20h5M10 10l3.5 3.5M26.5 26.5 30 30M10 30l3.5-3.5M26.5 13.5 30 10" class="accent"/></g><path d="M10 40h44v16H10z"/><path d="M10 48h44M24 40v16M38 40v16"/>`),
  accu: svg(`<rect x="22" y="10" width="20" height="46" rx="3"/><path d="M28 6h8"/><rect class="vul vulvlak" x="26" y="28" width="12" height="24" rx="1"/><path d="M34 22l-5 9h6l-5 10" class="accent"/>`),
  isolatie: svg(`<path d="M6 30 32 10l26 20"/><path d="M14 28v28h36V28"/><path d="M20 36h24M20 44h24M20 52h24" class="accent"/>`),
  stappen: svg(`<rect x="8" y="8" width="16" height="14" rx="3"/><path d="M12 15l3 3 5-6"/><rect x="8" y="26" width="16" height="14" rx="3"/><path d="M13 33h6M13 37h4"/><rect x="8" y="44" width="16" height="14" rx="3"/><path d="M12 51h8M16 48v6"/><path d="M34 50V34l10-8 10 8v16"/><path d="M40 50v-6h6v6"/>`),
  vergelijk: svg(`<rect x="6" y="16" width="20" height="28" rx="3"/><rect x="38" y="16" width="20" height="28" rx="3"/><path d="M28 26h8M32 22l4 4-4 4M36 42h-8M32 46l-4-4 4-4" class="accent"/>`),
  merken: svg(`<rect x="4" y="22" width="16" height="22" rx="2"/><circle cx="12" cy="33" r="4"/><rect x="24" y="16" width="16" height="28" rx="2"/><circle cx="32" cy="30" r="5"/><g class="draai"><path d="M32 25.5v9M27.5 30h9"/></g><rect x="44" y="22" width="16" height="22" rx="2"/><circle cx="52" cy="33" r="4"/>`),
  checklist: svg(`<path d="M18 8h28v48H18z"/><path d="M18 14h-4a4 4 0 0 0-4 4v28a4 4 0 0 0 4 4h4"/><path d="M24 26l4 4 8-9M24 42l4 4 8-9" class="accent"/>`),
  geluid: svg(`<path d="M10 26h8l12-10v32L18 38h-8z"/><path d="M38 24c4 3 6 6 6 8s-2 5-6 8" class="accent"/><path d="M44 18c6 5 9 10 9 14s-3 9-9 14" class="accent"/>`),
  huis: svg(`<path d="M8 30 32 12l24 18"/><path d="M16 28v26h32V28"/><path d="M28 54V40h8v14"/>`),
  vraag: svg(`<circle cx="32" cy="32" r="22"/><path d="M26 26a6 6 0 1 1 8 5.6c-1.6.8-2 2-2 4"/><path d="M32 44h.01"/>`),
  bron: svg(`<path d="M14 16h22l10 10v26H14z"/><path d="M36 16v10h10"/><path d="M22 36h10M38 36h6M22 44h8" class="accent"/><path d="M34 42l4 4 8-9"/>`),
  gids: svg(`<path d="M32 16c-6-4-14-4-22 0v34c8-4 16-4 22 0 6-4 14-4 22 0V16c-8-4-16-4-22 0z"/><path d="M32 16v34"/>`),
  blog: svg(`<path d="M12 12h40v40H12z"/><path d="M12 22h40"/><path d="M20 32h16M20 40h24" class="accent"/>`),
  tijd: svg(`<circle cx="30" cy="34" r="18"/><path d="M30 24v10l7 4"/><ellipse cx="48" cy="18" rx="8" ry="3.5" class="accent"/><path d="M40 18v4c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5v-4" class="accent"/>`),
  offerte: svg(`<path d="M16 8h22l12 12v36H16z"/><path d="M38 8v12h12"/><path d="M24 32h16M24 40h16M24 48h8"/><path d="M40 44l10-12 4 3-10 12-5 1z" class="accent"/>`),
  huur: svg(`<path d="M10 34 28 20l18 14"/><path d="M16 32v18h24V32"/><circle cx="46" cy="44" r="6" class="accent"/><path d="M46 44h8M50 44v3" class="accent"/>`),
  persoon: svg(`<circle cx="32" cy="20" r="8"/><path d="M14 52c2-10 8-16 18-16s16 6 18 16"/>`),
  algemeen: svg(`<path d="M8 32 32 14l24 18"/><path d="M16 30v22h32V30"/><path d="M28 52V40h8v12"/><path d="M44 18c3 1.5 5 3.5 5 6" class="accent"/>`),
};

/** Decoratief lijnicoon. aria-hidden en focusable=false zitten op de svg. */
export function pictogram(slug) {
  const naam = TEKEN[slug] ? slug : 'algemeen';
  return `<div class="kop-ico" data-ico="${naam}" aria-hidden="true">${TEKEN[naam]}</div>`;
}

/** Kop + icoon links, body rechts (op smal scherm: icoon naast de kop). */
export function kopkolom(kopHtml, bodyHtml) {
  return `<div class="kopkolom"><div class="kop-side">${kopHtml}${pictogram(icoonVoor(kopHtml))}</div><div class="kop-body">${bodyHtml}</div></div>`;
}

/** Zelfde icoon naast de kop, als de kolom al gevuld is (gidsenlijst, bloglijst). */
export function kopRij(kopHtml) {
  return `<div class="kop-rij">${kopHtml}${pictogram(icoonVoor(kopHtml))}</div>`;
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/** Topniveau-elementen van een HTML-fragment. Geneste tags blijven bij hun ouder. */
export function topElementen(html) {
  const s = String(html);
  const out = [];
  let i = 0;
  while (i < s.length) {
    if (s[i] !== '<') {
      const j = s.indexOf('<', i);
      out.push(s.slice(i, j < 0 ? s.length : j));
      i = j < 0 ? s.length : j;
      continue;
    }
    if (s.startsWith('<!--', i)) {
      const j = s.indexOf('-->', i);
      const end = j < 0 ? s.length : j + 3;
      out.push(s.slice(i, end));
      i = end;
      continue;
    }
    const open = /^<([a-zA-Z][\w:-]*)\b/.exec(s.slice(i));
    if (!open) { out.push(s[i]); i += 1; continue; }
    const tag = open[1].toLowerCase();
    let k = i + open[0].length;
    let q = '';
    while (k < s.length) {
      const c = s[k];
      if (q) { if (c === q) q = ''; k += 1; continue; }
      if (c === '"' || c === "'") { q = c; k += 1; continue; }
      if (c === '>') break;
      k += 1;
    }
    const start = s.slice(i, k + 1);
    if (VOID.has(tag) || /\/\s*>$/.test(start)) { out.push(start); i = k + 1; continue; }
    const openRe = new RegExp(`<${tag}\\b`, 'gi');
    const closeRe = new RegExp(`</${tag}\\s*>`, 'gi');
    let depth = 1;
    let p = k + 1;
    let end = s.length;
    while (p < s.length && depth) {
      openRe.lastIndex = p;
      closeRe.lastIndex = p;
      const o = openRe.exec(s);
      const c = closeRe.exec(s);
      if (!c) { end = s.length; break; }
      if (o && o.index < c.index) { depth += 1; p = o.index + o[0].length; }
      else { depth -= 1; end = c.index + c[0].length; p = end; }
    }
    out.push(s.slice(i, end));
    i = end;
  }
  return out;
}

const isH2 = (node) => /^<h2\b/i.test(node.trim()) && !/\bclass="[^"]*\bh3\b/.test(node);
// E-CTA-1 zet blok C direct vóór een afsluit-anker (<h2>, <aside class="cta">, </article>).
// Dat blok blijft daar staan: geen wrapper tussen C en het anker.
const isEctaC = (node) => /^<aside\b[^>]*\bdata-ecta="C"/.test(node.trim());

/** Kop blijft het eerste element (E-CTA C staat er direct voor); icoon en tekst eronder. */
function kopNa(kopHtml, bodyHtml) {
  return `${kopHtml}<div class="kop-na">${pictogram(icoonVoor(kopHtml))}<div class="kop-body">${bodyHtml}</div></div>`;
}

/** Elke topniveau-h2 houdt zijn plek (E-CTA-ankers blijven direct ervoor) en krijgt daarna icoon + tekst. */
export function metKopkolommen(inner) {
  const nodes = topElementen(inner);
  let uit = '';
  for (let i = 0; i < nodes.length; i++) {
    if (!isH2(nodes[i])) { uit += nodes[i]; continue; }
    const kop = nodes[i];
    let body = '';
    i += 1;
    while (i < nodes.length && !isH2(nodes[i]) && !isEctaC(nodes[i])) { body += nodes[i]; i += 1; }
    i -= 1;
    uit += kopNa(kop, body);
  }
  return uit;
}

/** Dave 14-12: nooit twee keer hetzelfde pictogram op een pagina, en geen algemeen huisje als opvulling.
 *  Per kop: de eerste passende slug die nog niet gebruikt is; past er geen, dan geen pictogram. */
export function uniekeIconen(html) {
  const s = String(html);
  const gebruikt = new Set();
  return s.replace(/<div class="kop-ico" data-ico="[^"]+" aria-hidden="true"><svg\b[\s\S]*?<\/svg><\/div>/g, (m, i) => {
    const h = s.lastIndexOf('<h2', i);
    const kop = h < 0 ? '' : s.slice(h, s.indexOf('</h2>', h) + 5);
    const slug = iconenVoor(kop).find((x) => !gebruikt.has(x));
    if (!slug) return '';
    gebruikt.add(slug);
    return pictogram(slug);
  });
}

/** Zet pictogrammen in elk <article> met koppen; daarna elk pictogram hooguit één keer per pagina. */
export function iconenInHtml(html) {
  return uniekeIconen(iconenInHtml1(html));
}
function iconenInHtml1(html) {
  return String(html).replace(/<article\b([^>]*)>([\s\S]*?)<\/article>/gi, (full, attrs, inner) => {
    if (inner.includes('class="kop-na"') || !/<h2\b/i.test(inner)) return full;
    const met = /\bclass="/.test(attrs) ? attrs.replace(/\bclass="/, 'class="met-iconen ') : ` class="met-iconen"${attrs}`;
    return `<article${met}>${metKopkolommen(inner)}</article>`;
  });
}
