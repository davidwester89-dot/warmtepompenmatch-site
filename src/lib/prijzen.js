// Prijzen van de rapporten (incl. 21% btw, in euro's). De worker wpm-rapport heeft dezelfde bedragen in centen; test/rapporten-2412.test.js bewaakt dat.
export const PRIJZEN = { warmteverlies: 69, geluid: 49, radiatoren: 49, koellast: 49, pakket: 149 };
export const LOGO_PRIJS = 5;
export const RAPPORTEN = {
  warmteverlies: { naam: 'Warmteverliesrapport', kort: 'Warmteverlies', pad: '/warmteverliesberekening/', wat: 'Welk vermogen heeft je warmtepomp nodig?' },
  geluid: { naam: 'Geluidsrapport warmtepomp', kort: 'Geluid buitenunit', pad: '/geluidsberekening-warmtepomp/', wat: 'Mag de buitenunit op die plek staan?' },
  radiatoren: { naam: 'Radiatorenrapport', kort: 'Radiatoren', pad: '/radiator-vermogen-berekenen/', wat: 'Zijn je radiatoren groot genoeg voor een warmtepomp?' },
  koellast: { naam: 'Koellastrapport', kort: 'Koellast', pad: '/koelvermogen-berekenen/', wat: 'Hoeveel koeling heeft elke kamer nodig?' },
};
export const exclBtw = (euro) => (Math.round((euro * 100) / 1.21) / 100).toFixed(2).replace('.', ',');
