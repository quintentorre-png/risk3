/* De computerspelers: eenvoudige vuistregels, geen getrainde getallen. bedenk(S) geeft een geldig antwoord op S.vraag.
   Let op de missies, op de eigen beginhoofdstad en op wie er bijna wint. Kijkt alleen naar de eigen kaarten. */
const landWaarde = (S, f) => 1 + boerenOp(S, f) * 1.1 + (f === MIDDEN ? 3 : isStad(f) ? 2.2 : 0) + (T[f].mijn ? .5 : 0) + (S.st[f].vest + S.st[f].toren) * .9 - (isVulk(f) ? .6 : 0);
const doelWaarde = (S, p) => { let v = 0; for (const k of S.open) if (!S.gehaald[p].includes(k)) { const x = Math.min(1, MISSIE[k].v(S, p) / MISSIE[k].n); v += MISSIE[k].p * (x >= 1 ? (S.scoorde[p] ? 4 : 9) : x * x * 4); }
  for (let q = 0; q < NP; q++) if (q !== p && S.punten[q] >= REGELS.winPunten - 1) v += S.o[S.thuis[q]] !== q ? 14 : 0; if (S.o[S.thuis[p]] !== p) v -= S.punten[p] >= REGELS.winPunten - 2 ? 14 : 5; if (S.half < 0 && S.o[MIDDEN] === p) v += 2; return v; };
const dreiging = (S, p, f) => buren(S, f).reduce((d, n) => S.o[n] === p ? d : d + (S.o[n] < 0 ? .2 : .8 + S.a[n] * .35), 0);
const ruis = S => .9 + Math.random() * .2;
const als = (S, f, p, doen) => { const q = S.o[f], b = S.buit[p]; S.o[f] = p; if (q >= 0) S.buit[p] = { n: b.n + 1, wie: [...new Set([...b.wie, q])] }; const u = doen(); S.o[f] = q; S.buit[p] = b; return u; };
const besteAanval = (S, p, heer = 0, ver) => { const v0 = doelWaarde(S, p), l = []; for (const i of aanvallers(S, p, ver)) for (const j of doelen(S, p, i, ver)) { const vuur = isVulk(j), n = vuur ? Math.floor(S.a[i] * .6) : S.a[i]; if (n < 1) continue;
  let [w, r] = S.a[j] ? kans(n, S.a[j], torens(S, i) + heer, vestingen(S, j)) : [1, n]; if (w < .4 || S.a[i] === 1 && (landWaarde(S, i) >= landWaarde(S, j) || S.a[j])) continue; const q = S.o[j];
  let u = w * (landWaarde(S, j) * .9 + als(S, j, p, () => doelWaarde(S, p)) - v0) + (q >= 0 ? w * S.a[j] * .12 : 0); if (q >= 0 && score(S, q) >= Math.max(...[0, 1, 2, 3].map(x => score(S, x)))) u *= 1.18;
  u -= (1 - w) * S.a[i] * .35 + w * Math.max(0, S.a[i] - r) * .18; const gevaar = buren(S, i).reduce((m, y) => S.o[y] >= 0 && S.o[y] !== p && y !== j ? Math.max(m, S.a[y]) : m, 0); if (gevaar > 3) u -= landWaarde(S, i) * .35 + (i === S.thuis[p] ? 3 : 0);
  l.push({ u: u * ruis(S), van: i, naar: j, w }); } return l.sort((a, b) => b.u - a.u)[0]; };
