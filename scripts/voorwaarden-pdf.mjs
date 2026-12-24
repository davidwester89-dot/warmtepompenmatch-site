// Maakt de pdf van de algemene voorwaarden (bijlage bij de bevestigingsmail). Eerst npm run build, daarna dit script en opnieuw bouwen.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const h = readFileSync('dist/voorwaarden/index.html', 'utf8');
const art = h.match(/<article[^>]*>([\s\S]*?)<\/article>/)[1].replace(/<a href="?[^">]*\.pdf"?>[^<]*<\/a>/, '').replace(/<svg[\s\S]*?<\/svg>|<p class="?stamp[\s\S]*?<\/p>/g, '').replace(/href="?\/([^">\s]*)"?/g, 'href="https://warmtepompenmatch.nl/$1"');
const b = await chromium.launch(); const p = await b.newPage();
await p.setContent(`<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Algemene voorwaarden WarmtepompenMatch</title><style>body{font:10.5pt/1.5 Arial,sans-serif;color:#1a1a1a}h1{font-size:20pt;margin:0 0 6pt}h2{font-size:12.5pt;margin:14pt 0 4pt;break-after:avoid}p,ol,ul{margin:0 0 6pt}li{margin:0 0 3pt;break-inside:avoid}a{color:#1d5a2a}.merk{font-weight:bold;color:#2f7a3a}</style></head><body><p class="merk">WarmtepompenMatch</p>${art}</body></html>`);
mkdirSync('src/root/voorwaarden', { recursive: true });
await p.pdf({ path: 'src/root/voorwaarden/algemene-voorwaarden-warmtepompenmatch.pdf', format: 'A4', margin: { top: '18mm', bottom: '18mm', left: '18mm', right: '18mm' } });
await b.close();
