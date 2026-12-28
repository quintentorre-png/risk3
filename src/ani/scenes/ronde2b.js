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
      /* deze schets tekent het bord Kruisvuur met het perkament; op een ander bord slaan we hem over tot er een eigen begin is */
      if (typeof WERELD_BORD !== 'undefined') return gsap.timeline();
      const N = e.S, volk = [], wz = [0, 1].map(i => SCHETSLAAG.zegelSleutel(N.zs && N.zs[i] ? N.zs[i] : 'kroon'));
      for (let f = 0; f < NV; f++) if (N.o[f] >= 0 && N.a[f] > 0) volk.push([N.o[f], f, Math.min(6, N.a[f])]);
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
