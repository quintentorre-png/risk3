// node test/pact.js: doen De Bouwmeester, de eigen kaarten van Het Duivelspact en de contracten wat erop staat? Alleen de regels, geen scherm.
const { spel } = require('./regels.js');
new Function(spel + `{
const moet = (x, t) => { if (!x) throw Error(t); console.log('  goed:', t); };
/* stoel 0 speelt factie f en heeft 1 kaart c in de hand; verder is het bord leeg, op 4 landen van stoel 0 en 1 van stoel 1 na */
const vrij = T.flatMap((t, f) => t.s >= 2 && !hoofd(0, f) && !isVulk(f) && t.t !== 'D' ? [f] : []), D = vrij[0], mijn = vrij.slice(1, 5);
const maak = (fac, c, up, mana = 0) => { const S = nieuwSpel({ mens: [0, 1, 2, 3], zaad: 5, factie: [fac] }); while (S.spoor) antwoord(S, bedenk(S)); while (S.vraag.t !== 'beurt') antwoord(S, bedenk(S)); S.orde = [0, 1, 2, 3]; S.vraag = null; S.todo = [];
  S.o.fill(-1); S.a.fill(0); S.c = S.c.map(() => []); S.muur = []; for (const f of mijn) { S.o[f] = 0; S.a[f] = 2; } S.o[D] = 1; S.a[D] = 2; S.klein = [[], [], [], []]; const ar = Object.keys(ARCANA); S.klein[0] = ar.slice(0, mana); S.kstapel = ar.slice(mana); S.kaf = [];
  for (const p of STOELEN) { S.hand[p] = []; S.af[p] = []; S.stapel[p] = [...DECK]; } S.stapel[0] = DECK.filter(x => x !== c); S.hand[0] = [c]; S.up[0] = up ? [c] : []; if (S.pact[0]) S.pact[0] = { c: [{ f: D, k: 0 }], st: [0, 0, 0] }; S.b = { p: 0, groot: 0, klein: 0, gedaan: [] }; S.vraag = { t: 'beurt', p: 0, groot: 1, klein: 0, mag: 0 }; antwoord(S, { k: 'effect', c }); return S; };
const som = S => mijn.reduce((n, f) => n + S.a[f], 0), steden = S => mijn.reduce((n, f) => n + S.c[f].length, 0);
const bouwAlles = (S, strook) => { while (S.vraag && S.vraag.p === 0 && (S.vraag.t === 'bouw' || S.vraag.t === 'extra')) antwoord(S, S.vraag.t === 'extra' ? (strook ? { ja: 1 } : {}) : { f: bouwVelden(S, S.vraag).find(f => kanStad(S, f, 'boer')), s: 'boer' }); return S; };
for (const [fac, up, strook, st, leg] of [['', 0, 0, 2, 2], ['', 1, 0, 3, 3], ['', 0, 1, 3, 3], ['', 1, 1, 4, 3], ['pact', 0, 0, 1, 1], ['pact', 1, 1, 3, 3]]) { const S = bouwAlles(maak(fac, 6, up, strook), strook); moet(steden(S) === st && som(S) === 8 + leg, (fac ? 'De Krijgsbouwmeester' : 'De Bouwmeester') + (up ? ' met upgrade' : '') + (strook ? ' en strook' : '') + ': ' + stedenT(st) + ', ' + legers(leg)); if (fac) moet(S.pact[0].st[2] === 1, 'en de stapel Steden gaat 1 omhoog'); }
moet([1, 2, 3, 4].map(h => pactLoon(0, h)).join() === '1,2,3,4' && [1, 2, 3, 4, 5, 6].map(h => pactLoon(1, h)).join() === '1,1,2,2,3,3', 'stapels: legers 1, 2, 3, 4 en minor arcana 1, 1, 2, 2, 3, 3');
for (const up of [0, 1]) { const S = maak('pact', 11, up); moet(S.vraag.t === 'plaats' && S.vraag.over === 1 + up && S.pact[0].st[0] === 1 + up, 'De Brede Oogst' + (up ? ' met upgrade' : '') + ': stapel ' + (1 + up) + ' hoger, ' + legers(1 + up)); }
{ const S = maak('pact', 2, 0); moet(S.vraag.t === 'voltooi', 'De Zwarte Magiër vraagt welk contract'); antwoord(S, { f: D }); moet(S.pact[0].st[0] === 1 && S.pact[0].c.length === 1 && S.pact[0].c[0].k === 0 && S.pact[0].c[0].f !== D && S.o[D] === 1, 'contract voltooid, een nieuw onder dezelfde stapel, het gebied blijft van de ander'); moet(S.vraag.t === 'plaats' && S.vraag.over === 1, 'en 1 leger te plaatsen'); }
console.log('Alles goed.');
}`)();
