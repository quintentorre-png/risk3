/* BORD · wat de animaties van het bord moeten weten
   De scènes vragen hier waar een gebied ligt en tekenen hun losse onderdelen (een leger dat loopt,
   een steen die rolt) in een eigen laag bovenop de kaart. Die laag gebruikt dezelfde maten als de
   kaart en blijft staan als het spel de kaart opnieuw tekent.
   Komt er een ander bord (de getekende kaart van De Wereld), dan verandert alleen dit bestand. */
const BORD = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  let fx = null;
  const kaart = () => document.getElementById('kaart');
  /* de camera: kaart en laag kijken door hetzelfde venster (viewBox). Inzoomen is dat venster kleiner maken. */
  const WB = typeof WERELD_BORD !== 'undefined' ? WERELD_BORD : null, [BREED, HOOG] = WB ? WB.maat : [1635, 1090], OPEN = WB && WB.opening ? WB.opening : { x: 0, y: 0, w: BREED, h: HOOG }, vb = { ...OPEN };
  /* het thuisvenster: wat je ziet als er niet is ingezoomd. Gewoon het hele bord; het speelscherm (TAFEL) zet het zo dat het eiland het scherm vult. */
  const TH = { ...OPEN };
  const thuis = (x, y, w, h) => { if (TH.x === x && TH.y === y && TH.w === w && TH.h === h) return; /* anders stopt een camera die net vertrekt */ const was = vb.w >= TH.w - 1; Object.assign(TH, { x, y, w, h }); camSleutel = ''; camDoel = null; if (was) { if (camTw) camTw.kill(); Object.assign(vb, TH); zetVb(); leg(); } };
  const thuisVb = () => Object.assign({}, TH);
  let camTw = null, camDoel = null, camSleutel = '', spotEl = null;
  const vbTekst = () => `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`;
  const zetVb = () => { const t = vbTekst(), k = kaart(); if (k) k.setAttribute('viewBox', t); if (fx) fx.setAttribute('viewBox', t); };
  const cam = (x, y, z = 1, duur = .7) => {
    const w = TH.w / z, h = TH.h / z, anker = Array.isArray(duur) ? duur : null; if (anker) duur = 0;
    /* met een anker (de schetsen): het punt komt te liggen waar dat anker in het thuisvenster ligt; anders in het midden, binnen het thuisvenster */
    const G = WB ? { x: Math.min(TH.x, 0), y: Math.min(TH.y, 0), w: BREED, h: HOOG } : TH.w > BREED ? { x: Math.min(TH.x, -700), y: Math.min(TH.y, -205), w: 2800, h: 1500 } : TH;
    const nx = anker ? x - (anker[0] - TH.x) / z : Math.max(G.x, Math.min(G.x + Math.max(G.w, TH.w) - w, x - w / 2)), ny = anker ? y - (anker[1] - TH.y) / z : Math.max(G.y, Math.min(G.y + Math.max(G.h, TH.h) - h, y - h / 2)), sl = [nx, ny, w].map(Math.round).join();
    if (sl === camSleutel) return gsap.timeline();
    camSleutel = sl; camDoel = { x: nx, y: ny, w, h }; if (camTw) camTw.kill();
    if (!duur || !ANI.aan()) { Object.assign(vb, { x: nx, y: ny, w, h }); zetVb(); return gsap.timeline(); }
    return camTw = gsap.to(vb, { x: nx, y: ny, w, h, duration: duur, ease: 'power2.inOut', onUpdate: zetVb });
  };
  const camUit = (duur = .6) => cam(TH.x + TH.w / 2, TH.y + TH.h / 2, 1, duur);
  const ingezoomd = () => vb.w < TH.w - 1;
  /* de schijnwerper: alles wordt donker behalve deze gebieden */
  const spot = (velden, duur = .35) => {
    if (spotEl) { const e = spotEl; spotEl = null; gsap.to(e, { opacity: 0, duration: duur, onComplete: () => e.remove() }); }
    if (!velden || !laag()) return;
    spotEl = document.createElementNS(NS, 'path'); spotEl.setAttribute('d', `M-900-500H${BREED + 900}V${HOOG + 500}H-900Z` + velden.map(f => vorm(f)).join(''));
    spotEl.setAttribute('fill-rule', 'evenodd'); spotEl.setAttribute('fill', '#0a0f1c'); fx.insertBefore(spotEl, fx.firstChild);
    gsap.fromTo(spotEl, { opacity: 0 }, { opacity: .5, duration: duur });
  };
  /* de laag ligt precies over de kaart: zelfde viewBox, zelfde plek op het scherm */
  const laag = () => {
    const k = kaart(); if (!k) return null;
    if (!fx || !fx.isConnected) {
      fx = document.createElementNS(NS, 'svg'); fx.id = 'kaart-fx'; fx.setAttribute('aria-hidden', 'true');
      fx.setAttribute('viewBox', vbTekst());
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
  /* waar een punt op het scherm ligt als de camera is aangekomen; m = hoe groot het bord dan is */
  const straks = ([x, y]) => { const r = kaart().getBoundingClientRect(), d = camDoel || TH, m = Math.min(r.width / d.w, r.height / d.h); return { m, x: r.left + r.width / 2 + (x - d.x - d.w / 2) * m, y: r.top + r.height / 2 + (y - d.y - d.h / 2) * m }; };
  const schaal = () => { const m = kaart().getScreenCTM(); return m ? m.a : 1; };
  const kleur = p => p < 0 ? '#b9b3bf' : PC[p];

  /* een los onderdeel in de laag, dus boven het hele bord (poppetjes en andere dingen die op het bord staan: DIEPTE); `html` is SVG-tekst, het staat met zijn midden op (x, y) */
  const maak = (html, x, y) => {
    const L = laag(); if (!L) return null;
    const g = document.createElementNS(NS, 'g'); g.innerHTML = html; L.appendChild(g);
    if (x != null) gsap.set(g, { x, y });
    return g;
  };
  const ruim = () => { GRENS.ruim(); DIEPTE.ruim(); if (fx) fx.replaceChildren(); spotEl = null; };

  const vorm = f => T[f].d;

  return { thuis, thuisVb, cam, camUit, ingezoomd, spot, vbTekst, laag, leg, plek, midden, scherm, straks, schaal, kleur, maak, ruim, vorm, kaart };
})();
