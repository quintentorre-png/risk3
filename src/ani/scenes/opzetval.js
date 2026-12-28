/* DE ANDEREN ZETTEN NEER · na de opzet vallen alle legers van de anderen tegelijk op het bord (mi-bots, Q 28-12 20:3x UTC: "het mag gewoon
   tegelijkertijd en een relatief snelle animatie zijn. Geen hand ofzo, geen volgorde"). De stukken zelf vallen, het bord wordt niet anders getekend.
   e.velden: [gebied, hoeveel stukken er al stonden]. */
ANI.scene('opzet-val', { titel: 'De anderen zetten hun legers neer, allemaal tegelijk', versies: {
  A(e) {
    const o = { u: 0 }, VAL = .42, UIT = .95, l = e.velden.flatMap(([f, n0]) => WERELD.zicht(S.a[f]).map((_, i) => ({ f, i, t: Math.random() * .22 })).slice(n0));
    const zet = () => l.forEach(q => { const s = document.querySelectorAll(`#w-leger-${q.f} .w-stuk`)[q.i]; if (!s) return; const k = Math.min(1, Math.max(0, (o.u - q.t) / VAL)), na = o.u - q.t - VAL;
      LEGER.pas(s, k < 1 ? { z: 620 * (1 - k * k) } : na < .35 ? { r: Math.sin(na * 26) * .1 * (1 - na / .35) } : null, s.dataset.r === '1'); });
    zet(); return gsap.timeline().to(o, { u: UIT, duration: UIT, ease: 'none', onUpdate: zet }).call(() => { o.u = 9; zet(); });
  } } });
