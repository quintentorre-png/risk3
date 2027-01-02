/* REGIE · van "de stand is veranderd" naar "dit zie je gebeuren"
   De regels weten niets van animaties. Na elk antwoord vergelijkt de regie de stand van daarvoor met
   de stand van nu (verschil) en maakt daar gebeurtenissen van: een aanval, een worp, doden, een stad.
   Elke gebeurtenis heeft een scène. De regie zet ze achter elkaar in één tijdlijn en het spel wacht
   tot die klaar is, met een grens.
   Wat blijft staan zolang de stand zo is (het aanvalsleger en de stenen tijdens een gevecht) wordt
   niet onthouden maar steeds uit de stand zelf afgeleid (sync). Een bewaard potje ziet er dus goed uit. */
const REGIE = (() => {
  const veldKleur = (S, f) => S.o[f] >= 0 ? PC[S.o[f]] : T[f].t === 'C' ? '#f4d98c' : '#d3dedb';

  /* het begin van een ronde gaat in stukken na elkaar: 0 de laatste zet, 1 de klok, 2 het zegel, 3 de mana, 4 de legers, 5 de rest */
  const RANG = { ronde: 1, 'zegel-open': 2, plaats: 4, 'contract-nieuw': 5, zegel: 5, bijna: 5, beurt: 5, einde: 5 }, rang = e => e.t === 'mana' && e.d > 0 ? 3 : RANG[e.t] || 0;
  /* zo veel sneller speelt een stuk dan, zodat het samen kort blijft; en zo ver na elkaar beginnen de scènes binnen een stuk */
  const VLOT = { mana: 1.3 }, TRAP = { 3: .05, 4: .04 };
  /* deze beginnen pas als alles ervoor klaar is. Alleen '>' is niet genoeg: dat telt vanaf het geluid, en dat hoort bij het begin van de vorige scène */
  const NA = new Set(['beurt', 'hoofdstad', 'verslagen', 'worp', 'doden', 'verover', 'afgeslagen', 'terug', 'vuur', 'versterk', 'hervat', 'contract', 'oordeel-valt', 'oordeel-schuift']);

  /* ---------- verschil: wat is er gebeurd tussen O (oud) en N (nu)? v = de vraag, a = het antwoord.
     N.speelt, N.vuur, N.oogst en N.knal zeggen wat de regels net deden: een kaart, de stenen van een vulkaan, een oogst, een oordeel ---------- */
  const verschil = (O, N, v, a) => {
    const ev = [], klaar = new Set(), zeg = (t, o) => ev.push(Object.assign({ t }, o)), sp = N.speelt, vuur = N.vuur;
    a = a || {};
    /* De Herinnering laat zelf al groot zien welke kaart er terugkomt, dus die wordt daarna niet nog eens getoond */
    const terugkaart = v.t === 'kiesKaart' && v.wat === 'speel' && v.kaart === 1 && a.c;
    if (terugkaart) zeg('herinnering', { p: v.p, c: a.c, stapel: kaartKeus(O, v) });
    /* het extra van een minor arcana betaal je zelf al op het vel (manakeus.js); van een ander zie je het hier */
    else if (sp && !(sp.hoe === 'extra' && mens(sp.p) && sp.p === scherm)) zeg('kaart', { p: sp.p, c: sp.c, hoe: sp.hoe, strijd: !!sp.strijd });
    if (sp && sp.hoe === 'loop' && N.vraag && N.vraag.t === 'loop') zeg('laars', { p: sp.p, n: N.vraag.over });
    if (sp && sp.hoe === 'effect' && sp.c === 9) zeg('opmars', { p: sp.p });
    /* De Oogst: overal waar een leger bij komt hoort bij één scène, ook bij een ander */
    if (N.oogst) { const velden = N.oogst.l; if (velden.length) { zeg('oogst', { p: N.oogst.p, velden, n0: velden.map(f => O.a[f]), n: velden.map(f => N.a[f]) }); velden.forEach(f => klaar.add(f)); } }
    for (let p = 0; p < 4; p++) if (N.pas && O.pas && N.pas[p] && !O.pas[p]) zeg('pas', { p });

    const og = O.g, ng = N.g, zelfde = og && ng && og.van === ng.van && og.naar === ng.naar && og.p === ng.p;
    /* lopen. Ook: een leeg gebied 'aanvallen' is er gewoon in lopen, zonder gevecht, en na een winst teruglopen naar waar je vandaan kwam.
       Gaan ze een vulkaan in, dan lopen ze eerst allemaal naar binnen en vallen daarna de stenen */
    const lopen = () => {
      const over = v.t === 'over', van = over ? v.naar : a.van, naar = over ? v.van : a.naar; if (van == null || naar == null) return;
      const n = v.t === 'loop' ? a.n : O.a[van] - N.a[van], dood = vuur && vuur.f === naar ? vuur.dood : 0; if (!(n > 0)) return;
      /* liep je met een afgelegde kaart, dan telt de laars af: over0 en over1 zijn de beweging ervoor en erna */
      const telt = v.t === 'loop' && !v.vrij && v.over != null, er = O.a[naar] + n;
      zeg('loop', { p: v.p, opmars: v.t === 'loop' && !!v.vrij, van, naar, n, van0: O.a[van], naar0: O.a[naar], eind: er, leeg: O.o[naar] !== N.o[naar], over0: telt ? v.over : null, over1: telt && N.vraag && N.vraag.t === 'loop' && N.vraag.p === v.p ? N.vraag.over : 0 });
      klaar.add(van); klaar.add(naar);
      if (dood || vuur && vuur.f === naar) zeg('vuur', { ...vuur, n: er - dood });
      if (O.o[naar] !== N.o[naar] && N.o[naar] >= 0) zeg('verover', { f: naar, uit: van, van: O.o[naar], naar: N.o[naar], n: N.a[naar], strijd: false, samen: true });
    };
    if (v.strijd != null) lopen(); // in een gevecht loop je voor de volgende worp

    /* ---------- gevecht ---------- */
    const af = [0, 1].map(w => ng ? ng.verlies[w] - (zelfde ? og.verlies[w] : 0) : 0), heer = ng ? ng.heer & ~(zelfde ? og.heer : 0) : 0;
    /* iedereen verbrandt al bij het begin van de aanval */
    if (v.t === 'aanval' && !og && !ng && vuur && O.a[a.naar] > 0 && N.a[a.naar] === O.a[a.naar] && N.o[a.naar] === O.o[a.naar]) {
      const f = a.naar; zeg('aanval', { p: v.p, v: O.o[f], van: a.van, naar: f, n: vuur.st.length, van0: O.a[a.van], n0: vuur.st.length, nV0: O.a[f], heer: 0 });
      zeg('vuur', { ...vuur, n: 0, strijd: true, v: O.o[f] }); zeg('afgeslagen', { f, uit: a.van, p: v.p, v: O.o[f], n: N.a[f] }); klaar.add(f); klaar.add(a.van);
    }
    if (ng && !zelfde) {
      zeg('aanval', { p: ng.p, v: ng.v, van: ng.van, naar: ng.naar, n: ng.n0, van0: O.a[ng.van], n0: ng.n0, nV0: O.a[ng.naar], heer: ng.heer & 1 }); klaar.add(ng.van);
      if (vuur && vuur.f === ng.naar) { zeg('vuur', { ...vuur, n: vuur.st.length - vuur.dood, strijd: true, v: ng.v }); af[0] -= vuur.dood; }
    }
    if (ng && zelfde) {
      klaar.add(ng.van); klaar.add(ng.naar);
      /* De Genade: er komen legers bij, aan een van de twee kanten */
      const bijA = og.n > 0 ? ng.n + af[0] - og.n : 0, bijV = N.a[ng.naar] + af[1] - O.a[ng.naar];
      if (og.n > 0 && ng.n > 0 && bijA > 0) zeg('versterk', { w: 0, p: ng.p, v: ng.v, van: ng.van, naar: ng.naar, n: bijA, n0: og.n });
      if (bijV > 0 && v.strijd == null) zeg('versterk', { w: 1, p: ng.p, v: ng.v, van: ng.van, naar: ng.naar, n: bijV, n0: O.a[ng.naar] });
      /* na het lopen komt het aanvalsleger terug bij de grens */
      if (!og.n && ng.n + af[0] > 0) zeg('hervat', { p: ng.p, v: ng.v, van: ng.van, naar: ng.naar, n: ng.n + af[0], n0: O.a[ng.van] });
      /* De Heer doet mee, als antwoord in het gevecht: dat leger wordt boos. Zit hij al bij het begin, dan hoort het bij de aanval */
      if (heer) zeg('heer', { p: heer & 2 ? ng.v : ng.p, van: ng.van, naar: ng.naar });
    }
    if (ng && ng.st && !(zelfde && og.worp === ng.worp)) {
      /* waarom raakt iemand makkelijker, en waarom zijn er stenen bij of af */
      const bonus = [[], []], V = heeft(N, ng.naar, 'vest');
      if (T[ng.van].t === 'D') bonus[0].push({ f: ng.van, wat: 'Woestijn' });
      if (heeftGebouwd(N, ng.van, 'toren')) bonus[0].push({ f: ng.van, wat: heeftGebouwd(N, ng.van, 'toren') > 1 ? '2 schutterstorens' : 'Schutterstoren' });
      if (ng.tor[0]) bonus[0].push({ f: ng.van, wat: 'De Heer' });
      if (V) bonus[1].push({ f: ng.naar, wat: hoofd(N, ng.naar) ? 'Hoofdstad' : V > 1 ? V + ' vestingen' : 'Vesting' });
      if (ng.tor[1]) bonus[1].push({ f: ng.naar, wat: 'De Heer' });
      zeg('worp', { g: JSON.parse(JSON.stringify(ng)), bonus, nA: ng.n + af[0], nV: N.a[ng.naar] + af[1] });
    }
    if (ng && (af[0] > 0 || af[1] > 0)) {
      const weg = zelfde && og.n > 0 && !ng.n && N.a[ng.van] > O.a[ng.van] ? N.a[ng.van] - O.a[ng.van] : 0; // hoeveel er na de doden weglopen uit het gevecht
      zeg('doden', { p: ng.p, v: ng.v, van: ng.van, naar: ng.naar, dA: af[0], dV: af[1], nA: ng.n + weg, nV: N.a[ng.naar], nA0: ng.n + weg + af[0], nV0: N.a[ng.naar] + af[1] }); klaar.add(ng.naar);
    }
    /* iemand legt een kaart af om te lopen: het aanvalsleger staat even weer in zijn eigen gebied */
    if (zelfde && og.n > 0 && !ng.n && N.a[ng.van] > O.a[ng.van]) zeg('terug', { p: og.p, van: og.van, naar: og.naar, n: N.a[og.van] - O.a[og.van], blijft: 0, n0: O.a[og.van] });
    if (og && !ng) {
      const f = og.naar; klaar.add(f); if (v.strijd == null) klaar.add(og.van);
      if (N.o[f] !== O.o[f] && N.o[f] === og.p) { const er = N.a[f]; if (!og.n) zeg('hervat', { p: og.p, v: og.v, van: og.van, naar: f, n: er, n0: O.a[og.van] }); zeg('verover', { f, uit: og.van, van: O.o[f], naar: N.o[f], n: er, strijd: true }); }
      else if (og.n && N.a[og.van] > O.a[og.van]) zeg('terug', { p: og.p, van: og.van, naar: f, n: N.a[og.van] - O.a[og.van], blijft: 0, n0: O.a[og.van] });
      else if (og.n || v.strijd == null) zeg('afgeslagen', { f, uit: og.van, p: og.p, v: og.v, n: N.a[f] });
    }
    if (v.strijd == null && (v.t === 'loop' || v.t === 'over' || v.t === 'aanval' && !og && !ng && !klaar.has(a.van))) lopen();

    /* ---------- het oordeel: het komt erboven hangen, wordt misschien weggestuurd met De Genade, en valt ---------- */
    const ob = O.bom[0], nb = N.bom[0], valt = N.knal != null;
    if (!ob && (nb || valt)) zeg('oordeel-leg', { f: nb ? nb.f : N.knal, p: v.p, valt });
    if (ob && (nb ? nb.f : N.knal) !== ob.f) zeg('oordeel-schuift', { van: ob.f, naar: nb ? nb.f : N.knal, valt });
    if (valt) { const f = N.knal; zeg('oordeel-valt', { f, doden: Math.max(0, O.a[f] - N.a[f]), n0: O.a[f], n: N.a[f], steden: O.c[f].length - N.c[f].length, leegNu: O.o[f] !== N.o[f], eigenaar: O.o[f] }); klaar.add(f); klaar.add('c' + f); }

    /* De Vrouw: muren die erbij komen. Een muur gaat alleen weg door een oordeel, dat hem van het bord schopt */
    const om = O.muur || [], nm = N.muur || [], zelfdeMuur = (l, m) => l.some(x => x.a === m.a && x.b === m.b), bij = nm.filter(m => !zelfdeMuur(om, m)), weg = om.filter(m => !zelfdeMuur(nm, m));
    if (bij.length) zeg('muur-zet', { f: bij[0].a, muren: bij });
    /* wat om een gevallen oordeel staat wordt door de klap van het bord geschopt, de rest klapt plat */
    const klap = ev.filter(e => e.t === 'oordeel-valt'), plat = weg.filter(m => { const k = klap.find(e => e.f === m.a || e.f === m.b); if (k) (k.muren ||= []).push(m); return !k; }); if (plat.length) zeg('muur-weg', { muren: plat });

    /* steden */
    for (let f = 0; f < NV; f++) {
      if (klaar.has('c' + f)) continue; const oc = O.c[f], nc = N.c[f];
      for (let j = 0; j < Math.max(oc.length, nc.length); j++) {
        if (oc[j] === nc[j]) continue;
        if (nc[j]) zeg('bouw', { f, plek: j, soort: nc[j], was: oc[j] || null, p: N.o[f], licht: !!(N.vraag && N.vraag.t === 'loop' && !N.g) });
        else zeg('sloop', { f, plek: j, soort: oc[j] });
      }
    }

    /* legers die erbij komen of verdwijnen zonder dat iets hierboven het verklaart */
    let k = 0;
    for (let f = 0; f < NV; f++) {
      const d = N.a[f] - O.a[f]; if (!d || klaar.has(f)) continue;
      if (d > 0) zeg('plaats', { f, n: d, n0: O.a[f], p: N.o[f], samen: k++ > 0 });
      else zeg('sterf', { f, n: -d, n0: O.a[f], samen: k++ > 0 });
    }
    for (let f = 0; f < NV; f++) if (O.o[f] !== N.o[f] && N.o[f] >= 0 && !ev.some(e => e.t === 'verover' && e.f === f) && !klaar.has(f)) zeg('verover', { f, van: O.o[f], naar: N.o[f], n: N.a[f], strijd: false, samen: true });

    /* grote aankondigingen: de middelste hoofdstad wisselt van eigenaar, of iemand verliest zijn laatste gebied */
    if (N.o[0] !== O.o[0] && N.o[0] >= 0 && N.rd > 0) zeg('hoofdstad', { van: O.o[0], naar: N.o[0] });
    if (N.rd > 0) for (let p = 0; p < 4; p++) if (O.o.includes(p) && !N.o.includes(p)) { const f = O.o.lastIndexOf(p), door = N.o[f]; zeg('verslagen', { p, door: door >= 0 ? door : -1 }); }

    /* Het Duivelspact: gehaalde contracten, en nieuwe rollen op het bord */
    if (N.pact) { for (const b of N.beloond || []) zeg('contract', { ...b });
      const al = CONTRACT.alle(O), nu = CONTRACT.alle(N), zelf = (a, b) => a.p === b.p && a.f === b.f && a.k === b.k, nieuw = nu.filter(c => !al.some(x => zelf(x, c))), oud = al.filter(c => !nu.some(x => zelf(x, c)) && !(N.beloond || []).some(b => zelf(b, c)));
      if (nieuw.length || oud.length) zeg('contract-nieuw', { nieuw, oud }); }
    /* minor arcana, missies, upgrades */
    k = 0;
    for (let p = 0; p < 4; p++) { const d = N.mana[p] - O.mana[p]; if (d) zeg('mana', { p, d, bron: d > 0 && N.rd !== O.rd ? T.flatMap((_, f) => hoofd(N, f) && N.o[f] === p ? [f] : []) : [], samen: k++ > 0 }); }
    for (let p = 0; p < 4; p++) for (const c of N.up[p]) if (!O.up[p].includes(c)) zeg('upgrade', { p, c });
    if (N.open > O.open) for (let i = O.open; i < N.open; i++) zeg('zegel-open', { k: N.zs[i], i });
    for (let p = 0; p < 4; p++) for (const z of N.gehaald[p]) if (!O.gehaald[p].includes(z)) zeg('zegel', { k: z, i: N.zs.indexOf(z), p, punten: MISSIE[z].p });
    /* iemand heeft nu genoeg punten en wint dus na deze ronde als niemand iets doet */
    if (!N.einde && N.rd) for (let p = 0; p < 4; p++) if (punten(N, p) >= REGELS.winPunten && punten(O, p) < REGELS.winPunten) zeg('bijna', { p, punten: punten(N, p) });

    /* ronde, beurt, einde */
    if (N.rd !== O.rd && N.rd > 0) zeg('ronde', { rd: N.rd, laatste: N.rd >= REGELS.rondes, i: N.rd > 1 && N.open > O.open ? N.open - 1 : -1, k: N.rd > 1 && N.open > O.open ? N.zs[N.open - 1] : null });
    const nv = N.vraag;
    if (!N.einde && nv && nv.t === 'beurt' && N.rd > 0 && N.beurt !== O.beurt) zeg('beurt', { p: nv.p, mijn: N.o.flatMap((q, f) => q === nv.p ? [f] : []) });
    if (N.einde && !O.einde) zeg('einde', { p: N.einde.p, hoe: N.einde.hoe });
    /* deals, dreigementen en verraad: alles wat er sinds de oude stand gezegd is */
    if (N.pol && N.pol.praat) {
      const laatst = O.pol && O.pol.praat && O.pol.praat.length ? O.pol.praat[O.pol.praat.length - 1].nr : 0;
      const veld = m => { const t = [...(m.geef || []), ...(m.vraag || [])].find(t => t && t.k === 'vrede' && t.f !== undefined); return t ? t.f : null; };
      for (const m of N.pol.praat) if (m.nr > laatst) {
        if (m.t === 'deal') zeg(m.ja ? 'deal' : 'deal-nee', { van: m.van, naar: m.naar, f: m.ja ? veld(m) : null, geef: m.geef, vraag: m.vraag });
        else if (m.t === 'dreig' && m.ja) { if (dealVanMij(m)) zeg('deal', { van: m.van, naar: m.naar, f: null, geef: m.geef, vraag: m.vraag }); }   // hij ging overstag: dan is het gewoon een afspraak
        else if (m.t === 'dreig' && m.straf !== undefined) zeg('dreig', { van: m.van, naar: m.naar, f: m.straf });
        else if (m.t === 'breuk') zeg('verraad', { van: m.van, naar: m.naar, f: m.f === undefined ? null : m.f });
      }
    }
    /* de volgorde van een nieuwe ronde (Q): eerst wat er van de laatste zet nog moest gebeuren, dan de klok en het zegel, dan alle mana, dan pas de legers */
    if (ev.some(e => e.t === 'ronde') || (ev.some(e => e.t === 'mana' && e.d > 0) && ev.some(e => e.t === 'plaats') && !ev.some(e => e.t === 'kaart' || e.t === 'verover'))) {
      ev.map((e, i) => [e, i]).sort((a, b) => rang(a[0]) - rang(b[0]) || a[1] - b[1]).forEach((x, i) => { ev[i] = x[0]; });
      ev.forEach(e => { e.begin = rang(e); });
    }
    return ev;
  };

  /* ---------- dekjes: het oude aantal blijft staan tot de animatie het nieuwe laat zien ---------- */
  /* een dekje is een LEGER: losse stukken die zelf naar hun plek lopen (src/ani/leger.js) */
  const dekjes = {};
  const dek = (f, n, O, N) => {
    if (dekjes[f]) return dekjes[f];
    /* het echte leger gaat even uit beeld; een kopie met het oude aantal staat op zijn plek */
    const [x, y] = BORD.plek(f), L = LEGER.maak(n, O.o[f], x, y, f); if (!L) return null;
    WERELD.verberg('leger', f, true); L.nu = N.o[f]; return dekjes[f] = L;
  };
  /* erbij: een leeg gebied krijgt de kleur van de nieuwe eigenaar */
  const erbij = (f, lijst, hoe) => { const d = dekjes[f]; if (!d) return; if (!d.st.length) d.kleur(d.nu); d.voeg(lijst, hoe); };
  /* tel(f, n, hoe): het leger gaat naar het nieuwe aantal. hoe bij meer: 'val', 'land' of 'stil'; bij minder: 'dood' (van het bord geschopt, weg van het punt vanaf), 'waai' (weggeblazen) of niets (vertrokken) */
  const tel = (f, n, hoe, vanaf) => {
    const d = dekjes[f]; if (!d || d.doel === n) return;
    if (n > d.doel) erbij(f, WERELD.stuks(n - d.doel).map(ruiter => ({ ruiter })), hoe === 'val' || hoe === 'stil' ? hoe : 'land'); else d.haal(d.doel - n, hoe === 'dood' ? 'val' : hoe === 'waai' ? 'waai' : 'weg', vanaf);
  };
  /* neem(f, n): n legers vertrekken; geeft terug welke stukken dat zijn en waar ze stonden, zodat ze ergens anders kunnen aankomen */
  const neem = (f, n) => { const l = dekjes[f] ? dekjes[f].haal(n, 'weg') : [], P = stap && stap[0] === f ? stap[1] : null; if (P && P.length) { stap = null; l.forEach((q, i) => { q.van = P[i % P.length]; }); } return l; };
  /* koos iemand zijn doel op dit scherm, dan staan de aanvallers al bij de grens (AANVALSTAP) en beginnen ze daar */
  let stap = null;
  const tmps = [];
  const ruimDekjes = () => { for (const f in dekjes) { dekjes[f].weg(); delete dekjes[f]; } tmps.splice(0).forEach(e => e && e.remove && e.remove()); if (typeof WERELD !== 'undefined') WERELD.toonAlles(); polTerug(); };

  /* ---------- blijvend: het aanvalsleger en de stenen, afgeleid uit de stand ---------- */
  const strijd = { l: null, sleutel: '', stenen: null, worp: '' };
  /* waar staat wat bij een gevecht van `van` naar `naar` */
  const opstelling = (van, naar) => {
    const a = BORD.plek(van), b = BORD.plek(naar), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const afst = Math.min(l * .56, 140), leger = [b[0] - u[0] * afst, b[1] - u[1] * afst];
    const m = [(leger[0] + b[0]) / 2, (leger[1] + b[1]) / 2];
    /* de stenen liggen naast de lijn, aan de kant van het midden van het bord */
    let n = [-u[1], u[0]]; if (m[0] * n[0] + m[1] * n[1] > 0) n = [-n[0], -n[1]];
    return { a, b, u, n, leger, m, stenen: [m[0] + n[0] * 78, m[1] + n[1] * 78] };
  };
  const SC_STER = Array.from({ length: 20 }, (_, k) => { const a = k * Math.PI / 10 - Math.PI / 2, r = k % 2 ? 20 : 29; return (r * Math.cos(a)).toFixed(1) + ',' + (r * Math.sin(a)).toFixed(1); }).join(' ');
  const steenHtml = (d, kleur, raak, uit) => `<g opacity="${uit ? .35 : 1}">${raak ? `<polygon class="st-ster" points="${SC_STER}" fill="#ffd84a" stroke="#18121e" stroke-width="2.5" stroke-linejoin="round"/>` : ''}<rect x="-17" y="-17" width="34" height="34" rx="8" fill="${raak ? '#f4bd3a' : '#fff'}" stroke="${kleur}" stroke-width="4"/><text y="8" font-size="23" text-anchor="middle" font-family="Alegreya Sans,sans-serif" font-weight="800" fill="#10282c">${d}</text></g>`;
  /* de stenen van deze worp: twee rijen, boven de aanvaller en onder de verdediger */
  const legStenen = g => {
    const o = opstelling(g.van, g.naar), groep = BORD.maak('', o.stenen[0], o.stenen[1]), lijst = [];
    if (!groep) return null;
    [0, 1].forEach(w => {
      const l = g.st[w], kl = BORD.kleur(w ? g.v : g.p), m = Math.min(1, 5 / Math.max(5, l.length)), stap = 39 * m;
      l.forEach((d, i) => {
        const raak = d >= g.vanaf[w];
        const s = document.createElementNS('http://www.w3.org/2000/svg', 'g'); s.innerHTML = steenHtml(d, kl, raak);
        groep.appendChild(s); gsap.set(s, { x: (i - (l.length - 1) / 2) * stap, y: w ? 22 : -22, scale: m, transformOrigin: '50% 50%' });
        lijst.push({ el: s, w, raak, d });
      });
    });
    return { groep, lijst, o };
  };
  const worpSleutel = g => g && g.st ? JSON.stringify([g.van, g.naar, g.worp, g.st]) : '';
  /* wat van de politiek op het bord blijft liggen: het schildje van een vrede (d-vrede) en het zwaard van een dreigement. Alleen van deals waar je zelf in zit; zonder rand om het land (Q, 28-12 19:36) */
  const pol = { g: null, sl: '' };
  const zwaardHtml = p => `<path d="M0-300V0" stroke="#f0e4c4" stroke-width="2" stroke-dasharray="5 4"/><g transform="rotate(180)"><path d="M-5-46H5L7 4H-7Z" fill="#f4ead0" stroke="#18121e" stroke-width="3.5" stroke-linejoin="round"/><path d="M-17 4H17" stroke="${BORD.kleur(p)}" stroke-width="8" stroke-linecap="round"/><path d="M-17 4H17" fill="none" stroke="#18121e" stroke-width="2"/><path d="M0 8V22" stroke="#18121e" stroke-width="7" stroke-linecap="round"/></g>`;
  const syncPol = S => {
    const P = S.pol, vrede = [], dreig = [];
    if (P) {
      for (const d of P.deals || []) if (!d.uit && d.tot >= S.rd && dealVanMij({ van: d.a, naar: d.b })) for (const t of [...d.geef, ...d.vraag]) if (t.k === 'vrede' && t.f !== undefined && !vrede.includes(t.f)) vrede.push(t.f);
      for (const d of P.dreig || []) if (d.rd === S.rd && dealVanMij({ van: d.p, naar: d.q }) && !dreig.some(x => x.f === d.f)) dreig.push(d);
    }
    const sl = vrede.join() + '|' + dreig.map(d => d.f + ':' + d.p).join();
    if (sl === pol.sl && (!pol.g || pol.g.isConnected)) return;
    if (pol.g) { gsap.killTweensOf(pol.g.querySelectorAll('.zw')); pol.g.remove(); } pol.g = null; pol.sl = sl;
    if (!vrede.length && !dreig.length) return;
    const L = BORD.laag(); if (!L) return;
    pol.g = BORD.maak(vrede.map(f => { const p = BORD.plek(f); return `<g data-pol="deal${f}"><path transform="translate(${p[0] - 40} ${p[1] - 30})" d="M0-15Q10-11 14-12Q15 6 0 15Q-15 6-14-12Q-10-11 0-15Z" fill="#3fbf6a" stroke="#18121e" stroke-width="3" stroke-linejoin="round"/></g>`; }).join('')
      + dreig.map(d => { const p = BORD.plek(d.f); return `<g data-pol="dreig${d.f}" transform="translate(${p[0] + 30} ${p[1] - 62})"><g class="zw">${zwaardHtml(d.p)}</g></g>`; }).join(''));
    if (!pol.g) return;
    pol.g.setAttribute('pointer-events', 'none'); L.insertBefore(pol.g, L.firstChild);
    if (!ANI.RM) pol.g.querySelectorAll('.zw').forEach(z => gsap.fromTo(z, { rotation: -7, svgOrigin: '0 -300' }, { rotation: 7, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
  };
  /* zolang de scène van een dreigement speelt, hangt het zwaard er zelf nog niet */
  const polWeg = (t, f) => { const x = pol.g && pol.g.querySelector(`[data-pol="${t}${f}"]`); if (x) x.setAttribute('visibility', 'hidden'); };
  const polTerug = () => { if (pol.g) pol.g.querySelectorAll('[visibility]').forEach(x => x.removeAttribute('visibility')); };
  const sync = S => {
    if (typeof TERUGBLIK !== 'undefined') TERUGBLIK.bij(S);
    if (typeof VOLGORDE !== 'undefined' && S) VOLGORDE.kleed(S);
    if (typeof MANAPOT !== 'undefined') MANAPOT.kleed(S);
    if (!ANI.inst.aan || typeof gsap === 'undefined' || !BORD.kaart() || !S || BORD.kaart().closest('[hidden]')) { ruimStrijd(); if (typeof gsap !== 'undefined') { if (BORD.ingezoomd()) BORD.camUit(0); BORD.spot(null, 0); } return; }
    BORD.leg(); syncPol(S);
    /* de schijnwerper gaat ook uit als het bord niet ingezoomd was: bij een gevecht op het slagveld blijft het bord heel in beeld,
       en dan bleef alles donker behalve de twee gebieden (Q, 28-12 13:35) */
    const kijk = bezig ? null : VECHTVAK.camera(); if (kijk) BORD.cam(...kijk, ANI.RM ? 0 : .7); /* de camera gaat naar waar je aanvalt of vecht */
    if ((!S.g || S.vraag && S.vraag.t === 'loop') && !bezig) { if (!kijk && BORD.ingezoomd() && !meekijk.blijf) BORD.camUit(); BORD.spot(null); }
    const g = S.g, balk = g && SLAGVELD.kijkt(g.p, g.v), sl = g ? `${g.van}>${g.naar}:${g.n}` : '';
    if (sl !== strijd.sleutel && !bezig) {
      if (strijd.l) strijd.l.weg(); strijd.l = null; strijd.sleutel = sl;
      if (g && g.n > 0) { const o = opstelling(g.van, g.naar); strijd.l = LEGER.maak(g.n, g.p, o.leger[0], o.leger[1]); }
    }
    if (g && g.heer & 1) BOOS.kleed(strijd.l, 1); /* met De Heer blijft het aanvalsleger rood tot het gevecht klaar is */
    const ws = balk || g && alleenKijken(g) ? '' : worpSleutel(g); /* kijk je alleen mee, dan zie je de legers vechten en geen stenen (Q, 28-12 21:10) */
    if (ws !== strijd.worp && !bezig) {
      if (strijd.stenen) strijd.stenen.groep.remove(); strijd.stenen = null; strijd.worp = ws;
      if (ws) strijd.stenen = legStenen(g);
    }
  };
  /* scènes zetten het aanvalsleger en de stenen zelf neer; de sleutel zorgt dat sync ze daarna met rust laat */
  const zetLeger = (van, naar, p, n) => {
    if (strijd.l) strijd.l.weg(); strijd.l = null; strijd.sleutel = n > 0 ? `${van}>${naar}:${n}` : '';
    if (n > 0) { const o = opstelling(van, naar); strijd.l = LEGER.maak(n, p, o.leger[0], o.leger[1]); }
    return strijd.l;
  };
  /* slaLeger(n): het aanvalsleger gaat naar n, en wie wegvalt wordt van het bord geschopt (of vertrekt). Geeft terug wie dat waren */
  const slaLeger = (n, hoe = 'val', vanaf) => { if (!strijd.l) return []; strijd.sleutel = strijd.sleutel.replace(/:.*/, ':' + n); return strijd.l.haal(strijd.l.doel - n, hoe, vanaf); };
  const zetStenen = g => { if (strijd.stenen) strijd.stenen.groep.remove(); strijd.stenen = legStenen(g); strijd.worp = worpSleutel(g); return strijd.stenen; };
  const ruimStrijd = () => { if (strijd.l) strijd.l.weg(); if (strijd.stenen) strijd.stenen.groep.remove(); strijd.l = strijd.stenen = null; strijd.sleutel = strijd.worp = ''; };

  /* ---------- speel: alle gebeurtenissen achter elkaar, en dan verder ---------- */
  let bezig = null, beurtNr = 0;
  /* een gevecht tussen anderen, dat dit scherm niet volledig toont (zelfde regel als `kort` in scenes/gevecht.js) */
  const alleenKijken = g => typeof mens === 'function' && typeof S !== 'undefined' && !!S && S.mens.length > 0 && !SLAGVELD.kijkt(g.p, g.v) && !mens(g.p) && !(g.v >= 0 && mens(g.v));
  /* MEEKIJKEN (Q, 28-12 21:01): doet een ander iets op het bord, dan zoomt de camera daar een beetje op in, zodat je meteen ziet waar het gebeurt.
     Tussen twee zetten van dezelfde speler blijft hij even staan (blijf), anders gaat het beeld steeds heen en weer; daarna zoomt hij rustig uit. */
  const meekijk = { blijf: false, klok: null, Z: 1.5, SOORT: new Set(['loop', 'plaats', 'bouw', 'sloop', 'verover', 'oogst', 'terug']) };
  const meekijkPlek = (ev, O, N, v) => {
    if (!v || !(v.p >= 0) || O.g || N.g || typeof mens !== 'function' || typeof scherm === 'undefined' || mens(v.p) && v.p === scherm) return null;
    const l = []; for (const e of ev) if (meekijk.SOORT.has(e.t)) for (const f of e.velden || [e.f, e.van, e.naar]) if (f != null && f >= 0) l.push(BORD.plek(f));
    if (!l.length) return null; const xs = l.map(q => q[0]), ys = l.map(q => q[1]), th = BORD.thuisVb();
    if (Math.max(...xs) - Math.min(...xs) > th.w / meekijk.Z * .8 || Math.max(...ys) - Math.min(...ys) > th.h / meekijk.Z * .7) return null;   // te ver uit elkaar: dan blijft het hele bord in beeld
    return [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2 - 30];
  };
  const meekijkUit = () => { clearTimeout(meekijk.klok); meekijk.blijf = false; if (!bezig && !(typeof S !== 'undefined' && S && S.g) && BORD.ingezoomd()) BORD.camUit(.9); };
  const stop = () => { if (bezig) { const b = bezig; bezig = null; b.los(); b.tl.progress(1); b.klaar(); } ruimDekjes(); };
  const speel = (O, N, v, a, opties) => {
    stop();
    if (!ANI.aan() || (opties && opties.vlug)) { sync(N); return Promise.resolve(0); }
    let ev; try { ev = verschil(O, N, v, a); } catch (e) { console.error(e); ev = []; }
    /* kijkt er iemand mee, dan draait het zegel straks om in zijn eigen kaartje (ZEGELOPEN), niet ook nog hier */
    if (ZEGELOPEN.kijkt()) ev = ev.filter(e => e.t !== 'zegel-open');
    if (!ev.length) { sync(N); return Promise.resolve(0); }
    if (typeof POPPEN !== 'undefined') POPPEN.gebeurt(ev, N); /* de poppetjes reageren op de achtergrond, hier wacht niets op */
    BORD.laag(); stap = null;
    for (const e of ev) if ((e.t === 'aanval' || e.t === 'loop') && !stap) { const P = AANVALSTAP.stond(e.van, e.naar); if (P) { stap = [e.van, P]; e.klaar = P; } }
    let wacht = null, extra = 0;   // wacht: de gespeelde kaart van een ander, die blijft liggen tot je hem wegklikt
    const tl = gsap.timeline({ paused: true }), ctx = { O, N, los: f => dekjes[f], dek: (f, n) => dek(f, n == null ? O.a[f] : n, O, N), tel, strijd, opstelling, legStenen, neem, erbij, slaLeger, veldKleur, worpSleutel, zetLeger, zetStenen, tmp: e => { tmps.push(e); return e; } };
    /* dekjes eerst: overal waar het aantal verandert blijft het oude aantal staan */
    for (const e of ev) {
      if (e.t === 'plaats' || e.t === 'sterf') dek(e.f, e.n0, O, N);
      if (e.t === 'oogst') e.velden.forEach((f, i) => dek(f, e.n0[i], O, N));
      if (e.t === 'loop') { dek(e.van, e.van0, O, N); const d = dek(e.naar, e.naar0, O, N); if (d && N.o[e.naar] < 0) d.nu = e.p; }
      if (e.t === 'versterk' && e.w) dek(e.naar, e.n0, O, N);
      if (e.t === 'hervat') dek(e.van, e.n0, O, N);
      if (e.t === 'aanval') dek(e.van, e.van0, O, N);
      if (e.t === 'doden') dek(e.naar, e.nV0, O, N);
      if (e.t === 'oordeel-valt') dek(e.f, e.n0, O, N);
      if (e.t === 'muur-weg' || e.t === 'oordeel-valt' && e.muren) e.stukken = e.muren.flatMap(m => MUURSPEL.maak(ctx, m)); /* ze blijven staan tot ze aan de beurt zijn */
      if (e.t === 'muur-zet') e.muren.forEach(m => WERELD.verberg('muur', MUUR.sleutel(m), true));
      if (e.t === 'contract') e.stuk = CONTRACTSPEL.maak(ctx, e); /* de rol blijft liggen tot hij aan de beurt is */
      if (e.t === 'contract-nieuw') e.stukken = e.oud.map(c => CONTRACTSPEL.maak(ctx, c)).filter(Boolean);
      if (e.t === 'contract-nieuw') e.nieuw.forEach(c => WERELD.verberg('contract', c.p + '-' + c.f, true));
      if (e.t === 'oordeel-leg') { WERELD.verberg('zwaard', e.f, true); if (O.a[e.f] > 0) dek(e.f, O.a[e.f], O, N); }
      if (e.t === 'oordeel-schuift') { WERELD.verberg('zwaard', e.naar, true); for (const f of [e.van, e.naar]) if (O.a[f] > 0) dek(f, O.a[f], O, N); }
      if (e.t === 'verover' && e.strijd) dek(e.f, O.a[e.f], O, N);
      if (e.t === 'mana') MANAPOT.houd({ ...e, ctx });
      if (e.t === 'ronde' && e.i >= 0) WERELD.verberg('zegel', e.i, true);
      if (e.t === 'zegel') WERELD.verberg('zegel', e.i + '-' + e.p, true);
      if (e.t === 'dreig' && e.f != null) polWeg(e.t, e.f);
      /* wat er stond blijft staan tot de scène het weghaalt */
      if (e.t === 'bouw' || e.t === 'sloop') WERELD.stadPas(e.f, e.plek, { soort: e.t === 'bouw' ? e.was : e.soort });
      if (e.t === 'oordeel-valt') O.c[e.f].forEach((soort, j) => WERELD.stadPas(e.f, j, { soort }));
      if (e.t === 'terug' && e.n0 != null) dek(e.van, e.n0, O, N);
    }
    clearTimeout(meekijk.klok); meekijk.blijf = false; const kijk = meekijkPlek(ev, O, N, v); let kijkVanaf = null;
    let stuk = -1, vanaf = 0, hoeveel = 0;
    for (const e of ev) {
      const s = ANI.maak(e.t, Object.assign({ ctx }, e)); if (!s) continue;
      /* de aankondiging van de beurt komt pas als al het andere klaar is, anders valt het doek voor de klok of een kaart */
      if (e.begin && VLOT[e.t]) s.timeScale(VLOT[e.t]);
      if (e.begin !== undefined && e.begin !== stuk) { stuk = e.begin; vanaf = tl.duration(); hoeveel = 0; tl.add(s, vanaf); }
      else if (TRAP[e.begin]) tl.add(s, vanaf + Math.min(.4, ++hoeveel * TRAP[e.begin]));
      else tl.add(s, NA.has(e.t) && !e.samen ? tl.duration() : e.samen ? '<0.08' : '>');
      if (e.t === 'ronde') extra = s.duration(); // Q koos het tempo van de rondemarkering zelf
      if (e.t === 'kaart') extra = s.duration() / 2;   // de kaart kreeg twee keer zoveel tijd; de rest van de rij gaat daar niet sneller door
      if (e.t === 'oordeel-leg' && e.valt) extra += s.duration();   // het valt meteen: allebei krijgen ze hun tijd
      if (s.houd && !(opties && opties.door)) wacht = { van: s.startTime(), tot: s.startTime() + s.houd, hint: s.hint, zelf: s.zelf };
      if (kijk && kijkVanaf === null && meekijk.SOORT.has(e.t)) kijkVanaf = s.startTime();
      if (typeof GELUID !== 'undefined') tl.call(GELUID.speel, [e.t, e], s.startTime());
    }
    if (kijk && kijkVanaf !== null) { meekijk.blijf = true; tl.call(() => BORD.cam(kijk[0], kijk[1], meekijk.Z, .8), null, Math.max(0, kijkVanaf - .25)); tl.to({}, { duration: .7 }); /* even blijven kijken */ }
    const duur = tl.duration();
    if (!duur) { ruimDekjes(); sync(N); return Promise.resolve(0); }
    /* een lange rij (het begin van een ronde) speelt sneller af, zodat het nooit sleept */
    /* de snelheid die de speler in het menu koos telt mee, en zetten van een computerspeler gaan iets vlotter */
    /* een scène die `lang` heet (het einde, een nieuw zegel) krijgt de tijd die hij nodig heeft */
    const lang = ev.some(e => ANI.scenes[e.t] && ANI.scenes[e.t].lang);
    const begin = ev.some(e => e.begin === 1), ts = lang ? 1 : Math.max(1, (duur - extra) / (begin ? 6 : 4.5)) * Math.min(2.4, Math.max(.7, (opties && opties.snel) || 1));
    tl.timeScale(ts); LEGER.tempo(ts);
    const nr = ++beurtNr;
    return new Promise(res => {
      let af = false;
      /* tikken versnelt wat er speelt, twee keer tikken slaat het over (m-tempo) */
      let tik = 0; const opTik = e => { if (af || e.target.id === 'ani-dek') return; if (++tik === 1) tl.timeScale(ts * 3); else { los(); tl.progress(1); klaar(); } };
      addEventListener('pointerdown', opTik, true);
      /* de kaart van een ander blijft een paar tellen liggen en gaat dan vanzelf weg. Een klik of toets doet hem eerder weg, en telt niet voor wat eronder ligt */
      let dek0 = null, vanzelf = null, grens = null;
      const opToets = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); weg(); } };
      const los = () => { wacht = null; clearTimeout(vanzelf); if (dek0) { dek0.remove(); dek0 = null; removeEventListener('keydown', opToets, true); } };
      const weg = e => { if (!wacht || af) return; const t = wacht.tot; los(); zetGrens(); if (tl.time() < t) tl.time(t, false); tl.play();
        const onder = e && e.clientX != null && document.elementFromPoint(e.clientX, e.clientY), knop = onder && onder.closest('#k-vlug,[data-doe="vlug"],#menu'); if (knop) knop.click(); };
      const zetGrens = () => { clearTimeout(grens); grens = setTimeout(klaar, lang ? duur * 1000 + 1500 : Math.max(6500, begin ? duur * 1000 / ts + 3000 : 0) + extra * 2000 / ts); };
      if (wacht) {
        tl.call(() => { if (!wacht || dek0) return; dek0 = SC.el('', ''); dek0.id = 'ani-dek'; dek0.addEventListener('click', weg); addEventListener('keydown', opToets, true); }, null, wacht.van);
        tl.call(() => { if (!wacht) return; tl.pause(); clearTimeout(grens);
          vanzelf = setTimeout(weg, wacht.zelf || (ONLINE.aan ? 6000 : 2500)); /* de kaart van een ander gaat na een paar tellen vanzelf door; klikken of een toets mag ook (Q, 28-12 21:01) */ }, null, wacht.tot);
      }
      const klaar = () => { if (af) return; af = true; clearTimeout(grens); los(); if (meekijk.blijf) meekijk.klok = setTimeout(meekijkUit, 1600); removeEventListener('pointerdown', opTik, true); if (bezig && bezig.nr === nr) bezig = null; ruimDekjes(); sync(typeof S !== 'undefined' && S ? S : N); res(duur / ts * 1000 / ANI.inst.tempo); };
      bezig = { tl, klaar, nr, los, tik: () => opTik({ target: {} }) };
      /* wie nog omvalt of naar zijn plek loopt mag dat afmaken */
      const uitlopen = () => { const r = af ? -9 : LEGER.rest(); if (r > -.06) gsap.delayedCall(Math.max(0, r) + .02, uitlopen); else klaar(); };
      tl.eventCallback('onComplete', uitlopen); tl.play();
      zetGrens();
    });
  };

  return { zwaardHtml, verschil, speel, stop, sync, opstelling, legStenen, steenHtml, get bezig() { return !!bezig; }, tik: () => { if (bezig) bezig.tik(); } };
})();