const besteBouw = (S, p, soort) => { const v0 = doelWaarde(S, p); let b = null; for (const f of bouwbaar(S, p, soort)) for (const s of soort ? [soort] : ['boer', 'vest', 'toren']) { if (!kanStad(S, f, s)) continue; S.st[f][s]++; const d = dreiging(S, p, f), u = (doelWaarde(S, p) - v0 + (s === 'boer' ? 1.9 * (8 - S.rd) / 7 : s === 'vest' ? .4 + d * .14 : .5 + d * .12) - (s === 'boer' && d > 4 ? .5 : 0)) * ruis(S); S.st[f][s]--; if (!b || u > b.u) b = { u, f, s }; } return b; };
const besteZet = (S, p, l) => l.map(f => [f, (dreiging(S, p, f) * (1 + landWaarde(S, f) * .12) + (f === S.thuis[p] ? 1.5 : 0) - S.a[f] * .18 + Math.random())]).sort((a, b) => b[1] - a[1])[0]?.[0];
const besteLoop = (S, p, v) => { const l = lopers(S, p, v); let b = null; for (const i in l) { const di = dreiging(S, p, +i); for (const j in l[i]) { const leegVeld = S.o[j] !== p, g = leegVeld ? landWaarde(S, +j) + als(S, +j, p, () => doelWaarde(S, p)) - doelWaarde(S, p) - (isVulk(+j) ? 1 : 0) : dreiging(S, p, +j) * .5 - di - .5 - (isVulk(+j) ? 4 : 0), n = leegVeld ? Math.min(l[i][j].n, isVulk(+j) ? 3 : di > 2 ? 1 : 2) : di > 1 ? Math.floor(l[i][j].n / 2) : l[i][j].n; if (n > 0 && g > .2 && (!b || g > b.g)) b = { g, van: +i, naar: +j, n }; } } return b; };
/* De Oogst: veel bij mij, weinig bij een ander, liefst waar het dreigt */
const besteOogst = (S, v) => { let b = null; for (let f = 0; f < NV; f++) { const u = oogstLanden(S, v, f).reduce((n, x) => n + (S.o[x] === v.p ? .6 + Math.min(.4, dreiging(S, v.p, x) * .08) : S.o[x] < 0 ? -.15 : -.35), 0); if (!b || u > b.u) b = { f, u }; } return b; };
const WEG = { 3: 1, 2: 2, 1: 3, 7: 3, 8: 3, 4: 4, 10: 4.5, 9: 5, 6: 5, 5: 5 };
const slechtste = (S, p) => [...S.hand[p]].sort((a, b) => (WEG[a] + (up(S, p, a) ? 1 : 0)) - (WEG[b] + (up(S, p, b) ? 1 : 0)))[0];
const oordeelDoel = (S, p) => { let b = null; for (let f = 0; f < NV; f++) { if (isStad(f) || S.o[f] === p || S.o[f] < 0 || !S.a[f]) continue; const n = S.a[f], dood = n - (S.st[f].vest ? Math.ceil(n / 2) : 1), u = dood * .6 + (S.st[f].boer + S.st[f].vest + S.st[f].toren) * .9 + (buren(S, f).some(x => S.o[x] === p) ? 1 : 0) + score(S, S.o[f]) * .2; if (!b || u > b.u) b = { f, u }; } return b; };
const kaartWaarde = (S, p, c) => { if (!kanEffect(S, p, c)) return -9; if (isKlein(c) && REGELS.kleinZelfde) return S.klein[p].length + kleinPlus(S, p) > REGELS.kleinMax ? 3 : 1.5; const u = up(S, p, c), A = h => Math.max(0, besteAanval(S, p, h)?.u || 0), B = s => Math.max(0, besteBouw(S, p, s)?.u || 0);
  return ({ 1: () => S.rd < 5 ? 1.7 : .6, 2: () => Math.max(...keusLijst(S, { p, wat: 'speel', trek: u }).filter(x => x !== 2 && x !== 1).map(x => kaartWaarde(S, p, x)), 1) - .2, 4: () => A(1) * 1.5 + .2, 5: () => besteOogst(S, { p, u }).u, 6: () => B() * (u ? 2.5 : 1.8) + .5, 7: () => u ? 2.9 : 1.8, 8: () => (oordeelDoel(S, p)?.u || 0) * .9 - .5 + (u ? .5 : 0), 9: () => B() * .9 + A(0) * (u ? 1.2 : .8), 10: () => 1.4 + Math.max(1.5, A(0), B()) * (u ? 1.5 : 1),
    s1: () => { const a = S.a.map((n, f) => S.o[f] === p && n > 3 && !dreiging(S, p, f) ? n : 0); return Math.max(...a) * .4; }, s4: () => besteAanval(S, p, 0, 1)?.u || 0, s5: () => .7, c1: () => 1.9, c2: () => 1, c3: () => 2, c5: () => 1.9, p1: () => B('boer') + .2, p2: () => 1.3, p3: () => .9, p4: () => .9, p5: () => 1.6, h1: () => 1.2, h2: () => A(1), h4: () => 4 })[c]?.() ?? 0; };
