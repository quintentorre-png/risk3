/* De regels van de testversie, zonder scherm. De stand S is gewone JSON. Elke keuze is een vraag in S.vraag, beantwoord met antwoord(S, a).
   Wat nog moet gebeuren staat op de stapel S.todo; STAP voert een stap uit, ANTW verwerkt een antwoord. Gevechten staan in gevecht.js. */
const PN = ['Blauw', 'Rood', 'Geel', 'Zwart'], NP = 4;
const rnd = S => { let t = S.zaad = (S.zaad + 0x6D2B79F5) | 0; S.toeval++; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const tot = (S, n) => Math.floor(rnd(S) * n), d6 = S => 1 + tot(S, 6);
const schud = (S, l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = tot(S, i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const eis = (x, t) => { if (!x) throw Error('Mag niet: ' + t); };
const legers = n => n + (n === 1 ? ' leger' : ' legers');
const meld = (S, p, t, f) => { S.log.push([S.rd, p, t, f ?? -1]); if (S.log.length > 1500) S.log.shift(); };
const doe = (S, ...l) => S.todo.push(...l.reverse());

const muurOp = (S, a, b) => S.muur.some(([x, y]) => x === a && y === b || x === b && y === a);
const buren = (S, f) => BUREN[f].filter(n => !muurOp(S, f, n));
const leeg = (S, f) => S.o[f] < 0 && !S.a[f];
const doelen = (S, p, f, ver) => ver ? [...new Set(buren(S, f).flatMap(n => buren(S, n)))].filter(n => n !== f && S.o[n] !== p && !buren(S, f).includes(n)) : buren(S, f).filter(n => S.o[n] !== p);
const aanvallers = (S, p, ver) => landen(S, p).filter(f => S.a[f] > 0 && doelen(S, p, f, ver).length);
const up = (S, p, c) => !isKlein(c) && S.up[p].includes(c);
const uit = (S, p) => S.rd > 0 && !S.o.includes(p);

/* lopen: door je eigen aaneengesloten land, per grens 1 beweging per leger. Niet door een vulkaan heen, er wel in. */
const bereik = (S, p, f) => { const d = { [f]: 0 }, q = [f]; for (const x of q) { if (x !== f && (S.o[x] !== p || isVulk(x))) continue; for (const n of buren(S, x)) if (!(n in d) && (S.o[n] === p || leeg(S, n))) { d[n] = d[x] + 1; q.push(n); } } delete d[f]; return d; };
const lopers = (S, p, v) => { const u = {}; for (const f of landen(S, p)) {
  const blijf = v.strijd === f ? 0 : 1; if (S.a[f] <= blijf) continue; const d = bereik(S, p, f);
  for (const n in d) { if (S.o[n] !== p && (v.strijd !== undefined || v.nieuw >= REGELS.leegPerLoop)) continue; const m = Math.min(S.a[f] - blijf, v.vrij ? 999 : Math.floor(v.over / d[n])); if (m > 0) (u[f] = u[f] || {})[n] = { n: m, d: d[n] }; } } return u; };
const neem = (S, p, f, n) => { const q = S.o[f]; S.o[f] = p; S.a[f] = n; if (q >= 0 && q !== p) { S.buit[p].n++; if (!S.buit[p].wie.includes(q)) S.buit[p].wie.push(q); }
  if (f === MIDDEN && S.half < 0) { S.half = p; meld(S, p, 'is als eerste in De Middenstad en krijgt een half punt', f); } };
const stedenOp = (S, f) => (REGELS.sloopBoer ? S.st[f].boer : 0) + S.st[f].vest + S.st[f].toren; /* wat je na een verovering mag vernietigen */
const verlaat = (S, f) => { if (S.o[f] >= 0 && S.a[f] <= 0) { meld(S, S.o[f], `laat ${naam(f)} leeg achter`, f); S.a[f] = 0; S.o[f] = -1; } };
/* een steen voor elk leger dat een vulkaan in gaat: bij 5 of 6 sterft het */
const doorVuur = (S, p, f, n) => { if (!isVulk(f) || !n) return n; const st = Array.from({ length: n }, () => d6(S)), dood = st.filter(x => x >= REGELS.vulkaanDood).length; S.vuur = { f, st, p }; meld(S, p, `gaat ${naam(f)} in met ${legers(n)}: ${dood ? legers(dood) + ' verbrand' : 'iedereen komt erdoor'}`, f); return n - dood; };

/* bouwen: oneindig veel barakken, hooguit 2 vestingen en 2 schutterstorens per gebied */
const kanStad = (S, f, s) => magBouwen(f) && (s === 'boer' || S.st[f][s] < (s === 'vest' ? REGELS.maxVest : REGELS.maxToren));
const bouwbaar = (S, p, s) => landen(S, p).filter(f => s ? kanStad(S, f, s) : magBouwen(f));
const muurGrenzen = (S, f) => buren(S, f);

/* kaarten */
const legAf = (S, p, c) => { const h = isKlein(c) ? S.klein[p] : S.hand[p], i = h.indexOf(c); eis(i >= 0, 'deze kaart heb je niet'); h.splice(i, 1); (isKlein(c) ? S.kaf : S.af[p]).push(c); };
const trek = (S, p, n) => { while (n-- > 0) { if (!S.stapel[p].length) { S.stapel[p] = schud(S, S.af[p]); S.af[p] = []; } if (!S.stapel[p].length) return; S.hand[p].push(S.stapel[p].pop()); } };
const trekKlein = (S, p, n) => { let k = 0; while (k < n && S.klein[p].length < REGELS.kleinMax) { if (!S.kstapel.length) { S.kstapel = schud(S, S.kaf); S.kaf = []; } if (!S.kstapel.length) break; S.klein[p].push(S.kstapel.pop()); k++; } S.toeval++; if (k) meld(S, p, `trekt ${k} minor arcana`); return k; };
const kleinPlus = (S, p) => landen(S, p).reduce((n, f) => n + (f === MIDDEN ? REGELS.kleinMidden : isStad(f) ? REGELS.kleinHoofdstad : 0), 0);

/* waaruit mag je kiezen bij De Magiër, De Herinnering en Twee Pentakels */
const keusLijst = (S, v) => { const p = v.p, vers = l => [...new Set(l)];
  if (v.wat === 'sterk') return vers([...S.hand[p], ...(v.af ? S.af[p] : [])]).filter(c => !up(S, p, c)).sort((a, b) => a - b);
  return vers(v.uit || [...S.af[p], ...(v.trek ? S.stapel[p] : [])]).filter(c => !S.b.gedaan.includes(c) && kanEffect(S, p, c)).sort((a, b) => a - b); };
/* kan het effect van deze kaart nu, in je eigen beurt? */
function kanEffect(S, p, c) { const L = landen(S, p), ander = S.o.some(q => q >= 0 && q !== p); if (isKlein(c) && REGELS.kleinZelfde) return REGELS.kleinLegers > 0 && L.length > 0;
  return !!({ 1: () => keusLijst(S, { p, wat: 'sterk', af: 1 }).some(x => x !== 1 || S.hand[p].filter(y => y === 1).length > 1) , 2: () => S.b.gedaan.includes(2) ? 0 : keusLijstZonder2(S, p), 3: () => 0, 4: () => aanvallers(S, p).length, 5: () => L.length, 6: () => bouwbaar(S, p).length, 7: () => L.length, 8: () => S.o.some((q, f) => !isStad(f) && S.a[f]), 9: () => bouwbaar(S, p).length || aanvallers(S, p).length, 10: () => L.length,
    z1: () => 0, z2: () => 0, z3: () => 0, z4: () => 0, z5: () => 0, s2: () => 0, s3: () => 0, c4: () => 0, h3: () => 0,
    s1: () => L.length > 1 && L.some(f => S.a[f] > 1), s4: () => aanvallers(S, p, 1).length, s5: () => sleepPlek(S, p).length, c1: () => L.length, c2: () => ander, c3: () => L.length, c5: () => ander,
    p1: () => bouwbaar(S, p, 'boer').length, p2: () => keusLijst(S, { p, wat: 'sterk' }).length, p3: () => L.some(f => muurGrenzen(S, f).length), p4: () => breekLijst(S, p).length, p5: () => S.klein[p].length - 1 < REGELS.kleinMax, h1: () => [0, 1, 2, 3].some(q => q !== p && S.klein[q].length), h2: () => aanvallers(S, p).length, h4: () => S.hand[p].length > (S.b.groot ? 0 : 1) }[c]?.()); }
const keusLijstZonder2 = (S, p) => [...S.af[p], ...(up(S, p, 2) ? S.stapel[p] : [])].some(c => c !== 2 && !S.b.gedaan.includes(c) && kanEffect(S, p, c));
const sleepPlek = (S, p) => S.o.flatMap((q, f) => q >= 0 && q !== p && S.a[f] > 1 ? buren(S, f).filter(n => S.o[n] === q).map(n => ({ van: f, naar: n })) : []);
const breekLijst = (S, p) => { const mijn = f => S.o[f] === p, l = []; S.muur.forEach(([a, b]) => { if (mijn(a) || mijn(b) || BUREN[a].some(mijn) || BUREN[b].some(mijn)) l.push({ muur: [a, b] }); });
  T.forEach((t, f) => { if (!mijn(f) && BUREN[f].some(mijn)) for (const s in STAD) if (S.st[f][s]) l.push({ f, s }); }); return l; };

const nieuwSpel = ({ mens = [0], zaad = Date.now() % 2147483647 } = {}) => {
  const S = { v: 2, bord: BORDNAAM, zaad, toeval: 0, mens, rd: 0, o: Array(NV).fill(-1), a: Array(NV).fill(0), st: T.map(() => ({ boer: 0, vest: 0, toren: 0 })), muur: [], hand: [[], [], [], []], stapel: [], af: [[], [], [], []], up: [[], [], [], []],
    klein: [[], [], [], []], kstapel: [], kaf: [], pas: [0, 0, 0, 0], punten: [0, 0, 0, 0], half: -1, gehaald: [[], [], [], []], scoorde: [0, 0, 0, 0], open: [], missies: {}, thuis: [], buit: [], b: null, g: null, todo: [], vraag: null, log: [], einde: null };
  S.kstapel = schud(S, KLEINSTAPEL); S.buit = S.pas.map(() => ({ n: 0, wie: [] }));
  const plek = schud(S, [0, 1, 2, 3]); /* wie waar begint wordt geloot */
  plek.forEach((k, p) => { S.thuis[p] = BORD.start[k][0]; for (const f of BORD.start[k]) { S.o[f] = p; S.a[f] = REGELS.startLegers; } });
  /* barbaren in de vrije hoofdsteden en op de dubbele boerderijen; woestijnen, vulkanen en losse mijnen beginnen leeg; de rest wordt verdeeld */
  const los = []; T.forEach((t, f) => { if (S.o[f] >= 0) return; if (t.t === 'S') S.a[f] = REGELS.barbMidden; else if (t.t === 'Z') S.a[f] = REGELS.barbStad; else if (t.boer > 1) S.a[f] = REGELS.barbBoer; else if (t.boer) los.push(f); });
  /* iedereen evenveel losse landen; wat overblijft is voor de barbaren */
  const elk = Math.min(REGELS.lossePerSpeler, Math.floor(los.length / NP)); schud(S, los).forEach((f, i) => { if (i < NP * elk) { S.o[f] = i % NP; S.a[f] = REGELS.startLegers; } else S.a[f] = REGELS.barbBoer; });
  S.muur = schud(S, BORD.muurplek).slice(0, REGELS.muren).map(m => [...m]);
  for (let p = 0; p < NP; p++) { S.stapel[p] = schud(S, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); for (let i = 0; i < REGELS.kleinStart; i++) S.klein[p].push(S.kstapel.pop()); }
  const soort = n => schud(S, Object.keys(MISSIE).filter(k => MISSIE[k].p === n)); S.missies = { 1: soort(1), 2: soort(2) };
  S.start = tot(S, NP); S.volg = [0, 1, 2, 3].map(i => (S.start + i) % NP);
  /* mensen zetten eerst op, zodat ze niet zien wat de computers doen */
  doe(S, ...[...mens, ...[0, 1, 2, 3].filter(p => !mens.includes(p))].map(p => ({ d: 'opzet', p })), { d: 'ronde' });
  lus(S); return S; };
const openMissie = S => { const k = S.missies[S.rd >= REGELS.grootVanaf ? 2 : 1].shift(); if (k) { S.open.push(k); return k; } };
const volgendeWeg = S => S.rd < REGELS.rondes ? S.open[0] : null;

const STAP = {
  opzet(S, { p }) { S.vraag = { t: 'opzet', p, groepen: [...REGELS.groepen] }; },
  ronde(S) { S.rd++; S.volg = [0, 1, 2, 3].map(i => (S.start + S.rd - 1 + i) % NP); S.pas.fill(0); S.scoorde.fill(0); S.buit = S.pas.map(() => ({ n: 0, wie: [] }));
    if (S.rd === 1) for (let i = 0; i < REGELS.missiesOpen; i++) openMissie(S); else { const weg = S.open.shift(), k = openMissie(S); meld(S, -1, `Ronde ${S.rd}. De missie ${MISSIE[weg].naam} gaat weg${k ? `, ${MISSIE[k].naam} komt erbij` : ''}`); }
    if (S.rd > 1) for (const p of S.volg) { if (uit(S, p)) continue; let l = 0; for (const f of landen(S, p)) { S.a[f] += boerenOp(S, f); l += boerenOp(S, f); } if (l) meld(S, p, `krijgt ${legers(l)} van boerderijen en barakken`); trekKlein(S, p, kleinPlus(S, p)); }
    for (const p of S.volg) if (!uit(S, p)) trek(S, p, REGELS.hand); else S.pas[p] = 1;
    doe(S, { d: 'rij', i: 0 }); },
  rij(S, { i }) { if (S.pas.every(x => x)) { doe(S, { d: 'eindeRonde' }); return; } const p = S.volg[i]; doe(S, { d: 'rij', i: (i + 1) % NP }); if (S.pas[p]) return;
    if (uit(S, p) || !S.hand[p].length) { S.pas[p] = 1; meld(S, p, uit(S, p) ? 'heeft geen land meer' : 'heeft geen kaarten meer'); return; }
    S.b = { p, groot: 0, klein: 0, extra: 0, gedaan: [] }; doe(S, { d: 'beurt' }); },
  /* een beurt: 1 gewone kaart en zoveel minor arcana als je wilt, in de volgorde die je wilt */
  beurt(S) { const b = S.b, p = b.p; punt(S, p); const groot = b.groot < 1 + b.extra && S.hand[p].length, klein = kleinSpeel() && b.klein < REGELS.kleinPerBeurt && S.klein[p].length && (REGELS.kleinZelfde && !REGELS.kleinLegers ? aanvallers(S, p).length || Object.keys(lopers(S, p, { over: REGELS.loop, nieuw: 0 })).length : landen(S, p).length);
    if (uit(S, p) || !groot && !klein) { S.b = null; return; } S.vraag = { t: 'beurt', p, groot: groot ? 1 : 0, klein: klein ? 1 : 0, mag: b.groot ? 1 : 0 }; },
  eindeRonde(S) { for (let p = 0; p < NP; p++) while (S.hand[p].length) S.af[p].push(S.hand[p].pop()); if (!kijkWinst(S)) doe(S, { d: 'ronde' }); },
  acties(S, x) { const l = actieLijst(S, x); if (!l.length) return; if (l.length === 1 && !x.kies) { kiesActie(S, x, l[0]); return; } S.vraag = { t: 'acties', ...x, lijst: l }; },
  /* een minor arcana afleggen voor het extra van je kaart */
  extra(S, x) { const p = x.p; if (S.klein[p].length && { sterk: () => keusLijst(S, { p, wat: 'sterk', af: 1 }).length, bouw: () => bouwbaar(S, p).length}[x.wat]()) S.vraag = { t: 'extra', ...x }; },
  oogst(S, x) { S.vraag = { t: 'oogst', ...x }; },
  aanval(S, x) { if (aanvallers(S, x.p, x.ver).length) S.vraag = { t: 'aanval', ...x }; },
  bouw(S, x) { if (bouwbaar(S, x.p, x.soort).length) S.vraag = { t: 'bouw', ...x }; },
  loop(S, x) { const v = { t: 'loop', nieuw: 0, ...x }; if (Object.keys(lopers(S, x.p, v)).length) S.vraag = v; },
  plaats(S, x) { const v = { t: 'plaats', gezet: {}, ...x }; if (v.n > 0 && plaatsVelden(S, v).length) S.vraag = v; },
  kies(S, x) { if (keusLijst(S, x).length) S.vraag = { t: 'kies', ...x }; },
  speler(S, x) { S.vraag = { t: 'speler', ...x }; },
  sprong(S, x) { S.vraag = { t: 'sprong', ...x }; }, sleep(S, x) { S.vraag = { t: 'sleep', ...x }; },
  muur(S, x) { const v = { t: 'muur', ...x }; if (muurKeus(S, v).length) S.vraag = v; },
  breek(S, x) { if (breekLijst(S, x.p).length) S.vraag = { t: 'breek', ...x }; },
  oordeel(S, x) { S.vraag = { t: 'oordeel', ...x }; },
  /* Het Oordeel valt: alleen de eigenaar van dat gebied krijgt een moment, voor De Genade */
  valt(S, x) { const q = S.o[x.f]; S.valt = x.f; if (q >= 0 && q !== x.p && S.hand[q].includes(7) && ketsDoel(S, q, x.f).length) S.vraag = { t: 'kets', p: q, f: x.f, oor: x }; else knal(S, x); },
  trekKlein(S, { p, n }) { trekKlein(S, p, n); },
  magierNa(S, { p, l }) { doe(S, { d: 'kies', p, wat: 'speel', uit: l }); },
  /* na een verovering: alle gebouwde steden overnemen of ze allemaal slopen voor 1 leger per stad (Q, 1-1-2027) */
  steden(S, x) { const n = stedenOp(S, x.f); if (n) S.vraag = { t: 'steden', ...x, n }; },
  over(S, x) { if (S.a[x.naar] > 1) S.vraag = { t: 'over', ...x, max: S.a[x.naar] }; else verlaat(S, x.van); },
};
const oogstLanden = (S, v, f) => [f, ...BUREN[f]].filter(n => v.u ? S.o[n] === v.p : S.a[n] > 0); /* een leeg gebied krijgt niets */
const plaatsVelden = (S, v) => S.o.flatMap((q, f) => q < 0 || v.op && !v.op.includes(f) || v.een && v.gezet[f] ? [] : v.wie === 'elk' || (v.wie === 'ander' ? q !== v.p : q === v.p) ? [f] : []);
const muurKeus = (S, v) => (v.rond !== undefined ? [v.rond] : landen(S, v.p)).flatMap(f => muurGrenzen(S, f).map(n => [f, n])).filter(([a, b], i, l) => l.findIndex(([x, y]) => x === b && y === a) < 0 || a < b);
const ketsDoel = (S, q, f) => { const l = up(S, q, 7) ? [...new Set(BUREN[f].flatMap(n => [n, ...BUREN[n]]))] : BUREN[f]; return l.filter(n => n !== f && !isStad(n)); };
/* x = {p, doen: {aanval, bouw, loop, drie}, kies: hoeveel keuzes uit `uit` je nog hebt} */
const actieLijst = (S, x) => { const p = x.p, kan = { aanval: () => aanvallers(S, p).length, bouw: () => bouwbaar(S, p).length, loop: () => Object.keys(lopers(S, p, { vrij: 1, nieuw: 0 })).length, drie: () => landen(S, p).length };
  return [...Object.keys(x.doen || {}).filter(k => x.doen[k] > 0), ...(x.kies ? x.uit : [])].filter(k => kan[k]()); };
const kiesActie = (S, x, k) => { const p = x.p, n = { ...x, doen: { ...x.doen } }; if (x.doen && x.doen[k] > 0) n.doen[k]--; else { eis(x.kies && x.uit.includes(k), 'kiezen'); n.kies--; n.uit = x.uit.filter(u => u !== k); }
  doe(S, { aanval: { d: 'aanval', p, kaart: x.kaart }, bouw: { d: 'bouw', p, kaart: x.kaart }, loop: { d: 'loop', p, vrij: 1, over: 999, kaart: x.kaart }, drie: { d: 'plaats', p, n: 3, kaart: x.kaart } }[k], ...(k === 'bouw' && x.kaart === 9 ? [{ d: 'extra', p, wat: 'bouw', kaart: 9 }] : []), n); };

/* een missie halen: meteen in je eigen beurt, hooguit 1 per ronde, elke missie 1 keer per speler. De hoogste eerst. */
const punt = (S, p) => { if (S.scoorde[p] >= REGELS.missiePerRonde) return; const k = S.open.filter(k => !S.gehaald[p].includes(k) && missieKlaar(S, p, k)).sort((a, b) => MISSIE[b].p - MISSIE[a].p)[0]; if (!k) return;
  S.scoorde[p]++; S.gehaald[p].push(k); S.punten[p] += MISSIE[k].p; S.net = { p, k }; meld(S, p, `haalt de missie ${MISSIE[k].naam}: ${MISSIE[k].p} ${MISSIE[k].p === 1 ? 'punt' : 'punten'}`); };
const score = (S, p) => S.punten[p] + (S.half === p ? REGELS.half : 0);
const beste = (S, l) => [...l].sort((a, b) => score(S, b) - score(S, a) || landen(S, b).length - landen(S, a).length || S.a.reduce((n, x, f) => n + (S.o[f] === b ? x : S.o[f] === a ? -x : 0), 0))[0];
const kijkWinst = S => { const veilig = [0, 1, 2, 3].filter(p => S.punten[p] >= REGELS.winPunten && S.o[S.thuis[p]] === p), over = [0, 1, 2, 3].filter(p => !uit(S, p));
  const p = veilig.length ? beste(S, veilig) : over.length === 1 ? over[0] : S.rd >= REGELS.rondes ? beste(S, over) : -1; if (p < 0) return false;
  S.einde = { p, hoe: veilig.length ? 'punten' : over.length === 1 ? 'alleen' : 'rondes' }; S.todo = []; meld(S, p, `wint na ronde ${S.rd} met ${String(score(S, p)).replace('.', ',')} punten`); return true; };

/* wat een kaart doet in je eigen beurt */
const effect = (S, p, c) => { const u = up(S, p, c); S.b.gedaan.push(c); if (isKlein(c) && REGELS.kleinZelfde) { doe(S, { d: 'plaats', p, n: REGELS.kleinLegers, kaart: c }); return; } ({
  1: () => doe(S, { d: 'kies', p, wat: 'sterk', af: 1, n: 1, speel: u ? 1 : 0, kaart: c }, { d: 'extra', p, wat: 'sterk', kaart: c }),
  2: () => doe(S, { d: 'kies', p, wat: 'speel', trek: u ? 1 : 0, kaart: c }),
  4: () => doe(S, { d: 'aanval', p, heer: 1, kaart: c }, { d: 'aanval', p, heer: u ? 1 : 0, kaart: c }),
  5: () => doe(S, { d: 'oogst', p, u: u ? 1 : 0, kaart: c }),
  6: () => doe(S, ...Array.from({ length: u ? 3 : 2 }, (_, i, n = u ? 3 : 2) => ({ d: 'bouw', p, kaart: c, nog: n - i })), { d: 'extra', p, wat: 'bouw', kaart: c }),
  7: () => doe(S, { d: 'plaats', p, n: u ? 5 : 3, wie: 'elk', samen: 1, kaart: c }),
  8: () => doe(S, { d: 'oordeel', p, u: u ? 1 : 0, kaart: c }),
  9: () => doe(S, { d: 'acties', p, doen: { bouw: 1, aanval: u ? 2 : 1 }, kaart: c }),
  10: () => doe(S, { d: 'acties', p, doen: { loop: 1 }, kies: u ? 2 : 1, uit: ['aanval', 'bouw', 'drie'], kaart: c }),
  s1: () => doe(S, { d: 'sprong', p, kaart: c }), s4: () => doe(S, { d: 'aanval', p, ver: 1, kaart: c }), s5: () => doe(S, { d: 'sleep', p, kaart: c }),
  c1: () => doe(S, { d: 'plaats', p, n: 3, kaart: c }), c2: () => doe(S, { d: 'plaats', p, n: 3, wie: 'ander', samen: 1, kaart: c }, { d: 'trekKlein', p, n: 1 }), c3: () => doe(S, { d: 'plaats', p, n: 4, een: 1, kaart: c }), c5: () => doe(S, { d: 'speler', p, wat: 'vier', kaart: c }),
  p1: () => doe(S, { d: 'bouw', p, soort: 'boer', kaart: c }), p2: () => doe(S, { d: 'kies', p, wat: 'sterk', n: 1, kaart: c }), p3: () => doe(S, { d: 'muur', p, n: 1, kaart: c }), p4: () => doe(S, { d: 'breek', p, kaart: c }), p5: () => trekKlein(S, p, 2),
  h1: () => doe(S, { d: 'speler', p, wat: 'knaap', kaart: c }), h2: () => doe(S, { d: 'aanval', p, heer: 1, kaart: c }), h4: () => { S.b.extra++; } })[c](); };

const zetMuur = (S, p, a, b) => { S.muur.push([a, b]); meld(S, p, `zet een muur tussen ${naam(a)} en ${naam(b)}`, a); };
/* Het Oordeel (niet snel, nooit in een gevecht; Q, 1-1-2027 18:49): steden en muren weg, er blijft 1 leger over, met een vesting de helft (er sterft de helft naar beneden afgerond) */
const knal = (S, x) => { const f = x.f, g = S.g, aan = g && g.van === f; if (aan) { g.n = Math.max(0, g.n - g.wacht[0]); g.verlies[0] += g.wacht[0]; g.wacht[0] = 0; } else if (g && g.naar === f) { const y = Math.min(S.a[f], g.wacht[1]); S.a[f] -= y; g.verlies[1] += y; g.wacht[1] = 0; }
  const a = aan ? g.n : S.a[f], v = S.st[f].vest, blijft = a ? v ? Math.ceil(a / 2) : 1 : 0, c = S.st[f].boer + v + S.st[f].toren, m = S.muur.filter(([q, r]) => q === f || r === f).length; if (aan) g.n = blijft; else S.a[f] = blijft;
  S.st[f] = { boer: 0, vest: 0, toren: 0 }; S.muur = S.muur.filter(([q, r]) => q !== f && r !== f); S.knal = f; S.valt = undefined;
  meld(S, x.p, `laat Het Oordeel vallen op ${naam(f)}: ${legers(a - blijft)} dood${c ? `, ${c} ${c === 1 ? 'stad' : 'steden'} kapot` : ''}${m ? `, ${m} ${m === 1 ? 'muur' : 'muren'} weg` : ''}`, f); if (x.u) trekKlein(S, x.p, 1); };

const ANTW = {
  opzet(S, v, a) { eis(S.o[a.f] === v.p && v.groepen.length, 'neerzetten'); S.a[a.f] += v.groepen.shift(); if (v.groepen.length) S.vraag = v; else doe(S, { d: 'bouw', p: v.p, opzet: 1 }); },
  beurt(S, v, a) { const p = v.p, b = S.b; if (a.k === 'pas') { eis(!b.groot, 'passen'); S.pas[p] = 1; S.b = null; meld(S, p, 'past'); return; } if (a.k === 'klaar') { eis(v.mag, 'eerst een gewone kaart'); S.b = null; return; }
    const c = a.c, kl = isKlein(c); eis((kl ? v.klein && S.klein[p] : v.groot && S.hand[p]).includes(c), 'deze kaart'); if (kl && REGELS.kleinZelfde) eis(a.hoe === 'effect' || REGELS.kleinGewoon, 'een minor arcana is niet voor een aanval of beweging'); if (a.hoe === 'effect') eis(kanEffect(S, p, c), 'dit effect');
    if (a.hoe === 'aanval') eis(aanvallers(S, p).length, 'aanvallen'); legAf(S, p, c); b[kl ? 'klein' : 'groot']++; S.speelt = { p, c, hoe: a.hoe }; doe(S, { d: 'beurt' });
    if (a.hoe === 'aanval') { meld(S, p, `legt ${kaartNaam(c)} af om aan te vallen`); doe(S, { d: 'aanval', p }); } else if (a.hoe === 'loop') { meld(S, p, `legt ${kaartNaam(c)} af om te lopen`); doe(S, { d: 'loop', p, over: REGELS.loop }); }
    else { meld(S, p, `speelt ${kaartNaam(c)}${up(S, p, c) ? ' (upgrade)' : ''}`); effect(S, p, c); } },
  steden(S, v, a) { eis(a.k === 'houd' || a.k === 'sloop', 'kiezen'); const t = `${v.n} ${v.n === 1 ? 'stad' : 'steden'}`; if (a.k === 'houd') { meld(S, v.p, `neemt ${t} over in ${naam(v.f)}`, v.f); return; }
    S.st[v.f] = { boer: REGELS.sloopBoer ? 0 : S.st[v.f].boer, vest: 0, toren: 0 }; S.a[v.f] += v.n * REGELS.sloopLegers; meld(S, v.p, `vernietigt ${t} in ${naam(v.f)} en krijgt ${legers(v.n * REGELS.sloopLegers)}`, v.f); },
  extra(S, v, a) { if (!a.ja) return; const { p, kaart } = v; legAf(S, p, S.klein[p][0]); meld(S, p, `legt 1 minor arcana af bij ${kaartNaam(kaart)}: ${STROOK[kaart][1]}`);
    doe(S, { sterk: { d: 'kies', p, wat: 'sterk', af: 1, n: 1, kaart }, bouw: { d: 'bouw', p, kaart } }[v.wat]); },
  acties(S, v, a) { if (a.klaar) return; const { t, lijst, ...x } = v; eis(lijst.includes(a.k), 'dit'); kiesActie(S, { d: 'acties', ...x }, a.k); },
  /* De Oogst: 1 leger erbij in het gekozen gebied en alles wat eraan grenst (muren houden hem niet tegen) */
  oogst(S, v, a) { eis(a.f >= 0 && a.f < NV, 'een gebied'); const l = oogstLanden(S, v, a.f), eigen = l.filter(f => S.o[f] === v.p).length; l.forEach(f => { S.a[f]++; }); meld(S, v.p, `oogst rond ${naam(a.f)}: ${legers(eigen)} erbij${l.length > eigen ? `, ${legers(l.length - eigen)} bij anderen` : ''}`, a.f); },
  aanval(S, v, a) { if (a.klaar) { meld(S, v.p, 'valt niet aan'); return; } beginAanval(S, v, a); },
  bouw(S, v, a) { if (a.klaar) { eis(!v.opzet, 'je bouwt hier altijd een stad'); return; } eis(S.o[a.f] === v.p && STAD[a.s] && (!v.soort || v.soort === a.s) && kanStad(S, a.f, a.s), 'bouwen'); S.st[a.f][a.s]++; meld(S, v.p, `bouwt een ${STAD[a.s]} in ${naam(a.f)}`, a.f); },
  loop(S, v, a) { if (a.klaar) return; const m = lopers(S, v.p, v)[a.van]?.[a.naar]; eis(m && a.n > 0 && a.n <= m.n, 'lopen'); S.a[a.van] -= a.n; if (!v.vrij) v.over -= a.n * m.d;
    const n = doorVuur(S, v.p, a.naar, a.n); if (S.o[a.naar] !== v.p) { v.nieuw++; if (n) neem(S, v.p, a.naar, n); } else S.a[a.naar] += n; meld(S, v.p, `loopt met ${legers(a.n)} naar ${naam(a.naar)}`, a.naar); S.loopt = { p: v.p, ...a };
    if (Object.keys(lopers(S, v.p, v)).length) S.vraag = v; },
  plaats(S, v, a) { if (a.klaar) return; eis(plaatsVelden(S, v).includes(a.f), 'plaatsen'); const n = v.samen ? v.n : v.een ? 1 : Math.min(a.n || 1, v.n); S.a[a.f] += n; v.n -= n; v.gezet[a.f] = (v.gezet[a.f] || 0) + n; meld(S, v.p, `zet ${legers(n)} neer${S.o[a.f] !== v.p ? ' bij ' + PN[S.o[a.f]] : ''} in ${naam(a.f)}`, a.f); if (v.n > 0 && plaatsVelden(S, v).length) S.vraag = v; },
  kies(S, v, a) { if (a.klaar) return; const c = a.c; eis(keusLijst(S, v).includes(c), 'deze kaart'); const p = v.p; if (v.wat === 'sterk') { S.up[p].push(c); meld(S, p, `upgradet ${kaartNaam(c)}`); const l = [...(v.net || []), c]; if (v.n > 1 && keusLijst(S, v).length) doe(S, { d: 'kies', ...v, n: v.n - 1, net: l }); else if (v.speel) doe(S, { d: 'magierNa', p, l }); return; }
    for (const h of ['hand', 'stapel']) if (!S.af[p].includes(c) && S[h][p].includes(c)) { S[h][p].splice(S[h][p].indexOf(c), 1); S.af[p].push(c); } meld(S, p, `speelt ${kaartNaam(c)}${up(S, p, c) ? ' (upgrade)' : ''}`); S.speelt = { p, c, hoe: 'effect' }; effect(S, p, c); },
  speler(S, v, a) { eis(a.q !== v.p && !uit(S, a.q), 'deze speler'); if (v.wat === 'vier') { doe(S, { d: 'plaats', p: v.p, n: 4, kaart: v.kaart }, { d: 'plaats', p: a.q, n: 4, kaart: v.kaart, van: v.p }); return; }
    eis(S.klein[a.q].length, 'die heeft geen minor arcana'); S.vraag = { t: 'knaap', p: v.p, q: a.q, kaart: v.kaart }; },
  knaap(S, v, a) { const l = S.klein[v.q], i = l.indexOf(a.c); eis(i >= 0, 'deze kaart'); S.toeval++; l.splice(i, 1); if (S.klein[v.p].length < REGELS.kleinMax) S.klein[v.p].push(a.c); else S.kaf.push(a.c); meld(S, v.p, `pakt een minor arcana van ${PN[v.q]}`); },
  sprong(S, v, a) { if (a.klaar) return; eis(S.o[a.van] === v.p && S.o[a.naar] === v.p && a.van !== a.naar && S.a[a.van] > 1, 'verplaatsen'); const n = Math.min(5, S.a[a.van] - 1, a.n || 5); S.a[a.van] -= n; S.a[a.naar] += doorVuur(S, v.p, a.naar, n); S.loopt = { p: v.p, ...a }; meld(S, v.p, `verplaatst ${legers(n)} naar ${naam(a.naar)}`, a.naar); },
  sleep(S, v, a) { if (a.klaar) return; eis(sleepPlek(S, v.p).some(x => x.van === a.van && x.naar === a.naar), 'verplaatsen'); const n = Math.min(2, S.a[a.van] - 1), q = S.o[a.van]; S.a[a.van] -= n; S.a[a.naar] += doorVuur(S, q, a.naar, n); S.loopt = { p: q, ...a }; meld(S, v.p, `verplaatst ${legers(n)} van ${PN[q]} naar ${naam(a.naar)}`, a.naar); },
  muur(S, v, a) { eis(muurKeus(S, v).some(([x, y]) => x === a.a && y === a.b || x === a.b && y === a.a), 'een muur zetten'); zetMuur(S, v.p, a.a, a.b); if (v.n > 1) doe(S, { d: 'muur', ...v, n: v.n - 1 }); },
  breek(S, v, a) { if (a.klaar) return; if (a.muur) { const i = S.muur.findIndex(([x, y]) => x === a.muur[0] && y === a.muur[1]); eis(i >= 0, 'deze muur'); S.muur.splice(i, 1); meld(S, v.p, `breekt de muur tussen ${naam(a.muur[0])} en ${naam(a.muur[1])} af`, a.muur[0]); return; }
    eis(breekLijst(S, v.p).some(x => x.f === a.f && x.s === a.s), 'deze stad'); S.st[a.f][a.s]--; meld(S, v.p, `breekt een ${STAD[a.s]} af in ${naam(a.f)}`, a.f); },
  oordeel(S, v, a) { if (a.klaar) return; eis(!isStad(a.f), 'Het Oordeel valt niet op een hoofdstad'); doe(S, { d: 'valt', p: v.p, f: a.f, u: v.u }); },
  kets(S, v, a) { if (!a.naar && a.naar !== 0) { knal(S, v.oor); return; } eis(ketsDoel(S, v.p, v.f).includes(a.naar), 'wegsturen'); legAf(S, v.p, 7); meld(S, v.p, `speelt De Genade en stuurt Het Oordeel naar ${naam(a.naar)}`, a.naar); doe(S, { d: 'valt', ...v.oor, f: a.naar }); },
  over(S, v, a) { eis(a.n >= 1 && a.n <= v.max, 'overgaan'); S.a[v.naar] = a.n; S.a[v.van] += v.max - a.n; verlaat(S, v.van); },
};
function lus(S) { let n = 0; while (!S.vraag && S.todo.length && !S.einde) { if (n++ > 3000) throw Error('lus'); const x = S.todo.pop(); STAP[x.d](S, x); } }
const antwoord = (S, a) => { const v = S.vraag; if (!v) throw Error('geen vraag'); const oud = JSON.stringify(S);
  S.vraag = null; S.knal = S.net = S.vuur = S.loopt = S.speelt = S.uitslag = null;
  try { ANTW[v.t](S, v, a); lus(S); } catch (e) { const o = JSON.parse(oud); for (const k in S) delete S[k]; Object.assign(S, o); throw e; } return S; };
