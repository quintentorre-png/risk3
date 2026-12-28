/* TAFEL · het speelscherm zonder scrollen (Q, 27-12 16:45 UTC: "de kaart is alles wat je ziet").
   Het bord vult het hele venster. In elke hoek staat het strookje van een speler, rechts ligt het perkament met de zegels (ZIJ), je eigen kaarten liggen
   laag over de onderrand en komen omhoog als je ze aanwijst, en de vraag van dit moment staat op een vel rechts.
   Dit bestand verplaatst alleen wat het scherm al tekent en zet er de zijkanten bij. De knoppen doen wat ze altijd deden.
   Slepen (Q koos slD): sleep een kaart naar het raam. Links = aanvallen, midden = spelen, rechts = bewegen.
   Het geldt niet op de tv en de telefoon; die hebben hun eigen scherm (src/online/). */
const TAFEL = (() => {
  const B = document.body, $$ = i => document.getElementById(i);
  const actief = () => B.classList.contains('tafel') && !B.classList.contains('tv') && !B.classList.contains('telefoon');
  const plek = {}, rand = () => KAARTRAND.aan(); // rand: het bord op een tarotkaart, zonder perkament (kaartrand.js)
  let laag = null, kelken, perk, ramen, knoppen, maat = '', schaal = 1, sleep = null, sleepKlaar = 0;
  const maak = (tag, id, ouder) => { const e = document.createElement(tag); e.id = id; ouder.appendChild(e); return e; };

  const bouw = () => {
    if (laag) return;
    laag = maak('div', 'tafel', $$('spel'));
    if (rand()) KAARTRAND.bouw(laag);
    else { kelken = maak('div', 'z-kelken', laag); perk = maak('div', 'z-perkament', laag); maak('div', 't-vaandel', laag).className = 'vaandelplek'; }
    const bericht = maak('div', 't-bericht', laag); bericht.append($$('let'));
    knoppen = maak('div', 't-knoppen', laag);
    ramen = maak('div', 't-ramen', laag); ramen.setAttribute('aria-hidden', 'true');
    /* drie ramen van glas in lood, zoals in het gekozen ontwerp: rood = aanvallen, blauw = spelen, groen = bewegen (Q, 28-12 00:57: het rode en groene raam waren weg) */
    ramen.innerHTML = [['tel/raam-aanval', 'Aanvallen'], ['tafel/raam-breed', 'Spelen'], ['tel/raam-loop', 'Bewegen']].map(([b, w], i) => `<div data-r="${i}"><img src="assets/${b}.webp" alt=""><span>${w}</span></div>`).join('');
    laag.append($$('paneel'), $$('hand'));
    /* een zegel of een naam op het papier aantikken doet hetzelfde als de oude knop */
    laag.addEventListener('click', e => {
      const z = e.target.closest('.z-zegel[data-i]'), n = e.target.closest('.z-naam[data-p]');
      if (rand() && KAARTRAND.tik(e)) return;
      if (z) { const k = $$('zegels').children[+z.dataset.i]; if (k) k.click(); }
      else if (n) {
        /* in je eigen beurt begin je een deal door op de naam van een ander te tikken (Q, 18:07 UTC: het moet vanzelf duidelijk zijn) */
        const q = +n.dataset.p;
        if (rand()) { UITLEG.tik('speler', q); return; } /* op een naam klikken toont zijn kaart; een deal begint bij het kaartje Deal */
        if (q !== scherm && deal(q)) return;
        const k = $$('wie').querySelector(`[data-p="${q}"]`); if (k) k.click();
      }
    });
    const hand = $$('hand');
    hand.addEventListener('pointerdown', pak);
    hand.addEventListener('click', e => { if (performance.now() - sleepKlaar < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
    addEventListener('pointermove', beweeg, { passive: true }); addEventListener('pointerup', laat); addEventListener('pointercancel', laat);
  };
  /* mag je nu een deal voorstellen of dreigen? Dat is zo als het scherm de knop daarvoor laat zien */
  const kanDeal = () => typeof DEALS !== 'undefined' && DEALS.kan() ? !DEALS.open() : !!$$('k-praat') && !ui.praat;

  /* begin een deal, met wie je aantikte of nog met niemand */
  const deal = q => { if (typeof DEALS !== 'undefined' && DEALS.begin()) return true; if (!kanDeal()) return false; leeg(); ui.praat = { soort: 'deal', geef: [], vraag: [], naar: q }; teken(); return true; };

  /* de tafel is 900 hoog en zo breed als het venster toelaat; het bord krijgt het venster dat daarbij hoort */
  const pas = () => {
    if (rand()) { const sl = [innerWidth, innerHeight].join(); if (sl === maat) return; maat = sl; schaal = KAARTRAND.pas(laag); return; }
    let s0 = innerHeight / 900, b = innerWidth / s0; if (b < 1000) { b = 1000; s0 = innerWidth / 1000; }
    const top = Math.max(0, (innerHeight - 900 * s0) / 2), m = ZIJ.maten(b), sl = [innerWidth, innerHeight].join();
    schaal = s0;
    if (sl === maat) return; maat = sl;
    laag.style.width = b + 'px'; laag.style.transform = `translate(0,${top}px) scale(${s0})`;
    laag.style.setProperty('--k', m.k + 'px'); laag.style.setProperty('--mid', m.mid + 'px'); laag.style.setProperty('--r', m.r + 'px');
    const e = m.s * s0;
    if (typeof BORD !== 'undefined' && BORD.thuis) BORD.thuis(m.vb.x, m.vb.y - top / e, innerWidth / e, innerHeight / e);
  };

  const meet = el => el.querySelectorAll('.z-zegel').forEach(z => { const r = z.getBoundingClientRect(); if (r.width) plek[z.dataset.i] = r; });
  /* liggen de zegels naast het bord in plaats van erop? Zo is het hier, en ook als je alleen op een telefoon speelt (alleen.js) */
  const naast = () => actief() || B.classList.contains('half');

  const tekenTafel = () => {
    if (!actief() || typeof S === 'undefined' || !S) return;
    bouw(); pas();
    const v = S.vraag, ik = S.mens && mens(scherm) ? scherm : -1, wacht = typeof POL !== 'undefined' && POL && S.pol && S.pol.wacht;
    if (rand()) KAARTRAND.teken(S, ik); else { ZIJ.kelken(kelken, S, { ik }); ZIJ.perkament(perk, S); }
    /* waar elk zegel nu ligt (voor de animaties) */
    meet(laag);
    /* het woord Menu ligt op de onderste rol van het papier. Geluid en volledig scherm blijven in de kop: die staan in het menu zelf (menublad.js) */
    for (const k of [...document.querySelectorAll('#kop button:not(#geluid,#vol,#labknop)')]) knoppen.append(k);
    /* het vel met de vraag: alleen als er iets te kiezen of te weten valt. Speelt de computer, dan zie je dat aan het vaandel en op het bord. */
    const p = $$('paneel');
    p.hidden = !S.einde && !wacht && (!v || !mens(v.p) || v.p === scherm && GROOT.includes(v.t));
    p.dataset.t = !v || S.einde ? 'einde' : v.t + (ui.praat || wacht ? '-praat' : ui.kaart ? '-kaart' : ui.pas ? '-pas' : '');
    $$('hand').classList.toggle('t-mag', !!$$('hand').dataset.mag);
    $$('hand').classList.toggle('t-laag', opties().length > 0);
    laag.classList.toggle('kan-deal', kanDeal()); if (rand()) KAARTRAND.na(S);
  };

  /* ---------- slepen ---------- */
  const raak = e => [...ramen.children].findIndex(d => { const r = d.getBoundingClientRect(); return e.clientX >= r.left - 8 && e.clientX <= r.right + 8 && e.clientY >= r.top - 30 && e.clientY <= r.bottom + 30; });
  const pak = e => {
    const b = e.target.closest('button[data-c]'), v = typeof S !== 'undefined' && S && S.vraag;
    if (!b || !$$('hand').dataset.mag || !v || v.t !== 'beurt' || ui.praat || KAARTRAND.smal()) return;
    sleep = { b, c: +b.dataset.c, x: e.clientX, y: e.clientY, id: e.pointerId, bezig: false, geest: null };
  };
  const beweeg = e => {
    const s = sleep; if (!s || e.pointerId !== s.id) return;
    if (!s.bezig) {
      if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 14) return;
      /* onder je muis hangt één plaatje van de hele kaart. Niet de lagen uit de hand overnemen: die krijgen hun maat van #hand en worden hier reusachtig (Q, 28-12 21:03) */
      s.bezig = true; const op = s.b.querySelector('.hk'), r = (op || s.b).getBoundingClientRect(), g = s.geest = document.createElement('img');
      g.id = 't-sleep'; g.alt = ''; g.src = SC.heelPad(s.c, s.b.classList.contains('st')); g.style.width = 176 * schaal + 'px'; B.appendChild(g);
      if (ANI.aan() && !ANI.RM) gsap.from(g, { x: r.left + r.width / 2 - e.clientX, y: r.top + r.height / 2 - e.clientY, scale: r.width / (176 * schaal), duration: .16, ease: 'power2.out' });
      s.b.classList.add('t-weg'); ramen.classList.add('aan'); $$('hand').classList.add('hoog'); laag.classList.add('sleept');
    }
    s.geest.style.left = e.clientX + 'px'; s.geest.style.top = e.clientY + 'px';
    const z = raak(e); ramen.dataset.raak = z;
  };
  const laat = e => {
    const s = sleep; if (!s || e.pointerId !== s.id) return; sleep = null;
    if (!s.bezig) return;
    const z = e.type === 'pointerup' ? raak(e) : -1;
    s.geest.remove(); laag.classList.remove('sleept'); gsap.killTweensOf(s.geest); s.b.classList.remove('t-weg'); ramen.classList.remove('aan'); ramen.dataset.raak = -1; $$('hand').classList.remove('hoog');
    sleepKlaar = performance.now();
    if (z < 0) return;
    /* laten vallen = de kaart kiezen en dan de knop die erbij hoort; kan het niet, dan blijft de kaart gekozen en zegt het vel waarom */
    if (ui.kaart !== s.c) { const m = ui.modus; leeg(); ui.modus = m; ui.kaart = s.c; teken(); }
    const k = $$(['k-aanval', 'k-speel', 'k-loop'][z]); if (k && !k.disabled) k.click();
  };

  addEventListener('resize', () => { if (laag) { maat = ''; tekenTafel(); if (typeof BORD !== 'undefined') BORD.leg(); } });
  /* voor de animaties: het midden van zegel i op het scherm, en de plek waar het lag voor het van eigenaar wisselde (eenmalig) */
  const zegelPlek = i => plek[i] ? { x: plek[i].left + plek[i].width / 2, y: plek[i].top + plek[i].height / 2, b: plek[i].width } : null;
  return { deal, kanDeal, teken: tekenTafel, actief, naast, meet, zegelPlek, schaal: () => schaal };
})();
