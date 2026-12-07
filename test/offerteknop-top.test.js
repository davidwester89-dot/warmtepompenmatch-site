import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OFFERTEKNOP_TOP } from '../src/offerteknop-top.mjs';

test('offerteknop bovenaan: 10 toppagina\'s, direct onder de titel, zonder partnernaam, met meting', () => {
  assert.equal(Object.keys(OFFERTEKNOP_TOP).length, 10);
  for (const [pad, m] of Object.entries(OFFERTEKNOP_TOP)) {
    const h = readFileSync(`dist${pad}index.html`, 'utf8');
    const k = h.match(/<p class="topofferte">([\s\S]*?)<\/p>/);
    assert.ok(k, pad);
    assert.match(k[1], new RegExp(`href="/offerte/\\?m=${m}" data-lead="${m}" data-pos="top_[a-z0-9_-]+">Ontvang offerte</a>`), pad);
    assert.doesNotMatch(k[1], /slimster/i, pad);
    assert.ok(h.indexOf('class="topofferte"') > h.indexOf('</h1>') && h.indexOf('class="topofferte"') < h.indexOf('<h2'), pad);
    assert.equal(h.split('class="topofferte"').length, 2, pad);
  }
});
