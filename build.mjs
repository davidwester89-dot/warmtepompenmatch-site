import { nuchterDatum } from './src/nuchter-datums.mjs';
import { offerteknopTop, OFFERTEKNOP_TOP, OFFERTEKNOP_UPD } from './src/offerteknop-top.mjs';
import { zuslink, ZUSLINK_PADEN, ZUSLINK_UPD } from './src/kruislinks-zus.mjs';
import { wvlink, WVLINK_PADEN, WVLINK_UPD } from './src/kruislinks-wv.mjs';
import { WV24_EXTRA } from './src/pages.mjs';
import { RAPPORT_PAGINAS } from './src/rapporten.mjs';
const WV24_PADEN = new Set([...WV24_EXTRA, ...WVLINK_PADEN]);
import { iconenInHtml } from './src/sectie-iconen.mjs';
import { mkdirSync, writeFileSync, cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { vulAuteur, AUTEUR_UPD, AUTEUR_PADEN } from './src/auteurs.mjs';
import { kleedAan } from './src/aankleding.mjs';
import { layout, SITE, BASE, PREVIEW, NAV_OPT, fmtDate } from './src/layout.mjs';
import { partnerNoten, NOOT_HTML } from './src/lib/partnerlinks.js';
import { DR_UPD, DR_PADEN, NOOT_PADEN, kortNoot, PL_UPD } from './src/l7-design-0212.mjs';
import { applyEcta } from './src/e-cta.mjs';
import { subidsPerPagina } from './src/subid-per-pagina.mjs';
import { ECTA } from './src/e-cta-1.config.mjs';
import { loadPosts, postPage, blogIndex, latestHtml, feed } from './src/blog.mjs';
import { LEADS, ROUTING, LEADS_PREVIEW } from './src/leads.config.mjs';
import { maakLogoCellen } from './src/lib/logo-cellen.mjs';
import { MERKEN } from './src/lib/merken.js';
import { ZONDER_LOGO } from './src/lib/logo-rechten.js';
const OUT = 'dist';
rmSync(OUT, { recursive: true, force: true });
// Logo's in tabelcellen met precies de naam van een aanbieder (30-10); zelfde vak voor iedereen, alleen beeld.
// Niet voor merken in ZONDER_LOGO (merkrichtlijn vraagt toestemming; SC 30-10): daar blijft alleen de naam.
const logoCellen = maakLogoCellen(Object.entries(MERKEN).filter(([id]) => !ZONDER_LOGO.has(id)).map(([id, m]) => ({ namen: [...new Set([m.naam, m.naam.split(' ')[0]])], src: `${BASE}/logos/${id}.svg`, merk: m.naam })), { productrijen: true });
const write = (p, s) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, p.endsWith('.html') ? kleedAan(vulAuteur(p, logoCellen(s)), p.slice(OUT.length).replace(/\\/g, '/').replace(/index\.html$/, ''), BASE) : vulAuteur(p, s)); };
// Blog: content/blog/*.md (nieuwste eerst; posts met een datum in de toekomst worden overgeslagen). Geen posts = geen blog in menu en sitemap.
const posts = loadPosts();
NAV_OPT.blog = posts.length > 0;
const P = await import('./src/pages.mjs');
const { offertePages } = await import('./src/offerte.mjs');
// Home toont de nieuwste 3 posts ('Nieuw op de blog'): bijgewerkt-regel en lastmod = max(eigen datum, nieuwste getoonde post) (L7, hubregel D).
const homeUpd = [P.JAAR27_UPD, P.VERBETER_UPD, P.SCORE_WEG, P.LL_UPD, P.HOME_UPD, P.CTA_UPD, DR_UPD, PL_UPD, P.VSLOGO_UPD, P.GPKNOP_UPD, P.TAAL14_UPD, P.SEM22_UPD, P.TAAL28_UPD, ...posts.slice(0, 3).map((x) => x.date)].sort().at(-1);
const homeBody = P.home.body.replace('{{latest}}', latestHtml(posts)).replace(`bijgewerkt op <time datetime="${P.SCORE_WEG}">${fmtDate(P.SCORE_WEG)}</time>`, `bijgewerkt op <time datetime="${homeUpd}">${fmtDate(homeUpd)}</time>`);
const home = { ...P.home, body: homeBody, lastmod: homeUpd, schema: (P.home.schema || []).map((x) => ('dateModified' in x ? { ...x, dateModified: homeUpd } : x)) };
export const pages = [home, P.quiz, P.calc, P.isdeTool, P.offertecheck, P.warmteverliesTool, P.warmteverliesRapport, ...RAPPORT_PAGINAS, P.merkHub, ...P.merkPages, P.vsHub, ...P.vsPages, P.gidsHub, ...P.guides, ...(posts.length ? [blogIndex(posts), ...posts.map((x) => postPage(x, posts))] : []), ...offertePages, P.over, P.installateurs, P.contact, P.privacy, P.voorwaarden, P.links, P.notfound].map((p) => (P.LOGO_PADEN.has(p.path) ? P.bijgewerkt(p, P.LOGO_UPD) : p)).map((p) => (P.EF_PADEN.has(p.path) ? P.bijgewerkt(p, P.EF_UPD) : p)).map((p) => (P.LL_PADEN.has(p.path) ? P.bijgewerkt(p, P.LL_UPD) : p)).map((p) => (P.NEUTRAAL_PADEN.has(p.path) ? P.bijgewerkt(p, P.NEUTRAAL_UPD) : p)).map((p) => (P.UPGRADE_PADEN.has(p.path) ? P.bijgewerkt(p, P.UPGRADE_UPD) : p)).map((p) => (P.GROENPAND_PADEN.has(p.path) ? P.bijgewerkt(p, P.GROENPAND_UPD) : p)).map((p) => (P.HUISASSIST_PADEN.has(p.path) ? P.bijgewerkt(p, P.HUISASSIST_UPD) : p)).map((p) => (P.DAISYCON_PADEN.has(p.path) ? P.bijgewerkt(p, P.DAISYCON_UPD) : p)).map((p) => (P.TRAFFIC_PADEN.has(p.path) ? P.bijgewerkt(p, P.TRAFFIC_UPD) : p)).map((p) => (P.WONING_PADEN.has(p.path) ? P.bijgewerkt(p, P.WONING_UPD) : p)).map((p) => (P.VAST_1130_PADEN.has(p.path) ? P.bijgewerkt(p, P.VAST_1130) : p)).map((p) => (P.AEO_GOLF1_PADEN.has(p.path) ? P.bijgewerkt(p, P.AEO_GOLF1_UPD) : p)).map((p) => (P.CTA_PADEN.has(p.path) ? P.bijgewerkt(p, P.CTA_UPD) : p)).map((p) => (P.LW_PADEN.has(p.path) ? P.bijgewerkt(p, P.LW_UPD) : p)).map((p) => (P.GOLFA_PADEN.has(p.path) ? P.bijgewerkt(p, P.GOLFA_UPD) : p)).map((p) => (P.VS2_PADEN.has(p.path) ? P.bijgewerkt(p, P.VS2_UPD) : p)).map((p) => (P.PRIJS_PADEN.has(p.path) ? P.bijgewerkt(p, P.PRIJS_UPD) : p)).map((p) => (DR_PADEN.has(p.path) && p.path !== '/' ? P.bijgewerkt(p, DR_UPD) : p)).map((p) => (NOOT_PADEN.has(p.path) ? P.bijgewerkt(p, DR_UPD) : p)).map((p) => (p.path === '/' ? P.bijgewerkt(p, PL_UPD) : p)).map((p) => (P.SPELL_PADEN.has(p.path) ? P.bijgewerkt(p, P.SPELL_UPD) : p)).map((p) => (P.ISDE27_PADEN.has(p.path) ? P.bijgewerkt(p, P.ISDE27_UPD) : p)).map((p) => (P.NEXT_PADEN.has(p.path) ? P.bijgewerkt(p, P.NEXT_UPD) : p)).map((p) => (P.DEEPLINK_PADEN.has(p.path) ? P.bijgewerkt(p, P.DEEPLINK_UPD) : p)).map((p) => (P.PB_PADEN.has(p.path) ? P.bijgewerkt(p, P.PB_UPD) : p)).map((p) => (P.ISDETOOL_PADEN.has(p.path) ? P.bijgewerkt(p, P.ISDETOOL_UPD) : p)).map(nuchterDatum).map((p) => (P.OFFERTE_PADEN.has(p.path) ? P.bijgewerkt(p, P.OFFERTE_UPD) : p)).map((p) => (P.NACHT_WPM_PADEN.has(p.path) ? P.bijgewerkt(p, P.NACHT_WPM_UPD) : p)).map((p) => (P.SPONSOR_PADEN.has(p.path) ? P.bijgewerkt(p, P.SPONSOR_UPD) : p)).map((p) => (P.HYBRIDE_PADEN.has(p.path) ? P.bijgewerkt(p, P.HYBRIDE_UPD) : p)).map((p) => (P.ENERGIE5_PADEN.has(p.path) ? P.bijgewerkt(p, P.ENERGIE5_UPD) : p)).map((p) => (P.STUDIE_PADEN.has(p.path) ? P.bijgewerkt(p, P.STUDIE_UPD) : p)).map((p) => (P.VSLOGO_PADEN.has(p.path) ? P.bijgewerkt(p, P.VSLOGO_UPD) : p)).map((p) => (P.GPKNOP_PADEN.has(p.path) ? P.bijgewerkt(p, P.GPKNOP_UPD) : p)).map((p) => (P.EKAART6_PADEN.has(p.path) ? P.bijgewerkt(p, P.EKAART6_UPD) : p)).map((p) => (P.VERBETER_PADEN.has(p.path) ? P.bijgewerkt(p, P.VERBETER_UPD) : p)).map((p) => (AUTEUR_PADEN.has(p.path) ? P.bijgewerkt(p, AUTEUR_UPD) : p)).map((p) => (OFFERTEKNOP_TOP[p.path] ? P.bijgewerkt(p, OFFERTEKNOP_UPD) : p)).map(offerteknopTop).map((p) => (P.PB8_PADEN.has(p.path) ? P.bijgewerkt(p, P.PB8_UPD) : p)).map((p) => (P.PB9_PADEN.has(p.path) ? P.bijgewerkt(p, P.PB9_UPD) : p)).map((p) => (ZUSLINK_PADEN.has(p.path) ? P.bijgewerkt(zuslink(p), ZUSLINK_UPD) : p)).map((p) => (P.NACHT10_PADEN.has(p.path) ? P.bijgewerkt(p, P.NACHT10_UPD) : p)).map((p) => (P.GEDRAG_PADEN.has(p.path) ? P.bijgewerkt(p, P.GEDRAG_UPD) : p)).map((p) => (P.TAAL14_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL14_UPD) : p)).map((p) => (P.BU15_PADEN.has(p.path) ? P.bijgewerkt(p, P.BU15_UPD) : p)).map((p) => (P.TH18_PADEN.has(p.path) ? P.bijgewerkt(p, P.TH18_UPD) : p)).map((p) => (P.TAAL19_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL19_UPD) : p)).map((p) => (P.TAAL20_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL20_UPD) : p)).map((p) => (P.ZOEK20_PADEN.has(p.path) ? P.bijgewerkt(p, P.ZOEK20_UPD) : p)).map((p) => (P.ZOEK21_PADEN.has(p.path) ? P.bijgewerkt(p, P.ZOEK21_UPD) : p)).map((p) => (P.TAAL21_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL21_UPD) : p)).map((p) => (P.WARMTEVERLIES_PADEN.has(p.path) ? P.bijgewerkt(p, P.WARMTEVERLIES_UPD) : p)).map((p) => (WVLINK_PADEN.has(p.path) ? P.bijgewerkt(wvlink(p), WVLINK_UPD) : p)).map((p) => (P.TAAL22_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL22_UPD) : p)).map((p) => (P.SEM22_PADEN.has(p.path) ? P.bijgewerkt(p, P.SEM22_UPD) : p)).map((p) => (P.TAAL23_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL23_UPD) : p)).map((p) => (P.RAPPORT23_PADEN.has(p.path) ? P.bijgewerkt(p, P.RAPPORT23_UPD) : p)).map((p) => (P.TAAL24_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL24_UPD) : p)).map((p) => (WV24_PADEN.has(p.path) ? P.bijgewerkt(p, P.WV24_UPD) : p)).map((p) => (P.TAAL25_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL25_UPD) : p)).map((p) => (P.TAAL26_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL26_UPD) : p)).map((p) => (P.ZOEK26_PADEN.has(p.path) ? P.bijgewerkt(p, P.ZOEK26_UPD) : p)).map((p) => (P.NACHT27_PADEN.has(p.path) ? P.bijgewerkt(p, P.NACHT27_UPD) : p)).map((p) => (P.TAAL27_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL27_UPD) : p)).map((p) => (P.ADVIES27_PAD(p.path) ? P.bijgewerkt(p, P.ADVIES27_UPD) : p)).map((p) => (P.TAAL28_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL28_UPD) : p)).map((p) => (P.TAAL29_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL29_UPD) : p)).map((p) => (P.TAAL30_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL30_UPD) : p)).map((p) => (P.TAAL31_PADEN.has(p.path) ? P.bijgewerkt(p, P.TAAL31_UPD) : p)).map((p) => (P.JAAR27_PADEN.has(p.path) ? P.bijgewerkt(p, P.JAAR27_UPD) : p));
for (const p of pages) write(p.path.endsWith('.html') ? join(OUT, p.path) : join(OUT, p.path, 'index.html'), subidsPerPagina(iconenInHtml(kortNoot(p.path, partnerNoten(applyEcta(layout(p), p.path, ECTA)), NOOT_HTML)), p.path)); // subID per pagina als laatste; E-CTA-1 eerst (ankers op de kale h2), pictogrammen daarna
// Offertemodule uit (geen offertepagina's): offerte.js, offerte-bedankt.js en partnerlinks.js niet publiceren (SC 30-10, geen slapende scripts).
const OFFERTE_AAN = offertePages.length > 0;
cpSync('src/assets/js', join(OUT, 'js'), { recursive: true, filter: (p) => OFFERTE_AAN || !/[\\/]offerte(-bedankt)?\.js$/.test(p) });
cpSync('src/lib', join(OUT, 'js/lib'), { recursive: true, filter: (p) => !/logo-(rechten|cellen)\.m?js$/.test(p) && !/[\\/]partnerlinks\.js$/.test(p) }); // alleen build-time, niet publiceren
// Offertepartners voor de browser (leeg = geen offerteknoppen). Alleen velden die de browser nodig heeft.
const pub = Object.fromEntries(Object.entries(LEADS).map(([id, x]) => [id, { naam: x.naam, type: x.type, url: x.url, origin: x.origin, privacy: x.privacy, max: x.max, prefill: x.prefill, subidParam: x.subidParam, klaar: x.klaar, script: x.script, product: x.product }]));
write(join(OUT, 'js/lib/leads.config.js'), `// Gegenereerd door build.mjs${LEADS_PREVIEW ? ' (LEADS_PREVIEW)' : ''}. Niet bewerken.\nexport const LEADS = ${JSON.stringify(pub)};\nexport const ROUTING = ${JSON.stringify(ROUTING)};\n`);
cpSync('src/assets/og', join(OUT, 'og'), { recursive: true });
cpSync('src/assets/img', join(OUT, 'img'), { recursive: true, filter: (f) => !f.endsWith('.md') });
cpSync('src/assets/logos', join(OUT, 'logos'), { recursive: true, filter: (f) => !f.endsWith('.md') });
cpSync('src/assets/icons', OUT, { recursive: true });
cpSync('src/assets/fonts', join(OUT, 'fonts'), { recursive: true });
cpSync('src/root', OUT, { recursive: true });
// CNAME pas bij livegang (GO_LIVE=1, na akkoord Dave). Zonder CNAME blijft dit een test-site op github.io.
if (process.env.GO_LIVE === '1' && !PREVIEW) write(join(OUT, 'CNAME'), `${SITE.host}\n`);
write(join(OUT, '.nojekyll'), '');
if (posts.length) write(join(OUT, 'blog/feed.xml'), feed(posts));
write(join(OUT, 'robots.txt'), PREVIEW ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\n# AI-zoekmachines en antwoordmachines zijn welkom\nUser-agent: GPTBot\nUser-agent: OAI-SearchBot\nUser-agent: ChatGPT-User\nUser-agent: PerplexityBot\nUser-agent: Perplexity-User\nUser-agent: ClaudeBot\nUser-agent: Claude-SearchBot\nUser-agent: Google-Extended\nUser-agent: Applebot-Extended\nAllow: /\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
write(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => !p.noindex).map((p) => `<url><loc>${SITE.domain}${p.path}</loc><lastmod>${p.lastmod || SITE.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
// URL-lijst voor Search Console en IndexNow (na livegang).
write(join(OUT, 'urls.txt'), pages.filter((p) => !p.noindex).map((p) => SITE.domain + p.path).join('\n') + '\n');
console.log(`Built ${pages.length} pages (${posts.length} blogposts) → ${OUT}/${PREVIEW ? ` (preview, BASE=${BASE || '/'}, noindex)` : ''}`);
