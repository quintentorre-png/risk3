/* Kaart spelen, passen, en iemand die bijna wint. De rest van de beurt staat in ronde2.js, ronde3.js en manapot.js */
(() => {
  const px = (el, o) => gsap.set(el, Object.assign({ position: 'fixed', left: 0, top: 0, xPercent: -50, yPercent: -50 }, o));

  /* de kaart komt neer: stof onder zijn onderrand en het bord tikt even mee */
  const neer = (d, m) => { ANI.stof(m.x, m.y + d.offsetHeight * .48, d.offsetHeight / 460, d.offsetWidth * .36); ANI.schud(BORD.kaart(), 4, 180); };

  /* kaart: komt uit de hoek van de speler, staat even groot midden op het bord en duikt erin */
  ANI.scene('kaart', { titel: 'Een kaart spelen', code: 'k-spelen', versies: {
    /* Twee keer zo langzaam als eerst, en groter (Q, 27-12 20:33). Bij `tl.houd` wacht de regie tot je de kaart van een ander wegklikt.
       Q, 28-12 00:57: nog steeds te snel en te kort. De kaart is nu groter, het bord blijft licht (Q, 28-12 13:26), en online blijft hij 6 seconden liggen. */
    A(e) {
      const tl = gsap.timeline(), van = SC.middenVan(SC.fiche(e.p)), half = document.body.classList.contains('half');
      const m = half ? { x: innerWidth / 2, y: innerHeight * .4 } : SC.middenVan(BORD.kaart());
      const eigen = typeof mens === 'function' && mens(e.p), goud = typeof S !== 'undefined' && S && plus(S, e.p, e.c);
      /* net zelf losgelaten op een van de drie tarotkaarten: die liet al zien wat je speelt (loskaart.js) */
      if (eigen && LOSKAART.lag(e.c)) return tl.to({}, { duration: .3 });
      const voor = SC.kaartSvg(e.c, { goud, p: e.p }) + (isKlein(e.c) ? '' : KAARTLEEF.laag(e.c, goud, true, e.p));   // de gespeelde kaart leeft
      if (typeof KAARTLEEF !== 'undefined') KAARTLEEF.laad([e.c], e.p); if (!eigen) KAARTVEL.laad(SC.rugPad(e.p), SC.symPad(e.c, goud, e.p));
      const wat = isKlein(e.c) ? 'een minor arcana' : 'een kaart', doet = { aanval: `legt ${wat} af om aan te vallen`, loop: `legt ${wat} af om te bewegen`, muur: `legt ${wat} af en zet een muur`, red: `legt ${wat} af en redt zijn legers`, extra: `legt ${wat} af voor iets extra's` }[e.hoe] || `speelt ${naamVan(S, e.p, e.c)}`;
      const d = SC.el(eigen ? voor : `<div class="kd-voor" data-rust>${voor}</div><div class="kd-rug">${SC.kaartSvg(e.c, { rug: true, p: e.p })}</div>`, 'ani-kaart2 ani-speelt'); // beide kanten liggen er vanaf het begin (kaartdraai.js)
      const bij = SC.el('<b></b><small></small>', 'ani-speelt-bij'); bij.firstChild.textContent = `${PN[e.p]} ${doet}`; bij.style.setProperty('--k', PC[e.p]); bij.style.setProperty('--t', PT[e.p]);
      gsap.set(bij, { left: m.x, top: m.y + d.offsetHeight / 2 + 6, xPercent: -50, opacity: 0, y: 12 });
      const duik = e.hoe === 'effect' ? { scale: .1, opacity: 0, rotation: 8, duration: .4, ease: 'power2.in' } : { y: m.y + 90, opacity: 0, rotation: 10, duration: .4, ease: 'power2.in' };
      const weg = () => { d.remove(); bij.remove(); };
      px(d, { x: van.x, y: van.y, scale: .16, opacity: 0, rotation: -14 });
      if (eigen) { /* je eigen kaart: net wat sneller (Q) */
        tl.to(d, { x: m.x, y: m.y, scale: 1, opacity: 1, rotation: 0, duration: .56, ease: 'back.out(1.5)' })
          .call(() => neer(d, m))
          .to(bij, { opacity: 1, y: 0, duration: .25 }, '<')
          .to(d, { scale: 1.03, duration: .44, ease: 'sine.inOut' });
        /* je eigen kaart blijft niet liggen: je weet wat je speelde. Alleen de kaart van een ander blijft staan, als info (Q, 28-12 14:20) */
      } else { /* een tegenstander (k-tegen): met de rug naar je toe, draait midden op het bord om, met een klap (Q) */
        tl.to(d, { x: m.x, y: m.y, scale: 1, opacity: 1, rotation: 0, duration: .6, ease: 'power3.out' })
          .to({}, { duration: .1 });
        KAARTDRAAI.om(tl, d, tl.duration(), null, { naar: SC.symPad(e.c, goud, e.p), svg: true })
          .call(() => { neer(d, m); })
          .to(d, { scaleX: 1, scaleY: 1, duration: .32, ease: 'back.out(3)' })
          .to(bij, { opacity: 1, y: 0, duration: .3 }, '<')
          .to(d, { scale: 1.03, duration: 1, ease: 'sine.inOut' });
        tl.houd = tl.duration(); tl.hint = bij.lastChild;
      }
      tl.to(bij, { opacity: 0, duration: .2 }).to(d, duik, '<').call(weg);
      tl.ruim = weg;
      return tl;
    } } });

  /* passen (pas-lak, goedgekeurd door Q 28-12 22:13 UTC): een lakzegel met PAS klapt op zijn portret en blijft daar tot de ronde voorbij is (kaartrand.js).
     Op een scherm zonder die portretten (tv, telefoon) legt hij zijn kaarten neer en zakt zijn fiche weg (b-passen) */
  ANI.scene('pas', { titel: 'Passen', code: 'b-passen', versies: {
    A(e) {
      const tl = gsap.timeline(), f = SC.fiche(e.p); if (!f) return tl;
      const vak = f.closest('.z-speler'), lak = vak && vak.querySelector('.kr-lak');
      if (lak) { const q = vak.querySelector('.z-naam'); gsap.set(lak, { opacity: 0 }); if (e.ctx) e.ctx.tmp({ remove: () => gsap.set(lak, { clearProps: 'all' }) });
        return tl.to(vak, { scale: 1.12, duration: .22, ease: 'power2.out' }).fromTo(lak, { scale: 3.4, opacity: 0, rotation: -17 }, { scale: 1, opacity: 1, rotation: 0, duration: .28, ease: 'power3.in', immediateRender: false })
          .to(vak, { keyframes: [{ scale: .9, rotation: 3, duration: .07 }, { scale: 1.03, rotation: -2, duration: .1 }, { scale: 1, rotation: 0, duration: .12 }], clearProps: 'transform' }).to({}, { duration: .35 }); }
      const m = SC.middenVan(f), d = SC.el(SC.kaartSvg(0, { rug: true, p: e.p }), 'ani-kaart2');
      px(d, { x: m.x, y: m.y - 70, scale: .3, opacity: 0, rotation: -8 });
      tl.to(d, { opacity: 1, duration: .1 }).to(d, { y: m.y, rotation: 4, scale: .22, duration: .25, ease: 'power2.in' }).to(d, { opacity: 0, duration: .15 }).call(() => d.remove())
        .fromTo(f, { scale: .94 }, { scale: 1, duration: .25, ease: 'back.out(2)', clearProps: 'scale' }, .3);
      return tl;
    } } });

  /* iemand wint bijna (z-bijna): rode rand en een hartslag als iemand genoeg punten heeft om na deze ronde te winnen. Kort: na een paar tellen is het weg (Q). */
  ANI.scene('bijna', { titel: 'Iemand heeft genoeg punten om te winnen', code: 'z-bijna', versies: {
    A(e) {
      const tl = gsap.timeline(), d = SC.el(`<span><b style="background:${PC[e.p]};color:${PT[e.p]};border-color:${PR[e.p]}">${PN[e.p]}</b> heeft ${puntTekst(e.punten || REGELS.winPunten)}</span>`, 'ani-bijna'), f = SC.fiche(e.p);
      tl.fromTo(d, { opacity: 0 }, { opacity: 1, duration: .2 });
      [0, .22, .9, 1.12].forEach(t => tl.fromTo(d, { '--k': 1 }, { '--k': .35, duration: .2, ease: 'power1.out' }, .15 + t));
      if (f) tl.fromTo(f, { scale: 1.12 }, { scale: 1, duration: .4, ease: 'elastic.out(1,.4)', clearProps: 'scale' }, .15);
      /* de rand blijft nog even staan terwijl het spel doorgaat en dooft dan */
      tl.call(() => gsap.to(d, { opacity: 0, duration: .8, delay: 1.6, onComplete: () => d.remove() }), null, 1.5);
      return tl;
    } } });
})();
