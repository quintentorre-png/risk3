/* Het Oordeel: gelegd, verschoven, gevallen. De hardste klap van het spel. */
(() => {
  
  /* Het Oordeel is het zwaard van Damocles (Q, ronde 2, schets ooD): het zakt aan een touw uit de lucht en blijft
     boven het gebied hangen. Het bord tekent het hangende zwaard zelf (WERELD); hier staat alleen wat er beweegt. */
  const zw = () => SCHETSLAAG.zwaardSvg(), hang = f => WERELD.zwaardPlek(f);
  ANI.scene('oordeel-leg', { titel: 'Het Oordeel komt boven een gebied te hangen', code: 'k-oordeel', versies: {
    A(e) {
      const tl = gsap.timeline(), q = hang(e.f), schaduw = SC.vlak(e.f, '#18121e', 0), z = BORD.maak(zw(), q[0], q[1] - 760); if (!z) return tl;
      e.ctx.tmp(z); if (schaduw) e.ctx.tmp(schaduw.parentNode);
      tl.to(z, { y: q[1], duration: .8, ease: 'back.out(1.3)' }, 0)
        .fromTo(z, { rotation: 7, svgOrigin: `${q[0]} ${q[1] - 1400}` }, { rotation: 0, duration: 1.3, ease: 'elastic.out(1.4,.3)' }, .5);
      if (schaduw) tl.to(schaduw, { opacity: .5, duration: .5 }, .2).to(schaduw, { opacity: 0, duration: .5 }, 1.2);
      tl.call(() => ANI.schud(BORD.kaart(), 3, 220), null, .75);
      return tl;
    } } });

  /* De Wending verplaatst alleen het hangende zwaard: het gaat niet af (Q) */
  ANI.scene('oordeel-schuift', { titel: 'Het Oordeel schuift door', code: 'k-wending', versies: {
    A(e) {
      const tl = gsap.timeline(), a = hang(e.van), b = hang(e.naar), z = BORD.maak(zw(), a[0], a[1]); if (!z) return tl;
      e.ctx.tmp(z); const kant = b[0] > a[0] ? 1 : -1;
      return tl.to(z, { x: b[0], y: b[1], duration: .75, ease: 'power2.inOut' }, 0)
        .to(z, { rotation: -9 * kant, duration: .3, ease: 'power1.out', transformOrigin: '50% 0%' }, 0)
        .to(z, { rotation: 0, duration: .9, ease: 'elastic.out(1.3,.3)' }, .45);
    } } });

  /* het laatste draadje breekt: het zwaard valt, dan de klap uit de schets (het zwaard blijft even in de grond staan) */
  ANI.scene('oordeel-valt', { titel: 'Het Oordeel valt', code: 'k-valt', versies: {
    A(e) {
      const tl = gsap.timeline(), b = BORD.plek(e.f), q = hang(e.f), z = BORD.maak(zw(), q[0], q[1]), r = SC.rand(e.f, '#ff5a3a', 14);
      const klap = { d: 5.6, f(t) { SCHETS.S.ooD.f(9.42 + t); } }, alles = !(heeft(e.ctx.O, e.f, 'vest') || e.f === 0);
      if (z) e.ctx.tmp(z);
      if (r) { e.ctx.tmp(r.parentNode); [0, .3].forEach(t => tl.fromTo(r, { opacity: 1 }, { opacity: .15, duration: .26, ease: 'power2.out' }, t)); tl.set(r, { opacity: 0 }, .72); }
      if (z) tl.fromTo(z, { rotation: -3, transformOrigin: '50% 0%' }, { rotation: 3, duration: .08, yoyo: true, repeat: 5 }, 0)
        .to(z, { y: q[1] + 175, duration: .16, ease: 'power3.in' }, .56).set(z, { opacity: 0 }, .72);
      tl.add(SCHETSLAAG.speel(klap, 3.5, { zet: { doel: e.f, alles: alles ? 1 : 0 }, geenStuk: true }), .72)
        .call(() => { ANI.hitstop(110); ANI.schud(BORD.kaart(), 14, 600); e.ctx.tel(e.f, e.n, '#c2281a'); }, null, .74);
      if (e.doden) tl.add(SC.zweef('−' + e.doden, b, '#ff9079', { maat: 58, duur: 1 }), .9);
      return tl;
    } } });

  /* De Wending legt een pijl: hij schiet uit het gebied naar de buur */
  ANI.scene('pijl', { titel: 'De Wending legt een pijl', code: 'k-wending', versies: {
    A(e) {
      const a = BORD.plek(e.van), b = BORD.plek(e.naar), g = BORD.maak(`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/>`), tl = gsap.timeline(); if (!g) return tl;
      return tl.fromTo(g.firstChild, { drawSVG: '0% 0%' }, { drawSVG: '0% 55%', duration: .3, ease: 'power2.out' }).to(g, { opacity: 0, duration: .25, onComplete: () => g.remove() });
    } } });
})();
