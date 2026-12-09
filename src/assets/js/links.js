// /links/: toon alleen posts die al online staan (datum <= vandaag), nieuwste eerst.
const vandaag = new Date().toISOString().slice(0, 10);
for (const li of document.querySelectorAll('[data-d]')) if (li.dataset.d > vandaag) li.remove();
