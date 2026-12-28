/* OORLOGSLOG · schrijft tijdens het spelen op wat er op het bord gebeurt. Leest alleen de stand en staat er los van.
   Hier komen de cijfers op het scherm van de winnaar vandaan (scherm/cijfers.js), en later de terugblik.
   noteer(L, S) vergelijkt met wat er het laatst genoteerd is. L.e = de gebeurtenissen, kort: een heel potje is ongeveer 8 kB.
   r [ronde] · + [speler, gebied, n] legers erbij · - [gebied, n] legers weg · l [speler, van, naar, n] lopen · n idem, een leeg gebied in
   a [speler, verdediger, van, naar, n] aanval · h [speler, van, n] versterking · w [verlies aanvaller, verlies verdediger] worp
   v [speler, gebied, n] veroverd · x [speler, van, naar] afgeslagen · s [speler, van, n] gestopt, terug naar huis
   b / k [gebied, steden] stad gebouwd / weg · o [gebied, speler, id] oordeel gelegd · m [van, naar, id] verhuist · O [gebied, id, doden, eigenaar, steden] valt
   z [zegel, speler] zegel naar een ander · q [n] zoveel zegels open · e [speler, hoe] einde. test/oorlogslog.js speelt het na en vergelijkt. */
const OORLOGSLOG = (() => {
  const foto = S => ({ rd: S.rd, o: [...S.o], a: [...S.a], c: S.c.map(c => [...c]), bom: S.bom.map(b => ({ id: b.id, f: b.f, p: b.p })), g: S.g && { p: S.g.p, v: S.g.v, van: S.g.van, naar: S.g.naar, n: S.g.n }, h: { ...S.h }, open: S.open });
  const nieuw = () => ({ begin: null, oud: null, e: [] });
  const noteer = (L, S) => {
    if (S.spoor || !S.rd) return L;                              // de opzet is geheim tot iedereen klaar is
    const N = foto(S); if (!L.begin) { L.begin = { o: N.o, a: N.a, c: N.c, h: N.h, rd: N.rd, zs: [...S.zs], open: N.open }; L.oud = N; L.e.push(['r', N.rd]); return L; }
    const O = L.oud, e = L.e, start = e.length, klaar = new Set(), og = O.g, ng = N.g, zelfde = og && ng && og.van === ng.van && og.naar === ng.naar && og.p === ng.p;
    const d = f => N.a[f] - O.a[f];
    /* het oordeel */
    for (const b of O.bom) { const n = N.bom.find(x => x.id === b.id); if (n) { if (n.f !== b.f) e.push(['m', b.f, n.f, b.id]); } else { 
      if (klaar.has(b.f)) { e.push(['O', b.f, b.id, 0, N.o[b.f], N.c[b.f]]); continue; }   // twee oordelen op één gebied: de doden zijn al geteld
      /* liepen er in dezelfde zet nog legers naar binnen (na een gewonnen aanval, of als laatste beweging), dan komen die eerst aan en valt het oordeel daarna */
      const uit = O.a.map((_, f) => f).filter(f => d(f) < 0 && f !== b.f && !klaar.has(f) && !O.bom.some(x => x.f === f) && !(og && og.naar === f)), n = uit.length === 1 && !(ng && ng.van === uit[0]) ? -d(uit[0]) : 0, erin = n > 0 && n >= d(b.f) && O.o[uit[0]] >= 0;
      if (erin) { e.push(['l', O.o[uit[0]], uit[0], b.f, n]); klaar.add(uit[0]); } else if (d(b.f) > 0) e.push(['+', N.o[b.f], b.f, d(b.f)]);
      e.push(['O', b.f, b.id, Math.max(0, (erin ? n : 0) - d(b.f)), N.o[b.f], N.c[b.f]]); klaar.add(b.f); } }
    for (const b of N.bom) if (!O.bom.some(x => x.id === b.id)) e.push(['o', b.f, b.p, b.id]);
    /* het gevecht */
    if (og && !zelfde) { const f = og.naar;
      if (N.o[f] !== O.o[f] && N.o[f] === og.p) { if (O.a[f] > 0) e.push(['w', 0, O.a[f]]); e.push(['v', og.p, f, N.a[f] || og.n]); klaar.add(f); }
      else if (og.n > 0 && d(og.van) > 0) { const n = Math.min(og.n, d(og.van)); e.push(['s', og.p, og.van, n]); klaar.add(og.van); if (d(og.van) > n) e.push(['+', og.p, og.van, d(og.van) - n]); }
      else e.push(['x', og.p, og.van, f]); }
    if (ng && !zelfde) { const weg = Math.max(ng.n, -d(ng.van)), x = weg - ng.n, y = Math.max(0, -d(ng.naar));   // de eerste worp is soms al gevallen
      e.push(['a', ng.p, ng.v, ng.van, ng.naar, weg]); klaar.add(ng.van); klaar.add(ng.naar); if (x || y) e.push(['w', x, y]); }
    if (zelfde) { const x = og.n - ng.n, y = -d(ng.naar), geven = O.a.map((_, f) => f).filter(f => d(f) < 0 && f !== ng.naar);
      if (x < 0) geven.forEach(f => { e.push(['h', ng.p, f, -d(f)]); klaar.add(f); });
      else if (x > 0 || y > 0 && !O.a.some((_, f) => d(f) > 0)) { e.push(['w', x, y]); klaar.add(ng.naar); } }
    /* lopen: van het ene gebied naar het andere van dezelfde speler, of een leeg gebied in */
    const min = O.a.map((_, f) => f).filter(f => !klaar.has(f) && d(f) < 0), plus = O.a.map((_, f) => f).filter(f => !klaar.has(f) && d(f) > 0);
    if (min.length === 1 && plus.length === 1 && d(min[0]) === -d(plus[0])) { const [f] = min, [t] = plus; e.push([O.o[t] !== N.o[t] ? 'n' : 'l', O.o[f], f, t, d(t)]); }
    else { min.forEach(f => e.push(['-', f, -d(f)])); plus.forEach(f => e.push(['+', N.o[f], f, d(f)])); }
    /* steden */
    O.c.forEach((c, f) => { const n = N.c[f]; if (JSON.stringify(c) !== JSON.stringify(n) && !e.some((x, i) => i >= start && x[0] === 'O' && x[1] === f)) e.push([n.length < c.length ? 'k' : 'b', f, n]); });
    for (const k of S.zs) if (N.h[k] !== O.h[k]) e.push(['z', k, N.h[k]]);
    if (N.open > O.open) e.push(['q', N.open]);
    if (N.rd !== O.rd) e.push(['r', N.rd]);
    if (S.einde && !(e.at(-1) || [])[0].startsWith('e')) e.push(['e', S.einde.p, S.einde.hoe]);
    L.oud = N; return L;
  };
  /* het logboek naspelen: begin geeft de beginstand, stap doet een gebeurtenis. g = het gevecht dat loopt */
  const begin = L => ({ o: [...L.begin.o], a: [...L.begin.a], c: L.begin.c.map(c => [...c]), h: { ...L.begin.h }, rd: L.begin.rd, g: null });
  const stap = (R, x) => { const { o, a, c } = R, [t, p, q, r, s, u] = x, min = (f, n) => { a[f] -= n; if (a[f] <= 0) { a[f] = 0; o[f] = -1; } };
    if (t === 'r') R.rd = p; else if (t === '+') { o[q] = p; a[q] += r; } else if (t === '-') min(p, q);
    else if (t === 'l' || t === 'n') { min(q, s); o[r] = p; a[r] += s; }
    else if (t === 'a') { a[r] -= u; R.g = { p, v: q, van: r, naar: s, n: u }; } else if (t === 'h') { min(q, r); if (R.g) R.g.n += r; }
    else if (t === 'w') { if (R.g) { R.g.n -= p; a[R.g.naar] -= q; } } else if (t === 'v') { o[q] = p; a[q] = r; R.g = null; } else if (t === 'x') { R.g = null; } else if (t === 's') { a[q] += r; o[q] = p; R.g = null; }
    else if (t === 'O') { a[p] -= r; o[p] = s; c[p] = [...u]; } else if (t === 'b' || t === 'k') c[p] = [...q]; else if (t === 'z') R.h[p] = q;
    return R; };
  /* per speler geteld: aanvallen, veroverd, verslagen, verloren, steden */
  const cijfers = L => { const R = begin(L), van = {}, uit = [0, 1, 2, 3].map(() => ({ aanvallen: 0, veroverd: 0, verslagen: 0, verloren: 0, steden: 0 }));
    const dood = (wie, door, n) => { if (!(n > 0)) return; if (wie >= 0) uit[wie].verloren += n; if (door >= 0 && door !== wie) uit[door].verslagen += n; };
    for (const x of L.e) { const [t, p, q, r, s] = x, g = R.g;
      if (t === 'a') uit[p].aanvallen++; else if (t === 'n') uit[p].veroverd++; else if (t === 'w' && g) { dood(g.p, g.v, p); dood(g.v, g.p, q); }
      else if (t === 'v') { uit[p].veroverd++; if (g) dood(g.p, g.v, g.n - r); } else if (t === 'x' && g) dood(g.p, g.v, g.n); else if (t === 's' && g) dood(g.p, g.v, g.n - r);
      else if (t === 'o') van[r] = q; else if (t === 'O') dood(R.o[p], van[q], r); else if (t === 'b' && R.o[p] >= 0) uit[R.o[p]].steden++;
      stap(R, x); }
    return uit; };

  /* het logboek van het potje op tafel. Het blijft bewaard als je de pagina ververst, en een zet terugnemen haalt ook hier de laatste regels weg */
  let nu = null, id = '', sporen = [];
  const bij = S => { if (!S || S.spoor || !S.rd || typeof LAB !== 'undefined' && LAB) return;
    const wie = [S.start, S.plek, S.stuk, S.lot, S.los].join('/'), oud = L => !!(L && L.oud && S.rd < L.oud.rd);   // de loting is de naam van het potje; S.zaad verandert bij elke worp
    if (id !== wie || oud(nu) && !sporen.some(s => s.oud.rd === S.rd)) { id = wie; sporen = []; let b = null; try { b = JSON.parse(localStorage.getItem('risk3-oorlog')); } catch {} nu = b && b.id === wie && !oud(b.L) ? b.L : nieuw(); }
    const merk = JSON.stringify([S.log.length, S.rd, S.o, S.a, S.c, S.bom, S.g && [S.g.van, S.g.naar, S.g.n], S.h, S.open]), i = sporen.findIndex(s => s.merk === merk);
    if (i === sporen.length - 1 && i >= 0 && !S.einde) return;
    if (i >= 0) { nu.e.length = sporen[i].n; nu.oud = sporen[i].oud; sporen.length = i + 1; if (!S.einde) return; }
    noteer(nu, S); sporen.push({ merk, n: nu.e.length, oud: nu.oud }); if (sporen.length > 40) sporen.shift();
    try { localStorage.setItem('risk3-oorlog', JSON.stringify({ id, L: nu })); } catch {} };
  return { nieuw, noteer, begin, stap, cijfers, bij, get nu() { return nu; }, set nu(L) { nu = L; } };
})();
