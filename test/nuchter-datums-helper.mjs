// Onafhankelijke verwachting voor de stijlrelease van 13 november 2026.
export const STIJL_PADEN = new Set([
  "/blog/beste-hybride-warmtepomp/",
  "/blog/lucht-lucht-warmtepomp-kosten/",
  "/blog/warmtepompboiler-kosten/",
  "/hybride-warmtepomp-kosten/",
  "/is-mijn-huis-geschikt-voor-een-warmtepomp/",
  "/merken/daikin/",
  "/merken/nefit-bosch/",
  "/warmtepomp-geluid/",
  "/warmtepomp-keuzehulp/",
  "/warmtepomp-terugverdientijd/"
]);
// Transparantie 24-11: home-FAQ en /privacy/ (partnerlinks, alleen Daisycon/Huisassist).
export const TRANSPARANTIE_PADEN = new Set(["/", "/privacy/"]);
export const HUISASSIST_PADEN = new Set(["/warmtepomp-keuzehulp/"]);
// Onafhankelijke verwachting voor de neutrale merkknoppen (besluit Moneymaker 17-11, pushdatum 25-11): latere bodywijziging,
// dus deze pagina's dragen 2026-11-25. Hub /vergelijken/ heeft geen eigen bodywijziging en staat hier bewust niet in.
export const NEUTRAAL_PADEN = new Set([
  "/merken/", "/merken/daikin/", "/merken/itho-daalderop/", "/merken/mitsubishi-electric/", "/merken/nefit-bosch/",
  "/merken/panasonic/", "/merken/quatt/", "/merken/remeha/", "/merken/vaillant/",
  "/vergelijken/daikin-vs-mitsubishi-electric/", "/vergelijken/quatt-vs-remeha/", "/vergelijken/vaillant-vs-nefit-bosch/"
]);
// Onafhankelijke verwachting voor de upgrade positie 8–20, batch 1 (bouw 19-11, push 26-11): zichtbare bodywijziging op deze twee
// merkpagina's, dus 2026-11-26.
export const UPGRADE_PADEN = new Set(["/merken/itho-daalderop/", "/merken/remeha/"]);
// Groenpand-Remeha (SEO-review 484cf28): zichtbare knoptekst + partnerzin, echte datumlift 26-11.
// Hub /merken/ heeft wél eigen bodywijziging (Remeha-kaart). Hub /vergelijken/ niet, en staat hier bewust niet in.
export const GROENPAND_PADEN = new Set(["/merken/", "/vergelijken/quatt-vs-remeha/", "/merken/remeha/"]);
// 3-12 (AEO + CRO Golf 1): direct antwoord, FAQ's + directe keuzehulp-CTA op 4 top-URL's.
export const AEO_GOLF1_PADEN = new Set(['/vergelijken/vaillant-vs-nefit-bosch/', '/hybride-warmtepomp-kosten/', '/blog/beste-hybride-warmtepomp/', '/blog/lucht-lucht-warmtepomp-kosten/']);
// Daisycon isolatie + energiecontracten (30-11): eigen bodywijziging op deze pagina's.
export const DAISYCON_PADEN = new Set([
  "/hybride-of-all-electric/",
  "/hybride-warmtepomp-kosten/",
  "/is-mijn-huis-geschikt-voor-een-warmtepomp/",
  "/terugverdientijd-berekenen/",
  "/warmtepomp-terugverdientijd/",
]);
// /privacy/ noemt de nieuwe Daisycon-hosts: datumlift 30-11.
// Stijl + title/meta 30-11: /blog/beste-hybride-warmtepomp/ (titel zonder "beste"), / (één keer "Gratis, zonder account")
// en /blog/ (index toont de nieuwe titel en meta).
export const STIJLFIX_PADEN = new Set(["/", "/blog/", "/blog/beste-hybride-warmtepomp/"]);
// Traffic 30-11: quatt-vs-remeha en vaillant-vs-nefit-bosch (kostengidslink + keuzehulp na het snelle antwoord).
// quatt-vs-remeha zat op 26-11 (Groenpand); deze latere bodywijziging gaat voor.
export const TRAFFIC_PADEN = new Set(["/vergelijken/quatt-vs-remeha/", "/vergelijken/vaillant-vs-nefit-bosch/"]);
// Woningpictogrammen 30-11: /warmtepomp-keuzehulp/. Latere bodywijziging dan de Huisassist-lift (24-11).
export const WONING_PADEN = new Set(["/warmtepomp-keuzehulp/"]);
// Sectiepictogrammen 30-11: elke artikelpagina met een h2 (gids, blog, merk, vergelijking, over, privacy).
// Hubs zonder die layout (/blog/, /gidsen/, /merken/, /vergelijken/) en de keuzehulp blijven erbuiten.
export const PICTO_PADEN = new Set([
  '/blog/bodemwarmtepomp-kosten/',
  '/blog/stilste-warmtepomp/',
  '/blog/intergas-warmtepomp/',
  '/blog/nibe-warmtepomp/',
  '/blog/lg-warmtepomp/',
  '/blog/hoe-groot-is-een-warmtepomp/',
  '/blog/weheat-warmtepomp/',
  '/blog/warmtepomp-onderhoud-kosten/',
  '/blog/beste-all-electric-warmtepomp/',
  '/blog/daikin-thermostaat-warmtepomp/',
  '/blog/warmtepomp-zonder-buitenunit/',
  '/blog/cv-ketel-huren-of-kopen/',
  '/blog/huisassist-warmtepomp-offertes/',
  '/blog/remeha-elga-ace/',
  '/blog/warmtepomp-prijzen-per-merk-2027/',
  '/blog/vaillant-hybride-warmtepomp/',
  '/blog/hybride-cv-ketel-kosten/',
  '/blog/dewarmte-warmtepomp-geluid/',
  '/blog/energiecontract-warmtepomp/',
  '/blog/lucht-water-warmtepomp-kosten/',
  "/blog/beste-hybride-warmtepomp/", "/blog/lucht-lucht-warmtepomp-kosten/", "/blog/warmtepomp-huren-of-kopen/",
  "/blog/warmtepomp-offerte-vergelijken/", "/blog/warmtepompboiler-kosten/",
  "/hybride-of-all-electric/", "/hybride-warmtepomp-kosten/", "/is-mijn-huis-geschikt-voor-een-warmtepomp/",
  "/isde-subsidie-warmtepomp-2026/", "/warmtepomp-geluid/", "/warmtepomp-kosten/", "/warmtepomp-terugverdientijd/",
  "/merken/daikin/", "/merken/itho-daalderop/", "/merken/mitsubishi-electric/", "/merken/nefit-bosch/",
  "/merken/panasonic/", "/merken/quatt/", "/merken/remeha/", "/merken/vaillant/",
  "/over/", "/privacy/",
  "/vergelijken/daikin-vs-mitsubishi-electric/", "/vergelijken/quatt-vs-remeha/", "/vergelijken/vaillant-vs-nefit-bosch/",
]);
// CTA-copy 1-12 (push 3-12): zichtbare knoptekst in <main> op deze pagina's.
export const CTA_PADEN = new Set([
  '/', '/blog/',
  '/merken/', '/merken/daikin/', '/merken/itho-daalderop/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/',
  '/merken/panasonic/', '/merken/quatt/', '/merken/remeha/', '/merken/vaillant/',
  '/vergelijken/', '/vergelijken/daikin-vs-mitsubishi-electric/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/vaillant-vs-nefit-bosch/',
  '/gidsen/', '/warmtepomp-kosten/', '/hybride-warmtepomp-kosten/', '/warmtepomp-terugverdientijd/',
  '/isde-subsidie-warmtepomp-2026/', '/hybride-of-all-electric/', '/warmtepomp-geluid/',
  '/is-mijn-huis-geschikt-voor-een-warmtepomp/', '/terugverdientijd-berekenen/',
  '/warmtepomp-keuzehulp/',
]);
// 2-12 (blog lucht-water warmtepomp prijs): nieuwe post, inlinks op /warmtepomp-kosten/ en lucht-lucht, /blog/ en home.
export const LW_PADEN = new Set(['/blog/lucht-water-warmtepomp-kosten/', '/warmtepomp-kosten/', '/blog/lucht-lucht-warmtepomp-kosten/', '/blog/', '/']);
// Golf A (push 2-12, vervroegd van 8-12): title/meta/H1 + prijsblok op twee posts; /blog/ toont de nieuwe titels en meta.
export const GOLFA_PADEN = new Set(['/blog/lucht-lucht-warmtepomp-kosten/', '/blog/beste-hybride-warmtepomp/', '/blog/']);
// 2-12 (vier nieuwe vs-pagina's, actie 8 affiliate-analyse): hub /vergelijken/ (kaarten) en alle 8 merkpagina's (regel "Vergelijkingen:").
export const VS2_PADEN = new Set(['/vergelijken/', '/merken/daikin/', '/merken/itho-daalderop/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/', '/merken/panasonic/', '/merken/quatt/', '/merken/remeha/', '/merken/vaillant/']);
export const VS2_NIEUW = new Set(['/vergelijken/daikin-vs-panasonic/', '/vergelijken/quatt-vs-nefit-bosch/', '/vergelijken/vaillant-vs-daikin/', '/vergelijken/remeha-vs-vaillant/', '/vergelijken/remeha-vs-nefit-bosch/']);
export const PRIJS_PADEN = new Set(["/merken/nefit-bosch/"]);
// Conversie-design + partners eerst (2-12): home, /merken/, /vergelijken/, /over/.
export const DR_PADEN_TEST = new Set(['/', '/merken/', '/vergelijken/', '/over/']);
export const NOOT_PADEN_TEST = new Set(['/hybride-of-all-electric/', '/hybride-warmtepomp-kosten/', '/is-mijn-huis-geschikt-voor-een-warmtepomp/', '/terugverdientijd-berekenen/', '/vergelijken/quatt-vs-remeha/', '/warmtepomp-terugverdientijd/']);
const ISDE27_TEST = new Set(['/blog/beste-hybride-warmtepomp/', '/blog/warmtepomp-huren-of-kopen/', '/blog/warmtepomp-offerte-vergelijken/', '/hybride-warmtepomp-kosten/', '/isde-subsidie-warmtepomp-2026/', '/warmtepomp-kosten/', '/warmtepomp-terugverdientijd/']);
const DEEPLINK_TEST = new Set(['/merken/', '/merken/remeha/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/remeha-vs-nefit-bosch/', '/vergelijken/remeha-vs-vaillant/', '/warmtepomp-keuzehulp/']);
const OFFERTE_TEST = new Set(['/hybride-of-all-electric/', '/merken/daikin/', '/merken/itho-daalderop/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/', '/merken/panasonic/', '/merken/quatt/', '/merken/vaillant/', '/over/']);
const NACHT_WPM_TEST = new Set(['/blog/warmtepompboiler-kosten/']);
const SPONSOR_TEST = new Set(['/blog/dewarmte-warmtepomp-geluid/', '/blog/', '/', '/blog/vaillant-hybride-warmtepomp/', '/blog/hybride-cv-ketel-kosten/', '/merken/vaillant/' /* hybride-pagina's 4-12 */]);
export const ENERGIE5_TEST = new Set(['/blog/energiecontract-warmtepomp/', '/hybride-warmtepomp-kosten/', '/terugverdientijd-berekenen/', '/warmtepomp-terugverdientijd/']);
const STUDIE_TEST = new Set(['/blog/warmtepomp-prijzen-per-merk-2027/', '/blog/', '/']);
const GPKNOP_TEST = new Set(['/merken/', '/merken/remeha/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/remeha-vs-nefit-bosch/', '/vergelijken/remeha-vs-vaillant/']);
// Verbeterplan 6-12 (merk-vs-merk-reeks, prijskolom, kostencluster, vertrouwen): onafhankelijke lijst van pagina's met bodywijziging.
export const VERBETER_TEST = new Set(['/hybride-of-all-electric/', '/isde-subsidie-berekenen/', '/isde-subsidie-warmtepomp-2026/', '/warmtepomp-kosten/', '/warmtepomp-offerte-check/' /* offerteblok korte route 6-12 */, '/', '/privacy/', '/merken/', '/vergelijken/', '/over/', '/blog/', '/hybride-warmtepomp-kosten/', '/blog/beste-hybride-warmtepomp/', '/blog/lucht-lucht-warmtepomp-kosten/', '/blog/warmtepompboiler-kosten/', '/merken/quatt/', '/merken/daikin/', '/merken/mitsubishi-electric/', '/merken/vaillant/', '/merken/nefit-bosch/', '/merken/itho-daalderop/', '/merken/remeha/', '/merken/panasonic/']);
// Auteursnamen 6-12 (Dave): byline met Nederlandse naam i.p.v. redactie, bodywijziging op deze pagina's.
export const AUTEUR_TEST = new Set(['/blog/dewarmte-warmtepomp-geluid/', '/blog/hybride-cv-ketel-kosten/', '/blog/lucht-water-warmtepomp-kosten/', '/blog/vaillant-hybride-warmtepomp/', '/blog/warmtepomp-huren-of-kopen/', '/blog/warmtepomp-offerte-vergelijken/', '/blog/warmtepomp-prijzen-per-merk-2027/', '/is-mijn-huis-geschikt-voor-een-warmtepomp/', '/vergelijken/daikin-vs-mitsubishi-electric/', '/vergelijken/daikin-vs-panasonic/', '/vergelijken/quatt-vs-nefit-bosch/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/remeha-vs-nefit-bosch/', '/vergelijken/remeha-vs-vaillant/', '/vergelijken/vaillant-vs-daikin/', '/vergelijken/vaillant-vs-nefit-bosch/', '/warmtepomp-geluid/', '/warmtepomp-terugverdientijd/']);
export const OFFERTEKNOP_TEST = new Set(['/hybride-warmtepomp-kosten/', '/blog/beste-hybride-warmtepomp/', '/merken/daikin/', '/merken/nefit-bosch/', '/merken/vaillant/', '/blog/lucht-lucht-warmtepomp-kosten/', '/warmtepomp-geluid/', '/merken/mitsubishi-electric/', '/blog/warmtepomp-huren-of-kopen/', '/warmtepomp-terugverdientijd/']); // offerteknop bovenaan 7-12
// Partnerblog Remeha Elga Ace 8-12: nieuwe post + inlink beste-hybride + /blog/ en home.
export const PB8_TEST = new Set(['/blog/remeha-elga-ace/', '/blog/beste-hybride-warmtepomp/', '/blog/', '/']);
// Partnerblog Huisassist 9-12: nieuwe post + inlinks offerte-vergelijken, warmtepomp-kosten + /blog/ en home.
export const PB9_TEST = new Set(['/blog/huisassist-warmtepomp-offertes/', '/blog/warmtepomp-offerte-vergelijken/', '/warmtepomp-kosten/', '/blog/', '/']);
export const ZUSLINK_TEST = new Set(['/blog/cv-ketel-huren-of-kopen/', '/blog/warmtepomp-huren-of-kopen/', '/blog/', '/' /* nachtrun 10-12: post cv-ketel huren of kopen + inlink */, '/vergelijken/vaillant-vs-nefit-bosch/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/remeha-vs-vaillant/', '/blog/beste-hybride-warmtepomp/', '/merken/nefit-bosch/']); // kruislinks zustersites 10-12
// Taalronde 14-12: kleine taalfixes, bodywijziging op home en Remeha-blog.
export const TAAL14_TEST = new Set(['/', '/blog/remeha-elga-ace/', '/blog/lucht-water-warmtepomp-kosten/', '/vergelijken/']);
// Blogs top 4 15-12: post warmtepomp zonder buitenunit + inlink vanaf warmtepomp-geluid + /blog/ en home.
export const BU15_TEST = new Set(['/blog/warmtepomp-zonder-buitenunit/', '/warmtepomp-geluid/', '/blog/', '/']);
// Blogs top 4 18-12: post Daikin thermostaat + inlink /merken/daikin/ + /blog/ en home.
export const TH18_TEST = new Set(['/blog/daikin-thermostaat-warmtepomp/', '/merken/daikin/', '/blog/', '/']);
export const TAAL19_TEST = new Set(['/blog/remeha-elga-ace/']);
export const TAAL20_TEST = new Set(['/blog/vaillant-hybride-warmtepomp/', '/blog/hybride-cv-ketel-kosten/', '/blog/daikin-thermostaat-warmtepomp/', '/merken/vaillant/']);
export const ZOEK20_TEST = new Set(['/merken/daikin/', '/merken/vaillant/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/', '/merken/panasonic/', '/warmtepomp-geluid/', '/warmtepomp-kosten/', '/blog/lucht-lucht-warmtepomp-kosten/']);
export const TAAL21_TEST = new Set(['/merken/nefit-bosch/', '/warmtepomp-keuzehulp/' /* laadt js/lib/merken.js client-side */]);
export const ZOEK21_TEST = new Set(['/vergelijken/daikin-vs-mitsubishi-electric/', '/', '/blog/', '/blog/cv-ketel-huren-of-kopen/', '/hybride-of-all-electric/', '/blog/beste-all-electric-warmtepomp/', '/isde-subsidie-warmtepomp-2026/', '/isde-subsidie-berekenen/']); // + zoekronde 21-12 middag: lease-sectie, blog beste all-electric
export const WV21_TEST = new Set(['/gidsen/', '/warmteverliesberekening/']); // warmteverliesberekening 21-12
export { WVLINK_PADEN as WVLINK_TEST } from '../src/kruislinks-wv.mjs'; // interne links warmteverliesberekening 21-12
import { WVLINK_PADEN as WVL } from '../src/kruislinks-wv.mjs';
export const TAAL22_TEST = new Set(['/warmteverliesberekening/', '/blog/beste-all-electric-warmtepomp/', '/blog/cv-ketel-huren-of-kopen/', '/blog/hybride-cv-ketel-kosten/', '/blog/warmtepomp-prijzen-per-merk-2027/', '/blog/vaillant-hybride-warmtepomp/',
  /* Semrush-ronde 22-12 */ '/', '/blog/', '/gidsen/', '/contact/', '/warmtepomp-geluid/', '/is-mijn-huis-geschikt-voor-een-warmtepomp/', '/blog/warmtepompboiler-kosten/', '/blog/huisassist-warmtepomp-offertes/', '/blog/lucht-water-warmtepomp-kosten/', '/blog/remeha-elga-ace/', '/blog/warmtepomp-huren-of-kopen/', '/blog/warmtepomp-zonder-buitenunit/']); // taalronde 22-12
