/* Het Oordeel: gelegd, verschoven, gevallen. De hardste klap van het spel. */
(() => {
  /* Het Oordeel is het zwaard van Damocles (Q, ronde 2, schets ooD): het zakt aan een touw uit de lucht en blijft boven het gebied hangen.
     Het bord tekent het hangende zwaard zelf (WERELD); hier staat alleen wat er beweegt. Goedgekeurd als st-valt-3 (Q, 28-12 19:09 UTC). */
  const INKT = '#18121e', PUNT = 196 /* van de ring tot de punt, zie SCHETSLAAG.zwaardSvg */, zw = () => SCHETSLAAG.zwaardSvg(), hang = f => WERELD.zwaardPlek(f), kantVan = q => q.s.x >= 0 ? 1 : -1;
  const dichtbij = f => { const [x, y] = BORD.plek(f); BORD.cam(x, y - 128, 1.95, .7); }; /* pas aanroepen als de scène loopt */
  /* de schaduw op de grond, achter de legers; u = hoe dichtbij het zwaard is (0 tot 1) */
  const schaduw = (e, f, u) => { const [x, y] = BORD.plek(f), g = BORD.maak(`<ellipse rx="46" ry="13" fill="${INKT}"/>`, x, y + 8), o = { u, x: 0, y: 0 }; if (!g) return null; e.ctx.tmp(g); g.parentNode.prepend(g); const el = g.firstChild; o.weg = () => g.remove(); o.zet = () => { el.setAttribute('opacity', (o.u * .5).toFixed(3)); el.setAttribute('transform', `translate(${o.x.toFixed(1)} ${o.y.toFixed(1)}) scale(${(.5 + o.u * .5).toFixed(3)})`); }; o.zet(); return o; };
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
      if (e.valt) return tl.call(() => { z.remove(); if (s) s.weg(); }, null, 2.5).timeScale(1.25); /* het valt meteen: de volgende scène neemt het zwaard over */
      return tl.add(() => {}, 3.4);
    } } });

  /* De Genade (vroeger De Wending) stuurt het Oordeel meteen naar een ander gebied (Q, 28-12 20:18 UTC: twee poppetjes pakken het touw en geven het een zwieber).
     De twee voorste springen op, hangen aan het zwaard, trekken het naar achteren en zwaaien het weg. Het blijft daar aan zijn touw hangen, het gaat niet af.
     Ze schommelen eerst een keer heen en weer, trekken dan ver naar achteren en laten los als het zwaard op zijn hardst gaat. */
  const PAK = .35, HEEN = .85, TERUG = 1.35, TREK = 1.95, LOS = 2.2, DAAR = 2.75, UIT = 4.3;
  ANI.scene('oordeel-schuift', { titel: 'De Genade: twee poppetjes zwaaien het Oordeel weg', code: 'k-wending', versies: {
    A(e) {
      const tl = gsap.timeline(), a = hang(e.van), b = hang(e.naar), kant = Math.sign(b[0] - a[0]) || 1, z = BORD.maak(`<g>${zw()}</g>`, 0, 0); if (!z) return tl;
      e.ctx.tmp(z); const s = schaduw(e, e.van, .75), o = { u: 0, r: 0 }, g = z.firstChild, L = e.ctx.los(e.van), G = BORD.plek(e.van);
      const plek = () => [a[0] + (b[0] - a[0]) * o.u, a[1] + (b[1] - a[1]) * o.u - Math.sin(o.u * Math.PI) * 80], TOP = 520;
      /* de punt van het zwaard zwaait mee met het touw: waar is het handvat nu? */
      const greep = y => { const [x, h] = plek(), r = o.r * Math.PI / 180, l = TOP + y; return [x - Math.sin(r) * l, h - TOP + Math.cos(r) * l]; };
      const zet = () => { const [x, y] = plek(); g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${o.r.toFixed(2)} 0 ${-TOP})`); if (s) { s.x = (b[0] - a[0]) * o.u - o.r * 9; s.y = (b[1] - a[1]) * o.u; s.zet(); } }; zet();
      const wie = L ? L.st.slice().sort((p, q) => (q.s.y || 0) - (p.s.y || 0)).slice(0, 2) : [], h = { k: 0 };
      /* h.k = 0: op hun plek, 1: aan het zwaard */
      const houd = () => wie.forEach((q, i) => { const [x, y] = greep(150 - i * 44), dx = x + (i ? -15 : 15) * kant - G[0] - q.s.x, dy = y + 62 - G[1] - q.s.y; q.s.dx = dx * h.k; q.s.z = -dy * h.k + Math.sin(h.k * Math.PI) * 22; q.s.r = -o.r * .017 * h.k * .8; q.s.sx = i ? -kant : kant; });
      const beide = () => { zet(); houd(); };
      tl.call(() => { const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; BORD.cam(x, y + 130, Math.max(1.4, Math.min(2.3, 640 / Math.hypot(b[0] - a[0], (b[1] - a[1]) * 1.6))), .6); }, null, 0)
        .to(h, { k: 1, duration: PAK, ease: 'power2.out', onUpdate: houd }, .1)
        .to(o, { r: 7 * kant, duration: HEEN - PAK, ease: 'sine.inOut', onUpdate: beide }, PAK).to(o, { r: -9 * kant, duration: TERUG - HEEN, ease: 'sine.inOut', onUpdate: beide }, HEEN)
        .to(o, { r: 19 * kant, duration: TREK - TERUG, ease: 'sine.inOut', onUpdate: beide }, TERUG)
        .to(o, { r: -4 * kant, duration: LOS - TREK, ease: 'power2.in', onUpdate: beide }, TREK).to(o, { r: -17 * kant, duration: DAAR - LOS, ease: 'power2.out', onUpdate: zet }, LOS)
        .to(o, { u: 1, duration: DAAR - LOS + .06, ease: 'sine.inOut', onUpdate: zet }, LOS - .06)
        .to(h, { k: 0, duration: .45, ease: 'power1.in', onUpdate: houd, onComplete: () => { wie.forEach(q => { Object.assign(q.s, { dx: 0, z: 0, r: 0, sx: 1 }); L.geland(q); }); } }, LOS)
        .to(o, { keyframes: [{ r: 11 * kant, duration: .42 }, { r: -6 * kant, duration: .38 }, { r: 3 * kant, duration: .32 }, { r: 0, duration: .25 }], ease: 'sine.inOut', onUpdate: zet }, DAAR);
      /* wie het zwaard nu boven zich krijgt schrikt, en de twee die het deden springen van blijdschap */
      const N = e.ctx.los(e.naar); if (N) tl.call(() => N.elk((q, i, tw) => { tw(q.s, { z: 12, duration: .15, delay: i * .03, yoyo: true, repeat: 1, ease: 'power1.out' }); tw(q.s, { r: .09 * kantVan(q), duration: .2, delay: .2, yoyo: true, repeat: 1, repeatDelay: .5 }); }), null, DAAR - .1);
      if (L) tl.call(() => wie.forEach((q, i) => gsap.to(q.s, { z: 20, duration: .2, delay: i * .1, yoyo: true, repeat: 3, ease: 'power1.out' })), null, DAAR);
      if (e.valt) return tl.call(() => { z.remove(); if (s) s.weg(); }, null, UIT);
      return tl.call(() => BORD.camUit(.6), null, UIT - .4).add(() => {}, UIT);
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
      if (e.muren) MUURSPEL.schop(e.stukken || e.muren.flatMap(m => MUURSPEL.maak(e.ctx, m)), b, tl, KLAP);
      if (e.doden) tl.add(SC.zweef('−' + e.doden, [b[0] + 84, b[1] - 24], '#ff9079', { maat: 40, duur: 1.6 }), KLAP + .3);
      tl.call(() => { tw.innerHTML = SCHETSLAAG.zwaardTouw; }, null, WEG - .6).fromTo(tw, { y: -900 }, { y: 0, duration: .55, ease: 'power2.out', immediateRender: false }, WEG - .6)
        .to(o, { y: -1100, duration: 1.1, ease: 'power2.in', onUpdate: zet }, WEG).to(br, { opacity: 0, duration: .9 }, WEG).call(() => BORD.camUit(.8), null, WEG + .4);
      if (s) tl.to(s, { u: 0, duration: .8 }, WEG);
      return tl;
    } } });
})();
