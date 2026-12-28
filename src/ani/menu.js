/* MENU · "Wie ben jij?": het beginscherm als kaartlegging (m-menu)
   De vier spelers worden als vier tarotkaarten gedeeld en omgedraaid; elke kaart is de knop van die speler. Q koos ze (28-12):
   Blauw de Ridder van Bekers, Rood de Keizer, Geel de Keizerin, Zwart de Ridder van Zwaarden (elk een kijkdoos, zie kijkdoos.js). Het scherm zelf blijft de knoppen maken; dit kleedt ze aan. */
const MENU = (() => {
  let eerst = true, vorig = '', bezig = false;
  const wie = () => document.getElementById('b-wie');
  /* een mens ligt op de sterke kant van zijn kaart: het negatief, net als bij de speelkaarten */
  const kaart = (p, mens) => `<span class="mk">${KIJKDOOS.doek('speler' + p, p * 7, mens)}</span><span class="mk-naam">${HUIS.woord(KLEURNAAM[p])}<i>${mens ? 'mens' : 'computer'}</i></span>`;
  /* omdraaien: eerst klapt de oude kant dicht, dan de nieuwe open */
  const draai = (b, p, mens) => {
    b.classList.toggle('sterk', !mens); b.insertAdjacentHTML('beforeend', `<span class="mk-oud">${kaart(p, !mens)}</span>`); const oud = b.querySelector('.mk-oud');
    gsap.timeline().to(b, { scaleX: 0, duration: .15, ease: 'power2.in' }).call(() => { oud.remove(); b.classList.toggle('sterk', mens); }).to(b, { scaleX: 1, duration: .24, ease: 'back.out(2)', clearProps: 'transform' });
  };
  const rug = p => `<span class="mk-rug0">${SC.kaartSvg(0, { rug: true, p })}</span>`;
  const startplaat = mag => { const s = document.getElementById('start'), tekst = mag ? 'Begin het spel' : 'Kies wie je bent'; s.setAttribute('aria-label', tekst); s.innerHTML = HUIS.woord(tekst); };
  const kleed = () => {
    const w = wie(); if (!w || bezig || typeof gsap === 'undefined') return;
    const knoppen = [...w.querySelectorAll('button[data-p]')]; if (!knoppen.length || knoppen[0].querySelector('.mk')) return;
    bezig = true;
    const nu = knoppen.map(b => b.getAttribute('aria-pressed')).join();
    knoppen.forEach((b, p) => {
      const mens = b.getAttribute('aria-pressed') === 'true';
      b.setAttribute('aria-label', `${KLEURNAAM[p]}: ${mens ? 'mens' : 'computer'}`);
      b.insertAdjacentHTML('afterbegin', kaart(p, mens)); b.classList.toggle('sterk', mens);
      if (eerst && ANI.aan() && !ANI.RM) { /* delen en omdraaien */
        b.insertAdjacentHTML('beforeend', rug(p)); const r = b.querySelector('.mk-rug0'), voor = b.querySelectorAll('.mk,.mk-naam'); gsap.set(voor, { visibility: 'hidden' });
        gsap.timeline({ delay: .25 + p * .13 })
          .fromTo(b, { x: 420 - p * 60, y: -260, rotation: 40, opacity: 0 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: .45, ease: 'power3.out', clearProps: 'transform,opacity' })
          .to(b, { scaleX: 0, duration: .13, ease: 'power2.in' }, '+=.15')
          .call(() => { r.remove(); gsap.set(voor, { clearProps: 'visibility' }); }).to(b, { scaleX: 1, duration: .16, ease: 'back.out(2.5)', clearProps: 'transform' });
      } else if (vorig && vorig.split(',')[p] !== String(mens)) { if (ANI.RM) return; draai(b, p, mens); }
    });
    w.classList.add('als-kaarten'); startplaat(nu.includes('true')); eerst = false; vorig = nu; bezig = false;
  };
  if (typeof addEventListener === 'function') addEventListener('load', () => {
    const w = wie(); if (!w) return;
    const kop = w.closest('fieldset').querySelector('legend'); kop.setAttribute('aria-label', kop.textContent); kop.innerHTML = `<span class="naamband">${HUIS.woord(kop.textContent)}</span>`; const terug = document.getElementById('b-terug'); terug.innerHTML = HUIS.woord('Terug');
    new MutationObserver(kleed).observe(w, { childList: true }); kleed();
    /* het bord erachter, beeldvullend en levend */
    const bk = document.getElementById('bk');
    if (bk) { bk.setAttribute('preserveAspectRatio', 'xMidYMid slice'); document.getElementById('begin').classList.add('legging');
      const leef = () => { if (bk.querySelector('.leven') || !bk.querySelector('image') || typeof leven !== 'function') return; bk.insertAdjacentHTML('beforeend', `<g class="leven">${leven(WERELD_LEVEN)}</g>`); };
      new MutationObserver(leef).observe(bk, { childList: true }); leef(); }
  });
  return { kleed };
})();
