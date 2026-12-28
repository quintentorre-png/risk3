/* SEINEN · iemand wint bijna, en jij laat de anderen weten wat je doet. Los van het dealscherm (Q, 28-12 01:16 UTC: "seinen moet een apart ding zijn").
   Er staat alleen een knop in beeld als het kan: in je eigen beurt, als een ander bijna wint en je deze ronde nog niets seinde.
   Op de computer is dat een lakzegel links naast het bord, op de telefoon staat hij naast Deal (telefoon.js). Erachter: vier grote keuzes. */
const SEINEN = (() => {
  const knop = document.createElement('button'); knop.id = 'seinknop'; knop.type = 'button'; knop.hidden = true; knop.innerHTML = '<img src="assets/deal/t-sein.webp" alt=""><b>Sein</b>';
  const blad = document.createElement('div'); blad.id = 'seinen'; blad.className = 'grootblad'; blad.hidden = true; blad.setAttribute('role', 'dialog'); blad.setAttribute('aria-modal', 'true'); blad.setAttribute('aria-label', 'Seinen');
  document.body.append(knop, blad);
  const wie = () => alarm(S).find(a => a.q !== scherm);
  const kan = () => typeof DEALS !== 'undefined' && DEALS.kan() && !DEALS.open() && !!S.vraag && S.vraag.p === scherm && S.vraag.t === 'beurt' && !S.g && !S.pol.wacht && (!ONLINE.aan || ONLINE.magDoen()) && !S.pol.sein.some(z => z.p === scherm && z.rd === S.rd) && !!wie();
  const dicht = () => { if (blad.hidden) return; blad.hidden = true; blad.innerHTML = ''; };
  const open = () => { if (!kan()) return; const a = wie(), an = [0, 1, 2, 3].filter(q => q !== scherm && q !== a.q), n = aantalZegels(S, a.q);
    const k = (id, plaat, t, sub, q) => `<button type="button" class="se-keus" data-se="${id}" ${q === undefined ? '' : `data-q="${q}" style="${OBEELD.vak(q)}"`}><span><img src="assets/deal/t-${plaat}.webp" alt="">${q === undefined ? '' : OBEELD.stuk(q)}</span><b>${t}</b><small>${sub}</small></button>`;
    blad.innerHTML = `<header><img src="${WT.kop(a.q, 'blij')}" alt=""><div><h2>${PN[a.q]} wint bijna</h2><p>${n === 1 ? '1 zegel' : `${n} zegels`}. Wat sein je?</p></div></header><div class="se-rij">${k('ikdoe', 'ikdoe', 'Ik doe het', `Ik val ${PN[a.q]} aan`)}${an.map(q => k('jij', 'jij', `${PN[q]}, doe jij het`, `Val ${PN[a.q]} aan`, q)).join('')}${k('kanniet', 'kanniet', 'Ik kan niet', 'Iemand anders moet het doen')}</div><button type="button" class="g-knop" data-se="dicht">Toch niet</button>`;
    blad.hidden = false; if (!ANI.RM) gsap.from(blad.querySelectorAll('.se-keus'), { y: 60, opacity: 0, duration: .3, stagger: .05, ease: 'back.out(1.4)', clearProps: 'all' }); };
  const sein = (t, naar) => { const a = kan() && wie(); dicht(); if (!a) return; const z = { p: scherm, rd: S.rd, over: a.q, t, naar, waar: true }; S.pol.sein.push(z); zegPol(S, { ...z, van: scherm }); stapelTerug = []; bewaar(); TEKEN(); };
  knop.addEventListener('click', open);
  blad.addEventListener('click', e => { const b = e.target.closest('[data-se]'); if (!b) return; if (b.dataset.se === 'dicht') dicht(); else sein(b.dataset.se, b.dataset.q === undefined ? undefined : +b.dataset.q); });
  addEventListener('keydown', e => { if (e.key === 'Escape') dicht(); });
  /* na elke tekenbeurt van het scherm */
  const teken = () => { const k = typeof S !== 'undefined' && !!S && kan(); knop.hidden = !k || !TAFEL.actief(); if (!k) dicht(); };
  return { kan, open, teken };
})();
