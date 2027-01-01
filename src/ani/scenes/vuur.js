/* DE VULKAAN · wie erin loopt gooit een steen per leger (1-1-2027). De stenen rollen boven de krater; bij een 5 of 6 slaat de vlam eruit en valt dat leger om.
   Gebeurt het bij een aanval, dan staat het aanvalsleger nog bij de grens (of groot op het slagveld) en vallen de doden daar. */
ANI.scene('vuur', { titel: 'De vulkaan: een steen voor elk leger', code: 'k-vuur', versies: {
  A(e) {
    const tl = gsap.timeline(), n = e.st.length, rij = Math.min(8, n <= 8 ? n : Math.ceil(n / Math.ceil(n / 8))), heet = e.st.map(x => x >= REGELS.vulkaanDood), groot = e.strijd && SLAGVELD.kijkt(e.p, e.v);
    const teken = (d, h) => `<g class="vs">${h ? '<image class="vv" href="assets/bord/vuur0.webp" x="-23" y="-62" width="46" height="62"/>' : ''}<rect x="-17" y="-17" width="34" height="34" rx="8" fill="#fff" stroke="${BORD.kleur(e.p)}" stroke-width="4"/><text y="8" font-size="23" text-anchor="middle" font-family="Alegreya Sans,sans-serif" font-weight="800" fill="#10282c">${d}</text></g>`;
    const html = `<g transform="scale(1.5)">${e.st.map((d, i) => teken(d, heet[i])).join("")}</g>`, [x, y] = BORD.plek(e.f); let g, los = null;
    if (groot) { los = SC.el(`<svg viewBox="-200 -110 400 200"><g>${html}</g></svg>`, 'ani-vuur'); g = los.querySelector('g'); if (e.ctx) e.ctx.tmp(los); }
    else { g = BORD.maak(html, x, y - 125); if (!g) return tl; if (e.ctx) e.ctx.tmp(g); }
    const l = [...g.querySelectorAll('.vs')], R = Math.ceil(n / rij), stap = Math.min(.07, .6 / n);
    l.forEach((s, i) => {
      const r = Math.floor(i / rij), inRij = r === R - 1 ? n - r * rij : rij, px = (i % rij - (inRij - 1) / 2) * 42, py = (r - R + 1) * 46, tekst = s.querySelector('text'), vak = s.querySelector('rect'), v = s.querySelector('.vv'), echt = tekst.textContent, t0 = i * stap, t1 = .75 + n * stap * .6 + i * .03;
      if (v) gsap.set(v, { scaleY: 0, opacity: 0, transformOrigin: '50% 100%' });
      tl.fromTo(s, { x: px + ANI.rnd(-60, 60), y: py + 90, scale: .3, rotation: ANI.rnd(-420, 420), opacity: 0 }, { x: px, rotation: 0, scale: 1, opacity: 1, duration: .55, ease: 'power2.out', onUpdate() { tekst.textContent = this.progress() < .8 ? 1 + (Math.random() * 6 | 0) : echt; } }, t0)
        .to(s, { y: py, duration: .55, ease: 'bounce.out' }, t0);
      if (heet[i]) { tl.call(() => { vak.setAttribute('fill', '#d8421c'); tekst.setAttribute('fill', '#fff'); tekst.textContent = echt; }, null, t1).to(v, { scaleY: 1, opacity: 1, duration: .22, ease: 'back.out(2)' }, t1).to(s, { scale: 1.14, duration: .12, yoyo: true, repeat: 1 }, t1);
        [1, 2, 3, 0, 1, 2, 3].forEach((k, j) => tl.call(() => v.setAttribute('href', `assets/bord/vuur${k}.webp`), null, t1 + .1 * (j + 1))); }
      else tl.to(s, { opacity: .5, duration: .25 }, t1);
    });
    const klap = .75 + n * stap * .6 + n * .03 + .18;
    if (e.dood && e.ctx) tl.call(() => { ANI.schud(BORD.kaart(), 4, 260); if (!e.strijd) e.ctx.tel(e.f, e.n, 'dood', [x, y + 60]); else { e.ctx.slaLeger(e.n, 'val', [x, y]); if (groot) SLAGVELD.tel(0, e.n, true); } }, null, klap);
    return tl.to(l, { opacity: 0, duration: .25 }, klap + .75).call(() => (los || g).remove());
  } } });
