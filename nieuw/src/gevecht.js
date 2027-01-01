/* Het gevecht (goedgekeurd door Q, 1-1-2027). S.g = {p, v, van, naar, n, worp, st, wacht, ...}; plek 0 is de aanvaller, 1 de verdediger (v = -1: barbaren).
   Een steen per leger, hooguit 5. Elke schutterstoren of woestijn maakt raak 1 makkelijker voor de aanvaller, een 1 is altijd mis.
   Elke vesting haalt 1 steen weg bij de aanvaller en geeft de verdediger er 1. Hoofdstad = 1 vesting, De Middenstad = 2.
   Momenten: voor de eerste worp en na elke worp, eerst de aanvaller, dan de verdediger, ieder hooguit 1 kaart. */
const torens = (S, f) => S.st[f].toren + (T[f].t === 'D' ? 1 : 0);
const vestingen = (S, f) => S.st[f].vest + (T[f].t === 'S' ? 2 : T[f].t === 'Z' ? 1 : 0);
const stenenA = (n, V) => Math.max(1, Math.min(n, REGELS.stenen) - V), stenenV = (n, V) => Math.min(n, REGELS.stenen) + V;
const raakA = t => Math.max(2, REGELS.raak - t);
const steenPlus = (g, w) => (g.extra[w] || 0) - (g.min[w] || 0);
const aantal = (S, g) => { const V = vestingen(S, g.naar); return [Math.max(1, stenenA(g.n, V) + steenPlus(g, 0)), Math.max(1, stenenV(S.a[g.naar], V) + steenPlus(g, 1))]; };
const raakNu = (S, g) => [raakA(torens(S, g.van) + g.heer[0]), raakA(g.heer[1])];

/* kans dat de aanvaller wint, en hoeveel legers er dan gemiddeld over zijn */
const kansMemo = {};
const binom = (n, k) => { let r = [1]; for (let i = 0; i < n; i++) { const q = Array(r.length + 1).fill(0); r.forEach((x, j) => { q[j] += x * (1 - k); q[j + 1] += x * k; }); r = q; } return r; };
const kans = (a, v, t, V, tv = 0) => { if (v <= 0) return a > 0 ? [1, a] : [0, 0]; if (a <= 0) return [0, 0]; if (a > 30 || v > 30) { const k = 30 / Math.max(a, v); a = Math.max(1, Math.round(a * k)); v = Math.max(1, Math.round(v * k)); }
  const s = a + ',' + v + ',' + t + ',' + V + ',' + tv; if (kansMemo[s]) return kansMemo[s]; const x = binom(stenenA(a, V), (7 - raakA(t)) / 6), y = binom(stenenV(v, V), (7 - raakA(tv)) / 6), nul = 1 - x[0] * y[0]; let p = 0, r = 0;
  x.forEach((q, i) => y.forEach((w, j) => { if (!i && !j) return; const [e, o] = kans(a - j, v - i, t, V, tv), z = q * w / nul; p += z * e; r += z * e * o; })); return kansMemo[s] = [p, p ? r / p : 0]; };
const kansNu = S => { const g = S.g; return kans(g.n - g.wacht[0], S.a[g.naar] - g.wacht[1], torens(S, g.van) + g.heer[0], vestingen(S, g.naar), g.heer[1])[0]; };

