/* Legers: lopen, erbij komen, sneuvelen */
(() => {
  /* lopen staat in ronde2.js, hoe de stukken bewegen in ../leger.js */

  /* plaats: de rij schuift op en de nieuwe stukken ploffen neer op hun eigen plek */
  ANI.scene('plaats', { titel: 'Legers erbij', code: 'l-plaatsen', versies: {
    A(e) {
      const k = WERELD.stuks(e.n).length;
      return gsap.timeline().call(() => e.ctx.tel(e.f, e.n0 + e.n, 'val')).to({}, { duration: .55 + (k - 1) * Math.min(.16, .7 / k) });
    } } });

  /* sterf: legers vallen om zonder gevecht (een oordeel elders regelt zijn eigen doden) */
  ANI.scene('sterf', { titel: 'Legers weg', versies: {
    A(e) {
      return gsap.timeline().call(() => e.ctx.tel(e.f, e.n0 - e.n, 'dood')).add(SC.zweef('−' + e.n, BORD.plek(e.f), '#ff9079', { duur: .6 }));
    } } });
})();
