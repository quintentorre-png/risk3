/* Meer keuzes van Q uit ronde 2: De Heer (de speren), de laars die aftelt bij afleggen om te bewegen,
   en het begin van een potje. Het tekenwerk komt uit de schetsen (SCHETS). */
(() => {
  /* De Heer tijdens een gevecht: het leger van wie hem speelt wordt boos (boos.js). Speelt de aanvaller hem meteen, dan zit dit in de aanval zelf */
  ANI.scene('heer', { titel: 'De Heer: het leger wordt boos', code: 'k-heer', versies: {
    A(e) {
      const g = e.ctx.N.g, w = e.p === g.p ? 0 : 1; if (SLAGVELD.kijkt(g.p, g.v)) return SLAGVELD.boos(w);
      if (!w) return BOOS.tl(e.ctx.strijd.l || e.ctx.zetLeger(g.van, g.naar, g.p, g.n));
      const L = e.ctx.dek(g.naar), k = { k: 1 }; return BOOS.tl(L).to(k, { k: 0, duration: .3, onUpdate: () => BOOS.kleed(L, k.k) });
    } } });

  /* afleggen om te bewegen (schets aflB): het laarsje met het getal springt het bord op. Onderweg telt hij af (zie lopen in ronde2.js). */
  /* een vak met een harde rand, het laarsje van de kaarten en hoeveel beweging er nog over is */
  const laars = (x, y, s, getal, stap = 0) => {
    const c = ANI.ctx, im = SYM.plaat('laars'); if (s <= .01) return;
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = SC.INK; c.fillRect(-92, -46, 184, 92); c.beginPath(); c.moveTo(-20, 44); c.lineTo(0, 68); c.lineTo(20, 44); c.fill();
    c.fillStyle = '#ece0c4'; c.fillRect(-86, -40, 172, 80); c.beginPath(); c.moveTo(-13, 38); c.lineTo(0, 57); c.lineTo(13, 38); c.fill();
    if (im) { const h = 66, b = h * im.naturalWidth / im.naturalHeight; c.save(); c.translate(-38, 31); c.rotate(-stap * .3); c.drawImage(im, -b / 2, -h, b, h); c.restore(); }
    c.fillStyle = SC.INK; c.font = '700 70px Caudex,Alegreya Sans,serif'; c.textAlign = 'center'; c.fillText(String(getal), 38, 25); c.restore();
  };
  ANI.scene('laars', { titel: 'Afleggen om te bewegen: de laars', code: 'k-afleggen', versies: {
    A(e) {
      const { P, veer, inn } = SCHETSLAAG.h, v = BORD.vbTekst().split(' ').map(Number), x = v[0] + v[2] / 2, y = v[1] + v[3] / 2;
      return SCHETSLAAG.speel({ d: 1.1, f(t) { laars(x, y - 40 - Math.sin(P(t, 0, .5) * Math.PI) * 60, veer(P(t, 0, .4)) * (1 - inn(P(t, .85, 1.1))) * v[2] / 1635, e.n); } }, 1.1, { vast: true });
    } } });

  ANI.laarsje = laars;
})();
