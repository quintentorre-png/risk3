/* DEALS · hangt het dealscherm met de drie weegschalen (regel.js, teken.js, voorstel.js) aan het echte spel.
   Q (27-12 18:31 en 19:01 UTC): het scherm erachter wordt donker, je sleept symbolen op een weegschaal, de ander mag aannemen,
   negeren of een tegenvoorstel doen, en het kan ook tijdens de beurt van een ander.
   Het dealscherm zelf verandert de stand niet. Dat gebeurt hier, met verwerk() uit politiek.js, en alleen als magDeal() het toelaat.
   Zolang het scherm open is staat het spel stil (verder() wacht, zie houdt()); bij sluiten loopt het door.
   In een kamer loopt het spel wel door, en gaat een voorstel buiten je eigen beurt via BOD (src/online/bod.js): het ligt dan
   als een brief met zegellak op het scherm van de ander, die hem opent als het hem uitkomt.
   Op een telefoon ligt hetzelfde scherm in een eigen laag van 390 breed (telefoon.css). */
const DEALS = (() => {
  let el = null, binnen = null, brief = null, bondBeurt = -1, keren = { b: -1, n: 0 }, telVak = null, sc = 1, stand = '';
  const tel = () => document.body.classList.contains('telefoon');
  const kan = () => typeof TAFEL !== 'undefined' && (TAFEL.actief() || tel()) && !(ONLINE.aan && (ONLINE.lobby || ONLINE.plek() < 0)) && typeof WV !== 'undefined' && typeof POL !== 'undefined' && POL
    && typeof S !== 'undefined' && !!S && !!S.pol && !S.einde && S.fase === 'ronde' && mens(scherm);
  const open = () => typeof WV !== 'undefined' && WV.open;
  const mijnBeurt = () => !!S.vraag && S.vraag.p === scherm && S.vraag.t === 'beurt' && !S.g && !S.pol.wacht;
  const vast = () => { stapelTerug = []; bewaar(); };
  const kaal = m => { const { t, ja, ...v } = m; return v; };
  /* het voorstel van een ander dat openligt krijgt zijn antwoord */
  const los = (v, ja) => { if (!binnen) return; const w = S.pol.wacht, m = w && w.nu, zelfde = m && JSON.stringify(m) === JSON.stringify(binnen); binnen = null; if (!zelfde) return;   // is er intussen al geantwoord, dan niet nog eens
    S.pol.wacht = null; verwerk(S, v, ja, null); vast(); };

  const bus = {
    tel, schaal: () => tel() ? sc : TAFEL.schaal() || 1, mijnBeurt,
    licht() {}, lichtUit() {}, wijs() {}, kelken() {}, raak: () => undefined,
    /* gaat het voorstel van een ander over een gebied, dan staat eronder een stukje bord met dat gebied licht en zijn naam erbij */
    waar(D) { const l = [...new Set([...D.mij, ...D.hem].map(t => t.f).concat(D.straf).filter(f => f !== undefined))]; if (!l.length || D.fase !== 'maak') return ''; const w = tel() ? 356 : 560, h = tel() ? 190 : 230;
      return `<div class="dealwaar">${WT.kaart('dealwaar', WT.passend(l, w, h, 760), l).replace('<svg', `<svg style="width:${w}px;height:${h}px"`)}<p>${l.map(naam).join(' en ')}</p></div>`; },
    /* mag dit voorstel nu weg? Geeft de reden waarom niet, in gewone woorden */
    magSturen(v, D) {
      if (D.van === undefined) {
        if (mens(v.naar) && !(ONLINE.aan && ONLINE.echt(v.naar))) return `Spreek dit aan tafel af met ${PN[v.naar]}.`;
      }
      if (!magDeal(S, v)) return 'Dit kan nu niet.';
      if (D.van === undefined) { if (keren.b !== S.beurt) keren = { b: S.beurt, n: 0 }; if (keren.n >= 3) return 'Je hebt nu al 3 keer iets gevraagd.'; keren.n++; }
    },
    /* in een kamer: een tegenvoorstel op een brief, of een voorstel dat niet hier en nu wordt beslist, gaat als brief naar de ander.
       Alleen een computerspeler in je eigen beurt antwoordt meteen op de weegschaal. De Geliefden wacht wel op het antwoord. */
    stuurEcht(v, D) {
      if (!ONLINE.aan) return false;
      if (brief) { const id = brief; brief = null; BOD.tegen(id, { geef: v.vraag, vraag: v.geef, tot: v.tot }); ONLINE.meld(`Je tegenvoorstel is naar ${PN[v.van]}.`); WV.sluit(); return true; }
      if (D.van !== undefined) { if (!ONLINE.echt(D.van)) return false; const w = D.van; los(kaal(binnen), false); BOD.doe({ van: scherm, naar: w, geef: v.vraag, vraag: v.geef, tot: v.tot }); WV.sluit(); return true; }
      if (D.bond && ONLINE.echt(v.naar)) { S.pol.wacht = { rij: [], nu: { t: v.straf === undefined ? 'deal' : 'dreig', ...v }, fase: 0 }; vast(); WV.sluit(); return true; }
      if (!ONLINE.echt(v.naar) && mijnBeurt() || D.bond) return false;
      BOD.doe(v); ONLINE.meld(`Je voorstel is naar ${PN[v.naar]}.`); WV.sluit(); return true;
    },
    /* de computerspeler heeft geantwoord */
    uitslag(v, o, D) {
      if (D.van !== undefined) { if (o.ja) { los(v, true); teken(); } return; }
      if (o.ja) verwerk(S, v, true, o); else if (!o.tegen) verwerk(S, v, false, o);
      vast(); teken();
    },
    neem(a, D) { if (brief) { const id = brief; brief = null; BOD.zeg(id, 'ja'); return; } if (a === 'tegenja') { if (D.uit && D.uit.tegen) { verwerk(S, D.uit.tegen, true, D.uit); vast(); } } else if (binnen) los(kaal(binnen), true); teken(); },
    negeer() { if (brief) { const id = brief; brief = null; BOD.zeg(id, 'nee'); return; } if (binnen) los(kaal(binnen), false); },
    sein(t, q) { if (ONLINE.aan && !ONLINE.magDoen()) return ONLINE.meld('Een sein geven kan alleen in je eigen beurt.'); const al = alarm(S).find(a => a.q !== scherm); if (!al) return; const z = { p: scherm, rd: S.rd, over: al.q, t, naar: q, waar: true }; S.pol.sein.push(z); zegPol(S, { ...z, van: scherm }); vast(); },
    dicht() { brief = null; if (binnen) los(kaal(binnen), false); teken(); verder(); }
  };
  /* de laag voor de telefoon: 390 breed, minstens 700 hoog, in zijn geheel geschaald */
  const maat = () => { if (!telVak) return; sc = Math.min(innerWidth / 390, innerHeight / 700); telVak.style.cssText = `width:390px;height:${innerHeight / sc}px;transform:translate(${(innerWidth - 390 * sc) / 2}px,0) scale(${sc})`; };
  const hang = () => {
    if (!el) { el = document.createElement('div'); el.id = 'deal'; WV.nr = 2; WV.hang(el, bus); el.addEventListener('click', e => { e.stopPropagation(); WV.klik(e); }); /* stop: de lobby luistert op het hele document naar dezelfde data-doe */ }
    if (tel() && !telVak) { telVak = document.createElement('div'); telVak.id = 'dealtel'; telVak.className = 'dealtel'; document.body.append(telVak); }
    const ouder = tel() ? telVak : document.getElementById('tafel'); if (ouder && el.parentNode !== ouder) ouder.append(el); maat();
    if (typeof DEALIDEE !== 'undefined') DEALIDEE.hang(); /* de knoppen met kant-en-klare deals, src/deal/idee.js */
  };
  addEventListener('resize', maat);
  /* begin(d): open het dealscherm. d = waar het mee begint (leeg = zelf iets maken). Geeft false als het hier niet kan. */
  const begin = d => { if (!kan() || open()) return false; hang(); WR.zetIk(scherm); clearTimeout(klok); WV.begin({ kijk: d && d.naar !== undefined ? d.naar : [0, 1, 2, 3].find(q => q !== scherm), ...d }); return true; };
  /* De Geliefden is gespeeld: de kaart ligt al op de schaal van de ander. Eén keer per beurt vanzelf; daarna kiest de speler in het gewone venster. */
  const bond = () => { if (!kan() || open() || bondBeurt === S.beurt) return false; bondBeurt = S.beurt; if (!begin({ bond: 1 })) return false; WR.leg(WV.D, 'kaart', 'hem'); WV.teken(); return true; };
  /* een computerspeler doet de speler aan dit scherm een voorstel of dreigt */
  const aanbod = () => { if (!kan() || open()) return; const w = S.pol.wacht, m = w && w.nu; if (!m || !m.geef || w.fase !== 0 || m.naar !== scherm || binnen === m) return;
    const tok = (l, n) => l.map((t, i) => ({ ...t, nr: n + i }));
    if (begin({ van: m.van, mij: tok(m.geef, 900), hem: tok(m.vraag, 950), straf: m.straf, met: m.met, lang: m.tot > S.rd })) binnen = m; };

  /* ---------- brieven: voorstellen van anderen die op antwoord wachten ---------- */
  const vakje = document.createElement('div'); vakje.id = 'dealbrieven'; vakje.hidden = true; document.body.append(vakje);
  const brieven = () => {
    const l = kan() && !open() ? BOD.voor(scherm) : [], h = l.map(b => `<button type="button" data-brief="${b.id}" aria-label="${PN[b.van]} ${b.straf === undefined ? 'biedt je een deal' : 'dreigt'}"><img src="assets/deal/lak${b.van}.webp" alt=""><b>${b.straf === undefined ? 'Deal' : 'Dreigt'}</b></button>`).join('');
    vakje.hidden = !h; if (vakje._h !== h) { vakje._h = h; vakje.innerHTML = h; }
    if (brief && !BOD.voor(scherm).some(b => b.id === brief)) { brief = null; WV.sluit(); ONLINE.meld('Dat voorstel is vervallen.'); }
  };
  vakje.addEventListener('click', e => { const k = e.target.closest('[data-brief]'), b = k && BOD.voor(scherm).find(x => x.id === k.dataset.brief); if (!b) return; const tok = (l, n) => l.map((t, i) => ({ ...t, nr: n + i }));
    if (begin({ van: b.van, mij: tok(b.geef, 900), hem: tok(b.vraag, 950), straf: b.straf, met: b.met, lang: b.tot > S.rd })) { brief = b.id; brieven(); } });
  BOD.bij(brieven);
  /* na elke tekenbeurt van het scherm: de stand kan veranderd zijn terwijl je aan het wegen bent */
  const na = () => { if (typeof S === 'undefined' || !S) { vakje.hidden = true; return; } if (open()) { hang();   // na verversen of wisselen van scherm kan de tafel opnieuw gemaakt zijn: dan hoort het venster weer aan de nieuwe
      const w = S.pol && S.pol.wacht, weg = WV.D.bond && WV.D.fase === 'maak' && !(S.vraag && S.vraag.t === 'bond') || binnen && WV.D.fase === 'maak' && !(w && JSON.stringify(w.nu) === JSON.stringify(binnen)) || WV.D.fase === 'sein' && !alarm(S).some(a => a.q !== scherm);   // elders al beantwoord of vervallen, of niemand wint nog bijna
      if (weg) binnen = null; if (weg || !kan()) WV.sluit(); else { const n = S.beurt + '/' + (S.vraag ? S.vraag.t + S.vraag.p : ''); if (n !== stand) { stand = n; WR.schoon(); if (!el.classList.contains('sleept')) WV.teken(); } } } brieven(); };
  return { kan, open, houdt: () => open() && !ONLINE.aan, begin, bond, aanbod, na, brieven };
})();
