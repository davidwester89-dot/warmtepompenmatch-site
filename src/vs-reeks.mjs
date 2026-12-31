// Merk-vs-merk-reeks, afronding (plan 6-12-2026, taak 1): de 20 ontbrekende paren van de 8 merken.
// Alleen feiten die al met bron in src/lib/merken.js en de merkpagina's staan (UPGRADE-prijslijsten Remeha, Nefit Bosch, Itho Daalderop;
// Vaillant-richtprijs; Quatt-prijzen). Geen nieuwe bedragen of specificaties. Prijzen altijd met het vaste label van hun basis.
// Volgorde = prioriteit uit het plan (cv-merken onderling eerst).
export const VS3_UPD = '2026-12-06';

// Vaste prijslabels (taak 2): elk bedrag krijgt de basis waarop het merk of de bron het noemt.
export const LBL = {
  lijst: 'bruto lijstprijs, excl. btw en installatie',
  quatt: 'vaste prijs incl. basisinstallatie, na ISDE 2027',
  mc: 'gemiddelde incl. installatie en btw, vóór ISDE',
  richt: 'richtprijs van het merk, incl. installatie, vóór ISDE',
};
export const NIET_VERGELIJKBAAR = 'De bedragen hebben per merk een andere basis en zijn daardoor niet één-op-één vergelijkbaar.';

// Eén regel per merk per rij. Alleen wat het merk zelf noemt; anders "Niet vermeld".
const F = {
  quatt: { hybride: 'Hybrid Single (7 kW) en Duo (14 kW)', ae: 'Quatt All-Electric', propaan: 'Quatt Hybrid (propaan)', bodem: 'Niet vermeld', ll: 'Niet vermeld', koelen: 'Met de add-on Chill, via de radiatoren', app: 'Quatt-app', prijs: `Hybrid Single € 5.289, Duo € 7.079 (${LBL.quatt})`, garantie: '2 jaar product, 1 jaar installatie', kopen: 'Direct bij Quatt, eigen monteurs' },
  daikin: { hybride: 'Ja, naast je cv-ketel', ae: 'Lucht-waterwarmtepompen', propaan: 'Altherma 4 H (R-290)', bodem: 'Altherma 3 GEO', ll: 'Airconditioners', koelen: 'Ja', app: 'Onecta', prijs: 'Geen consumentenprijs op de eigen site', garantie: 'Tot 5 jaar na registratie (Stand By Me)', kopen: 'Via een installateur' },
  mitsubishi: { hybride: 'Ecodan hybride, All-Electric Ready', ae: 'Ecodan lucht-water', propaan: 'Ecodan monoblock (R290)', bodem: 'Niet vermeld', ll: 'Airconditioners', koelen: 'Ja, de Ecodan', app: 'MELCloud Home', prijs: 'Geen consumentenprijs op de eigen site', garantie: '3 jaar op onderdelen, via de installateur', kopen: 'Via een installateur (Comfort Coach helpt zoeken)' },
  vaillant: { hybride: 'Hybride systemen (warmtepomp met cv-ketel)', ae: 'aroTHERM plus, 3 tot 12 kW', propaan: 'aroTHERM plus (R290)', bodem: 'geoCOMPACT exclusive (R290)', ll: 'Airconditioning', koelen: 'Ja, de aroTHERM plus', app: 'myVAILLANT', prijs: `Lucht-water € 10.000 tot € 20.000 (${LBL.richt})`, garantie: '2 jaar, plus 3 jaar als de installateur die aanvraagt', kopen: 'Via een installateur' },
  nefitbosch: { hybride: 'Compress 5800i AW en 2000 AWF', ae: 'Compress 5800i AW, 3800i AW en 2000 AWF', propaan: 'Compress 5800i AW (R290)', bodem: 'Compress 7000 LW; 7801i LW(M) eind 2026', ll: 'Airconditioning', koelen: 'Ja, alle all-electric modellen', app: 'HomeCom Easy', prijs: `Compress 5800i AW hybride Box 4 kW € 7.796 (${LBL.lijst})`, garantie: '7 jaar op onderdelen bij inbedrijfname door Nefit Bosch', kopen: 'Via een installateur' },
  itho: { hybride: 'Amber als hybride', ae: 'Amber als all-electric (6,5, 9,5 en 12 kW)', propaan: 'Amber (R290)', bodem: 'Bodemwarmtepompen, gemaakt in Tiel', ll: 'Niet vermeld', koelen: 'Ja, de Amber', app: 'Niet vermeld', prijs: `Amber 65 € 4.750, Amber 120 € 6.450 (${LBL.lijst})`, garantie: 'Vijf jaar na registratie', kopen: 'Via een installateur' },
  remeha: { hybride: 'Elga Ace (R32) en Confida (propaan)', ae: 'Mercuria Ace en Confida', propaan: 'Confida (R290)', bodem: 'Niet vermeld', ll: 'Niet vermeld', koelen: 'Ja, de all-electric modellen', app: 'Remeha Home-app', prijs: `Elga Ace hybride 4 kW € 3.154 (${LBL.lijst})`, garantie: '2 jaar; tot 10 jaar met een betaald garantieplan via de installateur', kopen: 'Via een installateur' },
  panasonic: { hybride: 'Niet vermeld', ae: 'Aquarea L-serie, water tot 75 °C', propaan: 'Aquarea L-serie (R290)', bodem: 'Niet vermeld', ll: 'Airconditioners', koelen: 'Ja', app: 'Bediening via app', prijs: 'Geen consumentenprijs op de eigen site', garantie: '2 jaar; 5 jaar via een Panasonic PRO Partner', kopen: 'Via een installateur' },
};
const RIJEN = [['hybride', 'Hybride'], ['ae', 'All-electric'], ['propaan', 'Propaan (R290)'], ['bodem', 'Bodem'], ['ll', 'Lucht-lucht (airco)'], ['koelen', 'Koelen'], ['app', 'App'], ['prijs', 'Prijs'], ['garantie', 'Garantie'], ['kopen', 'Kopen']];
export const rijen = (a, b) => RIJEN.map(([k, l]) => [l, F[a][k], F[b][k]]);

