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
    if (c !== 2 && kanEffect(S, scherm, c, true)) { st.stap = 'dubbel'; st.c = c; teken(); } else { schoon(); zeg({ k: 'effect', c }); } return true; };

  /* terug binnen de vraag, of anders de vorige zet ongedaan maken */
  const terugStap = v => { if (st.stap) return () => { schoon(); teken(); }; 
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
    beurt: v => { const p = scherm;
      if (st.stap === 'pas') return { kop: 'Passen?', html: '<p class="t-zin">Je kaarten gebruik je deze ronde dan alleen nog in gevechten.</p>', knoppen: [knop('ok', 'Ja, ik pas', () => { schoon(); zeg({ k: 'pas' }); }, 'reus')] };
      if (st.stap === 'dubbel' && S.hand[p].includes(st.c)) { const c = st.c, a = kost(S, p, c, false), b = kost(S, p, c, true); return { kop: KAART[c][0], html: `<div class="t-dubbel"><img src="${SC.heelPad(c, plus(S, p, c))}" alt=""></div>`, knoppen: [knop('een', `Spelen<small>${mana(a)}</small>`, () => { schoon(); zeg({ k: 'effect', c }); }, 'reus'), knop('twee', `${KAART[c][5].replace(/\.$/, '')}<small>${mana(b)}</small>`, () => { schoon(); zeg({ k: 'effect', c, sterk: true }); }, 'groot')] }; }
      return { kop: 'Jouw beurt', beurt: 1, hand: S.hand[p] }; },
    bond: v => ({ kop: 'Wie krijgt een kaart?', html: `<div class="t-wie">${[0, 1, 2, 3].filter(q => q !== scherm).map(q => `<button type="button" data-t="q${q}" style="${OBEELD.vak(q)}">${OBEELD.stuk(q)}<b>${PN[q]}</b></button>`).join('')}</div>`, stil: [0, 1, 2, 3].map(q => knop('q' + q, '', () => zeg({ q }))) }),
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
    if (LEGERBLAD.mag()) return { kop: LEGERBLAD.kop(v), html: '', blad: 1 };   // het legerblad ligt eronder
    if (GROOT.includes(v.t)) return null;   // daar ligt een schermvullend blad overheen
    return VRAAG[v.t] ? VRAAG[v.t](v) : { kop: 'Jouw beurt', paneel: 1 }; };
  return { nu, st, schoon, gebruik, mag, terugStap, praat: () => { schoon(); leeg(); DEALS.begin(); } };
})();
