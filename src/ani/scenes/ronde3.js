/* RONDE 3 · wat Q op 27-12 om 17:14 UTC koos: Kolonisten (boB), Het Beloofde Land (laB), De Geliefden (geB en geE),
   De Herinnering (hrA), een nieuwe ronde (roB), jouw beurt (jiC) en een zegel dat wisselt (wcD).
   De tekeningen komen uit SCHETS; hier staat alleen wanneer ze spelen en met welke gebieden, spelers en kaarten. */
(() => {
  const STADNAAM = { boer: 'boerderij', vest: 'vesting', toren: 'schutterstoren' };
  const plekVan = e => { const L = PL[e.f]; return (L.s && L.s[e.plek]) || L.leg; };
  const ik = () => typeof scherm !== 'undefined' ? scherm : 0;
  const opTafel = () => typeof TAFEL !== 'undefined' && TAFEL.actief();
  /* op het speelscherm liggen de zegels op de papieren zijkanten: zeg de schetsen waar zegel i daar ligt, in bordmaten */
  const zegelNaarBord = i => { const q = opTafel() && TAFEL.zegelPlek(i); if (!q || !SCHETS.ZR) return; const m = BORD.kaart().getScreenCTM().inverse(), b = new DOMPoint(q.x, q.y).matrixTransform(m); SCHETS.ZR[i][0] = b.x; SCHETS.ZR[i][1] = b.y; };

  /* een stad bouwen: hij stampt uit de grond omhoog (Kolonisten); bij Het Beloofde Land daalt hij neer in een baan licht */
  ANI.scene('bouw', { titel: 'Een stad bouwen', code: 'k-bouwen', versies: {
    A(e) {
      const q = plekVan(e), zet = { stadk: STADNAAM[e.soort] || 'vesting', kv: [q[0], q[1] + 14], lb: [q[0], q[1] + 14] };
      return gsap.timeline().add(SCHETSLAAG.speel(e.licht ? 'laB' : 'boB', e.licht ? 2.8 : null, { p: e.p, zet }))
        .call(() => WERELD.verberg('stad', e.f + '-' + e.plek, false));
    } } });

  /* De Geliefden: het hart sluit zich en de kaarten gaan naar jullie toe; trek je zelf niet, dan blijft jouw helft leeg */
  ANI.scene('geliefden', { titel: 'De Geliefden: wie er een kaart trekt', versies: {
    A(e) { return SCHETSLAAG.speel(e.beide ? 'geB' : 'geE', null, { p: e.p, p2: e.q, vast: true }); } } });

  /* De Herinnering: je kijkt met de kaart als lamp je aflegstapel langs, en de gekozen kaart komt terug */
  ANI.scene('herinnering', { titel: 'De Herinnering: een kaart terugpakken', versies: {
    A(e) {
      let l = e.stapel.slice(0, 7); if (!l.includes(e.c)) l[l.length - 1] = e.c;
      const up = typeof S !== 'undefined' && S && S.up ? c => S.up[e.p].includes(c) : () => false;
      const oud = SCHETSLAAG.stapelBeeld(l, up);
      return SCHETSLAAG.speel('hrA', e.p === ik() ? null : 2.8, { p: e.p, vast: true, zet: { oud, kies: l.indexOf(e.c) } });
    } } });

  /* een nieuwe ronde: de klok slaat en het zegel van deze ronde wordt op het perkament gestempeld */
  ANI.scene('ronde', { titel: 'Een nieuwe ronde', code: 'b-ronde', versies: {
    A(e) {
      if (e.i >= 0) zegelNaarBord(e.i);
      const zet = e.i >= 0 ? { zi: e.i, stempel: SCHETSLAAG.zegelSleutel(e.k) } : { zi: 0, stempel: 'achter' };
      const tl = gsap.timeline().add(SCHETSLAAG.speel('roB', null, { vast: true, geenStuk: true, zet }));
      if (e.i >= 0) tl.call(() => WERELD.verberg('zegel', e.i, false), null, 1.9);
      return tl;
    } } });

  /* jouw beurt: een lint van licht in jouw kleur loopt de rand van het bord rond, jouw gebieden lichten op */
  ANI.scene('beurt', { titel: 'Wie is er aan de beurt', code: 'b-jij', versies: {
    A(e) {
      const tl = gsap.timeline(), f = SC.fiche(e.p), eigen = typeof mens === 'function' && mens(e.p) && e.p === ik();
      if (f) tl.fromTo(f, { scale: 1.12 }, { scale: 1, duration: .35, ease: 'back.out(3)', clearProps: 'scale' }, 0);
      if (eigen) tl.add(SCHETSLAAG.speel('jiC', null, { p: e.p, vast: true, geenStuk: true, zet: { mijn: e.mijn || [] } }), 0);
      return tl;
    } } });

  /* een zegel wisselt: het nieuwe stuk schopt het oude van zijn plek en de plek loopt vol met de nieuwe kleur */
  ANI.scene('zegel', { titel: 'Een zegel wisselt van eigenaar', code: 'z-wissel', versies: {
    A(e) {
      const tl = gsap.timeline(); if (e.i == null || e.i < 0) return tl;
      if (opTafel()) {
        /* op het speelscherm verhuist het zegel zelf: het springt van het papier van de oude eigenaar naar dat van de nieuwe en landt met een stempel */
        const z = document.getElementById('w-zegel-' + e.i), van = TAFEL.zegelSprong(e.i); if (!z) return tl;
        const r = z.getBoundingClientRect(), s = TAFEL.schaal() || 1, dx = van ? (van.left + van.width / 2 - r.left - r.width / 2) / s : 0, dy = van ? (van.top + van.height / 2 - r.top - r.height / 2) / s : -40;
        const f = SC.fiche(e.naar);
        tl.set(z, { zIndex: 50, position: 'relative' })
          .fromTo(z, { x: dx, y: dy, scale: 1 }, { x: dx, y: dy - 26, scale: 1.7, rotation: -14, duration: .28, ease: 'power2.out' })
          .to(z, { x: 0, y: -30, duration: .55, ease: 'power2.inOut' })
          .to(z, { y: 0, scale: 1, rotation: 0, duration: .22, ease: 'power3.in' })
          .call(() => { ANI.schud(z.closest('.z-kant') || z, 5, 260); if (typeof GELUID !== 'undefined') GELUID.speel('stempel'); })
          .set(z, { clearProps: 'all' });
        if (f && e.naar >= 0) tl.fromTo(f, { scale: 1.12 }, { scale: 1, duration: .4, ease: 'back.out(3)', clearProps: 'scale' }, '-=.05');
        tl.call(() => WERELD.verberg('zstuk', e.i, false));
        return tl;
      }
      if (e.naar < 0) return tl;
      return tl.add(SCHETSLAAG.speel('wcD', null, { p: e.naar, p2: e.van >= 0 ? e.van : null, zet: { zi: e.i, oudp: e.van >= 0 ? e.van : null, nwp: e.naar } }))
        .call(() => WERELD.verberg('zstuk', e.i, false));
    } } });
})();
