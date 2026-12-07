// Offerteknop bovenaan de 10 WPM-pagina's met de meeste Google-vertoningen (GSC 90d, Dave 7-12).
// Knop zonder partnernaam/logo/tag (Slimster pas onder het formulier). Meting: data-lead → D1 slimster, k = top_<pagina>.
import { ROUTING } from './leads.config.mjs';

export const OFFERTEKNOP_UPD = '2026-12-07';
export const OFFERTEKNOP_TOP = {
  '/hybride-warmtepomp-kosten/': 'hybride',
  '/blog/beste-hybride-warmtepomp/': 'hybride',
  '/merken/daikin/': 'hybride',
  '/merken/nefit-bosch/': 'hybride',
  '/merken/vaillant/': 'hybride',
  '/blog/lucht-lucht-warmtepomp-kosten/': 'allelectric',
  '/warmtepomp-geluid/': 'allelectric',
  '/merken/mitsubishi-electric/': 'hybride',
  '/blog/warmtepomp-huren-of-kopen/': 'hybride',
  '/warmtepomp-terugverdientijd/': 'hybride',
};

const posVan = (pad) => `top_${pad.replace(/^\/|\/$/g, '').replace(/^(blog|merken)\//, '$1_').replace(/\//g, '_')}`;

export function offerteknopTop(p) {
  const m = OFFERTEKNOP_TOP[p.path];
  if (!m || !ROUTING[m] || typeof p.body !== 'string') return p;
  const knop = `<p class="topofferte"><a class="btn" href="/offerte/?m=${m}" data-lead="${m}" data-pos="${posVan(p.path)}">Ontvang offerte</a></p>`;
  const r = p.body.match(/<\/h1>(<p class="src">Door [\s\S]*?<\/p>)?/);
  if (!r) return p;
  const end = r.index + r[0].length;
  return { ...p, body: p.body.slice(0, end) + knop + p.body.slice(end) };
}
