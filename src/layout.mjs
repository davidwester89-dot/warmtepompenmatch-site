import { createHash } from 'node:crypto';
import { AUTEUR } from './auteurs.mjs';
import { readFileSync } from 'node:fs';
import { a11yTabellen } from './a11y-tabellen.mjs';
import { GA_ID as GA_CONFIG } from './analytics.config.mjs';
import { GA_ID_RE, CONSENT_KEY, CONSENT_VERSION, MAX_AGE_DAYS } from './lib/consent.js';
import { networkFor } from './network.mjs';
import { FRAMES, EMBEDS, LEADS_PREVIEW } from './leads.config.mjs';
import { KEUZEHULP_HREF, KEUZEHULP_KNOP } from './cta-copy.mjs';

export const GA_ID = (process.env.GA_ID ?? GA_CONFIG).trim();
if (GA_ID && !GA_ID_RE.test(GA_ID)) throw new Error(`Ongeldige GA_ID "${GA_ID}"`);
// Test-site op GitHub Pages (davidwester89-dot.github.io/warmtepompenmatch-site/): BASE=/warmtepompenmatch-site, altijd noindex.
export const BASE = (process.env.BASE || '').replace(/\/$/, '');
export const PREVIEW = BASE !== '' || process.env.PREVIEW === '1' || LEADS_PREVIEW;
const EMB = EMBEDS.length ? ' ' + EMBEDS.join(' ') : ''; // embed-partner (Slimster): alleen op /offerte/ in de CSP
const G = GA_ID ? { script: ' https://www.googletagmanager.com', connect: ' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com', img: ' https://*.google-analytics.com https://www.googletagmanager.com' } : { script: '', connect: '', img: '' };

export const SITE = {
  name: 'WarmtepompenMatch', domain: 'https://warmtepompenmatch.nl', email: 'info@warmtepompenmatch.nl', host: 'warmtepompenmatch.nl',
  tagline: 'Warmtepomp kiezen? Vergelijk eerst.', updated: '2026-10-17', theme: '#2f7a3a', owner: 'Redactie WarmtepompenMatch',
};
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const BRAND = 'Warmtepompen<b>Match</b>';
// Logo: zelfde opbouw als de andere match-sites (afgerond vlak, wit symbool, amber stip), eigen accent warm groen: huis met warmtegolven en vinkje.
export const LOGO = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><rect width="40" height="40" rx="11" fill="#2f7a3a"/><path d="M8 19.5 20 10l12 9.5V31a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z" fill="#fff"/><path d="m14.5 23.5 4 4 7-7.5" fill="none" stroke="#2f7a3a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="8" r="4" fill="#e7a33e"/></svg>';

