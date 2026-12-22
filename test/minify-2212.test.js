import test from 'node:test';
import assert from 'node:assert/strict';
import { snoei } from '../scripts/minify.mjs';
test('snoei: ongebruikte regels weg, twijfel en samengestelde namen blijven', () => {
  const css = '@font-face{font-family:x;src:url("a;b{.woff2")}body{margin:0}.a,.weg{color:red}.weg b{top:0}.a:not(.is-open){left:0}.oc-hoog{top:1px}@media (min-width:9px){.weg{top:0}}@media print{.a{top:0}}';
  assert.equal(snoei(css, new Set(['a']), ['oc-']), '@font-face{font-family:x;src:url("a;b{.woff2")}body{margin:0}.a{color:red}.a:not(.is-open){left:0}.oc-hoog{top:1px}@media print{.a{top:0}}');
});
