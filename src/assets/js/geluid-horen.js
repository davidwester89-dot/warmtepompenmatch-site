// Laat het verschil tussen geluidsniveaus horen op /warmtepomp-geluid/. Relatieve sterkte: 10 dB minder = versterking gedeeld door 3,16.
// Het exacte niveau hangt af van apparaat en volume; daarom ijkt de bezoeker eerst op 60 dB (gesprek).
const blok = document.getElementById('dbh');
const AC = window.AudioContext || window.webkitAudioContext;
if (blok && AC) {
  blok.hidden = false;
  const stand = document.getElementById('dbh-stand');
  const uitleg = stand.textContent;
  const knoppen = [...blok.querySelectorAll('[data-db]')];
  let ctx; let gain; let bron = []; let klok;
  const stop = () => {
    clearTimeout(klok);
    bron.forEach((b) => { try { b.stop(); } catch {} });
    bron = [];
    knoppen.forEach((k) => k.setAttribute('aria-pressed', 'false'));
  };
  const speel = (db) => {
    ctx = ctx || new AC();
    ctx.resume();
    gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.6 * 10 ** ((db - 60) / 20), ctx.currentTime + 0.4);
    gain.connect(ctx.destination);
    // Ventilator: gefilterde ruis plus een zachte bromtoon.
    const n = ctx.sampleRate * 2; const buf = ctx.createBuffer(1, n, ctx.sampleRate); const d = buf.getChannelData(0);
    let v = 0;
    for (let i = 0; i < n; i++) { v = 0.97 * v + 0.03 * (Math.random() * 2 - 1); d[i] = v * 5; }
    const ruis = ctx.createBufferSource(); ruis.buffer = buf; ruis.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    ruis.connect(lp).connect(gain);
    const toon = ctx.createOscillator(); toon.frequency.value = 150; const tg = ctx.createGain(); tg.gain.value = 0.06;
    toon.connect(tg).connect(gain);
    ruis.start(); toon.start();
    bron = [ruis, toon];
    klok = setTimeout(() => { stop(); stand.textContent = uitleg; }, 10000);
  };
  blok.addEventListener('click', (e) => {
    const k = e.target.closest('[data-db]');
    if (!k) return;
    const aan = k.getAttribute('aria-pressed') === 'true';
    stop();
    if (aan) { stand.textContent = uitleg; return; }
    k.setAttribute('aria-pressed', 'true');
    const db = Number(k.dataset.db);
    stand.textContent = `Je hoort nu ${db} dB${db === 60 ? '. Zet je volume goed en kies daarna een ander niveau.' : ', met het volume dat je bij 60 dB hebt ingesteld.'}`;
    speel(db);
  });
}
