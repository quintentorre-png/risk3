/* KAARTKEUS · kies een kaart, schermvullend (Q, 28-12 00:55 UTC: een combinatie van A en B). Onderaan ligt een rij met je kaarten, erboven zie
   je de gekozen kaart groot: bij De Magiër nu en straks, bij De Herinnering alleen de kaart. Bekijken en kiezen zijn twee dingen: een kaart
   aantikken, aanwijzen, vegen of de pijltjes laat hem zien, pas de grote knop kiest hem. Het blad leest alleen de stand en antwoordt met zeg(). */
const GROOT = ['kiesKaart']; // vragen met een eigen schermvullend blad: het gewone vel en de telefoon laten die over
const KAARTKEUS = (() => {
  /* wat er verandert, in één korte zin; de hele tekst staat op de kaart zelf */
  const NIEUW = { 1: ['Uit je aflegstapel', 'Ook uit je trekstapel'], 2: ['2 legers en 1 upgrade', '2 legers en 2 upgrades'], 4: ['Een gebied naast jouw land', 'Elk gebied op het bord'], 5: ['3 legers, of een oordeel 1 grens ver', '5 legers, of een oordeel 2 grenzen ver'], 6: ['2 steden', '3 steden'], 7: ['1 stad, dan aanvallen of 10 verplaatsen', '2 steden, dan aanvallen of 10 verplaatsen'], 9: ['Kies 1 ding extra', 'Kies 2 dingen extra'], 10: ['1 aanval met een extra toren, 1 zonder', '2 aanvallen met een extra toren'], 11: ['Ook je tegenstanders krijgen legers', 'Alleen jij krijgt legers'], 14: ['1 muur op die grens', '2 muren om dat gebied'] };
  const EIGEN = { horde: { 4: ['Naast jouw land, en val het aan', 'Overal, en val het aan als het aan je grenst'], 6: ['2 legers per stad', '3 legers per stad'], 7: FACTIE.horde.legers.map(n => `${n} legers, dan aanvallen of 10 verplaatsen`), 14: ['Val meteen terug aan', 'Val terug aan met een extra toren'] },
    pact: { 2: ['1 contract en 1 upgrade', '1 contract en 2 upgrades'], 11: ['Zoveel legers als je stapel zegt', 'Je stapel gaat 2 omhoog, dan zoveel legers'], 6: ['1 stad, en je stapel Steden gaat omhoog', '2 steden, en je stapel Steden gaat omhoog'], 4: ['Een gebied naast jouw land', 'Elk gebied op het bord'] },
    spuwer: { 10: ['1 muur en 2 aanvallen', '2 muren en 2 aanvallen'], 14: ['Die grens en nog 1 dicht', '3 muren om dat gebied'], 6: ['2 steden en 1 muur', '3 steden en 1 muur'], 7: ['1 muur, dan aanvallen of 10 verplaatsen', '1 muur, aanvallen en 10 verplaatsen'] } };
  const blad = document.createElement('div'); blad.id = 'kaartkeus'; blad.className = 'grootblad'; blad.hidden = true; blad.setAttribute('role', 'dialog'); blad.setAttribute('aria-label', 'Kies een kaart'); document.body.appendChild(blad);
  const $$ = s => blad.querySelector(s), staand = () => innerHeight > innerWidth;
  let lijst = [], vast = 0, kijk = 0, sleutel = '', sleep = null, geveegd = 0, draai = null;

  const nodig = () => { const v = typeof S !== 'undefined' && S && !S.einde && S.vraag; return !!v && v.t === 'kiesKaart' && mens(v.p) && v.p === scherm && !(S.pol && S.pol.wacht) && !ONLINE.tv; };
  const beeld = (c, up) => KAARTLEEF.beide(c, up); /* tekst groot, pictogrammen klein erbij */


  /* de rij: alles naast elkaar, op een staand scherm schuift de gekozen kaart naar het midden */
  const leg = vlug => {
    const u = blad.clientWidth / (staand() ? 390 : 1600), n = lijst.length, i0 = lijst.indexOf(vast), stap = staand() ? 98 : Math.min(150, 1180 / n);
    $$('.kk-rij').querySelectorAll('button').forEach((b, i) => { const v = staand() ? i - i0 : i - (n - 1) / 2; b.classList.toggle('kijk', lijst[i] === kijk); b.setAttribute('aria-pressed', lijst[i] === vast);
      gsap.to(b, { x: v * stap * maat(), zIndex: 20 - Math.abs(i - lijst.indexOf(kijk)), duration: vlug || ANI.RM ? 0 : .25, ease: 'power2.out', overwrite: 'auto' }); });
  };
  const maat = () => parseFloat(getComputedStyle($$('.kk-maat')).width) / 100 || 1;   // één ontwerpmaat in pixels
  const toon = c => {
    if (!lijst.includes(c) || c === kijk) return; kijk = c; groot(true); leg();
  };
  const groot = beweeg => {
    const v = S.vraag, sterk = v.wat === 'sterk', t = eigenKaart(S, v.p, kijk) ? EIGEN[S.factie[v.p]][kijk] : NIEUW[soortKaart(kijk)];
    $$('.kk-paar').innerHTML = sterk ? `<figure>${beeld(kijk, false)}<figcaption>${t[0]}</figcaption></figure><i aria-hidden="true"></i><figure class="na">${beeld(kijk, true)}<figcaption>${t[1]}</figcaption></figure>` : `<figure class="na">${beeld(kijk, plus(S, v.p, kijk))}</figure>`;
    /* de kaart draait van zijn gewone naar zijn sterke kant; pak je er een terug, dan van zijn rug */
    if (draai) draai.kill(); draai = null; if (beweeg && !ANI.RM) KAARTDRAAI.om(draai = gsap.timeline(), $$('.na .lk-kaart'), 0, null, { van: sterk ? SC.heelPad(kijk, false) : SC.rugPad(v.p), duur: .5 });
  };
  const kiesVast = c => { if (!lijst.includes(c)) return; vast = c; if (c !== kijk) toon(c); else leg(); };

  const teken = () => {
    if (!nodig() || typeof ANI !== 'undefined' && ANI.straks) { if (!blad.hidden) { blad.hidden = true; blad.innerHTML = ''; sleutel = ''; } return; }
    const v = S.vraag, l = kaartKeus(S, v).sort((a, b) => NR[a] - NR[b]), sl = [S.beurt, v.p, v.wat, v.kaart, S.toeval, l].join(); if (sl === sleutel) return;
    sleutel = sl; lijst = l; vast = kijk = l[l.length - 1 >> 1]; const terug = v.wat === 'speel', nog = !terug && v.nr !== 1;
    blad.hidden = false;
    blad.innerHTML = `<i class="kk-maat"></i><h2>${HUIS.woord(terug ? 'WELKE KAART SPEEL JE?' : nog ? 'NOG EEN KAART STERKER' : 'WELKE KAART WORDT STERKER?')}</h2><div class="kk-paar"></div>
      <div class="kk-doe"><button type="button" class="g-knop plaat" data-k="ok">${HUIS.woord(terug ? 'SPEEL DEZE' : 'MAAK STERKER')}</button>${terug ? `<button type="button" class="g-knop plaat" data-k="klaar">${HUIS.woord('NIET SPELEN')}</button>` : ''}</div>
      <div class="kk-rij">${l.map(c => `<button type="button" data-c="${c}" aria-label="${naamVan(S, v.p, c)}">${beeld(c, terug && plus(S, v.p, c))}</button>`).join('')}</div>`;
    if (!ANI.RM) KAARTVEL.laad(...new Set(l.flatMap(c => terug ? [SC.rugPad(v.p), SC.heelPad(c, plus(S, v.p, c))] : [SC.heelPad(c, false), SC.heelPad(c, true)])));
    groot(); leg(true);
    if (!ANI.RM) { gsap.from(blad, { opacity: 0, duration: .2, clearProps: 'opacity' }); gsap.from($$('.kk-paar').children, { y: 60 * maat(), opacity: 0, duration: .35, stagger: .07, ease: 'back.out(1.4)', clearProps: 'all' }); gsap.from($$('.kk-rij').children, { y: 260 * maat(), duration: .4, stagger: .04, ease: 'back.out(1.2)' }); }
  };
  /* kiezen: de oude kaart draait om en wordt de nieuwe, dan pas gaat het antwoord weg. Op het bord laat de scène 'upgrade' het daarna aan iedereen zien */
  let bezig = false;
  const doe = async () => { if (bezig) return; bezig = true; const c = vast; if (kijk !== c) toon(c);
    if (!ANI.RM) { const u = maat(), f = blad.querySelectorAll('figure'), tl = gsap.timeline(); if (f.length > 1) { const a = f[0].getBoundingClientRect(), b = f[1].getBoundingClientRect(); tl.to(f[0], { x: b.left - a.left, y: b.top - a.top, opacity: 0, duration: .22, ease: 'power2.in' }).to(blad.querySelector('.kk-paar > i'), { opacity: 0, duration: .1 }, 0); }
      tl.fromTo($$('.na'), { scale: 1, filter: 'brightness(2.2)' }, { scale: 1.1, filter: 'brightness(1)', duration: .3, ease: 'back.out(3)' }).to({}, { duration: .12 }); await ANI.veilig(tl.then(), 900); }
    bezig = false; if (nodig()) zeg({ c }); };

  blad.addEventListener('click', e => { if (bezig || performance.now() - geveegd < 350) return; const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) kiesVast(+b.dataset.c); else if (b.dataset.k === 'ok') doe(); else zeg({ klaar: 1 }); });
  /* aanwijzen met de muis laat de kaart alvast zien; ga je van de rij af, dan staat je eigen keuze er weer */
  blad.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || sleep || bezig) return; const b = e.target.closest('.kk-rij button'); toon(b ? +b.dataset.c : vast); });
  /* vegen, met een vinger of met de muis: over de rij of over de grote kaart */
  blad.addEventListener('pointerdown', e => { if (!e.target.closest('.g-knop')) sleep = { id: e.pointerId, x: e.clientX }; });
  addEventListener('pointerup', e => { if (!sleep || e.pointerId !== sleep.id) return; const d = e.clientX - sleep.x; sleep = null; if (blad.hidden || Math.abs(d) < 36) return; geveegd = performance.now(); const n = Math.max(1, Math.round(Math.abs(d) / (110 * maat()))); kiesVast(lijst[Math.max(0, Math.min(lijst.length - 1, lijst.indexOf(vast) - Math.sign(d) * n))]); });
  addEventListener('pointercancel', () => { sleep = null; });
  addEventListener('keydown', e => { if (blad.hidden || bezig) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); kiesVast(lijst[lijst.indexOf(vast) + d]); } else if (e.key === 'Enter' && !e.target.closest('#kaartkeus button')) { e.preventDefault(); doe(); } });
  addEventListener('resize', () => { if (!blad.hidden) leg(true); });
  return { teken, get open() { return !blad.hidden; } };
})();