// Lijn-iconen (zelfde set en stijl als BoekhoudMatch: 24px, lijn 2, ronde uiteinden; Lucide-stijl, MIT).
const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const ICONS = {
  match: ic('<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>'),
  kalender: ic('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
  bron: ic('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),
  schild: ic('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>'),
  gratis: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 12 0v1"/><path d="M17 11l2 2 4-4"/>'),
};

const NAV = [
  [KEUZEHULP_HREF, 'Keuzehulp'],
  ['/vergelijken/', 'Vergelijken'],
  ['/merken/', 'Merken'],
  ['/terugverdientijd-berekenen/', 'Rekenhulp'],
  ['/gidsen/', 'Gidsen'],
  ['/blog/', 'Blog', '', 'blog'],
  ['/over/', 'Over ons'],
];
// De blog staat alleen in het menu als er posts zijn (build.mjs zet HAS_BLOG).
export const NAV_OPT = { blog: false };
const navLinks = (navPath) => NAV.filter(([, , , k]) => !k || NAV_OPT[k]).map(([h, t, c]) => `<a href="${h}"${c ? ` class="${c}"` : ''}${navPath.startsWith(h) ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('');
const CSS = ['style', 'apple'].map((n) => readFileSync(new URL(`./assets/css/${n}.css`, import.meta.url), 'utf8')).join('\n')
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/\s*([{};:,>])\s*/g, '$1').replace(/;}/g, '}');
const cspHash = (src) => `'sha256-${createHash('sha256').update(src).digest('base64')}'`;
// Inline stub: Consent Mode v2 default denied (gtag.js zelf pas na Accepteren) en geen flits van de muur als de keuze al vastligt.
const CONSENT_BOOT = `(function(){window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};window.gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",wait_for_update:500});window.gtag("set","ads_data_redaction",true);window.gtag("set","url_passthrough",false);try{var raw=null;try{raw=localStorage.getItem(${JSON.stringify(CONSENT_KEY)})}catch(e){}if(!raw){var parts=("; "+document.cookie).split("; "+${JSON.stringify(CONSENT_KEY)}+"=");if(parts.length>1)raw=decodeURIComponent(parts.pop().split(";").shift())}if(raw){var c=JSON.parse(raw),t=Date.parse(c&&c.date);if(c&&c.v===${CONSENT_VERSION}&&(c.choice==="granted"||c.choice==="denied")&&Number.isFinite(t)&&Date.now()-t<=${MAX_AGE_DAYS * 864e5}&&t-Date.now()<=864e5)document.documentElement.classList.add("consent-set")}}catch(e){}})();`;
const CONSENT_CSP = GA_ID ? ` ${cspHash(CONSENT_BOOT)}` : '';
function consentDialog() {
  return `<section class="consent" id="consent" aria-labelledby="consent-title" aria-describedby="consent-text"><div class="consent-in"><p id="consent-text"><strong id="consent-title">Cookies</strong> Mogen we bezoeken meten met Google Analytics? Zonder toestemming plaatsen we geen statistiekcookies. <a href="/privacy/#cookies">Privacy en cookies</a></p><div class="consent-btns"><button type="button" class="consent-btn" data-c="essential">Alleen essentieel</button><button type="button" class="consent-btn" data-c="yes">Accepteren</button></div></div></section><p class="consent-status sr" role="status"></p>`;
}

export function networkFooter() {
  return `<div class="net"><p class="fh">Ook van ons</p><ul>${networkFor(SITE.host).map((s) => `<li><a href="${s.url}">${s.logo}</a><span> · ${esc(s.wat)}</span></li>`).join('')}</ul></div>`;
}

/** Interne links (en lettertypes in de CSS) krijgen in de preview het BASE-pad; externe links en canonicals blijven gelijk. */
export function withBase(html) {
  if (!BASE) return html;
  return html.replace(/(href|src|action)="\/(?!\/)/g, `$1="${BASE}/`).replace(/srcset="([^"]+)"/g, (m, v) => `srcset="${v.replace(/(^|, )\//g, `$1${BASE}/`)}"`).replace(/url\(\/fonts\//g, `url(${BASE}/fonts/`);
}

export function layout(p) {
  const url = SITE.domain + (p.path === '/404.html' ? '/' : p.path);
  const trail = p.path === '/' || p.path === '/404.html' ? [] : [['/', 'Home'], ...(p.parents || []), [p.path, p.crumb || p.h1]];
  const crumbs = trail.length ? `<nav class="crumbs" aria-label="Kruimelpad">${trail.map(([h, t], i) => (i === trail.length - 1 ? `<span aria-current="page">${esc(t)}</span>` : `<a href="${h}">${esc(t)}</a>`)).join(' › ')}</nav>` : '';
  const ld = [
    ...(trail.length ? [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map(([h, t], i) => ({ '@type': 'ListItem', position: i + 1, name: t, item: SITE.domain + h })) }] : []),
    siteGraph(),
    ...(p.schema || []),
  ];
  const hasCta = !p.noCta && p.path !== '/warmtepomp-keuzehulp/' && p.path !== '/404.html';
  const og = `${SITE.domain}/og/${p.og || 'home'}.png`;
  const navPath = p.navPath || p.path;
  const emb = p.path === '/offerte/' ? EMB : '';
  const robots = PREVIEW || p.noindex ? '<meta name="robots" content="noindex">' : '';
  const html = `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'${CONSENT_CSP}${G.script}${emb}; style-src 'self' 'unsafe-inline'${emb}; img-src 'self' data:${G.img}${emb}; font-src 'self'${emb}; connect-src 'self'${G.connect} https://klikteller.matchteller.workers.dev${p.connect ? ' ' + p.connect : ''}${emb}; base-uri 'self'; form-action 'self'${emb}; object-src 'none'${FRAMES.length ? `; frame-src ${FRAMES.join(' ')}` : ''}">
${GA_ID ? `<script>${CONSENT_BOOT}</script>` : ''}
<meta name="referrer" content="strict-origin-when-cross-origin">
${p.path === '/' ? '<meta name="e08923fead07e26" content="c805cc3c2262098e1a99fce841da04b0" />' : ''}
${p.path === '/' ? "<meta name='impact-site-verification' value='9cd3c313-da36-4836-8bdd-95e5c7fa5abb'>" : ''}
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
${robots}${p.noindex ? '' : `<link rel="canonical" href="${url}">`}
<meta property="og:site_name" content="${SITE.name}"><meta property="og:locale" content="nl_NL"><meta property="og:type" content="${p.ogType || 'website'}">
<meta property="og:title" content="${esc(p.ogTitle || p.title)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(p.h1 || p.title)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(p.ogTitle || p.title)}"><meta name="twitter:description" content="${esc(p.description)}"><meta name="twitter:image" content="${og}">
${p.article ? `<meta property="article:published_time" content="${p.article.date}"><meta property="article:modified_time" content="${p.article.updated}">` : ''}
<meta name="theme-color" content="${SITE.theme}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
${NAV_OPT.blog ? `<link rel="alternate" type="application/rss+xml" title="${SITE.name} blog" href="/blog/feed.xml">` : ''}
<link rel="preload" href="/fonts/inter-400.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/inter-600.woff2" as="font" type="font/woff2" crossorigin>
<style>${CSS}</style>
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body${hasCta ? ' class="has-cta"' : ''}${GA_ID ? ` data-ga="${GA_ID}"` : ''}${BASE ? ` data-base="${BASE}"` : ''}>
${GA_ID ? '<div id="pagina">' : ''}
<a class="skip" href="#inhoud">Naar de inhoud</a>
${PREVIEW ? '<p class="preview">Testversie van WarmtepompenMatch.nl, nog niet live</p>' : ''}
<header class="site"><div class="wrap">
<a class="logo" href="/" aria-label="${SITE.name}, naar de homepage">${LOGO}<span>${BRAND}</span></a>
<nav class="main" aria-label="Hoofdmenu">${navLinks(navPath)}</nav>
<a class="btn kop-offerte" href="/offerte/" data-lead="warmtepomp" data-pos="kop"${navPath.startsWith('/offerte/') ? ' aria-current="page"' : ''}>Offertes</a><details class="menu"><summary><span class="burger" aria-hidden="true"></span><span class="menu-txt">Menu</span></summary><nav aria-label="Hoofdmenu">${navLinks(navPath)}</nav></details>
</div></header>
${p.full ? `<main id="inhoud" class="full">
${a11yTabellen(p.body)}
<div class="wrap">${foutGezien(url)}</div>
</main>` : `<main id="inhoud"><div class="wrap">
${crumbs}
${a11yTabellen(withStamp(p.body, p.stamp))}
${foutGezien(url)}
</div></main>`}
<footer class="site"><div class="wrap">
<div class="cols">
<div><a class="logo" href="/">${LOGO}<span>${BRAND}</span></a><p>Onafhankelijke hulp bij het kiezen van een warmtepomp: hybride of all-electric, welk merk en wat het kost.</p></div>
<div class="fcol"><div><p class="fh">Kiezen</p><ul><li><a href="/warmtepomp-keuzehulp/">Warmtepomp keuzehulp</a></li><li><a href="/vergelijken/">Alle merken vergelijken</a></li><li><a href="/merken/">Merken</a></li><li><a href="/terugverdientijd-berekenen/">Terugverdientijd berekenen</a></li><li><a href="/warmteverliesberekening/">Warmteverlies berekenen</a></li><li><a href="/geluidsberekening-warmtepomp/">Geluid berekenen</a></li><li><a href="/radiator-vermogen-berekenen/">Radiatoren berekenen</a></li><li><a href="/koelvermogen-berekenen/">Koelvermogen berekenen</a></li></ul></div><div><p class="fh">Over ons</p><ul><li><a href="/over/">Over WarmtepompenMatch</a></li><li><a href="/over/#methode">Zo vergelijken we</a></li><li><a href="/installateurs/">Voor installateurs</a></li><li><a href="/privacy/">Privacy en cookies</a></li><li><a href="/voorwaarden/">Algemene voorwaarden</a></li>${GA_ID ? '<li><a href="/privacy/#cookies" data-consent-open>Cookie-instellingen</a></li>' : ''}<li><a href="/contact/">Contact</a></li></ul></div></div>
<div><p class="fh">Gidsen</p><ul><li><a href="/warmtepomp-kosten/">Wat kost een warmtepomp?</a></li><li><a href="/isde-subsidie-warmtepomp-2026/">ISDE-subsidie 2026</a></li><li><a href="/hybride-of-all-electric/">Hybride of all-electric</a></li><li><a href="/is-mijn-huis-geschikt-voor-een-warmtepomp/">Is mijn huis geschikt?</a></li><li><a href="/warmtepomp-terugverdientijd/">Terugverdientijd</a></li><li><a href="/warmtepomp-geluid/">Geluid en regels</a></li><li><a href="/gidsen/">Alle gidsen</a></li>${NAV_OPT.blog ? '<li><a href="/blog/">Blog</a></li>' : ''}</ul></div>
</div>
${networkFooter()}
<p class="fine">© 2026 ${SITE.name}, onderdeel van Matchcheck · Uit Nederland · KvK 42213411. Partners staan bovenaan in overzichten; in de keuzehulp tellen partnerlinks nooit mee. Website: <a href="https://toolmatch.nl/">ToolMatch.nl</a>.</p>
</div></footer>
${hasCta ? `<a class="stickycta" href="${KEUZEHULP_HREF}" data-cta="sticky_match"${p.meetCta ? ' data-vendor="keuzehulp" data-pos="sticky"' : ''}>${ICONS.match}<span>${KEUZEHULP_KNOP}</span></a>` : ''}
${GA_ID ? `</div>${consentDialog()}` : ''}
${['/js/menu.js', ...(GA_ID ? ['/js/consent.js'] : []), ...(p.scripts || [])].map((s) => `<script type="module" src="${s}"></script>`).join('\n')}
</body>
</html>`;
  return withBase(html);
}

export const ORG = { '@type': 'Organization', '@id': SITE.domain + '/#org', name: SITE.name, url: SITE.domain + '/', email: SITE.email, parentOrganization: { '@type': 'Organization', name: 'Matchcheck', url: 'https://matchcheck.nl/' }, logo: { '@type': 'ImageObject', url: SITE.domain + '/apple-touch-icon.png' } };
/** Auteur van artikelen: vaste Nederlandse naam per pagina (src/auteurs.mjs), ingevuld bij het schrijven. */
export const AUTHOR = { '@type': 'Person', name: AUTEUR };
export function siteGraph() {
  return { '@context': 'https://schema.org', '@graph': [ORG, { '@type': 'WebSite', '@id': SITE.domain + '/#website', name: SITE.name, url: SITE.domain + '/', inLanguage: 'nl-NL', publisher: { '@id': SITE.domain + '/#org' } }] };
}
const MND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
export const fmtDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MND[m - 1]} ${y}`; };
const SCHILD = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>';
export function stampHtml(stamp) {
  if (!stamp || (!stamp.checked && !stamp.updated)) return '';
  const t = (d) => `<time datetime="${d}">${fmtDate(d)}</time>`;
  return `<p class="stamp">${stamp.checked ? `<span class="badge-ok">${SCHILD}<span>Gegevens gecontroleerd op ${t(stamp.checked)}</span></span>` : ''}${stamp.updated ? `<span class="upd">Laatst bijgewerkt ${t(stamp.updated)}</span>` : ''}</p>`;
}
export function withStamp(body, stamp) {
  const html = stampHtml(stamp);
  if (!html) return body;
  const m = body.match(/<\/h1>(<p class="src">Door [\s\S]*?<\/p>)?/);
  if (!m) return html + body;
  const end = m.index + m[0].length;
  return body.slice(0, end) + html + body.slice(end);
}
export function foutGezien(url) {
  const q = `subject=${encodeURIComponent(`Fout gezien op ${url.replace(/^https?:\/\//, '')}`)}&body=${encodeURIComponent(`Pagina: ${url}\n\nWat klopt er niet?\n`)}`;
  return `<p class="report">Fout gezien? <a href="mailto:${SITE.email}?${esc(q)}" data-cta="report_error">Laat het ons weten</a>.</p>`;
}
