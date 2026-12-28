/* Deals en dreigen. Wat spelers onderling afspreken gaat alleen hen aan (Q, 28-12 19:36 UTC): van een deal tussen twee anderen zie je hooguit
   een kleine melding dat hij er is of niet doorging, nooit wat erin staat. Van een dreigement tussen anderen en van verraad zie je niets.
   Zit je er zelf in, dan buigen jullie twee poppetjes voor elkaar (geen hand met een wolkje meer: Q, 28-12 21:47 UTC). Geen van deze scènes houdt het spel op, behalve een dreigement aan jou.
   Wat blijft liggen (het schildje van een vrede, het zwaard van een dreigement) tekent REGIE.sync uit de stand. */
(() => {
  const jij = p => p === scherm ? 'Jij' : PN[p];
  /* de afspraak in een regel, zoals hij voor jou geldt: wie doet wat */
  const doet = t => t.k === 'legers' ? 'geeft 2 legers' : t.k === 'kaart' ? 'geeft een kaart' : t.k === 'later' ? 'geeft later een kaart' : t.k === 'wending' ? `beschermt ${naam(t.f)}` : t.k === 'vrede' ? t.f === undefined ? 'valt niet aan' : `valt niet aan bij ${naam(t.f)}` : `valt ${PN[t.q]} aan`;
  const regel = e => [[e.van, e.geef], [e.naar, e.vraag]].sort((a, b) => (a[0] === scherm) - (b[0] === scherm)).filter(q => q[1] && q[1].length).map(([p, l]) => `${jij(p)} ${l.map(doet).join(' en ')}`).join('. ');

  ANI.scene('deal', { titel: 'Deal: akkoord', code: 'd-ja', versies: {
    A(e) {
      if (!dealVanMij(e)) { MELDING.toon({ wie: [e.van, e.naar], tekst: `${jij(e.van)} en ${jij(e.naar)} hebben een deal`, tel: 2.6 }); return gsap.timeline(); }
      const d = MELDING.toon({ tekst: 'Akkoord', onder: regel(e), beeld: `<i class="dl-ja">${[scherm, e.van === scherm ? e.naar : e.van].map(p => `<img src="assets/gevecht/leger${p}.webp" alt="">`).join('')}</i>`, tel: 3.6 });
      if (d) d.querySelectorAll('.dl-ja img').forEach((i, n) => { const r = n ? -16 : 16; if (ANI.RM) gsap.set(i, { rotation: r }); else gsap.to(i, { keyframes: [{ rotation: r, duration: .45 }, { rotation: r, duration: .5 }, { rotation: r / 4, duration: .4 }], delay: .4, ease: 'sine.inOut' }); });
      return gsap.timeline();
    } } });

  ANI.scene('deal-nee', { titel: 'Deal: afgewezen', code: 'd-nee', versies: {
    A(e) {
      if (!dealVanMij(e)) MELDING.toon({ wie: [e.van, e.naar], tekst: `${jij(e.van)} en ${jij(e.naar)} hebben geen deal`, tel: 2.6 });
      else if (e.naar !== scherm) MELDING.toon({ wie: [e.naar], tekst: `${PN[e.naar]} zegt nee`, tel: 2.8, nee: e.naar });   // zei je zelf nee, dan weet je dat al
      return gsap.timeline();
    } } });

  /* dreigen (d-dreig): er zakt een zwaard aan een draadje boven het gebied dat hij anders pakt */
  ANI.scene('dreig', { titel: 'Dreigen', code: 'd-dreig', versies: {
    A(e) {
      const tl = gsap.timeline(); if (e.f == null || !dealVanMij(e)) return tl;
      const q = BORD.plek(e.f), p = [q[0] + 30, q[1] - 6], g = BORD.maak(REGIE.zwaardHtml(e.van), p[0], p[1] - 56) /* waar REGIE hem daarna laat hangen */; if (!g) return tl;
      e.ctx.tmp(g);
      return tl.fromTo(g, { y: p[1] - 330, opacity: 0 }, { y: p[1] - 56, opacity: 1, duration: .45, ease: 'bounce.out' })
        .fromTo(g, { rotation: -9, transformOrigin: '50% 0%' }, { rotation: 9, duration: .3, yoyo: true, repeat: 2, ease: 'sine.inOut' }); /* REGIE ruimt dit zwaard op en hangt op dezelfde plek het blijvende neer */
    } } });
})();
