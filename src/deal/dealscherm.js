/* DEALS · hangt het dealscherm (de ontmoeting: regel.js, dingen.js, pop.js, voorstel.js) aan het echte spel.
   Het dealscherm zelf verandert de stand niet. Dat gebeurt hier, met verwerk() uit politiek.js, en alleen als magDeal() het toelaat.
   Zolang het scherm open is staat het spel stil (verder() wacht, zie houdt()); bij sluiten loopt het door, en dan pas speelt de regie Akkoord.
   Je kunt met drie soorten spelers praten:
   - een computerspeler antwoordt meteen; zijn poppetje laat al zien wat hij ervan vindt terwijl je kiest;
   - een ander mens aan hetzelfde scherm: het venster vraagt het hem, en hij tikt zelf Goed of Nee;
   - een ander mens in een kamer: het voorstel gaat via BOD (src/online/bod.js) en ligt bij hem als een brief met zegellak, die hij opent als het hem uitkomt.
     Hoe hij erover denkt raden we niet. Het spel loopt intussen door, ook als jij het venster openhebt, en het kan ook in de beurt van een ander.
   Op een telefoon in een kamer is het hetzelfde venster, maar staand. */
const DEALS = (() => {
  let el = null, binnen = null, brief = null, bondAl = false, keren = { b: -1, n: 0 }, stand = '', gezien;
  const tel = () => document.body.classList.contains('telefoon');
  const kan = () => typeof TAFEL !== 'undefined' && (TAFEL.actief() || tel()) && !(ONLINE.aan && (ONLINE.lobby || ONLINE.plek() < 0)) && typeof WV !== 'undefined' && typeof POL !== 'undefined' && POL
    && typeof S !== 'undefined' && !!S && !!S.pol && !S.einde && S.fase === 'ronde' && mens(scherm);
  const open = () => typeof WV !== 'undefined' && WV.open;
  const mijnBeurt = () => !!S.vraag && S.vraag.p === scherm && S.vraag.t === 'beurt' && !S.g && !S.pol.wacht;
  /* de stand van vlak voor de afspraak: bij het sluiten van het venster laat de regie zien wat er sindsdien veranderde (Akkoord, een zwaard, een kaart die overgaat) */
  let voor = null; const onthoud = () => { voor = ANI.aan() ? { S, O: JSON.parse(JSON.stringify(S)) } : null; };
  const vast = () => { stapelTerug = []; bewaar(); };
  const kaal = m => { const { t, ja, ...v } = m; return v; };
  /* het voorstel van een ander dat openligt krijgt zijn antwoord */
  const los = (v, ja) => { if (!binnen) return; const w = S.pol.wacht, m = w && w.nu, zelfde = m && JSON.stringify(m) === JSON.stringify(binnen); binnen = null; if (!zelfde) return;   // is er intussen al geantwoord, dan niet nog eens
    if (ja) onthoud(); S.pol.wacht = null; verwerk(S, v, ja, null); vast(); };

  const bus = {
    tel, mijnBeurt,
    /* mag dit voorstel nu weg? Geeft de reden waarom niet, in gewone woorden */
    magSturen(v, D) {
      if (!magDeal(S, v)) return 'Dit kan nu niet.';
      if (D.van === undefined) { if (keren.b !== S.beurt) keren = { b: S.beurt, n: 0 }; if (keren.n >= 3) return 'Je hebt nu al 3 keer iets gevraagd.'; keren.n++; }
    },
    /* in een kamer: een tegenvoorstel op een brief, of een voorstel dat niet hier en nu wordt beslist, gaat als brief naar de ander.
       Alleen een computerspeler in je eigen beurt antwoordt meteen. De Geliefden wacht wel op het antwoord. */
    stuurEcht(v, D) {
      if (!ONLINE.aan) return false;
      if (brief) { const id = brief; brief = null; BOD.tegen(id, { geef: v.vraag, vraag: v.geef, tot: v.tot }); ONLINE.meld(`Je tegenvoorstel is naar ${PN[v.van]}.`); WV.sluit(); return true; }
      if (D.van !== undefined) { if (!ONLINE.echt(D.van)) return false; const w = D.van; los(kaal(binnen), false); BOD.doe({ van: scherm, naar: w, geef: v.vraag, vraag: v.geef, tot: v.tot }); WV.sluit(); return true; }
      if (D.bond && ONLINE.echt(v.naar)) { S.pol.wacht = { rij: [], nu: { t: v.straf === undefined ? 'deal' : 'dreig', ...v }, fase: 0 }; vast(); WV.sluit(); return true; }
      if (!ONLINE.echt(v.naar) && mijnBeurt() || D.bond) return false;
      BOD.doe(v); ONLINE.meld(`Je voorstel is naar ${PN[v.naar]}.`); WV.sluit(); return true;
    },
    /* de ander heeft geantwoord. Het scherm wordt pas bij sluiten opnieuw getekend (dicht): dan is het venster weg en speelt Akkoord */
    uitslag(v, o, D) {
      if (D.van !== undefined) { if (o.ja) los(v, true); return; }
      if (o.ja || v.straf !== undefined && !o.tegen) onthoud();
      if (o.ja) verwerk(S, v, true, o); else if (!o.tegen) verwerk(S, v, false, o);
      vast();
    },
    neem(a, D) { if (brief) { const id = brief; brief = null; BOD.zeg(id, 'ja'); return; } if (a === 'tegenja') { if (D.uit && D.uit.tegen) { onthoud(); verwerk(S, D.uit.tegen, true, D.uit); vast(); } } else if (binnen) los(kaal(binnen), true); },
    negeer() { if (brief) { const id = brief; brief = null; BOD.zeg(id, 'nee'); return; } if (binnen) los(kaal(binnen), false); },
    dicht() { brief = null; if (binnen) los(kaal(binnen), false); const w = voor; voor = null; if (w && w.S === S) naAni(w.O, { t: 'x', p: scherm }, {}); else { teken(); verder(); } }
  };
  const hang = () => { if (el) return; el = document.createElement('div'); el.id = 'deal'; document.body.append(el); WV.hang(el, bus); el.addEventListener('click', e => { e.stopPropagation(); WV.klik(e); }); /* stop: de lobby luistert op het hele document naar dezelfde data-doe */ };
  /* begin(d): open het dealscherm. d = waar het mee begint (leeg = zelf iets maken). Geeft false als het hier niet kan. */
  const begin = d => { if (!kan() || open()) return false; hang(); WR.zetIk(scherm); clearTimeout(klok); WV.begin(d); return true; };
  /* De Geliefden is gespeeld: de kaart zit al in wat jij geeft. Eén keer per gespeelde kaart vanzelf; daarna kiest de speler in het gewone venster.
     bondAl gaat weer uit zodra de vraag voorbij is (geenBond), dus ook na Terug en in een nieuw potje. */
  const bond = () => { if (!kan() || open() || bondAl) return false; if (!begin({ bond: 1 })) return false; bondAl = true; return true; };
  const geenBond = () => { bondAl = false; };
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
  /* op een telefoon in een kamer is er geen bord met een melding: zeg daar in woorden wat de ander van je voorstel vond */
  const meldTel = () => { const p = S.pol && S.pol.praat, n = S.pol ? S.pol.nr : 0; if (!p) return; const was = gezien; gezien = n; if (was === undefined || n < was || !tel() || !ONLINE.aan) return; const m = p.filter(x => x.nr > was && (x.t === 'deal' || x.t === 'dreig') && x.van === scherm).pop(); if (m && !open()) ONLINE.meld(`${PN[m.naar]} zegt ${m.ja ? 'ja' : 'nee'} tegen je voorstel.`); };
  /* na elke tekenbeurt van het scherm: de stand kan veranderd zijn terwijl je aan het wegen bent */
  const na = () => { if (typeof S === 'undefined' || !S) { vakje.hidden = true; return; } meldTel(); if (open()) {
      const w = S.pol && S.pol.wacht, weg = WV.D.bond && WV.D.fase === 'maak' && !(S.vraag && S.vraag.t === 'bond') || binnen && WV.D.fase === 'maak' && !(w && JSON.stringify(w.nu) === JSON.stringify(binnen));   // elders al beantwoord of vervallen
      if (weg) binnen = null; if (weg || !kan()) WV.sluit(); else { const n = S.beurt + '/' + (S.vraag ? S.vraag.t + S.vraag.p : ''); if (n !== stand) { stand = n; WR.schoon(); WV.teken(); } } } brieven(); };
  return { kan, open, houdt: () => open() && !ONLINE.aan, begin, bond, geenBond, aanbod, na, brieven };
})();