const veiligMax = l => l.filter(x => x.u > -5).sort((a, b) => b.u - a.u)[0];
const thuisNodig = (S, p) => S.o[S.thuis[p]] !== p;

const BOT = {
  opzet: (S, v) => ({ f: besteZet(S, v.p, landen(S, v.p)) }),
  beurt(S, v) { const p = v.p, l = []; const A = besteAanval(S, p), L = Object.keys(lopers(S, p, { over: REGELS.loop, nieuw: 0 })).length ? besteLoop(S, p, { over: REGELS.loop, nieuw: 0 }) : null;
    if (v.klein) for (const c of new Set(S.klein[p])) { const e = isSnel(c) ? .9 : 0, w = kaartWaarde(S, p, c); if (w > (REGELS.kleinZelfde ? 1 : 1.5)) l.push({ u: w - e - .4, a: { k: 'kaart', c, hoe: 'effect' } }); if (!REGELS.kleinZelfde && A && A.u > 2.2) l.push({ u: A.u - 1 - e - (w > 0 ? w * .4 : 0), a: { k: 'kaart', c, hoe: 'aanval' } }); }
    /* een minor arcana afleggen: liefst voor een goede aanval, en eerder als de hand volloopt (dan is er genoeg over om te redden) */
    if (v.klein && REGELS.kleinZelfde && REGELS.kleinGewoon) { const n = S.klein[p].length, c = S.klein[p][0], prijs = n + kleinPlus(S, p) > REGELS.kleinMax ? .5 : n > 1 ? 1.1 : 1.7; if (A && A.w > .5) l.push({ u: A.u - prijs, a: { k: 'kaart', c, hoe: 'aanval' } }); if (L) l.push({ u: Math.min(2, L.g * .6) - prijs, a: { k: 'kaart', c, hoe: 'loop' } }); }
    if (v.groot) { for (const c of new Set(S.hand[p])) l.push({ u: kaartWaarde(S, p, c) * ruis(S), a: { k: 'kaart', c, hoe: 'effect' } }); const c = slechtste(S, p); if (A) l.push({ u: A.u, a: { k: 'kaart', c, hoe: 'aanval' } }); if (L) l.push({ u: Math.min(2, L.g * .6), a: { k: 'kaart', c, hoe: 'loop' } }); }
    const b = veiligMax(l); if (b && (b.u > .3 || v.groot && S.hand[p].length > 2 && b.u > 0)) return b.a; return v.mag ? { k: 'klaar' } : { k: 'pas' }; },
  acties(S, v) { const p = v.p, w = { aanval: besteAanval(S, p)?.u || -1, bouw: (besteBouw(S, p)?.u || 0) + .1, drie: 1.5, loop: besteLoop(S, p, { vrij: 1, nieuw: 0 }) ? 5 : -1 }; const k = [...v.lijst].sort((a, b) => w[b] - w[a])[0]; return w[k] > 0 ? { k } : { klaar: 1 }; },
  extra(S, v) { const p = v.p, over = S.klein[p].length + kleinPlus(S, p) > REGELS.kleinMax ? 1 : 0; return { sterk: () => S.rd < 6 - !over, bouw: () => (besteBouw(S, p)?.u || 0) > 1.3 - over }[v.wat]() ? { ja: 1 } : { klaar: 1 }; },
  aanval(S, v) { const b = besteAanval(S, v.p, v.heer || 0, v.ver); return b && b.u > -.5 ? { van: b.van, naar: b.naar } : { klaar: 1 }; },
  oogst: (S, v) => ({ f: besteOogst(S, v).f }),
  bouw(S, v) { const b = besteBouw(S, v.p, v.soort); return { f: b.f, s: b.s }; },
  loop(S, v) { const p = v.p; if (v.strijd !== undefined) { const l = lopers(S, p, v), g = S.g, w = g.v === p; let b = null; for (const i in l) for (const j in l[i]) if (w ? +i === v.strijd ? kansNu(S) > .8 : +j === v.strijd : +j === v.strijd) { const n = +i === v.strijd ? l[i][j].n : Math.min(l[i][j].n, Math.max(1, S.a[i] - 1)); if (!b || n > b.n) b = { van: +i, naar: +j, n }; } return b || { klaar: 1 }; } const b = besteLoop(S, p, v); return b ? { van: b.van, naar: b.naar, n: b.n } : { klaar: 1 }; },
  plaats(S, v) { const p = v.p, l = plaatsVelden(S, v); if (v.wie === 'ander') { const arm = Math.min(...l.map(f => score(S, S.o[f]))); return { f: l.filter(f => score(S, S.o[f]) === arm).sort((a, b) => buren(S, a).includes(p) - buren(S, b).includes(p))[0] }; } const e = l.filter(f => S.o[f] === p); return { f: besteZet(S, p, e), n: Math.max(1, Math.ceil(v.n / 2)) }; },
  kies(S, v) { const p = v.p, l = keusLijst(S, v); if (v.wat === 'sterk') { const r = [6, 10, 9, 4, 5, 7, 8, 1, 2, 3]; return { c: [...l].sort((a, b) => r.indexOf(a) - r.indexOf(b))[0] }; } const b = l.map(c => [c, c === 1 ? .5 : c === 2 ? 0 : kaartWaarde(S, p, c)]).sort((a, b) => b[1] - a[1])[0]; return { c: b[0] }; },
  speler(S, v) { const l = [0, 1, 2, 3].filter(q => q !== v.p && !uit(S, q) && (v.wat !== 'knaap' || S.klein[q].length)); return { q: l.sort((a, b) => v.wat === 'knaap' ? S.klein[b].length - S.klein[a].length : score(S, a) - score(S, b))[0] }; },
  knaap: (S, v) => ({ c: S.klein[v.q][0] }),
  sprong(S, v) { const p = v.p, L = landen(S, p), van = L.filter(f => S.a[f] > 1).sort((a, b) => (S.a[b] - dreiging(S, p, b) * 1.5) - (S.a[a] - dreiging(S, p, a) * 1.5))[0]; return { van, naar: besteZet(S, p, L.filter(f => f !== van && !isVulk(f))) ?? L.find(f => f !== van) }; },
  sleep(S, v) { const l = sleepPlek(S, v.p).sort((a, b) => buren(S, b.van).filter(n => S.o[n] === v.p).length * 3 - S.a[b.van] - (buren(S, a.van).filter(n => S.o[n] === v.p).length * 3 - S.a[a.van])); return l[0]; },
  muur(S, v) { const p = v.p, l = muurKeus(S, v).map(([a, b]) => { const e = S.o[a] === p ? b : a; return { a, b, u: S.o[e] >= 0 && S.o[e] !== p ? S.a[e] + 1 : S.o[e] === p ? -5 : 0 }; }); return l.sort((x, y) => y.u - x.u)[0]; },
  breek(S, v) { return breekLijst(S, v.p).find(x => x.f !== undefined && S.o[x.f] >= 0) || { klaar: 1 }; },
  oordeel(S, v) { const b = oordeelDoel(S, v.p); if (b) return { f: b.f }; return { klaar: 1 }; },
  kets(S, v) { const l = ketsDoel(S, v.p, v.f).filter(f => S.o[f] !== v.p), d = S.a[v.f]; if (d < 4 && !(S.st[v.f].vest + S.st[v.f].boer + S.st[v.f].toren)) return {}; const b = l.sort((a, b) => (S.o[b] >= 0 ? S.a[b] : 0) - (S.o[a] >= 0 ? S.a[a] : 0))[0]; return b === undefined ? {} : { naar: b }; },
  /* houden als het land te houden is en de steden nog iets opleveren, anders slopen voor legers */
  steden(S, v) { const { p, f, n } = v, s = S.st[f], vast = Math.max(.1, Math.min(.95, .9 - (dreiging(S, p, f) - S.a[f] * .5) * .12)), boer = REGELS.sloopBoer ? 0 : s.boer, nut = (s.boer - boer) * 1.9 * (REGELS.rondes - S.rd) / 6 + (s.vest + s.toren) * .9, met = doelWaarde(S, p); S.st[f] = { boer, vest: 0, toren: 0 }; const zonder = doelWaarde(S, p); S.st[f] = s;
    return { k: met - zonder + nut * (vast - (1 - vast) * .7) >= n * REGELS.sloopLegers * .8 ? 'houd' : 'sloop' }; },
  over(S, v) { const p = v.p, m = v.max, a = dreiging(S, p, v.van), b = dreiging(S, p, v.naar), wv = landWaarde(S, v.van) + (v.van === S.thuis[p] ? 4 : 0); let blijf = Math.round(m * a * wv / (a * wv + b * landWaarde(S, v.naar) * 1.5 + .01)); blijf = Math.max(1, Math.min(m - 1, blijf)); return { n: m - blijf }; },
  moment(S, v) { const g = S.g, w = v.w, p = v.p, k = kansNu(S), winst = w ? 1 - k : k, veel = g.wacht[w], heb = momentKaarten(S, w), mag = (c, h) => heb.includes(c) && gevechtKan(S, w, c).includes(h), belang = landWaarde(S, g.naar) + (w && g.naar === S.thuis[p] ? 5 : 0);
    if (w && !g.worp && winst < .5 && belang > 2) for (const c of ['h3', 3]) if (mag(c, 'effect')) return { k: 'effect', c };
    const eigen = w ? S.a[g.naar] : g.n;
    if (!REGELS.kleinZelfde && mag('z4', 'effect') && veel >= 2) return { k: 'effect', c: 'z4' };
    /* legers erbij halen met 10 beweging, als dat het gevecht kan keren */
    if (winst > .08 && winst < .6 && belang > 2 && !veel) { const s = S.klein[p].find(c => mag(c, 'loop')), x = s !== undefined && metGevecht(S, w, () => BOT.loop(S, { p, over: REGELS.loop, nieuw: 1, strijd: w ? g.naar : g.van })); if (x && x.n >= 3 && x.naar === (w ? g.naar : g.van)) return { k: 'loop', c: s }; }
    /* redden met een minor arcana gaat voor redden met een gewone kaart */
    if (veel >= 1 && S.klein[p].length > (veel > 1 ? 0 : 2) && REGELS.kleinZelfde && !REGELS.kleinLegers) { const s = S.klein[p].find(c => mag(c, 'red')); if (s !== undefined) return { k: 'red', c: s }; }
    if (veel >= 3 || veel >= 2 && veel >= eigen && belang > 2.5) { const s = S.klein[p].find(c => mag(c, 'red') && !isSnel(c)) ?? S.klein[p].find(c => mag(c, 'red')) ?? (S.hand[p].length > 1 || veel > 3 ? slechtste(S, p) : undefined); if (s !== undefined && mag(s, 'red')) return { k: 'red', c: s }; }
    if (!REGELS.kleinZelfde && g.worp && mag('z3', 'effect') && g.st[w].filter(x => x < g.vanaf[w]).length > 2) return { k: 'effect', c: 'z3' };
    if (!REGELS.kleinZelfde && mag('z5', 'effect') && g.st[w].filter(x => x === 6).length > 1) return { k: 'effect', c: 'z5' };
    if (winst > .15 && winst < .65 && belang > 2) for (const c of [...(REGELS.kleinZelfde ? S.klein[p] : ['h2', 's2', 'z1', 'z2', 'c4']), 4, 7]) if (mag(c, 'effect')) return { k: 'effect', c };
    if (v.stop && k < .3) return { k: 'stop' }; return { k: 'niets' }; },
  hulp: (S, v) => ({ f: [...v.op].sort((a, b) => S.a[b] - S.a[a])[0] }), vlucht: (S, v) => ({ f: besteZet(S, v.p, v.op) }),
};
/* een antwoord dat altijd mag, voor als er iets misgaat */
const nood = S => { const v = S.vraag; if (v.t === 'beurt') return v.mag ? { k: 'klaar' } : { k: 'pas' }; if (v.t === 'steden') return { k: 'houd' }; if (v.t === 'moment') return { k: 'niets' }; return { klaar: 1 }; };
const bedenk = S => BOT[S.vraag.t](S, S.vraag);
