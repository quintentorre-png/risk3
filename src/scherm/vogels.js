/* VOGELS · af en toe vliegt er een kartonnen vogel over het bord (Q, 28-12 21:51 UTC: de oude getekende vogeltjes eruit, "de nieuwe vogels die soms
   vliegen zijn ook van die cardboard vogels"). Overdag een duif, kraai, ooievaar of zwaluw, in de laatste twee rondes een uil.
   Er is er hooguit een tegelijk, en hij vertrekt alleen als er verder niets gebeurt. Hij zweeft vooral en slaat af en toe een paar keer met zijn vleugels.
   Hij doet niets voor het spel en je kunt hem niet aantikken. Beelden: tools/vogels.py; de uil komt uit het voorstel voor dag en nacht. */
const VOGELS = (() => {
  /* maat op het bord, snelheid (bordmaten per tel), de stand waarin hij zweeft, en per stand: breedte, hoogte en het midden van zijn lijf */
  const SOORT = {
    duif: { m: .26, v: 150, zweef: 1, stand: [[234, 288, 150, 185], [255, 231, 170, 130]] },
    kraai: { m: .28, v: 135, zweef: 0, stand: [[252, 288, 165, 190], [273, 192, 170, 50]] },
    ooievaar: { m: .34, v: 120, zweef: 0, stand: [[273, 264, 150, 172], [297, 180, 160, 45]] },
    zwaluw: { m: .22, v: 210, zweef: 1, stand: [[255, 264, 165, 165], [264, 201, 170, 85]] },
    uil: { m: .33, v: 115, zweef: 0, stand: [[206, 232, 130, 160], [226, 172, 120, 65]] },
  };
  const DAG = ['duif', 'kraai', 'ooievaar', 'zwaluw'], RAND = 90, HOOG = 84;
  const laag = () => '<g id="w-vogels" pointer-events="none"></g>';
  const html = n => { const { m, stand } = SOORT[n]; return `<ellipse rx="${(stand[0][0] * m * .3).toFixed(1)}" ry="4.5" cy="${HOOG}" fill="#18121e" opacity=".2"/><g>${stand.map(([b, h, x, y], i) => `<image href="assets/dier/v-${n}${i}.webp" x="${(-x * m).toFixed(1)}" y="${(-y * m).toFixed(1)}" width="${(b * m).toFixed(1)}" height="${(h * m).toFixed(1)}"/>`).join('')}</g>`; };
  /* de vleugels: twee tot vier slagen, dan weer een paar tellen zweven */
  const slagen = duur => { const l = []; for (let t = .3; t < duur;) { const n = 2 + Math.floor(Math.random() * 3); l.push([t, t + n * .44]); t += n * .44 + 2 + Math.random() * 1.8; } return l; };
  let bezig = null, vorige = '';
  /* laat er een vliegen; geeft de tijdlijn terug, of niets als er al een vliegt */
  const vlieg = (n, kant = Math.random() < .5 ? 1 : -1) => {
    const g = document.querySelector('#kaart #w-vogels'), s = SOORT[n]; if (bezig || !g || !s) return;
    const [B, H] = [KADER[2], KADER[3]], y0 = H * (.12 + Math.random() * .7), y1 = Math.min(H * .85, Math.max(H * .1, y0 + H * (Math.random() - .5) * .5)), bocht = H * (Math.random() - .5) * .22, lang = B + RAND * 2, duur = lang / s.v, sl = slagen(duur);
    g.innerHTML = `<g>${html(n)}</g>`; const e = g.firstChild, lijf = e.lastChild, w = { u: 0 }; let was = -1, hef = 0;
    const plek = u => [kant > 0 ? -RAND + lang * u : B + RAND - lang * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * bocht];
    const zet = () => { const t = w.u * duur, q = sl.find(([a, b]) => t >= a && t < b), st = q ? Math.floor((t - q[0]) / .22) % 2 ? s.zweef : 1 - s.zweef : s.zweef;
      hef += ((q ? -9 : 0) - hef) * .06; const [x, y] = plek(w.u), [xb, yb] = plek(w.u + .004), hoek = Math.atan2(yb - y, Math.abs(xb - x)) * 40 + Math.sin(t * 1.3) * 2;
      if (st !== was) { was = st; [...lijf.children].forEach((im, i) => { im.style.visibility = i === st ? '' : 'hidden'; }); }
      e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); lijf.setAttribute('transform', `translate(0 ${(hef + Math.sin(t * 1.7) * 3).toFixed(1)}) scale(${kant} 1) rotate(${hoek.toFixed(1)})`); };
    zet(); return bezig = gsap.to(w, { u: 1, duration: duur, ease: 'none', onUpdate: zet, onComplete: () => { g.innerHTML = ''; bezig = null; } });
  };
  const kies = () => { const l = NACHT.vuur ? ['uil'] : DAG.filter(n => n !== vorige); return vorige = l[Math.floor(Math.random() * l.length)]; };
  const straks = t => gsap.delayedCall(t, () => { const nu = DIEREN.rust(); if (nu) vlieg(kies()); straks(nu ? (45 + Math.random() * 40) / (NACHT.diep >= .2 ? .4 : 1) /* in de avond en de nacht 0,4 keer zoveel vogels (Q, 28-12) */ : 6); });
  if (typeof WERELD_BORD !== 'undefined') addEventListener('load', () => { for (const n in SOORT) for (const i of [0, 1]) new Image().src = `assets/dier/v-${n}${i}.webp`; straks(20); });
  return { laag, vlieg, SOORT };
})();
