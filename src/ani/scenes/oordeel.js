/* Het Oordeel: gelegd, verschoven, gevallen. De hardste klap van het spel. */
(() => {
  const K = ANI.KL, bomPlek = f => { const [x, y] = BORD.plek(f); return [x - 28, y - 26]; };
  const zon = `<circle r="24" fill="#18121e" stroke="#f4bd3a" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0-28L4-40L-4-40Z" fill="#f4bd3a"/>`).join('')}`;

  /* een zwarte zon zakt uit de lucht en blijft boven het gebied hangen */
  ANI.scene('oordeel-leg', { titel: 'Het Oordeel wordt geveld', code: 'k-oordeel', versies: {
    A(e) {
      const tl = gsap.timeline(), q = bomPlek(e.f), schaduw = SC.vlak(e.f, '#18121e', 0), z = BORD.maak(zon, q[0], q[1] - 260); if (!z) return tl;
      e.ctx.tmp(z); if (schaduw) e.ctx.tmp(schaduw.parentNode);
      tl.fromTo(z, { opacity: 0, scale: 2.2, transformOrigin: '50% 50%' }, { opacity: 1, duration: .2 })
        .to(z, { y: q[1], scale: 1, rotation: 180, duration: .75, ease: 'power2.inOut' }, 0);
      if (schaduw) tl.to(schaduw, { opacity: .55, duration: .5 }, .2).to(schaduw, { opacity: 0, duration: .5 }, 1);
      tl.call(() => { const P = SC.sch(q), s = SC.sc(); ANI.burst(P.x, P.y, 12, K.as, 3 * s, { soort: 'gloed', s: 7 * s, life: .7 }); ANI.schud(BORD.kaart(), 3, 200); }, null, .75)
        .to(z, { opacity: 0, duration: .25 }, 1.1);
      return tl;
    } } });

  ANI.scene('oordeel-schuift', { titel: 'Het Oordeel schuift door', code: 'k-wending', versies: {
    A(e) { return SC.sprong(zon, bomPlek(e.van), bomPlek(e.naar), { duur: .6, van: 1, hoog: 70 }); } } });

  /* drie hartslagen, duisternis, dan de klap */
  ANI.scene('oordeel-valt', { titel: 'Het Oordeel valt', code: 'k-valt', versies: {
    A(e) {
      const tl = gsap.timeline(), b = BORD.plek(e.f), r = SC.rand(e.f, '#ff7a4d', 14), licht = { t: 0 };
      tl.to(ANI.cam, { donker: .6, duration: .5, ease: 'power1.in' }, 0);
      if (r) { e.ctx.tmp(r.parentNode); [0, .32, .64].forEach((t, i) => tl.fromTo(r, { opacity: 1, attr: { 'stroke-width': 22 + i * 6 } }, { opacity: .15, attr: { 'stroke-width': 8 }, duration: .28, ease: 'power2.out' }, t)); }
      /* een straal uit de lucht */
      let l = null;
      tl.call(() => { l = ANI.laag(() => { const P = SC.sch(b), s = SC.sc(); const c = ANI.ctx; c.globalCompositeOperation = 'lighter'; c.globalAlpha = licht.t; const g = c.createLinearGradient(P.x, 0, P.x, P.y); g.addColorStop(0, 'rgba(255,241,192,0)'); g.addColorStop(1, 'rgba(255,241,192,.95)'); c.fillStyle = g; const w = 46 * s * (1.2 - licht.t * .5); c.fillRect(P.x - w / 2, 0, w, P.y); ANI.gloed(P.x, P.y, 90 * s * licht.t, '#fff1c0', licht.t); }); }, null, .9)
        .to(licht, { t: 1, duration: .16, ease: 'power3.in' }, .9)
        .call(() => {
          const P = SC.sch(b), s = SC.sc(), o = { t: 0 };
          ANI.flits(1, '#fff1c0'); ANI.hitstop(110); ANI.schud(BORD.kaart(), 16, 650);
          ANI.burst(P.x, P.y, 46, K.vuur, 11 * s, { g: .16, soort: 'vonk', s: 4 * s }); ANI.burst(P.x, P.y, 22, K.as, 7 * s, { g: .3, soort: 'brok', spin: .4, s: 7 * s }); ANI.rook(P.x, P.y, 16, null, 44 * s);
          const g = ANI.laag(() => { ANI.schokgolf(P.x, P.y, o.t * 330 * s, 16 * s, 1 - o.t, .6, '#ff6a2b'); ANI.gloed(P.x, P.y, (60 + 160 * o.t) * s, '#ffb347', (1 - o.t)); });
          gsap.to(o, { t: 1, duration: .9, ease: 'power2.out', onComplete: () => ANI.weg(g) });
          e.ctx.tel(e.f, e.n, '#c2281a');
        }, null, 1.06)
        .to(licht, { t: 0, duration: .3, onComplete: () => ANI.weg(l) }, 1.1)
        .to(ANI.cam, { donker: 0, duration: .7, ease: 'power1.out' }, 1.25);
      if (e.doden) tl.add(SC.zweef('−' + e.doden, b, '#ff9079', { maat: 58, duur: 1 }), 1.15);
      if (r) tl.set(r, { opacity: 0 }, 1.06);
      return tl.to({}, { duration: .2 });
    } } });

  /* De Wending legt een pijl: hij schiet uit het gebied naar de buur */
  ANI.scene('pijl', { titel: 'De Wending legt een pijl', code: 'k-wending', versies: {
    A(e) {
      const a = BORD.plek(e.van), b = BORD.plek(e.naar), g = BORD.maak(`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/>`), tl = gsap.timeline(); if (!g) return tl;
      return tl.fromTo(g.firstChild, { drawSVG: '0% 0%' }, { drawSVG: '0% 55%', duration: .3, ease: 'power2.out' }).to(g, { opacity: 0, duration: .25, onComplete: () => g.remove() });
    } } });
})();
