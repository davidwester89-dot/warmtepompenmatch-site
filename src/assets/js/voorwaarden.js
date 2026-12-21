// Vult het vestigingsadres in vanuit wpm-rapport (niet in de broncode van de site).
const el = document.getElementById('vw-adres');
if (el) fetch('https://wpm-rapport.matchteller.workers.dev/verkoper', { cache: 'no-store' }).then((r) => r.json()).then((j) => {
  const v = (j && j.verkoper) || [];
  if (v.length >= 2 && v[0] && v[1]) el.textContent = `Ons vestigingsadres is ${v[0]}, ${v[1]}.`;
}).catch(() => {});
