/* RONDE 3 · wat Q op 27-12 om 17:14 UTC koos: wie er aan de beurt is. Bouwen staat in bouw.js, een missie in missie.js.
   De tekeningen komen uit SCHETS; hier staat alleen wanneer ze spelen en met welke gebieden, spelers en kaarten. */
(() => {
  /* wie is er aan de beurt (Q, 28-12 01:42 UTC): het vaandel valt groot voor het bord en vliegt naar zijn plek, en daarna springen de legers
     van die speler op, licht hun land op en komt het strookje met de naam even groot uit de hoek. Dit vervangt het lint van licht (jiC). */
  const HOEK = [[0, 1090], [0, 0], [1400, 0], [1400, 1090]], NA = 1.12;
  const legersOp = e => {
    const tl = gsap.timeline(), velden = e.mijn || [], naam = document.querySelector(`.z-speler[data-p="${e.p}"] .z-naam`) || document.querySelector(`.h-speler[data-p="${e.p}"]`);
    if (naam && !BEURTBORD.aan()) { const kant = naam.closest('.z-speler').className, r = naam.getBoundingClientRect(), groot = naam.matches('.h-speler') ? 2.1 : ONLINE.tv ? 1.8 : 2.4;
      tl.fromTo(naam, { scale: 1, transformOrigin: `${r.left > innerWidth * .4 ? '100%' : '0%'} ${/boven|h1|h2/.test(kant) ? '0%' : '100%'}` }, { scale: groot, duration: .2, ease: 'back.out(2)' }, 0).to(naam, { scale: 1, duration: .22, ease: 'power2.inOut', clearProps: 'transform,transformOrigin' }, .6); }
    let licht = null;
    /* het licht ligt onder de legers en steden, dus in de kaart zelf en niet in de laag erboven */
    tl.call(() => { licht = GRENS.maak(velden.map(f => `<path d="${BORD.vorm(f)}" fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round" opacity="0"/>`).join('')); }, null, 0);
    velden.forEach((f, i) => {
      /* de golf begint in de hoek van de speler */
      const [x, y] = BORD.plek(f), t = Math.hypot(x - HOEK[e.p][0], y - HOEK[e.p][1]) / 5200, o = { u: 0 }, l = { a: 0 }, schijn = () => { if (licht && licht.children[i]) licht.children[i].setAttribute('opacity', l.a.toFixed(3)); };
      tl.to(l, { a: .62, duration: .1, onUpdate: schijn }, t).to(l, { a: 0, duration: .4, ease: 'power1.in', onUpdate: schijn }, t + .2)
        .to(o, { u: LEGER.SPRONG, duration: LEGER.SPRONG, ease: 'none', onUpdate: () => LEGER.spring(f, o.u, e.ctx && e.ctx.los(f)) }, t);
    });
    return tl.call(() => { if (licht) licht.remove(); });
  };
  ANI.scene('beurt', { titel: 'Wie is er aan de beurt', code: 'b-jij', versies: {
    A(e) { const tl = gsap.timeline().call(() => SLAGVELD.weg(), null, 0).add(VAANDEL.val(e.p), 0); return ANI.RM ? tl : tl.add(legersOp(e), BEURTBORD.aan() ? .25 : NA); } } });
})();
