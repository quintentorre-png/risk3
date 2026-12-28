/* DIEREN · een paar kartonnen dieren op het bord: schapen in de wei, een haan bij de schuur en geiten in de bergen (sfeer-dieren, Q 28-12 19:33 UTC:
   "een paar van die dieren is wel leuk"; de mijnkar niet). Sinds 28-12 20:17 UTC meer: een varken, een gans, een haas, een ezel, en bij de mijnen
   een das en een mol ("misschien een donker dier bij de mijnen nog, klein dier"). Sinds 28-12 21:04 UTC anderhalf keer zoveel, en ze bewegen vaker. Steeds beweegt er maar een, en alleen als er verder niets gebeurt.
   Ze staan op vaste, lege plekken, weg van bouwplekken en legers. Je kunt ze niet aantikken en ze doen niets voor het spel.
   WERELD vraagt dingen() bij het tekenen, zodat ze netjes achter en voor legers en gebouwen staan. Tekeningen van PixelLab. */
const DIEREN = (() => {
  const MAAT = { schaap: [264, 260, .19], graas: [284, 234, .19], geit: [274, 334, .2], haan: [252, 296, .125], das: [330, 220, .17], mol: [316, 198, .16], varken: [326, 234, .16], gans: [240, 314, .14], haas: [206, 332, .14], ezel: [268, 340, .22], kat: [216, 296, .135], hond: [278, 268, .17] };
  /* soort, plek en de kant waar hij naartoe loopt of springt (in bordmaten) */
  const LIJST = typeof WERELD_BORD === 'undefined' ? [] : [['schaap', 838, 868, 40, 8], ['schaap', 1538, 280, -36, -8], ['haan', 1672, 806, 0, 0], ['geit', 1393, 1011, -46, -16], ['geit', 978, 146, 44, -10],
    ['das', 428, 412, 22, 26], ['mol', 1962, 786, 0, 0], ['varken', 1498, 586, 38, 8], ['gans', 1640, 420, -36, 20], ['haas', 300, 650, 46, -4], ['ezel', 1572, 812, 0, 0],
    ['geit', 922, 486, 34, 12], ['geit', 1466, 150, -40, 12], ['hond', 1118, 282, 34, 4], ['kat', 1214, 924, 0, 0], ['gans', 726, 694, 38, -8], ['schaap', 1836, 806, -34, 10]]
    .map(([soort, x, y, dx, dy]) => ({ soort, x, y, dx, dy, k: Math.sign(dx) || 1, wijd: false, o: { u: 0, z: 0, r: 0, beeld: soort } }));
  const land = d => { const c = document.createElement('canvas').getContext('2d'); return T.findIndex(t => c.isPointInPath(new Path2D(t.d), d.x, d.y)); };
  const lijf = d => { const { o } = d; return `translate(0 ${(-o.z).toFixed(2)}) rotate(${(o.r * 57.3).toFixed(2)}) scale(${d.k} 1)`; };
  const plek = d => `translate(${(d.x + d.dx * d.o.u).toFixed(2)} ${(d.y + d.dy * d.o.u).toFixed(2)})`;
  const maten = n => { const [b, h, s] = MAAT[n]; return { href: `assets/dier/${n}.webp`, x: -b * s / 2, y: 3 - h * s, width: b * s, height: h * s }; };
  const html = (d, i) => { const m = maten(d.o.beeld); return `<g id="w-dier-${i}" data-land="${d.f}" pointer-events="none" transform="${plek(d)}"><ellipse cx="2" cy="1.5" rx="${(m.width * .36).toFixed(1)}" ry="5" fill="#18121e" opacity=".32"/><g transform="${lijf(d)}"><image ${Object.entries(m).map(([a, v]) => `${a}="${v}"`).join(' ')}/></g></g>`; };
  const dingen = () => LIJST.map((d, i) => { if (d.f === undefined) d.f = land(d); return [d.y + d.dy * d.o.u, html(d, i)]; });
  const zet = d => { const e = document.getElementById('w-dier-' + LIJST.indexOf(d)); if (!e) return; e.setAttribute('transform', plek(d)); e.lastChild.setAttribute('transform', lijf(d)); const im = e.lastChild.firstChild, m = maten(d.o.beeld); if (im.getAttribute('href') !== m.href) for (const a in m) im.setAttribute(a, m[a]); };

  /* ---------- wat ze doen ---------- */
  const loop = (d, tl) => { const naar = d.wijd ? 0 : 1, van = d.o.u, w = { u: 0 }, n = Math.max(2, Math.round(Math.hypot(d.dx, d.dy) / 14)); d.wijd = !d.wijd; if (d.soort === 'schaap') d.o.beeld = 'schaap'; d.k = Math.sign(d.dx) * (naar ? 1 : -1);
    tl.to(w, { u: 1, duration: 1.9, ease: 'sine.inOut', onUpdate: () => { const s = w.u * n, b = w.u < 1 ? Math.abs(Math.sin(s * Math.PI)) : 0; d.o.u = van + (naar - van) * w.u; d.o.z = b * 2.6; d.o.r = (Math.floor(s) % 2 ? 1 : -1) * .08 * b; } }).call(() => { if (d.soort === 'schaap') d.o.beeld = 'graas'; }, null, '+=.4').to({}, { duration: .1 }); };
  const pik = (d, tl) => { for (let i = 0; i < 3; i++) tl.to(d.o, { r: .26, duration: .16 }).to(d.o, { r: 0, duration: .2 }); tl.to(d.o, { r: -.24, duration: .2 }, '+=.3').to(d.o, { z: 9, duration: .16, yoyo: true, repeat: 1 }).to(d.o, { r: 0, duration: .25 }, '+=.2'); };
  const spring = (d, tl) => { const naar = d.wijd ? 0 : 1, van = d.o.u; d.wijd = !d.wijd; d.k = Math.sign(d.dx) * (naar ? 1 : -1); for (const [a, b] of [[van, .5], [.5, naar]]) { const w = { u: 0 }; tl.to(w, { u: 1, duration: .44, ease: 'sine.inOut', onUpdate: () => { d.o.u = a + (b - a) * w.u; d.o.z = Math.sin(w.u * Math.PI) * 20; } }, '+=.3'); } tl.to(d.o, { r: .14 * d.k, duration: .18 }, '+=.4').to(d.o, { r: 0, duration: .2 }); };
  /* de mol wroet: hij duikt met zijn neus in de grond en kijkt weer op. De ezel schudt nee en zwiept met zijn achterkant omhoog */
  const wroet = (d, tl) => { for (let i = 0; i < 4; i++) tl.to(d.o, { r: .3, duration: .1 }).to(d.o, { r: .16, duration: .1 }); tl.to(d.o, { r: -.2, duration: .25 }, '+=.2').to(d.o, { r: 0, duration: .25 }, '+=.7'); };
  const bok = (d, tl) => { for (let i = 0; i < 2; i++) tl.to(d.o, { r: .2, z: 5, duration: .16, ease: 'power2.out' }).to(d.o, { r: 0, z: 0, duration: .18, ease: 'power2.in' }); tl.call(() => { d.k = -d.k; }, null, '+=.5'); };
  /* de kat kijkt om, schudt even en kijkt weer terug */
  const kijk = (d, tl) => { tl.call(() => { d.k = -d.k; }).to(d.o, { r: .1, duration: .2 }, '+=.7').to(d.o, { r: -.08, duration: .15 }).to(d.o, { r: 0, duration: .15 }).to(d.o, { z: 7, duration: .15, yoyo: true, repeat: 1 }, '+=.5').call(() => { d.k = -d.k; }); };
  const DOE = { schaap: loop, haan: pik, geit: spring, das: loop, varken: loop, gans: loop, haas: spring, mol: wroet, ezel: bok, hond: spring, kat: kijk };
  let nr = 0, tl = null;
  const doe = i => { const d = LIJST[i]; if (!d || tl) return; tl = gsap.timeline({ onUpdate: () => zet(d), onComplete: () => { tl = null; zet(d); } }); DOE[d.soort](d, tl); return tl; };
  const rust = () => typeof S !== 'undefined' && !!S && !S.einde && ANI.aan() && !ANI.RM && !REGIE.bezig && !ANI.straks && !document.hidden && BORD.kaart() && !BORD.kaart().closest('[hidden]');
  const straks = () => gsap.delayedCall(3.5 + Math.random() * 3, () => { if (rust() && Math.max(...LIJST.map(d => d.o.z)) === 0) { nr = (nr + 1 + Math.floor(Math.random() * (LIJST.length - 1))) % LIJST.length; doe(nr); } straks(); });
  if (LIJST.length) addEventListener('load', () => { for (const n in MAAT) new Image().src = `assets/dier/${n}.webp`; straks(); });
  return { dingen, doe, rust, LIJST };
})();