export const TAAL23_TEST = new Set(['/blog/lucht-water-warmtepomp-kosten/', '/warmteverliesberekening/' /* rapport-koopknop aan 23-12 */]); // taalronde 23-12
export const TAAL24_TEST = new Set(['/warmteverliesberekening/', '/hybride-warmtepomp-kosten/', '/privacy/' /* betaald rapport */]); // taalronde 24-12
export const WV24_TEST = new Set(['/geluidsberekening-warmtepomp/', '/radiator-vermogen-berekenen/', '/koelvermogen-berekenen/', '/warmtepomp-geluid/' /* drie rapporten erbij 24-12 */, '/warmteverliesberekening/', '/gidsen/', '/voorwaarden/', '/privacy/', '/blog/beste-all-electric-warmtepomp/', ...WVL]); // uitkomst geblurd 24-12
export const TAAL25_TEST = new Set(['/radiator-vermogen-berekenen/', '/koelvermogen-berekenen/', '/warmteverliesberekening/', '/', '/blog/', '/blog/warmtepomp-huren-of-kopen/', '/blog/warmtepomp-onderhoud-kosten/' /* blogs top 4 25-12 */]); // taalronde 25-12
export const TAAL26_TEST = new Set(['/blog/warmtepomp-onderhoud-kosten/']); // taalronde 26-12
export const ZOEK26_TEST = new Set(['/warmtepomp-terugverdientijd/', '/blog/lucht-lucht-warmtepomp-kosten/', '/blog/cv-ketel-huren-of-kopen/', '/hybride-warmtepomp-kosten/', '/gidsen/', '/blog/' /* omschrijving en leestijd op de kaarten */]); // zoekronde 26-12
export const NACHT27_TEST = new Set(['/', '/blog/', '/merken/quatt/', '/blog/beste-all-electric-warmtepomp/', '/blog/warmtepomp-prijzen-per-merk-2027/', '/blog/weheat-warmtepomp/']); // nachtrun 27-12: Weheat-pagina + inlinks
export const TAAL27_TEST = new Set(['/blog/warmtepomp-offerte-vergelijken/', '/blog/warmtepompboiler-kosten/', '/blog/cv-ketel-huren-of-kopen/', '/blog/warmtepomp-huren-of-kopen/', '/blog/dewarmte-warmtepomp-geluid/']); // taalronde 27-12
export const TAAL28_TEST = new Set(['/', '/blog/warmtepomp-onderhoud-kosten/', '/warmtepomp-geluid/', '/merken/itho-daalderop/', '/blog/lg-warmtepomp/', '/blog/nibe-warmtepomp/', '/blog/intergas-warmtepomp/', '/blog/hoe-groot-is-een-warmtepomp/', '/merken/daikin/', '/merken/nefit-bosch/', '/merken/remeha/', '/merken/vaillant/', '/vergelijken/daikin-vs-itho-daalderop/', '/vergelijken/daikin-vs-mitsubishi-electric/', '/vergelijken/daikin-vs-nefit-bosch/', '/vergelijken/daikin-vs-panasonic/', '/vergelijken/daikin-vs-remeha/', '/vergelijken/itho-daalderop-vs-nefit-bosch/', '/vergelijken/itho-daalderop-vs-remeha/', '/vergelijken/itho-daalderop-vs-vaillant/', '/vergelijken/mitsubishi-electric-vs-nefit-bosch/', '/vergelijken/mitsubishi-electric-vs-remeha/', '/vergelijken/mitsubishi-electric-vs-vaillant/', '/vergelijken/panasonic-vs-nefit-bosch/', '/vergelijken/panasonic-vs-remeha/', '/vergelijken/panasonic-vs-vaillant/', '/vergelijken/quatt-vs-daikin/', '/vergelijken/quatt-vs-nefit-bosch/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/quatt-vs-vaillant/', '/vergelijken/remeha-vs-nefit-bosch/', '/vergelijken/remeha-vs-vaillant/', '/vergelijken/vaillant-vs-daikin/', '/vergelijken/vaillant-vs-nefit-bosch/']); // taalronde + weekcheck (bronlinks) 28-12
// Verbeterronde 27-12 (maten, geluid horen, vervolgvraag, resultaat per mail, merken, installateurs, Dave).
export const ADVIES27_TEST = (p) => /^\/(merken|vergelijken)\/./.test(p) || ['/merken/', '/warmtepomp-keuzehulp/', '/warmtepomp-offerte-check/', '/warmtepomp-geluid/', '/over/', '/contact/', '/privacy/', '/installateurs/', '/blog/intergas-warmtepomp/', '/blog/nibe-warmtepomp/', '/blog/lg-warmtepomp/', '/blog/hoe-groot-is-een-warmtepomp/'].includes(p);
export const TAAL29_TEST = new Set(['/blog/weheat-warmtepomp/', '/', '/blog/', '/merken/', '/blog/stilste-warmtepomp/' /* blogs top 4 29-12 */]); // taalronde 29-12
export const TAAL31_TEST = new Set(['/blog/beste-hybride-warmtepomp/', '/blog/daikin-thermostaat-warmtepomp/', '/blog/energiecontract-warmtepomp/']); // taalronde 31-12
export const TAAL30_TEST = new Set(['/blog/stilste-warmtepomp/', '/blog/warmtepompboiler-kosten/']); // taalronde 30-12
export const JAAR27_TEST = new Set(['/', '/merken/daikin/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/', '/merken/panasonic/', '/merken/remeha/', '/merken/vaillant/', '/vergelijken/', '/vergelijken/daikin-vs-itho-daalderop/', '/vergelijken/daikin-vs-mitsubishi-electric/', '/vergelijken/daikin-vs-nefit-bosch/', '/vergelijken/daikin-vs-panasonic/', '/vergelijken/daikin-vs-remeha/', '/vergelijken/itho-daalderop-vs-mitsubishi-electric/', '/vergelijken/itho-daalderop-vs-nefit-bosch/', '/vergelijken/itho-daalderop-vs-panasonic/', '/vergelijken/itho-daalderop-vs-remeha/', '/vergelijken/itho-daalderop-vs-vaillant/', '/vergelijken/mitsubishi-electric-vs-nefit-bosch/', '/vergelijken/mitsubishi-electric-vs-panasonic/', '/vergelijken/mitsubishi-electric-vs-remeha/', '/vergelijken/mitsubishi-electric-vs-vaillant/', '/vergelijken/panasonic-vs-nefit-bosch/', '/vergelijken/panasonic-vs-remeha/', '/vergelijken/panasonic-vs-vaillant/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/remeha-vs-nefit-bosch/', '/vergelijken/remeha-vs-vaillant/', '/vergelijken/vaillant-vs-daikin/', '/vergelijken/vaillant-vs-nefit-bosch/', '/warmtepomp-keuzehulp/']);
export const ISDE27B_TEST = new Set(['/vergelijken/daikin-vs-itho-daalderop/', '/vergelijken/itho-daalderop-vs-mitsubishi-electric/', '/vergelijken/itho-daalderop-vs-nefit-bosch/', '/vergelijken/itho-daalderop-vs-panasonic/', '/vergelijken/itho-daalderop-vs-remeha/', '/vergelijken/itho-daalderop-vs-vaillant/' /* Itho Daalderop prijslijst 2027, nachtrun 1-1 */, '/', '/blog/', '/blog/beste-all-electric-warmtepomp/', '/blog/beste-hybride-warmtepomp/', '/blog/cv-ketel-huren-of-kopen/', '/blog/huisassist-warmtepomp-offertes/', '/blog/hybride-cv-ketel-kosten/', '/blog/intergas-warmtepomp/', '/blog/lg-warmtepomp/', '/blog/lucht-lucht-warmtepomp-kosten/', '/blog/lucht-water-warmtepomp-kosten/', '/blog/nibe-warmtepomp/', '/blog/remeha-elga-ace/', '/blog/vaillant-hybride-warmtepomp/', '/blog/warmtepomp-huren-of-kopen/', '/blog/warmtepomp-offerte-vergelijken/', '/blog/warmtepomp-prijzen-per-merk-2027/', '/blog/warmtepomp-zonder-buitenunit/', '/blog/warmtepompboiler-kosten/', '/blog/weheat-warmtepomp/', '/gidsen/', '/hybride-of-all-electric/', '/hybride-warmtepomp-kosten/', '/isde-subsidie-berekenen/', '/isde-subsidie-warmtepomp-2026/', '/merken/', '/merken/daikin/', '/merken/itho-daalderop/', '/merken/mitsubishi-electric/', '/merken/nefit-bosch/', '/merken/panasonic/', '/merken/quatt/', '/merken/remeha/', '/merken/vaillant/', '/terugverdientijd-berekenen/', '/vergelijken/quatt-vs-daikin/', '/vergelijken/quatt-vs-itho-daalderop/', '/vergelijken/quatt-vs-mitsubishi-electric/', '/vergelijken/quatt-vs-nefit-bosch/', '/vergelijken/quatt-vs-panasonic/', '/vergelijken/quatt-vs-remeha/', '/vergelijken/quatt-vs-vaillant/', '/warmtepomp-keuzehulp/', '/warmtepomp-kosten/', '/warmtepomp-offerte-check/', '/warmtepomp-terugverdientijd/']);
export const BLOG0101_TEST = new Set(['/blog/bodemwarmtepomp-kosten/']); // blogs top 4 1-1
export const TAAL0201_TEST = new Set(['/blog/beste-hybride-warmtepomp/', '/blog/bodemwarmtepomp-kosten/', '/is-mijn-huis-geschikt-voor-een-warmtepomp/']); // taalronde 2-1
export const revisieDatum = (pad, vorige) => TAAL0201_TEST.has(pad) ? '2027-01-02' : BLOG0101_TEST.has(pad) ? '2027-01-01' /* blogs top 4 1-1 */ : ISDE27B_TEST.has(pad) ? '2027-01-01' /* ISDE 2027 doorgerekend */ : JAAR27_TEST.has(pad) ? '2026-12-31' /* jaarwissel 2027 */ : TAAL31_TEST.has(pad) ? '2026-12-31' : TAAL30_TEST.has(pad) ? '2026-12-30' : TAAL29_TEST.has(pad) ? '2026-12-29' : TAAL28_TEST.has(pad) ? '2026-12-28' : ADVIES27_TEST(pad) || NACHT27_TEST.has(pad) || TAAL27_TEST.has(pad) ? '2026-12-27' : ZOEK26_TEST.has(pad) || TAAL26_TEST.has(pad) ? '2026-12-26' : TAAL25_TEST.has(pad) ? '2026-12-25' : WV24_TEST.has(pad) ? '2026-12-24' : TAAL24_TEST.has(pad) ? '2026-12-24' /* taalronde 24-12 */ : TAAL23_TEST.has(pad) ? '2026-12-23' /* taalronde 23-12 */ : TAAL22_TEST.has(pad) ? '2026-12-22' /* taalronde 22-12 */ : (WV21_TEST.has(pad) || WVL.has(pad)) ? '2026-12-21' /* warmteverliesberekening 21-12 */ : ZOEK21_TEST.has(pad) ? '2026-12-21' /* zoekronde 21-12 */ : TAAL21_TEST.has(pad) ? '2026-12-21' /* taalronde 21-12 */ : ZOEK20_TEST.has(pad) ? '2026-12-20' /* zoekronde 20-12 */ : TAAL20_TEST.has(pad) ? '2026-12-20' /* taalronde 20-12 */ : TAAL19_TEST.has(pad) ? '2026-12-19' /* taalronde 19-12 */ : TH18_TEST.has(pad) ? '2026-12-18' /* blogs top 4 18-12 */ : BU15_TEST.has(pad) ? '2026-12-15' /* blogs top 4 15-12 */ : pad === '/privacy/' ? '2026-12-13' /* gedragsmeting in privacy 13-12 */ : TAAL14_TEST.has(pad) ? '2026-12-14' /* taalronde 14-12 */ : ZUSLINK_TEST.has(pad) ? '2026-12-10' /* kruislinks zustersites 10-12 */ : PB9_TEST.has(pad) ? '2026-12-09' /* partnerblog Huisassist 9-12 */ : PB8_TEST.has(pad) ? '2026-12-08' /* partnerblog Remeha 8-12 */ : OFFERTEKNOP_TEST.has(pad) ? '2026-12-07' /* offerteknop bovenaan 7-12 */ : AUTEUR_TEST.has(pad) ? '2026-12-06' /* auteursnamen 6-12 */ : VERBETER_TEST.has(pad) ? '2026-12-06' /* verbeterplan 6-12 */ : pad === '/blog/energiecontract-warmtepomp/' ? '2026-12-06' /* energiekaarten één knop 6-12 */ : GPKNOP_TEST.has(pad) ? '2026-12-05' /* Groenpand-knop korter 5-12 */ : pad === '/vergelijken/' ? '2026-12-05' /* logo × logo op vergelijkingskaarten 5-12 */ : (pad === '/privacy/' || pad === '/warmtepomp-offerte-check/') ? '2026-12-05' /* offertecheck met AI 5-12 */ : STUDIE_TEST.has(pad) ? '2026-12-05' /* prijsstudie per merk 5-12 */ : ENERGIE5_TEST.has(pad) ? '2026-12-05' /* energiecontracten DELTA + Essent 5-12 */ : SPONSOR_TEST.has(pad) ? '2026-12-04' /* gesponsord artikel DeWarmte 4-12 */ : NACHT_WPM_TEST.has(pad) ? '2026-12-04' /* nachtrun 4-12: prijslijst-inlinks boilerblog */ : (pad === '/gidsen/' || pad === '/isde-subsidie-berekenen/') ? '2026-12-03' /* ISDE-rekentool 3-12 */ : OFFERTE_TEST.has(pad) ? '2026-12-03' /* offertemodule aan (Slimster) 3-12 */ : DEEPLINK_TEST.has(pad) ? '2026-12-03' /* partnerlinks naar productpagina 3-12 */ : pad === '/terugverdientijd-berekenen/' ? '2026-12-03' /* NextEnergy weg 3-12 */ : (pad === '/blog/energiecontract-warmtepomp/' || pad === '/blog/') ? '2026-12-03' /* partnerblog 3-12 */ : ISDE27_TEST.has(pad) ? '2026-12-03' /* prijzencheck 3-12: ISDE 2027 definitief */ : pad === '/warmtepomp-geluid/' ? '2026-12-03' /* spellingcheck 3-12 */ : (pad === '/privacy/' || pad === '/') ? '2026-12-03' : NOOT_PADEN_TEST.has(pad) ? '2026-12-02' : DR_PADEN_TEST.has(pad) ? '2026-12-02' : PRIJS_PADEN.has(pad) ? "2026-12-02" : (VS2_PADEN.has(pad) || VS2_NIEUW.has(pad)) ? '2026-12-02' : GOLFA_PADEN.has(pad) ? '2026-12-02' : LW_PADEN.has(pad) ? '2026-12-02' : (AEO_GOLF1_PADEN.has(pad) || CTA_PADEN.has(pad)) ? '2026-12-01' : (PICTO_PADEN.has(pad) || WONING_PADEN.has(pad) || TRAFFIC_PADEN.has(pad) || STIJLFIX_PADEN.has(pad) || DAISYCON_PADEN.has(pad)) ? '2026-11-30' : (UPGRADE_PADEN.has(pad) || GROENPAND_PADEN.has(pad)) ? '2026-11-26' : NEUTRAAL_PADEN.has(pad) ? '2026-11-25' : (TRANSPARANTIE_PADEN.has(pad) || HUISASSIST_PADEN.has(pad)) ? '2026-11-24' : STIJL_PADEN.has(pad) ? '2026-11-17' : vorige;
