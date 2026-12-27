/* Bouwstenen die meerdere scènes gebruiken. Alles geeft een GSAP-tijdlijn terug. */
const SC = (() => {
  if (typeof gsap !== 'undefined') gsap.registerPlugin(MotionPathPlugin, DrawSVGPlugin, CustomEase);
  const NS = 'http://www.w3.org/2000/svg';
  const sch = BORD.scherm, sc = () => BORD.schaal();

  /* een los onderdeel springt in een boog van a naar b (kaartmaten) en verdwijnt dan */
  const sprong = (html, a, b, o = {}) => {
    const tl = gsap.timeline(), g = BORD.maak(html, a[0], a[1]); if (!g) return tl;
    const h = o.hoog == null ? Math.max(34, Math.hypot(b[0] - a[0], b[1] - a[1]) * .28) : o.hoog;
    tl.fromTo(g, { opacity: 0, scale: o.van == null ? .6 : o.van }, { opacity: 1, scale: 1, duration: .1, transformOrigin: '50% 50%' }, 0)
      .to(g, { x: b[0], duration: o.duur || .42, ease: 'none' }, 0)
      .to(g, { y: Math.min(a[1], b[1]) - h, duration: (o.duur || .42) / 2, ease: 'power2.out' }, 0)
      .to(g, { y: b[1], duration: (o.duur || .42) / 2, ease: 'power2.in' }, (o.duur || .42) / 2)
      .call(() => { if (o.land) o.land(); if (!o.blijf) g.remove(); });
    tl.g = g; return tl;
  };

  /* een lichtbol die over het doek vliegt, met een staart van vonken */
  const schot = (a, b, kleuren, o = {}) => {
    const p = { t: 0 }, tl = gsap.timeline(); let l = null;
    const boog = o.boog == null ? 46 : o.boog;
    tl.call(() => {
      l = ANI.laag(() => {
        const A = sch(a), B = sch(b), s = sc(), x = ANI.lerp(A.x, B.x, p.t), y = ANI.lerp(A.y, B.y, p.t) - Math.sin(p.t * Math.PI) * boog * s, r = (o.r || 13) * s;
        ANI.gloed(x, y, r * 2.6, kleuren[0], .9); ANI.gloed(x, y, r, '#fff', 1);
        if (Math.random() < .8) ANI.deeltje({ x, y, vx: ANI.rnd(-1, 1), vy: ANI.rnd(-1, 1), life: ANI.rnd(.2, .45), kleur: ANI.kies(kleuren), s: ANI.rnd(2, 4) * s, soort: 'gloed' });
      });
    }).to(p, { t: 1, duration: o.duur || .3, ease: o.ease || 'power2.in' }).call(() => { ANI.weg(l); if (o.raak) o.raak(); });
    return tl;
  };

  /* een klap op een plek van het bord: licht, ring, scherven */
  const inslag = (plek, kleuren, kracht = 1) => {
    const P = sch(plek), s = sc(), o = { t: 0 };
    ANI.burst(P.x, P.y, 14 * kracht, kleuren, 5 * s * kracht, { g: .12, soort: 'vonk', s: 3 * s });
    ANI.burst(P.x, P.y, 8 * kracht, kleuren, 3 * s * kracht, { g: .2, soort: 'brok', spin: .3, s: 5 * s });
    const l = ANI.laag(() => { ANI.schokgolf(P.x, P.y, o.t * 62 * s * kracht, 7 * s, 1 - o.t, .62, kleuren[0]); ANI.gloed(P.x, P.y, (30 + 50 * o.t) * s * kracht, kleuren[1] || kleuren[0], (1 - o.t) * .8); });
    gsap.to(o, { t: 1, duration: .45, ease: 'power2.out', onComplete: () => ANI.weg(l) });
  };

  /* tekst die even boven een plek zweeft ("−2", "+3") */
  const zweef = (tekst, plek, kleur, o = {}) => {
    const g = BORD.maak(`<text text-anchor="middle" font-family="Grenze Gotisch,Alegreya Sans,serif" font-weight="700" font-size="${o.maat || 46}" fill="${kleur}" stroke="#10282c" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${tekst}</text>`, plek[0], plek[1] - 34);
    const tl = gsap.timeline(); if (!g) return tl;
    tl.fromTo(g, { opacity: 0, scale: .5, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .18, ease: 'back.out(3)' })
      .to(g, { y: plek[1] - 84, duration: o.duur || .8, ease: 'power1.out' }, 0)
      .to(g, { opacity: 0, duration: .25 }, (o.duur || .8) - .25).call(() => g.remove());
    return tl;
  };

  /* de rand van een gebied: een lijn in een kleur die één keer rondloopt of oplicht */
  const rand = (f, kleur, breedte = 10) => {
    const g = BORD.maak(`<path d="${BORD.vorm(f)}" fill="none" stroke="${kleur}" stroke-width="${breedte}" stroke-linejoin="round" stroke-linecap="round"/>`);
    return g ? g.firstChild : null;
  };
  const vlak = (f, kleur, a = 1) => { const g = BORD.maak(`<path d="${BORD.vorm(f)}" fill="${kleur}" opacity="${a}" stroke="#0b2d34" stroke-width="6" stroke-linejoin="round"/>`); return g ? g.firstChild : null; };
  const wegMet = el => { if (el && el.parentNode) (el.parentNode.tagName === 'g' ? el.parentNode : el).remove(); };

  /* ---------- een laag voor gewone schermdelen (banieren, kaarten) boven alles ---------- */
  let dom = null;
  const domLaag = () => { if (!dom || !dom.isConnected) { dom = document.createElement('div'); dom.id = 'ani-dom'; dom.setAttribute('aria-hidden', 'true'); (document.fullscreenElement || document.body).appendChild(dom); } return dom; };
  document.addEventListener('fullscreenchange', () => { if (dom) (document.fullscreenElement || document.body).appendChild(dom); });
  const el = (html, klas) => { const d = document.createElement('div'); d.className = klas || ''; d.innerHTML = html; domLaag().appendChild(d); return d; };
  /* het midden van een schermdeel, of van het bord als het er niet is */
  const middenVan = q => { const e = typeof q === 'string' ? document.querySelector(q) : q, r = (e && e.getBoundingClientRect().width ? e : BORD.kaart()).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  const fiche = p => document.querySelector(`#wie [data-p="${p}"]`);
  const letters = t => [...t].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');

  return { NS, sch, sc, sprong, schot, inslag, zweef, rand, vlak, wegMet, el, middenVan, fiche, letters, domLaag };
})();
