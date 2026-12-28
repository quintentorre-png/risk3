/* De scènes die Q in ronde 2 koos: De Oogst, upgraden, winnen (de kroning) en een nieuw zegel.
   Het tekenwerk komt uit de schetsen (SCHETS); hier staat alleen wanneer ze spelen en met welke speler en gebieden. */
(() => {
  const eigen = p => typeof mens === 'function' && mens(p);

  /* De Oogst (schets ogA): het graan op de boerderijen van de speler waait naar één schoof en daar staat een nieuw leger */
  ANI.scene('oogst', { titel: 'De Oogst', code: 'k-oogst', versies: {
    A(e) {
      const sc = SCHETS.S.ogA, duur = eigen(e.p) ? 5 : 4, k = duur / sc.d, tl = gsap.timeline();
      /* onder het graan trekt de rode lucht van de kaart over (Q, 28-12: allebei) */
      tl.add(SCHETSLAAG.speel(sc, duur, { p: e.p, zet: { of: e.velden } }), 0).add(UREN.lucht('#ee8f78', .8, duur), 0);
      /* het echte aantal springt mee op het moment dat het leger in de schets opstaat */
      const stap = Math.min(.42, 1.5 / Math.max(1, e.velden.length - 1));
      [...e.velden].forEach((f, i) => tl.call(() => e.ctx.tel(f, e.n[e.velden.indexOf(f)], 'land'), null, Math.min(duur - .05, (1 + i * stap + 3.3) * k)));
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
      const wz = (z.length || N && N.h ? z : ['kroon', 'mana', 'graan']).map(SCHETSLAAG.zegelUrl); wz.forEach(SCHETSLAAG.haalZegel);
      return SCHETSLAAG.speel('wiA', 10.5, { p: e.p, zet: { wz, wp: z.length ? z.map(k => zegelPlaats(N.zs.indexOf(k))) : null } });
    } } });

  /* lopen (schets wanA): elk stuk loopt van zijn eigen plek naar zijn eigen plek bij de buren, om gebouwen heen (LEGER, OMWEG).
     Tussen twee mijnen lopen ze achter elkaar gewoon de ene mijn in en de andere uit, zonder fakkels (Q, 28-12 17:44 UTC). */
  const mond = f => { const n = WERELD_VELD[f].nat; return [n[0] - 1, n[1] + 2]; };
  /* een stuk op een weg W zetten: u van 0 tot 1, waggelend, met n stappen */
  const stapper = (g, ruiter, W, n) => u => { const [x, y] = W.op(u), s = u * n, b = u < 1 ? Math.abs(Math.sin(s * Math.PI)) : 0; g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); LEGER.pas(g.firstElementChild, { z: b * (ruiter ? 7 : 4), r: (Math.floor(s) % 2 ? 1 : -1) * (ruiter ? .13 : .19) * b }, ruiter); };
  /* door de mijn: heen lopen, de gang in, even weg, en bij de andere mijn naar buiten. Daarna neemt LEGER het over */
  const doorMijn = (tl, e) => {
    const p = e.p, G = LEGER.GANG, A = mond(e.van), B = mond(e.naar), voorA = OMWEG.opzij([A[0], A[1] + 30]), voorB = OMWEG.opzij([B[0], B[1] + 30]), st = WERELD.stuks(e.n), k = st.length, na = Math.min(.28, 1.4 / k) / G;
    const heen = Math.max(.4, Math.min(1, Math.hypot(BORD.plek(e.van)[0] - voorA[0], BORD.plek(e.van)[1] - voorA[1]) / 230)) / G, gang = .24 / G, weg = .3; let wie = [];
    const maak = (r, x, y) => { const g = BORD.maak(`<g>${WERELD.stuk(r, p)}</g>`, 0, 0); if (!g) return null; e.ctx.tmp(g); g.setAttribute('transform', `translate(${x} ${y})`); return g; };
    /* de gang in of uit: kleiner en weg in het donker */
    const inGang = (g, van, naar, uit) => { const o = { u: 0 }; return [o, { u: 1, duration: gang, ease: 'none', onUpdate: () => { const u = o.u, d = uit ? u : 1 - u, x = van[0] + (naar[0] - van[0]) * u, y = van[1] + (naar[1] - van[1]) * u; if (g()) { g().setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(.62 + .38 * d).toFixed(3)})`); g().style.opacity = Math.min(1, d * 1.8); } } }]; };
    const lopers = st.map(() => ({}));
    tl.call(() => { wie = e.ctx.neem(e.van, e.n); wie.forEach((w, i) => { const q = lopers[i]; if (!q) return; q.w = w; q.g = maak(w.ruiter, w.van[0], w.van[1]); if (q.g) q.stap = stapper(q.g, w.ruiter, OMWEG.pad(w.van, voorA), Math.max(3, Math.round(heen * G * 7))); }); }, null, 0);
    lopers.forEach((q, i) => {
      const t0 = i * na, o = { u: 0 }, t1 = t0 + heen, t2 = t1 + gang + weg, t3 = t2 + gang;
      tl.to(o, { u: 1, duration: heen, ease: 'sine.in', onUpdate: () => q.stap && q.stap(o.u) }, t0);
      tl.to(...inGang(() => q.g, voorA, A, false), t1).call(() => { if (q.g) q.g.remove(); q.g = q.w && maak(q.w.ruiter, B[0], B[1]); if (q.g) q.g.style.opacity = 0; }, null, t2);
      tl.to(...inGang(() => q.g, B, voorB, true), t2 + .01).call(() => { if (q.g) q.g.remove(); if (q.w) e.ctx.erbij(e.naar, [{ ruiter: q.w.ruiter, van: voorB }], 'loop'); }, null, t3 + .02);
    });
    return (k - 1) * na + heen + gang * 2 + weg + .1;
  };
  ANI.scene('loop', { titel: 'Legers lopen', code: 'l-lopen', versies: {
    A(e) {
      const { P, io, mix } = SCHETSLAAG.h;
      const tl = gsap.timeline(), a = BORD.plek(e.van), b = BORD.plek(e.naar), eind = e.ctx.N.a[e.naar];
      if (T[e.van].t === 'W' && T[e.naar].t === 'W') { const aan = doorMijn(tl, e), af = Math.max(.75, Math.min(1.6, Math.hypot(b[0] - mond(e.naar)[0], b[1] - mond(e.naar)[1] - 30) / 230)) / LEGER.GANG; return tl.call(() => e.ctx.tel(e.naar, eind, 'land'), null, aan + af + .1); }
      tl.call(() => { e.ctx.erbij(e.naar, e.ctx.neem(e.van, e.n), 'loop'); });
      /* liep je met een kaart, dan gaan de vaan of de laars mee met de voorste, over dezelfde weg om de gebouwen heen */
      const W = OMWEG.pad(a, b), k = WERELD.stuks(e.n).length, Tm = Math.max(.75, Math.min(1.6, W.lang / 230)) / LEGER.GANG, aan = Tm + (k - 1) * Math.min(.15, .7 / k) / LEGER.GANG;
      const sc = { d: aan + .1, f(t) {
        const u = io(P(t, 0, Tm)), [x, y] = W.op(u);
        if (e.opmars) HUISSC.vlag(x + 30, y - 6, t, .95 * Math.min(1, t * 6, (aan + .1 - t) * 8));
        else if (e.over0 != null && ANI.laarsje) ANI.laarsje(x, y - 140, .62, Math.round(mix(e.over0, e.over1, u)), Math.exp(-((u * 6) % 1) * 4) * (u > 0 && u < 1 ? 1 : 0));
      } };
      return tl.add(SCHETSLAAG.speel(sc, sc.d, { vast: true }), 0);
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
