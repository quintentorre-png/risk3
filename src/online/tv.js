/* TV · het bord voor iedereen, van niemands kant. Hier valt niets te bedienen en er staat nooit een handkaart op.
   In elke hoek een speler, rechts het perkament met de ronde en de zegels: precies ZIJ, net als op het gewone scherm.
   Wat er in een gevecht of een deal gebeurt staat groot op het perkament. Alles is getekend op een tafel van 1600 bij 900 die in zijn geheel mee schaalt; het echte bord (#kaart) ligt eronder, met al zijn animaties. */
const TV = (() => {
  const B = 1600, H = 900, M = ZIJ.maten(B), BS = M.s, RX = M.r + M.k / 2;
  const vel = document.createElement('div'); vel.id = 'tvlaag'; vel.setAttribute('aria-hidden', 'true'); let oud = '';
  /* het venster: de tafel past er altijd helemaal in, de zee loopt door tot de rand */
  const maat = () => { const s = Math.min(innerWidth / B, innerHeight / H), x = (innerWidth - B * s) / 2, y = (innerHeight - H * s) / 2, z = document.body.style; if (maat.t === [s, x, y].join()) return; maat.t = [s, x, y].join();
    for (const [k, v] of [['--ts', s], ['--tx', x + 'px'], ['--ty', y + 'px'], ['--bx', x - M.vb.x * BS * s + 'px'], ['--by', y - M.vb.y * BS * s + 'px'], ['--bb', (typeof WERELD_BORD !== 'undefined' ? WERELD_BORD.maat[0] : 1635) * BS * s + 'px'], ['--bh', (typeof WERELD_BORD !== 'undefined' ? WERELD_BORD.maat[1] : 1090) * BS * s + 'px']]) z.setProperty(k, v); BORD.leg(); };
  /* op de tv ligt de zee door tot de rand van het scherm, zonder het perkament van het gewone bord */
  const bord = () => { const k = document.getElementById('kaart'); if (!k.querySelector('#w-dyn') || k.querySelector('#w-tvzee')) return; const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'w-tvzee'; g.innerHTML = OBEELD.BORD0; const oudBeeld = k.querySelector('image'); oudBeeld.before(g); };
  const perk = document.createElement('div'), kelken = document.createElement('div'), extra = document.createElement('div');
  kelken.id = 'tv-kelken'; perk.id = 'tv-perkament'; kelken.style.width = M.r + 'px'; perk.style.width = M.k + 3 + 'px'; vel.style.setProperty('--k', M.k + 'px'); const vaan = document.createElement('div'); vaan.id = 'tv-vaandel'; vaan.className = 'vaandelplek'; vel.append(kelken, perk, vaan, extra);
  /* waar een zegel op het scherm ligt, voor de animaties */
  const zegelPlek = i => { const e = perk.querySelector(`.z-zegel[data-i="${i}"]`), r = e && e.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, b: r.width } : null; };
  /* wat er nu gebeurt, groot genoeg voor de bank: een gevecht of een voorstel dat op tafel ligt */
  const gebeurt = () => { const bel = h => `<div class="tv-bel" style="left:${RX}px">${h}</div>`, w = S.pol && S.pol.wacht && S.pol.wacht.nu;
    if (w) { const l = x => (x || []).map(tegel).join(''), eind = w.ja === undefined ? '' : `<span class="ja ${w.ja ? '' : 'nee'}">${w.ja ? '✓' : '✕'}</span>`; if (!w.geef) return bel(`<div class="tv-sein">${zinnen(w)}</div>`);
      return bel(`<div class="tv-deal">${OBEELD.stuk(w.van)}<div>${w.straf === undefined ? l(w.geef) || '<span class="tg leeg">niets</span>' : `<span class="tg">${ic('dreig')}<b>${kort(w.straf)}</b></span>`}</div><em>⇅</em><div>${l(w.vraag) || '<span class="tg leeg">niets</span>'}</div>${OBEELD.stuk(w.naar)}${eind}</div>`); }
    if (S.g && !SLAGVELD.open) { const g = S.g, x = OBEELD.worp(g); return bel(`<div class="tv-kamp">${[[g.p, g.n], [g.v, S.a[g.naar]]].map(([p, n], i) => `<div>${OBEELD.stuk(p)}<b>${n}</b>${x ? OBEELD.stenen(x.st[i], p, x.vanaf[i]) : ''}</div>`).join('')}</div>`); }
    return ''; };
  const eind = () => { const p = S.einde.p; return `<div class="tv-einde" style="${OBEELD.vak(p)}">${OBEELD.stuk(p, 'ruiter')}<h1>${PN[p]} wint!</h1><p>${aantalZegels(S, p)} zegels na ronde ${S.rd}</p></div>`; };
  const teken = () => {
    if (!vel.isConnected) document.body.appendChild(vel); maat(); vel.hidden = !S || ONLINE.lobby; if (vel.hidden) return; bord();
    if (REGIE.bezig) return;   // eerst laten zien wat er gebeurt, dan pas de nieuwe getallen
    ZIJ.kelken(kelken, S); ZIJ.perkament(perk, S); const h = S.einde ? eind() : gebeurt(); if (h !== oud) { oud = h; extra.innerHTML = h; } VAANDEL.bij();
  };
  /* het meedoescherm: de code om te scannen, de kamer en wie er al is */
  const mee = (qr, adres) => { const n = ONLINE.stoel.filter(s => s.id).length; maat(); vel.hidden = true;
    return `<div class="tv-mee"><div class="tv-qr" aria-label="QR-code om mee te doen">${qr}</div><div><h1>Doe mee</h1><p>Richt je camera op de code, of ga naar<br><b>${adres}</b> en vul in</p><strong>${ONLINE.code}</strong><div class="tv-stoelen">${ONLINE.stoel.map((s, p) => `<span class="${s.id && ONLINE.erIs(p) ? '' : 'wacht'}" style="${OBEELD.vak(p)}">${OBEELD.stuk(p, s.id ? 'ruiter' : 'leger')}<b>${s.id ? s.naam || ONLINE.kleur[p] : 'vrij'}</b></span>`).join('')}</div><p class="tv-wacht">${!ONLINE.verbonden ? 'Geen verbinding. Ik blijf het proberen.' : n ? 'Is iedereen er? Begin op een telefoon. Wat vrij blijft, speelt de computer.' : 'Wacht op de eerste speler…'}</p></div></div>`; };
  addEventListener('resize', () => { if (ONLINE.tv) maat(); });
  return { teken, mee, zegelPlek };
})();
