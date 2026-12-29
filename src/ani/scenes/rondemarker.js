/* EEN NIEUWE RONDE · kartonnen letters worden een voor een overeind gezet, midden op het bord (ronde1-b, Q 28-12 19:11 UTC: "dit mag ook
   gewoon elke keer de ronde marker zijn"), en vanuit de hoofdstad springen alle poppetjes op (st-ronde-2c). De laatste ronde staat in laatste.js. In ronde I stroomt eerst de kleur
   over de inkttekening van de opzet (INKT). Alles is 1,3 keer zo snel als in het voorstel, dat vroeg Q. */
(() => {
  const K = 1.3, ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'], KEER = .46;
  /* de poppetjes springen op, van de hoofdstad naar de rand */
  const golf = e => {
    const [x0, y0] = WERELD.legerPlek(0), l = T.flatMap((_, f) => { if (!S.a[f]) return []; const [x, y] = WERELD.legerPlek(f); return [[f, Math.hypot(x - x0, y - y0) / 480 / K]]; }), o = { u: 0 }, D = Math.max(...l.map(q => q[1])) + 1.3;
    const doe = () => l.forEach(([f, na]) => { const u = o.u - na, L = e.ctx && e.ctx.los(f), el = document.getElementById('w-leger-' + f), hoe = i => { const v = u - i * .04; return v > 0 && v < KEER ? { z: Math.sin(v / KEER * Math.PI) * 30 } : v >= KEER && v < 1 ? LEGER.inveer(v - KEER, .8) : null; };
      if (L) L.st.forEach((q, i) => { if (q.loopt) return; const h = hoe(i); q.s.z = h && h.z || 0; }); else if (el) el.querySelectorAll('.w-stuk').forEach((s, i) => LEGER.pas(s, hoe(i), s.dataset.r === '1')); });
    return gsap.to(o, { u: D, duration: D, ease: 'none', onUpdate: doe });
  };
  ANI.scene('ronde', { titel: 'Een nieuwe ronde', code: 'b-ronde', versies: {
    A(e) {
      const tl = gsap.timeline(), eerst = e.rd === 1 && typeof INKT !== 'undefined' && INKT.aan; if (eerst) tl.add(INKT.kleur(), 0);
      /* de laatste ronde heeft een eigen aankondiging (laatste.js); als de stoet halt houdt springen de poppetjes op */
      if (e.laatste) { tl.add(LAATSTE.speel(e), 0); if (e.i >= 0) tl.call(() => WERELD.verberg('zegel', e.i, false), null, LAATSTE.WEG + 1); return tl.add(golf(e), LAATSTE.HALT); }
      const t0 = tl.duration();
      if (e.i >= 0) tl.call(() => WERELD.verberg('zegel', e.i, false), null, t0 + .5);
      const r = BORD.kaart().getBoundingClientRect(), d = SC.el(`<div>${[...'RONDE'].map(c => `<span>${HUIS.woord(c)}<i></i></span>`).join('')}<span class="groot">${HUIS.woord(ROM[e.rd] || String(e.rd))}<i></i></span></div>`, 'ani-ronde'), l = d.querySelectorAll('span');
      const x0 = Math.max(0, r.left), x1 = Math.min(innerWidth, r.right), y0 = Math.max(0, r.top), y1 = Math.min(innerHeight, r.bottom);
      d.style.cssText = `left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px;--h:${Math.min(y1 - y0, (x1 - x0) * .62)}px`; if (e.ctx) e.ctx.tmp(d);
      gsap.set(l, { transformOrigin: '50% 100%', scaleY: .08, opacity: 0 });
      tl.add(golf(e), t0).to(l, { scaleY: 1, opacity: 1, duration: .6 / K, stagger: .2 / K, ease: 'power2.out' }, t0);
      l.forEach((s, i) => tl.to(s, { keyframes: [{ rotation: 5, duration: .1 }, { rotation: -4, duration: .13 }, { rotation: 2, duration: .115 }, { rotation: 0, duration: .1 }] }, t0 + (.6 + i * .2) / K));
      const uit = t0 + 5.4 / K;
      return tl.to(l, { scaleY: .08, opacity: 0, duration: .5 / K, stagger: .09 / K, ease: 'power2.in' }, uit).call(() => d.remove());
    } } });
})();