// Antwoordzinnen per merk voor de FAQ (zelfde feiten als hierboven).
const PRIJS = {
  quatt: `Quatt noemt vaste prijzen: Hybrid Single (7 kW) € 5.289 en Hybrid Duo (14 kW) € 7.079 (${LBL.quatt}; na ISDE 2026 was dat € 4.449 en € 5.399).`,
  daikin: 'Daikin noemt geen consumentenprijzen; de prijs staat in de offerte van je installateur.',
  mitsubishi: 'Mitsubishi Electric noemt geen consumentenprijzen; de prijs staat in de offerte van je installateur.',
  panasonic: 'Panasonic noemt geen consumentenprijzen; de prijs staat in de offerte van je installateur.',
  vaillant: `Vaillant noemt geen prijs per model, wel een richtprijs voor een lucht-waterwarmtepomp: € 10.000 tot € 20.000 (${LBL.richt}).`,
  nefitbosch: `In de materiaallijsten van Nefit Bosch (prijspeil 1 januari 2027) kost een Compress 5800i AW hybride Box van 4 kW € 7.796 en een Compress 5800i AW Tower all-electric van 7 kW € 11.412 (${LBL.lijst}).`,
  itho: `In de prijslijst van Itho Daalderop per 1 januari 2026 kost de Amber € 4.750 (6,5 kW), € 5.450 (9,5 kW) of € 6.450 (12 kW) (${LBL.lijst}).`,
  remeha: `In de product-prijslijst 2027 van Remeha kost een Elga Ace hybride van 4 kW € 3.154 en een Confida 40E all-electric (propaan) van 4 kW € 4.834 (${LBL.lijst}).`,
};
const MET_BEDRAG = new Set(['quatt', 'vaillant', 'nefitbosch', 'itho', 'remeha']);
const GARANTIE = {
  quatt: 'Quatt geeft standaard 2 jaar productgarantie en 1 jaar installatiegarantie.',
  daikin: 'Daikin geeft tot 5 jaar garantie als je de warmtepomp registreert (Stand By Me).',
  mitsubishi: 'Mitsubishi Electric geeft 3 jaar fabrieksgarantie op onderdelen, via de installateur.',
  vaillant: 'Vaillant geeft 2 jaar garantie, plus 3 jaar extra als de installateur die aanvraagt.',
  nefitbosch: 'Nefit Bosch geeft 7 jaar garantie op onderdelen als Nefit Bosch de inbedrijfname doet.',
  itho: 'Itho Daalderop geeft vijf jaar garantie na registratie.',
  remeha: 'Remeha geeft standaard 2 jaar; via de installateur kun je tegen betaling verlengen tot 10 jaar.',
  panasonic: 'Panasonic geeft standaard 2 jaar, en 5 jaar als een Panasonic PRO Partner de installatie doet.',
};
const PROPAAN = {
  quatt: 'Quatt Hybrid werkt met propaan.',
  daikin: 'Bij Daikin werkt de Altherma 4 H met propaan (R-290).',
  mitsubishi: 'Bij Mitsubishi Electric werkt de Ecodan-monoblock met propaan (R290).',
  vaillant: 'Bij Vaillant werken de aroTHERM plus en de bodemwarmtepomp geoCOMPACT exclusive met propaan.',
  nefitbosch: 'Bij Nefit Bosch werkt de Compress 5800i AW met propaan.',
  itho: 'De Amber van Itho Daalderop werkt met propaan (R290).',
  remeha: 'Bij Remeha werkt de Confida met propaan (R290); de Elga Ace werkt met R32.',
  panasonic: 'De Aquarea L-serie van Panasonic werkt met propaan (R290).',
};
const MC = 'Gemiddeld kost een hybride warmtepomp € 6.200 en een all-electric lucht-waterwarmtepomp € 12.000 (gemiddelde incl. installatie en btw, vóór ISDE; Milieu Centraal).';

