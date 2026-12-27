/* TELEFOON, DE VRAAG · vertaalt wat het spel nu van jou wil (S.vraag) naar een scherm met weinig woorden en grote knoppen.
   Elk scherm is {kop, ...}: met `kan` (gebieden) wordt het een kaart, met `hand` kaarten om uit te kiezen, met `html` iets eigens.
   De keuze zelf gaat altijd via zeg(), net als op het gewone scherm. Kent dit bestand een vraag niet, dan toont de telefoon
   het gewone paneel (`paneel: 1`), dus een nieuwe vraag in de regels werkt altijd meteen. */
const TVRAAG = (() => {
  const st = { stap: '', c: null };                       // wat je op de telefoon zelf al koos: een kaart, of een tussenscherm
  const schoon = () => { st.stap = ''; st.c = null; };
  const knop = (id, t, doe, k = '', uit = false) => ({ id, t, doe, k, uit });
  const druk = id => () => { const b = document.getElementById('k-' + id); if (b) b.click(); };
  const wieIs = p => p < 0 ? 'Barbaren' : PN[p], mana = n => n ? `${n} mana` : 'gratis';
  const zetUi = x => { Object.assign(ui, x); teken(); };

  /* een kaart gebruiken: aanvallen, spelen of bewegen */
  const mag = (doe, c) => doe === 'aanval' ? aanvallers(S, scherm).length > 0 : doe === 'loop' ? Object.keys(lopers(S, scherm, { over: REGELS.loop })).length > 0 : kanEffect(S, scherm, c, false);
  const gebruik = (doe, c) => { if (!mag(doe, c)) return false; if (doe !== 'speel') { schoon(); zeg({ k: doe, c }); return true; }
    if (kanEffect(S, scherm, c, true)) { st.stap = 'dubbel'; st.c = c; teken(); } else { schoon(); zeg({ k: 'effect', c }); } return true; };

  /* terug binnen de vraag, of anders de vorige zet ongedaan maken */
  const terugStap = v => { if (st.stap) return () => { schoon(); teken(); }; if (ui.praat && ui.praat.kies) return () => { ui.praat.kies = null; teken(); };
    if (ui.praat) return TDEAL.terug();
    if (ui.modus) return () => { leeg(); teken(); };
    if (ui.naar !== undefined) return () => zetUi({ naar: undefined }); if (ui.f !== undefined) return () => zetUi({ f: undefined, weg: undefined });
    if (ui.van !== undefined && !vast(v)) return () => zetUi({ van: undefined }); return kanTerug() ? terug : null; };
  /* soms ligt het begin al vast: doorvallen vanuit één gebied, of een pijl uit het gebied waar je legers kwamen */
  const vast = v => v.t === 'aanval' ? v.alleen !== undefined : v.t === 'pijl' ? v.uit.length === 1 : v.t === 'loop' && v.uit !== undefined;

  const hoeveel = (kop, woord, doe, onder = '') => ({ kop, html: `<div class="t-hoeveel"><button type="button" class="t-rond" data-t="min" aria-label="Minder">−</button><div>${OBEELD.stuk(scherm, ui.n > 3 ? 'ruiter' : 'leger')}<b>${ui.n}</b></div><button type="button" class="t-rond" data-t="meer" aria-label="Meer">+</button></div>${onder}`,
    knoppen: [knop('ok', woord, doe, 'reus')] });
  const strijd = () => { const g = S.g, x = OBEELD.worp(g); return `<div class="t-strijd"><div>${OBEELD.stuk(g.p)}<b>${g.n}</b></div><div>${OBEELD.stuk(g.v)}<b>${S.a[g.naar]}</b></div></div>${x ? `<div class="t-worpen">${OBEELD.stenen(x.st[0], g.p, x.vanaf[0])}${OBEELD.stenen(x.st[1], g.v, x.vanaf[1])}</div>` : `<p class="t-zin">${wieIs(g.p)} valt ${naam(g.naar)} aan.</p>`}`; };
  const kiesHand = (kop, knoppen, l = S.hand[scherm]) => ({ kop, hand: l, knoppen });

  const VRAAG = {
    kaartje: v => ({ kop: 'Trek een kaartje', html: `<div class="t-dicht">${S.vrijStuk.map(i => `<button type="button" data-t="k${i}" aria-label="Dicht kaartje"><img src="assets/tel/rug.webp" alt=""></button>`).join('')}</div>`, stil: S.vrijStuk.map(i => knop('k' + i, '', () => zeg({ i }))) }),
    opzet: v => v.groepen.length ? { kop: `Waar komen er ${v.groepen[0]}?`, kan: v.vrij, ok: f => zeg({ f }), woord: `${v.groepen[0]} hier` } : { kop: 'Alles staat', html: '', knoppen: [knop('ok', 'Klaar', () => zeg({ klaar: 1 }), 'reus')] },
    plaats: v => v.over ? { kop: `Zet ${leg1(v.over)} neer`, kan: van(S, scherm), ok: f => zeg({ f, n: 1 }), woord: '1 hier', extra: v.over > 1 ? [knop('rest', `Alle ${v.over}`, () => zeg({ f: st.veld, n: v.over }))] : [] } : { kop: 'Alles staat', html: '', knoppen: [knop('ok', 'Klaar', () => zeg({ klaar: 1 }), 'reus')] },
    terug: v => ({ kop: 'Waar kom je terug?', kan: terugPlek(S), ok: f => zeg({ f }) }),
    oogst: v => ({ kop: `Waar komen er ${v.n}?`, kan: v.vrij, ok: f => zeg({ f }), woord: `${v.n} hier` }),
    plaats1: v => ({ kop: `Waar komen er ${v.n}?`, kan: opties(), ok: f => zeg({ f }), woord: `${v.n} hier` }),
    bom: v => ({ kop: 'Waar valt het oordeel?', kan: T.map((_, i) => i), ok: f => zeg({ f }) }),
    beurt: v => { const p = scherm;
      if (st.stap === 'pas') return { kop: 'Passen?', html: '<p class="t-zin">Je kaarten gebruik je deze ronde dan alleen nog in gevechten.</p>', knoppen: [knop('ok', 'Ja, ik pas', () => { schoon(); zeg({ k: 'pas' }); }, 'reus')] };
      if (st.stap === 'dubbel' && S.hand[p].includes(st.c)) { const c = st.c, a = kost(S, p, c, false), b = kost(S, p, c, true); return { kop: KAART[c][0], html: `<div class="t-dubbel"><img src="${SC.heelPad(c, plus(S, p, c))}" alt=""></div>`, knoppen: [knop('een', `Spelen<small>${mana(a)}</small>`, () => { schoon(); zeg({ k: 'effect', c }); }, 'reus'), knop('twee', `${KAART[c][5].replace(/\.$/, '')}<small>${mana(b)}</small>`, () => { schoon(); zeg({ k: 'effect', c, sterk: true }); }, 'groot')] }; }
      return { kop: 'Jouw beurt', beurt: 1, hand: S.hand[p] }; },
    aanval: v => { if (vast(v) && ui.van === undefined) ui.van = v.alleen; const niet = v.nr === 2 || !kanTerug() ? [knop('niet', 'Niet', () => zeg({}))] : [];
      if (ui.naar !== undefined) { const w = kans(S.gevechtsoort, ui.n, S.a[ui.naar], bonusA(S, { van: ui.van, naar: ui.naar, heer: v.heer }), bonusV(S, ui.naar))[0], vrij = leegVeld(S, ui.naar); return hoeveel('Met hoeveel?', vrij ? 'Neem het over' : 'Aanvallen', () => zeg({ van: ui.van, naar: ui.naar, n: ui.n }), `<p class="t-zin">${vrij ? 'Daar is niemand.' : `Daar ${S.a[ui.naar] === 1 ? 'staat 1 leger' : `staan ${S.a[ui.naar]} legers`} van ${S.o[ui.naar] < 0 ? 'de barbaren' : PN[S.o[ui.naar]]}. Je wint ongeveer ${pct(w)} van de 100 keer.`}</p>`); }
      if (ui.van === undefined) return { kop: 'Van waar val je aan?', kan: aanvallers(S, scherm), ok: f => zetUi({ van: f }), woord: 'Hiervandaan', extra: niet };
      return { kop: v.prijs ? `Doorvallen voor ${v.prijs} mana?` : v.alleen !== undefined ? 'Doorvallen?' : 'Wie val je aan?', kan: doelen(S, scherm, ui.van), ok: f => zetUi({ naar: f, max: S.a[ui.van] - 1, n: S.a[ui.van] - 1 }), woord: 'Hierheen', extra: niet }; },
    loop: v => { const l = lopers(S, scherm, v), klaar = [knop('klaar', 'Klaar', () => zeg({ klaar: 1 }))]; if (vast(v) && ui.van === undefined && l[v.uit]) ui.van = v.uit; if (ui.van !== undefined && !l[ui.van]) ui.van = ui.naar = undefined;
      if (ui.naar !== undefined) return hoeveel('Met hoeveel?', 'Verplaats', () => zeg({ van: ui.van, naar: ui.naar, n: ui.n }));
      if (!Object.keys(l).length) return { kop: 'Klaar met bewegen', html: '', knoppen: [knop('ok', 'Klaar', () => zeg({ klaar: 1 }), 'reus')] };
      if (ui.van === undefined) return { kop: v.strijd ? 'Wie komt helpen?' : 'Van waar vertrek je?', sub: `Nog ${v.over} beweging`, kan: Object.keys(l).map(Number), ok: f => zetUi({ van: f }), woord: 'Hiervandaan', extra: klaar };
      return { kop: 'Waar ga je heen?', sub: `Nog ${v.over} beweging`, kan: Object.keys(l[ui.van]).map(Number), ok: f => zetUi({ naar: f, max: l[ui.van][f], n: l[ui.van][f] }), woord: 'Hierheen', extra: klaar }; },
    bouw: v => { const f = ui.f; if (f === undefined) return { kop: 'Waar bouw je?', kan: bouwbaar(S, scherm), ok: x => zetUi({ f: x }), extra: vrijePlek(S, scherm) ? [] : [knop('niet', 'Niet', () => zeg({ klaar: 1 }))] };
      const c = S.c[f], isVol = vol(S, f), oud = [...new Set(c)]; if (isVol && oud.length === 1) ui.weg = 0;
      const lijst = (kop, l, doe) => ({ kop, html: `<div class="t-bouw">${l.map(s => `<button type="button" data-t="s${s}"><img src="assets/stad/${{ boer: 'boerderij', vest: 'vesting', toren: 'schutterstoren' }[s]}.webp" alt=""><span>${STAD[s][0]}<small>${STAD[s][1]}</small></span></button>`).join('')}</div>`, stil: l.map(s => knop('s' + s, '', () => doe(s))) });
      if (isVol && ui.weg === undefined) return lijst('Vol. Wat breek je af?', oud, s => zetUi({ weg: c.indexOf(s) }));
      return lijst(isVol ? `Wat komt er in plaats van de ${STAD[c[ui.weg]][0].toLowerCase()}?` : 'Wat bouw je?', Object.keys(STAD).filter(s => !isVol || c[ui.weg] !== s), s => zeg({ f, s, ...(isVol ? { weg: ui.weg } : {}) })); },
    pijl: v => { const uit = v.uit.filter(f => pijlen(S, f, v.ver).length), niet = [knop('niet', 'Geen', () => zeg({}))]; if (vast(v) && ui.van === undefined) ui.van = uit[0];
      return ui.van === undefined ? { kop: 'Waar begint de pijl?', kan: uit, ok: f => zetUi({ van: f }), woord: 'Hiervandaan', extra: niet } : { kop: 'Waar wijst de pijl heen?', kan: pijlen(S, ui.van, v.ver), ok: f => zeg({ f: ui.van, naar: f }), woord: 'Hierheen', extra: niet }; },
    kiesKaart: v => kiesHand(v.wat === 'terug' ? 'Welke kaart pak je?' : 'Welke kaart upgrade je?', c => [knop('ok', 'Deze', () => zeg({ c }), 'reus')], kaartKeus(S, v)),
    bond: v => ({ kop: 'Wie krijgt een kaart?', html: `<div class="t-wie">${[0, 1, 2, 3].filter(q => q !== scherm).map(q => `<button type="button" data-t="q${q}" style="${OBEELD.vak(q)}">${OBEELD.stuk(q)}<b>${PN[q]}</b></button>`).join('')}</div>`, stil: [0, 1, 2, 3].map(q => knop('q' + q, '', () => zeg({ q }))) }),
    vecht: v => { const g = S.g, p = scherm, heer = S.hand[p].find(c => soortKaart(c) === 10);
      if (ui.modus) return kiesHand(ui.modus === 2 ? 'Welke kaart leg je af?' : 'Welke kaart leg je af?', c => { const o = gevechtLoop(S, p, c).over; return [ui.modus === 2 ? knop('ok', o ? `Trek er ${Math.min(o, g.n)} terug` : 'Trek terug', () => zeg({ k: 'weg', c }), 'reus', !o) : knop('ok', 'Haal versterking', () => zeg({ k: 'versterk', c }), 'reus', !kanHalen(S, 0, c))]; });
      return { kop: 'Gevecht', html: strijd(), knoppen: [knop('gooi', g.worp ? 'Gooi weer' : 'Gooi', () => zeg({ k: 'gooi' }), 'reus'), ...(g.worp ? [knop('stop', 'Stop', () => zeg({ k: 'stop' }))] : []), ...(!g.kaart[0] && kanHalen(S, 0) ? [knop('hulp', 'Versterking', () => zetUi({ modus: 1 }))] : []), ...(magWeg(S) ? [knop('weg', 'Trek terug', () => zetUi({ modus: 2 }))] : []), ...(!(g.heer & 1) && heer ? [knop('heer', 'De Heer', () => zeg({ k: 'heer', c: heer }))] : [])] }; },
    weer: v => { const c = weerKaart(S, scherm); return { kop: `${wieIs(S.g.p)} valt aan`, html: strijd() + '<p class="t-zin">Speel je De Heer, dan raak je op 4, 5 en 6.</p>', knoppen: [knop('ok', `Speel De Heer<small>${mana(kost(S, scherm, c, false))}</small>`, () => zeg({ c }), 'reus'), knop('niet', 'Bewaar hem', () => zeg({}))] }; },
    steun: v => { if (st.stap === 'steun') return kiesHand('Welke kaart leg je af?', c => [knop('ok', 'Versterking', () => { schoon(); zeg({ c }); }, 'groot', !kanHalen(S, 1, c)), knop('weg', 'Trek terug', () => { schoon(); zeg({ c, weg: 1 }); }, 'groot', !kanWeg(S, c))]);
      return { kop: `${wieIs(S.g.p)} valt aan`, html: strijd(), knoppen: [knop('niet', 'Gooi maar', () => zeg({}), 'reus'), knop('kaart', 'Kaart afleggen', () => { st.stap = 'steun'; teken(); })] }; },
    negeer: v => { const n = S.g.raak[1 - v.w]; if (st.stap === 'negeer') return kiesHand('Welke kaart leg je af?', c => [knop('ok', `Negeer de worp<small>${mana(REGELS.negeerMana)}</small>`, () => { schoon(); zeg({ c }); }, 'reus')]);
      return { kop: `Je verliest ${leg1(n)}`, html: strijd(), knoppen: [knop('niet', 'Laat gaan', () => zeg({}), 'reus'), knop('kaart', `Negeer<small>1 kaart en ${mana(REGELS.negeerMana)}</small>`, () => { st.stap = 'negeer'; teken(); })] }; },
    zien: v => { const g = S.g, win = S.a[g.naar] <= 0 && g.n > 0; return { kop: win ? 'Gewonnen!' : 'Verloren', html: strijd(), knoppen: [knop('ok', 'Verder', () => zeg({}), 'reus')] }; },
  };

  /* een ander legt je een voorstel voor */
  const deal = m => { const l = (x, wie, doe) => `<div><div class="t-tegels">${x.map(tegel).join('') || '<span class="tg leeg">niets</span>'}</div><p><b>${wie}</b> ${x.map(inWoorden).join(' en ') || doe}</p></div>`, dreig = m.straf !== undefined, meer = !!document.getElementById('k-meer');
    return { kop: `${PN[m.van]} ${dreig ? 'dreigt' : 'stelt voor'}`, html: `<div class="t-deal">${dreig ? `<div><div class="t-tegels"><span class="tg">${ic('dreig')}<b>${kort(m.straf)}</b></span></div><p><b>Anders</b> valt ${PN[m.van]} ${naam(m.straf)} aan</p></div>` : l(m.geef, PN[m.van] + ':', 'niets')}<em>⇅</em>${l(m.vraag, 'Jij:', 'niets')}</div>${ui.bericht ? `<p class="t-zin">${ui.bericht}</p>` : ''}`,
      knoppen: [knop('ja', 'Goed', druk('ja'), 'reus'), knop('nee', 'Nee', druk('nee')), ...(meer ? [knop('meer', 'Alleen als je mij met rust laat', druk('meer'), 'klein')] : [])] }; };

  /* wat moet er nu op de telefoon? null = wachten op een ander */
  const nu = () => { const v = S.vraag, w = S.pol && S.pol.wacht;
    if (S.einde) return { einde: 1, kop: `${PN[S.einde.p]} wint!`, html: `<div class="t-winnaar">${OBEELD.stuk(S.einde.p, 'ruiter')}<p>${aantalZegels(S, S.einde.p)} zegels na ronde ${S.rd}</p></div>`, knoppen: [knop('nieuw', 'Nog een potje', naarBegin, 'reus'), document.body.classList.contains('half') && typeof TERUGBLIK !== 'undefined' && TERUGBLIK.lengte > 3 && knop('terugblik', 'Bekijk het potje terug', TERUGBLIK.speel)].filter(Boolean) };
    if (w) return w.nu && w.nu.geef && w.fase === 0 && mens(w.nu.naar) ? deal(w.nu) : null;
    if (!v || !mens(v.p)) return null; if (v.p !== scherm) return { kop: `Geef door aan ${PN[v.p]}`, paneel: 1 };
    if (ui.praat) return ui.praat.kies ? { kop: 'Kies een gebied', sub: /vrede/.test(ui.praat.kop) ? 'De buren tellen ook mee' : ui.praat.kop, kan: ui.praat.kies(), ok: f => { ui.praat.gekozen(f); teken(); } } : TDEAL.nu();
    return VRAAG[v.t] ? VRAAG[v.t](v) : { kop: 'Jouw beurt', paneel: 1 }; };
  return { nu, st, schoon, gebruik, mag, terugStap, praat: () => { schoon(); leeg(); ui.praat = { soort: 'deal', geef: [], vraag: [] }; teken(); } };
})();
