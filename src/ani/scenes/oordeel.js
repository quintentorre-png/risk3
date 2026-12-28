/* Het Oordeel: gelegd, verschoven, gevallen. De hardste klap van het spel. */
(() => {
  
  /* Het Oordeel is het zwaard van Damocles (Q, ronde 2, schets ooD): het zakt aan een touw uit de lucht en blijft
     boven het gebied hangen. Het bord tekent het hangende zwaard zelf (WERELD); hier staat alleen wat er beweegt. */
  const zw = () => SCHETSLAAG.zwaardSvg(), hang = f => WERELD.zwaardPlek(f);
  ANI.scene('oordeel-leg', { titel: 'Het Oordeel komt boven een gebied te hangen', code: 'k-oordeel', versies: {
    A(e) {
      const tl = gsap.timeline(), q = hang(e.f), schaduw = SC.vlak(e.f, '#18121e', 0), z = BORD.maak(zw(), q[0], q[1] - 760); if (!z) return tl;
      e.ctx.tmp(z); if (schaduw) e.ctx.tmp(schaduw.parentNode);
      tl.to(z, { y: q[1], duration: .8, ease: 'back.out(1.3)' }, 0)
        .fromTo(z, { rotation: 7, svgOrigin: `${q[0]} ${q[1] - 1400}` }, { rotation: 0, duration: 1.3, ease: 'elastic.out(1.4,.3)' }, .5);
      if (schaduw) tl.to(schaduw, { opacity: .5, duration: .5 }, .2).to(schaduw, { opacity: 0, duration: .5 }, 1.2);
      tl.call(() => ANI.schud(BORD.kaart(), 3, 220), null, .75);
      return tl;
    } } });

  /* De Wending (schets weB) verplaatst alleen het hangende zwaard, het gaat niet af (Q): eerst vloeit de schaduw
     als inkt over de grens het andere gebied in, dan volgt het zwaard zijn schaduw en blijft daar hangen. */
  ANI.scene('oordeel-schuift', { titel: 'De Wending: het Oordeel schuift door', code: 'k-wending', versies: {
    A(e) {
      const { P, io, uit, mix, vloei, VP, hz, TAU, zwSchaduw, zwaardH, ring } = SCHETSLAAG.h;
      /* de rode rand ligt op de grond, achter legers en gebouwen */
      const doem = [e.van, e.naar].map(f => [SC.rand(f, SC.INK, 13), SC.rand(f, '#ff3a1f', 7)]), gloei = (i, t, a) => doem[i].forEach(r => r && r.setAttribute('opacity', (a * (.85 + .15 * Math.sin(t * 7))).toFixed(3)));
      const punt = f => { const q = hang(f); return [q[0], q[1] + 123]; }, a = punt(e.van), b = punt(e.naar), ca = WERELD_VELD[e.van].c, cb = WERELD_VELD[e.naar].c;
      const waar = w => [mix(a[0], b[0], w), mix(a[1], b[1], w) - Math.sin(w * Math.PI) * 60];
      const sc = { d: 2.6, f(t) {
        const c = ANI.ctx, vs = io(P(t, .15, .9)), v = io(P(t, .85, 1.35)), na = t - 1.35, sl = na < 0 ? 0 : Math.exp(-na * 2.6) * Math.sin(na * 8) * .05, weg = 1 - P(t, 2.2, 2.6);
        const vlek = (f, [x0, y0], q) => { if (q <= 0) return; c.save(); c.clip(VP[f]); const p = []; for (let i = 0; i < 22; i++) { const h = i / 22 * TAU, R = q * 320 * (1 + .16 * Math.sin(h * 3 + t * 2) + .1 * hz(i, f)); p.push([x0 + Math.cos(h) * R, y0 + Math.sin(h) * R * .8]); } c.globalAlpha *= .6 * weg; c.fillStyle = '#1a0a18'; c.fill(vloei(p)); c.restore(); };
        vlek(e.van, ca, 1 - vs); vlek(e.naar, cb, vs); gloei(0, t, (1 - vs) * weg); gloei(1, t, vs * weg);
        zwSchaduw(mix(a[0], b[0], vs), mix(a[1], b[1], vs) + 70, .7 * weg);
        if (v > 0 && v < 1) for (let j = 3; j > 0; j--) { const w = Math.max(0, v - j * .12); zwaardH(t, ...waar(w), 0, .16, .42); }
        zwaardH(t, ...waar(v), sl, 1, .42);
        if (na > 0) ring(b[0], b[1] + 60, uit(P(na, 0, .5)) * 170, 22, '#ff7a5a', 1 - P(na, 0, .5), .55);
      } };
      const tl = SCHETSLAAG.speel(sc, sc.d, { vast: true }); return tl && tl.call ? tl.call(() => doem.flat().forEach(SC.wegMet)) : tl;
    } } });

  /* Q koos valA (28-12): het touw breekt streng voor streng, het zwaard valt en blijft in de grond staan. Geen ontploffing:
     de klap is een flits, een scheur in de grond en wat brokken. Daarna wordt het zwaard weer omhoog getrokken. */
  const INKT = '#18121e', TOUW = '#cfa55a', los = k => ((Math.sin(k * 127.1 + 9.7) * 43758.5453) % 1 + 1) % 1, k01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const scheur = (x, y) => Array.from({ length: 7 }, (_, j) => {
    const h = j * .9 + .25, l = 78 + los(j) * 72, p = Array.from({ length: 6 }, (_, i) => i ? [x + Math.cos(h + (i % 2 ? .16 : -.12)) * l * i / 5, y + Math.sin(h + (i % 2 ? .16 : -.12)) * l * i / 5 * .6] : [x, y]);
    return `<path fill="${INKT}" d="M${[...p.map(([a, b], i) => [a, b - (6 - i) * 1.1]), ...p.reverse().map(([a, b], i) => [a, b + i * 1.1])].map(q => q.map(z => z.toFixed(1)).join(' ')).join('L')}Z"/>`;
  }).join('');
  const brokken = (c, x, y, s) => { if (s < 0 || s > 1.3) return; for (let j = 0; j < 14; j++) {
    const h = j * .45 + .1, v = 90 + los(j) * 150, r = 5 + los(j + 9) * 8; c.save(); c.translate(x + Math.cos(h * 2.1) * v * s, y - Math.sin(h) * v * 1.6 * s + 330 * s * s); c.rotate(s * 7 + j);
    c.globalAlpha *= 1 - k01((s - .9) / .4); c.fillStyle = ['#7b6f74', '#a2958f', '#4b454f'][j % 3]; c.strokeStyle = INKT; c.lineWidth = 2.2; c.beginPath();
    for (let i = 0; i < 5; i++) c[i ? 'lineTo' : 'moveTo'](Math.cos(i * 1.257) * r, Math.sin(i * 1.257) * r * .8); c.closePath(); c.fill(); c.stroke(); c.restore(); } };
  const flits = (c, x, y, s) => { if (s < 0 || s > .17) return; const licht = s < .08; c.fillStyle = licht ? '#f6efdd' : INKT; c.fillRect(-1500, -900, 4700, 2900); c.fillStyle = licht ? INKT : '#f6efdd'; c.beginPath();
    for (let j = 0; j < 24; j++) { const h = j * Math.PI / 12, r = j % 2 ? 90 : 900; c.lineTo(x + Math.cos(h) * r, y + Math.sin(h) * r); } c.fill(); };
  const koord = (c, f) => { c.lineCap = 'round'; for (const [w, k] of [[6, INKT], [3, TOUW]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); f(c); c.stroke(); } };
  const KLAP = 1.05, WEG = 3; /* seconden vanaf het begin: de landing, en het zwaard dat weer omhoog gaat */
  ANI.scene('oordeel-valt', { titel: 'Het Oordeel valt', code: 'k-valt', versies: {
    A(e) {
      const tl = gsap.timeline(), q = hang(e.f), b = BORD.plek(e.f), grond = q[1] + 212, top = q[1] - 48, O = e.ctx.O, N = e.ctx.N;
      const barst = BORD.maak(`<g>${scheur(0, 0)}</g>`, q[0], grond - 6), z = BORD.maak(`<clipPath id="oo-knip"><rect x="-500" y="-3000" width="1000" height="${3000 + grond}"/></clipPath><g clip-path="url(#oo-knip)"><g>${zw()}</g></g>`, 0, 0);
      if (!z) return tl;
      e.ctx.tmp(z); e.ctx.tmp(barst); barst.parentNode.prepend(barst);
      /* wat er gebouwd was blijft staan tot de klap */
      const weg = O.c[e.f].map((s, j) => N.c[e.f].includes(s) ? null : [s, WERELD_VELD[e.f].sl[j]]).filter(x => x && x[1]).map(([s, p]) => { const g = BORD.maak(WERELD.stad(s), p[0], p[1] + 14); e.ctx.tmp(g); g.parentNode.prepend(g); return g; });
      const zg = z.querySelector('g>g'), touw = zg.querySelectorAll('path'), bg = barst.firstChild;
      const doek = { d: 3.9, f(t) {
        const c = ANI.ctx, x = q[0], s = t - KLAP, rek = k01(t / .75);
        if (t < .75) for (const [j, op] of [[-1, .62], [1, .3]]) koord(c, c => { /* de buitenste strengen knappen een voor een */
          if (rek < op) { c.moveTo(x + j * 5, top - 900); c.lineTo(x + j * 5, top + rek * 9); }
          else { c.moveTo(x + j * 5, top + rek * 9); c.quadraticCurveTo(x + j * 18, top - 34, x + j * 26, top - 16 + Math.sin(t * 40) * 3); c.moveTo(x + j * 5, top - 900); c.lineTo(x + j * 5, top - 230); c.quadraticCurveTo(x + j * 20, top - 190, x + j * 30, top - 206); } });
        else { const o = t - .75, h = k01(o / 1.1); koord(c, c => { c.moveTo(x, top - 900); c.lineTo(x, top - 190 - h * 500); c.quadraticCurveTo(x + Math.sin(o * 14) * 40 * Math.exp(-o * 2), top - 130 - h * 560, x + Math.sin(o * 11) * 60 * Math.exp(-o * 2), top - 60 - h * 700); }); }
        brokken(c, x, grond, s); flits(c, x, grond - 10, s);
      } };
      gsap.set(zg, { x: q[0], y: q[1] }); gsap.set(bg, { scale: 0, transformOrigin: '50% 50%' });
      tl.add(SCHETSLAAG.speel(doek, doek.d, { vast: true, geenStuk: true, zelf: true }), 0)
        .to(zg, { y: q[1] + 9, duration: .75, ease: 'power1.in' }, 0).to(zg, { x: q[0] + 3, duration: .06, yoyo: true, repeat: 11, ease: 'none' }, 0)
        .call(() => touw.forEach(p => p.setAttribute('d', p.getAttribute('d').replace(/M0-1400/, 'M0-74'))), null, .75)
        .set(zg, { x: q[0] }, .75).to(zg, { y: q[1] + 106, duration: KLAP - .75, ease: 'power3.in' }, .75)
        .call(() => { weg.forEach(g => g.remove()); ANI.hitstop(110); ANI.schud(BORD.kaart(), 13, 520); e.ctx.tel(e.f, e.n, 'dood'); }, null, KLAP)
        .fromTo(zg, { rotation: 4, svgOrigin: '0 122' }, { rotation: 0, duration: .9, ease: 'elastic.out(1.6,.18)' }, KLAP)
        .to(bg, { scale: 1, duration: .25, ease: 'power3.out' }, KLAP).to(bg, { opacity: 0, duration: .7 }, WEG)
        .to(zg, { y: q[1] - 900, duration: .8, ease: 'power2.in' }, WEG);
      if (e.doden) tl.add(SC.zweef('−' + e.doden, [b[0] + 84, b[1] - 24], '#ff9079', { maat: 58, duur: 1.2 }), KLAP + .3);
      return tl;
    } } });

  /* De Wending legt een pijl: hij schiet uit het gebied naar de buur */
  ANI.scene('pijl', { titel: 'De Wending legt een pijl', code: 'k-wending', versies: {
    A(e) {
      const a = BORD.plek(e.van), b = BORD.plek(e.naar), g = BORD.maak(`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/>`), tl = gsap.timeline(); if (!g) return tl;
      return tl.fromTo(g.firstChild, { drawSVG: '0% 0%' }, { drawSVG: '0% 55%', duration: .3, ease: 'power2.out' }).to(g, { opacity: 0, duration: .25, onComplete: () => g.remove() });
    } } });
})();
