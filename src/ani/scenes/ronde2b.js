/* Meer keuzes van Q uit ronde 2: De Heer (de vier wordt raak), de laars die aftelt bij afleggen om te bewegen,
   en het begin van een potje. Het tekenwerk komt uit de schetsen (SCHETS). */
(() => {
  /* De Heer: het gevecht raakt vanaf nu op 4, 5 en 6 */
  ANI.scene('heer', { titel: 'De Heer: vanaf nu is ook een vier raak', code: 'k-heer', versies: {
    A(e) {
      /* de kaart raakt op 4, 5 en 6: drie stenen springen op boven het leger van wie hem speelt, en de vier wordt ook goud */
      const tl = gsap.timeline(), o = REGIE.opstelling(e.van, e.naar), q = e.ctx && e.ctx.N.g && e.ctx.N.g.p !== e.p ? o.b : o.leger, kl = BORD.kleur(e.p);
      const g = [4, 5, 6].map((d, i) => BORD.maak(`<g transform="scale(1.25)">${REGIE.steenHtml(d, kl, d > 4)}</g>`, q[0] + (i - 1) * 56, q[1] - 84)); if (g.some(x => !x)) return tl;
      g.forEach((x, i) => { gsap.set(x, { opacity: 0 }); tl.fromTo(x, { opacity: 0, scale: .2, y: q[1] - 30, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, y: q[1] - 84, duration: .28, ease: 'back.out(2.4)' }, i * .1); });
      tl.to(g[0], { scaleX: 0, duration: .13, ease: 'power2.in' }, .62)
        .call(() => { g[0].firstChild.innerHTML = REGIE.steenHtml(4, kl, true); SC.klap([q[0] - 56, q[1] - 84], '#ffd84a', 62); })
        .to(g[0], { scaleX: 1.25, scaleY: 1.25, duration: .16, ease: 'back.out(3)' }).to(g[0], { scaleX: 1, scaleY: 1, duration: .15 })
        .to(g, { opacity: 0, y: '-=26', duration: .25, ease: 'power1.in' }, '+=.55').call(() => g.forEach(x => x.remove()));
      return tl;
    } } });

  /* afleggen om te bewegen (schets aflB): de laars met het getal springt het bord op. Onderweg telt hij af (zie lopen in ronde2.js). */
  const laars = (x, y, s, getal, stap = 0) => {
    const { met, inkt, laarsI, schrift } = SCHETSLAAG.h;
    met(() => { inkt(new Path2D('M-84-36H84V36H16L0 58L-16 36H-84Z'), '#f6ecd2', 6); met(() => laarsI(.62), -40, 0, 1, -stap * .35); schrift(String(getal), 32, 4, 60, { k: SC.INK, b: 0 }); }, x, y, s);
  };
  ANI.scene('laars', { titel: 'Afleggen om te bewegen: de laars', code: 'k-afleggen', versies: {
    A(e) {
      const { P, veer, inn } = SCHETSLAAG.h, v = BORD.vbTekst().split(' ').map(Number), x = v[0] + v[2] / 2, y = v[1] + v[3] / 2;
      return SCHETSLAAG.speel({ d: 1.1, f(t) { laars(x, y - 40 - Math.sin(P(t, 0, .5) * Math.PI) * 60, veer(P(t, 0, .4)) * (1 - inn(P(t, .85, 1.1))) * v[2] / 1635, e.n); } }, 1.1, { vast: true });
    } } });

  /* het begin van een potje (schets staA): de kaart wordt getekend, het land komt omhoog, de legers landen en de eerste zegels draaien om.
     Dit komt niet uit een zet: het speelt één keer als je een nieuw potje begint. Tikken slaat het over. */
  ANI.scene('start', { titel: 'Het begin van een potje', code: 'm-start', lang: true, versies: {
    A(e) {
      const N = e.S, volk = [], wz = [0, 1].map(i => SCHETSLAAG.zegelSleutel(N.zs && N.zs[i] ? N.zs[i] : 'kroon'));
      for (let f = 0; f < 33; f++) if (N.o[f] >= 0 && N.a[f] > 0) volk.push([N.o[f], f, Math.min(6, N.a[f])]);
      return SCHETSLAAG.speel('staA', 8.5, { zet: { volk, wz } });
    } } });
  let startTl = null;
  const stopStart = () => { if (startTl) { const t = startTl; startTl = null; t.progress(1); removeEventListener('pointerdown', stopStart, true); } };
  addEventListener('load', () => {
    const b = document.getElementById('start'); if (!b) return;
    b.addEventListener('click', () => setTimeout(() => {
      if (typeof S === 'undefined' || !S || !ANI.aan() || !BORD.kaart() || BORD.kaart().closest('[hidden]')) return;
      startTl = ANI.maak('start', { S }); if (!startTl) return;
      startTl.eventCallback('onComplete', () => { startTl = null; removeEventListener('pointerdown', stopStart, true); });
      setTimeout(() => addEventListener('pointerdown', stopStart, true), 300);
    }, 0));
  });
  ANI.laarsje = laars;
})();
