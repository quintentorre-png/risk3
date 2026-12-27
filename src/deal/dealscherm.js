/* DEALS · hangt het dealscherm met de drie weegschalen (regel.js, teken.js, voorstel.js) aan het echte spel.
   Q (27-12 18:31 en 19:01 UTC): het scherm erachter wordt donker, je sleept symbolen op een weegschaal, de ander mag aannemen,
   negeren of een tegenvoorstel doen, en het kan ook tijdens de beurt van een ander.
   Het dealscherm zelf verandert de stand niet. Dat gebeurt hier, met verwerk() uit politiek.js, en alleen als magDeal() het toelaat.
   Zolang het scherm open is staat het spel stil (verder() wacht); bij sluiten loopt het door.
   Geldt alleen op het speelscherm (TAFEL). De telefoon heeft zijn eigen dealvenster in src/online/. */
const DEALS = (() => {
  let el = null, binnen = null, bod = null, bondBeurt = -1;
  /* online staat een voorstel naast de stand, in de lijst van src/online/bod.js. Zo kan het ook als een ander aan de beurt is:
     alleen het scherm dat aan zet is voert een deal uit. Dat geldt dan ook voor voorstellen aan een computerspeler. */
  const lijst = () => typeof BOD !== 'undefined' && ONLINE.aan;
  const antwoord = st => { if (!bod) return; const b = bod; bod = null; BOD.zeg(b.id, st); };
  const kan = () => typeof TAFEL !== 'undefined' && TAFEL.actief() && typeof WV !== 'undefined' && typeof POL !== 'undefined' && POL
    && typeof S !== 'undefined' && !!S && !!S.pol && !S.einde && S.fase === 'ronde' && mens(scherm);
  const open = () => typeof WV !== 'undefined' && WV.open;
  const mijnBeurt = () => !!S.vraag && S.vraag.p === scherm && S.vraag.t === 'beurt' && !S.g && !S.pol.wacht;
  /* online wordt de stand telkens vervangen, dus een voorstel herken je aan zijn inhoud en niet aan het ding zelf */
  const sleutel = m => m ? JSON.stringify([m.van, m.naar, m.geef, m.vraag, m.straf]) : '';
  const vast = () => { stapelTerug = []; bewaar(); };
  const kaal = m => { const { t, ja, ...v } = m; return v; };
  /* het voorstel van een ander dat openligt krijgt zijn antwoord */
  const los = (v, ja) => { if (!binnen) return; binnen = null; S.pol.wacht = null; verwerk(S, v, ja, null); vast(); };

  const bus = {
    tel: () => false, schaal: () => TAFEL.schaal() || 1, mijnBeurt,
    licht() {}, lichtUit() {}, wijs() {}, kelken() {}, raak: () => undefined,
    /* mag dit voorstel nu weg? Geeft de reden waarom niet, in gewone woorden */
    magSturen(v, D) {
      if (lijst()) return;
      if (D.van === undefined && mens(v.naar)) return `Spreek dit aan tafel af met ${PN[v.naar]}.`;
      if (!magDeal(S, v)) return 'Dit kan nu niet.';
      if (D.van === undefined) { const g = S.pol.gevraagd, n = g && g.b === S.beurt && g.p === scherm ? g.n : 0; if (n >= 3) return 'Je hebt nu al 3 keer iets gevraagd.'; S.pol.gevraagd = { b: S.beurt, n: n + 1, p: scherm }; }
    },
    /* online: het voorstel gaat de lijst in en het antwoord komt later vanzelf in beeld. Geeft een zin terug als het niet kan. */
    stuurEcht(v, D) {
      if (!lijst()) return false;
      const id = D.van !== undefined && bod ? BOD.tegen(bod.id, { geef: v.geef, vraag: v.vraag, tot: v.tot }) : BOD.doe(v);
      const b = id && BOD.alles().find(x => x.id === id);
      /* de lijst laat alleen tekens door die hij kent; komt het voorstel er anders uit dan het erin ging, dan trekken we het in */
      if (!b || b.geef.length !== v.geef.length || b.vraag.length !== v.vraag.length || (v.straf !== undefined) !== (b.straf !== undefined)) { if (b) BOD.zeg(id, 'weg'); return 'Dit teken kan online nog niet.'; }
      bod = null; WV.sluit(); return true;
    },
    /* de computerspeler heeft geantwoord */
    uitslag(v, o, D) {
      if (D.van !== undefined) { if (o.ja) { los(v, true); teken(); } return; }
      if (o.ja) verwerk(S, v, true, o); else if (!o.tegen) verwerk(S, v, false, o);
      vast(); teken();
    },
    neem(a, D) { if (bod) { antwoord('ja'); return; } if (a === 'tegenja') { if (D.uit && D.uit.tegen) { verwerk(S, D.uit.tegen, true, D.uit); vast(); } } else if (binnen) los(kaal(binnen), true); teken(); },
    negeer() { antwoord('nee'); if (binnen) los(kaal(binnen), false); },
    sein(t, q) { const al = alarm(S).find(a => a.q !== scherm); if (!al) return; const z = { p: scherm, rd: S.rd, over: al.q, t, naar: q, waar: true }; S.pol.sein.push(z); zegPol(S, { ...z, van: scherm }); vast(); },
    dicht() { antwoord('nee'); if (binnen) los(kaal(binnen), false); teken(); verder(); }
  };
  const hang = () => { if (el) return; el = document.createElement('div'); el.id = 'deal'; document.getElementById('tafel').append(el); WV.nr = 2; WV.hang(el, bus); el.addEventListener('click', e => { e.stopPropagation(); WV.klik(e); }); /* stop: de lobby luistert op het hele document naar dezelfde data-doe */ };
  /* begin(d): open het dealscherm. d = waar het mee begint (leeg = zelf iets maken). Geeft false als het hier niet kan. */
  const begin = d => { if (!kan() || open()) return false; hang(); WR.zetIk(scherm); clearTimeout(klok); WV.begin(d || {}); return true; };
  /* De Geliefden is gespeeld: de kaart ligt al op de schaal van de ander. Eén keer per beurt vanzelf; daarna kiest de speler in het gewone venster. */
  const bond = () => { if (!kan() || open() || bondBeurt === S.beurt) return false; bondBeurt = S.beurt; if (!begin({ bond: 1 })) return false; WR.leg(WV.D, 'kaart', 'hem'); WV.teken(); return true; };
  /* een computerspeler doet de speler aan dit scherm een voorstel of dreigt */
  const aanbod = () => {
    /* het voorstel dat openligt is ergens anders al beantwoord of vervallen: dan gaat het scherm dicht en loopt het spel door */
    if (open() && (WV.D.bond && WV.D.fase === 'maak' && !(S.vraag && S.vraag.t === 'bond') || binnen && !(S.pol.wacht && sleutel(S.pol.wacht.nu) === sleutel(binnen)) || bod && !BOD.voor(scherm).some(b => b.id === bod.id))) { binnen = bod = null; WV.sluit(); setTimeout(verder, 0); return; }
    if (!kan() || open()) return;
    const tok = (l, n) => l.map((t, i) => ({ ...t, nr: n + i }));
    if (lijst()) { const b = BOD.voor(scherm)[0]; if (b && begin({ van: b.van, mij: tok(b.geef, 900), hem: tok(b.vraag, 950), straf: b.straf, met: b.met, lang: b.tot > S.rd })) bod = b; return; }
    const w = S.pol.wacht, m = w && w.nu; if (!m || !m.geef || w.fase !== 0 || m.naar !== scherm || binnen && sleutel(binnen) === sleutel(m)) return;
    if (begin({ van: m.van, mij: tok(m.geef, 900), hem: tok(m.vraag, 950), straf: m.straf, met: m.met, lang: m.tot > S.rd })) binnen = m; };
  if (typeof BOD !== 'undefined') BOD.bij(() => { if (typeof S !== 'undefined' && S) aanbod(); });
  return { kan, open, begin, bond, aanbod };
})();
