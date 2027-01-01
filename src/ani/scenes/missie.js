/* EEN MISSIE GEHAALD · het zegel springt van het tablet in het midden, draait rond en landt met een stempel in de hoek van wie hem haalde. Daar blijft hij hangen. */
ANI.scene('zegel', { titel: 'Iemand haalt een missie', code: 'z-wissel', versies: {
  A(e) {
    const tl = gsap.timeline(), id = e.i + '-' + e.p, doel = document.getElementById('w-zegel-' + id), bron = document.getElementById('w-zegel-' + e.i), toon = () => WERELD.verberg('zegel', id, false);
    const plek = q => { if (!q) return null; const was = q.style.display; q.style.display = ''; const r = q.getBoundingClientRect(); q.style.display = was; return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, b: r.width } : null; };
    const fiche = SC.fiche(e.p), f = fiche && SC.middenVan(fiche), naar = plek(doel) || (f && { x: f.x, y: f.y, b: 40 }), van = plek(bron) || { x: innerWidth / 2, y: 40, b: 46 }; if (!naar) return tl.call(toon);
    const g = Math.min(innerWidth, innerHeight) * .24, d = SC.el(`<img src="${SCHETSLAAG.zegelUrl(e.k)}" alt=""><b>${puntTekst(e.punten || MISSIE[e.k].p)}</b>`, 'ani-missie'), b = d.lastChild; d.style.setProperty('--k', PC[e.p]); d.style.setProperty('--t', PT[e.p]); if (e.ctx) e.ctx.tmp(d);
    d.style.width = g + 'px'; gsap.set(d, { xPercent: -50, yPercent: -50, x: van.x, y: van.y, scale: van.b / g, rotation: 0 }); gsap.set(b, { opacity: 0, y: 10 });
    tl.to(d, { x: innerWidth / 2, y: innerHeight * .4, scale: 1, duration: .6, ease: 'back.out(1.3)' }).fromTo(d.firstChild, { rotationY: 0 }, { rotationY: 360, duration: .7, ease: 'power2.inOut' }, .05)
      .to(b, { opacity: 1, y: 0, duration: .25 }, .5).to({}, { duration: .75 }).to(b, { opacity: 0, duration: .15 })
      .to(d, { x: naar.x, y: naar.y, scale: naar.b / g, rotation: -10, duration: .5, ease: 'power2.in' }, '<')
      .call(() => { toon(); d.style.visibility = 'hidden'; if (doel) ANI.schud(doel.closest('.z-rij') || doel, 5, 260); if (typeof GELUID !== 'undefined') GELUID.speel('stempel'); });
    if (fiche) tl.fromTo(fiche, { scale: 1.25 }, { scale: 1, duration: .4, ease: 'back.out(3)', clearProps: 'scale' });
    return tl.call(() => d.remove()).eventCallback('onInterrupt', toon);
  } } });
