/* IEDEREEN BUIGT (hs-buig-2, goedgekeurd door Q 28-12 22:14 UTC) · na het grote scherm van de veroverde hoofdstad gaat het nieuws over het bord.
   Het leger van de winnaar springt, die van de anderen kijken op en maken een diepe buiging. Elk gebied krijgt heel even een zachte tint. */
const BUIG = e => {
  const tl = gsap.timeline(), z = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a))), g = t => t * t * (3 - 2 * t), D = 6.6, o = { u: 0 }; if (ANI.RM) return tl;
  const [x0, y0] = WERELD.legerPlek(0), ver = f => { const [x, y] = WERELD.legerPlek(f); return Math.hypot(x - x0, (y - y0) * 1.25) / 430; }; let st = null, licht = null;
  const begin = () => { if (st) return;
    st = T.flatMap((_, f) => { if (!S.a[f]) return []; const [x] = WERELD.legerPlek(f), na = f ? ver(f) + .45 : 0; return LEGER.stukken(f, e.ctx && e.ctx.los(f)).map((s, i) => ({ s, f, p: S.o[f], na: na + i * .07 + (f * 7 % 5) * .03, k: x < x0 ? 1 : -1 })); });
    licht = GRENS.maak(T.map((_, f) => `<path d="${BORD.vorm(f)}" fill="${PC[e.naar]}" opacity="0"/>`).join('')); };
  const zet = () => { begin();
    for (const { s, f, p, na, k } of st) { const v = o.u - na; if (v <= 0 || v > 4.2) { s.pas(null); continue; }
      if (p === e.naar) s.pas(v < 2.88 ? { z: Math.abs(Math.sin(v / .36 * Math.PI)) * (f ? 18 : 30) } : null);
      else if (p < 0) s.pas(v < .9 ? { r: Math.sin(v * 24) * .1 } : null);
      /* opkijken, dan diep buigen, even blijven, en overeind met een klein natrillen */
      else s.pas({ r: k * (-.09 * g(z(v, 0, .22)) * (1 - g(z(v, .22, .42))) + .52 * g(z(v, .3, .85)) * (1 - g(z(v, 2.2, 2.7))) - .07 * Math.sin(z(v, 2.7, 3.1) * Math.PI)) }); }
    if (licht) [...licht.children].forEach((q, f) => { const v = o.u - ver(f) - .1; q.setAttribute('opacity', (v > 0 && v < 1.9 ? .3 * g(z(v, 0, .5)) * (1 - g(z(v, .5, 1.9))) : 0).toFixed(3)); }); };
  const klaar = () => { if (st) st.forEach(q => q.s.pas(null)); if (licht) licht.remove(); licht = null; };
  return tl.to(o, { u: D, duration: D / 1.2, ease: 'none', onUpdate: zet }).call(klaar);
};
