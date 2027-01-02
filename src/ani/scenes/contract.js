/* HET DUIVELSPACT · de contracten (regels/pact.js). Het bord tekent de rollen zelf (scherm/contract.js); hier staat alleen wat er beweegt.
   contract-nieuw   aan het begin van een ronde, of na De Zwarte Magiër, vallen de nieuwe rollen een voor een op het bord; wat er nog lag waait eerst weg
   contract         gehaald: de rol springt op, zijn zegel breekt en wat je krijgt vliegt naar boven */
const CONTRACTSPEL = (() => {
  const maak = (ctx, c) => { const [x, y] = CONTRACT.plek(c.f), g = DIEPTE.maak(`<g class="op">${CONTRACT.stuk(c.k, c.p, c.n)}</g>`, 4500 + y); if (!g) return null; g.setAttribute('transform', `translate(${x} ${y})`); if (ctx) ctx.tmp(g); return { g, op: g.querySelector('.op'), x, y, c }; };
  const klaar = s => { WERELD.verberg('contract', s.c.p + '-' + s.c.f, false); DIEPTE.weg(s.g); };
  ANI.scene('contract-nieuw', { titel: 'Het Duivelspact: nieuwe contracten op het bord', code: 'pact-nieuw', versies: {
    A(e) {
      const tl = gsap.timeline(), oud = e.stukken || (e.oud || []).map(c => maak(e.ctx, c)).filter(Boolean), nieuw = e.nieuw.map(c => maak(e.ctx, c)).filter(Boolean);
      oud.forEach((s, i) => tl.to(s.op, { x: 60, y: -130, rotation: 50, opacity: 0, duration: .42, ease: 'power2.in' }, i * .07).call(() => DIEPTE.weg(s.g)));
      const t = oud.length ? .4 : 0;
      nieuw.forEach((s, i) => { gsap.set(s.op, { y: -260, rotation: -24, opacity: 0, transformOrigin: '50% 50%' });
        tl.to(s.op, { opacity: 1, duration: .1 }, t + i * .2).to(s.op, { y: 0, rotation: 5, duration: .34, ease: 'power2.in' }, t + i * .2).to(s.op, { keyframes: [{ rotation: -4, scaleY: .93, duration: .07 }, { rotation: 2, scaleY: 1.03, duration: .1 }, { rotation: 0, scaleY: 1, duration: .12 }] }).call(() => klaar(s)); });
      tl.ruim = () => nieuw.forEach(klaar); return tl;
    } } });
  ANI.scene('contract', { titel: 'Het Duivelspact: een contract is gehaald', code: 'pact-gehaald', versies: {
    A(e) {
      const tl = gsap.timeline(), s = e.stuk || maak(e.ctx, e); if (!s) return tl; const [x, y] = [s.x, s.y];
      const w = BORD.maak(`<text x="${x}" y="${y - 70}" text-anchor="middle" font-family="Kopletter,Alegreya Sans,serif" font-weight="700" font-size="44" fill="#fff3da" stroke="#18121e" stroke-width="9" paint-order="stroke" stroke-linejoin="round">+ ${CONTRACT.woord(e.k, e.n)}</text>`); if (w && e.ctx) e.ctx.tmp(w);
      if (w) gsap.set(w, { opacity: 0 });
      tl.to(s.op, { y: -46, scale: 1.45, rotation: -6, transformOrigin: '50% 50%', duration: .3, ease: 'back.out(2)' }).to(s.op, { keyframes: [{ rotation: 7, duration: .07 }, { rotation: -7, duration: .07 }, { rotation: 0, duration: .07 }] });
      if (w) tl.fromTo(w, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .25, ease: 'back.out(2)' }, '<');
      tl.to({}, { duration: .55 }).to(s.op, { y: -150, scale: .5, rotation: 30, opacity: 0, duration: .36, ease: 'power2.in' }); if (w) tl.to(w, { opacity: 0, y: -34, duration: .3 }, '<'); 
      return tl.call(() => { DIEPTE.weg(s.g); if (w) w.remove(); });
    } } });
  return { maak };
})();
