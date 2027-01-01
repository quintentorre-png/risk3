/* MINOR ARCANA · ze vliegen als blauwe kaartjes naar wie ze krijgt (Q, 1-1-2027: "effectief is het mana"; vroeger was dit de kelk met druppels).
   Aan het begin van een ronde komen ze uit je hoofdsteden. Krijg jij ze, dan draaien ze om en gaan ze naar hun plek naast je hand; bij een ander gaan ze
   naar zijn hoek. Het getal in de hoek telt mee. Dit bestand leest alleen de stand; hij verandert niets. */
const MANAPOT = (() => {
  const vakje = p => document.querySelector(`.z-speler[data-p="${p}"] :is(.z-mana, .z-kelk)`);
  /* het getal in de hoek van speler p, los van de stand (tijdens een scène) */
  const zetVakje = (p, n) => { const k = vakje(p), b = k && k.querySelector('b'); if (b) b.textContent = Math.round(n); };
  const kleed = S => { if (S && S.klein && !(typeof REGIE !== 'undefined' && REGIE.bezig)) for (let p = 0; p < 4; p++) zetVakje(p, S.klein[p].length); };
  /* welke kaartjes zijn nieuw voor de speler die hier kijkt? Die liggen pas naast zijn hand als ze geland zijn */
  const nieuw = e => e.p === scherm && mens(e.p) && e.ctx ? e.ctx.N.klein[e.p].filter(c => !e.ctx.O.klein[e.p].includes(c)) : [];
  const verstop = (l, aan) => l.forEach(c => { const k = KLEINHAND.knop(c); if (k) k.style.visibility = aan ? 'hidden' : ''; });
  /* voor de scène begint staat er nog het oude getal */
  const houd = e => { zetVakje(e.p, e.ctx.N.klein[e.p].length - e.d); verstop(nieuw(e), true); };

  ANI.scene('mana', { titel: 'Minor arcana erbij of eraf', versies: {
    A(e) {
      const tl = gsap.timeline(), k = vakje(e.p), eind = e.ctx ? e.ctx.N.klein[e.p].length : 0, n = Math.min(6, Math.abs(e.d)), eigen = nieuw(e), klop = () => k && gsap.fromTo(k, { scale: 1.25 }, { scale: 1, duration: .25, ease: 'power2.out', clearProps: 'scale' });
      if (e.d < 0) return tl.call(() => { zetVakje(e.p, eind); klop(); }).to({}, { duration: .1 });
      const hoek = k ? SC.middenVan(k) : { x: innerWidth / 2, y: innerHeight }, h = Math.min(innerWidth, innerHeight) * .2, alle = [];
      for (let i = 0; i < n; i++) {
        const c = eigen[i], d = SC.el(`<img src="${SC.heelPad(c || 'rug')}" alt="">`, 'ani-arcana'), b = e.bron && e.bron.length ? BORD.scherm(BORD.plek(e.bron[i % e.bron.length])) : { x: innerWidth / 2, y: innerHeight * .42 }, doel = c && KLEINHAND.knop(c), r = doel && doel.getBoundingClientRect(), D = r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.height / h } : { ...hoek, s: .22 }, t = i * .16;
        d.style.height = h + 'px'; alle.push(d); gsap.set(d, { xPercent: -50, yPercent: -50, x: b.x, y: b.y, scale: .1, opacity: 0 }); const img = d.firstChild; if (c) img.src = SC.heelPad('rug');
        tl.to(d, { y: b.y - h * .5, scale: c ? .9 : .55, opacity: 1, duration: .32, ease: 'back.out(1.6)' }, t);
        if (c) tl.to(d, { scaleX: 0, duration: .12, ease: 'power1.in' }, t + .36).call(() => { img.src = SC.heelPad(c); }, null, t + .48).to(d, { scaleX: .9, duration: .14, ease: 'power1.out' }, t + .49);
        const weg = t + (c ? .95 : .4);
        tl.to(d, { x: D.x, duration: .45, ease: 'sine.in' }, weg).to(d, { y: D.y, duration: .45, ease: 'power2.in' }, weg).to(d, { scale: D.s, duration: .45, ease: 'sine.in' }, weg)
          .call(() => { d.style.visibility = 'hidden'; zetVakje(e.p, eind - e.d + (i + 1) * Math.ceil(e.d / n)); if (i === n - 1) zetVakje(e.p, eind); klop(); if (c) verstop([c], false); }, null, weg + .45);
      }
      const ruim = () => { alle.forEach(d => d.remove()); verstop(eigen, false); };
      return tl.call(ruim).eventCallback('onInterrupt', ruim);
    } } });
  return { kleed, houd };
})();
