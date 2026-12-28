/* HAND · je hand met kaarten als echte kaarten
   Het scherm tekent de hand als gewone knoppen. Dit bestand zet op elke knop de getekende kaart
   (dezelfde als in de animaties), laat nieuwe kaarten in een waaier binnenkomen en omdraaien
   (k-trekken) en laat een kaart met je vinger meekantelen en licht vangen (k-pakken).
   Het verandert niets aan wat de knoppen doen. */
const HAND = (() => {
  let vorige = '', bezig = false;
  const hand = () => document.getElementById('hand');
  const kleed = () => {
    const h = hand(); if (!h || bezig || typeof SC === 'undefined') return;
    const knoppen = [...h.querySelectorAll('button[data-c]')].filter(b => !b.querySelector('.ani-k'));
    const nu = [...h.querySelectorAll('button[data-c]')].map(b => b.dataset.c).join();
    if (!knoppen.length) { if (!h.querySelector('button[data-c]')) vorige = nu; return; }
    bezig = true;
    for (const b of knoppen) {
      const c = +b.dataset.c, goud = b.classList.contains('st');
      b.insertAdjacentHTML('afterbegin', `<span class="hk">${SC.kaartSvg(c, { goud })}<i></i></span>`);
      b.setAttribute('aria-label', b.textContent.trim());
    }
    h.classList.add('als-kaarten');
    /* nieuwe hand (meer dan één kaart erbij): ze schieten van de stapel binnen en draaien één voor één om */
    const oud = vorige ? vorige.split(',') : [], alle = [...h.querySelectorAll('button[data-c]')];
    const erbij = alle.length - oud.length;
    if (erbij >= 2 && ANI.aan() && !ANI.RM) {
      alle.forEach((b, i) => {
        const k = b.querySelector('.hk'), svg = k.querySelector('.ani-k'), voor = svg.outerHTML;
        svg.outerHTML = SC.kaartSvg(0, { rug: true });
        gsap.timeline({ delay: i * .09 })
          .fromTo(b, { x: 260, y: 40, rotation: 25, opacity: 0 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: .38, ease: 'back.out(1.3)', clearProps: 'transform,opacity' })
          .to(k, { scaleX: 0, duration: .12, ease: 'power2.in' })
          .call(() => { const s = k.querySelector('.ani-k'); if (s) s.outerHTML = voor; if (typeof GELUID !== 'undefined') GELUID.speel('pas'); })
          .to(k, { scaleX: 1, duration: .14, ease: 'back.out(2)', clearProps: 'transform' });
      });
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
  /* de kaart die je optilt gaat leven; de andere blijven stil, dat scheelt werk */
  const slaap = behalve => { const h = hand(); if (h) for (const l of h.querySelectorAll('.lk')) if (!behalve || !behalve.contains(l)) l.remove(); };
  const leef = e => {
    const b = e.target.closest && e.target.closest('#hand button[data-c]'), k = b && b.querySelector('.hk'); if (!k || k.querySelector('.lk') || k.querySelector('image[href*="/rug/"]')) return;
    slaap(); k.querySelector('.ani-k').insertAdjacentHTML('afterend', KAARTLEEF.laag(+b.dataset.c, b.classList.contains('st'), true));
  };
  if (typeof addEventListener === 'function') addEventListener('load', () => {
    const h = hand(); if (!h) return;
    new MutationObserver(kleed).observe(h, { childList: true });
    h.addEventListener('pointermove', kantel, { passive: true });
    h.addEventListener('pointerover', leef, { passive: true }); h.addEventListener('focusin', leef); h.addEventListener('pointerleave', () => slaap());
    kleed();
  });
  return { kleed };
})();
