/* Steden: slopen. Het bouwen staat in ronde3.js */
(() => {
  const plekVan = e => { const L = PL[e.f]; return (L.s && L.s[e.plek]) || L.leg; };

  ANI.scene('sloop', { titel: 'Een stad verdwijnt', versies: {
    A(e) {
      return gsap.timeline().call(() => { WERELD.stadPas(e.f, e.plek, null); const P = SC.sch(plekVan(e)), s = SC.sc(); ANI.burst(P.x, P.y, 14, ANI.KL.steen, 5 * s, { soort: 'brok', g: .25, spin: .3, s: 6 * s }); ANI.rook(P.x, P.y, 6, null, 16 * s); }).to({}, { duration: .35 });
    } } });
})();
