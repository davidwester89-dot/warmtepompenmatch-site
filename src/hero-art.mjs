// Hero-illustratie WarmtepompenMatch (redesign-v1): buitenunit van een warmtepomp met luchtstroom (koude lucht in, warmte uit).
// Eigen SVG, geen stockfoto, geen personen, geen merklogo's. Kleuren uit de WM-huisstijl (warm groen, amber).
// Pijlpunten zijn weg. De ventilator, de luchtstroom, de zonnehof en de thermometerbalk bewegen via CSS
// (src/assets/css/style.css, .hero-art). wm-fan-pivot is een onzichtbare schijf op de echte as, zodat
// transform-origin:center niet om de bounding box van de drie schoepen draait.
export const HERO_ART = `<svg viewBox="0 0 520 440" role="img" aria-labelledby="hero-art-t" focusable="false"><title id="hero-art-t">Illustratie: buitenunit van een warmtepomp die koude lucht aanzuigt en warme lucht uitblaast</title>
<defs>
<linearGradient id="wm-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3f0e5"/><stop offset="1" stop-color="#d3e7d6"/></linearGradient>
<linearGradient id="wm-warm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3c27a"/><stop offset="1" stop-color="#e7a33e"/></linearGradient>
</defs>
<path d="M96 96c52-58 170-74 262-40s150 112 128 196-110 150-220 152S44 360 34 270s10-122 62-174z" fill="url(#wm-bg)"/>
<circle cx="440" cy="78" r="30" fill="#e7a33e"/><circle class="wm-sun-halo" cx="440" cy="78" r="46" fill="none" stroke="#e7a33e" stroke-width="3" opacity=".35"/>
<circle cx="70" cy="370" r="8" fill="#2f7a3a" opacity=".35"/><circle cx="486" cy="250" r="6" fill="#2f7a3a" opacity=".4"/>
<g class="wm-in" fill="none" stroke="#6fa8b4" stroke-width="7" stroke-linecap="round"><path d="M18 196c30-14 52 14 82 0s40-10 40-10"/><path d="M34 244c26-12 46 12 72 0s34-8 34-8" opacity=".75"/><path d="M14 292c30-14 52 14 82 0s44-10 44-10" opacity=".5"/></g>
<g class="wm-out" fill="none" stroke="url(#wm-warm)" stroke-width="9" stroke-linecap="round"><path d="M404 210c26-6 34-34 58-40s36 6 46-6"/><path d="M404 254c30-4 44-28 66-30s30 4 40-4" opacity=".7"/></g>
<rect x="150" y="352" width="26" height="22" rx="4" fill="#1d4a31"/><rect x="354" y="352" width="26" height="22" rx="4" fill="#1d4a31"/>
<path d="M60 378h400" stroke="#1d4a31" stroke-width="6" stroke-linecap="round"/>
<rect x="132" y="150" width="270" height="206" rx="24" fill="#fff" stroke="#1d4a31" stroke-width="6"/>
<circle cx="230" cy="253" r="76" fill="#edf3ea" stroke="#2f7a3a" stroke-width="6"/>
<circle cx="230" cy="253" r="60" fill="none" stroke="#b9d6be" stroke-width="3"/>
<g class="wm-fan"><circle class="wm-fan-pivot" cx="230" cy="253" r="76" fill="#edf3ea" fill-opacity="0"/><g fill="#2f7a3a"><path d="M230 253c-6-26 2-46 22-52 10 18 2 40-22 52z"/><path d="M230 253c-6-26 2-46 22-52 10 18 2 40-22 52z" transform="rotate(120 230 253)"/><path d="M230 253c-6-26 2-46 22-52 10 18 2 40-22 52z" transform="rotate(240 230 253)"/></g></g>
<circle cx="230" cy="253" r="12" fill="#1d4a31"/>
<g stroke="#b9d6be" stroke-width="7" stroke-linecap="round"><path d="M332 214h44M332 238h44M332 262h44M332 286h44"/></g>
<rect x="330" y="176" width="48" height="20" rx="6" fill="#1d4a31"/><circle cx="342" cy="186" r="4" fill="#7fd08e"/><rect x="352" y="183" width="18" height="6" rx="3" fill="#b9d6be"/>
<rect x="330" y="316" width="48" height="18" rx="6" fill="#edf3ea"/>
<g transform="translate(36 62)"><rect width="118" height="62" rx="16" fill="#fff" stroke="#dde6da" stroke-width="2"/><rect x="12" y="13" width="36" height="36" rx="10" fill="#fdf0d9"/><path d="M30 20v15" stroke="#b86e0a" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="38" r="6" fill="#b86e0a"/><rect class="wm-temp" x="58" y="18" width="46" height="8" rx="4" fill="#2f7a3a"/><rect x="58" y="34" width="30" height="8" rx="4" fill="#dde6da"/></g>
<g class="wm-labels"><text class="wm-label wm-label-in" x="16" y="334"><tspan x="16" dy="0">koude lucht</tspan><tspan x="16" dy="20">in</tspan></text><text class="wm-label wm-label-out" x="412" y="288"><tspan x="412" dy="0">warme lucht</tspan><tspan x="412" dy="20">uit</tspan></text></g>
</svg>`;
