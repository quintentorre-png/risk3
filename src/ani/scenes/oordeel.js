/* Het Oordeel: gelegd, verschoven, gevallen. De hardste klap van het spel. */
(() => {
  /* Het Oordeel is het zwaard van Damocles (Q, ronde 2, schets ooD): het zakt aan een touw uit de lucht en blijft boven het gebied hangen.
     Het bord tekent het hangende zwaard zelf (WERELD); hier staat alleen wat er beweegt. Goedgekeurd als st-valt-3 (Q, 28-12 19:09 UTC). */
  const INKT = '#18121e', PUNT = 196 /* van de ring tot de punt, zie SCHETSLAAG.zwaardSvg */, zw = () => SCHETSLAAG.zwaardSvg(), hang = f => WERELD.zwaardPlek(f), kantVan = q => q.s.x >= 0 ? 1 : -1;
  const dichtbij = f => { const [x, y] = BORD.plek(f); BORD.cam(x, y - 128, 1.95, .7); }; /* pas aanroepen als de scène loopt */
  /* de schaduw op de grond, achter de legers; u = hoe dichtbij het zwaard is (0 tot 1) */
  const schaduw = (e, f, u) => { const [x, y] = BORD.plek(f), g = BORD.maak(`<ellipse rx="46" ry="13" fill="${INKT}"/>`, x, y + 8), o = { u, x: 0 }; if (!g) return null; e.ctx.tmp(g); g.parentNode.prepend(g); const el = g.firstChild; o.zet = () => { el.setAttribute('opacity', (o.u * .5).toFixed(3)); el.setAttribute('transform', `translate(${o.x.toFixed(1)} 0) scale(${(.5 + o.u * .5).toFixed(3)})`); }; o.zet(); return o; };
  /* bibberen: elk stuk trilt en leunt van het midden af. sterk mag tussendoor veranderen */
  const bibber = (L, o) => L.st.forEach((q, i) => { q.s.r = (Math.sin(o.t * 23 + i * 2) * .045 + .07 * kantVan(q)) * o.sterk; });
  ANI.scene('oordeel-leg', { titel: 'Het Oordeel komt boven een gebied te hangen', code: 'k-oordeel', versies: {
    A(e) {
      const tl = gsap.timeline(), q = hang(e.f), z = BORD.maak(`<g>${zw()}</g>`, q[0], q[1]); if (!z) return tl;
      e.ctx.tmp(z); const s = schaduw(e, e.f, 0), g = z.firstChild, o = { y: -900, r: 0 }, zet = () => { g.setAttribute('transform', `translate(0 ${o.y.toFixed(1)}) rotate(${o.r.toFixed(2)} 0 -520)`); if (s) { s.x = o.r * 9; s.zet(); } }; zet();
      tl.call(() => dichtbij(e.f), null, 0).to(o, { y: 0, duration: 1.5, ease: 'power2.out', onUpdate: zet }, .15)
        .to(o, { keyframes: [{ r: 3.2, duration: .8 }, { r: -2.4, duration: .9 }, { r: 1.4, duration: .8 }, { r: 0, duration: .7 }], ease: 'sine.inOut', onUpdate: zet }, .15);
      if (s) tl.to(s, { u: .75, duration: 1.5 }, .15);
      /* de poppetjes zien de schaduw groter worden: een sprongetje, omkijken, en dan bibberend opzij */
      const L = e.ctx.los(e.f), b = { t: 0, sterk: 0 };
      if (L) tl.call(() => L.elk((p, i, tw) => { const k = kantVan(p), v = Math.min(.12, .6 / L.st.length) * i; tw(p.s, { z: 14, duration: .16, delay: v, yoyo: true, repeat: 1, ease: 'power1.out' }); tw(p.s, { sx: -k, duration: .3, delay: .5 + v, ease: 'power1.inOut' }); tw(p.s, { sx: 1, duration: .3, delay: 1.4 + v, ease: 'power1.inOut' }); }), null, .85)
        .to(b, { t: 2.5, duration: 2.5, ease: 'none', onUpdate: () => bibber(L, b) }, .85).to(b, { sterk: 1, duration: .5 }, .85).to(b, { sterk: 0, duration: .4 }, 2.95);
      return tl.add(() => {}, 3.4);
    } } });

  /* De Wending (schets weB) verplaatst alleen het hangende zwaard, het gaat niet af (Q): eerst vloeit de schaduw
     als inkt over de grens het andere gebied in, dan volgt het zwaard zijn schaduw en blijft daar hangen. */
  ANI.scene('oordeel-schuift', { titel: 'De Wending: het Oordeel schuift door', code: 'k-wending', versies: {
    A(e) {
      const { P, io, uit, mix, vloei, VP, hz, TAU, zwSchaduw, ring } = SCHETSLAAG.h;
      /* de rode rand ligt op de grond, achter legers en gebouwen */
      const doem = [e.van, e.naar].map(f => [SC.rand(f, SC.INK, 13), SC.rand(f, '#ff3a1f', 7)]), gloei = (i, t, a) => doem[i].forEach(r => r && r.setAttribute('opacity', (a * (.85 + .15 * Math.sin(t * 7))).toFixed(3)));
      const punt = f => { const q = hang(f); return [q[0], q[1] + PUNT]; }, a = punt(e.van), b = punt(e.naar), ca = WERELD_VELD[e.van].c, cb = WERELD_VELD[e.naar].c;
      const z = BORD.maak(`<g>${zw()}</g>`, 0, 0); if (z) e.ctx.tmp(z);
      const waar = w => [mix(a[0], b[0], w), mix(a[1], b[1], w) - Math.sin(w * Math.PI) * 60];
      const sc = { d: 2.6, f(t) {
        const c = ANI.ctx, vs = io(P(t, .15, .9)), v = io(P(t, .85, 1.35)), na = t - 1.35, sl = na < 0 ? 0 : Math.exp(-na * 2.6) * Math.sin(na * 8) * .05, weg = 1 - P(t, 2.2, 2.6);
        const vlek = (f, [x0, y0], q) => { if (q <= 0) return; c.save(); c.clip(VP[f]); const p = []; for (let i = 0; i < 22; i++) { const h = i / 22 * TAU, R = q * 320 * (1 + .16 * Math.sin(h * 3 + t * 2) + .1 * hz(i, f)); p.push([x0 + Math.cos(h) * R, y0 + Math.sin(h) * R * .8]); } c.globalAlpha *= .6 * weg; c.fillStyle = '#1a0a18'; c.fill(vloei(p)); c.restore(); };
        vlek(e.van, ca, 1 - vs); vlek(e.naar, cb, vs); gloei(0, t, (1 - vs) * weg); gloei(1, t, vs * weg);
        zwSchaduw(mix(a[0], b[0], vs), mix(a[1], b[1], vs) + 70, .7 * weg);
        if (z) { const [x, y] = waar(v); z.firstChild.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - PUNT).toFixed(1)}) rotate(${(sl * 57 - Math.sin(v * Math.PI) * 5).toFixed(2)} 0 -520)`); }
        if (na > 0) ring(b[0], b[1] + 60, uit(P(na, 0, .5)) * 170, 22, '#ff7a5a', 1 - P(na, 0, .5), .55);
      } };
      const tl = SCHETSLAAG.speel(sc, sc.d, { vast: true }); return tl && tl.call ? tl.call(() => doem.flat().forEach(SC.wegMet)) : tl;
    } } });

  /* Het Oordeel valt (st-valt-3): het touw rafelt en knapt, het zwaard slaat in de grond en wie sneuvelt wordt als een losse kaart weggeblazen
     (LEGER.haal 'waai'). Geen flits. Daarna wordt het zwaard aan een nieuw touw weer opgehaald. */
  const los = k => ((Math.sin(k * 127.1 + 9.7) * 43758.5453) % 1 + 1) % 1;
  const barst = Array.from({ length: 7 }, (_, j) => { const h = j * .9 + .25, l = 52 + los(j) * 50, p = Array.from({ length: 6 }, (_, i) => [Math.cos(h + (i % 2 ? .16 : -.12)) * l * i / 5, Math.sin(h + (i % 2 ? .16 : -.12)) * l * i / 5 * .55]);
    return `<path fill="${INKT}" d="M${[...p.map(([a, b], i) => [a, b - (6 - i) * .9]), ...p.reverse().map(([a, b], i) => [a, b + i * .9])].map(q => q.map(z => z.toFixed(1)).join(' ')).join('L')}Z"/>`; }).join('');
  const RAFEL = .75, KNAP = 1.55, KLAP = 1.9, WEG = 4.1; /* seconden vanaf het begin */
  ANI.scene('oordeel-valt', { titel: 'Het Oordeel valt', code: 'k-valt', versies: {
    A(e) {
      const tl = gsap.timeline(), q = hang(e.f), b = BORD.plek(e.f), grond = b[1] + 8, HANG = q[1] - grond, O = e.ctx.O;
      const z = BORD.maak(`<clipPath id="oo-knip"><rect x="-900" y="-2600" width="1800" height="2600"/></clipPath><g clip-path="url(#oo-knip)"><g class="zz">${zw()}</g></g>`, q[0], grond); if (!z) return tl;
      const los_ = BORD.maak(`<g style="display:none">${SCHETSLAAG.zwaardTouw}</g>`, q[0], grond + HANG - 40), br = BORD.maak(`<g>${barst}</g>`, q[0], grond); [z, los_, br].forEach(e.ctx.tmp); br.parentNode.prepend(br);
      const s = schaduw(e, e.f, .75), zz = z.querySelector('.zz'), tw = zz.querySelector('.tw'), T = tw.querySelectorAll('path'), o = { y: HANG, r: 0 }, zet = () => { zz.setAttribute('transform', `translate(0 ${o.y.toFixed(1)}) rotate(${o.r.toFixed(2)} 0 0)`); if (s) s.zet(); }; zet();
      gsap.set(br.firstChild, { scale: 0, transformOrigin: '50% 50%' });
      const L = e.ctx.los(e.f), a = { t: 0, sterk: 0 };
      if (L) tl.to(a, { t: KLAP, duration: KLAP, ease: 'none', onUpdate: () => bibber(L, a) }, 0).to(a, { sterk: 1, duration: .5 }, 0).set(a, { sterk: 2.2 }, RAFEL).call(() => L.elk((p, i, t) => t(p.s, { z: 9, duration: .15, yoyo: true, repeat: 1, ease: 'power1.out' })), null, RAFEL);
      tl.call(() => dichtbij(e.f), null, 0)
        .to(o, { y: HANG + 13, duration: .16, ease: 'power2.in', onUpdate: zet }, RAFEL).call(() => { T[0].setAttribute('stroke-width', 5.6); T[1].setAttribute('stroke-width', 3); T[2].setAttribute('stroke-width', 3); }, null, RAFEL)
        .call(() => { los_.firstChild.style.display = ''; tw.innerHTML = `<path d="M0 8V-26Q4-34 11-40" stroke="${INKT}" stroke-width="8" fill="none"/><path d="M0 8V-26Q4-34 10-39" stroke="#c39a5c" stroke-width="4.6" fill="none"/>`; }, null, KNAP)
        .to(los_.firstChild, { y: -900, duration: 1, ease: 'power2.in' }, KNAP + .15).to(o, { y: -PUNT + 44, duration: KLAP - KNAP, ease: 'power2.in', onUpdate: zet }, KNAP);
      if (s) tl.to(s, { u: 1, duration: KLAP - KNAP }, KNAP);
      tl.call(() => { O.c[e.f].forEach((_, j) => WERELD.stadPas(e.f, j, null)); /* wat er gebouwd was bleef staan tot de klap (regie) */ if (L) L.st.forEach(p => { p.s.r = 0; }); ANI.schud(BORD.kaart(), 10, 420); e.ctx.tel(e.f, e.n, 'waai'); }, null, KLAP)
        .to(br.firstChild, { scale: 1, duration: .22, ease: 'power3.out' }, KLAP)
        .to(o, { keyframes: [{ r: 2.2, duration: .07 }, { r: -1.8, duration: .1 }, { r: 1.2, duration: .1 }, { r: -.6, duration: .1 }, { r: 0, duration: .1 }], onUpdate: zet }, KLAP);
      if (e.doden) tl.add(SC.zweef('−' + e.doden, [b[0] + 84, b[1] - 24], '#ff9079', { maat: 40, duur: 1.6 }), KLAP + .3);
      tl.call(() => { tw.innerHTML = SCHETSLAAG.zwaardTouw; }, null, WEG - .6).fromTo(tw, { y: -900 }, { y: 0, duration: .55, ease: 'power2.out', immediateRender: false }, WEG - .6)
        .to(o, { y: -1100, duration: 1.1, ease: 'power2.in', onUpdate: zet }, WEG).to(br, { opacity: 0, duration: .9 }, WEG).call(() => BORD.camUit(.8), null, WEG + .4);
      if (s) tl.to(s, { u: 0, duration: .8 }, WEG);
      return tl;
    } } });

  /* De Wending legt een pijl: hij schiet uit het gebied naar de buur */
  ANI.scene('pijl', { titel: 'De Wending legt een pijl', code: 'k-wending', versies: {
    A(e) {
      const a = BORD.plek(e.van), b = BORD.plek(e.naar), g = BORD.maak(`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/>`), tl = gsap.timeline(); if (!g) return tl;
      return tl.fromTo(g.firstChild, { drawSVG: '0% 0%' }, { drawSVG: '0% 55%', duration: .3, ease: 'power2.out' }).to(g, { opacity: 0, duration: .25, onComplete: () => g.remove() });
    } } });
})();
