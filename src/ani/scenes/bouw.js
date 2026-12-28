/* Steden: bouwen en slopen */
(() => {
  const plekVan = e => { const L = PL[e.f]; return (L.s && L.s[e.plek]) || L.leg; };

  ANI.scene('sloop', { titel: 'Een stad verdwijnt', versies: {
    A(e) {
      return gsap.timeline().call(() => { WERELD.stadPas(e.f, e.plek, null); const P = SC.sch(plekVan(e)), s = SC.sc(); ANI.stof(P.x, P.y + 6 * s, 1.1 * s); }).to({}, { duration: .35 });
    } } });

  /* EEN STAD BOUWEN (bouw-val, goedgekeurd door Q 28-12 22:13 UTC): de stad wordt neergezet zoals je dat aan tafel doet. Tot drie poppetjes staan op de bouwplek,
     zien een schaduw groeien en springen net op tijd weg. De stad ploft neer, ze kijken en juichen. Alles gebeurt met het leger dat er echt staat; daarna staat het weer gewoon.
     Stond er al een stad, dan blijven ze ernaast staan en komt de nieuwe erbovenop. */
  const PLOF = 1.75, TOT = 2.95, OP = [[-32, 6], [30, 4], [-2, 18]], deel = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), zacht = u => u * u * (3 - 2 * u);
  ANI.scene('bouw', { titel: 'Een stad bouwen', code: 'k-bouwen', versies: {
    A(e) {
      const [sx, sy0] = plekVan(e), sy = sy0 + 14, tl = gsap.timeline(), k = { t: 0 }; let L = null, sch = null, val = null, neer = false;
      if (ANI.RM) return tl.call(() => WERELD.stadPas(e.f, e.plek, null)).to({}, { duration: .3 });
      const begin = () => {
        if (L) return; L = LEGER.stukken(e.f, e.ctx && e.ctx.los(e.f)).map(s => ({ s, ver: Math.hypot(s.plek[0] - sx, s.plek[1] - sy) })).sort((a, b) => a.s.ruiter - b.s.ruiter || a.ver - b.ver);
        L.forEach((q, i) => { q.nr = i; q.kant = q.s.plek[0] < sx ? -1 : 1; q.gaat = !e.was && i < 3 && !q.s.ruiter && q.ver < 170; });
        /* ieder krijgt de plek op de bouwplaats aan zijn eigen kant */
        const vrij = [...OP]; L.filter(q => q.gaat).forEach(q => { vrij.sort((a, b) => Math.hypot(sx + a[0] - q.s.plek[0], a[1]) - Math.hypot(sx + b[0] - q.s.plek[0], b[1])); const [a, b] = vrij.shift(); q.dx = sx + a - q.s.plek[0]; q.dy = sy + b - q.s.plek[1]; });
        sch = GRENS.maak('<ellipse rx="54" ry="18" fill="#18121e" opacity="0"/>'); val = DIEPTE.maak(`<g>${WERELD.stad(e.soort)}</g>`, sy0 + .1, sx, sy); if (val) val.setAttribute('visibility', 'hidden'); if (e.ctx) [sch, val].forEach(q => q && e.ctx.tmp(q));
      };
      const houding = (q, t) => {
        const h = { dx: 0, dy: 0, z: 0, r: 0, sx: 1 }, i = q.nr;
        if (q.gaat) { const heen = zacht(deel(t, .04 * i, .6 + .04 * i)), terug = deel(t, 1.3 + .03 * i, 1.66 + .03 * i), u = heen * (1 - zacht(terug)); h.dx = q.dx * u; h.dy = q.dy * u;
          if (heen > 0 && heen < 1) { const s = heen * 5; h.z = Math.abs(Math.sin(s * Math.PI)) * 4; h.r = (Math.floor(s) % 2 ? 1 : -1) * .15 * Math.abs(Math.sin(s * Math.PI)); }
          if (terug > 0 && terug < 1) { h.z = Math.sin(terug * Math.PI) * 26; h.r = q.kant * .16; } }
        const schrik = deel(t, 1.02 + .03 * i, 1.26 + .03 * i); if (schrik > 0 && schrik < 1) { h.z += Math.sin(schrik * Math.PI) * 13; h.r += (i % 2 ? .14 : -.14) * Math.sin(schrik * Math.PI); }
        /* de klap gooit iedereen even op, dan leunen ze naar de stad om te kijken, en juichen */
        const klap = deel(t, PLOF + .02 * i, PLOF + .3 + .02 * i); if (klap > 0 && klap < 1) h.z = Math.sin(klap * Math.PI) * 22;
        const kijk = deel(t, 2.08, 2.4); if (kijk > 0 && kijk < 1) h.r = -q.kant * .16 * Math.sin(kijk * Math.PI);
        const juich = t - 2.4 - .04 * (i % 4); if (juich > 0 && juich < .44) h.z = Math.abs(Math.sin(juich / .22 * Math.PI)) * 19;
        return h; };
      const zet = () => {
        const t = k.t; begin(); for (const q of L) q.s.pas(t >= TOT ? null : houding(q, t));
        if (sch) { const u = deel(t, .5, PLOF), s = .2 + .8 * u * u, el = sch.firstChild; el.setAttribute('transform', `translate(${sx} ${sy}) scale(${s.toFixed(3)})`); el.setAttribute('opacity', (t < PLOF ? .6 * u : .6 * (1 - deel(t, PLOF, PLOF + .2))).toFixed(3)); }
        const u = deel(t, PLOF - .26, PLOF); if (val) { val.setAttribute('visibility', u > 0 && u < 1 ? 'visible' : 'hidden'); val.firstChild.setAttribute('transform', `translate(0 ${(-560 * (1 - u * u)).toFixed(1)})`); }
        if (u >= 1) { const v = t - PLOF; WERELD.stadPas(e.f, e.plek, v < .6 ? { soort: e.soort, t: `rotate(${(Math.sin(v * 24) * 5 * Math.exp(-v * 6)).toFixed(2)})` } : null);
          if (!neer) { neer = true; ANI.schud(BORD.kaart(), 8, 200); const P = SC.sch([sx, sy]); ANI.stof(P.x, P.y, SC.sc()); } } };
      return tl.to(k, { t: TOT, duration: TOT, ease: 'none', onUpdate: zet }).call(() => { WERELD.stadPas(e.f, e.plek, null); if (L) L.forEach(q => q.s.pas(null)); [sch, val].forEach(q => q && q.remove()); });
    } } });
})();
