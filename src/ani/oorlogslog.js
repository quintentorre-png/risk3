/* OORLOGSLOG · schrijft tijdens het spelen op wat er op het bord gebeurt. Leest alleen de stand en staat er los van.
   Hier komen de cijfers op het scherm van de winnaar vandaan (scherm/cijfers.js), en later de terugblik.
   noteer(L, S) vergelijkt met wat er het laatst genoteerd is. L.e = de gebeurtenissen, kort: een heel potje is ongeveer 8 kB.
   r [ronde] · + [speler, gebied, n] legers erbij · - [gebied, n] legers weg · l [speler, van, naar, n] lopen · n idem, een leeg gebied in
   a [speler, verdediger, van, naar, n, 1 = weer terug bij de grens] aanval · h [speler, van, n] versterking · w [verlies aanvaller, verlies verdediger] worp
   v [speler, gebied, n] veroverd · x [speler, van, naar] afgeslagen · s [speler, van, n] gestopt, terug naar huis
   b / k [gebied, steden] stad gebouwd / weg · o [gebied, speler, id] oordeel gelegd · m [van, naar, id] verhuist · O [gebied, id, doden, eigenaar, steden] valt
   z [missie, speler] missie gehaald · q [n, weg] zoveel missies open geweest, zoveel weer weg · e [speler, hoe] einde. test/oorlogslog.js speelt het na en vergelijkt. */
