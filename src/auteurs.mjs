// Auteursnamen (pennamen) bij artikelen. Elk pad krijgt vast één naam uit deze lijst,
// zodat een artikel altijd dezelfde auteur houdt. Alleen de naam: geen functie, bio of foto.
export const AUTEURS = ['Sanne Bakker', 'Erik Bosman', 'Gert-Jan Visser'];
export const AUTEUR = '{{AUTEUR}}';
export const auteurVoor = (pad) => {
  const sleutel = String(pad).replace(/^.*?dist(?=\/)/, '').replace(/index\.html$/, '');
  let h = 0;
  for (const c of sleutel) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AUTEURS[h % AUTEURS.length];
};
export const vulAuteur = (pad, s) => (s.includes(AUTEUR) ? s.split(AUTEUR).join(auteurVoor(pad)) : s);
// Datum waarop de auteursnamen zijn ingevoerd (telt als bodywijziging, L7).
export const AUTEUR_UPD = '2026-12-06';
// Pagina's waarvan de body door de auteursnaam wijzigde en die nog geen datum van vandaag hadden.
export const AUTEUR_PADEN = new Set([
  '/blog/dewarmte-warmtepomp-geluid/',
  '/blog/hybride-cv-ketel-kosten/',
  '/blog/lucht-water-warmtepomp-kosten/',
  '/blog/vaillant-hybride-warmtepomp/',
  '/blog/warmtepomp-huren-of-kopen/',
  '/blog/warmtepomp-offerte-vergelijken/',
  '/blog/warmtepomp-prijzen-per-merk-2027/',
  '/is-mijn-huis-geschikt-voor-een-warmtepomp/',
  '/vergelijken/daikin-vs-mitsubishi-electric/',
  '/vergelijken/daikin-vs-panasonic/',
  '/vergelijken/quatt-vs-nefit-bosch/',
  '/vergelijken/quatt-vs-remeha/',
  '/vergelijken/remeha-vs-nefit-bosch/',
  '/vergelijken/remeha-vs-vaillant/',
  '/vergelijken/vaillant-vs-daikin/',
  '/vergelijken/vaillant-vs-nefit-bosch/',
  '/warmtepomp-geluid/',
  '/warmtepomp-terugverdientijd/',
]);
