/* BORD · wat de animaties van het bord moeten weten
   De scènes vragen hier waar een gebied ligt en tekenen hun losse onderdelen (een leger dat loopt,
   een steen die rolt) in een eigen laag bovenop de kaart. Die laag gebruikt dezelfde maten als de
   kaart en blijft staan als het spel de kaart opnieuw tekent.
   Komt er een ander bord (de getekende kaart van De Wereld), dan verandert alleen dit bestand. */
const BORD = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  let fx = null;
  const kaart = () => document.getElementById('kaart');
  /* de laag ligt precies over de kaart: zelfde viewBox, zelfde plek op het scherm */
  const laag = () => {
    const k = kaart(); if (!k) return null;
    if (!fx || !fx.isConnected) {
      fx = document.createElementNS(NS, 'svg'); fx.id = 'kaart-fx'; fx.setAttribute('aria-hidden', 'true');
      fx.setAttribute('viewBox', k.getAttribute('viewBox'));
      (document.fullscreenElement || document.body).appendChild(fx);
    }
    leg(); return fx;
  };
  const leg = () => {
    const k = kaart(); if (!fx || !k) return; const r = k.getBoundingClientRect();
    fx.style.left = r.left + 'px'; fx.style.top = r.top + 'px'; fx.style.width = r.width + 'px'; fx.style.height = r.height + 'px';
    fx.style.display = r.width && !k.closest('[hidden]') ? '' : 'none';
  };
  for (const e of ['resize', 'scroll']) addEventListener(e, leg, { passive: true, capture: true });
  document.addEventListener('fullscreenchange', () => { if (fx) { (document.fullscreenElement || document.body).appendChild(fx); leg(); } });

  /* plek van de legers van gebied f, in kaartmaten */
  const plek = f => PL[f].leg;
  const midden = (a, b, t = .5) => { const p = plek(a), q = plek(b); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
  /* kaartmaten -> schermpunten, voor de tekenlaag met licht en deeltjes */
  const scherm = ([x, y]) => { const m = kaart().getScreenCTM(); return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }; };
  const schaal = () => { const m = kaart().getScreenCTM(); return m ? m.a : 1; };
  const kleur = p => p < 0 ? '#ff9079' : PC[p];

  /* een los onderdeel in de laag; `html` is SVG-tekst, het staat met zijn midden op (x, y) */
  const maak = (html, x, y) => {
    const L = laag(); if (!L) return null;
    const g = document.createElementNS(NS, 'g'); g.innerHTML = html; L.appendChild(g);
    if (x != null) gsap.set(g, { x, y });
    return g;
  };
  const ruim = () => { if (fx) fx.replaceChildren(); };

  /* het fiche met het aantal legers, precies zoals het spel het tekent */
  const fiche = (n, barbaar) => `<circle r="27" fill="${barbaar ? '#3b2a2a' : '#10282c'}" stroke="${barbaar ? '#ff9079' : '#fff'}" stroke-width="3.5"/><text y="13" font-size="${n > 9 ? 34 : 39}" fill="${barbaar ? '#ffb9a8' : '#fff'}" text-anchor="middle" font-family="Alegreya Sans,sans-serif" font-weight="800">${n}</text>`;
  /* een klein leger onderweg: een bolletje in de kleur van de speler */
  const soldaat = p => `<circle r="11" fill="${kleur(p)}" stroke="#10282c" stroke-width="3"/><circle r="4" cy="-2" cx="-2" fill="#fff" opacity=".55"/>`;
  const vorm = f => T[f].d;

  return { laag, leg, plek, midden, scherm, schaal, kleur, maak, ruim, fiche, soldaat, vorm, kaart };
})();
