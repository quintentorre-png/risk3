/* INKT · tijdens de opzet is het bord een inkttekening en hebben alleen jouw landen kleur. De inkt stroomt in een cirkel vanuit de hoofdstad
   over het bord (Q, 28-12 20:58 UTC: "net zo'n animatie als hoe vanuit geel de kleur komt"). Begint ronde I, dan stroomt de kleur vanuit de
   hoofdstad over het hele bord (ronde1-b, goedgekeurd door Q 28-12 19:11 UTC). WERELD roept teken() aan na elke tekening van het bord,
   de scène 'ronde' roept kleur() aan. De inkt ligt op de grond: legers en gebouwen houden hun kleur. */
const INKT = (() => {
  let g = null, sleutel = '', stroomt = false, tw = null;
  /* hoe ver de inkt en daarna de kleur al over het bord is, gemeten vanuit de hoofdstad */
  const VER = 1500, SMAL = .72, op = { inkt: VER, kleur: 0 };
  const R = 'x="-900" y="-500" width="3600" height="2200"', aan = () => typeof WERELD_BORD !== 'undefined' && !!S && !S.einde && !S.rd;
  const weg = () => { if (g) { g.remove(); } g = null; sleutel = ''; stroomt = false; };
  /* van wie het scherm is; op de tv en bij alleen computers: wie er aan de beurt is */
  const wie = () => { const v = S.vraag; return !ONLINE.tv && mens(scherm) ? scherm : v ? v.p : -1; };
  const rond = (wat, k) => { const [x, y] = hart(); return `<ellipse data-s="${wat}" cx="${x}" cy="${y}" rx="0" ry="0" fill="${k}"/>`; };
  const hart = () => WERELD_LEVEN.top || WERELD_VELD[0].c;
  /* een schuur of bergtop die voor een leger ligt, staat boven de inkt: die krijgt dezelfde bruine tint, zodra de inkt er is en als hij niet op jouw land staat */
  const bruin = () => { if (!S) return; /* terug naar het beginscherm terwijl de inkt nog stroomt */ const d = document.getElementById('w-dyn'), p = wie(), [x, y] = hart(); if (d) d.querySelectorAll('.w-voor').forEach(e => { const f = +e.dataset.land, c = PL[f].leg, ver = Math.hypot(c[0] - x, (c[1] - y) / SMAL); e.classList.toggle('w-bruin', S.o[f] !== p && ver < op.inkt && ver >= op.kleur); }); };
  const zet = () => { if (!g) return; g.querySelectorAll('ellipse').forEach(e => { const r = op[e.dataset.s]; e.setAttribute('rx', r); e.setAttribute('ry', r * SMAL); }); g.querySelector('.vol').setAttribute('width', op.inkt < VER ? 0 : 3600); bruin(); };
  const stroom = (wat, na) => gsap.to(op, { [wat]: VER, duration: 2.8, ease: 'sine.inOut', onUpdate: zet, onComplete: na });
  /* bij een nieuw potje komt de inkt pas als de legers van het begin bijna op hun plek zijn (BEGIN) */
  const komt = () => { if (tw || !g) return; if (document.body.matches('.begint:not(.begint-inkt)')) return setTimeout(komt, 100); tw = stroom('inkt', () => { tw = null; zet(); }); };
  const teken = () => {
    const d = document.getElementById('w-dyn'); if (!d) return;
    /* de ronde begint: de inkt blijft liggen tot de kleur eroverheen stroomt */
    if (!aan()) { if (g && !stroomt && !ANI.straks && !REGIE.bezig) weg(); else if (g && g.nextSibling !== d) d.before(g); return; }
    const p = wie(), l = p < 0 ? [] : S.o.flatMap((q, f) => q === p ? [f] : []), s = l.join();
    if (g && g.isConnected && s === sleutel) { if (g.nextSibling !== d) d.before(g); bruin(); return; }
    const nieuw = !g; weg(); op.kleur = 0; if (nieuw) { if (tw) { tw.kill(); tw = null; } op.inkt = ANI.aan() && !ANI.RM ? 0 : VER; } sleutel = s; g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'w-inkt'; g.setAttribute('pointer-events', 'none');
    g.innerHTML = `<defs><mask id="w-inktgat" maskUnits="userSpaceOnUse" ${R}><rect class="vol" ${R} fill="#fff"/>${rond('inkt', '#fff')}<path d="${l.map(f => WERELD_VELD[f].d || T[f].d).join('')}" fill="#000"/>${rond('kleur', '#000')}</mask></defs>`
      + [['#8a8a8a', 'saturation', 1], ['#ecdcb6', 'screen', .62], ['#e9d3a2', 'multiply', 1]].map(([k, m, a]) => `<rect ${R} fill="${k}" opacity="${a}" style="mix-blend-mode:${m}" mask="url(#w-inktgat)"/>`).join('');
    d.before(g); zet(); if (op.inkt < VER) setTimeout(komt, 50);
  };
  /* de kleur stroomt erover, 1,3 keer zo snel als in het voorstel (Q) */
  const kleur = () => {
    const tl = gsap.timeline(); if (!g) return tl; stroomt = true; if (tw) { tw.kill(); tw = null; op.inkt = VER; }
    return tl.add(stroom('kleur', weg), .2);
  };
  return { teken, kleur, get aan() { return !!g; } };
})();
