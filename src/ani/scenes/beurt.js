/* Kaart spelen, mana, zegels, beurt, ronde en het einde */
(() => {
  const K = ANI.KL;
  const px = (el, o) => gsap.set(el, Object.assign({ position: 'fixed', left: 0, top: 0, xPercent: -50, yPercent: -50 }, o));

  /* kaart: komt uit de hoek van de speler, staat even groot midden op het bord en duikt erin */
  ANI.scene('kaart', { titel: 'Een kaart spelen', code: 'k-spelen', versies: {
    /* Twee keer zo langzaam als eerst, en groter (Q, 27-12 20:33). Bij `tl.houd` wacht de regie tot je de kaart van een ander wegklikt.
       Q, 28-12 00:57: nog steeds te snel en te kort. De kaart is nu groter, het bord blijft licht (Q, 28-12 13:26), en online blijft hij 6 seconden liggen. */
    A(e) {
      const tl = gsap.timeline(), van = SC.middenVan(SC.fiche(e.p)), half = document.body.classList.contains('half');
      const m = half ? { x: innerWidth / 2, y: innerHeight * .4 } : SC.middenVan(BORD.kaart());
      const eigen = typeof mens === 'function' && mens(e.p), goud = typeof S !== 'undefined' && S && plus(S, e.p, e.c);
      const voor = SC.kaartSvg(e.c, { goud }) + (typeof KAARTLEEF === 'undefined' ? '' : KAARTLEEF.laag(e.c, goud, true));   // de gespeelde kaart leeft
      if (typeof KAARTLEEF !== 'undefined') KAARTLEEF.laad([e.c]);
      const doet = e.hoe === 'aanval' ? `legt een kaart af om aan te vallen` : e.hoe === 'loop' ? `legt een kaart af om te bewegen` : `speelt ${KAART[e.c][0]}${e.sterk ? ' met extra mana' : ''}`;
      const d = SC.el(eigen ? voor : SC.kaartSvg(e.c, { rug: true, p: e.p }), 'ani-kaart2 ani-speelt');
      const bij = SC.el('<b></b><small></small>', 'ani-speelt-bij'); bij.firstChild.textContent = `${PN[e.p]} ${doet}`; bij.style.setProperty('--k', PC[e.p]); bij.style.setProperty('--t', PT[e.p]);
      gsap.set(bij, { left: m.x, top: m.y + d.offsetHeight / 2 + 6, xPercent: -50, opacity: 0, y: 12 });
      const duik = e.hoe === 'effect' ? { scale: .1, opacity: 0, rotation: 8, duration: .4, ease: 'power2.in' } : { y: m.y + 90, opacity: 0, rotation: 10, duration: .4, ease: 'power2.in' };
      const weg = () => { d.remove(); bij.remove(); };
      px(d, { x: van.x, y: van.y, scale: .16, opacity: 0, rotation: -14 });
      if (eigen) { /* je eigen kaart: net wat sneller (Q) */
        tl.to(d, { x: m.x, y: m.y, scale: 1, opacity: 1, rotation: 0, duration: .56, ease: 'back.out(1.5)' })
          .call(() => ANI.burst(m.x, m.y, 12, [PC[e.p], '#fff'], 5, { soort: 'gloed', s: 7, life: .5 }))
          .to(bij, { opacity: 1, y: 0, duration: .25 }, '<')
          .to(d, { scale: 1.03, duration: .44, ease: 'sine.inOut' });
        /* je eigen kaart blijft niet liggen: je weet wat je speelde. Alleen de kaart van een ander blijft staan, als info (Q, 28-12 14:20) */
      } else { /* een tegenstander (k-tegen): met de rug naar je toe, draait midden op het bord om, met een klap (Q) */
        tl.to(d, { x: m.x, y: m.y, scale: 1, opacity: 1, rotation: 0, duration: .6, ease: 'power3.out' })
          .to(d, { scaleX: 0, y: m.y - 14, duration: .2, ease: 'power2.in' }, '+=.24')
          .call(() => { d.innerHTML = voor; if (typeof KIJKDOOS !== 'undefined') KIJKDOOS.wek(); })
          .to(d, { scaleX: 1.12, scaleY: 1.12, y: m.y, duration: .2, ease: 'power2.out' })
          .call(() => { ANI.burst(m.x, m.y, 18, [PC[e.p], '#fff', '#ffd84a'], 7, { soort: 'gloed', s: 8, life: .55 }); ANI.schud(BORD.kaart(), 4, 180); ANI.flits(.18, PC[e.p]); })
          .to(d, { scaleX: 1, scaleY: 1, duration: .32, ease: 'back.out(3)' })
          .to(bij, { opacity: 1, y: 0, duration: .3 }, '<')
          .to(d, { scale: 1.03, duration: 1, ease: 'sine.inOut' });
        tl.houd = tl.duration(); tl.hint = bij.lastChild;
      }
      tl.to(bij, { opacity: 0, duration: .2 }).to(d, duik, '<').call(weg);
      tl.ruim = weg;
      return tl;
    } } });

  /* mana: alleen de teller van de speler springt even op. De druppels uit de kelk wees Q af; hoe mana eruitziet kiest Q nog. */
  ANI.scene('mana', { titel: 'Mana erbij of eraf', versies: {
    A(e) {
      const tl = gsap.timeline(), f = SC.fiche(e.p); if (!f) return tl;
      if (e.d < 0) tl.fromTo(f, { filter: 'brightness(.6)' }, { filter: 'brightness(1)', duration: .4, clearProps: 'filter' });
      else tl.fromTo(f, { scale: 1.07, filter: 'brightness(1.35)' }, { scale: 1, filter: 'brightness(1)', duration: .3, clearProps: 'scale,filter' });
      return tl;
    } } });

  /* passen (b-passen): hij legt zijn kaarten neer; zijn fiche zakt weg zodat je ziet wie er nog meedoet */
  ANI.scene('pas', { titel: 'Passen', code: 'b-passen', versies: {
    A(e) {
      const tl = gsap.timeline(), f = SC.fiche(e.p); if (!f) return tl;
      const m = SC.middenVan(f), d = SC.el(SC.kaartSvg(0, { rug: true, p: e.p }), 'ani-kaart2');
      px(d, { x: m.x, y: m.y - 70, scale: .3, opacity: 0, rotation: -8 });
      tl.to(d, { opacity: 1, duration: .1 }).to(d, { y: m.y, rotation: 4, scale: .22, duration: .25, ease: 'power2.in' }).to(d, { opacity: 0, duration: .15 }).call(() => d.remove())
        .fromTo(f, { scale: .94 }, { scale: 1, duration: .25, ease: 'back.out(2)', clearProps: 'scale' }, .3);
      return tl;
    } } });

  /* iemand wint bijna (z-bijna): rode rand en een hartslag als iemand drie zegels heeft. Kort: na een paar tellen is het weg (Q). */
  ANI.scene('bijna', { titel: 'Iemand heeft drie zegels', code: 'z-bijna', versies: {
    A(e) {
      const tl = gsap.timeline(), d = SC.el(`<span><b style="background:${PC[e.p]};color:${PT[e.p]};border-color:${PR[e.p]}">${PN[e.p]}</b> heeft drie zegels</span>`, 'ani-bijna'), f = SC.fiche(e.p);
      tl.fromTo(d, { opacity: 0 }, { opacity: 1, duration: .2 });
      [0, .22, .9, 1.12].forEach(t => tl.fromTo(d, { '--k': 1 }, { '--k': .35, duration: .2, ease: 'power1.out' }, .15 + t));
      if (f) tl.fromTo(f, { scale: 1.12 }, { scale: 1, duration: .4, ease: 'elastic.out(1,.4)', clearProps: 'scale' }, .15);
      /* de rand blijft nog even staan terwijl het spel doorgaat en dooft dan */
      tl.call(() => gsap.to(d, { opacity: 0, duration: .8, delay: 1.6, onComplete: () => d.remove() }), null, 1.5);
      return tl;
    } } });

  ANI.scene('upgrade', { titel: 'Een kaart krijgt zijn upgrade', code: 'k-upgrade', versies: {
    A(e) {
      const tl = gsap.timeline(), m = SC.middenVan(BORD.kaart()), k = KAART[e.c], o = { t: 0, d: 0 };
      const d = SC.el(SC.kaartSvg(e.c, { onder: 'upgrade' }), 'ani-kaart2'); let l = null;
      px(d, { x: m.x, y: m.y, scale: .6, opacity: 0 });
      tl.to(d, { scale: 1, opacity: 1, duration: .25, ease: 'back.out(2)' })
        .to(d, { rotation: 3, duration: .05, yoyo: true, repeat: 5 })
        .call(() => { l = ANI.laag(dt => { o.d += dt; ANI.stralen(m.x, m.y, 260, o.t * .8, '#ffe7a0', o.d * .8); }); })
        .to(d, { rotationY: 90, duration: .16, ease: 'power2.in' }).call(() => { d.innerHTML = SC.kaartSvg(e.c, { goud: true, onder: 'upgrade' }); })
        .to(d, { rotationY: 0, duration: .22, ease: 'back.out(2)' }).to(o, { t: 1, duration: .25 }, '<')
        .call(() => ANI.burst(m.x, m.y, 26, K.goud, 7, { soort: 'vonk', g: .08, s: 3 }))
        .to(d, { scale: 1.08, duration: .5, ease: 'sine.inOut' })
        .to(d, { opacity: 0, scale: .7, duration: .22 }).to(o, { t: 0, duration: .22, onComplete: () => ANI.weg(l) }, '<').call(() => d.remove());
      return tl;
    } } });

  /* zegel: het zegel springt op, stralen in de kleur van de nieuwe eigenaar */
  const zegelKnop = k => document.querySelector(`#zegels [data-k="${k}"]`);
  ANI.scene('zegel', { titel: 'Een zegel wisselt van eigenaar', code: 'z-wissel', versies: {
    A(e) {
      const tl = gsap.timeline(), b = zegelKnop(e.k); if (!b) return tl;
      const m = SC.middenVan(b), kl = e.naar < 0 ? '#a9c8c6' : PC[e.naar], o = { t: 0, d: 0 }; let l = null;
      if (e.naar < 0) return tl.fromTo(b, { x: -5 }, { x: 5, duration: .06, yoyo: true, repeat: 5, clearProps: 'x' });
      tl.call(() => { l = ANI.laag(dt => { o.d += dt; ANI.stralen(m.x, m.y, 150, o.t * .9, kl, o.d); ANI.gloed(m.x, m.y, 90, kl, o.t * .5); }); ANI.burst(m.x, m.y, 20, [kl, '#fff', '#f4bd3a'], 6, { soort: 'vonk', g: .1, s: 3 }); })
        .fromTo(b, { scale: 1, rotation: 0 }, { scale: 1.7, rotation: -8, duration: .22, ease: 'power2.out', zIndex: 5 }).to(o, { t: 1, duration: .22 }, '<')
        .to(b, { scale: 1, rotation: 0, duration: .5, ease: 'elastic.out(1,.4)', clearProps: 'scale,rotation,zIndex' })
        .to(o, { t: 0, duration: .5, onComplete: () => ANI.weg(l) }, '<');
      return tl;
    } } });
  /* ronde: een banier over het bord */
  ANI.scene('ronde', { titel: 'Een nieuwe ronde', code: 'b-ronde', versies: {
    A(e) {
      const tl = gsap.timeline(), m = SC.middenVan(BORD.kaart());
      const d = SC.el(`<div class="ani-banier"><i></i><h2>${SC.letters('Ronde ' + e.rd)}</h2>${e.laatste ? '<p>de laatste ronde</p>' : ''}<i></i></div>`);
      px(d, { x: m.x, y: m.y });
      tl.fromTo(d.querySelectorAll('i'), { scaleX: 0 }, { scaleX: 1, duration: .35, ease: 'power3.out' })
        .fromTo(d.querySelectorAll('h2 span'), { yPercent: 70, opacity: 0, rotation: 8 }, { yPercent: 0, opacity: 1, rotation: 0, duration: .32, ease: 'back.out(2.2)', stagger: .035 }, .05)
        .fromTo(d.querySelectorAll('p'), { opacity: 0 }, { opacity: 1, duration: .25 }, .4)
        .to(d, { opacity: 0, scale: 1.08, duration: .28, ease: 'power1.in' }, e.laatste ? 1.5 : 1.1).call(() => d.remove());
      return tl;
    } } });

  /* beurt: bij jou schiet een lint in jouw kleur door het beeld; bij een ander licht alleen zijn naam op */
  ANI.scene('beurt', { titel: 'Wie is er aan de beurt', code: 'b-jij', versies: {
    A(e) {
      const tl = gsap.timeline(), f = SC.fiche(e.p), eigen = typeof mens === 'function' && mens(e.p);
      if (f) tl.fromTo(f, { scale: 1.12 }, { scale: 1, duration: .35, ease: 'back.out(3)', clearProps: 'scale' }, 0);
      if (!eigen) return tl;
      const m = SC.middenVan(BORD.kaart()), d = SC.el(`<div class="ani-lint" style="--c:${PC[e.p]}"><span>Jij bent aan de beurt</span></div>`);
      px(d, { x: m.x, y: m.y, width: m.w });
      tl.fromTo(d, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .28, ease: 'power3.out' }, 0)
        .fromTo(d.firstChild, { x: -60, opacity: 0 }, { x: 0, opacity: 1, duration: .3, ease: 'power2.out' }, .08)
        .to(d, { clipPath: 'inset(0 0 0 100%)', duration: .25, ease: 'power3.in' }, .85).call(() => d.remove());
      return tl;
    } } });

  /* einde: het bord zakt weg en de winnaar staat in het licht */
  ANI.scene('einde', { titel: 'Iemand wint', code: 'e-winst', versies: {
    A(e) {
      const tl = gsap.timeline(), m = SC.middenVan(BORD.kaart()), kl = PC[e.p], o = { t: 0, d: 0 }; let l = null;
      const d = SC.el(`<div class="ani-banier groot" style="--c:${kl}"><i></i><h2>${SC.letters(PN[e.p] + ' wint')}</h2><i></i></div>`);
      px(d, { x: m.x, y: m.y });
      tl.to(ANI.cam, { donker: .55, duration: .5 }, 0)
        .call(() => { l = ANI.laag(dt => { o.d += dt; ANI.stralen(m.x, m.y, 520, o.t * .7, kl, o.d * .5); ANI.gloed(m.x, m.y, 300, kl, o.t * .35); }); }, null, .2)
        .to(o, { t: 1, duration: .6 }, .2)
        .fromTo(d.querySelectorAll('i'), { scaleX: 0 }, { scaleX: 1, duration: .5, ease: 'power3.out' }, .3)
        .fromTo(d.querySelectorAll('h2 span'), { yPercent: 90, opacity: 0, scale: 1.6 }, { yPercent: 0, opacity: 1, scale: 1, duration: .45, ease: 'back.out(2)', stagger: .05 }, .4);
      for (let i = 0; i < 5; i++) tl.call(() => ANI.burst(m.x + ANI.rnd(-m.w * .35, m.w * .35), m.y + ANI.rnd(-m.h * .3, m.h * .1), 30, [kl, '#fff', '#f4bd3a'], 9, { g: .12, soort: 'brok', spin: .3, s: 7, life: 1.4 }), null, .7 + i * .28);
      tl.to(d, { opacity: 0, duration: .4 }, 2.9).to(o, { t: 0, duration: .4, onComplete: () => ANI.weg(l) }, 2.9).to(ANI.cam, { donker: 0, duration: .5 }, 2.9).call(() => d.remove());
      return tl;
    } } });
})();
