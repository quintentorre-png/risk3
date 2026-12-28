/* Meer keuzes van Q uit ronde 2: De Heer (de speren), de laars die aftelt bij afleggen om te bewegen,
   en het begin van een potje. Het tekenwerk komt uit de schetsen (SCHETS). */
(() => {
  /* De Heer (schets heD): speren schieten uit de grond en sluiten de twee gebieden af */
  ANI.scene('heer', { titel: 'De Heer: de speren sluiten het gevecht af', code: 'k-heer', versies: {
    A(e) {
      const a = WERELD_VELD[e.van].c, b = WERELD_VELD[e.naar].c, cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 + 20;
      const rx = Math.abs(a[0] - b[0]) / 2 + 140, ry = Math.abs(a[1] - b[1]) / 2 + 105, ring = [];
      for (let i = 0; i <= 60; i++) { const h = i / 60 * Math.PI * 2 - Math.PI / 2, q = 1 + .05 * Math.sin(h * 5); ring.push([cx + Math.cos(h) * rx * q, cy + Math.sin(h) * ry * q]); }
      return SCHETSLAAG.speel('heD', 2.5, { p: e.p, vast: true, geenStuk: true, zet: { ring, ringY: cy } });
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
