/* HANDPLEK · waar je kaarten liggen op een laptop, en de knoppen boven Menu (hand-plek-4 in het animatielab, goedgekeurd door Q 28-12 21:49 UTC)
   rust     een ander is aan de beurt, of je doet iets op het bord: kleine kaarten linksonder, zo dicht op elkaar dat elk leger te zien blijft
   beurt    jij mag een kaart kiezen: een grote waaier in het midden. Gaat je muis naar het bord, dan zakt hij; ga je naar beneden, dan komt hij terug
   gekozen  de kaart die je koos staat groot in het midden met de drie keuzes ernaast (kaartrand.css), de rest ligt weer in rust
   Aanwijzen maakt een kaart alleen groter, vanaf de onderkant; de buren schuiven opzij. Een kaart is altijd echt groot en alleen verkleind te zien, dus nooit wazig.
   Op een telefoon op zijn kant blijft de hand zoals hij was (kaartrand.js). Je minor arcana liggen ernaast: kleinhand.js. */
const HANDPLEK = (() => {
  const $$ = i => document.getElementById(i), BREED = 270; /* breedte van een kaart in tafelmaten voor hij verkleind wordt */
  let laag = null, stand = 'rust', op = 0, laagte = false, oud = new Map(), klok = 0, muis = null, stil = 0, bekend = new WeakSet(), straks = new Map(), wacht = false;
  const l = () => [...$$('hand').querySelectorAll('button[data-c]')], hier = () => KAARTRAND.aan() && !KAARTRAND.smal();
  /* breed = zichtbare breedte, stap = afstand tussen de kaarten, meer = hoeveel groter onder je muis */
  const maat = (n, s, ruim) => {
    const b = laag.offsetWidth, h = laag.offsetHeight, w = s === 'beurt' ? { x: b / 2 - 190, y: h - 6 + (laagte ? 242 : 0), breed: 204, stap: 158, vak: 540, hoek: 2.6, boog: 5, meer: laagte ? 1 : 1.32 } : { x: 0, y: h - 18, breed: 108, stap: 88, vak: ruim || 232 /* verder naar rechts staan de legers van de mijn en de hoofdstad in het zuiden */, hoek: 0, boog: 0, meer: 1.9 };
    w.stap = n > 1 ? Math.min(w.stap, w.vak / (n - 1)) : 0; if (s !== 'beurt') w.x = 226 + (n - 1) / 2 * w.stap; if (n > 5) w.hoek *= 5 / n; return w;
  };
  const zet = (k, p) => { for (const [n, v] of Object.entries(p)) k.style.setProperty('--h' + n, v); };
  const reken = k => {
    /* de gekozen kaart ligt apart; de andere schuiven in rust aaneen, links van hem */
    const g = stand === 'gekozen' ? k.findIndex(b => b.getAttribute('aria-pressed') === 'true') : -1; if (g < 0) return vak(k, stand === 'gekozen' ? 220 : 0);
    const r = vak([...k.slice(0, g), ...k.slice(g + 1)], 220); r.splice(g, 0, { x: laag.offsetWidth / 2 - 150 + 'px', y: laag.offsetHeight - 24 + 'px', d: '0deg', s: 1, z: 8 }); return r;
  };
  const vak = (k, ruim) => {
    const n = k.length, v = maat(n, stand, ruim), i0 = k.findIndex(b => +b.dataset.c === op), m = (n - 1) / 2, extra = i0 < 0 ? 0 : v.breed * (v.meer - 1) / 2 + Math.max(0, v.breed - v.stap) * .5;
    return k.map((b, i) => {
      const d = i - m, hier = i === i0, duw = i0 < 0 || hier || v.meer === 1 ? 0 : Math.sign(i - i0) * extra;
      return { x: Math.max(v.x + d * v.stap + duw, hier && stand !== 'beurt' ? 172 + v.breed * v.meer / 2 : 0) + 'px', y: v.y + (hier ? 0 : Math.abs(d) ** 2 * v.boog) + 'px', d: (hier ? 0 : d * v.hoek) + 'deg', s: (v.breed * (hier ? v.meer : 1) / BREED).toFixed(4), z: hier ? 9 : i + 1 };
    });
  };
  /* oud = waar een kaart het laatst echt te zien was. Tekent het spel een paar keer achter elkaar, dan telt alleen wat er op het scherm kwam */
  const leg = () => { const k = l(); reken(k).forEach((p, i) => { zet(k[i], p); straks.set(k[i].dataset.c, p); }); if (wacht) return; wacht = true; requestAnimationFrame(() => { wacht = false; for (const [c, p] of straks) oud.set(c, p); straks.clear(); }); };
  const traag = () => { laag.classList.add('hand-traag'); clearTimeout(klok); klok = setTimeout(() => laag.classList.remove('hand-traag'), 700); };

  /* na elke tekening: de knoppen zijn dan nieuw, dus ze beginnen waar de kaart net lag en schuiven naar hun plek */
  const na = S => {
    if (!hier()) return false;
    const v = S.vraag, k = l(), mag = !!$$('hand').dataset.mag && !!v && v.t === 'beurt' && v.p === scherm && !S.einde && !ui.praat && !(S.pol && S.pol.wacht), nieuw = isKlein(ui.kaart) && v && v.t === 'beurt' ? 'gekozen' : !mag ? 'rust' : k.some(b => b.getAttribute('aria-pressed') === 'true') ? 'gekozen' : 'beurt';
    for (const c of [...oud.keys()]) if (!k.some(b => b.dataset.c === c)) { oud.delete(c); straks.delete(c); }
    if (!k.some(b => +b.dataset.c === op)) op = 0;
    /* een verse knop mag nog niet schuiven: rekende de browser zijn stijl al uit voor hij een plek had, dan kwam de hand uit de hoek linksboven aanvliegen */
    const vers = k.filter(b => !bekend.has(b)); k.forEach(b => { b.style.cssText = ''; const p = oud.get(b.dataset.c); if (p) zet(b, p); });
    if (nieuw !== stand) { stil = performance.now() + 700; stand = nieuw; if (stand !== 'rust') op = 0; laagte = stand === 'beurt' && !!muis && muis.y < innerHeight * .5 && !(typeof TOETSEN !== 'undefined' && TOETSEN.aan); if (ANI.aan()) traag(); }
    laag.classList.toggle('hand-midden', stand === 'beurt'); laag.classList.toggle('hand-gekozen', stand === 'gekozen'); laag.style.setProperty('--px', laag.offsetWidth / 2 + 9 + 'px');
    /* een kaart die er net bij is ligt meteen op zijn plek, anders komt hij uit de hoek linksboven aangeschoven */
    if (k.length) { reken(k).forEach((q, i) => { if (!oud.has(k[i].dataset.c)) zet(k[i], q); }); vers.forEach(b => { b.style.transition = 'none'; bekend.add(b); }); void k[0].offsetWidth; vers.forEach(b => { b.style.transition = ''; }); leg(); } return true;
  };

  const bouw = la => {
    laag = la; 
    const hand = $$('hand'), kies = c => { if (!hier() || op === c) return; op = c; leg(); }, van = e => { const b = e.target.closest('button[data-c]'); return b ? +b.dataset.c : 0; };
    /* schuiven de kaarten zelf onder een stille muis door, dan wijst niemand iets aan */
    for (const t of ['pointerover', 'pointermove']) hand.addEventListener(t, e => { if (e.pointerType === 'mouse' && performance.now() > stil) kies(van(e)); }, { passive: true }); hand.addEventListener('pointerleave', () => kies(0));
    hand.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) kies(van(e)); }); hand.addEventListener('focusout', () => kies(0));
    const kijk = e => { muis = { y: e.clientY }; if (stand !== 'beurt' || !hier()) return; const laagst = laagte ? e.clientY < innerHeight * .82 && !e.target.closest?.('#hand') : e.clientY < innerHeight * .5; if (laagst !== laagte) { laagte = laagst; leg(); } };
    addEventListener('pointermove', kijk, { passive: true }); addEventListener('pointerdown', kijk, { passive: true });
  };
  /* je speelt met toetsen (toetsen.js): de waaier komt omhoog, ook als je muis nog op het bord ligt */
  const omhoog = () => { if (laag && laagte) { laagte = false; leg(); } };
  return { bouw, na, omhoog, get stand() { return stand; } };
})();
