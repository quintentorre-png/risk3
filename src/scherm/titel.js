/* TITEL · het beginscherm (Q, 28-12: "nu goed"): je zweeft over het levende bord en kiest met tarotkaarten.
   Het bord zelf is LANDSCHAP en blijft staan als je doorgaat naar "Wie ben jij?" (MENU): de kaart Nieuw spel draait daar om en wordt de stapel waaruit gedeeld wordt.
   Volledig scherm is een klein icoon rechtsboven (Q); Opties opent het menublad met alleen de instellingen. */
const TITEL = (() => {
  const begin = document.getElementById('begin'); if (!begin) return { toon() {}, weg() {}, kies() {}, extra() {} };
  /* een kaart: [woorden, naam voor de schermlezer, eigenschappen, tekening (een doos van KIJKDOOS)] */
  const kaart = ([woorden, naam, eigen, beeld]) => `<button type="button" class="titel-kaart ${beeld}" aria-label="${naam}" ${eigen}><span class="titel-raam">${KIJKDOOS.doek(beeld, beeld.length * 3)}</span><b>${woorden.split(' ').map(w => `<span>${w}</span>`).join(' ')}</b></button>`;
  const ICOON = ['M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6', 'M3 9h6V3M21 9h-6V3M3 15h6v6M21 15h-6v6'];
  const laag = document.createElement('div'); laag.id = 'titel';
  laag.innerHTML = `<h1 aria-label="Tarot 3"><span aria-hidden="true">TAROT III.</span></h1>
    <nav>${kaart(['NIEUW SPEL', 'Nieuw spel', 'data-titel="nieuw"', 'titel-nieuw'])}<i hidden></i>${kaart(['OPTIES', 'Opties', 'data-titel="opties"', 'titel-opties'])}</nav>`;
  document.getElementById('land').after(laag);
  if (document.fullscreenEnabled || document.webkitFullscreenEnabled) {
    const k = document.createElement('button'); k.type = 'button'; k.id = 'b-vol'; k.className = 'b-icoon'; k.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path/><path/></svg>'; begin.append(k); k.addEventListener('click', volKnop);
    const icoon = () => { const vol = opVol(); k.title = vol ? 'Verklein' : 'Volledig scherm'; k.setAttribute('aria-label', k.title); k.querySelectorAll('path').forEach(p => p.setAttribute('d', ICOON[vol ? 1 : 0])); };
    icoon(); for (const e of ['fullscreenchange', 'webkitfullscreenchange']) DRAAI.blad.addEventListener(e, icoon);
  }

  const kop = laag.querySelector('h1'), kaarten = () => [...laag.querySelectorAll('.titel-kaart')], stil = () => ANI.RM || !ANI.aan();
  let bezig = null;
  const klaar = () => { if (bezig) { bezig.kill(); bezig = null; } gsap.set([kop, ...kaarten()], { clearProps: 'transform,visibility' }); };
  const weg = () => { klaar(); laag.hidden = true; };
  /* de kaart Verder ligt vooraan, maar alleen als er een potje klaarligt (bewaard.js) */
  const tel = () => { laag.dataset.n = kaarten().length; };
  const verderKaart = (x = BEWAARD.lees()) => {
    const er = laag.querySelector('.titel-verder'); if (er) er.remove();
    if (x) laag.querySelector('nav').insertAdjacentHTML('afterbegin', kaart(['VERDER', x.S.rd ? `Verder met je potje, ronde ${x.S.rd}` : 'Verder met je potje', 'data-titel="verder"', 'titel-verder'])); tel();
  };
  /* de kaarten worden op het bord gedeeld. terug: je komt van "Wie ben jij?", dan beweegt de camera mee */
  const toon = terug => { klaar(); verderKaart(); laag.hidden = false; if (!terug) { LANDSCHAP.zet('boven'); if (typeof MENU !== 'undefined') MENU.weg(); } KIJKDOOS.wek(); setTimeout(() => VOORAF.gereed ? LANDSCHAP.warm() : VOORAF.begin(), 900); if (stil()) return;
    bezig = gsap.timeline().from(kaarten(), { x: innerWidth * .4, y: -innerHeight * 1.2, rotation: 50, duration: .6, stagger: .12, ease: 'power3.out', clearProps: 'transform' }, terug ? .35 : 0);
    if (terug) bezig.from(kop, { y: -innerHeight * .4, duration: .5, ease: 'back.out(1.4)', clearProps: 'transform' }, .4); };
  /* Nieuw spel: de andere kaarten waaien weg, deze komt naar het midden en draait om. Achterop liggen er vier: MENU deelt ze uit */
  let wacht = false;
  const kies = async () => {
    const b = laag.querySelector('[data-titel=nieuw]'); if (stil()) { weg(); LANDSCHAP.zet('over'); MENU.toon(); return; }
    if (wacht || bezig && bezig.kiest) return;
    /* wie heel snel klikt wacht hooguit een tel tot alles klaarstaat (vooraf.js); de kaart komt alvast omhoog */
    if (!VOORAF.gereed) { wacht = true; klaar(); gsap.to(b, { y: -14, duration: .25, ease: 'power2.out' }); await VOORAF.klaar(1200); wacht = false; if (laag.hidden) return; }
    klaar(); const r = b.getBoundingClientRect(), x = innerWidth / 2, y = innerHeight * .5;
    if (!b.querySelector('.kt-rand')) { b.classList.add('kt-lijf'); b.insertAdjacentHTML('beforeend', KAARTDRAAI.rand); } gsap.set(b, { transformPerspective: 1400 });
    bezig = gsap.timeline({ onComplete: weg }); bezig.kiest = true; LANDSCHAP.naar('over', 1.7);
    bezig.to(kaarten().filter(k => k !== b), { x: i => innerWidth * (.7 + i * .15), y: i => -innerHeight * (.25 + i * .3), rotation: 70, duration: .5, stagger: .05, ease: 'power2.in' }, 0)
      .to(kop, { y: -innerHeight * .45, rotation: -4, duration: .45, ease: 'back.in(1.3)' }, 0)
      .to(b, { x: x - r.left - r.width / 2, y: y - r.top - r.height / 2, scale: 1.06, rotation: 5, duration: .42, ease: 'power2.out' }, 0)
      .to(b, { rotationY: 90, duration: .2, ease: 'power1.in' }, .3)
      .set(b, { visibility: 'hidden' }).call(() => MENU.deel({ x, y, b: r.width * 1.06 }), null, '<');
  };
  /* Verder: de kaart gaat omhoog, de camera duikt het bord in, en achter de wolken ligt je potje zoals je het achterliet */
  const verder = async lab => {
    if (wacht || bezig && bezig.kiest) return; if (lab) verderKaart(lab); const x = lab || BEWAARD.lees(), b = laag.querySelector('.titel-verder'); if (!x || !b) return verderKaart();
    if (stil()) { weg(); hervat(x); return; }
    wacht = true; klaar(); gsap.to(b, { y: -14, duration: .25, ease: 'power2.out' }); await VOORAF.klaar(1200); wacht = false; if (laag.hidden) return;
    klaar(); const r = b.getBoundingClientRect(); bezig = gsap.timeline(); bezig.kiest = true; LANDSCHAP.duik(1);
    bezig.to(kaarten().filter(k => k !== b), { x: i => innerWidth * (.7 + i * .15), y: i => -innerHeight * (.25 + i * .3), rotation: 70, duration: .5, stagger: .05, ease: 'power2.in' }, 0)
      .to(kop, { y: -innerHeight * .45, rotation: -4, duration: .45, ease: 'back.in(1.3)' }, 0)
      .to(b, { x: innerWidth / 2 - r.left - r.width / 2, y: innerHeight * .5 - r.top - r.height / 2, scale: 1.06, rotation: 5, duration: .42, ease: 'power2.out' }, 0)
      .to(b, { y: -innerHeight * 1.2, duration: .4, ease: 'power2.in' }, .55);
    gsap.delayedCall(.35, () => LANDSCHAP.wolken(() => { weg(); LANDSCHAP.zet('boven'); hervat(x); }));
  };
  const doe = { opties: () => MENUBLAD.opties(), nieuw: () => kies(), verder };
  laag.addEventListener('click', e => { const b = e.target.closest('[data-titel]'); if (b) doe[b.dataset.titel](); });
  /* extra kaarten, zoals samen online spelen (lobby.js); ze komen tussen Nieuw spel en Opties */
  const extra = l => { laag.querySelector('nav i').outerHTML = l.map(kaart).join(''); tel(); };
  verderKaart();
  return { toon, weg, kies, verder, extra };
})();
