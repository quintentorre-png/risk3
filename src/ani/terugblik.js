/* TERUGBLIK · na afloop het hele potje nog eens als oorlog, in ongeveer een minuut (terugblik-oorlog, goedgekeurd door Q op 28-12 21:40 UTC).
   Het bord wordt leeg, FILM tekent de legers erboven, en onderin loopt een balk met de rondes: slepen is spoelen, een tik op het bord is pauze.
   De echte stand verandert niet. Om het bord en de zegels van toen te laten tekenen ligt er heel even een kopie op tafel (alsof). */
const TERUGBLIK = (() => {
  const KOP = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  let nu = null;   // de film die speelt: { N, opruimen }
  const kan = () => { const L = OORLOGSLOG.nu; return !!(L && L.begin && L.begin.rd <= 1 && L.e.length > 8 && (L.e.at(-1) || [])[0] === 'e'); };
  const alsof = N => { const echt = S; try { S = N; WERELD.teken(); if (typeof TAFEL !== 'undefined') TAFEL.teken(); if (typeof ALLEEN !== 'undefined') ALLEEN.teken(); } finally { S = echt; } };
  /* de speler rust: het beeld van toen moet blijven liggen als het spel zelf iets tekent, en een nieuw potje stopt de film */
  const bij = S => { if (!nu) return; if (!S || !S.einde && !nu.lab) stop(); else alsof(nu.N); };
  const stop = () => { if (!nu) return; const f = nu; nu = null; f.opruimen.forEach(g => g()); };
  /* waar het bord op het scherm ligt */
  const vak = () => { const l = document.getElementById('kr-lijst'), a = l && l.getBoundingClientRect(), r = a && a.width ? a : BORD.kaart().getBoundingClientRect(), left = Math.max(0, r.left), top = Math.max(0, r.top); return { left, top, width: Math.min(innerWidth, r.right) - left, height: Math.min(innerHeight, r.bottom) - top }; };

  /* speel(na): na wordt geroepen als de film uit is of weggeklikt */
  const speel = async na => {
    stop(); if (!kan() || !BORD.kaart()) return; WINNAAR.weg(); const L = OORLOGSLOG.nu, N = JSON.parse(JSON.stringify(S)), later = f => ik.opruimen.push(f), ik = nu = { N, opruimen: [], lab: !S.einde }, mag = () => nu === ik;
    const klaar = () => { if (!mag()) return; stop(); if (S) teken(); if (typeof na === 'function') na(); };
    Object.assign(N, { vraag: null, g: null, knal: null, bom: [], a: N.a.map(() => 0), o: N.o.map(() => -1), c: N.c.map(() => []), open: L.begin.open, weg: L.begin.weg, gehaald: L.begin.geh.map(l => [...l]), punten: [0, 0, 0, 0], half: -1, klein: N.klein.map(() => []), rd: 1, pas: N.pas.map(() => false) });
    /* op een staande telefoon past het bord niet in zijn vak: dan zoomt de camera uit tot je het hele bord ziet */
    const th = BORD.thuisVb(), [BB, BH] = WERELD_BORD.maat; BORD.camUit(0); if (document.body.classList.contains('half')) BORD.cam(BB / 2, BH / 2, th.w / BB, 0); later(() => BORD.camUit(0)); document.body.classList.add('tf-aan'); later(() => document.body.classList.remove('tf-aan')); const F = FILM.bouw(L); alsof(N);
    /* twee beelden met de grenzen om en om: het nieuwe staat klaar voor het oude weggaat */
    const onder = BORD.kaart().querySelector('#w-bezit'), G = [0, 1].map(() => { const i = document.createElementNS('http://www.w3.org/2000/svg', 'image'); i.setAttribute('width', WERELD_BORD.maat[0]); i.setAttribute('height', WERELD_BORD.maat[1]); i.setAttribute('pointer-events', 'none'); onder.after(i); return i; }), url = new Map(); let ligt = -1, om = 0, wil = 0;
    const haal = i => { if (i >= F.kaarten.length || i < 0) return null; if (!url.has(i)) url.set(i, FILM.lijnen(F.kaarten[i].o).then(async u => { const b = new Image(); b.src = u; await b.decode().catch(() => 0); return u; })); return url.get(i); };
    const grens = async i => { wil = i; const u = await haal(i); if (wil !== i || ligt === i || !mag()) return; ligt = i; om ^= 1; G[om].setAttribute('href', u); G[om].style.opacity = 1; requestAnimationFrame(() => requestAnimationFrame(() => { if (mag()) G[om ^ 1].style.opacity = 0; })); };
    later(() => { G.forEach(g => g.remove()); url.clear(); });
    /* de balk */
    const balk = SC.el(F.rondes.map((a, i) => `<button type="button" aria-label="Ronde ${i + 1}" style="flex:${(F.rondes[i + 1] || F.einde) - a}"><i></i><b>${KOP[i + 1]}</b></button>`).join('') + '<button type="button" class="tf-uit" aria-label="Terugblik sluiten"><svg viewBox="0 0 24 24"><path d="M6 6 18 18M18 6 6 18" stroke="#f4ead0" stroke-width="4" stroke-linecap="round"/></svg></button>', 'tf-balk'), vakken = [...balk.children].slice(0, -1), uit = balk.lastChild;
    const pauze = SC.el('<svg viewBox="0 0 100 100"><rect x="22" y="14" width="22" height="72" rx="3" fill="#f4ead0" stroke="#18121e" stroke-width="5"/><rect x="56" y="14" width="22" height="72" rx="3" fill="#f4ead0" stroke="#18121e" stroke-width="5"/></svg>', 'tf-stil');
    const leg = () => { const R = vak(), h = Math.max(24, R.height * .034), b = Math.min(R.width * (R.width < 500 ? .8 : .46), 760), q = R.height * .16; balk.style.cssText = `left:${R.left + (R.width - b) / 2}px;top:${R.top + R.height - h * 2}px;width:${b}px;height:${h}px;--h:${h}px`; pauze.style.cssText = `left:${R.left + (R.width - q) / 2}px;top:${R.top + (R.height - q) / 2}px;width:${q}px;height:${q}px`; };
    leg(); addEventListener('resize', leg); later(() => { removeEventListener('resize', leg); balk.remove(); pauze.remove(); });
    const vul = vakken.map(v => v.firstChild), klok = { t: 0 }; let strook = -1, naam = null; const laag = ANI.laag(() => { SCHETSLAAG.opBord(() => FILM.teken(F, klok.t, ANI.ctx)); }); later(() => { ANI.weg(laag); if (naam) naam.remove(); });
    const toon = () => { const t = klok.t; let i = F.kaarten.findLastIndex(k => k.t <= t); if (i !== wil || ligt < 0) grens(Math.max(0, i)); haal(i + 1); haal(i + 2);
      i = F.strook.findLastIndex(s => s.t <= t); if (i !== strook) { const s = F.strook[i]; strook = i; N.gehaald = s.geh; N.punten = s.geh.map(l => l.reduce((n, k) => n + MISSIE[k].p, 0)); N.open = s.open; N.weg = s.weg; N.rd = s.rd; alsof(N); }
      vul.forEach((e, j) => { const a = F.rondes[j], z = F.rondes[j + 1] || F.einde; e.style.transform = `scaleX(${Math.max(0, Math.min(1, (t - a) / (z - a)))})`; });
      if (t >= F.einde + .5 && !naam) { naam = WINST.letters(F.wint); gsap.to(naam.querySelectorAll('span'), { scaleY: 1, opacity: 1, duration: .5, stagger: .08, ease: 'back.out(1.5)' }); } else if (t < F.einde && naam) { naam.remove(); naam = null; } };
    let tw = null; const vanaf = t => { if (tw) tw.kill(); klok.t = t; tw = gsap.to(klok, { t: F.duur, duration: F.duur - t, ease: 'none', onUpdate: toon, onComplete: klaar }); toon(); }; later(() => tw && tw.kill()); ik.film = { F, klok, vanaf };
    const stil = aan => { if (!tw) return; if (aan) tw.pause(); else tw.resume(); pauze.style.opacity = aan ? 1 : 0; };
    let sleept = false; const spring = e => { const i = vakken.findIndex(x => e.clientX <= x.getBoundingClientRect().right), k = i < 0 ? vakken.length - 1 : i, r = vakken[k].getBoundingClientRect(), a = F.rondes[k], z = F.rondes[k + 1] || F.einde; vanaf(a + Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (z - a)); if (sleept) tw.pause(); };
    const op = { pointerdown: e => { if (!tw || uit.contains(e.target)) return; if (balk.contains(e.target)) { e.stopPropagation(); e.preventDefault(); sleept = true; spring(e); } else if (e.target.closest('#kaart,#kr-lijst')) { e.stopPropagation(); stil(!tw.paused()); } },
      pointermove: e => { if (sleept) spring(e); }, pointerup: () => { if (sleept) { sleept = false; stil(false); } }, pointercancel: () => { if (sleept) { sleept = false; stil(false); } },
      keydown: e => { if (e.key === 'Escape') klaar(); else if (e.key === ' ' && tw) { e.preventDefault(); stil(!tw.paused()); } } };
    for (const k in op) addEventListener(k, op[k], true); later(() => { for (const k in op) removeEventListener(k, op[k], true); }); uit.addEventListener('click', klaar);
    await Promise.all([haal(0), FILM.klaar()]); if (mag()) vanaf(0);
  };
  return { kan, speel, stop, bij, get film() { return nu && nu.film; } };
})();
