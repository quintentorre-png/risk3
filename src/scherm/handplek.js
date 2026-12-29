/* HANDPLEK · waar je kaarten liggen op een laptop, en de knoppen boven Menu (hand-plek-4 in het animatielab, goedgekeurd door Q 28-12 21:49 UTC)
   rust     een ander is aan de beurt, of je doet iets op het bord: kleine hele kaarten linksonder, zodat elk gebied vrij is
   beurt    jij mag een kaart kiezen: een grote waaier in het midden. Gaat je muis naar het bord, dan zakt hij; ga je naar beneden, dan komt hij terug
   gekozen  de kaart die je koos staat groot in het midden met de drie keuzes ernaast (kaartrand.css), de rest ligt weer in rust
   Aanwijzen maakt een kaart alleen groter, vanaf de onderkant; de buren schuiven opzij. Een kaart is altijd echt groot en alleen verkleind te zien, dus nooit wazig.
   Beeld of tekst: één knop kiest wat je op al je kaarten ziet (Q, 28-12 21:32). Op een telefoon op zijn kant blijft de hand zoals hij was (kaartrand.js), de knoppen gelden er wel. */
const HANDPLEK = (() => {
  const $$ = i => document.getElementById(i), BREED = 270; /* breedte van een kaart in tafelmaten voor hij verkleind wordt */
  let laag = null, stand = 'rust', op = 0, laagte = false, oud = new Map(), klok = 0, muis = null, stil = 0, bekend = new WeakSet(), straks = new Map(), wacht = false;
  const l = () => [...$$('hand').querySelectorAll('button[data-c]')], hier = () => KAARTRAND.aan() && !KAARTRAND.smal();
  /* breed = zichtbare breedte, stap = afstand tussen de kaarten, meer = hoeveel groter onder je muis */
  const maat = (n, s, ruim) => {
    const b = laag.offsetWidth, h = laag.offsetHeight, w = s === 'beurt' ? { x: b / 2 - 125, y: h - 6 + (laagte ? 242 : 0), breed: 204, stap: 158, vak: 632, hoek: 2.6, boog: 5, meer: laagte ? 1 : 1.32 } : { x: 0, y: h - 18, breed: 108, stap: 88, vak: ruim || 352, hoek: 0, boog: 0, meer: 1.9 };
    w.stap = n > 1 ? Math.min(w.stap, w.vak / (n - 1)) : 0; if (s !== 'beurt') w.x = 226 + (n - 1) / 2 * w.stap; if (n > 5) w.hoek *= 5 / n; return w;
  };
  const zet = (k, p) => { for (const [n, v] of Object.entries(p)) k.style.setProperty('--h' + n, v); };
  const reken = k => {
    /* de gekozen kaart ligt apart; de andere schuiven in rust aaneen, links van hem */
    const g = stand === 'gekozen' ? k.findIndex(b => b.getAttribute('aria-pressed') === 'true') : -1; if (g < 0) return vak(k);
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
    knoppen(); if (!hier()) return false;
    const v = S.vraag, k = l(), mag = !!$$('hand').dataset.mag && !!v && v.t === 'beurt' && v.p === scherm && !S.einde && !ui.praat && !(S.pol && S.pol.wacht), nieuw = !mag ? 'rust' : k.some(b => b.getAttribute('aria-pressed') === 'true') ? 'gekozen' : 'beurt';
    for (const c of [...oud.keys()]) if (!k.some(b => b.dataset.c === c)) { oud.delete(c); straks.delete(c); }
    if (!k.some(b => +b.dataset.c === op)) op = 0;
    /* een verse knop mag nog niet schuiven: rekende de browser zijn stijl al uit voor hij een plek had, dan kwam de hand uit de hoek linksboven aanvliegen */
    const vers = k.filter(b => !bekend.has(b)); k.forEach(b => { b.style.cssText = ''; const p = oud.get(b.dataset.c); if (p) zet(b, p); });
    if (nieuw !== stand) { stil = performance.now() + 700; stand = nieuw; if (stand !== 'rust') op = 0; laagte = stand === 'beurt' && !!muis && muis.y < innerHeight * .5 && !(typeof TOETSEN !== 'undefined' && TOETSEN.aan); if (ANI.aan()) traag(); }
    laag.classList.toggle('hand-midden', stand === 'beurt'); laag.classList.toggle('hand-gekozen', stand === 'gekozen'); laag.style.setProperty('--px', laag.offsetWidth / 2 + 9 + 'px');
    /* een kaart die er net bij is ligt meteen op zijn plek, anders komt hij uit de hoek linksboven aangeschoven */
    if (k.length) { reken(k).forEach((q, i) => { if (!oud.has(k[i].dataset.c)) zet(k[i], q); }); vers.forEach(b => { b.style.transition = 'none'; bekend.add(b); }); void k[0].offsetWidth; vers.forEach(b => { b.style.transition = ''; }); leg(); } return true;
  };

  /* ---------- de knop boven Menu; geluid staat alleen in het menu (Q, 29-12 01:00) ---------- */
  const tekst = () => !!ANI.inst.kaarttekst;
  const zetTekst = aan => { ANI.inst.kaarttekst = !!aan; ANI.bewaar(); knoppen(); KIJKDOOS.wek(); };
  const knoppen = () => {
    const e = $$('kr-knoppen'); if (!e) return; const t = tekst(), c = +(l()[0] || { dataset: { c: 5 } }).dataset.c, s = [t, c].join(); document.body.classList.toggle('kaarttekst', t); if (e.dataset.s === s) return; e.dataset.s = s;
    const vul = (id, beeld, woord, zegt, uit) => { const k = $$(id); k.innerHTML = `<span class="kr-beeld">${beeld}</span><em>${woord}</em>`; k.setAttribute('aria-label', zegt); k.classList.toggle('uit', !!uit); };
    vul('kr-tekst', `<img class="${t ? '' : 'op'}" src="${SC.symPad(c, false)}" alt=""><img class="${t ? 'op' : ''}" src="${SC.heelPad(c, false)}" alt="">`, t ? 'Tekst.' : 'Beeld.', t ? 'Je kaarten tonen de tekst. Klik voor de plaatjes' : 'Je kaarten tonen de plaatjes. Klik voor de tekst');
  };

  const bouw = la => {
    laag = la; const e = document.createElement('div'); e.id = 'kr-knoppen'; e.innerHTML = '<button type="button" class="kr-knop" id="kr-tekst"></button>'; laag.append(e);
    $$('kr-tekst').addEventListener('click', () => zetTekst(!tekst()));
    const hand = $$('hand'), kies = c => { if (!hier() || op === c) return; op = c; leg(); }, van = e => { const b = e.target.closest('button[data-c]'); return b ? +b.dataset.c : 0; };
    /* schuiven de kaarten zelf onder een stille muis door, dan wijst niemand iets aan */
    for (const t of ['pointerover', 'pointermove']) hand.addEventListener(t, e => { if (e.pointerType === 'mouse' && performance.now() > stil) kies(van(e)); }, { passive: true }); hand.addEventListener('pointerleave', () => kies(0));
    hand.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) kies(van(e)); }); hand.addEventListener('focusout', () => kies(0));
    const kijk = e => { muis = { y: e.clientY }; if (stand !== 'beurt' || !hier()) return; const laagst = laagte ? e.clientY < innerHeight * .82 && !e.target.closest?.('#hand') : e.clientY < innerHeight * .5; if (laagst !== laagte) { laagte = laagst; leg(); } };
    addEventListener('pointermove', kijk, { passive: true }); addEventListener('pointerdown', kijk, { passive: true });
  };
  /* je speelt met toetsen (toetsen.js): de waaier komt omhoog, ook als je muis nog op het bord ligt */
  const omhoog = () => { if (laag && laagte) { laagte = false; leg(); } };
  /* tekst en zetTekst: ook voor de schakelaars bij de knop Bord (Q, 28-12 22:20: alles voor een duidelijk scherm op één plek) */
  return { bouw, na, omhoog, knoppen, tekst, zetTekst, get stand() { return stand; } };
})();
