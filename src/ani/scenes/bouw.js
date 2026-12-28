/* Steden: bouwen en slopen */
(() => {
  const plekVan = e => { const L = PL[e.f]; return (L.s && L.s[e.plek]) || L.leg; };
  const STADKLEUR = { boer: ['#ead07f', '#6b4630', '#f4bd3a'], vest: ['#e4ddca', '#a9a493', '#fff'], toren: ['#ff7a1a', '#3c4454', '#ffb35c'] };

  /* bouw: stof, twee klappen, en de stad ploft uit de lucht op zijn plek */
  ANI.scene('bouw', { titel: 'Een stad bouwen', code: 'k-bouwen', versies: {
    A(e) {
      const tl = gsap.timeline(), q = plekVan(e), kl = STADKLEUR[e.soort] || ANI.KL.goud;
      /* het spel heeft de stad al getekend; de regie houdt hem uit beeld tot hij hier geland is */
      const y = q[1] + 14, stad = BORD.maak(WERELD.stad(e.soort), q[0], y - 170); if (!stad) return tl;
      e.ctx.tmp(stad); gsap.set(stad, { opacity: 0 });
      const klop = () => { const P = SC.sch(q); ANI.stof(P.x, P.y + 14 * SC.sc(), 5, null, 3.5 * SC.sc()); };
      tl.call(klop, null, 0).call(klop, null, .16)
        .to(stad, { opacity: 1, duration: .08 }, .22).to(stad, { y, duration: .3, ease: 'power3.in' }, .22)
        .call(() => { const P = SC.sch(q), s = SC.sc(); ANI.stof(P.x, P.y + 16 * s, 9, null, 5 * s); ANI.burst(P.x, P.y, 10, kl, 4 * s, { soort: 'vonk', g: .1, s: 3 * s }); ANI.schud(BORD.kaart(), 3, 180); })
        .to(stad, { scaleY: .78, scaleX: 1.15, duration: .07, transformOrigin: '50% 100%' }).to(stad, { scaleY: 1, scaleX: 1, duration: .3, ease: 'elastic.out(1,.45)' })
        .call(() => { WERELD.verberg('stad', e.f + '-' + e.plek, false); stad.remove(); });
      return tl;
    } } });

  ANI.scene('sloop', { titel: 'Een stad verdwijnt', versies: {
    A(e) {
      return gsap.timeline().call(() => { const P = SC.sch(plekVan(e)), s = SC.sc(); ANI.burst(P.x, P.y, 14, ANI.KL.steen, 5 * s, { soort: 'brok', g: .25, spin: .3, s: 6 * s }); ANI.rook(P.x, P.y, 6, null, 16 * s); }).to({}, { duration: .35 });
    } } });
})();