export function standaardFaq(a, b, M, verschil) {
  const n = (id) => M[id].naam;
  const beide = MET_BEDRAG.has(a) && MET_BEDRAG.has(b);
  return [
    [`Wat is het verschil tussen ${n(a)} en ${n(b)}?`, verschil],
    [`Wat kost een ${n(a)} of ${n(b)} warmtepomp?`, `${PRIJS[a]} ${PRIJS[b]} ${beide ? NIET_VERGELIJKBAAR + ' ' : ''}${MC} Zie <a href="/warmtepomp-kosten/">wat een warmtepomp kost</a>.`],
    [`Hoe zit het met de garantie bij ${n(a)} en ${n(b)}?`, `${GARANTIE[a]} ${GARANTIE[b]}`],
    [`Werken ${n(a)} en ${n(b)} met propaan?`, `Ja. ${PROPAAN[a]} ${PROPAAN[b]}`],
  ];
}

// Per paar: intro (antwoord direct onder de H1: voor wie A, voor wie B), keuzelijsten, verschilzin (FAQ) en kaarttekst.
// a/b in de volgorde van de slug.
export const VS3 = [
  { slug: 'daikin-vs-nefit-bosch', a: 'daikin', b: 'nefitbosch', kaart: 'Twee merken met elk type: registratiegarantie of 7 jaar onderdelen.',
    intro: 'Daikin en Nefit Bosch leveren allebei hybride, all-electric, bodem en airco, en je koopt bij beide via een installateur. Kies Daikin als je zelf tot 5 jaar garantie wilt regelen door te registreren. Kies Nefit Bosch als je al een Nefit-ketel hebt of 7 jaar onderdelengarantie wilt met inbedrijfname door het merk.',
    kiesA: ['je zelf tot 5 jaar garantie wilt regelen door de warmtepomp te registreren', 'je installateur al met Daikin werkt', 'je de Onecta-app wilt gebruiken'],
    kiesB: ['je al een cv-ketel van Nefit Bosch hebt (die zijn allemaal geschikt voor hybride)', 'je 7 jaar garantie op onderdelen wilt, met inbedrijfname door Nefit Bosch', 'je vooraf een lijstprijs wilt zien (materiaallijsten voor installateurs)'],
    verschil: 'Het aanbod is vergelijkbaar: beide hebben hybride, all-electric, bodem en airco, met propaan in de lucht-waterwarmtepomp. Het verschil zit in de garantie en de prijsinformatie. Daikin geeft tot 5 jaar na registratie, Nefit Bosch 7 jaar op onderdelen bij inbedrijfname door het merk. Nefit Bosch publiceert materiaallijsten met bruto prijzen, Daikin niet.' },
  { slug: 'daikin-vs-remeha', a: 'daikin', b: 'remeha', kaart: 'Breedste aanbod of een prijslijst met hybrides.',
    intro: 'Daikin heeft het breedste aanbod: hybride, all-electric, bodem en airco. Remeha heeft hybride en all-electric met propaan en publiceert een prijslijst. Kies Daikin als je ook een bodemwarmtepomp of airco wilt overwegen. Kies Remeha als je al een Remeha-ketel hebt of vooraf lijstprijzen wilt zien.',
    kiesA: ['je ook een bodemwarmtepomp wilt overwegen', 'je naast de warmtepomp een airco (lucht-lucht) van hetzelfde merk wilt', 'je zelf tot 5 jaar garantie wilt regelen door te registreren'],
    kiesB: ['je al een Remeha-ketel hebt', 'je vooraf lijstprijzen wilt zien (Elga Ace hybride 4 kW € 3.154, bruto)', 'je de garantie tegen betaling wilt verlengen tot 10 jaar'],
    verschil: 'Daikin levert hybride, all-electric, bodem en airco; Remeha alleen hybride en all-electric. Remeha publiceert een product-prijslijst, Daikin noemt geen prijzen. Daikin geeft tot 5 jaar garantie na registratie; Remeha geeft 2 jaar, met een betaald plan tot 10 jaar.' },
  { slug: 'quatt-vs-vaillant', a: 'quatt', b: 'vaillant', kaart: 'Vaste prijs met eigen monteurs of een breed aanbod via de installateur.',
    intro: 'Quatt verkoopt en installeert zelf, met vaste prijzen op de site. Vaillant verkoopt via installateurs en heeft ook een bodemwarmtepomp en airco. Kies Quatt als je vooraf een vaste prijs wilt, inclusief installatie. Kies Vaillant als je met je eigen installateur werkt of een bodemwarmtepomp overweegt.',
    kiesA: ['je vooraf een vaste prijs wilt, inclusief basisinstallatie', 'je de subsidieaanvraag uit handen wilt geven', 'je één partij wilt voor de warmtepomp en de installatie'],
    kiesB: ['je met je eigen installateur werkt', 'je een bodemwarmtepomp of airco van hetzelfde merk wilt', 'je een all-electric zoekt in vermogens van 3 tot 12 kW'],
    verschil: 'Quatt verkoopt en installeert zelf, met vaste prijzen. Vaillant verkoopt via installateurs en noemt alleen een richtprijs. Vaillant heeft ook bodem en airco; Quatt niet. Vaillant geeft 2 jaar garantie plus 3 jaar via de installateur, Quatt 2 jaar product en 1 jaar installatie.' },
  { slug: 'quatt-vs-daikin', a: 'quatt', b: 'daikin', kaart: 'Vaste prijs of het breedste aanbod via de installateur.',
    intro: 'Quatt verkoopt hybride en all-electric met vaste prijzen en eigen monteurs. Daikin heeft het breedste aanbod en verkoopt via installateurs. Kies Quatt als je één partij en een vaste prijs wilt. Kies Daikin als je ook bodem of airco overweegt, of tot 5 jaar garantie wilt na registratie.',
    kiesA: ['je vooraf een vaste prijs wilt, inclusief basisinstallatie', 'je de subsidieaanvraag uit handen wilt geven', 'je later van hybride naar all-electric wilt (Duo is All-Electric Ready)'],
    kiesB: ['je ook een bodemwarmtepomp of airco wilt overwegen', 'je zelf tot 5 jaar garantie wilt regelen door te registreren', 'je installateur al met Daikin werkt'],
    verschil: 'Quatt heeft hybride en all-electric, met vaste prijzen en eigen monteurs. Daikin heeft hybride, all-electric, bodem en airco, en verkoopt via installateurs zonder prijzen op de site. Koelen kan bij Daikin met de warmtepomp zelf, bij Quatt met de add-on Chill via de radiatoren.' },
  { slug: 'itho-daalderop-vs-remeha', a: 'itho', b: 'remeha', kaart: 'Twee merken met een prijslijst: Nederlandse Amber of Elga Ace.',
    intro: 'Itho Daalderop en Remeha publiceren allebei een prijslijst en verkopen via installateurs. Kies Itho Daalderop als je een Nederlands merk zoekt met ook een bodemwarmtepomp. Kies Remeha als je al een Remeha-ketel hebt, de laagste lijstprijs voor een hybride zoekt of een app wilt.',
    kiesA: ['je een Nederlands merk zoekt (Amber, bodemwarmtepompen gemaakt in Tiel)', 'je ook een bodemwarmtepomp wilt overwegen', 'je één monoblock wilt die hybride of all-electric kan'],
    kiesB: ['je al een Remeha-ketel hebt', 'je de laagste lijstprijs zoekt voor een hybride (Elga Ace 4 kW € 3.154, bruto)', 'je de warmtepomp met een app wilt bedienen'],
    verschil: 'Allebei hebben ze hybride en all-electric met propaan. Itho Daalderop heeft daarnaast bodemwarmtepompen. Remeha heeft een app; Itho Daalderop noemt er geen op de consumentensite. In de lijstprijzen is de Remeha Elga Ace hybride lager, maar die werkt met R32 in plaats van propaan.' },
  { slug: 'itho-daalderop-vs-nefit-bosch', a: 'itho', b: 'nefitbosch', kaart: 'Nederlandse Amber of een breed aanbod met 7 jaar onderdelengarantie.',
    intro: 'Itho Daalderop en Nefit Bosch hebben allebei lucht-water met propaan en een bodemwarmtepomp. Kies Itho Daalderop als je een Nederlands merk zoekt met een eenvoudige lijn (Amber in drie vermogens). Kies Nefit Bosch als je al een Nefit-ketel hebt, ook airco wilt of 7 jaar onderdelengarantie belangrijk vindt.',
    kiesA: ['je een Nederlands merk zoekt (gemaakt in Tiel)', 'je vijf jaar garantie wilt door te registreren', 'je één monoblock wilt die hybride of all-electric kan'],
    kiesB: ['je al een cv-ketel van Nefit Bosch hebt', 'je 7 jaar garantie op onderdelen wilt, met inbedrijfname door Nefit Bosch', 'je ook een airco (lucht-lucht) van hetzelfde merk wilt'],
    verschil: 'Beide hebben hybride, all-electric en bodem met propaan in de lucht-waterwarmtepomp. Nefit Bosch heeft meer lijnen, airco en een app. Itho Daalderop geeft vijf jaar garantie na registratie, Nefit Bosch 7 jaar op onderdelen bij inbedrijfname door het merk.' },
  { slug: 'itho-daalderop-vs-vaillant', a: 'itho', b: 'vaillant', kaart: 'Nederlandse Amber of de stille aroTHERM plus.',
    intro: 'Itho Daalderop en Vaillant hebben allebei een propaanwarmtepomp voor hybride en all-electric, en een bodemwarmtepomp. Kies Itho Daalderop als je een Nederlands merk wilt met lijstprijzen. Kies Vaillant als je een stille buitenunit zoekt (27,5 dB(A) op 3 meter) of ook airco wilt.',
    kiesA: ['je een Nederlands merk zoekt (gemaakt in Tiel)', 'je vooraf lijstprijzen wilt zien (Amber vanaf € 4.750, bruto)', 'je vijf jaar garantie wilt door te registreren'],
    kiesB: ['je een stille buitenunit zoekt (27,5 dB(A) op 3 meter)', 'je ook een airco van hetzelfde merk wilt', 'je de warmtepomp met een app wilt bedienen (myVAILLANT)'],
    verschil: 'Beide hebben hybride, all-electric en bodem met propaan. Vaillant heeft ook airco en een app, en noemt een geluidswaarde van 27,5 dB(A) op 3 meter. Itho Daalderop publiceert lijstprijzen per model; Vaillant alleen een richtprijs.' },
  { slug: 'mitsubishi-electric-vs-panasonic', a: 'mitsubishi', b: 'panasonic', kaart: 'Twee Japanse merken: hybride mogelijk of water tot 75 °C.',
    intro: 'Mitsubishi Electric en Panasonic zijn twee Japanse merken met lucht-water en airco, die je via een installateur koopt. Kies Mitsubishi Electric als je wilt beginnen met een hybride die later all-electric kan. Kies Panasonic als je meteen all-electric wilt en water tot 75 °C nodig hebt.',
    kiesA: ['je wilt beginnen met een hybride (Ecodan, All-Electric Ready)', 'je hulp wilt bij het vinden van een installateur (Comfort Coach)', 'je 3 jaar fabrieksgarantie op onderdelen wilt'],
    kiesB: ['je meteen all-electric wilt en water tot 75 °C nodig hebt', 'je installateur Panasonic PRO Partner is (dan 5 jaar garantie)'],
    verschil: 'Mitsubishi Electric heeft een hybride Ecodan; Panasonic noemt geen hybride op de consumentensite. De Aquarea L-serie levert water tot 75 °C. Beide hebben airco, propaan en een app, en geen bodemwarmtepomp op de consumentensite.' },
  { slug: 'mitsubishi-electric-vs-vaillant', a: 'mitsubishi', b: 'vaillant', kaart: 'Ecodan met Comfort Coach of aroTHERM plus met bodemoptie.',
    intro: 'Mitsubishi Electric en Vaillant hebben allebei hybride, all-electric met propaan en airco. Kies Mitsubishi Electric als je 3 jaar onderdelengarantie wilt of hulp bij het vinden van een installateur. Kies Vaillant als je ook een bodemwarmtepomp overweegt of vooraf een richtprijs wilt zien.',
    kiesA: ['je hulp wilt bij het vinden van een installateur (Comfort Coach)', 'je een hybride wilt die later all-electric kan', 'je naast de warmtepomp ook een airco van hetzelfde merk wilt'],
    kiesB: ['je ook een bodemwarmtepomp wilt overwegen', 'je een stille buitenunit zoekt (27,5 dB(A) op 3 meter)', 'je vooraf een richtprijs van het merk wilt zien'],
    verschil: 'Vaillant heeft een bodemwarmtepomp; Mitsubishi Electric noemt er geen op de consumentensite. Vaillant noemt een richtprijs en een geluidswaarde, Mitsubishi Electric niet. Mitsubishi Electric geeft 3 jaar op onderdelen; Vaillant 2 jaar plus 3 jaar via de installateur.' },
  { slug: 'mitsubishi-electric-vs-nefit-bosch', a: 'mitsubishi', b: 'nefitbosch', kaart: 'Ecodan of Compress 5800i AW: garantie en bodem verschillen.',
    intro: 'Mitsubishi Electric en Nefit Bosch hebben allebei hybride, all-electric met propaan en airco. Kies Mitsubishi Electric als je hulp wilt bij het vinden van een installateur. Kies Nefit Bosch als je al een Nefit-ketel hebt, een bodemwarmtepomp overweegt of 7 jaar onderdelengarantie wilt.',
    kiesA: ['je hulp wilt bij het vinden van een installateur (Comfort Coach)', 'je 3 jaar fabrieksgarantie op onderdelen wilt', 'je installateur al met Mitsubishi Electric werkt'],
    kiesB: ['je al een cv-ketel van Nefit Bosch hebt', 'je 7 jaar garantie op onderdelen wilt, met inbedrijfname door Nefit Bosch', 'je ook een bodemwarmtepomp wilt overwegen'],
    verschil: 'Nefit Bosch heeft ook bodemwarmtepompen en publiceert materiaallijsten met bruto prijzen; Mitsubishi Electric niet. Beide hybrides kunnen later all-electric. Mitsubishi Electric geeft 3 jaar op onderdelen, Nefit Bosch 7 jaar bij inbedrijfname door het merk.' },
  { slug: 'panasonic-vs-vaillant', a: 'panasonic', b: 'vaillant', kaart: 'Water tot 75 °C of een breed aanbod met bodemoptie.',
    intro: 'Panasonic richt zich op all-electric lucht-water (Aquarea L-serie, water tot 75 °C) en airco. Vaillant heeft daarnaast hybride en bodem. Kies Panasonic als je meteen all-electric wilt en hoge watertemperaturen nodig hebt. Kies Vaillant als je met een hybride wilt beginnen of een bodemwarmtepomp overweegt.',
    kiesA: ['je meteen all-electric wilt en water tot 75 °C nodig hebt', 'je installateur Panasonic PRO Partner is (dan 5 jaar garantie)'],
    kiesB: ['je wilt beginnen met een hybride naast je cv-ketel', 'je ook een bodemwarmtepomp wilt overwegen', 'je vooraf een richtprijs van het merk wilt zien'],
    verschil: 'Vaillant heeft hybride, all-electric, bodem en airco; Panasonic noemt op de consumentensite lucht-water en airco. De Aquarea L-serie levert water tot 75 °C. Beide geven 2 jaar standaardgarantie, met een verlenging via de installateur.' },
  { slug: 'quatt-vs-itho-daalderop', a: 'quatt', b: 'itho', kaart: 'Twee Nederlandse merken: vaste prijs of een prijslijst.',
    intro: 'Quatt en Itho Daalderop zijn allebei Nederlands en hebben hybride en all-electric met propaan. Kies Quatt als je één partij wilt met een vaste prijs, inclusief installatie. Kies Itho Daalderop als je met je eigen installateur werkt, een bodemwarmtepomp overweegt of vijf jaar garantie wilt na registratie.',
    kiesA: ['je vooraf een vaste prijs wilt, inclusief basisinstallatie', 'je de subsidieaanvraag uit handen wilt geven', 'je de warmtepomp met een app wilt bedienen'],
    kiesB: ['je met je eigen installateur werkt', 'je ook een bodemwarmtepomp wilt overwegen', 'je vijf jaar garantie wilt door te registreren'],
    verschil: 'Quatt verkoopt en installeert zelf met vaste prijzen. Itho Daalderop verkoopt via installateurs en publiceert bruto lijstprijzen zonder installatie. Itho Daalderop heeft ook bodemwarmtepompen; Quatt heeft een app.' },
  { slug: 'daikin-vs-itho-daalderop', a: 'daikin', b: 'itho', kaart: 'Breedste aanbod of een Nederlandse Amber met prijslijst.',
    intro: 'Daikin en Itho Daalderop hebben allebei hybride, all-electric en bodem, en je koopt via een installateur. Kies Daikin als je ook airco wilt of een app belangrijk vindt. Kies Itho Daalderop als je een Nederlands merk zoekt en vooraf lijstprijzen wilt zien.',
    kiesA: ['je naast de warmtepomp een airco van hetzelfde merk wilt', 'je de warmtepomp met een app wilt bedienen (Onecta)', 'je installateur al met Daikin werkt'],
    kiesB: ['je een Nederlands merk zoekt (gemaakt in Tiel)', 'je vooraf lijstprijzen wilt zien (Amber vanaf € 4.750, bruto)', 'je één monoblock wilt die hybride of all-electric kan'],
    verschil: 'Beide hebben hybride, all-electric en bodem met propaan. Daikin heeft ook airco en een app. Itho Daalderop publiceert een prijslijst; Daikin noemt geen prijzen. Beide geven tot vijf jaar garantie na registratie.' },
  { slug: 'mitsubishi-electric-vs-remeha', a: 'mitsubishi', b: 'remeha', kaart: 'Ecodan met airco of Remeha met een prijslijst.',
    intro: 'Mitsubishi Electric en Remeha hebben allebei hybride en all-electric met propaan. Kies Mitsubishi Electric als je ook een airco van hetzelfde merk wilt of 3 jaar onderdelengarantie. Kies Remeha als je al een Remeha-ketel hebt of vooraf lijstprijzen wilt zien.',
    kiesA: ['je naast de warmtepomp een airco van hetzelfde merk wilt', 'je 3 jaar fabrieksgarantie op onderdelen wilt', 'je hulp wilt bij het vinden van een installateur (Comfort Coach)'],
    kiesB: ['je al een Remeha-ketel hebt', 'je vooraf lijstprijzen wilt zien (Elga Ace hybride 4 kW € 3.154, bruto)', 'je de garantie tegen betaling wilt verlengen tot 10 jaar'],
    verschil: 'Mitsubishi Electric heeft ook airco; Remeha niet. Remeha publiceert een prijslijst; Mitsubishi Electric noemt geen prijzen. Mitsubishi Electric geeft 3 jaar op onderdelen; Remeha 2 jaar, met een betaald plan tot 10 jaar.' },
  { slug: 'panasonic-vs-remeha', a: 'panasonic', b: 'remeha', kaart: 'All-electric tot 75 °C of hybride met een prijslijst.',
    intro: 'Panasonic richt zich op all-electric (Aquarea L-serie, water tot 75 °C) en airco. Remeha heeft hybride en all-electric en publiceert een prijslijst. Kies Panasonic als je meteen all-electric wilt met hoge watertemperatuur. Kies Remeha als je een hybride naast je cv-ketel wilt.',
    kiesA: ['je meteen all-electric wilt en water tot 75 °C nodig hebt', 'je ook een airco van hetzelfde merk wilt', 'je installateur Panasonic PRO Partner is (dan 5 jaar garantie)'],
    kiesB: ['je wilt beginnen met een hybride naast je cv-ketel', 'je al een Remeha-ketel hebt', 'je vooraf lijstprijzen wilt zien'],
    verschil: 'Remeha heeft een hybride; Panasonic noemt er geen op de consumentensite. Panasonic heeft airco; Remeha niet. Remeha publiceert een prijslijst; Panasonic noemt geen prijzen.' },
  { slug: 'panasonic-vs-nefit-bosch', a: 'panasonic', b: 'nefitbosch', kaart: 'Water tot 75 °C of een breed aanbod met 7 jaar onderdelen.',
    intro: 'Panasonic richt zich op all-electric lucht-water (water tot 75 °C) en airco. Nefit Bosch heeft hybride, all-electric, bodem en airco. Kies Panasonic als je meteen all-electric wilt met hoge watertemperatuur. Kies Nefit Bosch als je met een hybride wilt beginnen of 7 jaar onderdelengarantie wilt.',
    kiesA: ['je meteen all-electric wilt en water tot 75 °C nodig hebt', 'je installateur Panasonic PRO Partner is (dan 5 jaar garantie)'],
    kiesB: ['je wilt beginnen met een hybride die later all-electric kan', 'je al een cv-ketel van Nefit Bosch hebt', 'je 7 jaar garantie op onderdelen wilt, met inbedrijfname door Nefit Bosch'],
    verschil: 'Nefit Bosch heeft hybride en bodem; Panasonic noemt die niet op de consumentensite. De Aquarea L-serie levert water tot 75 °C. Beide hebben airco, propaan en een app. Nefit Bosch publiceert materiaallijsten met bruto prijzen.' },
  { slug: 'quatt-vs-mitsubishi-electric', a: 'quatt', b: 'mitsubishi', kaart: 'Vaste prijs of Ecodan met airco via de installateur.',
    intro: 'Quatt verkoopt hybride en all-electric met vaste prijzen en eigen monteurs. Mitsubishi Electric verkoopt via installateurs en heeft ook airco. Kies Quatt als je één partij en een vaste prijs wilt. Kies Mitsubishi Electric als je met je eigen installateur werkt of 3 jaar onderdelengarantie wilt.',
    kiesA: ['je vooraf een vaste prijs wilt, inclusief basisinstallatie', 'je de subsidieaanvraag uit handen wilt geven', 'je één partij wilt voor de warmtepomp en de installatie'],
    kiesB: ['je met je eigen installateur werkt (Comfort Coach helpt zoeken)', 'je 3 jaar garantie op onderdelen wilt', 'je naast de warmtepomp een airco van hetzelfde merk wilt'],
    verschil: 'Quatt verkoopt en installeert zelf met vaste prijzen; Mitsubishi Electric verkoopt via installateurs zonder prijzen op de site. Mitsubishi Electric heeft ook airco. Beide hybrides kunnen later all-electric (Quatt Hybrid Duo, Ecodan hybride).' },
  { slug: 'quatt-vs-panasonic', a: 'quatt', b: 'panasonic', kaart: 'Hybride met vaste prijs of all-electric tot 75 °C.',
    intro: 'Quatt heeft hybride en all-electric met vaste prijzen en eigen monteurs. Panasonic richt zich op all-electric (water tot 75 °C) en airco, via installateurs. Kies Quatt als je met een hybride wilt beginnen tegen een vaste prijs. Kies Panasonic als je meteen all-electric wilt en hoge watertemperaturen nodig hebt.',
    kiesA: ['je wilt beginnen met een hybride naast je cv-ketel', 'je vooraf een vaste prijs wilt, inclusief basisinstallatie', 'je de subsidieaanvraag uit handen wilt geven'],
    kiesB: ['je meteen all-electric wilt en water tot 75 °C nodig hebt', 'je ook een airco van hetzelfde merk wilt', 'je installateur Panasonic PRO Partner is (dan 5 jaar garantie)'],
    verschil: 'Quatt heeft een hybride; Panasonic noemt er geen op de consumentensite. Panasonic heeft airco en levert water tot 75 °C. Quatt noemt vaste prijzen; Panasonic noemt geen prijzen.' },
  { slug: 'itho-daalderop-vs-mitsubishi-electric', a: 'itho', b: 'mitsubishi', kaart: 'Nederlandse Amber of Ecodan met airco.',
    intro: 'Itho Daalderop en Mitsubishi Electric hebben allebei hybride en all-electric met propaan, en je koopt via een installateur. Kies Itho Daalderop als je een Nederlands merk zoekt, lijstprijzen wilt zien of een bodemwarmtepomp overweegt. Kies Mitsubishi Electric als je ook airco wilt of een app belangrijk vindt.',
    kiesA: ['je een Nederlands merk zoekt (gemaakt in Tiel)', 'je ook een bodemwarmtepomp wilt overwegen', 'je vooraf lijstprijzen wilt zien (Amber vanaf € 4.750, bruto)'],
    kiesB: ['je naast de warmtepomp een airco van hetzelfde merk wilt', 'je de warmtepomp met een app wilt bedienen (MELCloud Home)', 'je 3 jaar fabrieksgarantie op onderdelen wilt'],
    verschil: 'Itho Daalderop heeft bodemwarmtepompen en een prijslijst; Mitsubishi Electric heeft airco en een app. Itho Daalderop geeft vijf jaar garantie na registratie, Mitsubishi Electric 3 jaar op onderdelen.' },
  { slug: 'itho-daalderop-vs-panasonic', a: 'itho', b: 'panasonic', kaart: 'Amber hybride of all-electric, of Aquarea tot 75 °C.',
    intro: 'Itho Daalderop heeft de Amber voor hybride en all-electric, plus bodemwarmtepompen. Panasonic richt zich op all-electric (water tot 75 °C) en airco. Kies Itho Daalderop als je een hybride of bodemwarmtepomp overweegt of een Nederlands merk zoekt. Kies Panasonic als je meteen all-electric wilt met hoge watertemperatuur.',
    kiesA: ['je wilt beginnen met een hybride naast je cv-ketel', 'je ook een bodemwarmtepomp wilt overwegen', 'je vooraf lijstprijzen wilt zien'],
    kiesB: ['je meteen all-electric wilt en water tot 75 °C nodig hebt', 'je ook een airco van hetzelfde merk wilt', 'je installateur Panasonic PRO Partner is (dan 5 jaar garantie)'],
    verschil: 'Itho Daalderop heeft hybride en bodem; Panasonic noemt die niet op de consumentensite. Panasonic heeft airco en levert water tot 75 °C. Itho Daalderop publiceert een prijslijst; Panasonic noemt geen prijzen.' },
];
