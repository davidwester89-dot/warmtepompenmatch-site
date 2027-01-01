// E-CTA-1 golf 1 – WarmtepompenMatch: pagina → betaalde partners (config voor src/e-cta.mjs).
// Bron: PM-partnerkaart /workspace/plannen/e-cta-1/partnerkaart-warmtepompenmatch.md (17-11-2026): geen bevestigde,
// geaccepteerde, betaalde reflink op WPM. Alle 26 kaartpagina's + de nieuwe post /blog/warmtepomp-huren-of-kopen/ (18-11,
// na de sitemap van de kaart) = ALLEEN KEUZEHULP: A en C linken alleen naar /warmtepomp-keuzehulp/ en /vergelijken/.
// Reflinks: één veld per partner. Leeg = geen CTA. Een reflink invullen + de partner op een pagina zetten activeert hem
// zonder copywijziging (pas na acceptatie, PM-kaart en MM/SC). subID: alleen Daisycon ws= (wpm-<slug>-top|eind);
// TradeTracker-notatie onbekend (subid: null zolang open).
import { KEUZEHULP_HREF, KEUZEHULP_KNOP, VERGELIJKER_HREF, VERGELIJKER_KNOP } from './cta-copy.mjs';
import { HUISASSIST_URL, HUISASSIST_TEKST } from './lib/huisassist-cta.js';
import { PTAG } from './parts.mjs';
const KEUZEHULP = { partners: [] };
// 2-12-2026 (analyse affiliate-kliks, Dave 2-12): Huisassist (Daisycon 22344, goedgekeurd, al live in de keuzehulp sinds 19-11)
// ook in blok A/C op de pagina's met offerte-intentie: merken, vergelijkingen, kosten en keuzevragen. Eén betaalde partner is
// genoeg (minBetaald: 1): Huisassist is zelf een offertevergelijker, dus er wordt geen merk voorgetrokken.
// 3-12-2026 (Dave): Slimster (betaalde offertepartner, €20 per netto aanvraag) eerst; knop gaat naar onze eigen offertestap /offerte/.
const OFFERTE = { partners: ['slimster', 'huisassist'] };

