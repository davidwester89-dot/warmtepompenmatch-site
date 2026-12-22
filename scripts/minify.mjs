// Laatste buildstap: verkleint dist/js en de inline CSS (Semrush 22-12: niet-geminificeerde bestanden, lage tekst-HTML-ratio).
// CSS per pagina: regels waarvan een class of id nergens in de pagina of in de scripts voorkomt, gaan eruit. Bij twijfel blijft een regel staan.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { transformSync } from 'esbuild';

const DIST = process.argv[2] || 'dist';
const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(d, e.name)) : [join(d, e.name)]));

/** Splitst CSS in blokken op het hoogste niveau: [{ kop, body }] of { los } voor regels als @import. */
export function blokken(css) {
  const uit = []; let i = 0;
  while (i < css.length) {
    let j = i; let q = '';
    for (; j < css.length; j++) { const c = css[j]; if (q) { if (c === '\\') j++; else if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '{' || c === ';') break; }
    if (j >= css.length) { if (css.slice(i).trim()) uit.push({ los: css.slice(i) }); break; }
    if (css[j] === ';') { uit.push({ los: css.slice(i, j + 1) }); i = j + 1; continue; }
    let k = j + 1; let diep = 1; q = '';
    for (; k < css.length && diep; k++) { const c = css[k]; if (q) { if (c === '\\') k++; else if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '{') diep++; else if (c === '}') diep--; }
    uit.push({ kop: css.slice(i, j), body: css.slice(j + 1, k - 1) }); i = k;
  }
  return uit;
}

/** Splitst een selectorlijst op komma's buiten haakjes. */
const selectors = (s) => { const uit = []; let d = 0; let b = 0; for (let i = 0; i < s.length; i++) { if ('(['.includes(s[i])) d++; else if (')]'.includes(s[i])) d--; else if (s[i] === ',' && !d) { uit.push(s.slice(b, i)); b = i + 1; } } return [...uit, s.slice(b)]; };
// Inhoud van :not()/:is()/:where()/:has() en [attr] telt niet mee: die sluit een selector niet uit.
const kaal = (s) => { let v; do { v = s; s = s.replace(/\([^()]*\)|\[[^\]]*\]/g, ''); } while (s !== v); return s; };
const namen = (sel) => [...kaal(sel).matchAll(/[.#](-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]);

/** Alleen regels die op deze pagina kunnen gelden. `woorden` = alle namen in de HTML en de scripts. */
export function snoei(css, woorden, prefixen = []) {
  return blokken(css).map((b) => {
    if (b.los) return b.los;
    if (/^\s*@(media|supports|layer|container)/.test(b.kop)) { const in_ = snoei(b.body, woorden, prefixen); return in_ ? `${b.kop}{${in_}}` : ''; }
    if (/^\s*@/.test(b.kop)) return `${b.kop}{${b.body}}`;
    const houd = selectors(b.kop).filter((s) => namen(s).every((n) => woorden.has(n) || prefixen.some((p) => n.startsWith(p))));
    return houd.length ? `${houd.join(',')}{${b.body}}` : '';
  }).join('');
}

if (process.argv[1]?.endsWith('minify.mjs')) {
  const alle = files(DIST); let voor = 0; let na = 0;
  const js = alle.filter((f) => f.endsWith('.js') && f.includes(join(DIST, 'js')));
  const jsTekst = js.map((f) => readFileSync(f, 'utf8')).join('\n');
  for (const f of js) { const s = readFileSync(f, 'utf8'); const t = transformSync(s, { loader: 'js', minify: true, format: 'esm', target: 'esnext', charset: 'utf8', legalComments: 'none' }).code; voor += s.length; na += t.length; writeFileSync(f, t); }
  const jsWoorden = jsTekst.match(/[\w-]+/g) || [];
  const prefixen = [...new Set([...jsTekst.matchAll(/([a-zA-Z][\w-]*-)\$\{/g)].map((m) => m[1]))]; // `oc-${id}`: samengestelde namen blijven staan
  const cache = new Map(); let hv = 0; let hn = 0;
  for (const f of alle.filter((x) => x.endsWith('.html'))) {
    const s = readFileSync(f, 'utf8');
    const woorden = new Set([...jsWoorden, ...(s.replace(/<style>[\s\S]*?<\/style>/g, '').match(/[\w-]+/g) || [])]);
    const t = s.replace(/<style>([\s\S]*?)<\/style>/g, (_, css) => {
      if (!cache.has(css)) cache.set(css, transformSync(css, { loader: 'css', minify: true, charset: 'utf8', legalComments: 'none' }).code.trim());
      return `<style>${snoei(cache.get(css), woorden, prefixen)}</style>`;
    });
    hv += s.length; hn += t.length; writeFileSync(f, t);
  }
  console.log(`minify: ${js.length} scripts ${voor} → ${na} tekens, HTML ${hv} → ${hn} tekens`);
}
