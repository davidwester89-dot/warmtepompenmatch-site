// Hero-illustratie 30-11: pijlpunten weg, koude lucht stroomt in, warme lucht stroomt uit, ventilator draait.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HERO_ART } from '../src/hero-art.mjs';

const css = readFileSync(new URL('../src/assets/css/style.css', import.meta.url), 'utf8');
const pages = readFileSync(new URL('../src/pages.mjs', import.meta.url), 'utf8');

test('hero-illustratie: geen pijlpunten, zelfde viewBox, lucht en ventilator hebben een klasse', () => {
  assert.match(HERO_ART, /viewBox="0 0 520 440"/);
  assert.match(HERO_ART, /role="img" aria-labelledby="hero-art-t"/);
  assert.match(HERO_ART, /<title id="hero-art-t">Illustratie: buitenunit van een warmtepomp die koude lucht aanzuigt en warme lucht uitblaast<\/title>/);
  assert.doesNotMatch(HERO_ART, /M126 196l14-10-14-8/);
  assert.doesNotMatch(HERO_ART, /M490 160l18 4-8 16/);
  assert.doesNotMatch(HERO_ART, /marker-end|marker-start|<marker\b/);
  assert.match(HERO_ART, /class="wm-fan"/);
  assert.match(HERO_ART, /class="wm-fan-pivot"/);
  assert.match(HERO_ART, /class="wm-in"/);
  assert.match(HERO_ART, /class="wm-out"/);
  assert.match(HERO_ART, /class="wm-sun-halo"/);
  assert.match(HERO_ART, /class="wm-temp"/);
  assert.match(HERO_ART, /class="wm-labels"/);
  assert.match(HERO_ART, />koude lucht</);
  assert.match(HERO_ART, />in</);
  assert.match(HERO_ART, />warme lucht</);
  assert.match(HERO_ART, />uit</);
  assert.match(pages, /export const HOME_UPD = '2026-11-30'/);
});

test('hero-css: draaien om het midden, stroomrichting, labels weg op smal, stil bij reduced motion', () => {
  assert.match(css, /\.hero-art \.wm-fan\{transform-box:fill-box;transform-origin:center;animation:wm-fan 10s linear infinite\}/);
  assert.match(css, /@keyframes wm-fan\{to\{transform:rotate\(360deg\)\}\}/);
  assert.match(css, /\.hero-art \.wm-in path,\.hero-art \.wm-out path\{stroke-dasharray:28 20;animation:wm-flow 2\.4s linear infinite\}/);
  assert.match(css, /@keyframes wm-flow\{to\{stroke-dashoffset:-48\}\}/);
  assert.match(css, /@keyframes wm-halo\{0%,100%\{opacity:\.22\}50%\{opacity:\.5\}\}/);
  assert.match(css, /\.hero-art \.wm-temp\{transform-box:fill-box;transform-origin:left center;/);
  assert.match(css, /\.hero-art \.wm-labels\{font-family:var\(--sans\)/);
  assert.match(css, /@media\(max-width:959px\)\{\.hero-art \.wm-labels\{display:none\}\}/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)\{\s*\.hero-art \.wm-fan,\.hero-art \.wm-in path,\.hero-art \.wm-out path,\.hero-art \.wm-sun-halo,\.hero-art \.wm-temp\{animation:none\}/);
  assert.match(css, /\.hero-art \.wm-in path,\.hero-art \.wm-out path\{stroke-dasharray:none\}/);
  assert.match(css, /\.hero-art \.wm-temp\{transform:none\}/);
});
