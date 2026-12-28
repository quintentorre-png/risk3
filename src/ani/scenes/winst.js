/* IEMAND WINT · uit al zijn landen lopen poppetjes naar het midden en ze gooien hun ruiter in de lucht, steeds hoger. De anderen staan erbij en buigen.
   Goedgekeurd door Q in het animatielab (wint-gooien, 28-12 21:26 UTC); vervangt de kroning. Daarna legt WINNAAR de kaart De Wereld op tafel.
   Het bord blijft zichtbaar, iets donkerder. Alles zit in één tijdlijn, dus een tik versnelt hem en twee keer tikken slaat hem over. */
const WINST = (() => {
  /* een los poppetje: o is waar het staat en hoe het zich houdt */
  const pop = (p, ruiter, x, y) => { const g = BORD.maak(`<g class="w-stuk">${WERELD.stuk(ruiter, p)}</g>`, x, y), o = { x, y, m: 1, z: 0, r: 0, sx: 1 };
    return { g, o, zet: () => { g.setAttribute('transform', `translate(${o.x.toFixed(2)} ${o.y.toFixed(2)}) scale(${o.m.toFixed(3)})`); g.removeAttribute('style'); LEGER.pas(g.firstChild, { z: o.z, r: o.r, sx: o.sx }, ruiter); } }; };
  /* een eigen naam kan letters hebben die de pen niet kent; dan staat hij er gewoon */
  const woord = w => /^[A-PR-XZË]+$/i.test(w) ? [...w.toUpperCase()].map(c => `<span>${HUIS.woord(c)}</span>`).join('') : `<span class="los">${w.replace(/[&<>]/g, '')}</span>`;
  /* de naam en WINT bovenaan het bord, nog onzichtbaar; ook aan het eind van de terugblik */
  const letters_ = p => { const r = BORD.kaart().getBoundingClientRect(), x0 = Math.max(0, r.left), x1 = Math.min(innerWidth, r.right), y0 = Math.max(0, r.top), y1 = Math.min(innerHeight, r.bottom), naam = PN[p].toUpperCase();
    const d = SC.el(`<div><em class="naam">${woord(naam)}</em><em>${woord('WINT')}</em></div>`, 'ani-ronde ani-winst'); d.style.cssText = `left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px;--h:${Math.min(y1 - y0, (x1 - x0) * .6, (x1 - x0) * 5.2 / (naam.length + 4.5))}px;--v:${BEZIT.VERF[p]}`;
    gsap.set(d.querySelectorAll('span'), { transformOrigin: '50% 100%', scaleY: .06, opacity: 0 }); return d; };
  const KRING = [[-150, -52], [-52, -74], [52, -74], [150, -52], [-215, 0], [215, 0], [-160, 58], [-56, 84], [56, 84], [160, 58]];

  ANI.scene('einde', { titel: 'Iemand wint: zijn leger gooit hem in de lucht', code: 'z-winst', lang: true, versies: {
    A(e) {
      const N = e.ctx && e.ctx.N && e.ctx.N.o ? e.ctx.N : S, p = e.p, tl = gsap.timeline(), v = BORD.vbTekst().split(' ').map(Number), cx = v[0] + v[2] / 2, cy = v[1] + v[3] * .75;
      const eigen = N.o.flatMap((q, f) => q === p && N.a[f] ? [f] : []), thuis = eigen.length ? eigen : [0], alle = [];
      const maak = (wie, ruiter, f, dx, x, y, m) => { const [a, b] = WERELD.legerPlek(f), q = pop(wie, ruiter, a + dx, b); Object.assign(q, { van: [a + dx, b], x, y, m }); alle.push(q); return q; };
      const nacht = BORD.maak('<path d="M-900-500H3300V1700H-900Z" fill="#0f1524"/>'); nacht.style.opacity = 0;
      const uur = document.querySelector('#w-uur rect'), donker = .42 - .45 * (NACHT.kan ? NACHT.diep : uur ? +getComputedStyle(uur).opacity : 0);   // laat op de dag is het bord zelf al donker
      const kring = KRING.map(([x, y], i) => [i, x, y]), l = []; let ruiter;
      for (const [i, x, y] of kring) { if (i === 4) ruiter = maak(p, 1, thuis[0], -26, cx, cy, 2); l.push(maak(p, 0, thuis[(i + 1) % thuis.length], (i % 3 - 1) * 26, cx + x, cy + y, 2)); }
      /* van elke tegenstander twee */
      const gast = [1, 2, 3].flatMap(k => { const q = (p + k) % 4, f = N.o.findIndex((o, f) => o === q && N.a[f] > 0); return [0, 1].map(j => { const kant = k === 1 ? -1 : k === 2 ? 1 : j ? 1 : -1, g = maak(q, 0, f < 0 ? 0 : f, 0, cx + kant * (k === 3 ? 395 : 440 + j * 105), cy + (k === 3 ? 98 : -26 + j * 46), 1.7); g.kant = kant; return g; }); });
      const loop = (q, op, snel) => { const [x1, y1] = q.van, af = Math.hypot(q.x - x1, q.y - y1), n = Math.max(3, Math.round(af / 26)), u = { u: 0 }; q.o.sx = q.x < x1 - 8 ? -1 : 1;
        tl.to(u, { u: 1, duration: Math.min(3.4, Math.max(.6, af / 105) / snel), ease: 'sine.inOut', onUpdate: () => { const s = u.u * n, b = u.u < 1 ? Math.abs(Math.sin(s * Math.PI)) : 0; q.o.x = x1 + (q.x - x1) * u.u; q.o.y = y1 + (q.y - y1) * u.u; q.o.z = b * 4; q.o.r = (Math.floor(s) % 2 ? 1 : -1) * .17 * b; } }, op).to(q.o, { m: q.m, duration: 1.3, ease: 'sine.inOut' }, op); };
      const daar = Math.min(3.8, Math.max(...alle.map(q => Math.hypot(q.x - q.van[0], q.y - q.van[1]) / 105 / 1.84)) + .4); let t = .4;
      tl.to(nacht, { opacity: Math.max(.1, donker), duration: .8 }, 0); [...l, ruiter].forEach((q, i) => loop(q, t + i * .04, 1.95)); gast.forEach((q, i) => loop(q, t + .4 + i * .05, 1.84)); t += daar;
      l.forEach(q => tl.to(q.o, { sx: q.x < cx ? 1 : -1, duration: .24 }, t)); gast.forEach(q => tl.to(q.o, { sx: -q.kant, duration: .24 }, t)); t += .35; tl.to(ruiter.o, { z: 26, duration: .28 }, t); t += .42;
      /* omhoog en weer opgevangen. De kring veert mee; bij een hoge worp draait hij zich in de lucht even om */
      const gooi = (h, duur, k) => { l.forEach(q => tl.to(q.o, { z: 20, r: (q.x < cx ? 1 : -1) * .16, duration: .14, ease: 'power2.out' }, t).to(q.o, { z: 0, r: 0, duration: .2, ease: 'power1.in' }, t + .14));
        const o = ruiter.o, h2 = duur / 2; tl.to(o, { z: h, duration: h2, ease: 'power2.out' }, t).to(o, { r: k * .3, duration: h2, ease: 'sine.out' }, t).to(o, { z: 26, duration: h2, ease: 'power2.in' }, t + h2).to(o, { r: 0, duration: h2, ease: 'sine.in' }, t + h2);
        if (h > 200) tl.to(o, { sx: -1, duration: duur * .28, ease: 'sine.inOut' }, t + duur * .14).to(o, { sx: 1, duration: duur * .28, ease: 'sine.inOut' }, t + duur * .5); t += duur; };
      gooi(110, .85, 1);
      const d = letters_(p);
      const letters = [...d.querySelectorAll('span')]; tl.to(letters, { scaleY: 1, opacity: 1, duration: .5, stagger: .08, ease: 'back.out(1.5)' }, t);
      gooi(165, 1, -1); gast.forEach((q, i) => tl.to(q.o, { r: -.42 * q.kant, duration: .45, ease: 'sine.inOut' }, t + i * .1).to(q.o, { r: 0, duration: .4, ease: 'sine.inOut' }, t + i * .1 + .95)); gooi(225, 1.2, 1); tl.to(letters, { yPercent: -16, duration: .2, stagger: .04, yoyo: true, repeat: 1, ease: 'power1.out' }, t); gooi(165, 1, -1);
      tl.to(ruiter.o, { z: 0, duration: .22, ease: 'power1.in' }, t); t += .28; [...l, ruiter].forEach((q, i) => tl.to(q.o, { z: 22, duration: .18, yoyo: true, repeat: 5, ease: 'power1.out' }, t + i * .04));
      /* tot de scène aan de beurt is, is er niets van te zien: ervoor kan nog iets anders spelen */
      alle.forEach(q => { q.g.style.display = 'none'; }); d.style.visibility = 'hidden';
      const open = () => { document.body.classList.add('winst'); d.style.visibility = ''; eigen.forEach(f => WERELD.verberg('leger', f, true)); };
      const weg = () => { alle.forEach(q => q.g.remove()); nacht.remove(); d.remove(); eigen.forEach(f => WERELD.verberg('leger', f, false)); document.body.classList.remove('winst'); };
      return tl.call(open, null, 0).call(weg, null, tl.duration() + .35).eventCallback('onUpdate', () => alle.forEach(q => q.zet())).eventCallback('onInterrupt', weg);
    } } });
  return { letters: letters_ };
})();
