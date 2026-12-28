/* MANAKEUS · bij een kaart mana bijbetalen (Q, 28-12 01:18 UTC: "a is goed", twee kaarten). De gespeelde kaart valt uiteen in twee kaarten,
   zonder en met mana, en je pakt er één. Kun je het niet betalen, dan valt er niets te kiezen en komt dit blad niet.
   Twee soorten momenten: bij het spelen van een kaart (MANAKEUS.speel) en bij doorvallen met De Heer (vraag 'aanval' met een prijs).
   Het blad leest alleen de stand en antwoordt met zeg(). Een nieuw moment is een regel in MOM. */
const MANAKEUS = (() => {
  const blad = document.createElement('div'); blad.id = 'manakeus'; blad.className = 'grootblad'; blad.hidden = true; blad.setAttribute('role', 'dialog'); blad.setAttribute('aria-label', 'Kies met of zonder mana'); document.body.appendChild(blad);
  const $$ = s => blad.querySelector(s);
  let kaart = 0, sleutel = '', doorgaan = '', bezig = false;

  /* ---------- plaatjes ---------- */
  const DROP = '<img src="assets/mana/druppel.webp" alt="">', rug = (p = scherm) => `<img class="mk-rug" src="${SC.rugPad(p)}" alt="">`; /* de rug van wie de kaart trekt */
  const uitsnede = (punten, steden, f, extra = '') => {
    const x = punten.reduce((t, p) => t + p[0], 0) / punten.length, y = punten.reduce((t, p) => t + p[1], 0) / punten.length - 20;
    const nieuw = steden.map((s, i) => { const p = PL[f].s[S.c[f].length + i]; return `<g transform="translate(${p[0]} ${p[1] + 14})">${WERELD.stad(s)}</g>`; }).join('');
    return `<svg viewBox="${x - 125} ${y - 147} 250 294" preserveAspectRatio="xMidYMid slice"><rect x="-3000" y="-3000" width="8000" height="8000" fill="#1b4a73"/>${OBEELD.BORD0}<image href="${BEZIT.beeld(S.o)}" ${BEZIT.MAAT}/>${WERELD.HOOG}${extra}${OBEELD.stukken()}${nieuw}</svg>`; };
  /* een eigen gebied met minstens twee vrije bouwplekken; is dat er niet, dan staan de steden los op de kaart */
  const bouwveld = () => van(S, scherm).filter(f => PL[f].s.length >= S.c[f].length + 2 && plekken(S, f) - S.c[f].length >= 2)[0];
  const steden = l => { const f = bouwveld(); if (f === undefined) return `<div class="mk-los land">${l.map(s => `<img src="assets/stad/${s === 'boer' ? 'boerderij' : 'vesting'}.webp" alt="">`).join('')}</div>`; const n = S.c[f].length; return uitsnede([PL[f].leg, PL[f].s[n], PL[f].s[n + 1]], l, f); };
  const trekkers = ik => `<div class="mk-los ${ik ? 'warm' : 'koel'}"><span>${rug((scherm + 1) % 4)}<i>${[0, 1, 2, 3].filter(q => q !== scherm).map(q => OBEELD.stuk(q)).join('')}</i></span>${ik ? `<span>${rug()}<i>${OBEELD.stuk(scherm)}</i></span>` : ''}</div>`;
  const val = aan => { const f = S.vraag.alleen, d = doelen(S, scherm, f).sort((a, b) => Math.hypot(PL[a].leg[0] - PL[f].leg[0], PL[a].leg[1] - PL[f].leg[1]) - Math.hypot(PL[b].leg[0] - PL[f].leg[0], PL[b].leg[1] - PL[f].leg[1]))[0], [x, y] = PL[d].leg;
    return uitsnede(aan ? [PL[f].leg, PL[d].leg] : [PL[f].leg], [], f, aan ? GRENS.achter(`<path class="mk-doel" d="${T[d].d}"/>`) : '').replace('</svg>', aan ? `<image href="assets/deal/t-aanval.webp" x="${x - 42}" y="${y - 92}" width="84" height="84"/></svg>` : '</svg>'); };
  const oud = () => `<div class="mk-los warm waaier">${kaartKeus(S, { p: scherm, wat: 'terug' }).slice(-3).map(c => `<img class="mk-rug" src="${SC.heelPad(c, plus(S, scherm, c))}" alt="">`).join('')}</div>`;

  /* ---------- de momenten: vraag, prijs, en per kant de naam en het plaatje. a = zonder mana, b = met mana ---------- */
  const MOM = {
    1: { vraag: 'Pak je een kaart terug?', a: ['Nu niet', () => `<div class="mk-los koel plat"><span>${rug()}</span></div>`], b: ['Pak 1 kaart', oud] },
    6: { vraag: 'Bouw je 1 of 2 steden?', a: ['1 stad', () => steden(['boer'])], b: ['2 steden', () => steden(['boer', 'vest'])] },
    8: { vraag: 'Trek jij ook een kaart?', a: ['Jij niet', () => trekkers(false)], b: ['Jij ook', () => trekkers(true)] },
    10: { vraag: 'Val je nog eens aan?', a: ['Stop hier', () => val(false)], b: ['Val weer aan', () => val(true)] } };
  const prijsVan = c => soortKaart(c) === 10 ? S.vraag.prijs : c === 1 ? kost(S, scherm, c, false) : kost(S, scherm, c, true) - kost(S, scherm, c, false);

  /* ---------- wanneer ---------- */
  const mag = () => { const v = typeof S !== 'undefined' && S && !S.einde && S.vraag; return v && mens(v.p) && v.p === scherm && !(S.pol && S.pol.wacht) && !ONLINE.tv ? v : null; };
  /* valt er bij deze kaart iets te kiezen? */
  const wil = c => { const v = mag(); if (!v || v.t !== 'beurt' || !S.hand[v.p].includes(c)) return false; return c === 1 ? kost(S, v.p, 1, false) > 0 && kanEffect(S, v.p, 1, false) : !!MOM[c] && c !== 10 && kanEffect(S, v.p, c, true); };
  const doorSleutel = v => [S.beurt, S.toeval, v.alleen, v.door, S.mana[v.p]].join();
  /* een kaart spelen: geeft true als het blad de keuze overneemt */
  const speel = c => { if (!wil(c)) return false; kaart = c; kijk(); return true; };

  const kijk = () => {
    const v = mag(), door = v && v.t === 'aanval' && v.alleen !== undefined && v.prijs > 0; if (!door) doorgaan = '';
    if (kaart && !wil(kaart)) kaart = 0;
    const c = door && doorgaan !== doorSleutel(v) ? 10 : kaart;
    if (!c || typeof ANI !== 'undefined' && ANI.straks) { if (!bezig) dicht(); return; }
    const sl = [c, S.beurt, S.toeval, S.mana[scherm], S.hand[scherm]].join(); if (sl === sleutel) return; sleutel = sl; open(c);
  };
  const dicht = () => { if (blad.hidden) return; gsap.killTweensOf(blad.querySelectorAll('*')); blad.hidden = true; blad.innerHTML = ''; sleutel = ''; };

  /* ---------- tekenen ---------- */
  const open = c => {
    const m = MOM[c], n = prijsVan(c), rijk = S.mana[scherm], kant = (k, [naam, beeld], prijs) => `<button type="button" class="mk-keus ${k}" data-k="${k}"><span class="mk-veld">${beeld()}</span><b>${naam}.</b><span class="mk-prijs">${prijs}</span></button>`;
    blad.hidden = false;
    blad.innerHTML = `<header><small>${KAART[c][0]}</small><h2>${m.vraag}</h2></header><div class="mk-paar">${kant('a', m.a, '0 mana')}<em>of</em>${kant('b', m.b, `<i>${DROP.repeat(n)}</i>${n} mana`)}</div>
      <div class="mk-beurs"><b>Jouw mana</b>${rijk > 12 ? `<strong>${rijk}</strong>` : ''}<span>${Array.from({ length: Math.min(12, rijk) }, (_, i, t) => `<i class="${i >= Math.min(12, rijk) - n ? 'weg' : ''}">${DROP}</i>`).join('')}</span></div>
      ${c === 1 || c === 10 ? '' : '<button type="button" class="g-knop mk-terug" data-k="terug">Terug</button>'}<img class="mk-start" src="${SC.heelPad(c, plus(S, scherm, c))}" alt="">`;
    const start = $$('.mk-start'), paar = [$$('.a'), $$('.b')], rest = [$$('header'), $$('em'), $$('.mk-beurs'), $$('.mk-terug')].filter(Boolean);
    if (ANI.RM) { start.remove(); return; }
    /* de kaart komt op, klapt dicht en gaat als twee kaarten weer open */
    const mid = innerWidth / 2, wijd = b => { const r = b.getBoundingClientRect(); return mid - r.left - r.width / 2; };
    gsap.timeline().from(blad, { opacity: 0, duration: .15, clearProps: 'opacity' }).set([...paar, ...rest], { opacity: 0 }, 0).from(start, { y: innerHeight * .8, duration: .32, ease: 'back.out(1.1)' }, 0).to(start, { rotationY: 90, duration: .14, ease: 'power1.in' }, .6).call(() => start.remove())
      .set(paar, { opacity: 1 }).from(paar, { x: (i, b) => wijd(b), rotationY: -90, duration: .42, ease: 'back.out(1.3)', clearProps: 'all' }).to(rest, { opacity: 1, duration: .25, clearProps: 'all' }, '<.12');
  };

  /* ---------- kiezen ---------- */
  const doe = k => {
    const c = kaart || 10; kaart = 0;
    if (c === 10) { if (k === 'b') { doorgaan = doorSleutel(S.vraag); leeg(); dicht(); teken(); } else { dicht(); zeg({}); } return; }
    dicht(); if (k === 'terug' || c === 1 && k === 'a') { leeg(); teken(); return; }
    zeg({ k: 'effect', c, ...(k === 'b' && c !== 1 ? { sterk: true } : {}) });
  };
  const kies = async k => {
    if (bezig) return; if (k === 'terug' || ANI.RM) { doe(k); return; }
    bezig = true; const sl = sleutel, w = $$('.' + k), v = $$(k === 'b' ? '.a' : '.b'), r = w.getBoundingClientRect(), x = innerWidth / 2 - r.left - r.width / 2, tl = gsap.timeline();
    tl.to(v, { y: innerHeight, rotation: k === 'b' ? -14 : 14, duration: .32, ease: 'power2.in' }, 0).to([$$('em'), $$('header'), $$('.mk-terug')].filter(Boolean), { opacity: 0, duration: .15 }, 0);
    if (k === 'b') blad.querySelectorAll('.mk-beurs .weg').forEach((e, i) => { const q = e.getBoundingClientRect(); tl.to(e, { x: r.left + r.width / 2 - q.left - q.width / 2, y: r.top + r.height * .4 - q.top - q.height / 2, scale: 2, duration: .34, ease: 'power2.inOut' }, i * .07).to(e, { opacity: 0, scale: 3, duration: .12 }, .34 + i * .07); });
    tl.to(w, { x, scale: 1.1, duration: .3, ease: 'back.out(1.6)' }, k === 'b' ? .4 : .12).to({}, { duration: .15 });
    await ANI.veilig(tl.then(), 1400); bezig = false;
    if (sleutel === sl && !blad.hidden) { const v2 = mag(); if (v2 && (kaart ? wil(kaart) : v2.t === 'aanval' && v2.prijs > 0)) { doe(k); return; } } dicht(); kijk(); // de stand kan online intussen veranderd zijn
  };
  blad.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) kies(b.dataset.k); });
  addEventListener('keydown', e => { if (blad.hidden || bezig || e.key !== 'Escape' || !kaart) return; e.preventDefault(); doe('terug'); });
  return { teken: kijk, speel, wil, get open() { return !blad.hidden; } };
})();
