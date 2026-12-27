/* De scènes die Q in ronde 2 koos: De Oogst, upgraden, winnen (de kroning) en een nieuw zegel.
   Het tekenwerk komt uit de schetsen (SCHETS); hier staat alleen wanneer ze spelen en met welke speler en gebieden. */
(() => {
  const eigen = p => typeof mens === 'function' && mens(p);

  /* De Oogst (schets ogA): het graan op de boerderijen van de speler waait naar één schoof en daar staat een nieuw leger */
  ANI.scene('oogst', { titel: 'De Oogst', code: 'k-oogst', versies: {
    A(e) {
      const sc = SCHETS.S.ogA, duur = eigen(e.p) ? 5 : 4, k = duur / sc.d, tl = gsap.timeline();
      tl.call(() => { SCHETSLAAG.wie(e.p); SCHETS.zet({ of: e.velden }); }).add(SCHETSLAAG.speel(sc, duur), 0);
      /* het echte aantal springt mee op het moment dat het leger in de schets opstaat */
      const stap = Math.min(.42, 1.5 / Math.max(1, e.velden.length - 1));
      [...e.velden].forEach((f, i) => tl.call(() => e.ctx.tel(f, e.n[e.velden.indexOf(f)], true), null, Math.min(duur - .05, (1 + i * stap + 3.3) * k)));
      return tl;
    } } });

  /* upgraden (schets upA): een druppel inkt valt op de kaart en trekt erdoorheen; de andere kant is het negatief */
  ANI.scene('upgrade', { titel: 'Een kaart krijgt zijn upgrade', code: 'k-upgrade', versies: {
    A(e) {
      return gsap.timeline().call(() => { SCHETSLAAG.wie(e.p); SCHETSLAAG.kaarten(e.c); }).add(SCHETSLAAG.speel('upA', eigen(e.p) ? 4.4 : 3.6), 0);
    } } });

  /* winnen (schets wiA, de kroning): de zegels van de winnaar smelten samen boven de hoofdstad, de kroon valt, overal gaan vlaggen omhoog.
     Wie verliest ziet hetzelfde: de animatie van de winnaar (Q). */
  ANI.scene('einde', { titel: 'Iemand wint', code: 'z-winst', lang: true, versies: {
    A(e) {
      const N = e.ctx && e.ctx.N, z = N && N.h ? openZ(N).filter(k => N.h[k] === e.p).map(SCHETSLAAG.zegelSleutel) : [];
      const wz = [0, 1, 2].map(i => z.length ? z[i % z.length] : ['hoofdstad', 'holy', 'boer'][i]);
      return gsap.timeline().call(() => { SCHETSLAAG.wie(e.p); SCHETS.zet({ wz }); }).add(SCHETSLAAG.speel('wiA', 10.5), 0);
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
      const naam = z[0].replace(/:.*$/, ''), plek = WERELD_LEVEN.zeg[Math.min(e.i, WERELD_LEVEN.zeg.length - 1)];
      tl.add(SCHETSLAAG.speel(zegelOpen(SCHETSLAAG.zegelSleutel(e.k), z[4] || [], naam, plek), 4.6), 0);
      /* het zegel in de strook draait mee om als het op het bord geland is */
      if (b) { const m = SC.middenVan(b); tl.fromTo(b, { rotationY: 90, scale: 1.4 }, { rotationY: 0, scale: 1, duration: .5, ease: 'back.out(2)', clearProps: 'all' }, 2.2).call(() => ANI.burst(m.x, m.y, 14, ANI.KL.goud, 4, { soort: 'gloed', s: 5, life: .6 }), null, 2.35); }
      return tl;
    } } });
})();
