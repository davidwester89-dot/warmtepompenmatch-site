import { existsSync } from 'node:fs';
// Welk beeld hoort bij welke pagina (zie aankleding.mjs). De eerste regel die past, telt. Beelden: src/assets/img/kop/<naam>.webp en <naam>-k.webp.
// Nieuwe pagina's en blogs krijgen vanzelf een beeld via de woorden in het adres; wil je iets anders, zet dan een regel bovenaan.
// Merken en modellen krijgen de foto van de fabrikant (Dave 28-12: "Veel dezelfde afbeeldingen in de vergelijker. Gebruik fabrikant foto's.").
// Nieuw merk: foto-<adres van de merkpagina>.webp erbij zetten (+ -k), dan staat hij vanzelf op de merkpagina, de kaarten en alle vergelijkingen.
const slug = (pad) => pad.split('/').filter(Boolean).pop();
const foto = (pad) => `foto-${slug(pad)}`;
const TWEEDE = { quatt: 'scene-quatt', remeha: 'foto-remeha-elga', daikin: 'scene-daikin', 'mitsubishi-electric': 'foto-mitsubishi-binnen', vaillant: 'scene-vaillant', 'nefit-bosch': 'scene-nefit-bosch', 'itho-daalderop': 'foto-itho-binnen', panasonic: 'scene-panasonic' };
const paar = (pad, f) => slug(pad).split('-vs-').map(f).join('+');
export const REGELS = [
  [/^\/$/, null],
  [/^\/merken\/[^/]+\/$/, foto], [/-vs-/, (pad) => paar(pad, (m) => `foto-${m}`)],
  [/^\/merken\/$/, 'foto-remeha+foto-quatt+foto-itho-daalderop+foto-daikin'], [/^\/vergelijken\/$/, 'foto-vaillant+foto-nefit-bosch+foto-mitsubishi-electric+foto-panasonic'],
  [/beste-hybride/, 'foto-remeha-elga+foto-quatt'], [/beste-all-electric/, 'foto-mitsubishi-binnen+foto-panasonic'], [/hybride-of-all-electric/, 'foto-remeha-elga+foto-mitsubishi-binnen'],
  [/intergas/, 'foto-intergas'], [/\/lg-/, 'foto-lg'], [/nibe/, 'foto-nibe'], [/weheat/, 'foto-weheat'], [/elga/, 'foto-remeha-elga'], [/vaillant-hybride/, 'scene-vaillant-gevel'],
  [/lucht-water/, 'scene-nefit-bosch'], [/zonder-buitenunit/, 'scene-vaillant-kelder'], [/^\/installateurs\//, 'scene-vaillant-monteur'], [/ketel-huren/, 'ketel'],
  [/^\/blog\/$/, 'blog'], [/^\/gidsen\/$/, 'gidsen'], [/^\/contact\//, 'contact'], [/^\/(privacy|voorwaarden)\//, 'privacy'],
  [/^\/over\//, 'keuze'], [/^\/links\//, 'gidsen'], [/rapport\//, 'warmteverlies'],
  [/warmtepomp-keuzehulp|geschikt/, 'keuze'],
  [/^\/vergelijken\/$/, 'vergelijken'], [/-vs-/, 'versus'], [/hybride-of-all-electric|huren-of-kopen/, 'versus'],
  [/isde|subsidie/, 'subsidie'], [/geluid|stilste/, 'geluid'], [/huisassist|offerte/, 'offerte'], [/installateur/, 'installateur'],
  [/prijzen-per-merk/, 'jaar2027'], [/boiler/, 'boiler'], [/onderhoud/, 'onderhoud'], [/terugverdien/, 'terugverdien'],
  [/warmteverlies/, 'warmteverlies'], [/radiator|thermostaat/, 'radiator'], [/lucht-lucht|airco|koel/, 'airco'],
  [/hoe-groot|zonder-buitenunit|formaat/, 'formaat'], [/energiecontract|stroom/, 'rekenen'], [/ketel|hybride-warmtepomp-kosten/, 'ketel'],
  [/kosten|prijs|prijzen/, 'kosten'], [/beste-/, 'vergelijken'], [/^\/merken\//, 'merk'], [/^\/blog\//, 'merk'], [/^\//, 'merk'],
];
// Groot beeld halverwege een lang artikel (vóór het derde kopje).
export const MIDDEN = [
  [/^\/merken\/[^/]+\/$/, (pad) => TWEEDE[slug(pad)] || 'geluid'], [/-vs-/, (pad) => paar(pad, (m) => TWEEDE[m] || `foto-${m}`)],
  [/beste-hybride/, 'scene-quatt'], [/beste-all-electric/, 'scene-daikin'], [/intergas/, 'scene-intergas'], [/nibe/, 'scene-nibe'], [/weheat/, 'scene-weheat'], [/elga/, 'foto-remeha'],
  [/onderhoud/, 'scene-weheat-monteur'], [/prijzen-per-merk/, 'foto-daikin+foto-nefit-bosch+foto-itho-daalderop'], [/lucht-water/, 'foto-lg'], [/zonder-buitenunit/, 'formaat'], [/^\/warmtepomp-geluid/, 'scene-nibe'],
  [/stilste/, 'scene-nefit-bosch'], [/daikin-thermostaat/, 'scene-daikin'], [/vaillant-hybride/, 'foto-vaillant'],
  [/^\/(vergelijken|privacy|voorwaarden|contact|over|installateurs|offerte|rapport)/, null],
  [/beste-hybride|elga|intergas|vaillant-hybride|hybride/, 'ketel'], [/zonder-buitenunit|hoe-groot/, 'geluid'], [/geluid/, 'formaat'],
  [/prijzen-per-merk|kosten|huren/, 'subsidie'], [/terugverdien|energiecontract/, 'kosten'], [/isde/, 'kosten'], [/thermostaat/, 'rekenen'],
  [/geschikt/, 'radiator'], [/offerte/, 'kosten'], [/^\/merken\//, 'geluid'], [/^\/blog\//, 'installateur'], [/^\//, 'offerte'],
];
export const SLOT = {
  overslaan: /^\/(offerte|rapport|privacy|voorwaarden|links)\/|\/rapport\//,
  beeld: (pad) => (/keuzehulp|hybride-of|geschikt/.test(pad) ? 'merk' : 'keuze'),
  blok: (pad, base) => (/keuzehulp/.test(pad)
    ? { kop: 'Wat kost het bij jou thuis?', zin: 'Vraag gratis offertes aan bij installateurs in jouw buurt en vergelijk ze rustig.', knop: `<a class="btn" href="${base}/offerte/" data-lead="warmtepomp" data-pos="slot">Offertes vergelijken</a>` }
    : { kop: 'Welke warmtepomp past bij jouw huis?', zin: 'Zes vragen en je weet welk type past, wat het kost en hoeveel subsidie je krijgt.', knop: `<a class="btn" href="${base}/warmtepomp-keuzehulp/" data-cta="match">Doe de keuzehulp</a>` }),
};
export const KAART_OVERSLAAN = /^$/; // pagina's waar kaarten geen beeld krijgen
// Extra stap voor deze site: in de merkenlijst en de vergelijkingstabel staat bij elk merk de foto van de fabrikant.
const A = '<!--a-->', Z = '<!--/a-->';
export const EIGEN = {
  na(html, pad, beeld) {
    const plaat = (m, klas) => { const n = `foto-${m}`; return existsSync(`src/assets/img/kop/${n}-k.webp`) ? `${A}<span class="${klas}">${beeld(n, { klein: true })}</span>${Z}` : ''; };
    if (pad === '/merken/') html = html.split(/(?=<li class="pcard)/).map((k) => { const m = k.startsWith('<li class="pcard') && k.match(/<h2><a href="\/merken\/([^/"]+)\//); return m ? k.replace(/^<li[^>]*>/, (t) => t + plaat(m[1], 'pc-foto')) : k; }).join('');
    if (pad === '/vergelijken/') html = html.replace(/<th scope="row">(?=<span class="rowlogo">[\s\S]*?<a href="\/merken\/([^/"]+)\/)/g, (t, m) => t + plaat(m, 'rijfoto'));
    return html;
  },
};
