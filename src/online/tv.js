/* TV · het bord voor iedereen, van niemands kant. Hier valt niets te bedienen en er staat nooit een handkaart op.
   Links en rechts een perkament met elk twee spelers: mana, naam, aantal kaarten en hun zegels. Alles is getekend op een
   tafel van 1600 bij 900 die in zijn geheel mee schaalt; het echte bord (#kaart) ligt eronder, met al zijn animaties. */
const TV = (() => {
  const B = 1600, H = 900, KZ = 232, LX = KZ / 2 - 2, RX = B - KZ / 2 + 2, PLEK = [[LX, 530], [LX, 66], [RX, 66], [RX, 530]], BS = .885, ROM = ['', 'I', 'II', 'III', 'IV', 'V'];
  const vel = document.createElement('div'); vel.id = 'tvlaag'; vel.setAttribute('aria-hidden', 'true'); let oud = '';
  /* het venster: de tafel past er altijd helemaal in, de zee loopt door tot de rand */
  const maat = () => { const s = Math.min(innerWidth / B, innerHeight / H), x = (innerWidth - B * s) / 2, y = (innerHeight - H * s) / 2, z = document.body.style; if (maat.t === [s, x, y].join()) return; maat.t = [s, x, y].join();
    for (const [k, v] of [['--ts', s], ['--tx', x + 'px'], ['--ty', y + 'px'], ['--bx', x + (B / 2 - 699 * BS) * s + 'px'], ['--by', y + 14 * s - 48 * BS * s + 'px'], ['--bb', 1635 * BS * s + 'px'], ['--bh', 1090 * BS * s + 'px']]) z.setProperty(k, v); BORD.leg(); };
  /* op de tv ligt de zee door tot de rand van het scherm, zonder het perkament van het gewone bord */
  const bord = () => { const k = document.getElementById('kaart'); if (!k.querySelector('#w-dyn') || k.querySelector('#w-tvzee')) return; const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'w-tvzee'; g.innerHTML = OBEELD.BORD0; const oudBeeld = k.querySelector('image'); oudBeeld.before(g); };
  const rol = x => `<div class="tv-perk" style="left:${x}px;width:${KZ}px"></div>`;
  const naamMaat = t => Math.min(37, Math.floor(300 / Math.max(6, t.length + 1)));
  const speler = (p, nu) => { const [x, y] = PLEK[p], z = S.zs.slice(0, S.open).filter(k => S.h[k] === p), past = S.rd && S.pas[p] && !S.einde, d = z.length > 3 ? Math.floor(170 / z.length) : 50, plekken = Math.max(3, z.length);
    return `<div class="tv-speler ${nu ? 'nu' : ''} ${past ? 'past' : ''}" style="left:${x - KZ / 2}px;top:${y}px;width:${KZ}px;${OBEELD.vak(p)}">${OBEELD.kelk(S.mana[p], 162)}<div class="tv-naam" style="font-size:${naamMaat(PN[p])}px"><span>${PN[p]}</span><b>${S.hand[p].length}</b><img src="assets/tel/rug.webp" alt=""></div><div class="tv-zegels" style="--d:${d}px">${Array.from({ length: plekken }, (_, i) => z[i] ? OBEELD.zegel(z[i]) : '<i></i>').join('')}</div></div>`; };
  /* een pijl langs de rand van wie speelt naar wie daarna komt; wie gepast heeft wordt overgeslagen */
  const beurtpijl = p => { const q = OBEELD.daarna(p); if (q < 0 || q === p) return ''; const m = 30, h = [[m, H - m], [m, m], [B - m, m], [B - m, H - m]], n = (q - p + 4) % 4;
    const pt = t => { const i = Math.floor(t) % 4, f = t - Math.floor(t), a = h[i], b = h[(i + 1) % 4]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }, van = p + (p % 2 ? .27 : .4), tot = p + n - (q % 2 ? .42 : .15), l = [pt(van)];
    for (let i = Math.floor(van) + 1; i < tot; i++) l.push(pt(i)); l.push(pt(tot));
    const e = l[l.length - 1], v = l[l.length - 2], o = Math.hypot(e[0] - v[0], e[1] - v[1]) || 1, u = (e[0] - v[0]) / o, w = (e[1] - v[1]) / o, d = 'M' + l.map(z => z.join(' ')).join('L'), k = `M${e[0] + u * 38} ${e[1] + w * 38}L${e[0] - w * 27} ${e[1] + u * 27}L${e[0] + w * 27} ${e[1] - u * 27}Z`;
    return `<svg class="tv-volg" width="${B}" height="${H}"><path d="${d}" fill="none" stroke="${OBEELD.rand(p)}" stroke-width="25" stroke-linejoin="round" stroke-linecap="round"/><path d="${k}" stroke="${OBEELD.rand(q)}" stroke-width="10" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${PC[p]}" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/><path class="o-loopt" d="${d}" fill="none" stroke="${OBEELD.tekst(p)}" stroke-width="5" stroke-dasharray="18 28" stroke-linecap="round"/><path d="${k}" fill="${PC[q]}"/></svg>`; };
  /* in het midden van de perkamenten: links de ronde, rechts de zegels van niemand en die nog dicht zijn */
  const midden = () => { const vrij = S.zs.slice(0, S.open).filter(k => S.h[k] < 0), dicht = S.zs.map((_, i) => i).filter(i => i >= S.open), n = vrij.length + dicht.length;
    return `<div class="tv-ronde" style="left:${LX + 10}px">${S.rd ? `<span>Ronde</span><b>${S.rd}</b><span>van ${REGELS.rondes}</span>` : '<span>Opstelling</span>'}</div>` + (n ? `<div class="tv-dicht" style="left:${RX}px;--d:${Math.min(62, Math.floor(184 / n) - 4)}px">${vrij.map(k => `<div>${OBEELD.zegel(k)}<small>vrij</small></div>`).join('')}${dicht.map(i => `<div><i></i><small>${ROM[i] || i}</small></div>`).join('')}</div>` : ''); };
  /* wat er nu gebeurt, groot genoeg voor de bank: een gevecht of een voorstel dat op tafel ligt */
  const gebeurt = () => { const bel = h => `<div class="tv-bel" style="left:${RX}px">${h}</div>`, w = S.pol && S.pol.wacht && S.pol.wacht.nu;
    if (w) { const l = x => (x || []).map(tegel).join(''), eind = w.ja === undefined ? '' : `<span class="ja ${w.ja ? '' : 'nee'}">${w.ja ? '✓' : '✕'}</span>`; if (!w.geef) return bel(`<div class="tv-sein">${zinnen(w)}</div>`);
      return bel(`<div class="tv-deal">${OBEELD.stuk(w.van)}<div>${w.straf === undefined ? l(w.geef) || '<span class="tg leeg">niets</span>' : `<span class="tg">${ic('dreig')}<b>${kort(w.straf)}</b></span>`}</div><em>⇅</em><div>${l(w.vraag) || '<span class="tg leeg">niets</span>'}</div>${OBEELD.stuk(w.naar)}${eind}</div>`); }
    if (S.g) { const g = S.g, x = OBEELD.worp(g); return bel(`<div class="tv-kamp">${[[g.p, g.n], [g.v, S.a[g.naar]]].map(([p, n], i) => `<div>${OBEELD.stuk(p)}<b>${n}</b>${x ? OBEELD.stenen(x.st[i], p, x.vanaf[i]) : ''}</div>`).join('')}</div>`); }
    return ''; };
  const eind = () => { const p = S.einde.p; return `<div class="tv-einde" style="${OBEELD.vak(p)}">${OBEELD.stuk(p, 'ruiter')}<h1>${PN[p]} wint!</h1><p>${aantalZegels(S, p)} zegels na ronde ${S.rd}</p></div>`; };
  const teken = () => {
    if (!vel.isConnected) document.body.appendChild(vel); maat(); vel.hidden = !S || ONLINE.lobby; if (vel.hidden) return; bord();
    if (REGIE.bezig) return;   // eerst laten zien wat er gebeurt, dan pas de nieuwe getallen
    const p = S.einde ? -1 : OBEELD.beurtVan(), h = rol(-4) + rol(B + 4 - KZ) + beurtpijl(p) + [0, 1, 2, 3].map(q => speler(q, q === p)).join('') + midden() + (S.einde ? eind() : gebeurt());
    if (h !== oud) { oud = h; vel.innerHTML = h; }
  };
  /* het meedoescherm: de code om te scannen, de kamer en wie er al is */
  const mee = (qr, adres) => { const n = ONLINE.stoel.filter(s => s.id).length; maat(); vel.hidden = true;
    return `<div class="tv-mee"><div class="tv-qr" aria-label="QR-code om mee te doen">${qr}</div><div><h1>Doe mee</h1><p>Richt je camera op de code, of ga naar<br><b>${adres}</b> en vul in</p><strong>${ONLINE.code}</strong><div class="tv-stoelen">${ONLINE.stoel.map((s, p) => `<span class="${s.id && ONLINE.erIs(p) ? '' : 'wacht'}" style="${OBEELD.vak(p)}">${OBEELD.stuk(p, s.id ? 'ruiter' : 'leger')}<b>${s.id ? s.naam || ONLINE.kleur[p] : 'vrij'}</b></span>`).join('')}</div><p class="tv-wacht">${!ONLINE.verbonden ? 'Geen verbinding. Ik blijf het proberen.' : n ? 'Is iedereen er? Begin op een telefoon. Wat vrij blijft, speelt de computer.' : 'Wacht op de eerste speler…'}</p></div></div>`; };
  addEventListener('resize', () => { if (ONLINE.tv) maat(); });
  return { teken, mee };
})();
