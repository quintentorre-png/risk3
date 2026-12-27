/* MANAPOT · de kelk rechtsonder op het bord laat zien hoeveel mana jij hebt (Q koos schets maH).
   Hij ligt er altijd: het water beweegt zacht. Krijg je mana, dan vliegen er druppels in; geef je uit, dan schenkt hij.
   De pot leest alleen de stand; hij verandert niets. Andere spelers houden het knipperen van hun vaandel. */
const MANAPOT = (() => {
  const h = SCHETS.h, KX = 1279, KY = 966, KB = 206, MOND = KY - KB * .5 + 10, VOL = 8;
  const pot = { n: null, peil: 0, ruw: 0, kantel: 0 }, drup = [];
  let laag = null, vast = 0, vorig = 0;
  const ik = () => typeof scherm !== 'undefined' ? scherm : 0;
  const teken = () => {
    const k = BORD.kaart(); if (pot.n == null || !k || k.closest('[hidden]') || !k.getClientRects().length) return;
    const nu = performance.now() / 1000, dt = Math.min(.1, nu - vorig); vorig = nu; pot.ruw *= Math.exp(-dt * 2.6);
    SCHETSLAAG.opBord(() => {
      h.kelk('kelkD', nu, KX, KY + h.golf(nu, .22) * 4, KB, Math.min(1, pot.peil / VOL), pot.ruw, pot.n, pot.kantel);
      for (const d of drup) h.mDrup(d.x, d.y, d.s, d.a);
    });
  };
  const kleed = S => {
    /* op het speelscherm heeft elke speler zijn eigen kelk op het papier; dan ligt er geen pot op het bord */
    if (S && S.mana && !(typeof REGIE !== 'undefined' && REGIE.bezig)) for (let p = 0; p < 4; p++) zetKelk(p, S.mana[p]);
    if (!S || !S.mana || !ANI.aan() || document.body.classList.contains('tafel')) { pot.n = null; if (laag) { ANI.weg(laag); laag = null; } return; }
    if (!laag) laag = ANI.laag(teken);
    if (vast && performance.now() < vast) return;
    pot.n = pot.peil = S.mana[ik()];
  };
  /* op het speelscherm: het getal en het water in de kelk van speler p, los van de stand (tijdens een scène) */
  const kelk = p => document.querySelector(`.z-speler[data-p="${p}"] .z-kelk`);
  const zetKelk = (p, n) => { const k = kelk(p), b = k && k.querySelector('b'), w = k && k.querySelector('.z-raam i'); if (b) b.textContent = Math.round(n); if (w) w.style.height = Math.min(100, 12 + n * 11) + '%'; };
  /* voor een scène begint staat de pot nog op het oude getal */
  const houd = (p, n) => { zetKelk(p, n); if (p !== ik() || document.body.classList.contains('tafel')) return; pot.n = pot.peil = n; vast = performance.now() + 9000; };
  const los = () => { vast = 0; };

  /* de kelk in de hoek van een speler (schets maH): inkomen vliegt er in druppels in vanaf de manavelden, en wat je uitgeeft schenkt hij uit */
  const inHoek = (e, k) => {
    const tl = gsap.timeline(), n = Math.min(6, Math.abs(e.d)), eind = e.ctx.N.mana[e.p], begin = eind - e.d, beeld = k.querySelector('img');
    const m = SC.middenVan(k), mond = SC.naarBord(m.x, m.y - m.h * .34), mid = SC.naarBord(innerWidth / 2, innerHeight / 2), kant = mond.x < mid.x ? 1 : -1;
    const bron = (e.bron || []).map(f => BORD.plek(f)), lijst = []; let l = null;
    const uit = () => { if (l) { ANI.weg(l); l = null; } };
    tl.call(() => { l = ANI.laag(() => SCHETSLAAG.opBord(() => { for (const d of lijst) if (d.a > 0) h.mDrup(d.x, d.y, d.s, d.a); })); });
    for (let i = 0; i < n; i++) {
      const d = { x: 0, y: 0, s: 1.25, a: 0, u: 0 }, t0 = i * .13, stand = begin + e.d * (i + 1) / n; lijst.push(d);
      if (e.d > 0) {
        const b = bron.length ? bron[i % bron.length] : [mond.x + (i - (n - 1) / 2) * 26, mond.y - 210], hoog = bron.length ? 110 : 0;
        tl.to(d, { u: 1, duration: .6, ease: 'power1.in', onUpdate() { d.x = b[0] + (mond.x - b[0]) * d.u; d.y = b[1] + (mond.y - b[1]) * d.u - Math.sin(d.u * Math.PI) * hoog; d.a = Math.min(1, d.u * 7); } }, t0)
          .call(() => { d.a = 0; zetKelk(e.p, stand); }, null, t0 + .6)
          .fromTo(k, { scale: 1.09 }, { scale: 1, duration: .16, ease: 'power2.out', clearProps: 'scale' }, t0 + .6);
      } else
        tl.call(() => zetKelk(e.p, stand), null, t0 + .2)
          .to(d, { u: 1, duration: .6, ease: 'power1.out', onUpdate() { d.x = mond.x + kant * (34 + 170 * d.u); d.y = mond.y - Math.sin(d.u * Math.PI) * 60 + 90 * d.u * d.u; d.a = d.u >= 1 ? 0 : 1 - d.u ** 4; } }, t0 + .2);
    }
    if (e.d < 0) tl.to(beeld, { rotation: kant * 20, transformOrigin: '50% 80%', duration: .2, ease: 'power2.out' }, 0).to(beeld, { rotation: 0, duration: .3, ease: 'power2.inOut', clearProps: 'transform' }, n * .13 + .35);
    tl.call(uit); tl.eventCallback('onInterrupt', uit);
    return tl;
  };

  ANI.scene('mana', { titel: 'Mana in de pot of eruit', versies: {
    A(e) {
      const tl = gsap.timeline(), hoek = kelk(e.p);
      if (hoek && e.ctx && hoek.offsetWidth > 60) return inHoek(e, hoek);
      if (e.p !== ik() || pot.n == null) {
        const f = SC.fiche(e.p); if (!f) return tl;
        if (e.d < 0) tl.fromTo(f, { filter: 'brightness(.6)' }, { filter: 'brightness(1)', duration: .4, clearProps: 'filter' });
        else tl.fromTo(f, { scale: 1.07, filter: 'brightness(1.35)' }, { scale: 1, filter: 'brightness(1)', duration: .3, clearProps: 'scale,filter' });
        return tl;
      }
      const n = Math.min(6, Math.abs(e.d)), per = Math.abs(e.d) / n, bron = (e.bron || []).map(f => BORD.plek(f));
      for (let i = 0; i < n; i++) {
        const d = { x: 0, y: 0, s: 1, a: 0, u: 0 }, start = i * .22;
        if (e.d > 0) {
          /* erbij: een druppel van je manaveld (of van boven) met een boog de pot in */
          const b = bron.length ? bron[i % bron.length] : { x: KX - 60 + i * 24, y: 640 };
          tl.call(() => drup.push(d), null, start)
            .to(d, { u: 1, duration: .75, ease: 'power1.in', onUpdate() { d.x = b.x + (KX - b.x) * d.u; d.y = b.y - 30 + (MOND + 16 - b.y + 30) * d.u - Math.sin(d.u * Math.PI) * 95; d.a = Math.min(1, d.u * 6); } }, start)
            .call(() => { drup.splice(drup.indexOf(d), 1); pot.n = Math.round(pot.n + per); pot.peil += per; pot.ruw = 1; }, null, start + .75);
        } else {
          /* eraf: de pot kantelt en schenkt een druppel uit, het bord op */
          tl.call(() => { drup.push(d); pot.n = Math.round(pot.n - per); pot.peil -= per; pot.ruw = .8; }, null, start + .25)
            .to(d, { u: 1, duration: .7, ease: 'power1.out', onUpdate() { d.x = KX - 66 - 230 * d.u; d.y = MOND + 22 - 150 * d.u - Math.sin(d.u * Math.PI) * 70; d.a = 1 - d.u * d.u; d.s = 1 - d.u * .4; } }, start + .25)
            .call(() => drup.splice(drup.indexOf(d), 1), null, start + .95);
        }
      }
      if (e.d < 0) tl.to(pot, { kantel: -.3, duration: .3, ease: 'power2.out' }, 0).to(pot, { kantel: 0, duration: .4, ease: 'power2.inOut' }, n * .22 + .6);
      tl.call(los);
      tl.eventCallback('onInterrupt', () => { drup.length = 0; pot.kantel = 0; los(); });
      return tl;
    } } });
  return { kleed, houd, pot };
})();