const beginAanval = (S, v, a) => { const p = v.p; eis(S.o[a.van] === p && S.a[a.van] > 0 && doelen(S, p, a.van, v.ver).includes(a.naar), 'aanvallen');
  if (a.plus) { eis(v.plus && S.klein[p].length, 'een schutterstoren extra'); legAf(S, p, S.klein[p][0]); meld(S, p, `legt 1 minor arcana af bij ${kaartNaam(4)}: nog 1 schutterstoren extra`); v = { ...v, heer: v.heer + 1 }; }
  const q = S.o[a.naar], n0 = S.a[a.van]; meld(S, p, `valt ${naam(a.naar)} aan${q >= 0 ? ' van ' + PN[q] : S.a[a.naar] ? ' van de barbaren' : ''} met ${legers(n0)}`, a.naar); S.loopt = { p, van: a.van, naar: a.naar, aanval: 1 };
  S.a[a.van] = 0; S.g = { p, v: q, van: a.van, naar: a.naar, ver: v.ver ? 1 : 0, n: n0, n0, v0: S.a[a.naar], worp: 0, heer: [v.heer || 0, 0], extra: [0, 0], min: [0, 0], wacht: [0, 0], verlies: [0, 0], red: [0, 0], niets: [0, 0], st: null, raak: null, liggen: [] };
  const door = doorVuur(S, p, a.naar, n0); S.g.n = door; if (door < n0) S.g.verlies[0] += n0 - door;
  if (!door || !S.a[a.naar]) { doe(S, { d: 'slot' }); return; }
  doe(S, { d: 'moment', w: 0 }, { d: 'moment', w: 1 }, { d: 'gooi' }); };

/* wat kun je met deze kaart op dit moment? Geeft een lijst van 'red', 'loop' en 'effect'. */
const gevechtKan = (S, w, c) => { const g = S.g, p = w ? g.v : g.p, l = [], eigen = w ? S.a[g.naar] : g.n, zes = g.st && g.st[w].filter(x => x === 6).length, mis = g.st && g.st[w].some(x => x < g.vanaf[w]);
  if (g.wacht[w] > 0 && g.red[w] < REGELS.redPerGevecht) l.push('red');
  if (isKlein(c) && REGELS.kleinZelfde) return ['effect', ...l];
  const eff = { 3: () => w && !g.worp, 4: () => 1, 7: () => 1, 8: () => [g.van, g.naar].some(f => !isStad(f)), 10: () => gevechtLoopt(S, w, 1),
    z1: () => 1, z2: () => 1, z3: () => mis, z4: () => g.worp, z5: () => zes, s2: () => landen(S, p).some(f => f !== g.van && f !== g.naar && S.a[f] > 1), s3: () => landen(S, p).some(f => f !== g.van && f !== g.naar), c4: () => g.verlies[w] + g.wacht[w] > 0, h2: () => 1, h3: () => w && !g.worp }[c];
  if (isSnel(c) && eff && eff()) l.push('effect'); if (eigen - g.wacht[w] > 0 && gevechtLoopt(S, w, 0)) l.push('loop'); return l; };
/* lopen in een gevecht: 10 beweging door eigen land, of vrij met De Opmars. De geraakte legers sterven dan eerst. */
const metGevecht = (S, w, f) => { const g = S.g, oud = S.a[g.van]; if (!w) S.a[g.van] = g.n - g.wacht[0]; else S.a[g.naar] -= g.wacht[1]; const u = f(); if (!w) S.a[g.van] = oud; else S.a[g.naar] += g.wacht[1]; return u; };
const gevechtLoopt = (S, w, vrij) => { const g = S.g, p = w ? g.v : g.p; return metGevecht(S, w, () => Object.keys(lopers(S, p, { vrij, over: REGELS.loop, nieuw: 1, strijd: w ? g.naar : g.van })).length > 0); };
const momentKaarten = (S, w) => { const p = w ? S.g.v : S.g.p; return [...new Set([...S.hand[p], ...S.klein[p]])].filter(c => gevechtKan(S, w, c).length); };
const sterf = (S, w) => { const g = S.g, k = Math.min(g.wacht[w], w ? S.a[g.naar] : g.n); g.wacht[w] = 0; if (w) S.a[g.naar] -= k; else g.n -= k; g.verlies[w] += k; return k; };
const terugNaar = (S, t) => { const g = S.g; S.a[g.van] += g.n; S.g = null; verlaat(S, g.van); meld(S, g.p, t, g.naar); };

