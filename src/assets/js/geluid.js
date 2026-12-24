// Geluidsberekening buitenunit. Rekent met ./lib/geluid.js. Niets verlaat de browser tot je bestelt.
import { geluid, compleet } from './lib/geluid.js';
import { initBestel, geenKopie } from './bestel.js';

const $ = (id) => document.getElementById(id);
const form = $('gl-form');
const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
const v = (n) => form.elements[n]?.value ?? '';
const invoer = () => ({ db: v('db'), soort: v('soort'), dbnacht: v('dbnacht'), tonaal: v('tonaal'), hoogte: v('hoogte'), plek: v('plek'), afstand: v('afstand'), scherm: form.elements.scherm.checked, omkasting: v('omkasting'), raam: form.elements.raam.checked, raamafstand: v('raamafstand') });
const mist = () => { const i = invoer(); return compleet(i) ? '' : 'Vul eerst het geluid van de unit en de afstand in.'; };
geenKopie($('wv-result'));

function reken() {
  const i = invoer();
  $('gl-raam-veld').hidden = !i.raam;
  $('gl-scherm-veld').hidden = i.hoogte !== 'grond';
  const klaar = compleet(i);
  $('gl-leeg').hidden = klaar; $('gl-klaar').hidden = !klaar;
  if (!klaar) return;
  // Alleen wat een maatregel scheelt; of de unit voldoet en hoeveel dB er aankomt staat in het rapport.
  const g = geluid(i);
  const top = g.maatregelen[0]?.minder || 1;
  $('gl-maat').innerHTML = g.maatregelen.map((m) => `<tr><td>${m.naam}</td><td class="wv-balk"><span style="width:${Math.round((m.minder / top) * 100)}%"></span></td><td>${nl(m.minder, 1)} dB</td></tr>`).join('') || '<tr><td>De unit staat al zo gunstig mogelijk.</td></tr>';
}
form.addEventListener('input', reken);
form.addEventListener('submit', (e) => e.preventDefault());
reken();
initBestel({ product: 'geluid', invoer, mist, naar: () => form });
