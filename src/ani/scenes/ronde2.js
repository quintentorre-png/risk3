/* De scènes die Q in ronde 2 koos: De Oogst, upgraden, winnen (de kroning) en een nieuw zegel.
   Het tekenwerk komt uit de schetsen (SCHETS); hier staat alleen wanneer ze spelen en met welke speler en gebieden. */
(() => {
  const eigen = p => typeof mens === 'function' && mens(p);

  /* De Oogst (schets ogA): het graan op de boerderijen van de speler waait naar één schoof en daar staat een nieuw leger */
  ANI.scene('oogst', { titel: 'De Oogst', code: 'k-oogst', versies: {
    A(e) {
      const sc = SCHETS.S.ogA, duur = eigen(e.p) ? 5 : 4, k = duur / sc.d, tl = gsap.timeline();
      tl.add(SCHETSLAAG.speel(sc, duur, { p: e.p, zet: { of: e.velden } }), 0);
      /* het echte aantal springt mee op het moment dat het leger in de schets opstaat */
      const stap = Math.min(.42, 1.5 / Math.max(1, e.velden.length - 1));
      [...e.velden].forEach((f, i) => tl.call(() => e.ctx.tel(f, e.n[e.velden.indexOf(f)], true), null, Math.min(duur - .05, (1 + i * stap + 3.3) * k)));
      return tl;
    } } });

  /* upgraden (schets upA): een druppel inkt valt op de kaart en trekt erdoorheen; de andere kant is het negatief */
  ANI.scene('upgrade', { titel: 'Een kaart krijgt zijn upgrade', code: 'k-upgrade', versies: {
    A(e) {
      return gsap.timeline().call(() => SCHETSLAAG.kaarten(e.c)).add(SCHETSLAAG.speel('upA', eigen(e.p) ? 4.4 : 3.6, { p: e.p }), 0);
    } } });

  /* winnen (schets wiA, de kroning): de zegels van de winnaar smelten samen boven de hoofdstad, de kroon valt, overal gaan vlaggen omhoog.
     Wie verliest ziet hetzelfde: de animatie van de winnaar (Q). */
  /* waar zegel i ligt, in bordmaten: op het speelscherm op het perkament, anders op zijn cirkel op het bord */
  const zegelPlaats = i => {
    const oud = WERELD_LEVEN.zeg[Math.min(i, WERELD_LEVEN.zeg.length - 1)], q = typeof TAFEL !== 'undefined' && TAFEL.naast() && TAFEL.zegelPlek(i);
    if (!q) return oud; const m = SC.naarBord(q.x, q.y); return [m.x, m.y];
  };
  ANI.scene('einde', { titel: 'Iemand wint', code: 'z-winst', lang: true, versies: {
    A(e) {
      /* precies de zegels die de winnaar heeft, elk vanaf zijn eigen plek; op ronde 7 kunnen dat er ook minder dan drie zijn */
      const N = e.ctx && e.ctx.N, z = N && N.h ? openZ(N).filter(k => N.h[k] === e.p) : [];
      const wz = z.length ? z.map(SCHETSLAAG.zegelSleutel) : N && N.h ? [] : ['hoofdstad', 'holy', 'boer'];
      return SCHETSLAAG.speel('wiA', 10.5, { p: e.p, zet: { wz, wp: z.length ? z.map(k => zegelPlaats(N.zs.indexOf(k))) : null } });
    } } });

  /* een nieuw zegel (zegels B): het zegel draait groot om boven het bord, de gebieden waar het om gaat komen omhoog,
     en het zegel landt op zijn cirkel rechts op het bord */
  const zegelKnop = k => document.querySelector(`#zegels [data-k="${k}"]`);
  const zegelOpen = (z, F, naam, plek) => ({ d: 5.6, f(t) {
    const { P, io, sn, veer, mix, gloed, stofring, lijn, omdraai, meld, schrift, vol, wereld, met } = SCHETSLAAG.h, VELD = SCHETS.VELD;
    const W = SCHETSLAAG.W, H = SCHETSLAAG.H, cx = W / 2 - 80, cy = H / 2 - 40, q = sn(P(t, 0, .5)), opzij = io(P(t, 1.9, 2.6));
    const [zx, zy] = plek, x = mix(cx, zx, opzij), y = mix(cy, zy, opzij), R = mix(mix(60, 170, veer(P(t, .1, .7))), 62, opzij), weg = P(t, 5.0, 5.6);
    wereld(() => {
      vol('#080b20', .62 * q * (1 - P(t, 2.0, 2.5)));
      if (F.length) meld('B', F, P(t, 2.2, 3.4), t, P(t, 4.4, 5.0));
      /* lichtdraad van het zegel naar de gebieden */
      const u = P(t, 2.5, 3.1), a = 1 - P(t, 3.1, 3.8);
      if (u > 0 && a > 0) F.forEach(f => { const [vx, vy] = VELD[f].c, e = [mix(x, vx, u), mix(y, vy, u) - Math.sin(u * Math.PI) * 60]; gloed(e[0], e[1], 40, '#ffe08a', a); const c = ANI.ctx; c.save(); c.globalAlpha *= a * .8; lijn(`M${x} ${y}Q${(x + vx) / 2} ${(y + vy) / 2 - 120} ${e[0]} ${e[1]}`, '#fff1c0', 3, 0); c.restore(); });
      gloed(x, y, R * 2.2, '#ffe08a', .55 * (1 - weg) * P(t, .6, 1.2));
      met(() => omdraai('B', z, 0, 0, R, P(t, .45, 1.35), t), x, y, 1, 0, 1 - weg);
      schrift(naam, x, y + R + 46, 46, { a: P(t, 1.2, 1.5) * (1 - P(t, 1.8, 2.1)), b: .18 });
      if (t > 2.6) stofring(t, 2.6, zx, zy, 10, 160, '#ffe7a0', 8);
    });
  } });
  ANI.scene('zegel-open', { titel: 'Een nieuw zegel gaat open', code: 'z-open', lang: true, versies: {
    A(e) {
      const tl = gsap.timeline(), N = e.ctx && e.ctx.N, b = zegelKnop(e.k), z = N ? zegel(N, e.k) : [e.k, '', 0, null, []];
      const naam = z[0].replace(/:.*$/, ''), plek = zegelPlaats(e.i);
      tl.add(SCHETSLAAG.speel(zegelOpen(SCHETSLAAG.zegelSleutel(e.k), z[4] || [], naam, plek), 4.6), 0);
      /* het zegel in de strook draait mee om als het op het bord geland is */
      if (b) { const m = SC.middenVan(b); tl.fromTo(b, { rotationY: 90, scale: 1.4 }, { rotationY: 0, scale: 1, duration: .5, ease: 'back.out(2)', clearProps: 'all' }, 2.2).call(() => ANI.burst(m.x, m.y, 14, ANI.KL.goud, 4, { soort: 'gloed', s: 5, life: .6 }), null, 2.35); }
      return tl;
    } } });

  /* lopen (schets wanA, mars): de stukken marcheren met een vaandel over een boog naar het andere gebied en laten voetstappen achter.
     Tussen twee mijnen (schets tuA): ze lopen met een fakkel de ene mijn in en komen de andere uit. */
  const mond = f => { const n = WERELD_VELD[f].nat; return [n[0] - 1, n[1] - 2]; };
  const RIJ = [[0, 0], [36, 20], [-34, 14]];
  ANI.scene('loop', { titel: 'Legers lopen', code: 'l-lopen', versies: {
    A(e) {
      const { P, io, mix, env, mars, boog, langs, inMond, mondLicht, stuk, stofring } = SCHETSLAAG.h;
      const tl = gsap.timeline(), a = BORD.plek(e.van), b = BORD.plek(e.naar), eind = e.ctx.N.a[e.naar], p = e.p;
      tl.call(() => e.ctx.tel(e.van, e.van0 - e.n));
      let sc, aan, zet = {};
      if (T[e.van].t === 'W' && T[e.naar].t === 'W') {
        const k = Math.min(3, Math.max(1, e.n)), A = RIJ.map(([x, y]) => [a[0] + x, a[1] + y]), Z = RIJ.map(([x, y]) => [b[0] + x, b[1] + y]);
        zet = { mond: [mond(e.van), mond(e.naar)] }; aan = 1.1 + (k - 1) * .3 + 1;
        sc = { d: aan + .3, f(t) {
          mondLicht(0, env(t, 0, 1.2 + k * .3, .3, .4), t); mondLicht(1, env(t, .9, aan + .2, .3, .3), t);
          for (let i = k - 1; i >= 0; i--) { const s = .1 + i * .3, u = P(t, s, s + 1); u <= 0 ? stuk(p, ...A[i]) : inMond(p, i, u, A[i], 0, t); }
          for (let i = 0; i < k; i++) { const s = 1.1 + i * .3, u = P(t, s, s + 1); if (t > s) u < 1 ? inMond(p, i, 1 - u, Z[i], 1, t) : stuk(p, ...Z[i]); stofring(t, s + 1, ...Z[i], 7, 110, '#cdb894', 8); }
        } };
      } else {
        const paard = Math.min(3, Math.floor(e.n / 4)), voet = Math.floor(e.n / 4) > 3 ? 3 : e.n % 4 || (paard ? 0 : 1);
        const Tm = Math.max(.75, Math.min(1.3, Math.hypot(b[0] - a[0], b[1] - a[1]) / 380)), pad = boog(a, b, .14), na = paard ? .22 : 0;
        aan = .12 + na + Math.max(0, Math.max(paard, voet) - 1) * .13 + Tm;
        sc = { d: aan + .3, f(t) {
          if (paard) mars(p, pad, t, .12, Tm, paard, { ruiter: true, gang: 3.9 });
          if (voet) mars(p, pad, t, .12 + na, Tm, voet, { vaan: !paard, spoor: !paard });
          /* liep je met een afgelegde kaart, dan gaat de laars met de voorste mee en telt af */
          if (e.over0 != null && ANI.laarsje) { const u = io(P(t, .12, .12 + Tm)), [x, y] = langs(pad, u); ANI.laarsje(x, y - 140, .62, Math.round(mix(e.over0, e.over1, u)), Math.exp(-((u * 6) % 1) * 4) * (u > 0 && u < 1 ? 1 : 0)); }
        } };
      }
      tl.add(SCHETSLAAG.speel(sc, sc.d, { vast: true, zet }), 0);
      if (!e.leeg) tl.call(() => e.ctx.tel(e.naar, eind), null, aan);
      return tl;
    } } });

  /* mag niet (schets kaA): de kaart gaat in de ketting met een slot waar de prijs op staat, en de kelken op het bord lichten op.
     Dit is geen gebeurtenis uit de stand: het speelt als je op "Speel" tikt terwijl je te weinig mana hebt. */
  ANI.scene('magniet', { titel: 'Te weinig mana voor deze kaart', code: 'm-kanniet', versies: {
    A(e) {
      return gsap.timeline().call(() => SCHETSLAAG.kaarten(e.c)).add(SCHETSLAAG.speel('kaA', 3.4, { p: e.p, zet: { kost: e.kost } }), 0);
    } } });
  let magTl = null;
  addEventListener('pointerdown', ev => {
    const b = document.getElementById('k-speel'); if (!b || !b.disabled || typeof S === 'undefined' || !S || !S.vraag || S.vraag.t !== 'beurt' || !ANI.aan()) return;
    const r = b.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return;
    const p = S.vraag.p, c = typeof ui !== 'undefined' ? ui.kaart : null; if (!c || kost(S, p, c, false) <= S.mana[p] || REGIE.bezig || (magTl && magTl.isActive())) return;
    magTl = ANI.maak('magniet', { p, c, kost: kost(S, p, c, false) });
    if (magTl && typeof GELUID !== 'undefined') GELUID.speel('magniet', { p });
  }, true);
})();