const OORLOGSLOG = (() => {
  const foto = S => ({ rd: S.rd, o: [...S.o], a: [...S.a], c: S.c.map(c => [...c]), bom: S.bom.map(b => ({ id: b.id, f: b.f, p: b.p })), b: S.b ? S.b.p : -1, g: S.g && { p: S.g.p, v: S.g.v, van: S.g.van, naar: S.g.naar, n: S.g.n, n0: S.g.n0, verlies: [...S.g.verlies] }, geh: S.gehaald.map(l => [...l]), open: S.open, weg: S.weg });
  const nieuw = () => ({ begin: null, oud: null, e: [] });
  const noteer = (L, S) => {
    if (S.spoor || !S.rd) return L;                              // de opzet is geheim tot iedereen klaar is
    const N = foto(S); if (!L.begin) { L.begin = { o: N.o, a: N.a, c: N.c, geh: N.geh, rd: N.rd, zs: [...S.zs], open: N.open, weg: N.weg }; L.oud = N; L.e.push(['r', N.rd]); return L; }
    const O = L.oud, e = L.e, start = e.length, klaar = new Set(), og = O.g, ng = N.g, zelfde = og && ng && og.van === ng.van && og.naar === ng.naar && og.p === ng.p;
    /* recht = wat het gevecht zelf al verklaart; wat er dan nog verschilt is lopen of erbij krijgen */
    const recht = {}, d = f => N.a[f] - O.a[f] + (recht[f] || 0), strijd = [], tel = (f, n) => { recht[f] = (recht[f] || 0) + n; };
    /* het oordeel valt meteen, of hangt er even terwijl iemand De Genade mag spelen */
    const ob = O.bom[0], nb = N.bom[0], kn = S.knal, hier = nb ? nb.f : kn, id = (ob || nb || { id: S.beurt }).id;
    if (!ob && hier != null) e.push(['o', hier, nb ? nb.p : O.b, id]); else if (ob && hier != null && hier !== ob.f) e.push(['m', ob.f, hier, id]);
    if (kn != null) { e.push(['O', kn, id, Math.max(0, -d(kn)), N.o[kn], N.c[kn]]); if (d(kn) > 0) e.push(['+', N.o[kn], kn, d(kn)]);   // de nieuwe ronde gaf er meteen weer een leger bij
      klaar.add(kn); }
    /* het gevecht */
    if (og && !ng) { const f = og.naar;
      if (N.o[f] !== O.o[f] && N.o[f] === og.p) { if (O.a[f] > 0) strijd.push(['w', 0, O.a[f]]); const er = N.a[f]; if (!og.n) { strijd.push(['a', og.p, og.v, og.van, f, er, 1]); tel(og.van, er); } strijd.push(['v', og.p, f, er]); klaar.add(f); }
      else if (og.n > 0 && d(og.van) > 0) { const n = Math.min(og.n, d(og.van)); strijd.push(['s', og.p, og.van, n]); tel(og.van, -n); }
      else if (og.n > 0) strijd.push(['x', og.p, og.van, f]); }
    if (ng) { const [x, y] = ng.verlies.map((n, w) => n - (zelfde ? og.verlies[w] : 0)), w = x || y ? [['w', x, y]] : []; tel(ng.naar, y);
      if (!zelfde) { strijd.push(['a', ng.p, ng.v, ng.van, ng.naar, ng.n0], ...w); tel(ng.van, ng.n0); }
      else if (!og.n && ng.n + x > 0) { strijd.push(['a', ng.p, ng.v, ng.van, ng.naar, ng.n + x, 1], ...w); tel(ng.van, ng.n + x); }   // hij liep even weg en is terug
      else { const thuis = og.n > 0 && !ng.n && d(ng.van) > 0 ? d(ng.van) : 0, bij = thuis ? 0 : ng.n + x - og.n;
        if (bij > 0) strijd.push(['+', ng.p, ng.van, bij], ['h', ng.p, ng.van, bij]); strijd.push(...w); if (thuis) { strijd.push(['s', ng.p, ng.van, thuis]); tel(ng.van, -thuis); } } }
    if (!og) e.push(...strijd);
    /* lopen: van het ene gebied naar het andere van dezelfde speler, of een leeg gebied in. In een vulkaan verbrandt er soms een deel */
    const min = O.a.map((_, f) => f).filter(f => !klaar.has(f) && d(f) < 0), plus = O.a.map((_, f) => f).filter(f => !klaar.has(f) && d(f) > 0), vuur = S.vuur && !(ng && !zelfde) && !(O.a[S.vuur.f] > 0 && O.o[S.vuur.f] !== S.vuur.p) ? S.vuur : null;   // wie een bezette vulkaan aanvalt en helemaal verbrandt, komt er nooit aan
    if (min.length === 1 && (plus.length === 1 || vuur && !plus.length) && -d(min[0]) === (plus.length ? d(plus[0]) : 0) + (vuur ? vuur.dood : 0)) { const [f] = min, t = plus.length ? plus[0] : vuur.f; e.push([O.o[t] !== O.o[f] ? 'n' : 'l', O.o[f], f, t, -d(f)]); if (vuur && vuur.dood) e.push(['-', t, vuur.dood]); }
    else { min.forEach(f => e.push(['-', f, -d(f)])); plus.forEach(f => e.push(['+', N.o[f], f, d(f)])); }
    if (og) e.push(...strijd);
    /* steden */
    O.c.forEach((c, f) => { const n = N.c[f]; if (JSON.stringify(c) !== JSON.stringify(n) && !e.some((x, i) => i >= start && x[0] === 'O' && x[1] === f)) e.push([n.length < c.length ? 'k' : 'b', f, n]); });
    N.geh.forEach((l, p) => l.forEach(k => { if (!O.geh[p].includes(k)) e.push(['z', k, p]); }));
    if (N.open > O.open) e.push(['q', N.open, N.weg]);
    if (N.rd !== O.rd) e.push(['r', N.rd]);
    if (S.einde && !(e.at(-1) || [])[0].startsWith('e')) e.push(['e', S.einde.p, S.einde.hoe]);
    L.oud = N; return L;
  };
  /* het logboek naspelen: begin geeft de beginstand, stap doet een gebeurtenis. g = het gevecht dat loopt */
  const begin = L => ({ o: [...L.begin.o], a: [...L.begin.a], c: L.begin.c.map(c => [...c]), geh: L.begin.geh.map(l => [...l]), rd: L.begin.rd, g: null });
  const stap = (R, x) => { const { o, a, c } = R, [t, p, q, r, s, u] = x, min = (f, n) => { a[f] -= n; if (a[f] <= 0) { a[f] = 0; o[f] = -1; } };
    if (t === 'r') R.rd = p; else if (t === '+') { o[q] = p; a[q] += r; } else if (t === '-') min(p, q);
    else if (t === 'l' || t === 'n') { min(q, s); o[r] = p; a[r] += s; }
    else if (t === 'a') { a[r] -= u; R.g = { p, v: q, van: r, naar: s, n: u }; } else if (t === 'h') { min(q, r); if (R.g) R.g.n += r; }
    else if (t === 'w') { if (R.g) { R.g.n -= p; a[R.g.naar] -= q; } } else if (t === 'v') { o[q] = p; a[q] = r; R.g = null; } else if (t === 'x') { R.g = null; } else if (t === 's') { a[q] += r; o[q] = p; R.g = null; }
    else if (t === 'O') { a[p] -= r; o[p] = s; c[p] = [...u]; } else if (t === 'b' || t === 'k') c[p] = [...q]; else if (t === 'z') R.geh[q].push(p);
    return R; };
  /* per speler geteld: aanvallen, veroverd, verslagen, verloren, steden */
  const cijfers = L => { const R = begin(L), van = {}, uit = [0, 1, 2, 3].map(() => ({ aanvallen: 0, veroverd: 0, verslagen: 0, verloren: 0, steden: 0 }));
    const dood = (wie, door, n) => { if (!(n > 0)) return; if (wie >= 0) uit[wie].verloren += n; if (door >= 0 && door !== wie) uit[door].verslagen += n; };
    for (const x of L.e) { const [t, p, q, r, s] = x, g = R.g;
      if (t === 'a') uit[p].aanvallen += x[6] ? 0 : 1; else if (t === 'n') uit[p].veroverd++; else if (t === 'w' && g) { dood(g.p, g.v, p); dood(g.v, g.p, q); }
      else if (t === 'v') { uit[p].veroverd++; if (g) dood(g.p, g.v, g.n - r); } else if (t === 'x' && g) dood(g.p, g.v, g.n); else if (t === 's' && g) dood(g.p, g.v, g.n - r);
      else if (t === 'o') van[r] = q; else if (t === 'O') dood(R.o[p], van[q], r); else if (t === 'b' && R.o[p] >= 0) uit[R.o[p]].steden++;
      stap(R, x); }
    return uit; };

  /* het logboek van het potje op tafel. Het blijft bewaard als je de pagina ververst, en een zet terugnemen haalt ook hier de laatste regels weg */
  let nu = null, id = '', sporen = [];
  const bij = S => { if (!S || S.spoor || !S.rd || typeof LAB !== 'undefined' && LAB) return;
    const wie = [S.start, S.plek, S.stuk, S.lot, S.los].join('/'), oud = L => !!(L && L.oud && S.rd < L.oud.rd);   // de loting is de naam van het potje; S.zaad verandert bij elke worp
    if (id !== wie || oud(nu) && !sporen.some(s => s.oud.rd === S.rd)) { id = wie; sporen = []; let b = null; try { b = JSON.parse(localStorage.getItem('risk3-oorlog')); } catch {} nu = b && b.id === wie && !oud(b.L) ? b.L : nieuw(); }
    const merk = JSON.stringify([S.log.length, S.rd, S.o, S.a, S.c, S.bom, S.g && [S.g.van, S.g.naar, S.g.n, S.g.verlies], S.gehaald, S.open]), i = sporen.findIndex(s => s.merk === merk);
    if (i === sporen.length - 1 && i >= 0 && !S.einde) return;
    if (i >= 0) { nu.e.length = sporen[i].n; nu.oud = sporen[i].oud; sporen.length = i + 1; if (!S.einde) return; }
    noteer(nu, S); sporen.push({ merk, n: nu.e.length, oud: nu.oud }); if (sporen.length > 40) sporen.shift();
    try { localStorage.setItem('risk3-oorlog', JSON.stringify({ id, L: nu })); } catch {} };
  return { nieuw, noteer, begin, stap, cijfers, bij, get nu() { return nu; }, set nu(L) { nu = L; } };
})();
