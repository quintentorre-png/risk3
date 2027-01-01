/* MANAKEUS · het extra onderaan je kaart (Q, 28-12 01:18 UTC koos de twee kaarten; sinds 1-1-2027 betaal je met 1 minor arcana in plaats van mana).
   De gespeelde kaart valt uiteen in twee kaarten, zonder en met het extra, en je pakt er één. De tekening van de kaart zelf vult ze allebei.
   Het is de vraag 'extra': De Magiër (upgrade nog een kaart), De Bouwmeester en Het Beloofde Land (bouw nog een stad). Zonder minor arcana komt hij niet.
   Het blad leest alleen de stand en antwoordt met zeg(). */
const MANAKEUS = (() => {
  const blad = document.createElement('div'); blad.id = 'manakeus'; blad.className = 'grootblad'; blad.hidden = true; blad.setAttribute('role', 'dialog'); blad.setAttribute('aria-label', 'Leg je een minor arcana af?'); document.body.appendChild(blad);
  const $$ = s => blad.querySelector(s), woord = t => HUIS.woord(t.toUpperCase()); let sleutel = '', bezig = false;
  const beeld = (src, k = '') => `<img class="${k}" src="${src}" alt="">`, paar = (kant, html) => `<span class="mk-stuk ${kant}">${html}</span>`, stad = s => beeld(`assets/stad/${s}.webp`, 'mk-stad');
  const sterk = () => paar('waaier', kaartKeus(S, { p: scherm, wat: 'sterk' }).slice(-3).map(c => beeld(SC.heelPad(c, true))).join(''));
  /* per soort: de vraag, en per kant de naam en de stukken. a = zonder, b = met een minor arcana */
  const MOM = { sterk: { vraag: 'Upgrade je nog een kaart?', a: ['Zo is het goed', () => ''], b: ['Nog een kaart', sterk] }, bouw: { vraag: 'Bouw je nog een stad?', a: ['Zo is het goed', () => ''], b: ['Nog een stad', () => paar('l', stad('vesting')) + paar('r', stad('schutterstoren'))] } };
  const mag = () => { const v = typeof S !== 'undefined' && S && !S.einde && S.vraag; return v && v.t === 'extra' && mens(v.p) && v.p === scherm && !(S.pol && S.pol.wacht) && !ONLINE.tv ? v : null; };
  const munt = () => S.klein[scherm][0], stuk = c => beeld(KLEINHAND.pad(c));

  const teken = () => { const v = mag(); if (!v || typeof ANI !== 'undefined' && ANI.straks) { if (!bezig) dicht(); return; } const sl = [v.kaart, v.wat, S.beurt, S.toeval, S.klein[scherm]].join(); if (sl !== sleutel) { sleutel = sl; open(v); } };
  const dicht = () => { if (blad.hidden) return; gsap.killTweensOf(blad.querySelectorAll('*')); blad.hidden = true; blad.innerHTML = ''; sleutel = ''; };
  const open = v => {
    const m = MOM[v.wat], kant = (k, [naam, stukken], prijs) => `<button type="button" class="mk-keus ${k}" data-k="${k}" aria-label="${naam}${k === 'b' ? ', leg 1 minor arcana af' : ''}"><span class="mk-veld"><img class="mk-prent" src="assets/doos/k${NR[v.kaart]}.webp" alt="">${stukken()}</span><b>${woord(naam)}</b><span class="mk-prijs">${prijs}</span></button>`;
    blad.hidden = false;
    blad.innerHTML = `<h2 class="naamband" aria-label="${m.vraag}">${woord(m.vraag.replace('?', ''))}</h2><div class="mk-paar">${kant('a', m.a, woord('gratis'))}${kant('b', m.b, `<i class="mk-munt">${stuk(munt())}</i>${woord('een minor arcana')}`)}</div>`;
    if (ANI.RM) return;
    /* de kaart komt op en gaat als twee kaarten uit elkaar; daarna komen de stukken omhoog */
    const twee = [$$('.a'), $$('.b')], mid = innerWidth / 2, wijd = b => { const r = b.getBoundingClientRect(); return mid - r.left - r.width / 2; };
    const tl = gsap.timeline().from(blad, { opacity: 0, duration: .15, clearProps: 'opacity' }).from(twee, { y: innerHeight, duration: .42, ease: 'back.out(1.1)' }, 0).from(twee, { x: (i, b) => wijd(b), rotation: 0, duration: .42, ease: 'back.out(1.5)', clearProps: 'transform' }, .45).from($$('h2'), { y: -innerHeight * .2, duration: .35, ease: 'back.out(1.4)', clearProps: 'transform' }, .7);
    twee.forEach((k, i) => { const s = k.querySelectorAll('.mk-stuk'); if (s.length) tl.from(s, { yPercent: 120, duration: .38, stagger: .12, ease: 'back.out(1.6)', clearProps: 'transform' }, .8 + i * .1); });
  };

  const kies = async k => {
    if (bezig) return; const c = munt(), doe = () => zeg(k === 'b' ? { ja: 1, c } : {}); if (ANI.RM) { dicht(); doe(); return; }
    bezig = true; const sl = sleutel, w = $$('.' + k), v = $$(k === 'b' ? '.a' : '.b'), r = w.getBoundingClientRect(), x = innerWidth / 2 - r.left - r.width / 2, tl = gsap.timeline(); let t = 0;
    gsap.killTweensOf(blad.querySelectorAll('*')); gsap.set([w, v], { clearProps: 'x,y' });
    /* betalen: je minor arcana springt uit je hand naar de lege plek op de kaart. Dan valt de andere kaart weg en komt de gekozen naar het midden */
    const h = KLEINHAND.knop(c), hr = h && h.querySelector('img').getBoundingClientRect();
    if (k === 'b' && hr && hr.width) { const g = $$('.mk-munt'), q = g.getBoundingClientRect(), d = document.createElement('span'); d.className = 'mk-drup'; d.innerHTML = stuk(c); d.style.cssText = `left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px`; blad.append(d); h.style.visibility = 'hidden';
      tl.fromTo(d, { x: hr.left + hr.width / 2 - q.left - q.width / 2, scale: hr.width / q.width }, { x: 0, scale: 1, duration: .45, ease: 'power1.inOut' }, 0).fromTo(d, { y: hr.top + hr.height / 2 - q.top - q.height / 2 }, { y: 0, duration: .45, ease: 'back.in(1.2)' }, 0)
        .call(() => { d.remove(); g.classList.add('vol'); }, null, .45).fromTo(g, { scale: 1.5 }, { scale: 1, duration: .2, ease: 'back.out(2)', immediateRender: false }, .45); t = .55; }
    tl.to(v, { y: innerHeight, rotation: k === 'b' ? -14 : 14, duration: .32, ease: 'power2.in' }, t).to($$('h2'), { opacity: 0, duration: .15 }, t).to(w, { x, scale: 1.1, duration: .3, ease: 'back.out(1.6)' }, t + .05).to({}, { duration: .15 });
    await ANI.veilig(tl.then(), 2200); bezig = false; const nog = sleutel === sl && mag(); dicht(); if (nog) doe(); else teken(); // de stand kan online intussen veranderd zijn
  };
  blad.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) kies(b.dataset.k); });
  return { teken, get open() { return !blad.hidden; } };
})();
GROOT.push('extra');