Object.assign(STAP, {
  moment(S, { w }) { const g = S.g; if (!g || g.uit) return; const p = w ? g.v : g.p; if (p < 0 || g.niets[w]) return; if (w && g.stop && !g.wacht[1]) return; const kaarten = momentKaarten(S, w); if (!kaarten.length && (w || !g.worp)) return; if (!w && !g.worp && !kaarten.some(c => gevechtKan(S, 0, c).length)) return;
    S.vraag = { t: 'moment', p, w, stop: !w && g.worp > 0 ? 1 : 0 }; },
  gooi(S) { const g = S.g; if (!g || g.uit) return; if (S.a[g.naar] <= 0 || g.n <= 0) { doe(S, { d: 'slot' }); return; }
    g.worp++; g.vanaf = raakNu(S, g); g.st = aantal(S, g).map(k => Array.from({ length: k }, () => d6(S))); g.extra = [0, 0]; g.min = [0, 0]; telRaak(S);
    doe(S, { d: 'moment', w: 0 }, { d: 'moment', w: 1 }, { d: 'doden' }); },
  doden(S) { const g = S.g; if (!g || g.uit) return; const a = sterf(S, 0), b = sterf(S, 1); g.dood = [a, b]; if (g.n <= 0 || S.a[g.naar] <= 0) { doe(S, { d: 'slot' }); return; } if (g.stop) { terugNaar(S, `stopt met vechten bij ${naam(g.naar)}`); return; } doe(S, { d: 'gooi' }); },
  slot(S) { const g = S.g; if (!g) return; const f = g.naar, w = g.v; S.g = null; S.uitslag = { p: g.p, v: w, f, n: g.n, over: S.a[f], verlies: g.verlies, van: g.van, st: g.st, vanaf: g.vanaf, n0: g.n0, v0: g.v0 };
    if (g.n > 0 && S.a[f] <= 0) { neem(S, g.p, f, g.n); meld(S, g.p, `${w >= 0 || g.v0 ? 'verovert' : 'neemt'} ${naam(f)}${w >= 0 ? ' van ' + PN[w] : ''} met ${legers(g.n)}`, f); doe(S, { d: 'steden', p: g.p, f }, { d: 'over', p: g.p, van: g.van, naar: f }); return; }
    if (S.a[f] <= 0) { S.a[f] = 0; S.o[f] = -1; } meld(S, g.p, `verliest het gevecht om ${naam(f)}`, f); verlaat(S, g.van); },
  naLoop(S, { w }) { const g = S.g; if (!g) return; if (!w) { g.n = S.a[g.van]; S.a[g.van] = 0; if (g.n <= 0) { S.g = null; verlaat(S, g.van); meld(S, g.p, `trekt alle legers weg uit het gevecht om ${naam(g.naar)}`, g.naar); } } },
});
/* hoeveel legers gaan er dood door deze worp, als niemand iets doet */
const telRaak = S => { const g = S.g; g.raak = [0, 1].map(w => g.st[w].reduce((n, x) => n + (x >= g.vanaf[w] ? x === 6 && g.zes && g.zes[w] === g.worp ? 2 : 1 : 0), 0)); g.wacht = [g.veilig === g.worp + ',0' ? 0 : Math.min(g.n, g.raak[1]), g.veilig === g.worp + ',1' ? 0 : Math.min(S.a[g.naar], g.raak[0])]; };

