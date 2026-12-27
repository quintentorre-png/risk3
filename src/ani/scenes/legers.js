/* Legers: lopen, erbij komen, sneuvelen */
(() => {
  const max = (n, m) => Math.min(n, m);

  /* loop: de legers hobbelen één voor één naar het buurgebied; de fiches tellen mee */
  ANI.scene('loop', { titel: 'Legers lopen', code: 'l-lopen', versies: {
    A(e) {
      const tl = gsap.timeline(), a = BORD.plek(e.van), b = BORD.plek(e.naar), k = max(e.n, 6), eind = e.ctx.N.a[e.naar];
      tl.call(() => e.ctx.tel(e.van, e.van0 - e.n));
      for (let i = 0; i < k; i++) tl.add(SC.sprong(BORD.soldaat(e.p), a, b, { duur: .36, land: () => { const P = SC.sch(b); ANI.stof(P.x, P.y + 12 * SC.sc(), 2, null, 2 * SC.sc()); if (!e.leeg) e.ctx.tel(e.naar, Math.round(e.naar0 + (eind - e.naar0) * (i + 1) / k)); } }), i * .06);
      if (!e.leeg) tl.call(() => e.ctx.tel(e.naar, eind));
      return tl;
    } } });

  /* plaats: nieuwe legers vallen uit de lucht op hun gebied */
  ANI.scene('plaats', { titel: 'Legers erbij', code: 'l-plaatsen', versies: {
    A(e) {
      const tl = gsap.timeline(), b = BORD.plek(e.f), k = max(e.n, 4);
      for (let i = 0; i < k; i++) {
        const g = BORD.maak(BORD.soldaat(e.p), b[0] + (i - (k - 1) / 2) * 16, b[1] - 120); if (!g) continue;
        tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: .08 }, i * .07).to(g, { y: b[1], x: b[0], duration: .3, ease: 'power2.in' }, i * .07)
          .call(() => { g.remove(); e.ctx.tel(e.f, Math.round(e.n0 + e.n * (i + 1) / k), '#f4bd3a'); const P = SC.sch(b); ANI.burst(P.x, P.y, 5, ANI.KL.goud, 2.5 * SC.sc(), { soort: 'gloed', s: 4 * SC.sc(), life: .4 }); });
      }
      return tl.to({}, { duration: .12 });
    } } });

  /* sterf: legers verdwijnen zonder gevecht (een oordeel elders regelt zijn eigen doden) */
  ANI.scene('sterf', { titel: 'Legers weg', versies: {
    A(e) {
      const tl = gsap.timeline(), b = BORD.plek(e.f);
      tl.call(() => { const P = SC.sch(b); ANI.rook(P.x, P.y, 5, null, 14 * SC.sc()); e.ctx.tel(e.f, e.n0 - e.n, '#c2281a'); }).add(SC.zweef('−' + e.n, b, '#ff9079', { duur: .6 }));
      return tl;
    } } });
})();
