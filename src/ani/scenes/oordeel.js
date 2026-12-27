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

  /* De Wending (schets weB) verplaatst alleen het hangende zwaard, het gaat niet af (Q): eerst vloeit de schaduw
     als inkt over de grens het andere gebied in, dan volgt het zwaard zijn schaduw en blijft daar hangen. */
  ANI.scene('oordeel-schuift', { titel: 'De Wending: het Oordeel schuift door', code: 'k-wending', versies: {
    A(e) {
      const { P, io, uit, mix, vloei, VP, hz, TAU, doemrand, zwSchaduw, zwaardH, ring } = SCHETSLAAG.h;
      const punt = f => { const q = hang(f); return [q[0], q[1] + 123]; }, a = punt(e.van), b = punt(e.naar), ca = WERELD_VELD[e.van].c, cb = WERELD_VELD[e.naar].c;
      const waar = w => [mix(a[0], b[0], w), mix(a[1], b[1], w) - Math.sin(w * Math.PI) * 60];
      const sc = { d: 2.6, f(t) {
        const c = ANI.ctx, vs = io(P(t, .15, .9)), v = io(P(t, .85, 1.35)), na = t - 1.35, sl = na < 0 ? 0 : Math.exp(-na * 2.6) * Math.sin(na * 8) * .05, weg = 1 - P(t, 2.2, 2.6);
        const vlek = (f, [x0, y0], q) => { if (q <= 0) return; c.save(); c.clip(VP[f]); const p = []; for (let i = 0; i < 22; i++) { const h = i / 22 * TAU, R = q * 320 * (1 + .16 * Math.sin(h * 3 + t * 2) + .1 * hz(i, f)); p.push([x0 + Math.cos(h) * R, y0 + Math.sin(h) * R * .8]); } c.globalAlpha *= .6 * weg; c.fillStyle = '#1a0a18'; c.fill(vloei(p)); c.restore(); };
        vlek(e.van, ca, 1 - vs); vlek(e.naar, cb, vs); doemrand(e.van, t, (1 - vs) * weg); doemrand(e.naar, t, vs * weg);
        zwSchaduw(mix(a[0], b[0], vs), mix(a[1], b[1], vs) + 70, .7 * weg);
        if (v > 0 && v < 1) for (let j = 3; j > 0; j--) { const w = Math.max(0, v - j * .12); zwaardH(t, ...waar(w), 0, .16, .42); }
        zwaardH(t, ...waar(v), sl, 1, .42);
        if (na > 0) ring(b[0], b[1] + 60, uit(P(na, 0, .5)) * 170, 22, '#ff7a5a', 1 - P(na, 0, .5), .55);
      } };
      return SCHETSLAAG.speel(sc, sc.d, { vast: true });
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
