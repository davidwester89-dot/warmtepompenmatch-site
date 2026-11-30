// Eigen consent-sleutel per site (wm-consent, niet meer sm-consent); keuze en GA-gating blijven werken.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { CONSENT_KEY, CONSENT_VERSION, createConsent } from '../src/lib/consent.js';

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

test('consent-sleutel is wm-consent; geen sm-consent meer in src of dist', () => {
  assert.equal(CONSENT_KEY, 'wm-consent');
  assert.equal(CONSENT_VERSION, 2);
  execSync('node build.mjs', { env: { ...process.env, BASE: '', PREVIEW: '', GO_LIVE: '1', GA_ID: 'G-TEST1234', LEADS_PREVIEW: '' } });
  const files = [...walk('src'), ...walk('dist')].filter((f) => /\.(m?js|html)$/.test(f));
  assert.deepEqual(files.filter((f) => readFileSync(f, 'utf8').includes('sm-consent')), []);
  const priv = readFileSync('dist/privacy/index.html', 'utf8');
  assert.match(priv, /wm-consent/);
  assert.match(priv, /cookie en lokale opslag/);
  assert.match(priv, /Alleen essentieel/);
  assert.doesNotMatch(priv, /lokale opslag, geen cookie/);
  assert.doesNotMatch(priv, />Weigeren</);
  for (const file of ['dist/index.html', 'dist/hybride-warmtepomp-kosten/index.html']) {
    const html = readFileSync(file, 'utf8');
    assert.match(html, /role="dialog"/, file);
    assert.match(html, /aria-modal="true"/, file);
    assert.match(html, /aria-labelledby="consent-brand consent-title"/, file);
    const dialog = html.slice(html.indexOf('id="consent"'), html.indexOf('class="consent-status"'));
    const header = html.slice(html.indexOf('class="logo"'), html.indexOf('class="logo"') + 900);
    const svg = (chunk) => (chunk.match(/<svg viewBox="0 0 40 40"[\s\S]*?<\/svg>/) || [])[0];
    assert.match(dialog, /id="consent-brand">Warmtepompen<b>Match<\/b>/, file + ': sitenaam in het dialoog');
    assert.equal(svg(dialog), svg(header), file + ': hetzelfde logo als in de header');
    assert.match(html, /id="pagina" inert/, file);
    assert.match(html, />Accepteren</, file);
    assert.match(html, />Alleen essentieel</, file);
    assert.doesNotMatch(html, />Weigeren</, file);
    assert.doesNotMatch(html, /googletagmanager\.com\/gtag\/js/, file);
    assert.doesNotMatch(html, /consent-btn\[data-c=no\]\{background/, file);
    const boot = (html.match(/<script>(\(function\(\)\{window\.dataLayer[\s\S]*?\}\)\(\);)<\/script>/) || [])[1];
    assert.ok(boot, file + ': consent-stub');
    assert.match(boot, /analytics_storage:"denied"/);
    assert.match(boot, /ad_storage:"denied"/);
    assert.match(boot, /ad_user_data:"denied"/);
    assert.match(boot, /ad_personalization:"denied"/);
    assert.doesNotMatch(boot, /analytics_storage:"granted"/);
    assert.ok(html.includes(`'sha256-${createHash('sha256').update(boot).digest('base64')}'`), file + ': CSP-hash stub');
    const unlock = (html.match(/<div id="pagina" inert><script>([^<]*)<\/script>/) || [])[1];
    assert.ok(unlock, file + ': inert-script');
    assert.ok(html.includes(`'sha256-${createHash('sha256').update(unlock).digest('base64')}'`), file + ': CSP-hash inert');
    new Function(boot);
    new Function(unlock);
    const run = (ls, cookie) => {
      const classes = [];
      const sandbox = {
        localStorage: { getItem: () => ls },
        document: { cookie, documentElement: { classList: { add(c) { classes.push(c); } } } },
        Date, JSON, Number, decodeURIComponent,
      };
      sandbox.window = {};
      runInNewContext(boot, sandbox);
      const cmds = [...(sandbox.window.dataLayer || [])].map((x) => [...x]).filter((x) => x[0] === 'consent');
      return { classes, cmds };
    };
    const fresh = run(null, '');
    assert.deepEqual(fresh.classes, []);
    assert.equal(fresh.cmds[0][1], 'default');
    assert.equal(fresh.cmds[0][2].analytics_storage, 'denied');
    assert.equal(fresh.cmds[0][2].ad_storage, 'denied');
    assert.equal(fresh.cmds[0][2].ad_user_data, 'denied');
    assert.equal(fresh.cmds[0][2].ad_personalization, 'denied');
    const now = new Date().toISOString();
    assert.deepEqual(run(JSON.stringify({ v: 2, choice: 'granted', date: now }), '').classes, ['consent-set']);
    assert.deepEqual(run(JSON.stringify({ v: 1, choice: 'granted', date: now }), '').classes, []);
    assert.deepEqual(run(null, 'wm-consent=' + encodeURIComponent(JSON.stringify({ v: 2, choice: 'denied', date: now }))).classes, ['consent-set']);
  }
});

test('Alleen essentieel en Accepteren: GA pas na toestemming, keuze onder wm-consent versie 2', () => {
  const mk = () => {
    const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
    const doc = { cookie: '', referrer: '' };
    const win = { location: { href: 'https://example.test/' } };
    const loads = [];
    const c = createConsent({ gaId: 'G-TEST1234', storage: store, doc, win, hostname: 'example.test', load: (s) => loads.push(s) });
    return { store, loads, c, doc, win };
  };
  const a = mk();
  assert.equal(a.c.init(), true, 'zonder keuze: melding tonen');
  assert.equal(a.loads.length, 0, 'zonder keuze geen gtag.js');
  a.c.reject();
  assert.equal(a.loads.length, 0, 'na Alleen essentieel geen gtag.js');
  assert.equal(JSON.parse(a.store.data['wm-consent']).choice, 'denied');
  assert.equal(JSON.parse(a.store.data['wm-consent']).v, 2);
  assert.match(a.doc.cookie, /Max-Age=31536000/);
  assert.match(a.doc.cookie, /Path=\//);
  assert.match(a.doc.cookie, /SameSite=Lax/);
  assert.match(a.doc.cookie, /Secure/);
  assert.equal(a.c.track('x'), false);
  const b = mk();
  b.c.accept();
  assert.equal(b.loads.length, 1);
  assert.match(b.loads[0], /googletagmanager\.com\/gtag\/js\?id=G-TEST1234/);
  assert.equal(JSON.parse(b.store.data['wm-consent']).choice, 'granted');
  assert.match(b.doc.cookie, /^wm-consent=/);
  const cmds = [...b.win.dataLayer].map((x) => [...x]).filter((x) => x[0] === 'consent');
  const def = cmds.find((x) => x[1] === 'default');
  const upd = cmds.find((x) => x[1] === 'update');
  assert.equal(def[2].analytics_storage, 'denied');
  assert.equal(def[2].ad_storage, 'denied');
  assert.equal(def[2].ad_user_data, 'denied');
  assert.equal(def[2].ad_personalization, 'denied');
  assert.equal(upd[2].analytics_storage, 'granted');
  assert.ok(cmds.indexOf(def) < cmds.indexOf(upd));
  assert.equal(cmds.some((x) => x[1] === 'default' && x[2].analytics_storage === 'granted'), false);
  b.store.data['sm-consent'] = b.store.data['wm-consent']; delete b.store.data['wm-consent'];
  const c2 = createConsent({ gaId: 'G-TEST1234', storage: b.store, doc: { cookie: '', referrer: '' }, win: { location: { href: 'https://example.test/' } }, hostname: 'example.test', load: () => { throw new Error('mag niet laden'); } });
  assert.equal(c2.init(), true, 'oude sm-consent-keuze telt niet: melding opnieuw (goedgekeurd)');
  const v1 = mk();
  v1.store.data['wm-consent'] = JSON.stringify({ v: 1, choice: 'granted', date: new Date().toISOString() });
  assert.equal(v1.c.init(), true, 'versie 1 telt niet: muur opnieuw');
  assert.equal(v1.loads.length, 0);
  const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
  const doc = { cookie: 'wm-consent=' + encodeURIComponent(JSON.stringify({ v: 2, choice: 'denied', date: new Date().toISOString() })), referrer: '' };
  const loads = [];
  const fromCookie = createConsent({ gaId: 'G-TEST1234', storage: store, doc, win: { location: { href: 'https://example.test/' } }, hostname: 'example.test', load: (s) => loads.push(s) });
  assert.equal(fromCookie.init(), false, 'cookie alleen: geen muur');
  assert.equal(loads.length, 0, 'cookie denied laadt geen gtag.js');
  assert.equal(JSON.parse(store.data['wm-consent']).choice, 'denied');
  const ls = mk();
  ls.c.accept();
  const doc2 = { cookie: '', referrer: '' };
  const loads2 = [];
  const fromLs = createConsent({ gaId: 'G-TEST1234', storage: ls.store, doc: doc2, win: { location: { href: 'https://example.test/' } }, hostname: 'example.test', load: (s) => loads2.push(s) });
  assert.equal(fromLs.choice(), 'granted');
  assert.match(doc2.cookie, /^wm-consent=/, 'localStorage wordt naar de cookie gekopieerd');
  assert.equal(loads2.length, 0, 'choice() laadt nog geen gtag.js');
});
