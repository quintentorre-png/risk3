/* LANDLEVEN · de poppetjes en dieren in het landschap gedragen zich al een beetje (Q, 28-12 20:46)
   Ze zijn stijf karton: ze waggelen, springen en draaien om, maar rekken nooit. Er doen er steeds maar een paar iets tegelijk.
     leef(t, rustig) aanroepen bij elk beeld; laat af en toe iemand iets doen. rustig: minder vaak, voor het beginscherm
     groet(x, y)    de muis is hier: wie daar staat springt even op
     juich(p)       het hele leger van speler p springt
     rust()         iedereen houdt op en blijft staan waar hij is
   Nieuw gedrag? Een regel in DOE, en zet de naam bij wie het doet (MAN, RUITER of BEEST). */
const LANDLEVEN = staan => {
  const pop = staan.alle.filter(s => typeof s.soort === 'number'), dier = staan.alle.filter(s => s.soort === 'd'), iedereen = [...pop, ...dier];
  const kies = l => l[Math.floor(Math.random() * l.length)];
  /* wie iets doet onthoudt zijn tijdlijn in s.bezig. Zo stop je hem altijd in één keer, ook als er twee samen iets doen */
  const vrij = tl => iedereen.forEach(s => { if (s.bezig === tl) Object.assign(s, { bezig: null, r: 0, z: 0, k: s.k0 }); });
  const samen = (wie, f) => { const tl = gsap.timeline({ onComplete: () => vrij(tl) }); wie.forEach(s => { s.bezig = tl; }); f(tl); return tl; };
  const stop = s => { const tl = s.bezig; if (tl) { tl.kill(); vrij(tl); } };
  /* van plek naar plek, met een wiegje per stap */
  const waggel = (tl, s, [ax, ay], [bx, by], bij) => { const d = Math.hypot(bx - ax, by - ay), n = Math.max(2, Math.round(d / 17)), w = { u: 0 };
    tl.to(w, { u: 1, duration: Math.max(.5, d / 62), ease: 'sine.inOut', onStart: () => { if (Math.abs(bx - ax) > 4) s.k = bx < ax ? -1 : 1; }, onUpdate: () => { const p = w.u * n * Math.PI; Object.assign(s, { x: ax + (bx - ax) * w.u, voet: ay + (by - ay) * w.u, z: Math.abs(Math.sin(p)) * 4, r: Math.sin(p) * .07 }); } }, bij); };
  const DOE = {
    wiebel: s => samen([s], tl => tl.to(s, { keyframes: { r: [0, .13, -.1, .07, -.04, 0] }, duration: 1.1, ease: 'sine.inOut' })),
    hup: s => samen([s], tl => tl.to(s, { z: 26, duration: .18, ease: 'power2.out' }).to(s, { z: 0, duration: .16, ease: 'power2.in' }).to(s, { z: 12, duration: .13, ease: 'power2.out' }).to(s, { z: 0, duration: .12, ease: 'power2.in' })),
    omkijk: s => samen([s], tl => tl.to(s, { k: -s.k, duration: .26, ease: 'sine.inOut' }).to(s, { r: .05, duration: .2 }, '+=.5').to(s, { r: 0, duration: .2 }).to(s, { k: s.k, duration: .26, ease: 'sine.inOut' }, '+=.4')),
    steiger: s => samen([s], tl => tl.to(s, { r: -.34 * s.k, z: 10, duration: .3, ease: 'power2.out' }).to(s, { r: -.28 * s.k, duration: .28 }).to(s, { r: 0, z: 0, duration: .22, ease: 'power2.in' }).to(s, { keyframes: { r: [0, .06, -.03, 0] }, duration: .4 })),
    /* een wandelingetje en weer terug naar zijn eigen plek */
    wandel: s => samen([s], tl => { const thuis = [s.x0, s.voet0], heen = [s.x0 + (Math.random() < .5 ? -1 : 1) * (50 + Math.random() * 50), s.voet0 + Math.random() * 26 - 10];
      waggel(tl, s, [s.x, s.voet], heen); tl.to(s, { keyframes: { r: [0, .06, -.05, 0] }, duration: .7 }, '+=.3'); waggel(tl, s, heen, thuis, '+=.2'); }),
    /* twee van dezelfde kleur draaien naar elkaar toe en knikken om de beurt */
    praat: s => { const q = pop.find(e => e !== s && e.soort === s.soort && !e.bezig && e.a === 1 && Math.hypot(e.x - s.x, e.voet - s.voet) < 110); if (!q) return DOE.wiebel(s); const kant = Math.sign(q.x - s.x) || 1;
      return samen([s, q], tl => tl.to(s, { k: kant, duration: .25 }).to(q, { k: -kant, duration: .25 }, '<.1').to(s, { r: .1 * kant, duration: .16, yoyo: true, repeat: 3 }).to(q, { r: -.1 * kant, duration: .16, yoyo: true, repeat: 3 }, '+=.15')
        .to(s, { z: 16, duration: .15, yoyo: true, repeat: 1 }, '+=.1').to(s, { k: s.k0, duration: .25 }, '+=.5').to(q, { k: q.k0, duration: .25 }, '<.1')); },
    pik: s => samen([s], tl => tl.to(s, { r: .16 * s.k, duration: .16, yoyo: true, repeat: 5, ease: 'sine.inOut' })),
    /* drie sprongetjes opzij, en de volgende keer weer terug */
    huppel: s => samen([s], tl => { const heen = s.x < s.x0 + 5, kant = heen ? 1 : -1, van = heen ? s.x0 : s.x0 + 54; tl.to(s, { k: kant, duration: .15 });
      for (let i = 1; i <= 3; i++) tl.to(s, { x: van + kant * 18 * i, duration: .3, ease: 'sine.inOut' }, '>').to(s, { z: 15, duration: .15, yoyo: true, repeat: 1, ease: 'power1.out' }, '<'); }),
  };
  const MAN = ['wiebel', 'hup', 'omkijk', 'wandel', 'praat', 'praat'], RUITER = ['steiger', 'omkijk', 'wandel', 'praat'];
  const BEEST = { haan: ['pik', 'pik', 'hup'], gans: ['wandel', 'pik'], haas: ['huppel'], ezel: ['omkijk', 'steiger'], geit: ['huppel', 'omkijk'], hond: ['wandel', 'hup', 'omkijk'], varken: ['pik', 'wandel'], schaap: ['wandel', 'wiebel'], graas: ['pik', 'wiebel'] };
  const kan = s => s.soort === 'd' ? BEEST[s.n] : s.n.startsWith('ros') ? RUITER : MAN;
  const inBeeld = s => { const [x, y] = staan.punt(s.x, s.voet); return x > 30 && x < innerWidth - 30 && y > innerHeight * .12 && y < innerHeight - 10; };
  let straks = 0;
  const leef = (t, rustig) => {
    if (t < straks) return; straks = t + (rustig ? 1.3 + Math.random() * 1.6 : .55 + Math.random() * .75); if (iedereen.filter(s => s.bezig).length > (rustig ? 1 : 5)) return;
    const s = kies(iedereen.filter(s => s.a === 1 && !s.bezig && inBeeld(s))); if (s) DOE[kies(kan(s))](s);
  };
  const groet = (x, y) => {
    for (const s of pop) { if (s.bezig || s.a < 1 || s.straks > gsap.ticker.time) continue; const [px, py] = staan.punt(s.x, s.voet); if (Math.abs(px - x) < 26 && y < py + 6 && y > py - 74) { s.straks = gsap.ticker.time + 4; DOE.hup(s); return; } }
  };
  const juich = p => pop.filter(s => s.soort === p && s.a === 1).forEach((s, i) => { stop(s); samen([s], tl => tl.to(s, { keyframes: { z: [0, 34, 0, 20, 0, 10, 0] }, duration: 1, ease: 'sine.inOut' }, .1 + i * .06).to(s, { keyframes: { r: [0, .1, -.1, 0] }, duration: .5 }, '<.1')); });
  const rust = () => iedereen.forEach(stop);
  return { leef, groet, juich, rust, DOE };
};
