/* HET BEGIN · een nieuw potje (spelstart-kaart, gekozen door Q 29-12): vier legers stormen naar het midden en dagen elkaar uit, tot de kaart waarop je
   net tikte (Ten strijde) met een klap tussen hen in valt. Ze springen achteruit en komen kijken. Dan verdwijnt de kaart in de hoofdstad en loopt elk poppetje
   naar de plek waar het in de opzet echt staat ("dat je moeiteloos van die begin opstelling gaat naar de opzet"). Aan het eind van die loop stroomt de inkt
   al over het bord (body.begint-inkt, zie inkt.js), en de barbaren komen overeind.
   Het hoort niet bij een zet: het speelt een keer, als je op Ten strijde tikt of als een kamer begint. Een tik of toets slaat het over.
   Intussen zijn de echte legers en het vak van de opzet verborgen (css: body.begint). De poppetjes eindigen precies op hun plek, dus de wissel zie je niet. */
const BEGIN = (() => {
  const HOEK = [[-1, 1], [-1, -1], [1, -1], [1, 1]], GROOT = 1.55; let nu = null;
  /* waar alle stukken op het bord nu staan: [{ p, f, ruiter, x, y, m }] */
  const plekken = () => [...document.querySelectorAll('#w-dyn [id^="w-leger-"]')].flatMap(e => { const f = +e.dataset.land, [x, y] = WERELD.legerPlek(f);
    return [...e.querySelectorAll('.w-stuk')].map(s => { const t = (s.getAttribute('transform') || '').match(/-?[\d.]+/g) || [0, 0, 1]; return { p: S.o[f], f, ruiter: +s.dataset.r, x: x + +t[0], y: y + +t[1], m: +(t[2] || 1) }; }); });
  /* een los poppetje: o is waar het staat, hoe groot het is en hoe het zich houdt. Het blijft in zijn eigen laag (DIEPTE) */
  const pop = (p, ruiter, x, y, m) => { const g = DIEPTE.maak(`<g class="w-stuk">${WERELD.stuk(ruiter, p)}</g>`, y), o = { x, y, m, z: 0, r: 0, sx: 1, sy: 1, zie: 1 };
    return { g, o, ruiter, zet: () => { g.setAttribute('transform', `translate(${o.x.toFixed(2)} ${o.y.toFixed(2)}) scale(${o.m.toFixed(3)})`); g.removeAttribute('style'); g.style.display = o.zie ? '' : 'none'; if (g._z !== o.y) DIEPTE.zet(g, o.y); LEGER.pas(g.firstChild, o, ruiter); } }; };
  ANI.scene('start', { titel: 'Het spel begint: er valt een kaart tussen de legers', code: 'spelstart-kaart', lang: true, versies: {
    A() {
      const B = document.body, tl = gsap.timeline(), v = BORD.vbTekst().split(' ').map(Number), mx = v[0] + v[2] / 2, my = v[1] + v[3] / 2 + 40, alle = plekken(), l = [], barbaar = [], [hx, hy] = WERELD.legerPlek(0); B.classList.add('begint');
      for (const p of [1, 2, 0, 3]) { const [kx, ky] = HOEK[p]; alle.filter(q => q.p === p).slice(0, 12).forEach((thuis, i) => {
        const rij = Math.floor(i / 3), k = i % 3 - 1, d = [mx + kx * (300 + rij * 104 + k * 26), my + ky * (ky < 0 ? 150 : 175) + k * 52], van = [mx + kx * (v[2] * .56 + rij * 90), d[1] + ky * 120];
        l.push(Object.assign(pop(p, thuis.ruiter, van[0], van[1], GROOT), { p, i, kx, k: -kx, d, thuis })); }); }
      alle.filter(q => q.p < 0).forEach(q => { const b = pop(-1, q.ruiter, q.x, q.y, q.m); b.o.zie = 0; b.ver = Math.hypot(q.x - hx, q.y - hy); barbaar.push(b); });
      l.forEach(q => { q.o.sx = q.k; q.zet(); }); barbaar.forEach(q => q.zet());
      const ren = (q, C, duur, op, ease, eind = q.k, m = 0) => { const u = { u: 0 }; let A = null, n = 2, m0 = 1; tl.to(u, { u: 1, duration: duur, ease, onUpdate: () => {
        if (!A) { A = [q.o.x, q.o.y]; m0 = q.o.m; n = Math.max(2, Math.round(Math.hypot(C[0] - A[0], C[1] - A[1]) / 46)); if (Math.abs(C[0] - A[0]) > 20) q.o.sx = Math.sign(C[0] - A[0]); }
        const s = u.u * n, b = u.u < 1 ? Math.abs(Math.sin(s * Math.PI)) : 0; q.o.x = A[0] + (C[0] - A[0]) * u.u; q.o.y = A[1] + (C[1] - A[1]) * u.u; if (m) q.o.m = m0 + (m - m0) * u.u; q.o.z = b * 9; q.o.r = u.u < 1 ? q.o.sx * .1 * (u.u < .92 ? 1 : 0) + (Math.floor(s) % 2 ? 1 : -1) * .1 * b : 0; if (u.u === 1) q.o.sx = eind; } }, op); };
      /* ze stormen helemaal naar elkaar toe en vallen om de beurt uit */
      l.forEach(q => ren(q, [q.d[0] - q.kx * 170, q.d[1]], 1.7, .15 + q.i * .06, 'sine.out'));
      [0, 2, 1, 3, 0, 2].forEach((p, n) => l.filter(q => q.p === p).forEach(q => tl.to(q.o, { r: q.k * .2, z: 10, duration: .1, yoyo: true, repeat: 1 }, 2.4 + n * .2 + q.i * .02)));
      /* de kaart valt, en iedereen springt achteruit */
      const K = 4.15, mij = typeof scherm !== 'undefined' && mens(scherm) ? scherm : 0, d = AANKONDIG.vel(`<div class="gr-kaart"><div class="voor"><span><img src="assets/titel/strijd.webp" alt=""></span><b>Het spel<br>begint</b></div><i></i><i class="r"></i><img class="rug" src="${SC.rugPad(mij)}" alt=""></div>`, 'begin'), c = d.firstChild, H = d.offsetHeight;
      d.style.perspective = `${H * 2.4}px`; gsap.set(c, { y: -H * 1.25, rotation: -14, rotationY: 540 });
      tl.set(d, { visibility: 'visible' }, K - .75).to(c, { y: 0, rotation: 2, rotationY: 0, duration: .75, ease: 'power2.in' }, K - .75); AANKONDIG.klap(tl, d, K);
      l.forEach(q => { const op = K - .12 + q.i * .01; tl.to(q.o, { x: q.d[0] + q.kx * 26, duration: .42, ease: 'power2.out' }, op).to(q.o, { z: 52, r: q.kx * .3, duration: .2, yoyo: true, repeat: 1, ease: 'power2.out' }, op).to(q.o, { r: 0, duration: .1 }, K + .34);
        ren(q, [q.d[0] - q.kx * 16, q.d[1]], .55, K + 1.1 + (q.i % 3) * .1, 'sine.out'); tl.to(q.o, { z: 26, duration: .15, yoyo: true, repeat: 3, ease: 'power2.out' }, K + 2.1 + (q.i % 3) * .05); });
      /* de kaart verdwijnt in de hoofdstad */
      const r = d.getBoundingClientRect(), k = BORD.kaart().getScreenCTM(), zx = hx * k.a + k.e - r.left - r.width / 2, zy = hy * k.d + k.f - r.top - H * .47, W = K + 3.2;
      tl.to(c, { rotationY: 180, duration: .45, ease: 'power1.in' }, W).to(c, { rotationY: 360, x: zx, y: zy, scale: .04, duration: .45, ease: 'power2.in' }, W + .45).set(d, { visibility: 'hidden' }, W + .9);
      /* en elk poppetje loopt naar zijn eigen plek in de opzet: het dichtstbijzijnde pakt steeds de verste plek niet af */
      for (const p of [0, 1, 2, 3]) { const wie = l.filter(q => q.p === p), waar = wie.map(q => q.thuis); while (wie.length) { let best = [1e9]; wie.forEach((q, a) => waar.forEach((t, b) => { const e = Math.hypot(q.d[0] - t.x, q.d[1] - t.y); if (e < best[0]) best = [e, a, b]; })); wie.splice(best[1], 1)[0].naar = waar.splice(best[2], 1)[0]; } }
      const L = W + .75, duur = q => 1.1 + Math.hypot(q.naar.x - q.d[0], q.naar.y - q.d[1]) / 620; l.forEach(q => ren(q, [q.naar.x, q.naar.y], duur(q), L + (q.i % 4) * .07, 'sine.inOut', 1, q.naar.m));
      const eind = Math.max(L + 1.6, ...l.map(q => L + (q.i % 4) * .07 + duur(q)));
      /* tegen het eind van de loop stroomt de inkt uit de hoofdstad; waar hij langskomt staan de barbaren op */
      tl.call(() => B.classList.add('begint-inkt'), null, eind - 1.1);
      barbaar.forEach(q => { const op = eind - .9 + q.ver / 1500; tl.set(q.o, { zie: 1, sy: LEGER.PLAT || .3 }, op).to(q.o, { sy: 1, duration: .22, ease: 'back.out(1.6)' }, op); });
      const weg = () => { [...l, ...barbaar].forEach(q => DIEPTE.weg(q.g)); d.remove(); if (!B.classList.contains('begint')) return; B.classList.remove('begint', 'begint-inkt'); if (typeof S !== 'undefined' && S && ANI.aan() && !ANI.RM) gsap.fromTo('#w-dyn [id^="w-getal-"]', { opacity: 0 }, { opacity: 1, duration: .3, clearProps: 'opacity' }); };
      return tl.eventCallback('onUpdate', () => { l.forEach(q => q.zet()); barbaar.forEach(q => q.zet()); }).call(weg, null, '+=.12').eventCallback('onInterrupt', weg);
    } } });

  const klaar = () => { const n = nu; if (!n) return; nu = null; n.dek.remove(); removeEventListener('keydown', toets, true); if (n.tl.progress() < 1) n.tl.progress(1); n.tl.kill(); };
  const toets = e => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); klaar(); } };
  /* speel hem als het bord in beeld is en er nog niets is neergezet */
  const speel = () => {
    if (nu || typeof WERELD_BORD === 'undefined' || !S || S.rd || !ANI.aan() || ANI.RM || document.hidden || !BORD.kaart() || BORD.kaart().closest('[hidden]') || !BORD.kaart().getBoundingClientRect().width) return;
    const tl = ANI.maak('start', { S }); if (!tl) return; const dek = document.createElement('div'); dek.id = 'begin-dek'; dek.addEventListener('pointerdown', e => { e.preventDefault(); klaar(); }); document.body.append(dek);
    nu = { tl, dek }; addEventListener('keydown', toets, true); tl.eventCallback('onComplete', klaar);
  };
  addEventListener('load', () => { const b = document.getElementById('start'); if (b) b.addEventListener('click', () => setTimeout(speel, 0)); });
  return { speel, klaar, get bezig() { return !!nu; } };
})();
