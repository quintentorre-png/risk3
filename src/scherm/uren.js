/* UREN · elke ronde een ander uur van de dag (Q koos dit op 28-12): van de ochtend in ronde 1 tot de nacht in ronde 7.
   Een vlak vlak licht over het bord, en in de laatste rondes branden er ramen in de stad en op de boerderijen.
   Op De slang doet NACHT (nacht.js) dit nu veel mooier; het vlakke licht hieronder is er nog voor Kruisvuur. De lucht van een gespeelde kaart geldt voor allebei.
   wereld.js tekent het bord steeds opnieuw; deze laag blijft liggen, zodat het licht zacht verschuift. */
const UREN = (() => {
  /* kleur, sterkte, hoeveel ramen er branden */
  const UUR = [['#ffc9a0', .42, 0], ['#ffc9a0', .42, 0], ['#fff0c4', .16, 0], ['#ffffff', 0, 0], ['#ffe6a8', .2, 0], ['#ffab6e', .5, 0], ['#b88ad0', .5, .7], ['#5a6cc0', .62, 1]];
  const rnd = k => ((Math.sin(k * 127.1 + 9.7) * 43758.5453) % 1 + 1) % 1;
  const raam = (x, y, w, h, k) => `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w}" height="${h}" style="animation-delay:-${(rnd(k + 300) * 5).toFixed(1)}s"/>`;
  const ramen = () => typeof WERELD_BORD !== 'undefined' ? (WERELD_LEVEN.raam || []).map(([x, y], j) => raam(x - 3, y - 4, 6, 8, j)).join('') /* een ander bord: alleen de ramen die in zijn gegevens staan */ : WERELD_LEVEN.wiek.map(([x, y], k) => [[-56, 31], [-41, 31], [-4, 20]].map(([a, b], j) => raam(x + a, y + b, 7, 9, k * 3 + j)).join('')).join('')
    + Array.from({ length: 46 }, (_, j) => raam(535 + rnd(j) * 265, 505 + rnd(j + 90) * 90, 4, 5, j)).join('');
  const laag = () => `<g id="w-uur" pointer-events="none"><rect x="-1500" y="-900" width="4700" height="2900" fill="#fff" opacity="0"/><g class="ramen">${ramen()}</g><g class="lucht" opacity="0"><rect x="-1500" y="-900" width="4700" height="2900"/></g></g>`;
  const zet = (k, ronde) => { const g = k.querySelector('#w-uur'); if (!g) return; const [kl, a, r] = NACHT.na(k) ? ['#fff', 0, 0] : UUR[Math.min(7, Math.max(0, ronde || 0))]; g.firstChild.style.fill = kl; g.firstChild.style.opacity = a; g.children[1].style.opacity = r; };
  /* zonder strepen: de gearceerde wolkschaduwen leken op regen en moesten weg (Q, 28-12 18:06 UTC). De lucht van een gespeelde kaart trekt over het bord en weer weg. Geeft een tijdlijn terug */
  const lucht = (kleur, sterk, duur) => {
    const tl = gsap.timeline(), g = document.querySelector('#kaart #w-uur .lucht'); if (!g) return tl;
    tl.set(g.firstChild, { attr: { fill: kleur } }).fromTo(g, { attr: { opacity: 0 } }, { attr: { opacity: sterk }, duration: Math.min(.7, duur * .3), ease: 'sine.inOut' }, 0)
      .to(g, { attr: { opacity: 0 }, duration: Math.min(.8, duur * .35), ease: 'sine.inOut' }, duur - Math.min(.8, duur * .35));
    return tl;
  };
  return { laag, zet, lucht, UUR };
})();
