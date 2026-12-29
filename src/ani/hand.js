/* HAND · je hand met kaarten als echte kaarten
   Het scherm tekent de hand als gewone knoppen. Dit bestand zet op elke knop de getekende kaart
   (dezelfde als in de animaties), laat nieuwe kaarten in een waaier binnenkomen en omdraaien
   (k-trekken) en laat een kaart met je vinger meekantelen en licht vangen (k-pakken).
   De tekening op elke kaart beweegt altijd (Q 28-12 14:56). Het verandert niets aan wat de knoppen doen. */
const HAND = (() => {
  let vorige = '', bezig = false, gegeven = false;
  const hand = () => document.getElementById('hand');
  const kleed = () => {
    const h = hand(); if (!h || bezig || typeof SC === 'undefined') return;
    const knoppen = [...h.querySelectorAll('button[data-c]')].filter(b => !b.querySelector('.ani-k'));
    const nu = [...h.querySelectorAll('button[data-c]')].map(b => b.dataset.c).join();
    if (!knoppen.length) { if (!h.querySelector('button[data-c]')) vorige = nu; return; }
    bezig = true;
    for (const b of knoppen) {
      const c = +b.dataset.c, goud = b.classList.contains('st');
      b.insertAdjacentHTML('afterbegin', `<span class="hk">${SC.kaartSvg(c, { goud })}${KAARTLEEF.laag(c, goud, true)}<i></i><span class="hk-tekst" aria-hidden="true">${document.body.classList.contains('kaartrand') ? KAARTLEEF.kaart(c, goud) : `<img src="${SC.heelPad(c, goud)}" alt="" loading="lazy"><img class="hk-klein" src="${SC.symPad(c, goud)}" alt="" loading="lazy">`}</span></span>`); /* hk-tekst: til je een kaart op (aanwijzen of aantikken), dan zie je de tekstkaart met de pictogramkaart klein erbij (Q, 28-12 19:18) */
      b.setAttribute('aria-label', b.textContent.trim());
    }
    h.classList.add('als-kaarten');
    /* nieuwe hand (meer dan één kaart erbij): ze schieten van de stapel binnen en draaien één voor één om */
    const oud = vorige ? vorige.split(',') : [], alle = [...h.querySelectorAll('button[data-c]')];
    const erbij = alle.length - oud.length;
    const al = gegeven; gegeven = false;
    if (erbij >= 2 && !al && ANI.aan() && !ANI.RM) {
      const rij = [];
      alle.forEach((b, i) => {
        const k = b.querySelector('.hk'), tl = gsap.timeline({ delay: i * .09, paused: true });
        k.insertAdjacentHTML('beforeend', KAARTDRAAI.rug(scherm)); k.dataset.rust = ''; rij.push(tl);
        /* alleen het blok in de knop beweegt: op de knop zelf staan plek, maat en stand van handplek.js, en die zou gsap dubbel tellen */
        tl.fromTo(k, { x: 260, y: 40, rotation: 25, opacity: 0 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: .38, ease: 'back.out(1.3)', clearProps: 'transform,opacity' });
        KAARTDRAAI.om(tl, k, .42, () => { if (typeof GELUID !== 'undefined') GELUID.speel('pas'); }, { naar: (document.body.classList.contains('kaarttekst') ? SC.heelPad : SC.symPad)(+b.dataset.c, b.classList.contains('st')) });
      });
      /* pas uitdelen als elke kant klaarstaat; duurt dat te lang, dan liggen ze meteen open */
      KAARTDRAAI.klaar(h, alle.map(b => +b.dataset.c), 1800).then(goed => rij.forEach(tl => { if (goed) tl.play(); else tl.progress(1); }));
    }
    vorige = nu; bezig = false; KAARTLEEF.laad(nu.split(',').map(Number));
  };
  /* een kaart kantelt met je vinger mee en vangt licht */
  const kantel = e => {
    const b = e.target.closest && e.target.closest('#hand button[data-c]'); if (!b || ANI.RM) return;
    const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    b.style.setProperty('--rx', (-y * 16).toFixed(1) + 'deg'); b.style.setProperty('--ry', (x * 20).toFixed(1) + 'deg');
    b.style.setProperty('--lx', ((x + .5) * 100).toFixed(0) + '%'); b.style.setProperty('--ly', ((y + .5) * 100).toFixed(0) + '%');
  };
  if (typeof addEventListener === 'function') addEventListener('load', () => {
    const h = hand(); if (!h) return;
    new MutationObserver(kleed).observe(h, { childList: true });
    h.addEventListener('pointermove', kantel, { passive: true });
    kleed();
  });
  /* direct: de volgende nieuwe hand ligt er meteen, omdat je hem net al groot zag (eerstehand.js) */
  return { kleed, direct: () => { gegeven = true; } };
})();
