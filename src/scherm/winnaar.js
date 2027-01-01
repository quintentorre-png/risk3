/* WINNAAR · na de scène 'einde' ligt de kaart De Wereld op tafel, met het paard van de winnaar in de krans (Q, 28-12: goed).
   Het blad leest alleen S.einde; de cijfers per speler komen uit cijfers.js. "Bekijk het bord" legt het weg; het paneel met dezelfde uitslag staat er dan nog. */
const WINNAAR = (() => {
  const blad = document.createElement('div'); blad.id = 'winnaar'; blad.className = 'grootblad'; blad.hidden = true; blad.setAttribute('role', 'dialog'); blad.setAttribute('aria-label', 'Het potje is klaar'); document.body.appendChild(blad);
  let gezien = null;
  const TEL = ['nul', 'een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven'];
  /* waarom dit de winnaar is, in een zin */
  const waarom = () => { const { p, hoe } = S.einde, n = puntTekst(punten(S, p)); return hoe === 'punten' ? `${n} na ronde ${S.rd}, en ${naam(S.thuis[p])} is nog van ${PN[p]}.` : hoe === 'alleen' ? `${PN[p]} heeft als enige nog land.` : `Na ronde ${S.rd} heeft ${PN[p]} de meeste punten: ${n}.`; };
  const zin = () => { const z = S.gehaald[S.einde.p]; return `<b>${puntTekst(punten(S, S.einde.p))} na ronde ${TEL[S.rd] || S.rd}</b>${S.einde.hoe === 'alleen' ? waarom() + ' ' : ''}${z.map(k => MISSIE[k].naam).join(', ')}`; };
  /* een eigen naam kan letters hebben die de pen niet kent; dan staat hij er gewoon */
  const kop = p => /^[A-PR-XZË]+$/i.test(PN[p]) ? `${HUIS.woord(PN[p])}${HUIS.woord('WINT')}` : `<span>${PN[p]}</span>${HUIS.woord('WINT')}`;
  const weg = () => { blad.hidden = true; blad.innerHTML = ''; };
  const teken = () => {
    if (typeof S === 'undefined' || !S || !S.einde) { gezien = null; if (!blad.hidden) weg(); return; }
    const wacht = gezien !== S.einde.p + '/' + S.rd && !document.body.classList.contains('telefoon') && (ANI.straks || REGIE.bezig);
    document.body.classList.toggle('uitslag-komt', !!wacht);   // het vel met de uitslag verklapt niets zolang de animatie nog speelt
    if (gezien === S.einde.p + '/' + S.rd || ANI.straks || REGIE.bezig || document.body.classList.contains('telefoon')) return;
    gezien = S.einde.p + '/' + S.rd; const p = S.einde.p;
    blad.innerHTML = `<div class="w-kaart"><div class="w-beeld"><img src="assets/huis/wereld.webp" alt="">${[0, 1, 2, 3].map(i => `<img class="w-dier w-d${i}" src="assets/huis/wereld${i}.webp" alt="">`).join('')}<img class="w-ruiter" src="assets/stuk/ruiter${p}.webp" alt=""></div></div>
      <div class="w-zij"><h2 style="--c:${PC[p]}">${kop(p)}</h2><p>${zin()}</p>${CIJFERS.html(S)}${ONLINE.tv ? '' : `<button type="button" class="plaat" data-w="nieuw" aria-label="Nog een potje">${HUIS.woord('NOG EEN POTJE')}</button><div class="w-twee">${TERUGBLIK.kan() ? `<button type="button" class="plaat" data-w="terug" aria-label="Terugblik: het hele potje als oorlog">${HUIS.woord('TERUGBLIK')}</button>` : ''}<button type="button" class="plaat" data-w="bord" aria-label="Bekijk het bord">${HUIS.woord('HET BORD')}</button></div>`}</div>`;
    blad.hidden = false; if (ANI.RM || !ANI.aan()) return;
    gsap.timeline().from(blad.querySelector('.w-kaart'), { y: innerHeight, rotation: -5, duration: .6, ease: 'power3.out', clearProps: 'transform' })
      .from(blad.querySelector('.w-ruiter'), { scale: 0, duration: .45, ease: 'back.out(2)', clearProps: 'transform' }, '-=.05')
      .from(blad.querySelectorAll('h2 .hl'), { opacity: 0, duration: .14, stagger: .07, clearProps: 'opacity' }, '-=.3')
      .from(blad.querySelectorAll('p,.w-cijfers tr,.plaat'), { opacity: 0, duration: .3, stagger: .09, clearProps: 'opacity' }, '-=.1');
  };
  blad.addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; weg(); if (b.dataset.w === 'nieuw') naarBegin(); if (b.dataset.w === 'terug') TERUGBLIK.speel(() => { gezien = null; teken(); }); });
  return { teken, weg, waarom };
})();
