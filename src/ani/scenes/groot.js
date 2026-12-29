/* GROTE AANKONDIGINGEN · het hele scherm in vlakke kleur met de schaduwen van de legers (Q, 28-12 20:15 tot 20:36: zo horen grote momenten).
   Tekst staat nooit los maar op een banier of op de kleur zelf. AANKONDIG is het gereedschap; hier staan twee scènes, het begin (begin.js) gebruikt het ook.
     vel(html, klas)  een vel over het bord, nog onzichtbaar: zet het met tl.set(vel, { visibility: 'visible' }) aan als de scène begint
     sil(p, r, k)     de schaduw van een poppetje (r = 0) of ruiter (r = 1) van speler p, in kleur k
     loop(tl, …)      laat een schaduw waggelend lopen */
const AANKONDIG = (() => {
  const INK = '#18121e', inkt = p => p === 3 ? '#f4ead0' : INK /* op zwart is de inkt papier */, MAAT = [643, 600, 479, 447, 0, 684, 697, 714, 684] /* breedte van elke tekening, ze zijn 911 hoog */;
  const sil = (p, r = 0, k = inkt(p), kl = '') => { const i = r * 5 + p, u = `url(assets/groot/leger${i}.webp)`; return `<span class="gr-sil ${kl}" style="aspect-ratio:${MAAT[i]}/911;-webkit-mask-image:${u};mask-image:${u};background:${k}"></span>`; };
  const woord = (t, kl = '') => `<div class="gr-w ${kl}"><b>${t.toUpperCase()}</b></div>`; /* in de letter van de tarotkaarten (Q, 28-12 23:04 UTC: de letters van HUIS.woord zijn hier "heel lelijk en raar") */
  const vel = (html, klas, k = INK) => {
    const r = BORD.kaart().getBoundingClientRect(), x0 = Math.max(0, r.left), x1 = Math.min(innerWidth, r.right), y0 = Math.max(0, r.top), y1 = Math.min(innerHeight, r.bottom), d = SC.el(html, 'gr ' + klas);
    d.style.cssText = `visibility:hidden;left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px;--w:${x1 - x0}px;--h:${y1 - y0}px;--k:${k}`;
    /* past een regel niet, dan wordt de letter kleiner, nooit smaller */
    d.querySelectorAll('.gr-w b').forEach(b => { const w = b.offsetWidth, m = (x1 - x0) * .93; if (w > m) b.style.fontSize = `${m / w}em`; }); return d;
  };
  /* het hele beeld krijgt een klap: een paar pixels op en neer */
  const klap = (tl, d, op) => tl.to(d, { keyframes: [{ y: 7, duration: .05 }, { y: -4, duration: .06 }, { y: 2, duration: .06 }, { y: 0, duration: .06 }] }, op);
  const loop = (tl, e, x0, x1, duur, stappen, op, hoog = 8) => { const q = { u: 0 }; e.style.transform = `translate(${x0}px,0)`; tl.to(q, { u: 1, duration: duur, ease: 'none', onUpdate: () => { const s = q.u * stappen, b = q.u < 1 ? Math.abs(Math.sin(s * Math.PI)) : 0; e.style.transform = `translate(${x0 + (x1 - x0) * q.u}px,${-b * hoog}px) rotate(${(Math.floor(s) % 2 ? 1 : -1) * b * 3}deg)`; } }, op); };
  /* ben jij dit, op dit scherm? */
  const ikke = p => typeof scherm !== 'undefined' && p === scherm && typeof mens === 'function' && mens(p);
  const beelden = () => [...[0, 1, 2, 3, 5, 6, 7, 8].map(i => `assets/groot/leger${i}.webp`), ...[0, 1, 2, 3].map(i => `assets/groot/lak${i}.webp`), 'assets/groot/burcht.webp', 'assets/titel/strijd.webp' /* de kaart van het begin */, 'assets/titel/vaan.webp', ...[0, 1, 2, 3].map(i => `assets/gevecht/ruiter${i}.webp`) /* de laatste ronde */, 'assets/stuk/schoof.webp' /* De Oogst */];
  return { INK, inkt, sil, woord, vel, klap, loop, ikke, beelden };
})();
(() => {
  const { inkt, sil, woord, vel, klap, loop, ikke } = AANKONDIG, BARBAAR = '#8f9a3f', kleur = p => p >= 0 ? PC[p] : BARBAAR;

  /* DE HOOFDSTAD IS VEROVERD (hs-kleur, goedgekeurd door Q 28-12 21:39 UTC): de burcht als schaduw in de kleur van de oude eigenaar.
     Het nieuwe leger loopt de poort in, en dan springt zijn kleur uit de poort. */
  ANI.scene('hoofdstad', { titel: 'De hoofdstad is veroverd', code: 'hs-kleur', lang: true, versies: {
    A(e) {
      const tl = gsap.timeline(), d = vel(`<div class="gr-vlak"></div><div class="gr-vlak gr-nieuw" style="background:${PC[e.naar]}"></div><span class="gr-burcht"></span><div class="gr-stoet">${[0, 0, 1, 0, 0].map(r => sil(e.naar, r, inkt(e.van))).join('')}</div>${woord('De hoofdstad', 'boven')}${woord('is van ' + (ikke(e.naar) ? 'jou' : PN[e.naar]), 'onder')}`, 'hoofd', kleur(e.van));
      const [v, k] = d.children, b = d.querySelector('.gr-burcht'), l = [...d.querySelectorAll('.gr-stoet .gr-sil')], [n, w] = d.querySelectorAll('.gr-w'), W = d.offsetWidth, H = d.offsetHeight, x0 = d.getBoundingClientRect().left; if (e.ctx) e.ctx.tmp(d);
      gsap.set(b, { backgroundColor: inkt(e.van) }); gsap.set([n, w], { color: inkt(e.van) }); gsap.set(k, { clipPath: 'circle(0px at 50% 62%)' }); gsap.set([n, w], { opacity: 0 });
      tl.set(d, { visibility: 'visible' }, 0).fromTo(v, { clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: .3, ease: 'power3.in' }, 0); klap(tl, d, .3);
      tl.fromTo(b, { yPercent: 112 }, { yPercent: 0, duration: .5, ease: 'back.out(1.2)' }, .25).to(n, { opacity: 1, duration: .3 }, .6);
      l.forEach((q, i) => { const r = q.getBoundingClientRect(), x = r.left - x0; loop(tl, q, -x - r.width, W / 2 - x - r.width / 2, 1.5, 9, .9 + i * .3); tl.to(q, { opacity: 0, duration: .12 }, 2.3 + i * .3); tl.to(b, { keyframes: [{ y: -7, duration: .06 }, { y: 0, duration: .09 }] }, 2.5 + i * .3); });
      tl.set(b, { backgroundColor: inkt(e.naar) }, 4.4).set([n, w], { color: inkt(e.naar) }, 4.4).to(k, { clipPath: `circle(${Math.ceil(Math.hypot(W, H))}px at 50% 62%)`, duration: .6, ease: 'power2.in' }, 4).to(b, { keyframes: [{ scale: 1.09, duration: .12 }, { scale: 1, duration: .3 }] }, 4.1).fromTo(w, { opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1, duration: .24, ease: 'power3.in' }, 4.5); klap(tl, d, 4.76);
      tl.to([n, w], { opacity: 0, duration: .2 }, 6.7).to(b, { yPercent: 115, duration: .35, ease: 'power2.in' }, 6.7).set(v, { display: 'none' }, 6.95).fromTo(k, { clipPath: 'inset(0% 0 0% 0)' }, { clipPath: 'inset(0% 0 100% 0)', duration: .35, ease: 'power3.in', immediateRender: false }, 7);
      return tl.call(() => d.remove(), null, 7.4).add(BUIG(e), 7.2);
    } } });

  /* EEN SPELER IS VERSLAGEN (gr-uit, goedgekeurd door Q 28-12 21:39 UTC): zijn kleur vult het beeld en zijn leger zakt weg. De laatste kijkt om zich heen,
     en de ruiter van wie hem versloeg duwt hem met kleur en al het beeld uit. Viel Het Oordeel, dan is er geen ruiter en zakt ook de laatste weg. */
  ANI.scene('verslagen', { titel: 'Een speler is verslagen', code: 'gr-uit', lang: true, versies: {
    A(e) {
      const tl = gsap.timeline(), { p, door: q } = e, d = vel(`<div class="gr-vlak"></div><div class="gr-rij">${sil(p)}${sil(p)}${sil(p, 0, inkt(p), 'held')}${sil(p)}${sil(p)}</div>${woord(ikke(p) ? 'Jij bent verslagen' : PN[p] + ' is verslagen', 'boven')}${q >= 0 ? `<div class="gr-vlak gr-nieuw" style="background:${PC[q]}"></div>${sil(q, 1, inkt(q), 'jager')}` : ''}`, 'uit', PC[p]);
      const v = d.firstChild, l = [...d.querySelectorAll('.gr-rij .gr-sil')], held = l[2], n = d.querySelector('.gr-w'), k = d.querySelector('.gr-nieuw'), j = d.querySelector('.jager'), W = d.offsetWidth, x0 = d.getBoundingClientRect().left; if (e.ctx) e.ctx.tmp(d);
      n.style.color = inkt(p); const hx = held.getBoundingClientRect().left - x0;
      tl.set(d, { visibility: 'visible' }, 0).fromTo(v, { clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: .3, ease: 'power3.in' }, 0); klap(tl, d, .3);
      l.forEach((s, i) => tl.fromTo(s, { yPercent: 115 }, { yPercent: 0, duration: .4, ease: 'back.out(1.4)' }, .3 + Math.abs(i - 2) * .07)); tl.fromTo(n, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: .24, ease: 'power3.in' }, .85); klap(tl, d, 1.09);
      const zak = (s, op) => tl.to(s, { keyframes: [{ rotation: 6, duration: .1 }, { rotation: -6, duration: .12 }, { rotation: 0, duration: .1 }] }, op).to(s, { yPercent: 118, duration: .34, ease: 'power2.in' }, op + .32);
      [0, 4, 1, 3].forEach((i, t) => zak(l[i], 1.75 + t * .24));
      tl.to(held, { scaleX: -1, duration: .16 }, 3.2).to(held, { scaleX: 1, duration: .16 }, 3.62).to(held, { scaleX: -1, duration: .14 }, 4);
      if (!j) { zak(held, 4.3); tl.to(n, { opacity: 0, duration: .2 }, 5.5).fromTo(v, { clipPath: 'inset(0% 0 0% 0)' }, { clipPath: 'inset(0% 0 100% 0)', duration: .35, ease: 'power3.in', immediateRender: false }, 5.6); return tl.call(() => d.remove(), null, 6); }
      /* de ruiter: hij trekt zijn kleur achter zich aan en neemt de laatste mee */
      const jw = j.offsetWidth, rand = jw * (p === 3 ? .96 : .5), stoot = hx - jw * .82, o = { x: -jw }, zet = () => { const m = o.x, s = m / W * 22, b = Math.abs(Math.sin(s)); j.style.transform = `translate(${m}px,${-b * 14}px) rotate(${Math.sin(s) * 2.5}deg)`; k.style.transform = `translate(${Math.min(0, m + rand - W)}px,0)`; if (m > stoot) held.style.transform = `translate(${m - stoot}px,${-b * 22}px) rotate(${10 + b * 6}deg) scaleX(-1)`; };
      zet(); tl.to(o, { x: W * 1.02, duration: 1.7, ease: 'power1.in', onUpdate: zet }, 4.15).to(n, { opacity: 0, duration: .2 }, 6.5).set(v, { display: 'none' }, 6.5).fromTo(k, { clipPath: 'inset(0 0 0 0%)' }, { clipPath: 'inset(0 0 0 100%)', duration: .4, ease: 'power2.in', immediateRender: false }, 6.55);
      return tl.call(() => d.remove(), null, 7);
    } } });
})();
