/* Zorgt dat iedereen altijd de nieuwste versie van het spel krijgt (Q, 28-12). GitHub Pages laat een browser elk bestand tien minuten bewaren zonder
   navraag, waardoor je na een wijziging het oude spel zag, of oud en nieuw door elkaar. Dit script (een service worker, aangezet door
   src/scherm/vers.js) vraagt daarom bij elk bestand eerst na of er een nieuwer is. Is het hetzelfde, dan komt het gewoon uit de voorraad.
   Het staat in de hoofdmap, want het werkt alleen voor de map waar het in staat. */
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));

/* per open pagina: beelden die al zijn nagevraagd, zodat een animatie nooit op het netwerk wacht */
const gezien = new Map();
const eerste = (pagina, adres) => {
  if (!gezien.has(pagina)) { gezien.set(pagina, new Set()); if (gezien.size > 8) gezien.delete(gezien.keys().next().value); }
  const s = gezien.get(pagina), nieuw = !s.has(adres); s.add(adres); return nieuw;
};
/* een browser houdt bestanden ook in zijn werkgeheugen en vraagt ze na verversen dan niet eens op; dit briefje erbij voorkomt dat */
const navragen = a => {
  if (!a.ok || a.redirected) return a;
  const h = new Headers(a.headers); h.set('cache-control', 'no-cache');
  return new Response(a.body, { status: a.status, statusText: a.statusText, headers: h });
};
addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(registration.scope) || r.headers.has('range') || r.cache === 'no-store') return;
  const vraag = cache => fetch(r.url, { cache, credentials: 'same-origin' });
  e.respondWith((eerste(e.resultingClientId || e.clientId, r.url) ? vraag('no-cache').catch(() => vraag('force-cache')) : vraag('default')).then(navragen));
});
