/* EAGLE'S FLIGHT · aan het begin van een ronde vliegt de adelaar naar zijn nieuwe gebied. Gaat het zegel net open, dan komt hij van buiten het bord. */
(() => {
  ANI.scene('arend', { titel: "Eagle’s Flight: de adelaar verhuist", versies: {
    A(e) {
      const tl = gsap.timeline(), b = AREND.plek(e.naar), a = e.van == null ? [b[0] < 684 ? 1500 : -130, -120] : AREND.plek(e.van), ver = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const duur = Math.max(1.3, Math.min(2.1, .9 + ver / 700)), hoog = 70 + ver * .16, o = { t: 0 }, kant = b[0] > a[0] ? -1 : 1; let s = null, g = null, strook = null;
      const zet = () => {
        if (!g) return; const t = o.t, op = Math.sin(t * Math.PI), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
        gsap.set(s, { x, y: y + AREND.LAAG, scale: 1 - .35 * op, opacity: 1 - .45 * op });
        /* hoe hoger, hoe groter; hij helt naar voren bij het vertrek en remt rechtop bij de landing */
        const m = 1 + .55 * op; g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - hoog * op).toFixed(1)}) rotate(${(kant * (t - .5) * 26 * op).toFixed(1)}) scale(${(m * kant).toFixed(3)} ${m.toFixed(3)})`);
        /* onderweg slaat hij door, halverwege zweeft hij even */
        const tel = t * duur, f = t > .42 && t < .62 ? 0 : Math.floor(tel * 17) % AREND.N; strook.setAttribute('x', -100 * f);
      };
      return tl.call(() => { s = BORD.maak(AREND.schaduw); g = BORD.maak(AREND.vogel()); if (g) strook = g.querySelector('image'); zet(); })
        .to(o, { t: 1, duration: duur, ease: 'sine.inOut', onUpdate: zet })
        .call(() => { if (s) s.remove(); if (g) g.remove(); g = null; WERELD.verberg('arend', e.naar, false); SC.wolkjes([b[0], b[1] + AREND.LAAG], 6, '#f0e4c4', .9); })
        .to({}, { duration: .35 });
    } } });
})();
