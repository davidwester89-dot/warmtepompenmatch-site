// Welk beeld hoort bij welke pagina (zie aankleding.mjs). De eerste regel die past, telt. Beelden: src/assets/img/kop/<naam>.webp en <naam>-k.webp.
// Nieuwe pagina's en blogs krijgen vanzelf een beeld via de woorden in het adres; wil je iets anders, zet dan een regel bovenaan.
export const REGELS = [
  [/^\/$/, null],
  [/^\/blog\/$/, 'blog'], [/^\/gidsen\/$/, 'gidsen'], [/^\/contact\//, 'contact'], [/^\/(privacy|voorwaarden)\//, 'privacy'],
  [/^\/over\//, 'keuze'], [/^\/links\//, 'gidsen'], [/rapport\//, 'warmteverlies'],
  [/warmtepomp-keuzehulp|geschikt/, 'keuze'],
  [/^\/vergelijken\/$/, 'vergelijken'], [/-vs-/, 'versus'], [/hybride-of-all-electric|huren-of-kopen/, 'versus'],
  [/isde|subsidie/, 'subsidie'], [/geluid/, 'geluid'], [/huisassist|offerte/, 'offerte'], [/installateur/, 'installateur'],
  [/prijzen-per-merk/, 'jaar2027'], [/boiler/, 'boiler'], [/onderhoud/, 'onderhoud'], [/terugverdien/, 'terugverdien'],
  [/warmteverlies/, 'warmteverlies'], [/radiator|thermostaat/, 'radiator'], [/lucht-lucht|airco|koel/, 'airco'],
  [/hoe-groot|zonder-buitenunit|formaat/, 'formaat'], [/energiecontract|stroom/, 'rekenen'], [/ketel|hybride-warmtepomp-kosten/, 'ketel'],
  [/kosten|prijs|prijzen/, 'kosten'], [/beste-/, 'vergelijken'], [/^\/merken\//, 'merk'], [/^\/blog\//, 'merk'], [/^\//, 'merk'],
];
// Groot beeld halverwege een lang artikel (vóór het derde kopje).
export const MIDDEN = [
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
export const EIGEN = {}; // na(html, pad, beeld): extra stap voor deze site
