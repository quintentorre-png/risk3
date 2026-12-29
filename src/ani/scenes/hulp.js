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
  /* de plaatjes staan los in assets/kaart/: een nieuw plaatje is alleen het bestand vervangen */
  const PLAAT = { 'De Geliefden': 'geliefden', 'De Wending': 'wending', 'De Bouwmeester': 'kolonisten', 'Het Beloofde Land': 'land', 'De Opmars': 'opmars', 'De Oogst': 'oogst', 'De Heer': 'heer', 'Het Oordeel': 'bom', 'De Volle Kelk': 'kelk', 'De Magiër': 'magier', 'De Herinnering': 'herinnering' };
  const romeins = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n] || String(n);
  /* HEEL: de kaarten zijn hele beelden uit assets/kaart/heel/ (nummer-0 gewoon, nummer-1 de upgradekant; De Magiër heeft er geen).
     Q keurde ze goed op 28-12. Ze worden gemaakt met tools/kaart-stil.cjs; HEEL op false geeft de oude getekende kaart terug. */
  const HEEL = true, heelPad = (c, up) => `assets/kaart/heel/${NR[c]}-${up && ![10, 12].includes(NR[c]) ? 1 : 0}.webp`;
  /* SYM: de kaart met pictogrammen in plaats van tekst (Q keurde ze goed op 28-12 19:18 UTC, na een playtest was lezen te veel werk).
     Zo ligt een kaart overal in het spel; de kaart met tekst zie je als je hem groot bekijkt. Gemaakt met tools/kaart-sym.cjs. */
  const symPad = (c, up) => `assets/kaart/sym/${NR[c]}-${up && ![10, 12].includes(NR[c]) ? 1 : 0}.webp`;
  const rugPad = p => `assets/kaart/rug/${p ?? (typeof scherm === 'undefined' ? 0 : scherm)}.webp`;
  const kaartSvg = (c, o = {}) => {
    const kop = `<svg class="ani-k" viewBox="-78 -130 156 262" xmlns="http://www.w3.org/2000/svg"><rect x="-72" y="-121" width="144" height="246" rx="9" fill="${INK}" opacity=".55"/>`;
    /* de rug is van de eigenaar van de kaart (Q 28-12 13:56: elke speler een eigen rug), niet van wie kijkt: geef p mee */
    if (o.rug) return kop + `<image decoding="sync" href="${rugPad(o.p)}" x="-72" y="-124" width="144" height="247" preserveAspectRatio="none"/></svg>`;
    if (HEEL) { const up = (o.goud || o.onder === 'upgrade') && ![10, 12].includes(NR[c]);
      return kop + `<image decoding="sync" href="${o.tekst ? heelPad(c, up) : symPad(c, up)}" x="-72" y="-124" width="144" height="247" preserveAspectRatio="none" style="clip-path:inset(0 round 9px)"/></svg>`; } /* de zwarte lijn zit in het beeld zelf (tools/kaart_lijn.py) */
    const naam = KAART[c][0], pl = PLAAT[naam], nr = romeins(NR[c]);
    const beeld = pl ? `<image href="assets/kaart/${pl}.webp" x="-63" y="-115" width="126" height="166" preserveAspectRatio="xMidYMid slice"/>`
      : `<rect x="-63" y="-115" width="126" height="166" fill="#2a2338"/><text y="-12" text-anchor="middle" font-family="Kopletter,Alegreya Sans,serif" font-weight="700" font-size="64" fill="#e2b33c">${nr}</text>`;
    return kop + `<rect x="-72" y="-124" width="144" height="247" rx="9" fill="${o.goud ? '#f4d98c' : '#efe3c4'}" ${LN} stroke-width="3"/>${beeld}<rect x="-63" y="-115" width="126" height="166" fill="none" ${LN} stroke-width="2.5"/>`
      + `<text y="${o.onder ? 76 : 82}" text-anchor="middle" font-family="Kopletter,Alegreya Sans,serif" font-weight="700" font-size="${naam.length > 13 ? 18 : 22}" fill="${INK}">${naam}</text>`
      + (o.onder ? `<text y="95" text-anchor="middle" font-family="Alegreya Sans,sans-serif" font-weight="700" font-size="11" fill="#5a4a30">${o.onder}</text>` : '')
      + `<text y="${o.onder ? 114 : 107}" text-anchor="middle" font-family="Kopletter,Alegreya Sans,serif" font-size="16" fill="${INK}">${nr}</text></svg>`;
  };

  return { INK, LN, klap, wolkjes, vlag, pijl, kaartSvg, HEEL, heelPad, symPad, rugPad, NS, sch, sc, sprong, zweef, rand, vlak, wegMet, el, middenVan, naarBord, fiche, letters, domLaag };
})();