export const ECTA = {
  site: 'wpm',
  pmKaart: '/workspace/plannen/e-cta-1/partnerkaart-warmtepompenmatch.md',
  ankerA: 'lead',
  minBetaald: 1,
  knop: { tekst: (p) => p.tekst || `Bekijk ${p.naam}` },
  ptag: PTAG, // 3-12 (Dave): Official Partner-tag + logo per partner in blok A
  ankersC: ['<h2>Veelgestelde vragen</h2>', '<h2>Bronnen</h2>', '<aside class="cta">', '<div class="cta">', '</article>', '<p class="report">'],
  keuzehulp: { href: KEUZEHULP_HREF, tekst: KEUZEHULP_KNOP },
  vergelijker: { href: VERGELIJKER_HREF, tekst: VERGELIJKER_KNOP },
  partners: {
    // Wacht (kaart): geen enkele WPM-link geaccepteerd.
    slimster: { naam: 'Slimster', reflink: '/offerte/', tekst: 'Vergelijk offertes via Slimster', subid: false, intern: true, logo: { src: '/img/partners/slimster.webp', w: 120, h: 20 } }, // eigen offertestap met Slimster-formulier (contract 3-12)
    huisassist: { naam: 'Huisassist', reflink: HUISASSIST_URL, tekst: HUISASSIST_TEKST, logo: { src: '/img/partners/huisassist.webp', w: 120, h: 25 }, subid: { param: 'ws', waarde: '{site}-{slug}-{pos}' } }, // Daisycon 22344, goedgekeurd (MM-OK 19-11)
    adlar: { naam: 'Adlår', reflink: '', subid: null }, // TradeTracker 39211, onder beoordeling
    groenpand: { naam: 'Groenpand', reflink: '', subid: null }, // TradeTracker 40779, onder beoordeling
    quatt: { naam: 'Quatt', reflink: '', subid: false }, // direct, aangevraagd
  },
  pages: {
    '/merken/': OFFERTE,
    '/merken/quatt/': OFFERTE,
    '/merken/daikin/': OFFERTE,
    '/merken/mitsubishi-electric/': OFFERTE,
    '/merken/vaillant/': OFFERTE,
    '/merken/nefit-bosch/': OFFERTE,
    '/merken/itho-daalderop/': KEUZEHULP, // Itho blijft neutraal (upgrade 26-11)
    '/merken/remeha/': KEUZEHULP, // Remeha heeft al de Groenpand-offerteknop (19-11)
    '/merken/panasonic/': OFFERTE,
    '/vergelijken/': OFFERTE,
    '/vergelijken/quatt-vs-remeha/': OFFERTE,
    '/vergelijken/daikin-vs-mitsubishi-electric/': OFFERTE,
    '/vergelijken/vaillant-vs-nefit-bosch/': OFFERTE,
    '/vergelijken/daikin-vs-panasonic/': OFFERTE, // nieuw 2-12 (actie 8)
    '/vergelijken/quatt-vs-nefit-bosch/': OFFERTE, // nieuw 2-12 (actie 8)
    '/vergelijken/vaillant-vs-daikin/': OFFERTE, // nieuw 2-12 (actie 8)
    '/vergelijken/remeha-vs-vaillant/': OFFERTE, // nieuw 2-12 (actie 8)
    '/vergelijken/remeha-vs-nefit-bosch/': OFFERTE, // nieuw 2-12 (plan verkeer)
    '/vergelijken/daikin-vs-nefit-bosch/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/daikin-vs-remeha/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/quatt-vs-vaillant/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/quatt-vs-daikin/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/itho-daalderop-vs-remeha/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/itho-daalderop-vs-nefit-bosch/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/itho-daalderop-vs-vaillant/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/mitsubishi-electric-vs-panasonic/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/mitsubishi-electric-vs-vaillant/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/mitsubishi-electric-vs-nefit-bosch/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/panasonic-vs-vaillant/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/quatt-vs-itho-daalderop/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/daikin-vs-itho-daalderop/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/mitsubishi-electric-vs-remeha/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/panasonic-vs-remeha/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/panasonic-vs-nefit-bosch/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/quatt-vs-mitsubishi-electric/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/quatt-vs-panasonic/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/itho-daalderop-vs-mitsubishi-electric/': OFFERTE, // reeks compleet 6-12
    '/vergelijken/itho-daalderop-vs-panasonic/': OFFERTE, // reeks compleet 6-12
    '/gidsen/': KEUZEHULP,
    '/warmtepomp-kosten/': OFFERTE,
    '/hybride-warmtepomp-kosten/': OFFERTE,
    '/warmtepomp-terugverdientijd/': OFFERTE,
    '/isde-subsidie-warmtepomp-2026/': OFFERTE,
    '/hybride-of-all-electric/': OFFERTE,
    '/warmtepomp-geluid/': KEUZEHULP,
    '/is-mijn-huis-geschikt-voor-een-warmtepomp/': OFFERTE,
    '/blog/': KEUZEHULP,
    '/blog/warmtepompboiler-kosten/': KEUZEHULP,
    '/blog/lucht-lucht-warmtepomp-kosten/': KEUZEHULP,
    '/blog/beste-hybride-warmtepomp/': OFFERTE,
    '/blog/warmtepomp-offerte-vergelijken/': OFFERTE,
    '/blog/warmtepomp-huren-of-kopen/': OFFERTE, // niet op de kaart (post 18-11); Huisassist sinds 2-12
    '/blog/lucht-water-warmtepomp-kosten/': OFFERTE,
    '/blog/dewarmte-warmtepomp-geluid/': KEUZEHULP, // gesponsord artikel DeWarmte 4-12: alleen keuzehulp, geen partnerknoppen
    '/warmtepomp-offerte-check/': OFFERTE, // offertecheck met AI 5-12 (Slimster bovenaan)
    '/blog/warmtepomp-prijzen-per-merk-2027/': OFFERTE, // prijsstudie per merk 5-12 (linkasset, Slimster bovenaan)
    '/blog/vaillant-hybride-warmtepomp/': OFFERTE, // hybride-pagina's 4-12 (GSC: 'vaillant hybride warmtepomp')
    '/blog/hybride-cv-ketel-kosten/': OFFERTE, // hybride-pagina's 4-12 (GSC: 'hybride cv ketel kosten')
    '/blog/daikin-thermostaat-warmtepomp/': OFFERTE, // blogs top 4 18-12 (GSC: 'daikin thermostaat warmtepomp' pos ~10 op /merken/daikin/)
    '/blog/intergas-warmtepomp/': OFFERTE, // merken 27-12 ('intergas warmtepomp' en 'intergas xtend' >1000 Easy)
    '/blog/nibe-warmtepomp/': OFFERTE, // merken 27-12 ('nibe warmtepomp' >1000 Easy)
    '/blog/lg-warmtepomp/': OFFERTE, // merken 27-12 ('lg warmtepomp' en 'lg therma v' >100)
    '/blog/hoe-groot-is-een-warmtepomp/': OFFERTE, // maten 27-12 ('hoe groot is een warmtepomp', 'afmeting warmtepomp buitenunit' >100)
    '/blog/weheat-warmtepomp/': OFFERTE, // nachtrun 27-12 ('weheat warmtepomp' >1000 Easy, GSC 'weheat vs vaillant/quatt' pos 18-26 zonder eigen pagina)
    '/blog/bodemwarmtepomp-kosten/': OFFERTE, // blogs top 4 1-1 (GSC 'bodem warmtepomp prijs' pos 93,8 + 'kosten warmtepomp bodem' 93,2, geen eigen pagina)
    '/blog/stilste-warmtepomp/': OFFERTE, // blogs top 4 29-12 ('stilste warmtepomp' >100 Easy, GSC pos 5,2 op /merken/ zonder eigen pagina)
    '/blog/warmtepomp-onderhoud-kosten/': OFFERTE, // blogs top 4 25-12 ('warmtepomp onderhoud kosten', geen eigen pagina)
    '/blog/beste-all-electric-warmtepomp/': OFFERTE, // zoekronde 21-12 (GSC: 'beste all electric warmtepomp (2026)', 'beste all-electric ready warmtepomp' ~100 vert./90d zonder eigen pagina)
    '/blog/warmtepomp-zonder-buitenunit/': OFFERTE, // blogs top 4 15-12 (GSC: 'warmtepomp zonder buitenunit (kosten)', 'nefit hybride zonder buitenunit' zonder eigen pagina)
    '/blog/cv-ketel-huren-of-kopen/': OFFERTE, // nachtrun 10-12 (GSC: 'cv ketel huren of kopen' ~300 vert./90d zonder eigen pagina)
    '/blog/huisassist-warmtepomp-offertes/': KEUZEHULP, // partnerblog Huisassist 9-12 (Huisassist-knoppen in de tekst)
    '/blog/remeha-elga-ace/': KEUZEHULP, // partnerblog Groenpand 8-12 (Remeha-knoppen in de tekst)
    '/blog/energiecontract-warmtepomp/': KEUZEHULP, // partnerblog 3-12 (energiecontract-partners in de tekst) // post 2-12, niet op de kaart; Huisassist sinds 2-12
  },
};
