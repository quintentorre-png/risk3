/* AANSCHUIVEN · later meedoen met een potje dat al loopt (Q, 28-12 22:20 UTC).
   Je neemt de plek van een computerspeler over, met zijn gebieden, legers, kaarten en mana. Iemand die wegviel houdt zijn plek; die komt pas
   vrij als hij een minuut weg is (ONLINE.vrij in kamer.js).
   Hier staat wat je ziet als je kiest: per plek hoe die ervoor staat, zonder de kaarten zelf te laten zien. */
const AANSCHUIF = (() => {
  const wat = (n, een, meer) => `${n} ${n === 1 ? een : meer}`;
  /* hoe staat deze plek ervoor? Alleen dingen die iedereen aan tafel ook ziet */
  const cijfers = p => { const N = ONLINE.stand; if (!N) return ''; const l = van(N, p);
    return `<span class="as-stand"><i>${wat(l.length, 'gebied', 'gebieden')}</i><i>${wat(l.reduce((s, f) => s + N.a[f], 0), 'leger', 'legers')}</i><i>${wat(N.hand[p].length, 'kaart', 'kaarten')}</i><i>${wat(aantalZegels(N, p), 'zegel', 'zegels')}</i></span>`; };
  const wie = p => { const s = ONLINE.stoel[p]; return p === ONLINE.plek() ? 'dat ben jij' : !s.id ? 'nu de computer' : ONLINE.erIs(p) ? 'speelt mee' : 'even weg'; };
  const kaart = p => { const s = ONLINE.stoel[p], kan = ONLINE.vrij(p) && !!ONLINE.naamIk();
    return `<button type="button" data-doe="zit" data-x="${p}" style="${OBEELD.vak(p)}" ${kan ? '' : 'disabled'}>${OBEELD.stuk(p, s.id ? 'ruiter' : 'leger')}<b>${s.id ? s.naam || ONLINE.kleur[p] : ONLINE.kleur[p]}</b><small>${wie(p)}</small>${cijfers(p)}${kan ? '<strong>Neem over</strong>' : ''}</button>`; };
  const vel = los => { const N = ONLINE.stand, vrij = [0, 1, 2, 3].filter(ONLINE.vrij).length;
    return `<div class="as-vel"><h1>Schuif aan</h1><p>${N && N.rd ? `Dit potje is in ronde ${N.rd} van ${REGELS.rondes}.` : 'Dit potje is net begonnen.'} ${vrij ? 'Kies wie je overneemt.' : 'Alle plekken zijn bezet. Valt er iemand weg, dan kun je hier zijn plek overnemen.'}</p>${ONLINE.melding ? `<p class="as-meld">${ONLINE.melding}</p>` : ''}
      <div class="as-plekken">${[0, 1, 2, 3].map(kaart).join('')}</div>${ONLINE.verbonden ? '' : '<p>Geen verbinding. Ik blijf het proberen.</p>'}<div class="as-rij">${los('kijkmee', 'Alleen meekijken')}${los('weg', 'Weg', '', '1')}</div></div>`; };
  /* moet dit scherm er staan? Alleen als er een potje loopt waarin ik nog geen plek heb */
  const nodig = () => ONLINE.potje && !ONLINE.tv && ONLINE.plek() < 0;
  /* niemand in de kamer en dit toestel kent het potje niet: alleen wachten. Zou je hier zelf beginnen, dan raakten de anderen hun potje kwijt */
  const leeg = los => `<div class="as-vel"><h1>Nog niemand hier</h1><p>Kamer ${ONLINE.code} staat op de toestellen van de spelers. Zodra een van hen het spel opent, kun je meedoen. Dat gaat vanzelf, je kunt dit scherm open laten.</p><p>Klopt de code niet? Vraag dan de link opnieuw.</p>${ONLINE.verbonden ? '' : '<p>Geen verbinding. Ik blijf het proberen.</p>'}<div class="as-rij">${los('weg', 'Terug', '', '1')}</div></div>`;
  return { nodig, vel, leeg };
})();
