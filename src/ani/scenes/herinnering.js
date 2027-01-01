/* DE HERINNERING · je zoekt een kaart terug uit je aflegstapel (st-herinnering, goedgekeurd door Q 28-12 20:2x UTC).
   De afgelegde kaarten waaieren onderaan uit, de lantaarn van De Kluizenaar zwaait eroverheen, en de gekozen kaart komt groot omhoog.
   Het bord blijft gewoon zichtbaar; waar de lantaarn hangt is een kaart op volle kleur, de rest is iets donkerder. */
ANI.scene('herinnering', { titel: 'De Herinnering: een kaart terugpakken', versies: {
  A(e) {
    const vlug = typeof scherm === 'number' && e.p !== scherm ? 1.5 : 1; /* bij een ander gaat het vlugger */
    let l = e.stapel.slice(0, 7); if (!l.includes(e.c)) l[l.length - 1] = e.c; if (!l.length) l = [e.c];
    const kies = l.indexOf(e.c), up = c => !!(typeof S !== 'undefined' && S && S.up && S.up[e.p] && S.up[e.p].includes(c)), tl = gsap.timeline();
    const H = innerHeight, B = innerWidth, h = Math.min(H * .34, B * .26), b = h * 7 / 12, stap = Math.min(b * .82, B * .8 / l.length), midden = (l.length - 1) / 2;
    const d = SC.el(`${l.map(c => `<img class="he-kaart" src="${SC.heelPad(c, up(c), e.p)}" alt="">`).join('')}<div class="he-lamp"><i></i><img src="assets/bord/lantaarn.webp" alt=""></div>`, 'ani-herinnering'); if (!d) return tl;
    d.style.setProperty('--h', h + 'px'); const K = [...d.querySelectorAll('.he-kaart')], lamp = d.querySelector('.he-lamp'), X = i => (i - midden) * stap, plat = i => ({ x: X(i), y: Math.abs(i - midden) ** 2 * h * .012, rotation: (i - midden) * 3.5 });
    const o = { x: X(0) - stap * 1.4 }, licht = () => K.forEach((k, i) => { const n = Math.max(0, 1 - Math.abs(o.x - X(i)) / (stap * 1.1)); if (!k.klaar) { k.style.filter = `brightness(${(.62 + .38 * n).toFixed(3)})`; gsap.set(k, { y: plat(i).y - n * h * .1 }); } });
    const zwaai = (x, duur, op) => { const van = { r: 0 }; tl.to(o, { x, duration: duur, ease: 'sine.inOut', onUpdate: () => { gsap.set(lamp, { x: o.x }); licht(); } }, op).to(lamp, { rotation: x > 0 ? 9 : -9, duration: duur / 2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, op); };
    K.forEach((k, i) => gsap.set(k, { xPercent: -50, x: 0, y: h * 1.6, rotation: 0, filter: 'brightness(.62)' })); gsap.set(lamp, { xPercent: -50, x: o.x, y: -H * .7, transformOrigin: '50% 0%' });
    K.forEach((k, i) => tl.to(k, { ...plat(i), duration: .45, ease: 'back.out(1.2)' }, i * .04));
    tl.to(lamp, { y: 0, duration: .6, ease: 'back.out(1.1)' }, .1);
    zwaai(X(l.length - 1) + stap * .2, 1.25, .7); zwaai(X(kies), .8, 2);
    /* de gekozen kaart komt omhoog, de andere zakken weer weg */
    tl.call(() => { K[kies].klaar = true; K[kies].style.zIndex = 9; }, null, 2.85).to(K[kies], { x: 0, y: -(H * .5 - h * .62), rotation: 0, scale: 1.5, filter: 'brightness(1)', duration: .55, ease: 'back.out(1.25)' }, 2.85)
      .to(lamp, { y: -H * .8, duration: .45, ease: 'power2.in' }, 2.85).to(K.filter((_, i) => i !== kies), { y: h * 1.6, duration: .4, stagger: .03, ease: 'power2.in' }, 3)
      .to(K[kies], { y: h * 1.8, scale: 1, duration: .45, ease: 'power2.in' }, 4.5);
    const weg = () => d.remove(); return tl.timeScale(vlug).call(weg).eventCallback('onInterrupt', weg);
  } } });
