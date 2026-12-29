/* MENU · "Wie ben jij?" als één gebeurtenis (Q, 28-12: "iets wat gebeurt om die kaarten neer te leggen")
   De kaart Nieuw spel (titel.js) is in het midden omgedraaid. Achterop blijken er vier te liggen: ze waaieren uit, vliegen naar hun plek boven het
   landschap en draaien om. Q koos de tekeningen: Blauw de Ridder van Bekers, Rood de Keizer, Geel de Keizerin, Zwart de Ridder van Zwaarden (kijkdoos.js).
   Kiezen: de kaart draait om naar zijn negatief, zijn ruiters springen op het bord, en De Zegewagen (beginnen) wordt erbij gedeeld.
     toon()   alles meteen op zijn plek      deel(van)  delen vanaf een plek op het scherm { x, y, b }
     terug()  kaarten bij elkaar en omhoog   weg()      verberg      kleed()  de keuze is veranderd */
const MENU = (() => {
  const $id = i => document.getElementById(i), vel = $id('b-vel'); if (!vel) return { toon() {}, deel() {}, terug() {}, weg() {}, kleed() {}, warm() {} };
  const rij = $id('b-rij'), start = $id('start'), stil = () => ANI.RM || !ANI.aan(), knoppen = () => [...$id('b-wie').children], lijf = b => b.querySelector('.wk-lijf');
  const kop = $id('b-kop'); kop.innerHTML = '<canvas aria-hidden="true"></canvas>'; const vaan = VAAN(kop.firstChild, 'WIE BEN JIJ?');
  let tl = null, vorig = [0, 0, 0, 0], mag = false;
  const kant = (doos, voor, neg, naam, om) => `<span class="wk-kant${om ? ' om' : ''}"><span class="wk-raam">${KIJKDOOS.doek(doos, voor, neg)}</span><span class="wk-naam">${naam}</span></span>`;
  const rug = p => `<span class="wk-kant om rug"><img src="assets/kaart/rug/${p}.webp" alt="" draggable="false"></span>`;
  const sterk = p => kant('speler' + p, p * 7, true, '', true);
  /* de achterkant van een kaart is de rug zolang er gedeeld wordt, en daarna de sterke kant */
  const achter = (b, html) => { const o = b.querySelector('.wk-kant.om'); if (o) o.remove(); lijf(b).insertAdjacentHTML('beforeend', html); };
  const kleedAan = () => { knoppen().forEach((b, p) => { if (!b.firstChild) b.innerHTML = `<span class="wk-zweef"><span class="wk-kantel"><span class="wk-lijf kt-lijf">${KAARTDRAAI.rand}${kant('speler' + p, p * 7, false, KLEURNAAM[p])}</span></span></span>`; });
    if (!start.firstChild) start.innerHTML = `<span class="wk-zweef"><span class="wk-kantel"><span class="wk-lijf kt-lijf">${KAARTDRAAI.rand}${kant('titel-strijd', 5, false, 'TEN STRIJDE')}</span></span></span>`; };
  const rust = () => { vel.removeAttribute('data-rust'); if (tl) { tl.kill(); tl = null; } gsap.killTweensOf([...knoppen(), start, ...vel.querySelectorAll('.wk-lijf'), vaan]); gsap.set([...knoppen(), start], { clearProps: 'transform,visibility' }); };
  const tik = () => GELUID.speel('leg', {});

  const kleed = () => {
    kleedAan(); const nu = knoppen().map(b => +(b.getAttribute('aria-pressed') === 'true')), eerst = !mag && nu.some(Boolean);
    knoppen().forEach((b, p) => { if (nu[p] === vorig[p]) return; LANDSCHAP.volk(p, !!nu[p]);
      const l = lijf(b); if (nu[p] && !b.querySelector('.wk-kant.om:not(.rug)')) achter(b, sterk(p)); gsap.killTweensOf(l);
      if (stil()) { gsap.set(l, { rotationY: nu[p] ? 180 : 0 }); return; }
      /* oppakken, omdraaien, neerleggen: het land schrikt ervan */
      tik(); gsap.timeline().to(l, { z: 150, y: '-5%', duration: .2, ease: 'power2.out' }, 0).to(l, { rotationY: nu[p] ? 180 : 0, duration: .5, ease: 'back.out(1.5)' }, .06).to(l, { z: 0, y: 0, duration: .2, ease: 'power3.in' }, .42).call(() => LANDSCHAP.tik(nu[p] ? 1 : .4), null, .6); });
    vorig = nu; mag = nu.some(Boolean); rij.classList.toggle('klaar', mag);
    if (eerst && !vel.hidden && !stil()) gsap.fromTo(lijf(start), { x: innerWidth * .5, y: innerHeight * .5, z: 300, rotation: 60, rotationY: 180 }, { x: 0, y: 0, z: 0, rotation: 0, rotationY: 0, duration: .75, ease: 'power3.out', delay: .12 });
  };
  const open = () => { vel.hidden = false; kleedAan(); KIJKDOOS.wek(); };
  const zetKant = () => knoppen().forEach((b, p) => { achter(b, sterk(p)); gsap.set(lijf(b), { rotationY: vorig[p] ? 180 : 0, x: 0, y: 0, z: 0, rotation: 0 }); });
  const toon = () => { open(); rust(); zetKant(); vaan.rol = 1; knoppen()[0].focus({ preventScroll: true, focusVisible: false }); };

  const deel = van => {
    if (stil()) return toon(); open(); rust(); const l = knoppen(), nu = [...vorig]; vaan.rol = 0; vel.dataset.rust = '';
    /* de rug ligt achterop. Een kaart die al gekozen was (je kwam terug) draait daarna door naar zijn sterke kant */
    l.forEach((b, p) => { achter(b, rug(p)); gsap.set(lijf(b), { rotationY: 180, x: 0, y: 0, z: 0, rotation: 0 }); });
    const plek = l.map(b => { const r = b.getBoundingClientRect(); return { x: van.x - r.left - r.width / 2, y: van.y - r.top - r.height / 2, scale: van.b / b.offsetWidth }; });
    tl = gsap.timeline({ onComplete: () => { tl = null; zetKant(); } }); const T = tl, W = innerWidth, waaier = p => p - 1.5;
    l.forEach((b, p) => {
      T.set(b, { ...plek[p], rotationY: -90, z: 6 - p * 2 }, 0).to(b, { rotationY: 0, duration: .2, ease: 'power1.out' }, 0)
        .to(b, { x: plek[p].x + waaier(p) * van.b * .42, y: plek[p].y + Math.abs(waaier(p)) * van.b * .09, rotation: waaier(p) * 11, scale: 1, duration: .3, ease: 'back.out(1.8)' }, .2);
      const t = .62 + p * .15; /* de worp: hoog door de lucht en dan met een klap op zijn plek */
      T.to(b, { x: 0, y: 0, duration: .46, ease: 'power2.inOut' }, t).to(b, { rotation: 360 * (p < 2 ? -1 : 1), duration: .46, ease: 'power2.inOut' }, t).to(b, { z: 260, scale: 1.12, duration: .24, ease: 'power2.out' }, t).to(b, { z: 0, scale: 1, duration: .22, ease: 'power3.in' }, t + .24)
        .call(() => { LANDSCHAP.tik(.8); tik(); }, null, t + .46)
        .fromTo(lijf(b), { y: 0 }, { y: '2.5%', duration: .07, yoyo: true, repeat: 1, ease: 'power1.out' }, t + .46)
        .to(lijf(b), { z: 120, duration: .18, yoyo: true, repeat: 1, ease: 'power2.out' }, 1.62 + p * .1).to(lijf(b), { rotationY: 0, duration: .46, ease: 'back.out(1.6)' }, 1.62 + p * .1);
      if (nu[p]) T.call(() => { achter(b, sterk(p)); }, null, 2.15 + p * .1).to(lijf(b), { rotationY: 180, duration: .45, ease: 'back.out(1.5)' }, 2.18 + p * .1);
    });
    T.call(() => vel.removeAttribute('data-rust'), null, 1.5);
    if (mag) T.fromTo(lijf(start), { x: W * .5, y: 200, rotation: 50 }, { x: 0, y: 0, rotation: 0, duration: .6, ease: 'power3.out' }, 1.5);
    T.fromTo(vaan, { rol: 0 }, { rol: 1, duration: .8, ease: 'back.out(1.3)' }, 1.05).from(kop, { y: '-60%', opacity: 0, duration: .35, ease: 'power2.out', clearProps: 'transform,opacity' }, 1);
    T.call(() => l[0].focus({ preventScroll: true, focusVisible: false }), null, 1.6); return T;
  };
  const weg = () => { rust(); vel.hidden = true; };
  /* terug: de kaarten gaan dicht, op een stapel en mee omhoog, terwijl de camera weer boven het bord gaat hangen */
  const terug = () => {
    if (stil()) { weg(); TITEL.toon(); return; } rust(); const l = [...knoppen(), start]; LANDSCHAP.naar('boven', 1.2);
    tl = gsap.timeline({ onComplete: () => { tl = null; weg(); vaan.rol = 1; gsap.set(kop, { clearProps: 'transform,opacity' }); } });
    knoppen().forEach((b, p) => achter(b, rug(p)));
    tl.to(l.map(lijf), { rotationY: 180, duration: .3, stagger: .03, ease: 'power2.in' }, 0).to(vaan, { rol: 0, duration: .3, ease: 'power2.in' }, 0).to(kop, { opacity: 0, y: '-40%', duration: .2 }, .22);
    l.forEach((b, p) => { const r = b.getBoundingClientRect(); tl.to(b, { x: innerWidth / 2 - r.left - r.width / 2, y: innerHeight * .45 - r.top - r.height / 2, rotation: p * 7 - 14, duration: .34, ease: 'power2.inOut' }, .2 + p * .03).to(b, { y: -innerHeight * 1.2, duration: .35, ease: 'power2.in' }, .62 + p * .02); });
    gsap.delayedCall(.35, () => { if (!vel.hidden) TITEL.toon(true); });
  };
  /* Ten strijde: de kaarten stuiven weg, de camera duikt het land in, de wolken gaan dicht, en als ze opengaan ligt het bord voor je */
  let vertrekt = false;
  const vertrek = door => {
    if (stil()) return door(); if (vertrekt) return; vertrekt = true; rust(); const b = knoppen(); vel.dataset.rust = ''; LANDSCHAP.duik(1);
    tl = gsap.timeline().to(lijf(start), { z: 260, rotationY: 360, duration: .55, ease: 'power2.inOut' }, 0).to(start, { y: -innerHeight * 1.2, duration: .4, ease: 'power2.in' }, .5).to(vaan, { rol: 0, duration: .4, ease: 'power2.in' }, 0)
      .to(b, { x: i => (i - 1.5) * innerWidth * .5, y: i => innerHeight * (i % 2 ? -.9 : .9), z: 500, rotation: i => (i - 1.5) * 50, duration: .6, stagger: .04, ease: 'power2.in' }, .1);
    gsap.delayedCall(.35, () => LANDSCHAP.wolken(() => { door(); vertrekt = false; weg(); vaan.rol = 1; LANDSCHAP.zet('boven'); gsap.set(lijf(start), { clearProps: 'transform' }); }));
  };
  let echt = false;
  start.addEventListener('click', e => { if (echt || stil()) return; e.stopImmediatePropagation(); vertrek(() => { echt = true; start.click(); echt = false; }); }, true);
  /* wie tijdens het delen al tikt, hoeft niet te wachten */
  vel.addEventListener('pointerdown', () => { if (tl && !vertrekt && tl.progress() < 1 && tl.time() > .5) tl.timeScale(3); }, true);

  /* een kaart onder de muis kantelt met je hand mee */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !ANI.RM) {
    const kantel = (b, x, y) => gsap.to(b.querySelector('.wk-kantel'), { rotationY: x * 16, rotationX: -y * 12, z: x || y ? 50 : 0, duration: .35, ease: 'power2.out', overwrite: 'auto' });
    rij.addEventListener('pointermove', e => { const b = e.target.closest('.wk'); if (!b || tl || b.getAttribute('aria-pressed') === 'true') return; const r = b.getBoundingClientRect(); kantel(b, (e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5); });
    rij.addEventListener('pointerout', e => { const b = e.target.closest('.wk'); if (b && !b.contains(e.relatedTarget)) kantel(b, 0, 0); });
  }
  gsap.ticker.add(t => { if (!vel.hidden && vel.offsetWidth) vaan.teken(ANI.RM ? 1 : t); });
  /* warm: de kaarten staan al klaar voor ze gedeeld worden (vooraf.js) */
  const warm = () => { kleedAan(); vaan.warm(); };
  return { toon, deel, terug, weg, kleed, warm };
})();
