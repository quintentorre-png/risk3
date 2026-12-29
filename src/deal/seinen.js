/* SEINEN · iemand wint bijna, en jij laat de anderen weten wat je doet. Los van het dealscherm (Q, 28-12 01:16 UTC: "seinen moet een apart ding zijn").
   Er staat alleen een knop in beeld als het kan: in je eigen beurt, als een ander bijna wint en je deze ronde nog niets seinde.
   Op de computer is dat een kaartje bij Deal en Pas, op de telefoon staat hij naast Deal (telefoon.js). Erachter: vier kaartjes waar anders je hand ligt. */
const SEINEN = (() => {
  const knop = document.createElement('button'); knop.id = 'seinknop'; knop.type = 'button'; knop.hidden = true; knop.innerHTML = '<span><img alt=""></span><b>SEIN</b>';
  const blad = document.createElement('div'); blad.id = 'seinen'; blad.hidden = true; blad.setAttribute('role', 'dialog'); blad.setAttribute('aria-modal', 'true'); blad.setAttribute('aria-label', 'Seinen');
  document.body.append(knop, blad);
  const wie = () => alarm(S).find(a => a.q !== scherm);
  const kan = () => typeof DEALS !== 'undefined' && DEALS.kan() && !DEALS.open() && !!S.vraag && S.vraag.p === scherm && S.vraag.t === 'beurt' && !S.g && !S.pol.wacht && (!ONLINE.aan || ONLINE.magDoen()) && !S.pol.sein.some(z => z.p === scherm && z.rd === S.rd) && !!wie();
  const dicht = () => { if (blad.hidden) return; blad.hidden = true; blad.innerHTML = ''; document.body.classList.remove('seint'); };
  const open = () => { if (!kan()) return; const a = wie(), an = [0, 1, 2, 3].filter(q => q !== scherm && q !== a.q);
    /* vier tarotkaartjes op de plek van je hand (st-sein, goedgekeurd door Q 28-12 19:37 UTC); het bord blijft helemaal zichtbaar */
    const k = (id, plaat, t, hoor, q) => `<button type="button" class="se-keus" data-se="${id}" ${q === undefined ? '' : `data-q="${q}"`} ${q === undefined && id !== 'ikdoe' ? '' : `style="--k:${PC[q === undefined ? scherm : q]}"`} aria-label="${hoor}"><span><img src="assets/gevecht/${plaat}.webp" alt=""></span><b>${t}</b></button>`;
    blad.innerHTML = `<header><b>${PN[a.q]} wint bijna</b><p>Wie houdt ${PN[a.q]} tegen?</p></header><div class="se-rij">${k('ikdoe', 'ruiter' + scherm, 'Ik', `Ik val ${PN[a.q]} aan`)}${an.map(q => k('jij', 'leger' + q, PN[q], `${PN[q]} moet het doen`, q)).join('')}${k('kanniet', 'rug' + scherm, 'Kan niet', 'Ik kan het niet')}<button type="button" class="se-niet" data-se="dicht">Toch niet</button></div>`;
    const kaart = BORD.kaart(), r = kaart && !kaart.closest('[hidden]') && kaart.getBoundingClientRect(), hand = document.getElementById('hand'), hr = hand && hand.offsetWidth ? hand.getBoundingClientRect() : null, b = r && r.width ? { l: Math.max(0, r.left), r: Math.min(innerWidth, r.right), o: Math.min(innerHeight, r.bottom), t: Math.max(0, r.top) } : { l: 0, r: innerWidth, o: innerHeight, t: 0 }, bord = document.getElementById('kr-tablet');
    const breed = b.r - b.l, links = hr && hr.left > b.l && hr.left < b.l + breed * .4 ? hr.left : b.l + breed * .03, hoog = Math.min((b.o - b.t) * .3, (b.r - links) * .9 / 4 / .62 * .8); blad.style.cssText = `--h:${hoog}px;--x:${links}px;--o:${innerHeight - b.o + hoog * .05}px;--mx:${(b.l + b.r) / 2}px;--t:${bord && bord.offsetWidth ? bord.getBoundingClientRect().bottom + 6 : b.t + 10}px;--l:${Math.max(17, (b.o - b.t) * .036)}px`;
    blad.hidden = false; document.body.classList.add('seint'); if (!ANI.RM) gsap.from(blad.querySelectorAll('.se-rij>*'), { y: hoog * 1.2, rotation: 6, duration: .35, stagger: .06, ease: 'back.out(1.3)', clearProps: 'transform' }); };
  const sein = (t, naar) => { const a = kan() && wie(); dicht(); if (!a) return; const z = { p: scherm, rd: S.rd, over: a.q, t, naar, waar: true }; S.pol.sein.push(z); zegPol(S, { ...z, van: scherm }); stapelTerug = []; bewaar(); TEKEN(); };
  knop.addEventListener('click', open);
  blad.addEventListener('click', e => { const b = e.target.closest('[data-se]'); if (!b) { dicht(); return; } if (b.dataset.se === 'dicht') dicht(); else sein(b.dataset.se, b.dataset.q === undefined ? undefined : +b.dataset.q); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !blad.hidden) { e.preventDefault(); dicht(); } });
  /* na elke tekenbeurt van het scherm. Op de knop staat wie er bijna wint; op de kaartjes doen de poppetjes het voor: jouw ruiter, de ander, en jij die je omdraait */
  const teken = () => { const k = typeof S !== 'undefined' && !!S && kan(); knop.hidden = !k || !TAFEL.actief(); if (k) { const b = `assets/gevecht/leger${wie().q}.webp`, i = knop.querySelector('img'); if (i.getAttribute('src') !== b) i.src = b; } else dicht(); };
  return { kan, open, teken };
})();
