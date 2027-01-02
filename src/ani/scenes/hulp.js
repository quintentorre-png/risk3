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

  /* tekst die even boven een plek zweeft ("−2", "+3") */
  const zweef = (tekst, plek, kleur, o = {}) => {
    const g = BORD.maak(`<text text-anchor="middle" font-family="Kopletter,Alegreya Sans,serif" font-weight="700" font-size="${o.maat || 46}" fill="${kleur}" stroke="#10282c" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${tekst}</text>`, plek[0], plek[1] - 34);
    const tl = gsap.timeline(); if (!g) return tl;
    tl.fromTo(g, { opacity: 0, scale: .5, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .18, ease: 'back.out(3)' })
      .to(g, { y: plek[1] - 84, duration: o.duur || .8, ease: 'power1.out' }, 0)
      .to(g, { opacity: 0, duration: .25 }, (o.duur || .8) - .25).call(() => g.remove());
    return tl;
  };

  /* de rand van een gebied: een lijn in een kleur die één keer rondloopt of oplicht. Hij ligt op de grond, achter legers en gebouwen (GRENS) */
  const rand = (f, kleur, breedte = 10) => {
    const g = GRENS.maak(`<path d="${BORD.vorm(f)}" fill="none" stroke="${kleur}" stroke-width="${breedte}" stroke-linejoin="round" stroke-linecap="round"/>`);
    return g ? g.firstChild : null;
  };
  const vlak = (f, kleur, a = 1) => { const g = GRENS.maak(`<path d="${BORD.vorm(f)}" fill="${kleur}" opacity="${a}" stroke="#0b2d34" stroke-width="6" stroke-linejoin="round"/>`); return g ? g.firstChild : null; };
  const wegMet = el => { if (el && el.parentNode) (el.parentNode.tagName === 'g' ? el.parentNode : el).remove(); };

  /* ---------- een laag voor gewone schermdelen (banieren, kaarten) boven alles ---------- */
  let dom = null;
  const domLaag = () => { if (!dom || !dom.isConnected) { dom = document.createElement('div'); dom.id = 'ani-dom'; dom.setAttribute('aria-hidden', 'true'); (document.fullscreenElement || document.body).appendChild(dom); } return dom; };
  document.addEventListener('fullscreenchange', () => { if (dom) (document.fullscreenElement || document.body).appendChild(dom); });
  const el = (html, klas) => { const d = document.createElement('div'); d.className = klas || ''; d.innerHTML = html; domLaag().appendChild(d); return d; };
  /* het midden van een schermdeel, of van het bord als het er niet is */
  const middenVan = q => { const e = typeof q === 'string' ? document.querySelector(q) : q, r = (e && e.getBoundingClientRect().width ? e : BORD.kaart()).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  /* de mana van een speler: in zijn strookje in de hoek, of op een telefoon in zijn vakje */
  const fiche = p => document.querySelector(`.z-speler[data-p="${p}"] :is(.z-mana, .z-kelk)`) || document.querySelector(`#wie [data-p="${p}"]`);
  /* van een punt op het scherm naar bordmaten: voor schetsen die naast het bord iets moeten raken (een kelk, een zegel) */
  const naarBord = (x, y) => new DOMPoint(x, y).matrixTransform(BORD.kaart().getScreenCTM().inverse());
  const letters = t => [...t].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');

  /* ---------- getekende onderdelen met een inktlijn, zoals in de schetsen die Q koos (ontwerp/animaties) ---------- */
  const INK = '#18121e', LN = `stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"`;
  /* een klap op een plek van het bord: een getekend stofwolkje links en rechts. Geen ster en geen ontploffing (Q, 28-12 20:16 UTC) */
  const klap = (plek, R = 44) => { const P = sch(plek); ANI.stof(P.x, P.y, R * sc() / 40); };
  /* stofwolkjes met een lijntje erom */
  const wolkjes = (plek, n = 6, kleur = '#f0e4c4', k = 1) => {
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1 + i / (n - 1 || 1)), g = BORD.maak(`<circle r="${(7 + i % 3 * 3) * k}" fill="${kleur}" ${LN} stroke-width="${2 * k}"/>`, plek[0], plek[1]); if (!g) return;
      gsap.fromTo(g, { scale: .3, transformOrigin: '50% 50%' }, { x: plek[0] + Math.cos(a) * 46 * k, y: plek[1] + Math.sin(a) * 22 * k, scale: 1.2, opacity: 0, duration: .65, ease: 'power1.out', onComplete: () => g.remove() });
    }
  };
  /* een vlag in de kleur van een speler; de voet staat op de plek */
  const vlag = (p, plek, s = 1) => {
    const g = BORD.maak(`<g transform="scale(${s})"><path d="M0 0V-62" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M0 0V-62" stroke="#f0e4c4" stroke-width="3.5" stroke-linecap="round"/><path class="wap" d="M2-60q14-8 26 0t24 0v26q-12 8-24 0t-26 0z" fill="${BORD.kleur(p)}" ${LN} stroke-width="3.5"/></g>`, plek[0], plek[1]);
    if (g) gsap.to(g.querySelector('.wap'), { skewY: 7, duration: .28, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '0% 50%' });
    return g;
  };
  /* een pijl van a naar b die groeit; ligt in de bovenste laag, dus boven de grenzen */
  const pijl = (a, b, kleur) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, e = [b[0] - ux * 26, b[1] - uy * 26], mx = (a[0] + e[0]) / 2 - uy * L * .12, my = (a[1] + e[1]) / 2 + ux * L * .12 - 18;
    const d = `M${a[0]} ${a[1]}Q${mx} ${my} ${e[0]} ${e[1]}`, hk = Math.atan2(e[1] - my, e[0] - mx) * 180 / Math.PI;
    const g = BORD.maak(`<path class="pl" d="${d}" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round"/><path class="pl" d="${d}" fill="none" stroke="${kleur}" stroke-width="12" stroke-linecap="round"/><g class="punt" transform="translate(${e[0]} ${e[1]}) rotate(${hk})"><path d="M-6-24L34 0L-6 24Z" fill="${kleur}" ${LN} stroke-width="5"/></g>`);
    const tl = gsap.timeline(); if (!g) return tl;
    tl.fromTo(g.querySelectorAll('.pl'), { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: .32, ease: 'power2.in' })
      .fromTo(g.querySelector('.punt').firstChild, { scale: 0, transformOrigin: '0% 50%' }, { scale: 1, duration: .16, ease: 'back.out(3)' }, .26);
    tl.g = g; return tl;
  };
  /* ---------- de kaart zoals in de animatielijst: perkament, plaat, naam en Romeins nummer; de rug is donkerblauw met goud ---------- */
  /* de kaarten zijn hele beelden uit assets/kaart/heel/ (nummer-0 gewoon, nummer-1 de upgradekant), gemaakt met tools/kaart_tien.py. Een minor arcana heeft één kant */
  /* p = van wie de kaart is (anders wie er kijkt): een factie heeft van een paar kaarten een eigen variant (regels/facties.js) */
  const wieKijkt = () => typeof scherm === 'number' ? scherm : -1, stand = () => typeof S === 'undefined' ? null : S;
  const kaartNr = (c, p = wieKijkt()) => (eigenKaart(stand(), p, c) ? S.factie[p] + '-' : '') + NR[c];
  const heelPad = (c, up, p) => c === 'rug' || isKlein(c) ? `assets/kaart/arcana/${c}.webp` : `assets/kaart/heel/${kaartNr(c, p)}-${up ? 1 : 0}.webp`, symPad = heelPad;
  const rugPad = p => `assets/kaart/rug/${p ?? (typeof scherm === 'undefined' ? 0 : scherm)}.webp`;
  const kaartSvg = (c, o = {}) => {
    const kop = `<svg class="ani-k" viewBox="-78 -130 156 262" xmlns="http://www.w3.org/2000/svg"><rect x="-72" y="-121" width="144" height="246" rx="9" fill="${INK}" opacity=".55"/>`;
    /* de rug is van de eigenaar van de kaart (Q 28-12 13:56: elke speler een eigen rug), niet van wie kijkt: geef p mee */
    if (o.rug) return kop + `<image decoding="sync" href="${rugPad(o.p)}" x="-72" y="-124" width="144" height="247" preserveAspectRatio="none"/></svg>`;
    /* een minor arcana is iets smaller van verhouding: hij staat in het midden van hetzelfde vak. De zwarte lijn zit in het beeld zelf */
    return kop + `<image decoding="sync" href="${heelPad(c, o.goud || o.onder === 'upgrade', o.p)}" x="-72" y="-124" width="144" height="247" preserveAspectRatio="${isKlein(c) ? 'xMidYMid meet' : 'none'}" style="clip-path:inset(0 round 9px)"/></svg>`;
  };

  return { INK, LN, klap, wolkjes, vlag, pijl, kaartSvg, kaartNr, heelPad, symPad, rugPad, NS, sch, sc, sprong, zweef, rand, vlak, wegMet, el, middenVan, naarBord, fiche, letters, domLaag };
})();
