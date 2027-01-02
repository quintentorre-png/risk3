// node test/potjes.js [potjes] [zaad] [sterkte]: hele potjes met computerspelers; controleert de stand na elke stap.
// Elk vierde potje wordt willekeurig gespeeld, zodat ook zetten die een computerspeler nooit kiest aan de beurt komen. STIJL=1: met speelstijlen. HORDE=1: in elk potje speelt er een met De Horde.
const { spel } = require('./regels.js');
new Function('N', 'ZAAD', 'STERK', 'MET', 'HORDE', spel + `
const r = l => l[Math.floor(Math.random() * l.length)], kans1 = x => Math.random() < x;
/* een willekeurig antwoord dat mag */
const GOK = {
  opzet: (S, v) => v.groepen.length ? { f: r(v.vrij) } : { klaar: 1 }, bouw(S, v) { const f = r(bouwVelden(S, v)); return { f, s: r(['boer', 'vest', 'toren'].filter(s => kanStad(S, f, s))) }; },
  beurt(S, v) { const p = v.p, l = [v.mag ? { k: 'klaar' } : { k: 'pas' }], ook = c => { if (aanvallers(S, p).length) l.push({ k: 'aanval', c }); l.push({ k: 'loop', c }); }; if (v.groot) for (const c of S.hand[p]) { if (kanEffect(S, p, c)) l.push({ k: 'effect', c }, { k: 'effect', c }); ook(c); } if (v.klein) S.klein[p].forEach(ook); return r(l); },
  aanval(S, v) { const van = r(aanvallers(S, v.p, v.doel)); return kans1(.1) ? {} : { van, naar: r(doelen(S, v.p, van, v.doel)) }; }, loop(S, v) { const l = lopers(S, v.p, v), i = r(Object.keys(l)), j = r(Object.keys(l[i])); return kans1(.3) ? { klaar: 1 } : { van: +i, naar: +j, n: 1 + Math.floor(Math.random() * l[i][j]) }; },
  plaats: (S, v) => v.over ? { f: r(van(S, v.p)), n: 1 } : { klaar: 1 }, plaats1: (S, v) => ({ f: r(v.eigen ? van(S, v.p) : S.o.flatMap((q, f) => q >= 0 ? [f] : [])) }), kiesKaart: (S, v) => ({ c: r(kaartKeus(S, v)) }), oogst: () => ({ f: r(T.map((_, f) => f)) }), bom: (S, v) => ({ f: r(bomVelden(S, v)) }),
  schuif: (S, v) => kans1(.5) ? {} : { naar: r(wendDoel(S, v.f, v.ver)) }, muur: (S, v) => ({ n: schud(S, muurVrij(S, v.f)).slice(0, v.n) }), extra: () => ({ ja: kans1(.5) }), acties: (S, v) => ({ k: r(v.lijst) }), steden: () => ({ k: r(['houd', 'sloop']) }), over: (S, v) => ({ n: 1 + Math.floor(Math.random() * v.max) }), zien: () => ({}),
  moment(S, v) { const l = [{ k: 'niets' }, { k: 'niets' }]; if (v.stop) l.push({ k: 'stop' }); for (const c of momentKaarten(S, v.w)) for (const k of gevechtKan(S, v.w, c)) l.push({ k, c }); return r(l); } };
const fout = t => { throw Error(t); };
/* het begin: iedereen zijn eigen hoofdstad, een tweede land en evenveel losse boerderijen; nooit in de Middenstad */
for (let z = 0; z < 200; z++) { const S = nieuwSpel({ mens: [], zaad: z * 37 + 1 }), n = van(S, 0).length; if (S.o[0] >= 0 || STOELEN.some(p => van(S, p).length !== n || S.o[S.thuis[p]] !== p || !hoofd(S, S.thuis[p])) || S.muur.length !== REGELS.muren || S.klein.some(l => l.length !== REGELS.kleinStart)) fout('ongelijk begin'); }
/* het voorbeeld uit de regels: 6 tegen 6 is bijna eerlijk */
{ const k = kans(6, 6)[0]; if (k < .44 || k > .54) fout('kans 6 tegen 6 is ' + k); if (!(kans(6, 6, 1)[0] > k && kans(6, 6, 0, 1)[0] < k)) fout('toren of vesting werkt verkeerd'); }
const klaar = S => { for (let f = 0; f < NV; f++) { const o = S.o[f], a = S.a[f], g = S.g, v = S.vraag, bezig = g && (g.van === f || g.naar === f) || S.todo.some(x => x.d === 'over' && x.van === f) || v && v.t === 'over' && v.van === f;
    if (!Number.isInteger(a) || a < 0 || o >= 0 && a < 1 && !bezig || S.c[f].length > T[f].s || ['vest', 'toren'].some(s => heeftGebouwd(S, f, s) > 2)) fout('kapotte stand bij ' + naam(f) + ' ' + o + ' ' + a); }
  if (S.klein.flat().length + S.kstapel.length + S.kaf.length !== 56 || S.klein.some(l => l.length > REGELS.kleinMax)) fout('minor arcana');
  for (const p of STOELEN) if ([...S.hand[p], ...S.stapel[p], ...S.af[p]].sort((a, b) => a - b).join() !== DECK.join()) fout('kaarten');
  if (S.rd && !S.einde && openZ(S).length !== REGELS.missiesOpen) fout('open missies ' + openZ(S).length); if (S.scoorde.some(x => x > 1)) fout('twee missies in een ronde'); };
for (const wild of [0, 1]) { let horde = 0; const M = wild ? Math.ceil(N / 3) : N, hoe = {}, kg = {}, deals = {}, wint = [0, 0, 0, 0], orde = [0, 0, 0, 0], mis = {}, pt = []; let st = 0, wp = 0, t0 = Date.now(), traag = 0;
  for (let i = 0; i < M; i++) { let S = nieuwePol(nieuwSpel({ mens: [], zaad: i * 7919 + ZAAD + wild, sterkte: STERK, factie: HORDE ? STOELEN.map(p => p === i % 4 ? 'horde' : '') : [] }), undefined, MET), n = 0;
    while (!S.einde) { const v = S.vraag; if (!wild && v.t === 'beurt' && S.pol.klaar !== S.beurt) { const w = politiek(S, v.p)[1]; if (w) { if (!magDeal(S, w)) fout('deal die niet mag ' + JSON.stringify(w)); const o = oordeel(S, w), x = !o.ja && o.tegen && eigen(S, o.tegen) > .002 ? o.tegen : w, ja = o.ja || x !== w, k = (x.straf === undefined ? [...x.geef, ...x.vraag].map(t => t.k).join('+') : 'dreig ' + x.met) + (ja ? ' ja' : ' nee'); deals[k] = (deals[k] || 0) + 1; verwerk(S, x, ja, o); continue; } }
      const t = Date.now(), a = wild ? GOK[v.t](S, v) : bedenk(S); traag = Math.max(traag, Date.now() - t); try { zet2(S, a); } catch (e) { fout(e.message + ' bij ' + v.t + ' ' + JSON.stringify(a)); } klaar(S); if (S.speelt) { const k = (isKlein(S.speelt.c) ? 'minor' : kaartNaam(S.speelt.c)) + ' ' + S.speelt.hoe; kg[k] = (kg[k] || 0) + 1; } if (++n > 6000) fout('te lang'); if (n % 300 === 0) S = JSON.parse(JSON.stringify(S)); }
    /* online haalt kamer.js deze tekens uit tekst weg: dan zou de stand per scherm verschillen */
    JSON.stringify(S, (k, x) => { if (typeof x === 'string' && /[<>"'&\\x60]/.test(x)) fout('teken dat online wegvalt: ' + x); return x; });
    const w = S.einde.p; if (S.einde.hoe === 'punten' ? !genoeg(S, w) : S.einde.hoe === 'rondes' && S.rd !== REGELS.rondes) fout('winst'); st += n; wp += S.worpen; hoe[S.einde.hoe + ' ' + S.rd] = (hoe[S.einde.hoe + ' ' + S.rd] || 0) + 1; wint[w]++; if (S.factie[w]) horde++; orde[S.ord0.indexOf(w)]++; pt.push(punten(S, w)); S.gehaald.flat().forEach(k => mis[k] = (mis[k] || 0) + 1); }
  if (HORDE) console.log('De Horde wint', horde, 'van', M); console.log((wild ? 'willekeurig' : 'computerspelers') + ': ' + M + ' potjes, einde', JSON.stringify(hoe), 'wint', wint.join(), 'op volgorde', orde.join(), 'punten', (pt.reduce((a, b) => a + b) / M).toFixed(1), 'worpen', Math.round(wp / M), 'stappen', Math.round(st / M), 'traagst', traag + ' ms', 'per potje', Math.round((Date.now() - t0) / M) + ' ms');
  if (!wild) console.log('kaarten', JSON.stringify(kg), '\\nmissies', JSON.stringify(mis), '\\ndeals', JSON.stringify(deals)); }
`)(+process.argv[2] || 20, +process.argv[3] || 13, +(process.argv[4] ?? 1), !!process.env.STIJL, !!process.env.HORDE);
