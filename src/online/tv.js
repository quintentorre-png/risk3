/* TV · het bord voor iedereen, van niemands kant. Hier valt niets te bedienen en er staat nooit een handkaart op.
   Het is hetzelfde scherm als op de computer (TAFEL en KAARTRAND): het hele bord vult het scherm, met de portretten in de hoeken en middenboven de ronde,
   de missies en wie er aan de beurt is. Dit bestand legt er alleen bij wat je vanaf de bank moet kunnen volgen: een voorstel, een gevecht en het einde,
   op een tafel van 1600 bij 900 die in zijn geheel mee schaalt. */
const TV = (() => {
  const B = 1600, H = 900, vel = document.createElement('div'), extra = document.createElement('div'); vel.id = 'tvlaag'; vel.setAttribute('aria-hidden', 'true'); vel.append(extra); let oud = '';
  const maat = () => { const s = Math.min(innerWidth / B, innerHeight / H), z = document.body.style; for (const [k, v] of [['--ts', s], ['--tx', (innerWidth - B * s) / 2 + 'px'], ['--ty', (innerHeight - H * s) / 2 + 'px']]) z.setProperty(k, v); };
  /* wat er nu gebeurt, groot genoeg voor de bank: een gevecht of een voorstel dat op tafel ligt */
  const gebeurt = () => { const bel = h => `<div class="tv-bel">${h}</div>`, w = S.pol && S.pol.wacht && S.pol.wacht.nu;
    if (w) return w.geef ? '' /* wat er in een deal staat, zien alleen de twee zelf (Q, 28-12 19:36) */ : bel(`<div class="tv-sein">${zinnen(w)}</div>`);
    if (S.g && !SLAGVELD.open) { const g = S.g, x = OBEELD.worp(g); return bel(`<div class="tv-kamp">${[[g.p, g.n], [g.v, S.a[g.naar]]].map(([p, n], i) => `<div>${OBEELD.stuk(p)}<b>${n}</b>${x ? OBEELD.stenen(x.st[i], p, x.vanaf[i]) : ''}</div>`).join('')}</div>`); }
    return ''; };
  const eind = () => { const p = S.einde.p; return `<div class="tv-einde" style="${OBEELD.vak(p)}">${OBEELD.stuk(p, 'ruiter')}<h1>${PN[p]} wint!</h1><p>${WINNAAR.waarom()}</p></div>`; };
  const teken = () => {
    if (!vel.isConnected) document.body.appendChild(vel); maat(); vel.hidden = !S || ONLINE.lobby; if (vel.hidden) return;
    if (REGIE.bezig) return;   // eerst laten zien wat er gebeurt, dan pas de nieuwe getallen
    const h = S.einde ? eind() : gebeurt(); if (h !== oud) { oud = h; extra.innerHTML = h; }
  };
  /* het meedoescherm: de code om te scannen, de kamer en wie er al is */
  const mee = (qr, adres) => { const n = ONLINE.stoel.filter(s => s.id).length; maat(); vel.hidden = true;
    return `<div class="tv-mee"><div class="tv-qr" aria-label="QR-code om mee te doen">${qr}</div><div><h1>Doe mee</h1><p>Richt je camera op de code, of ga naar<br><b>${adres}</b> en vul in</p><strong>${ONLINE.code}</strong><div class="tv-stoelen">${ONLINE.stoel.map((s, p) => `<span class="${s.id && ONLINE.erIs(p) ? '' : 'wacht'}" style="${OBEELD.vak(p)}">${OBEELD.stuk(p, s.id ? 'ruiter' : 'leger')}<b>${s.id ? s.naam || ONLINE.kleur[p] : 'vrij'}</b></span>`).join('')}</div><p class="tv-wacht">${!ONLINE.verbonden ? 'Geen verbinding. Ik blijf het proberen.' : n ? 'Is iedereen er? Begin op een telefoon. Wat vrij blijft, speelt de computer.' : 'Wacht op de eerste speler…'}</p></div></div>`; };
  addEventListener('resize', () => { if (ONLINE.tv) maat(); });
  return { teken, mee };
})();
