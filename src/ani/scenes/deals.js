/* Deals en dreigen: akkoord, afgewezen, dreigen en verraad. Alleen tekens, geen woorden.
   Wat blijft liggen (het groene koord van een vrede, het zwaard van een dreigement) tekent REGIE.sync uit de stand. */
(() => {
  const px = (el, o) => gsap.set(el, Object.assign({ position: 'fixed', left: 0, top: 0, xPercent: -50, yPercent: -50 }, o));
  const INK = SC.INK, LN = SC.LN;
  /* het perkament met links en rechts de twee spelers als lakbolletje in hun kleur */
  const rol = (a, b) => `<svg class="ani-rol" viewBox="-150 -70 300 140"><g class="links"><path d="M-112-42H0V42H-112Z" fill="#efe3c4" ${LN} stroke-width="4"/><rect x="-126" y="-52" width="22" height="104" rx="11" fill="#d9c48f" ${LN} stroke-width="4"/><circle cx="-56" r="22" fill="${PC[a]}" ${LN} stroke-width="4"/></g><g class="rechts"><path d="M0-42H112V42H0Z" fill="#efe3c4" ${LN} stroke-width="4"/><rect x="104" y="-52" width="22" height="104" rx="11" fill="#d9c48f" ${LN} stroke-width="4"/><circle cx="56" r="22" fill="${PC[b]}" ${LN} stroke-width="4"/></g><path class="ruil" d="M-16-6H12L6-13M16 6H-12L-6 13" fill="none" ${LN} stroke-width="4"/><g class="lak" opacity="0"><path d="M0-30Q18-34 24-18Q38-8 30 8Q32 26 14 28Q0 38-14 28Q-32 28-29 8Q-38-8-24-18Q-18-34 0-30Z" fill="#c2182b" ${LN} stroke-width="4"/><path d="M-8 1L-2 8L9-7" fill="none" stroke="#ffe9c9" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
  const tussen = (a, b) => { const A = SC.middenVan(SC.fiche(a)), B = SC.middenVan(SC.fiche(b)), m = SC.middenVan(BORD.kaart()); return { x: (A.x + B.x) / 2 * .35 + m.x * .65, y: m.y + m.h * .22 }; };
  const open = (e, tl) => {
    const m = tussen(e.van, e.naar), d = SC.el(rol(e.van, e.naar), 'ani-deal');
    px(d, { x: m.x, y: m.y, scaleX: .1, scaleY: .8, opacity: 0 });
    tl.to(d, { scaleX: 1, scaleY: 1, opacity: 1, duration: .25, ease: 'back.out(1.6)' });
    [e.van, e.naar].forEach(p => { const f = SC.fiche(p); if (f) tl.fromTo(f, { scale: 1.08 }, { scale: 1, duration: .3, clearProps: 'scale' }, 0); });
    return { d, m };
  };

  /* akkoord (d-ja): een lakzegel slaat op het perkament */
  ANI.scene('deal', { titel: 'Deal: akkoord', code: 'd-ja', versies: {
    A(e) {
      const tl = gsap.timeline(), { d, m } = open(e, tl), lak = d.querySelector('.lak');
      tl.set(lak, { opacity: 1 }).fromTo(lak, { scale: 3.2, transformOrigin: '50% 50%' }, { scale: 1, duration: .16, ease: 'power3.in' }, '+=.2')
        .call(() => { ANI.burst(m.x, m.y, 12, ['#c2182b', '#ffd84a', '#fff'], 5, { soort: 'vonk', s: 3 }); ANI.schud(d, 5, 200); })
        .to(d, { scale: .3, y: m.y + 60, opacity: 0, duration: .25, ease: 'power2.in' }, '+=.55').call(() => d.remove());
      /* de vrede komt echt op het bord te liggen: het koord loopt één keer om het gebied */
      if (e.f != null) { const r = SC.rand(e.f, '#3fbf6a', 11); if (r) tl.fromTo(r, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: .5 }, .55).to(r, { opacity: 0, duration: .3, onComplete: () => SC.wegMet(r) }); }
      return tl;
    } } });

  /* afgewezen (d-nee): het perkament scheurt doormidden */
  ANI.scene('deal-nee', { titel: 'Deal: afgewezen', code: 'd-nee', versies: {
    A(e) {
      const tl = gsap.timeline(), { d } = open(e, tl), f = SC.fiche(e.naar);
      if (f) tl.to(f, { x: 5, duration: .06, yoyo: true, repeat: 5, clearProps: 'x' }, '+=.1'); /* hij schudt zijn hoofd */
      tl.to(d.querySelector('.ruil'), { opacity: 0, duration: .08 })
        .to(d.querySelector('.links'), { x: -34, y: 30, rotation: -16, duration: .4, ease: 'power2.in', transformOrigin: '100% 0%' }, '<')
        .to(d.querySelector('.rechts'), { x: 34, y: 36, rotation: 14, duration: .4, ease: 'power2.in', transformOrigin: '0% 0%' }, '<')
        .to(d, { opacity: 0, duration: .2 }, '-=.15').call(() => d.remove());
      return tl;
    } } });

  /* dreigen (d-dreig): er zakt een zwaard aan een draadje boven het gebied dat hij anders pakt */
  ANI.scene('dreig', { titel: 'Dreigen', code: 'd-dreig', versies: {
    A(e) {
      const tl = gsap.timeline(); if (e.f == null) return tl;
      const q = BORD.plek(e.f), p = [q[0] + 30, q[1] - 6], g = BORD.maak(REGIE.zwaardHtml(e.van), p[0], p[1] - 56) /* waar REGIE hem daarna laat hangen */; if (!g) return tl;
      e.ctx.tmp(g);
      const r = SC.rand(e.f, BORD.kleur(e.van), 12);
      tl.fromTo(g, { y: p[1] - 330, opacity: 0 }, { y: p[1] - 56, opacity: 1, duration: .45, ease: 'bounce.out' })
        .fromTo(g, { rotation: -9, transformOrigin: '50% 0%' }, { rotation: 9, duration: .3, yoyo: true, repeat: 2, ease: 'sine.inOut' });
      if (r) tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: .12, yoyo: true, repeat: 3, onComplete: () => SC.wegMet(r) }, .3);
      return tl; /* REGIE ruimt dit zwaard op en hangt op dezelfde plek het blijvende neer */
    } } });

  /* verraad (d-verraad): het koord knapt en alles schudt. Er blijft geen gebroken schakel liggen (Q). */
  ANI.scene('verraad', { titel: 'Verraad', code: 'd-verraad', versies: {
    A(e) {
      const tl = gsap.timeline(), f = e.f != null ? e.f : null, m = SC.middenVan(BORD.kaart());
      if (f != null) {
        const r = SC.rand(f, '#3fbf6a', 12), P = SC.sch(BORD.plek(f));
        if (r) tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: .25 }).to(r, { attr: { stroke: '#e8455f', 'stroke-dasharray': '26 30' }, duration: .01 }, '+=.3')
          .call(() => { SC.klap(BORD.plek(f), '#e8455f', 60); ANI.burst(P.x, P.y, 22, ['#3fbf6a', '#e8455f', '#fff'], 8, { soort: 'brok', spin: .4, g: .25, s: 5 * SC.sc() }); ANI.schud(BORD.kaart(), 9, 420); ANI.flits(.25, '#e8455f'); })
          .to(r, { opacity: 0, strokeWidth: 30, duration: .45, onComplete: () => SC.wegMet(r) });
      } else tl.call(() => { ANI.schud(BORD.kaart(), 9, 420); ANI.flits(.25, '#e8455f'); ANI.burst(m.x, m.y, 18, ['#3fbf6a', '#e8455f'], 8, { soort: 'brok', g: .25, s: 5 }); });
      /* de anderen schrikken, de verrader springt op */
      [0, 1, 2, 3].forEach(p => { const fi = SC.fiche(p); if (fi) tl.fromTo(fi, p === e.van ? { scale: 1.14 } : { x: 4 }, p === e.van ? { scale: 1, duration: .4, ease: 'elastic.out(1,.4)', clearProps: 'scale' } : { x: 0, duration: .07, yoyo: true, repeat: 5, clearProps: 'x' }, .6); });
      return tl.to({}, { duration: .2 });
    } } });
})();
