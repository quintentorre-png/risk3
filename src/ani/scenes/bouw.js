/* Steden: slopen. Het bouwen staat in ronde3.js */
(() => {
  const plekVan = e => { const L = PL[e.f]; return (L.s && L.s[e.plek]) || L.leg; };

  ANI.scene('sloop', { titel: 'Een stad verdwijnt', versies: {
    A(e) {
      return gsap.timeline().call(() => { WERELD.stadPas(e.f, e.plek, null); const P = SC.sch(plekVan(e)), s = SC.sc(); ANI.stof(P.x, P.y + 6 * s, 1.1 * s); }).to({}, { duration: .35 });
    } } });
})();
