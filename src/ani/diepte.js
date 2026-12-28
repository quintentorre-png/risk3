/* DIEPTE · wat beweegt blijft in zijn eigen laag (Q, 28-12 23:06 UTC: "ze moeten gewoon in de laag blijven waar ze al waren").
   Alles op het bord ligt van achter naar voor, op de y van zijn voet (WERELD.teken zet dat getal in data-z). Een poppetje dat loopt, valt of iets doet
   komt daar gewoon tussen te staan: wie lager op het bord staat loopt ervoor langs, wie hoger staat erachter. Dus nooit een los poppetje met BORD.maak,
   want dat ligt boven het hele bord.
   maak(html, z, x, y)   een los onderdeel tussen de legers en gebouwen, op diepte z (net als BORD.maak met een eigen plek x, y als je wilt)
   zet(g, z, voet)       hij staat nu op diepte z. Met voet: [x, y] komt een gebouw waar hij achterlangs gaat ervoor te staan
   poppetje(x, y, thuis) de diepte van een poppetje met zijn voet op x, y. Staat hij op zijn plek in een leger, dan is dat de diepte van dat leger (thuis = de y daarvan)
   weg(g)                weghalen
   terug()               het bord is opnieuw getekend (WERELD): alles wat beweegt komt er weer tussen */
const DIEPTE = (() => {
  const NS = 'http://www.w3.org/2000/svg', leden = new Map() /* g -> { z, voor: gebouwen die ervoor horen } */, bouwsel = new Map() /* gebouw -> de tekening ervan */;
  const vak = () => { const d = document.getElementById('w-dyn'); return d && d.firstElementChild; };
  const hoogte = e => { if (e._z === undefined) { const a = e.getAttribute('data-z'); e._z = a === null ? -1e9 : +a; } return e._z; };
  /* op zijn plek in de rij; er verandert alleen iets als hij echt voor of achter iets anders komt */
  const leg = e => {
    const v = vak(); if (!v) { if (!e.isConnected) { const l = BORD.laag(); if (l) l.append(e); } return; }
    const z = e._z, a = e.previousElementSibling, b = e.nextElementSibling; if (e.parentNode === v && (!a || hoogte(a) <= z) && (!b || hoogte(b) >= z)) return;
    let r = v.firstElementChild; while (r && (r === e || hoogte(r) <= z)) r = r.nextElementSibling;
    if (e.parentNode !== v || e.nextElementSibling !== r) v.insertBefore(e, r);
  };
  const maak = (html, z, x, y) => {
    if (!BORD.kaart()) return null; const g = document.createElementNS(NS, 'g'); g.innerHTML = html; g._z = z; leden.set(g, { voor: [] }); leg(g); if (x != null) gsap.set(g, { x, y }); return g;
  };
  const verscholen = (z, [x, y]) => STAAN.GEBOUW.filter(b => b.soort !== 'stad' /* die staat er zelf al tussen */ && z < b.z && y < b.y && STAAN.raakt(b, x, y) > .02);
  const toonBouw = b => { let e = bouwsel.get(b); if (!e) { e = document.createElementNS(NS, 'g'); e.innerHTML = WERELD.gebouw(b); e._z = b.z; bouwsel.set(b, e); } leg(e); };
  const zet = (g, z, voet) => { const l = leden.get(g); if (!l) return; g._z = z; leg(g); l.voor = voet ? verscholen(z, voet) : []; l.voor.forEach(toonBouw); };
  const poppetje = (x, y, thuis) => thuis === undefined ? y : thuis + y / 1e4;
  const weg = g => { if (g) { leden.delete(g); g.remove(); } };
  /* wat met g.remove() is weggehaald telt niet meer mee, en een gebouw waar niemand meer achter staat gaat ook weg */
  const veeg = () => { if (!leden.size && !bouwsel.size) return; const nodig = new Set(); leden.forEach((l, g) => { if (!g.isConnected) leden.delete(g); else l.voor.forEach(b => nodig.add(b)); }); bouwsel.forEach((e, b) => { if (!nodig.has(b)) { e.remove(); bouwsel.delete(b); } }); };
  const terug = () => { leden.forEach((l, g) => leg(g)); bouwsel.forEach(e => leg(e)); };
  const ruim = () => { leden.forEach((l, g) => g.remove()); leden.clear(); bouwsel.forEach(e => e.remove()); bouwsel.clear(); };
  if (typeof gsap !== 'undefined') gsap.ticker.add(veeg);
  return { maak, zet, poppetje, weg, terug, ruim };
})();
