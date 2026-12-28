/* MANAKEUS · bij een kaart mana bijbetalen (Q, 28-12 01:18 UTC: "a is goed", twee kaarten). De gespeelde kaart valt uiteen in twee kaarten,
   zonder en met mana, en je pakt er één. Sinds 28-12 22:13 UTC (mana-4) vult de tekening van de kaart zelf beide kaarten. Kun je het niet betalen, dan valt er niets te kiezen en komt dit blad niet.
   Twee soorten momenten: bij het spelen van een kaart (MANAKEUS.speel) en bij doorvallen met De Heer (vraag 'aanval' met een prijs).
   Het blad leest alleen de stand en antwoordt met zeg(). Een nieuw moment is een regel in MOM. */
const MANAKEUS = (() => {
  const blad = document.createElement('div'); blad.id = 'manakeus'; blad.className = 'grootblad'; blad.hidden = true; blad.setAttribute('role', 'dialog'); blad.setAttribute('aria-label', 'Kies met of zonder mana'); document.body.appendChild(blad);
  const $$ = s => blad.querySelector(s);
  let kaart = 0, sleutel = '', doorgaan = '', bezig = false;

  /* ---------- plaatjes: de tekening van de gespeelde kaart vult beide kaarten, met daarvoor de stukken waar het om gaat ---------- */
  const DROP = '<img src="assets/mana/druppel.webp" alt="">', beeld = (src, k = '') => `<img class="${k}" src="${src}" alt="">`;
  const paar = (kant, html) => `<span class="mk-stuk ${kant}">${html}</span>`, pop = (p, r) => beeld(`assets/gevecht/${r ? 'ruiter' : 'leger'}${p < 0 ? 'b' : p}.webp`, 'mk-pop'), stad = s => beeld(`assets/stad/${s}.webp`, 'mk-stad');
  const trekt = (kant, p) => paar(kant, beeld(SC.rugPad(p), 'mk-rug') + pop(p)), ander = () => trekt('r', (scherm + 1) % 4);
  const doel = () => { const f = S.vraag.alleen; return S.o[doelen(S, scherm, f).sort((a, b) => Math.hypot(PL[a].leg[0] - PL[f].leg[0], PL[a].leg[1] - PL[f].leg[1]) - Math.hypot(PL[b].leg[0] - PL[f].leg[0], PL[b].leg[1] - PL[f].leg[1]))[0]] ?? -1; };
  const oud = () => paar('waaier', kaartKeus(S, { p: scherm, wat: 'terug' }).slice(-3).map(c => beeld(SC.heelPad(c, plus(S, scherm, c)))).join(''));

  /* ---------- de momenten: vraag, prijs, en per kant de naam en de stukken. a = zonder mana, b = met mana ---------- */
  const MOM = {
    1: { vraag: 'Pak je een kaart terug?', a: ['Nu niet', () => paar('l', pop(scherm))], b: ['Pak een kaart', oud] },
    6: { vraag: 'Bouw je een of twee steden?', a: ['Een stad', () => paar('l', stad('vesting'))], b: ['Twee steden', () => paar('l', stad('vesting')) + paar('r', stad('schutterstoren'))] },
    8: { vraag: 'Trek jij ook een kaart?', a: ['Jij niet', ander], b: ['Jij ook', () => trekt('l', scherm) + ander()] },
    10: { vraag: 'Val je nog eens aan?', a: ['Stop hier', () => paar('l', pop(scherm))], b: ['Nog eens', () => paar('l', pop(scherm, true)) + paar('r om', pop(doel()))] } };
  const PRENT = { 1: 'herinnering', 6: 'kolonisten', 8: 'geliefden', 10: 'heer' }, woord = t => HUIS.woord(t.toUpperCase());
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
  /* waar jouw mana op dit scherm staat: in je eigen hoek. Is die er niet (telefoon), dan staat hij onder de kaarten */
  const beurs = () => { const e = document.querySelector(`.z-speler[data-p="${scherm}"] .z-mana`), r = e && e.getBoundingClientRect(); return r && r.width ? r : null; };
  const open = c => {
    const m = MOM[c], n = prijsVan(c), rijk = S.mana[scherm], kant = (k, [naam, stukken], prijs) => `<button type="button" class="mk-keus ${k} m${c}" data-k="${k}" aria-label="${naam}, ${k === 'b' ? n : 0} mana"><span class="mk-veld"><img class="mk-prent" src="assets/kaart/${PRENT[c]}.webp" alt="">${stukken()}</span><b>${woord(naam)}</b><span class="mk-prijs">${prijs}</span></button>`;
    blad.hidden = false;
    blad.innerHTML = `<h2 class="naamband" aria-label="${m.vraag}">${woord(m.vraag)}</h2><div class="mk-paar">${kant('a', m.a, woord('gratis'))}${kant('b', m.b, `<i>${DROP}</i>`.repeat(n))}</div>
      ${beurs() ? '' : `<div class="mk-beurs"><b>Jouw mana</b><strong>${rijk}</strong>${DROP}</div>`}${c === 1 || c === 10 ? '' : '<button type="button" class="g-knop mk-terug" data-k="terug">Terug</button>'}`;
    if (ANI.RM) return;
    /* de kaart komt op en gaat als twee kaarten uit elkaar; daarna komen de stukken omhoog */
    const twee = [$$('.a'), $$('.b')], mid = innerWidth / 2, wijd = b => { const r = b.getBoundingClientRect(); return mid - r.left - r.width / 2; }, rest = [$$('.mk-beurs'), $$('.mk-terug')].filter(Boolean);
    const tl = gsap.timeline().from(blad, { opacity: 0, duration: .15, clearProps: 'opacity' }).from(twee, { y: innerHeight, duration: .42, ease: 'back.out(1.1)' }, 0).from(twee, { x: (i, b) => wijd(b), rotation: 0, duration: .42, ease: 'back.out(1.5)', clearProps: 'transform' }, .45).from($$('h2'), { y: -innerHeight * .2, duration: .35, ease: 'back.out(1.4)', clearProps: 'transform' }, .7);
    twee.forEach((k, i) => tl.from(k.querySelectorAll('.mk-stuk'), { yPercent: 120, duration: .38, stagger: .12, ease: 'back.out(1.6)', clearProps: 'transform' }, .8 + i * .1)); if (rest.length) tl.from(rest, { opacity: 0, duration: .25, clearProps: 'opacity' }, .8);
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
    /* betalen: de druppels springen uit je eigen kaart naar de lege plekken. Dan valt de andere kaart weg en komt de gekozen naar het midden */
    let t = 0; gsap.killTweensOf(blad.querySelectorAll('*')); gsap.set([w, v], { clearProps: 'x,y' });
    if (k === 'b') { const h = beurs() || $$('.mk-beurs').getBoundingClientRect(); [...w.querySelectorAll('.mk-prijs i')].forEach((g, i) => { const q = g.getBoundingClientRect(), d = document.createElement('span'), op = i * .16; d.className = 'mk-drup'; d.innerHTML = DROP; d.style.cssText = `left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px`; blad.append(d);
      tl.fromTo(d, { x: h.left + h.width / 2 - q.left - q.width / 2, scale: .6, opacity: 1 }, { x: 0, scale: 1, duration: .45, ease: 'power1.inOut' }, op).fromTo(d, { y: h.top + h.height / 2 - q.top - q.height / 2 }, { y: 0, duration: .45, ease: 'back.in(1.2)' }, op)
        .call(() => { d.remove(); g.classList.add('vol'); }, null, op + .45).fromTo(g, { scale: 1.5 }, { scale: 1, duration: .2, ease: 'back.out(2)', immediateRender: false }, op + .45); t = op + .55; }); }
    tl.to(v, { y: innerHeight, rotation: k === 'b' ? -14 : 14, duration: .32, ease: 'power2.in' }, t).to([$$('h2'), $$('.mk-terug'), $$('.mk-beurs')].filter(Boolean), { opacity: 0, duration: .15 }, t)
      .to(w, { x, scale: 1.1, duration: .3, ease: 'back.out(1.6)' }, t + .05).to(w.querySelectorAll('.mk-stuk'), { y: -14, duration: .12, yoyo: true, repeat: 1, stagger: .06, ease: 'power1.out' }, t + .3).to({}, { duration: .1 });
    await ANI.veilig(tl.then(), 2200); bezig = false;
    if (sleutel === sl && !blad.hidden) { const v2 = mag(); if (v2 && (kaart ? wil(kaart) : v2.t === 'aanval' && v2.prijs > 0)) { doe(k); return; } } dicht(); kijk(); // de stand kan online intussen veranderd zijn
  };
  blad.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) kies(b.dataset.k); });
  addEventListener('keydown', e => { if (blad.hidden || bezig || e.key !== 'Escape' || !kaart) return; e.preventDefault(); doe('terug'); });
  return { teken: kijk, speel, wil, get open() { return !blad.hidden; } };
})();
