/* INKT · tijdens de opzet is het bord een inkttekening en hebben alleen jouw landen kleur. Begint ronde I, dan stroomt de kleur vanuit de
   hoofdstad over het hele bord (ronde1-b, goedgekeurd door Q 28-12 19:11 UTC). WERELD roept teken() aan na elke tekening van het bord,
   de scène 'ronde' roept kleur() aan. De inkt ligt op de grond: legers en gebouwen houden hun kleur. */
const INKT = (() => {
  let g = null, sleutel = '', stroomt = false;
  const R = 'x="-900" y="-500" width="3600" height="2200"', aan = () => typeof WERELD_BORD !== 'undefined' && !!S && !S.einde && !S.rd;
  const weg = () => { if (g) { g.querySelectorAll('rect').forEach(r => gsap.killTweensOf(r)); g.remove(); } g = null; sleutel = ''; stroomt = false; };
  /* van wie het scherm is; op de tv en bij alleen computers: wie er aan de beurt is */
  const wie = () => { const v = S.vraag; return !ONLINE.tv && mens(scherm) ? scherm : v ? v.p : -1; };
  const teken = () => {
    const d = document.getElementById('w-dyn'); if (!d) return;
    /* de ronde begint: de inkt blijft liggen tot de kleur eroverheen stroomt */
    if (!aan()) { if (g && !stroomt && !ANI.straks && !REGIE.bezig) weg(); else if (g && g.nextSibling !== d) d.before(g); return; }
    const p = wie(), l = p < 0 ? [] : S.o.flatMap((q, f) => q === p ? [f] : []), s = l.join();
    /* een schuur of bergtop die voor een leger ligt, staat boven de inkt: die krijgt dezelfde bruine tint als hij niet op jouw land staat */
    d.querySelectorAll('.w-voor').forEach(e => e.classList.toggle('w-bruin', !l.includes(+e.dataset.land)));
    if (g && g.isConnected && s === sleutel) { if (g.nextSibling !== d) d.before(g); return; }
    const nieuw = !g; weg(); sleutel = s; g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'w-inkt'; g.setAttribute('pointer-events', 'none');
    g.innerHTML = `<defs><mask id="w-inktgat" maskUnits="userSpaceOnUse" ${R}><rect ${R} fill="#fff"/><path d="${l.map(f => WERELD_VELD[f].d || T[f].d).join('')}" fill="#000"/><ellipse rx="0" ry="0" fill="#000"/></mask></defs>`
      + [['#8a8a8a', 'saturation', 1], ['#ecdcb6', 'screen', .62], ['#e9d3a2', 'multiply', 1]].map(([k, m, a]) => `<rect ${R} fill="${k}" opacity="${a}" style="mix-blend-mode:${m}" mask="url(#w-inktgat)"/>`).join('');
    d.before(g); if (nieuw && ANI.aan() && !ANI.RM) /* per vlak, want een doorzichtige groep mengt niet meer met het bord */ g.querySelectorAll('rect[style]').forEach(r => gsap.fromTo(r, { attr: { opacity: 0 } }, { attr: { opacity: +r.getAttribute('opacity') }, duration: .6 }));
  };
  /* de kleur stroomt erover, 1,3 keer zo snel als in het voorstel (Q) */
  const kleur = () => {
    const tl = gsap.timeline(); if (!g) return tl; stroomt = true;
    const e = g.querySelector('ellipse'), [x, y] = WERELD_LEVEN.top || WERELD_VELD[0].c, o = { r: 0 }; e.setAttribute('cx', x); e.setAttribute('cy', y);
    return tl.to(o, { r: 1500, duration: 2.8, ease: 'sine.inOut', onUpdate: () => { e.setAttribute('rx', o.r); e.setAttribute('ry', o.r * .72); } }, .2).call(weg);
  };
  return { teken, kleur, get aan() { return !!g; } };
})();