ANTW.moment = (S, v, a) => { const g = S.g, w = v.w, p = v.p, c = a.c; if (a.rest) g.niets[w] = 1; if (a.k === 'niets') return; if (a.k === 'stop') { eis(v.stop, 'stoppen'); g.stop = 1; return; }
  eis((isKlein(c) ? S.klein[p] : S.hand[p]).includes(c) && gevechtKan(S, w, c).includes(a.k), 'deze kaart in het gevecht'); const u = up(S, p, c); g.liggen.push([w, c, a.k]); S.speelt = { p, c, hoe: a.k };
  const loop = vrij => { sterf(S, w); if (!w) { S.a[g.van] = g.n; } doe(S, { d: 'loop', p, over: vrij ? 999 : REGELS.loop, vrij: vrij ? 1 : 0, nieuw: 1, strijd: w ? g.naar : g.van }, { d: 'naLoop', w }); };
  legAf(S, p, c);
  if (a.k === 'red') { g.red[w]++; meld(S, p, `legt ${kaartNaam(c)} af en redt ${legers(g.wacht[w])}`); g.wacht[w] = 0; g.veilig = g.worp + ',' + w; return; }
  if (a.k === 'loop') { meld(S, p, `legt ${kaartNaam(c)} af om te lopen`); loop(0); return; }
  meld(S, p, `speelt ${kaartNaam(c)} in het gevecht`);
  const stopNu = t => { g.uit = 1; terugNaar(S, t); }, erbij = n => { if (w) S.a[g.naar] += n; else g.n += n; };
  if (isKlein(c) && REGELS.kleinZelfde) { erbij(REGELS.kleinZelfde); return; }
  ({ 3: () => { const { van, naar, ver } = g; stopNu('wordt tegengehouden'); if (u) doe(S, { d: 'muur', p, rond: naar, n: 2, kaart: 3 }); else if (ver) doe(S, { d: 'muur', p, rond: naar, n: 1, kaart: 3 }); else zetMuur(S, p, naar, van); },
    4: () => { g.heer[w] += u ? 2 : 1; if (!u) doe(S, { d: 'extra', p, w, wat: 'toren', kaart: 4 }); }, h2: () => { g.heer[w] += 1; }, 7: () => erbij(u ? 5 : 3), 8: () => doe(S, { d: 'oordeel', p, u: u ? 1 : 0, strijd: 1, kaart: 8 }), 10: () => loop(1),
    z1: () => { g.extra[w] += 2; }, z2: () => { g.min[1 - w] += 2; },
    z3: () => { g.st[w] = g.st[w].map(x => x >= g.vanaf[w] ? x : d6(S)); telRaak(S); }, z5: () => { g.zes = g.zes || [0, 0]; g.zes[w] = g.worp; telRaak(S); },
    z4: () => { g.veilig = g.worp + ',' + w; g.wacht[w] = 0; g.wacht[1 - w] = Math.min(w ? g.n : S.a[g.naar], g.wacht[1 - w] + 1); },
    s2: () => { const l = landen(S, p).filter(f => f !== g.van && f !== g.naar && S.a[f] > 1); S.vraag = { t: 'hulp', p, w, op: l, kaart: 's2' }; },
    s3: () => { S.vraag = { t: 'vlucht', p, w, op: landen(S, p).filter(f => f !== g.van && f !== g.naar), kaart: 's3' }; },
    c4: () => { erbij(Math.min(2, g.verlies[w] + g.wacht[w])); }, h3: () => stopNu('wordt tegengehouden') })[c](); };
ANTW.hulp = (S, v, a) => { eis(v.op.includes(a.f), 'dit gebied'); const n = Math.min(3, S.a[a.f] - 1); S.a[a.f] -= n; if (v.w) S.a[S.g.naar] += n; else S.g.n += n; meld(S, v.p, `zet ${legers(n)} uit ${naam(a.f)} in het gevecht`, a.f); };
ANTW.vlucht = (S, v, a) => { eis(v.op.includes(a.f), 'dit gebied'); const g = S.g, w = v.w; sterf(S, w); const n = w ? S.a[g.naar] : g.n; meld(S, v.p, `stopt met vechten en zet ${legers(n)} in ${naam(a.f)}`, a.f); S.a[a.f] += doorVuur(S, v.p, a.f, n);
  if (w) { S.a[g.naar] = 0; } else { g.uit = 1; S.g = null; verlaat(S, g.van); } };
