/* LAB · alle animaties los bekijken, op het echte bord
   Open het spel met ?lab of #lab achter de link. Je krijgt een potje dat al een paar rondes loopt en een lijst
   met alle scènes. Elke scène heeft een afspeelknop en, als er meer versies zijn, een keuze. De keuze
   blijft in deze browser bewaard; "Kopieer keuzes" geeft ze als tekst om door te geven. */
const LAB = (() => {
  /* #lab werkt ook waar een vraagteken in de link niet doorkomt */
  addEventListener('hashchange', () => { if (location.hash === '#lab' || document.getElementById('lab')) location.reload(); });
  if (!/[?&]lab\b/.test(location.search) && location.hash !== '#lab') {
    /* geen lab: alleen een knop in de kop om erheen te gaan */
    addEventListener('load', () => { const k = document.getElementById('kop'); if (!k) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'labknop'; b.textContent = 'Animatielab'; b.addEventListener('click', () => { location.hash = '#lab'; }); k.appendChild(b); });
    return null;
  }
  /* een stand midden in een potje: vier computerspelers spelen tot ronde 3 */
  /* loopt een potje eerder af (dat kan als de regels veranderen), dan proberen we het volgende */
  const maakStand = (zaad = 4242) => { const N = nieuwePol(nieuwSpel({ mens: [0], zaad })); N.mens = []; let n = 0; const L = OORLOGSLOG.nieuw(); while (!N.einde && !(N.rd >= 3 && N.vraag && N.vraag.t === 'beurt' && N.vraag.p === 0) && n++ < 4000) { zet2(N, bedenk(N)); OORLOGSLOG.noteer(L, N); } if (zaad < 4300 && (N.einde || N.o.filter((q, f) => q === 0 && N.a[f] > 2).length < 2)) return maakStand(zaad + 1); OORLOGSLOG.nu = L; N.mens = [0]; return N; };
  const kopie = x => JSON.parse(JSON.stringify(x));
  /* per scène: maak van de stand O een stand N waarin precies dat gebeurd is */
  const eigen = (S, p) => S.o.flatMap((q, f) => q === p && S.a[f] > 2 ? [f] : []);
  const buur = (S, f, test) => T[f].n.find(test);
  const heeft = (S, f, test) => T[f].n.some(test); /* niet met buur vragen: gebied 0 telt anders als nee */
  const VOORBEELD = {
    aanval: O => { const N = kopie(O), van = eigen(O, 0).filter(f => heeft(O, f, b => O.o[b] !== 0 && O.a[b] > 1)).sort((a, b) => O.a[b] - O.a[a])[0], naar = buur(O, van, b => O.o[b] !== 0 && O.a[b] > 1), n = O.a[van] - 1; N.a[van] -= n;
      N.g = { p: 0, v: O.o[naar], van, naar, n, n0: n, v0: O.a[naar], worp: 0, tor: [0, 0], heer: 0, wacht: [], verlies: [0, 0], red: [0, 0], niets: [] }; return N; },
    /* de worp zelf; in de regels vallen de doden in dezelfde stap */
    worp: O => { const O2 = VOORBEELD.aanval(O), N = kopie(O2), g = N.g, st = [[6, 5, 2, 4, 6].slice(0, Math.min(5, g.n)), [5, 1, 3].slice(0, Math.max(1, Math.min(3, N.a[g.naar])))], raak = st.map(l => l.filter(x => x >= 5).length), x = Math.min(raak[0], N.a[g.naar] - 1), y = Math.min(raak[1], g.n - 1);
      Object.assign(g, { st, raak, vanaf: [5, 5], tel: st.map(l => l.length), dood: [y, x], worp: 1, verlies: [y, x], n: g.n - y }); N.a[g.naar] -= x; return [O2, N]; },
    doden: O => VOORBEELD.worp(O),
    verover: O => { const [, O2] = VOORBEELD.worp(O), N = kopie(O2), g = O2.g; N.o[g.naar] = 0; N.a[g.naar] = g.n; N.g = null; return [O2, N]; },
    afgeslagen: O => { const [, O2] = VOORBEELD.doden(O), N = kopie(O2); N.g = null; return [O2, N]; },
    terug: O => { const [, O2] = VOORBEELD.doden(O), N = kopie(O2); N.a[O2.g.van] += O2.g.n; N.g = null; return [O2, N, { t: 'moment', p: 0 }, { k: 'stop' }]; },
    loop: O => { const N = kopie(O), van = eigen(O, 0).find(f => heeft(O, f, b => O.o[b] === 0)), naar = buur(O, van, b => O.o[b] === 0), n = O.a[van] - 1; N.a[van] -= n; N.a[naar] += n; return [O, N, { t: 'loop', p: 0 }, { van, naar, n }]; },
    plaats: O => { const N = kopie(O); eigen(O, 0).slice(0, 3).forEach((f, i) => N.a[f] += 1 + i); return N; },
    sterf: O => { const N = kopie(O); N.a[eigen(O, 1)[0]] -= 2; return N; },
    bouw: O => { const N = kopie(O), f = O.o.findIndex((q, f) => q === 0 && kanStad(O, f, 'boer')); N.c[f] = [...O.c[f], ['vest', 'boer', 'toren'][Math.random() * 3 | 0]]; return N; },
    sloop: O => { const N = kopie(O), f = O.c.findIndex(c => c.length); if (f >= 0) N.c[f] = N.c[f].slice(0, -1); return N; },
    'oordeel-leg': O => { const N = kopie(O), f = eigen(O, 2)[0] ?? eigen(O, 1)[0]; N.bom.push({ id: 9000 + Math.random() * 999 | 0, f, p: 0 }); return N; },
    vuur: O => { const N = kopie(O), f = T.findIndex((t, f) => isVulk(f) && t.n.some(b => O.o[b] === 0 || !O.a[b])), van = T[f].n.find(b => O.o[b] === 0) ?? T[f].n[0], O2 = kopie(O); O2.o[van] = 0; O2.a[van] = 6; O2.o[f] = -1; O2.a[f] = 0; Object.assign(N, kopie(O2)); N.a[van] = 1; N.o[f] = 0; N.a[f] = 3; N.vuur = { f, st: [2, 6, 4, 5, 1], p: 0, dood: 2 }; return [O2, N, { t: 'loop', p: 0 }, { van, naar: f, n: 5 }]; },
    versterk: O => { const [, O2] = VOORBEELD.worp(O), N = kopie(O2); N.a[O2.g.naar] += 3; return [O2, N]; },
    hervat: O => { const [, O2] = VOORBEELD.worp(O), N = kopie(O2); O2.a[O2.g.van] += O2.g.n; O2.g.n = 0; return [O2, N]; },
    'muur-zet': O => { const N = kopie(O), ver = f => Math.hypot(PL[f].leg[0] - 1000, PL[f].leg[1] - 620), f = O.o.map((q, f) => f).filter(f => O.a[f] > 1 && !hoofd(O, f)).sort((a, b) => ver(a) - ver(b))[0]; N.muur = T[f].n.slice(0, 3).map((b, i) => ({ a: f, b, vast: i === 2 ? 1 : 0, p: 0 })); return N; },
    'muur-weg': O => { const O2 = VOORBEELD['muur-zet'](O), N = kopie(O2); N.muur = N.muur.filter(m => m.vast); return [O2, N]; },
    'oordeel-schuift': O => { /* midden op het bord, met genoeg poppetjes om te zwaaien */
      const O2 = kopie(O), ver = f => Math.hypot(PL[f].leg[0] - 1000, (PL[f].leg[1] - 720) * 1.4), l = O.o.map((q, f) => f).filter(f => O.a[f] > 2 && !hoofd(O, f)).sort((a, b) => ver(a) - ver(b)), van = l[0];
      const naar = [...T[van].n].filter(n => O.a[n] > 0).sort((a, b) => Math.hypot(PL[a].leg[0] - PL[van].leg[0], (PL[a].leg[1] - PL[van].leg[1]) * 2) - Math.hypot(PL[b].leg[0] - PL[van].leg[0], (PL[b].leg[1] - PL[van].leg[1]) * 2))[0] ?? T[van].n[0]; O2.bom = [{ id: 9500, f: van, p: 0 }];
      const N = kopie(O2); N.bom[0].f = naar; return [O2, N]; },
    'oordeel-valt': O => { const O2 = VOORBEELD['oordeel-leg'](O), N = kopie(O2), b = N.bom.pop(); O2.muur = T[b.f].n.slice(0, 2).map((x, i) => ({ a: b.f, b: x, vast: i, p: 0 })); N.knal = b.f; N.a[b.f] = Math.floor(O2.a[b.f] / 2); N.c[b.f] = []; return [O2, N]; },
    mana: O => { const N = kopie(O); for (const [p, n] of [[0, 2], [2, 1]]) { N.klein[p].push(...N.kstapel.splice(0, n)); N.mana[p] = N.klein[p].length; } return N; },
    upgrade: O => { const N = kopie(O), c = [5, 9, 7, 3].find(c => !O.up[0].includes(c)) || 6; N.up[0] = [...O.up[0], c]; return N; },
    kaart: O => { const N = kopie(O), p = Math.random() * 4 | 0, c = [...NRS][Math.random() * NRS.length | 0]; N.speelt = { p, c, hoe: 'effect' }; return [O, N, { t: 'beurt', p }, { c, k: 'effect' }]; },
    zegel: O => { const N = kopie(O), k = openZ(O).find(k => !O.gehaald[0].includes(k)); N.gehaald[0].push(k); N.punten[0] += MISSIE[k].p; return N; },
    'zegel-open': O => { const N = kopie(O), O2 = kopie(O); O2.open = N.open - 1; return [O2, N]; },
    hoofdstad: O => { const N = kopie(O), O2 = kopie(O), f = T.findIndex(t => t.t === 'K' && t.mid) < 0 ? T.findIndex((t, f) => hoofd(O, f)) : T.findIndex(t => t.mid); O2.o[f] = 1; O2.a[f] = 3; N.o[f] = 0; N.a[f] = 3; return [O2, N]; },
    ronde: O => { const N = kopie(O), O2 = kopie(O); N.rd = O.rd + 1; O2.open = N.open - 1; return [O2, N]; },
    beurt: O => { const O2 = kopie(O); O2.vraag = { t: 'beurt', p: 3 }; return [O2, kopie(O), { t: 'beurt', p: 3 }, { k: 'pas' }]; },
    einde: O => { const N = kopie(O); N.einde = { p: 2, hoe: 'punten' }; return N; },
    heer: O => { const N = VOORBEELD.aanval(O), O2 = kopie(N); N.g.heer = 1; N.g.tor[0] = 1; return [O2, N]; },
    opmars: O => { const N = kopie(O); N.speelt = { p: 0, c: 9, hoe: 'effect' }; return [O, N, { t: 'beurt', p: 0 }, { c: 9, k: 'effect' }]; },
    oogst: O => { const N = kopie(O), f = eigen(O, 0)[0], l = [f, ...T[f].n].filter(b => O.a[b] > 0); l.forEach(b => N.a[b]++); N.oogst = { p: 0, f, l }; return [O, N, { t: 'oogst', p: 0 }, { f }]; },
    pas: O => { const N = kopie(O); N.pas[2] = true; return N; },
    bijna: O => { const O2 = kopie(O), N = kopie(O); O2.punten[1] = REGELS.winPunten - 3; N.punten[1] = REGELS.winPunten - 1; return [O2, N]; },
    deal: O => { const N = kopie(O), f = eigen(O, 1)[0]; N.pol.praat.push({ nr: ++N.pol.nr, t: 'deal', van: 1, naar: 0, ja: true, geef: [{ k: 'vrede', f }], vraag: [] }); N.pol.deals.push({ id: N.pol.nr, a: 1, b: 0, geef: [{ k: 'vrede', f }], vraag: [], tot: N.rd + 1, rd: N.rd, gedaan: [] }); return N; },
    'deal-nee': O => { const N = kopie(O); N.pol.praat.push({ nr: ++N.pol.nr, t: 'deal', van: 0, naar: 2, ja: false, geef: [], vraag: [] }); return N; },
    dreig: O => { const N = kopie(O), f = eigen(O, 0)[0]; N.pol.praat.push({ nr: ++N.pol.nr, t: 'dreig', van: 3, naar: 0, ja: false, straf: f }); N.pol.dreig.push({ p: 3, q: 0, f, rd: N.rd, b: N.beurt }); return N; },
  };
  const LOS = {
    verslagen: () => ({ p: 1, door: 0 }), herinnering: () => ({ p: 0, c: 6, stapel: [3, 5, 6, 8, 9] }),
    start: () => { S = nieuwePol(nieuwSpel({ mens: [0], zaad: 7 })); scherm = 0; teken(); return { S }; } /* een vers potje: daar hoort het begin bij */, 'opzet-val': () => ({ velden: S.o.flatMap((q, f) => q > 0 ? [[f, 0]] : []) }), laars: () => ({ p: 0, n: 10 }) };
  let basis = null;
  /* alles wat een vorige knop open liet gaat dicht, en het bord staat weer in de labstand */
  let losTl = null;
  const ruim = () => { if (losTl) { const t = losTl; losTl = null; t.progress(1).kill(); } REGIE.stop(); TERUGBLIK.stop(); WINNAAR.weg(); TITEL.weg(); if (WV.open) WV.sluit(); document.querySelectorAll('dialog[open]').forEach(d => d.close()); S = kopie(basis); ui = {}; teken(); };
  /* één gebeurtenis spelen zonder daarna terug te zetten (voor een reeks, zie lab-schermen.js) */
  const stap = (O, N, v = { t: 'lab', p: 0 }, a = {}) => { S = kopie(N); teken(); return REGIE.speel(O, N, v, a); };
  const extra = async naam => { ruim(); const r = LABSCHERMEN[naam][1]({ basis: () => kopie(basis), stap }); if (r && r.then) { await r; await new Promise(k => setTimeout(k, 700)); ruim(); } };
  const speel = naam => {
    ruim();
    /* een scène die niet uit de stand komt (mag niet) speelt los */
    if (LOS[naam]) { S = kopie(basis); teken(); const tl = losTl = ANI.maak(naam, LOS[naam]()); return new Promise(k => tl ? tl.eventCallback('onComplete', () => setTimeout(k, 500)) : k()); }
    let r = VOORBEELD[naam](kopie(basis)); if (!Array.isArray(r)) r = [kopie(basis), r];
    const [O, N, v = { t: 'lab', p: 0 }, a = {}] = r;
    /* het bord laat eerst de oude stand zien, dan de nieuwe met de animatie, en gaat daarna terug */
    const N2 = kopie(N); delete N2.einde;
    S = N2; teken();
    /* een scène midden in een gevecht: de camera staat dan al ingezoomd, net als in het spel */
    if (O.g) { const o = REGIE.opstelling(O.g.van, O.g.naar); BORD.cam(o.m[0], o.m[1], 2.1, 0); BORD.spot([O.g.van, O.g.naar], 0); }
    return REGIE.speel(O, N, v, a).then(() => new Promise(k => setTimeout(k, 900))).then(() => { S = kopie(basis); teken(); });
  };
  const start = () => {
    clearTimeout(klok); basis = maakStand(); S = kopie(basis); scherm = 0; teken();
    const d = document.createElement('aside'); d.id = 'lab';
    const rij = s => { const v = Object.keys(s.versies); return `<div class="sc"><b>${s.titel || s.naam}</b><code>${s.naam}${s.code ? ' · lijst: ' + s.code : ''}</code><div class="rij">${v.map(k => `<button type="button" data-s="${s.naam}" data-v="${k}" aria-pressed="${ANI.versieVan(s.naam) === k}">▶ ${v.length > 1 ? k : 'Speel'}</button>`).join('')}</div></div>`; };
    const teken2 = () => {
      d.innerHTML = `<h2>Animatielab</h2><p>Elke animatie los, op het echte bord. Heeft een scène meer versies, dan is de laatst gespeelde jouw keuze.</p>
<label>Tempo <input type="range" id="lab-tempo" min=".25" max="2" step=".05" value="${ANI.inst.tempo}"> <b>${ANI.inst.tempo}×</b></label>
<div class="rij"><button type="button" id="lab-terug">Terug naar het spel</button></div>
<div class="rij"><button type="button" id="lab-alles">▶ Alles achter elkaar</button><button type="button" id="lab-kopie">Kopieer keuzes</button></div>
<h3>Gebeurtenissen op het bord</h3>${Object.values(ANI.scenes).map(rij).join('')}
<h3>Schermen en vaste animaties</h3>${Object.entries(LABSCHERMEN).map(([n, [t]]) => `<div class="sc"><b>${t}</b><div class="rij"><button type="button" data-x="${n}">▶ Toon</button></div></div>`).join('')}`;
    };
    teken2(); document.body.appendChild(d);
    d.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.s) { ANI.kiesVersie(b.dataset.s, b.dataset.v); const y = d.scrollTop; teken2(); d.scrollTop = y; speel(b.dataset.s); }
      if (b.dataset.x) extra(b.dataset.x);
      if (b.id === 'lab-terug') { location.hash = ''; return; }
      if (b.id === 'lab-alles') { for (const n of Object.keys(ANI.scenes)) await speel(n); for (const n in LABSCHERMEN) { await extra(n); await new Promise(k => setTimeout(k, 2500)); } ruim(); }
      if (b.id === 'lab-kopie') { const t = JSON.stringify(Object.fromEntries(Object.keys(ANI.scenes).map(n => [n, ANI.versieVan(n)]))); try { await navigator.clipboard.writeText(t); b.textContent = 'Gekopieerd'; } catch { prompt('Kopieer dit:', t); } }
    });
    d.addEventListener('input', e => { if (e.target.id === 'lab-tempo') { ANI.zetTempo(+e.target.value); e.target.nextElementSibling.textContent = e.target.value + '×'; } });
  };
  addEventListener('load', () => setTimeout(start, 50));
  return { speel, extra, VOORBEELD };
})();
