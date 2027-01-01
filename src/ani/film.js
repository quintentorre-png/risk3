/* FILM · het hele potje als oorlog, met de legers op het echte bord (Q, 28-12 20:23 UTC: "gewoon een animatie van het hele spel ... een soort oorlog en legers"; goedgekeurd 21:40).
   Geen kaarten en geen getallen. Alles komt uit het oorlogslog. Wat aan de ene kant van het bord gebeurt wacht niet op de andere kant:
   een gebeurtenis begint zodra de gebieden waar hij om gaat vrij zijn.
   bouw(L) maakt van het log een film: poppetjes met stukjes beweging, elk met een begin en een eind. teken(F, t, c) is een zuivere functie van de tijd, dus je kunt erin springen.
   TERUGBLIK speelt hem af. */
const FILM = (() => {
  const kl = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a || 1e-6))), io = u => (1 - Math.cos(Math.PI * u)) / 2, bult = u => 4 * u * (1 - u), uitveer = u => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2, INKT = '#18121e';
  const plaat = {}, beeld = pad => { if (!plaat[pad]) { plaat[pad] = new Image(); plaat[pad].src = pad; } return plaat[pad]; };
  const pop = (r, p) => beeld(`assets/stuk/${r ? 'ruiter' : 'leger'}${p < 0 ? 'b' : p}.webp`), STAD = { vest: 'vesting', boer: 'boerderij', toren: 'schutterstoren' };
  const TUSSEN = .11, MIJN = new Set(STAAN.GEBOUW.filter(g => g.soort === 'mijn').map(g => g.f));

  const bouw = L => { const echt = S.c;   // legerPlek kijkt naar de steden die er staan; aan het eind komen de echte terug
    const R = OORLOGSLOG.begin(L), acts = [], steden = [], zwaard = [], land = [], strook = [], rondes = [], vrij = T.map(() => 0), veld = T.map(() => []), zw = {}; let nu = 0, G = null, einde = 0;
    const plek = f => WERELD.legerPlek(f), eig = f => R.a[f] > 0 ? R.o[f] < 0 ? 4 : R.o[f] : -1;
    /* een poppetje: s = zijn wandelingen, e = wat hij verder doet */
    const nieuw = (p, r, x, y, m, t) => { const a = { p, r, m, x, y, x0: x, y0: y, t0: t, t1: 1e9, s: [], e: [] }; acts.push(a); return a; };
    const loop = (a, t, d, x, y, P, mijn) => { if (!P && Math.hypot(x - a.x, y - a.y) < 1) return; const A = P ? P.op(0) : 0, B = P ? P.op(1) : 0; a.s.push({ t0: t, t1: t + d, P, mijn, a: P ? [a.x - A[0], a.y - A[1]] : [a.x, a.y], b: P ? [x - B[0], y - B[1]] : [x, y] }); a.x = x; a.y = y; };
    const doe = (a, k, t, d, o) => a.e.push({ k, t0: t, t1: t + d, ...o }), weg = (a, k, t, d, o) => { doe(a, k, t, d, o); a.t1 = t + d; };
    const vak = (f, n) => { const [x, y] = plek(f); return WERELD.rij(WERELD.stuks(n), f, true).map(q => ({ r: q.ruiter, m: q.m, x: x + q.x, y: y + q.y })); };
    const groep = (n, x, y) => WERELD.rij(WERELD.stuks(n), undefined, true).map(q => ({ r: q.ruiter, m: q.m * .94, x: x + q.x, y: y + q.y }));
    const dichtst = (l, s, test) => { let b = -1, w = 1e9; l.forEach((a, i) => { if (test && !test(a)) return; const d = Math.hypot(a.x - s.x, a.y - s.y); if (d < w) { w = d; b = i; } }); return b; };
    /* zet deze poppetjes op deze plekken. Past het aantal niet (vijf losse worden een paard, of andersom), dan wisselt er een; is er niemand over, dan valt een nieuwe op het bord */
    const zet = (t, d, l, vakken, p, P) => { const over = [...l], uit = [], leeg = [];
      vakken.forEach((s, i) => { const k = dichtst(over, s, a => a.r === s.r); if (k < 0) { leeg.push(i); return; } const a = uit[i] = over.splice(k, 1)[0]; a.m1 = s.m; if (s.m !== a.m) { a.s.push({ m: [a.m, s.m], t0: t, t1: t + d }); a.m = s.m; } loop(a, t, d, s.x, s.y, P); });
      let val = 0; for (const i of leeg) { const s = vakken[i], k = dichtst(over, s); if (k >= 0 || P && uit.some(Boolean)) { const b = k >= 0 ? over[k] : uit.find(Boolean), a = uit[i] = nieuw(p, s.r, b.x, b.y, s.m, t); if (k < 0) { a.x = a.x0 = plek0[0]; a.y = a.y0 = plek0[1]; } doe(a, 'op', t, .22); loop(a, t, d, s.x, s.y, P); }
        else { const a = uit[i] = nieuw(p, s.r, s.x, s.y, s.m, t + val * .07); doe(a, 'val', t + val++ * .07, .42); } }
      over.forEach(a => weg(a, 'dicht', t, .18)); return uit; };
    let plek0 = [0, 0];
    /* n legers van deze groep worden van het bord geschopt, die kant op */
    const schop = (t, l, p, n, [dx, dy]) => { if (!(n > 0) || !l.length) return; WERELD.stuks(Math.min(n, 9)).forEach((r, i) => { const b = l[(i * 3 + l.length - 1) % l.length], a = nieuw(p, r, b.x, b.y, b.m, t + i * .035), h = Math.atan2(dy, dx) + ((i * 7) % 5 - 2) * .2; weg(a, 'schop', t + i * .035, .85, { dx: Math.cos(h) * 430, dy: Math.sin(h) * 250, h: 150 + (i * 53) % 90, d: (i % 2 ? 1 : -1) * (4 + i % 3 * 2) }); }); };
    const tempo = (A, B) => Math.max(.6, Math.min(1.5, Math.hypot(B[0] - A[0], B[1] - A[1]) / 430));
    /* een groep loopt over een pad; tussen twee mijnen verdwijnt hij in de ene en komt hij uit de andere */
    const reis = (t, l, van, naar, x, y, n) => { const A = plek(van), B = [x, y], ver = MIJN.has(van) && MIJN.has(naar), d = ver ? .9 : tempo(A, B), P = ver ? null : OMWEG.pad(A, B), v = groep(n, x, y); l.forEach((a, i) => { const s = v[i]; if (s) loop(a, t + i * .03, d, s.x, s.y, P, ver); }); return d + l.length * .03; };
    /* splits de poppetjes van een gebied: wie blijft en wie gaat */
    const splits = (t, f, n) => { const blijft = Math.max(0, R.a[f] - n), A = plek(f), p = R.o[f], uit = zet(t, .2, veld[f], [...(blijft ? vak(f, blijft) : []), ...groep(n, A[0], A[1])], p), k = blijft ? WERELD.stuks(blijft).length : 0; veld[f] = uit.slice(0, k); return uit.slice(k); };
    const merk = (t, fs, doen) => { const oud = fs.map(eig); doen(); fs.forEach((f, i) => { if (eig(f) !== oud[i]) land.push({ t, f, p: eig(f) }); }); };
    const start = (...f) => { const t = Math.max(nu, ...f.map(q => vrij[q])); nu += TUSSEN; return t; };
    const stad = (t, f, c) => { (V => V.forEach((_, j) => { const b = steden.findLast(s => s.f === f && s.j === j && s.t1 > 1e8), n = c[j]; if (b && b.soort === n) return; if (b) b.t1 = t; if (n) steden.push({ f, j, soort: n, t0: t, t1: 1e9, x: V[j][0], y: V[j][1] }); }))(WERELD_VELD[f].sl || []); };

    /* de beginstand */
    S.c = R.c; T.forEach((_, f) => { land.push({ t: -1, f, p: eig(f) }); stad(-1, f, R.c[f]); if (R.a[f]) { veld[f] = vak(f, R.a[f]).map(s => nieuw(R.o[f], s.r, s.x, s.y, s.m, -1)); } });
    strook.push({ t: -1, geh: R.geh.map(l => [...l]), open: L.begin.open, weg: L.begin.weg, rd: 1 }); nu = 1.2;
    const bij = (t, o) => strook.push({ ...strook.at(-1), ...o, t: Math.max(t, strook.at(-1).t) });
    for (const x of L.e) { const [k, p, q, r, s, u] = x;
      if (k === 'r') { const t = Math.max(nu, ...vrij, 0); if (rondes.length) nu = Math.max(nu + .3, t - 2.6); rondes.push(rondes.length ? nu : 0); bij(rondes.length > 1 ? nu : 0, { rd: p }); OORLOGSLOG.stap(R, x); continue; }
      if (k === 'z') { OORLOGSLOG.stap(R, x); bij(Math.max(...vrij.filter(v => v <= nu + 1.5), nu), { geh: R.geh.map(l => [...l]) }); continue; }
      if (k === 'q') { bij(nu, { open: p, weg: q }); continue; }
      if (k === 'e') { einde = Math.max(nu, ...vrij) + .5; continue; }
      if (k === '+') { const t = start(q); merk(t + .3, [q], () => OORLOGSLOG.stap(R, x)); veld[q] = zet(t, .28, veld[q], vak(q, R.a[q]), p); vrij[q] = t + .42; }
      else if (k === '-') { const t = start(p), w = R.o[p]; schop(t, veld[p], w, q, [plek(p)[0] < 1200 ? -1 : 1, -.4]); merk(t + .2, [p], () => OORLOGSLOG.stap(R, x)); veld[p] = zet(t, .25, veld[p], R.a[p] ? vak(p, R.a[p]) : [], w); vrij[p] = t + .4; }
      else if (k === 'l' || k === 'n') { const t = start(q, r), l = splits(t, q, s), B = plek(r), leeg = !veld[r].length, d = reis(t + .15, l, q, r, B[0], B[1], s); merk(t + (leeg ? d : .2), [q, r], () => OORLOGSLOG.stap(R, x)); veld[r] = zet(t + .15 + d, .25, [...veld[r], ...l], vak(r, R.a[r]), p); vrij[q] = t + .35; vrij[r] = t + d + .4; }
      else if (k === 'a') { const t = start(r, s), l = splits(t, r, u), A = plek(r), B = plek(s), ver = MIJN.has(r) && MIJN.has(s), h = ver ? [B[0] < 1200 ? -1 : 1, .1] : [B[0] - A[0], B[1] - A[1]], w = Math.hypot(...h) || 1, e = [h[0] / w, h[1] / w], X = B[0] - e[0] * 105, Y = B[1] - e[1] * 78, d = reis(t + .15, l, r, s, X, Y, u);
        merk(t + .3, [r], () => OORLOGSLOG.stap(R, x)); G = { p, v: q, van: r, naar: s, n: u, l, e, X, Y, t: t + .15 + d, thuis: OMWEG }; vrij[r] = t + .35; vrij[s] = G.t; }
      else if (k === 'h' && G) { const t = Math.max(vrij[q], G.t - .4), l = splits(t, q, r), d = reis(t + .15, l, q, G.naar, G.X, G.Y, r); G.t = Math.max(G.t, t + .15 + d); merk(t + .3, [q], () => OORLOGSLOG.stap(R, x)); G.n += r; G.l = zet(G.t, .2, [...G.l, ...l], groep(G.n, G.X, G.Y), G.p); G.t += .2; vrij[q] = t + .35; vrij[G.naar] = G.t; }
      else if (k === 'w' && G) { const t = G.t, D = veld[G.naar], w = R.a[G.naar] > 0 ? R.o[G.naar] : -1; G.l.forEach((a, i) => doe(a, 'stoot', t + i * .025, .4, { dx: G.e[0] * 42, dy: G.e[1] * 32 })); D.forEach((a, i) => doe(a, 'stoot', t + .06 + i * .025, .36, { dx: -G.e[0] * 26, dy: -G.e[1] * 20 }));
        schop(t + .22, G.l, G.p, p, [-G.e[0], -G.e[1] - .25]); schop(t + .22, D, w, q, [G.e[0], G.e[1] - .25]); OORLOGSLOG.stap(R, x); G.n -= p; if (G.n > 0) G.l = zet(t + .24, .26, G.l, groep(G.n, G.X, G.Y), G.p); else { G.l.forEach(a => { a.t1 = t + .24; }); G.l = []; }
        const n = R.a[G.naar]; if (n > 0) veld[G.naar] = zet(t + .24, .26, D, vak(G.naar, n), w); else { D.forEach(a => { a.t1 = t + .24; }); veld[G.naar] = []; } G.t = t + .56; vrij[G.naar] = G.t; }
      else if (k === 'v' && G) { const t = G.t; schop(t, veld[q], R.o[q], R.a[q], [G.e[0], G.e[1] - .25]); veld[q].forEach(a => { a.t1 = t; }); if (G.n > r) schop(t, G.l, p, G.n - r, [-G.e[0], -G.e[1]]); merk(t + .3, [q], () => OORLOGSLOG.stap(R, x)); plek0 = [G.X, G.Y]; veld[q] = zet(t + .1, .5, G.l, vak(q, r), p); veld[q].forEach((a, i) => doe(a, 'hop', t + .62 + i * .03, .3)); vrij[q] = t + .7; G = null; }
      else if (k === 'x' && G) { const t = G.t; if (G.l.length) { schop(t, G.l, G.p, G.n, [-G.e[0], -G.e[1] - .2]); G.l.forEach(a => { a.t1 = t; }); } OORLOGSLOG.stap(R, x); veld[G.naar].forEach((a, i) => doe(a, 'hop', t + .1 + i * .03, .3)); vrij[G.naar] = t + .4; G = null; }
      else if (k === 's' && G) { const f = q, t = Math.max(G.t, vrij[f]), A = plek(f), d = tempo([G.X, G.Y], A), P = OMWEG.pad([G.X, G.Y], A), v = groep(G.n, A[0], A[1]); if (G.n > r) schop(t, G.l, p, G.n - r, [-G.e[0], -G.e[1]]); G.l.forEach((a, i) => { if (v[i]) loop(a, t + i * .03, d, v[i].x, v[i].y, MIJN.has(f) && MIJN.has(G.naar) ? null : P, MIJN.has(f) && MIJN.has(G.naar)); }); merk(t + d, [f], () => OORLOGSLOG.stap(R, x)); veld[f] = zet(t + d + .1, .25, [...veld[f], ...G.l], vak(f, R.a[f]), p); vrij[f] = t + d + .4; vrij[G.naar] = t + .2; G = null; }
      else if (k === 'b' || k === 'k') { const t = start(p); OORLOGSLOG.stap(R, x); S.c = R.c; stad(t, p, R.c[p]); vrij[p] = t + .3; }
      else if (k === 'o') { const t = start(p), [a, b] = WERELD.zwaardPlek(p); zwaard.push(zw[r] = { t0: t, t1: 1e9, s: [], x: a, y: b, x0: a, y0: b }); vrij[p] = Math.max(vrij[p], t + .3); }
      else if (k === 'm') { const z = zw[r]; if (z) { const t = start(p), [a, b] = WERELD.zwaardPlek(q); z.s.push({ t0: t, t1: t + .8, a: [z.x, z.y], b: [a, b] }); z.x = a; z.y = b; vrij[p] = Math.max(vrij[p], t + .2); vrij[q] = Math.max(vrij[q], t + .8); } }
      else if (k === 'O') { const t = start(p), z = zw[q], w = R.o[p], M = plek(p); if (z) { z.valt = t; z.t1 = t + 1; }
        const l = veld[p]; WERELD.stuks(Math.min(r, 14)).forEach((ru, i) => { const b = l[i % Math.max(1, l.length)]; if (!b) return; const a = nieuw(w, ru, b.x, b.y, b.m, t + .26), h = i * 2.4 + .4; weg(a, 'schop', t + .26, 1, { dx: Math.cos(h) * 420, dy: Math.sin(h) * 230 - 60, h: 230, d: i % 2 ? 7 : -7 }); });
        merk(t + .4, [p], () => OORLOGSLOG.stap(R, x)); S.c = R.c; stad(t + .26, p, R.c[p]); veld[p] = zet(t + .26, .3, l, R.a[p] ? vak(p, R.a[p]) : [], w); veld[p].forEach(a => doe(a, 'hop', t + .28, .35)); void M; vrij[p] = t + 1; }
      else OORLOGSLOG.stap(R, x);
      einde = Math.max(einde, ...vrij); }
    /* wie wint springt, in golven vanuit het midden */
    const W = (L.e.at(-1) || [])[1]; veld.forEach((l, f) => { if (R.o[f] !== W || !R.a[f]) return; const t = einde + Math.abs(plek(f)[0] - 1200) / 1500; l.forEach((a, i) => { for (let n = 0; n < 7; n++) doe(a, 'hop', t + .3 + i * .05 + n * .46, .4, { hoog: 34 }); }); });
    land.sort((a, b) => a.t - b.t); acts.sort((a, b) => a.t0 - b.t0);
    /* het land van iedereen, per moment dat er iets van eigenaar wisselt; wat vlak na elkaar komt gaat samen */
    const kaarten = []; let o = T.map(() => -1); for (const l of land) { o = [...o]; o[l.f] = l.p; const k = kaarten.at(-1); if (k && l.t - k.t < .12) k.o = o; else kaarten.push({ t: l.t, o }); }
    S.c = echt; return { duur: einde + 4, einde, rondes, acts, steden, zwaard, kaarten, strook, wint: W };
  };

  /* waar een poppetje is op tijd t, en hoe hij erbij staat */
  const stand = (a, t) => { let x = a.x0, y = a.y0, z = 0, r = 0, sx = 1, sy = 1, m = a.s.length ? null : a.m, al = 1;
    for (const s of a.s) { if (s.m) { if (m == null || t >= s.t0) m = s.m[0] + (s.m[1] - s.m[0]) * kl(t, s.t0, s.t1); continue; } if (t < s.t0) break; const v = kl(t, s.t0, s.t1);
      if (s.mijn) { const w = v < .5 ? s.a : s.b; x = w[0]; y = w[1]; const g = v < .5 ? 1 - kl(v, .1, .42) : kl(v, .6, .92); if (v < 1) { sx *= g; sy *= g; } continue; }
      const u = io(v), Q = s.P ? s.P.op(u) : [0, 0]; x = Q[0] + s.a[0] + (s.b[0] - s.a[0]) * u; y = Q[1] + s.a[1] + (s.b[1] - s.a[1]) * u; if (v < 1) { const f = (t - s.t0) * 15 + a.x0, k = Math.min(1, 6 * v, 6 * (1 - v)); r += Math.sin(f) * .1 * k; z += Math.abs(Math.sin(f)) * 7 * k; } }
    for (const e of a.e) { if (t < e.t0 || t > e.t1) continue; const u = kl(t, e.t0, e.t1);
      if (e.k === 'val') { const v = Math.min(1, u / .72); z += 240 * (1 - v * v); if (u > .72) { const w = Math.sin((u - .72) / .28 * Math.PI) * .13; sy *= 1 - w; sx *= 1 + w; } al = Math.min(1, u * 7); }
      else if (e.k === 'op') { const v = uitveer(u); sx *= .5 + .5 * v; sy *= .5 + .5 * v; } else if (e.k === 'dicht') { al = 1 - u; sy *= 1 - .4 * u; }
      else if (e.k === 'stoot') { const v = u < .45 ? (u / .45) ** 2 : 1 - io((u - .45) / .55); x += e.dx * v; y += e.dy * v; z += 6 * bult(u); r += .14 * v * Math.sign(e.dx || 1); }
      else if (e.k === 'hop') z += (e.hoog || 20) * bult(u);
      else if (e.k === 'schop') { x += e.dx * u; y += e.dy * u; z += e.h * bult(u); r += e.d * u; al = 1 - kl(u, .82, 1); } }
    return { x, y, z, r, sx, sy, m: m == null ? a.m : m, al }; };

  const hoog = () => beeld(WERELD_BORD.hoog), VAST = STAAN.GEBOUW.filter(g => g.soort !== 'stad');
  const teken = (F, t, c) => { const l = [], [BB] = WERELD_BORD.maat;
    for (const a of F.acts) { if (a.t0 > t) break; if (a.t1 <= t) continue; const s = stand(a, t); l.push([s.y, 0, a, s]); }
    for (const s of F.steden) if (s.t0 <= t && s.t1 + .3 > t) l.push([s.y, 1, s]);
    const n = l.length, H = hoog(); if (H.naturalWidth) for (const g of VAST) { for (let i = 0; i < n; i++) { const q = l[i][3]; if (q && q.z < 60 && q.y < g.y && STAAN.raakt(g, q.x, q.y) > .04) { l.push([g.z, 2, g]); break; } } }
    /* eerst alle schaduwen: die liggen op de grond */
    c.fillStyle = INKT; for (let i = 0; i < n; i++) { const [, k, a, s] = l[i]; if (k) continue; const w = STAAN.STUK[a.r].w * .3 * s.m, h = Math.max(.3, 1 - s.z / 320); c.globalAlpha = .34 * h * s.al; c.beginPath(); c.ellipse(s.x + 2, s.y + 1.5, w * h * s.sx, 6 * s.m * h, 0, 0, 7); c.fill(); }
    c.globalAlpha = 1; l.sort((a, b) => a[0] - b[0]);
    for (const [, k, a, s] of l) {
      if (k === 0) { const i = pop(a.r, a.p); if (!i.naturalWidth) continue; const { w, h, voet } = STAAN.STUK[a.r]; c.save(); c.translate(s.x, s.y - s.z); if (s.r) { c.translate(0, -h * .4 * s.m * Math.min(1, Math.abs(s.r))); c.rotate(s.r); c.translate(0, h * .4 * s.m * Math.min(1, Math.abs(s.r))); } c.scale(s.m * s.sx, s.m * s.sy); c.globalAlpha = s.al; c.drawImage(i, -w / 2, 2 - h * voet, w, h); c.restore(); }
      else if (k === 1) { const i = beeld(`assets/stad/${STAD[a.soort] || 'vesting'}.webp`), M = STAAN.STAD, u = uitveer(kl(t, a.t0, a.t0 + .32)), d = kl(t, a.t1, a.t1 + .3); if (!i.naturalWidth) continue; c.save(); c.translate(a.x, a.y + 14); c.scale(1 + .12 * d, Math.max(.02, u * (1 - d))); c.globalAlpha = 1 - d * .6; c.drawImage(i, -M.x, -M.y, M.b, M.h); c.restore(); }
      else { const x = a.x - a.w - 8, y = a.y - a.h - 8, b = 2 * a.w + 16, h = a.h + a.ry + 14, q = H.naturalWidth / BB; c.drawImage(H, x * q, y * q, b * q, h * q, x, y, b, h); } }
    const Z = beeld('assets/bord/zwaard.webp'); for (const z of F.zwaard) { if (z.t0 > t || z.t1 <= t) continue; let x = z.x0, y = z.y0; for (const s of z.s) if (t >= s.t0) { const u = io(kl(t, s.t0, s.t1)); x = s.a[0] + (s.b[0] - s.a[0]) * u; y = s.a[1] + (s.b[1] - s.a[1]) * u - 60 * bult(u); }
      const in_ = kl(t, z.t0, z.t0 + .4), v = z.valt ? kl(t, z.valt, z.valt + .26) : 0; y -= (1 - uitveer(in_)) * 420; const val = v * v * 92; c.save(); c.globalAlpha = z.valt ? 1 - kl(t, z.valt + .6, z.valt + 1) : 1;
      if (!v) { c.lineWidth = 9; c.strokeStyle = INKT; c.beginPath(); c.moveTo(x, y - 1500); c.lineTo(x, y + 9); c.stroke(); c.lineWidth = 5.4; c.strokeStyle = '#c39a5c'; c.stroke(); }
      if (Z.naturalWidth) c.drawImage(Z, x - 26, y - 10 + val, 52, 208); c.restore(); } };

  /* DE GRENZEN: dezelfde inktlijn langs de buitenrand van ieders land als in het spel (bezit.js), maar snel genoeg om er honderd van te maken.
     Van elk land de rand van de buren, geknipt op het eigen land. */
  let paden = null; const M = .5, OM = p => p === 3 ? '#f3e6c4' : INKT;
  const lijnen = o => new Promise(klaar => { const [B, H] = WERELD_BORD.maat, d = document.createElement('canvas'); d.width = B * M; d.height = H * M; const e = document.createElement('canvas'); e.width = d.width; e.height = d.height; const c = d.getContext('2d'), x = e.getContext('2d'); paden ||= WERELD_VELD.map(v => new Path2D(v.lijn || v.d)); x.lineJoin = 'round';
    for (const p of [4, 0, 1, 2, 3]) { if (!o.includes(p)) continue; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, e.width, e.height); x.setTransform(M, 0, 0, M, 0, 0); x.save(); const mijn = new Path2D(); paden.forEach((q, f) => { if (o[f] === p) mijn.addPath(q); }); x.clip(mijn);
      const streep = (k, w, hoe) => { x.globalCompositeOperation = hoe || 'source-over'; x.strokeStyle = k; x.lineWidth = 2 * w; paden.forEach((q, f) => { if (o[f] !== p) x.stroke(q); }); };
      streep(OM(p), 12.9); streep(BEZIT.VERF[p], 11.1); streep(OM(p), 4.3); streep('#000', 2.5, 'destination-out'); x.restore(); c.drawImage(e, 0, 0); }
    d.toBlob(b => { const l = new FileReader(); l.onload = () => klaar(l.result); l.readAsDataURL(b); }); });   // als data-adres: een blob mag niet overal
  /* alles wat de film nodig heeft vooraf ophalen, zodat er in het begin niets ontbreekt */
  const klaar = () => Promise.all([hoog(), beeld('assets/bord/zwaard.webp'), ...Object.values(STAD).map(n => beeld(`assets/stad/${n}.webp`)), ...[0, 1].flatMap(r => [-1, 0, 1, 2, 3].map(p => pop(r, p)))].map(i => i.decode().catch(() => 0)));
  return { bouw, teken, lijnen, klaar };
})();
