/* MENU · het beginscherm als kaartlegging (m-menu)
   De vier spelers worden als vier kaarten gedeeld en omgedraaid; elke kaart is de knop van die speler.
   Erachter ligt het bord, dat gewoon doorleeft. Het scherm zelf blijft de knoppen maken; dit kleedt ze aan. */
const MENU = (() => {
  let eerst = true, vorig = '', bezig = false;
  const wie = () => document.getElementById('b-wie');
  const kaart = (p, mens) => `<svg class="mk" viewBox="-78 -130 156 262"><rect x="-72" y="-121" width="144" height="246" rx="9" fill="#18121e" opacity=".55"/><rect x="-72" y="-124" width="144" height="247" rx="9" fill="#efe3c4" stroke="#18121e" stroke-width="3"/><rect x="-63" y="-115" width="126" height="166" fill="${PC[p]}" stroke="#18121e" stroke-width="2.5"/><circle cy="-32" r="52" fill="#fff" opacity=".22"/><image href="assets/stuk/${mens ? 'ruiter' : 'leger'}${p}.webp" x="${mens ? -52 : -34}" y="${mens ? -92 : -84}" width="${mens ? 104 : 68}" height="${mens ? 109 : 93}"/><text y="82" text-anchor="middle" font-family="Grenze Gotisch,serif" font-weight="700" font-size="26" fill="#18121e">${PN[p]}</text><text y="106" text-anchor="middle" font-family="Alegreya Sans,sans-serif" font-weight="800" font-size="15" fill="#5a4a30">${mens ? 'mens' : 'computer'}</text></svg>`;
  const kleed = () => {
    const w = wie(); if (!w || bezig || typeof gsap === 'undefined') return;
    const knoppen = [...w.querySelectorAll('button[data-p]')]; if (!knoppen.length || knoppen[0].querySelector('.mk')) return;
    bezig = true;
    const nu = knoppen.map(b => b.getAttribute('aria-pressed')).join();
    knoppen.forEach((b, p) => {
      const mens = b.getAttribute('aria-pressed') === 'true';
      b.setAttribute('aria-label', `${PN[p]}: ${mens ? 'mens' : 'computer'}`);
      b.insertAdjacentHTML('afterbegin', kaart(p, mens));
      const k = b.querySelector('.mk');
      if (eerst && ANI.aan() && !ANI.RM) { /* delen en omdraaien */
        const voor = k.innerHTML; k.innerHTML = SC.kaartSvg(0, { rug: true }).replace(/^<svg[^>]*>|<\/svg>$/g, '');
        gsap.timeline({ delay: .25 + p * .13 })
          .fromTo(b, { x: 420 - p * 60, y: -260, rotation: 40, opacity: 0 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: .45, ease: 'power3.out', clearProps: 'transform,opacity' })
          .to(k, { scaleX: 0, duration: .13, ease: 'power2.in', transformOrigin: '50% 50%' }, '+=.15')
          .call(() => { k.innerHTML = voor; }).to(k, { scaleX: 1, duration: .16, ease: 'back.out(2.5)', clearProps: 'transform' });
      } else if (vorig && vorig.split(',')[p] !== String(mens)) gsap.fromTo(k, { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: .22, ease: 'back.out(2.5)', clearProps: 'transform' });
    });
    w.classList.add('als-kaarten'); eerst = false; vorig = nu; bezig = false;
  };
  if (typeof addEventListener === 'function') addEventListener('load', () => {
    const w = wie(); if (!w) return;
    new MutationObserver(kleed).observe(w, { childList: true }); kleed();
    /* het bord erachter, beeldvullend en levend */
    const bk = document.getElementById('bk');
    if (bk) { bk.setAttribute('preserveAspectRatio', 'xMidYMid slice'); document.getElementById('begin').classList.add('legging');
      const leef = () => { if (bk.querySelector('.leven') || !bk.querySelector('image') || typeof leven !== 'function') return; bk.insertAdjacentHTML('beforeend', `<g class="leven">${leven(WERELD_LEVEN)}</g>`); };
      new MutationObserver(leef).observe(bk, { childList: true }); leef(); }
  });
  return { kleed };
})();
