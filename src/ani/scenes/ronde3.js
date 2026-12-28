/* RONDE 3 · wat Q op 27-12 om 17:14 UTC koos: Kolonisten (boB), Het Beloofde Land (laB), De Geliefden (geB en geE),
   De Herinnering (hrA), een nieuwe ronde (roB), wie er aan de beurt is en een zegel dat wisselt (wcD).
   De tekeningen komen uit SCHETS; hier staat alleen wanneer ze spelen en met welke gebieden, spelers en kaarten. */
(() => {
  const plekVan = e => { const L = PL[e.f]; return (L.s && L.s[e.plek]) || L.leg; };
  const ik = () => typeof scherm !== 'undefined' ? scherm : 0;
  const opTafel = () => typeof TAFEL !== 'undefined' && TAFEL.naast();
  /* op het speelscherm liggen de zegels op de papieren zijkanten: zeg de schetsen waar zegel i daar ligt, in bordmaten */
  const zegelNaarBord = i => { const q = ONLINE.tv ? TV.zegelPlek(i) : opTafel() && TAFEL.zegelPlek(i); if (!q || !SCHETS.ZR) return; const m = BORD.kaart().getScreenCTM().inverse(), b = new DOMPoint(q.x, q.y).matrixTransform(m); SCHETS.ZR[i][0] = b.x; SCHETS.ZR[i][1] = b.y; };

  /* een stad bouwen: hij stampt uit de grond omhoog (Kolonisten); bij Het Beloofde Land daalt hij neer in een baan licht.
     De schets tekent alleen stof en licht. De stad zelf beweegt op zijn eigen plek op het bord (WERELD.stadPas), zodat hij vanaf het eerste beeld
     achter de legers ligt die ervoor staan en voor de legers erachter (Q, 28-12 19:08 UTC). Stond er al een stad, dan zakt die eerst de grond in */
  const { P: deel, uit, veer, inn, io } = SCHETSLAAG.h;
  const stadOp = (e, t) => {
    const oud = u => u < 1 && e.was ? { soort: e.was, knip: true, t: `translate(0 ${(inn(u) * 190).toFixed(1)})` } : { soort: null };
    if (e.licht) { const a = deel(t, 1.7, 1.9); return a > 0 ? { soort: e.soort, a: +a.toFixed(3), t: `translate(0 ${(-330 * (1 - io(deel(t, 1.75, 2.5)))).toFixed(1)})` } : oud(deel(t, 1.3, 1.7)); }
    const u = deel(t, .35, .8); if (u <= 0) return oud(deel(t, .12, .35));
    const s = .2 + .8 * veer(u), na = t > .8 ? Math.exp(-(t - .8) * 8) * Math.cos((t - .8) * 26) * .13 : 0;
    return { soort: e.soort, knip: true, t: `translate(0 ${((1 - uit(u)) * 110).toFixed(1)}) scale(${(s * (1 + na * .7)).toFixed(3)} ${(s * (1 - na)).toFixed(3)})` };
  };
  ANI.scene('bouw', { titel: 'Een stad bouwen', code: 'k-bouwen', versies: {
    A(e) {
      const q = plekVan(e), sl = e.licht ? 'laB' : 'boB', d = SCHETS.S[sl].d, duur = e.licht ? 2.8 : d, k = { t: 0 };
      return gsap.timeline().add(SCHETSLAAG.speel(sl, duur, { p: e.p, geenStuk: true, zet: { kv: [q[0], q[1] + 14], lb: [q[0], q[1] + 14] } }), 0)
        .to(k, { t: d, duration: duur, ease: 'none', onUpdate: () => WERELD.stadPas(e.f, e.plek, stadOp(e, k.t)) }, 0)
        .call(() => WERELD.stadPas(e.f, e.plek, null));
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
      const tl = gsap.timeline().add(SCHETSLAAG.speel('roB', null, { vast: true, geenStuk: true, zet })).add(HUISSC.wind(), 0);
      if (e.i >= 0) tl.call(() => WERELD.verberg('zegel', e.i, false), null, 1.9);
      return tl;
    } } });

  /* wie is er aan de beurt (Q, 28-12 01:42 UTC): het vaandel valt groot voor het bord en vliegt naar zijn plek, en daarna springen de legers
     van die speler op, licht hun land op en komt het strookje met de naam even groot uit de hoek. Dit vervangt het lint van licht (jiC). */
  const HOEK = [[0, 1090], [0, 0], [1400, 0], [1400, 1090]], NA = 1.12;
  const legersOp = e => {
    const tl = gsap.timeline(), velden = e.mijn || [], naam = document.querySelector(`.z-speler[data-p="${e.p}"] .z-naam`) || document.querySelector(`.h-speler[data-p="${e.p}"]`);
    if (naam) { const kant = naam.closest('.z-speler').className, r = naam.getBoundingClientRect(), groot = naam.matches('.h-speler') ? 2.1 : ONLINE.tv ? 1.8 : typeof KAARTRAND !== 'undefined' && KAARTRAND.aan() ? 1.3 : 2.4;   /* op de kaartrand is het een hele kaart, geen strookje */
      tl.fromTo(naam, { scale: 1, transformOrigin: `${r.left > innerWidth * .4 ? '100%' : '0%'} ${/boven|h1|h2/.test(kant) ? '0%' : '100%'}` }, { scale: groot, duration: .2, ease: 'back.out(2)' }, 0).to(naam, { scale: 1, duration: .22, ease: 'power2.inOut', clearProps: 'transform,transformOrigin' }, .6); }
    let licht = null;
    /* het licht ligt onder de legers en steden, dus in de kaart zelf en niet in de laag erboven */
    tl.call(() => { licht = GRENS.maak(velden.map(f => `<path d="${BORD.vorm(f)}" fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round" opacity="0"/>`).join('')); }, null, 0);
    velden.forEach((f, i) => {
      /* de golf begint in de hoek van de speler */
      const [x, y] = BORD.plek(f), t = Math.hypot(x - HOEK[e.p][0], y - HOEK[e.p][1]) / 5200, o = { u: 0 }, l = { a: 0 }, schijn = () => { if (licht && licht.children[i]) licht.children[i].setAttribute('opacity', l.a.toFixed(3)); };
      tl.to(l, { a: .62, duration: .1, onUpdate: schijn }, t).to(l, { a: 0, duration: .4, ease: 'power1.in', onUpdate: schijn }, t + .2)
        .to(o, { u: LEGER.SPRONG, duration: LEGER.SPRONG, ease: 'none', onUpdate: () => LEGER.spring(f, o.u, e.ctx && e.ctx.los(f)) }, t);
    });
    return tl.call(() => { if (licht) licht.remove(); });
  };
  ANI.scene('beurt', { titel: 'Wie is er aan de beurt', code: 'b-jij', versies: {
    A(e) { const tl = gsap.timeline().call(() => SLAGVELD.weg(), null, 0).add(VAANDEL.val(e.p), 0); return ANI.RM ? tl : tl.add(legersOp(e), NA); } } });

  /* een zegel wisselt: het nieuwe stuk schopt het oude van zijn plek en de plek loopt vol met de nieuwe kleur */
  ANI.scene('zegel', { titel: 'Een zegel wisselt van eigenaar', code: 'z-wissel', versies: {
    A(e) {
      const tl = gsap.timeline(); if (e.i == null || e.i < 0) return tl;
      if (opTafel()) {
        /* op het speelscherm blijft het zegel op het perkament liggen: het stuk van de nieuwe eigenaar valt op de plek ernaast en landt met een stempel */
        const z = document.getElementById('w-zegel-' + e.i), st = document.querySelector(`.z-eig[data-i="${e.i}"]`); if (!z || !st) return tl;
        const f = SC.fiche(e.naar);
        tl.call(() => WERELD.verberg('zstuk', e.i, false))
          .fromTo(z, { scale: 1 }, { scale: 1.25, rotation: -8, duration: .22, ease: 'power2.out' })
          .fromTo(st, { y: -70, scale: 2.1, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .34, ease: 'power3.in' }, '<')
          .call(() => { ANI.schud(st.closest('.z-rij') || st, 5, 260); if (typeof GELUID !== 'undefined') GELUID.speel('stempel'); })
          .to(z, { scale: 1, rotation: 0, duration: .3, ease: 'back.out(3)' })
          .set([z, st], { clearProps: 'transform,opacity' }) /* niet 'all': de breedte en hoogte van het zegel staan ook in zijn stijl */;
        if (f && e.naar >= 0) tl.fromTo(f, { scale: 1.12 }, { scale: 1, duration: .4, ease: 'back.out(3)', clearProps: 'scale' }, '-=.05');
        tl.call(() => WERELD.verberg('zstuk', e.i, false));
        return tl;
      }
      if (e.naar < 0) return tl;
      return tl.add(SCHETSLAAG.speel('wcD', null, { p: e.naar, p2: e.van >= 0 ? e.van : null, zet: { zi: e.i, oudp: e.van >= 0 ? e.van : null, nwp: e.naar } }))
        .call(() => WERELD.verberg('zstuk', e.i, false));
    } } });
})();
