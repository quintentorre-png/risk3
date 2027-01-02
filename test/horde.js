// node test/horde.js: doen de regel en de vier eigen kaarten van De Horde wat erop staat? Alleen de regels, geen scherm.
const { spel } = require('./regels.js');
new Function(spel + `
const moet = (x, t) => { if (!x) throw Error(t); console.log('  goed:', t); };
/* een leeg bord: Blauw (0, De Horde) in A, Roze (1) in B ernaast, zonder muren; B is geen hoofdstad en geen vulkaan */
const B = T.findIndex((t, f) => !hoofd(0, f) && !isVulk(f) && t.t !== 'D' && t.s > 1 && t.n.some(n => !hoofd(0, n) && !isVulk(n) && T[n].t !== 'D')), A = T[B].n.find(n => !hoofd(0, n) && !isVulk(n) && T[n].t !== 'D');
const maak = (c, up) => { const S = nieuwSpel({ mens: [0, 1, 2, 3], zaad: 5, factie: ['horde'] }); while (S.spoor) antwoord(S, bedenk(S)); while (S.vraag.t !== 'beurt') antwoord(S, bedenk(S)); S.orde = [0, 1, 2, 3]; S.vraag = null; S.todo = [];
  S.o.fill(-1); S.a.fill(0); S.c = S.c.map(() => []); S.muur = []; S.o[A] = 0; S.a[A] = 12; S.o[B] = 1; S.a[B] = 8; S.klein = [[], [], [], []]; S.kaf = Object.keys(ARCANA).filter(k => !S.kstapel.includes(k));
  for (const p of STOELEN) { S.hand[p] = []; S.af[p] = []; S.stapel[p] = [...DECK]; } S.stapel[0] = DECK.filter(x => x !== c); S.hand[0] = [c]; S.up[0] = up ? [c] : []; S.b = { p: 0, groot: 0, klein: 0, gedaan: [] }; S.vraag = { t: 'beurt', p: 0, groot: 1, klein: 0, mag: 0 }; return S; };
const speel = (c, up) => antwoord(maak(c, up), { k: 'effect', c }), strijd = S => { while (S.g) antwoord(S, S.vraag.t === 'zien' ? {} : { k: 'niets' }); return S; };
const max = FACTIE.horde.stenen;
{ const S = speel(10); antwoord(S, { van: A, naar: B }); while (!S.g.st) antwoord(S, { k: 'niets' }); moet(S.g.st[0].length === max && S.g.st[1].length === 5, 'aanvallen met ' + max + ' stenen, verdedigen tegen gewoon 5'); }
{ const S = maak(10); S.o[A] = 1; S.o[B] = 0; S.a[B] = 12; S.hand = [[], [10], [], []]; S.stapel[0] = [...DECK]; S.vraag.p = S.b.p = 1; antwoord(S, { k: 'effect', c: 10 }); antwoord(S, { van: A, naar: B }); while (!S.g.st) antwoord(S, { k: 'niets' }); moet(S.g.st[1].length === 5 && S.g.st[0].length === 5, 'De Horde verdedigt met 5, en een ander valt aan met 5'); }
for (const up of [0, 1]) { const S = speel(6, up); S.a[B] = 1; S.c[B] = ['boer', 'vest']; antwoord(S, { van: A, naar: B }); strijd(S); moet(S.o[B] === 0 && !S.c[B].length && S.log.some(l => l[2].includes('krijgt ' + 2 * FACTIE.horde.sloop[up] + ' legers')), 'De Sloopmeester' + (up ? ' (upgrade)' : '') + ' maakt van 2 steden ' + 2 * FACTIE.horde.sloop[up] + ' legers'); }
{ const S = speel(4); antwoord(S, { f: B }); moet(S.a[B] === 1 && S.vraag.t === 'aanval' && S.vraag.doel === B, 'Het Zwarte Oordeel: daarna mag je aanvallen');
  const C = T[A].n.find(n => n !== B); let mis = 0; try { antwoord(S, { van: A, naar: C }); } catch { mis = 1; } moet(mis, 'alleen het getroffen gebied'); antwoord(S, { van: A, naar: B }); moet(S.g, 'en dat gaat door'); }
{ const S = maak(4, 1), ver = T.findIndex((t, f) => f !== A && !hoofd(0, f) && !t.n.includes(A)); S.o[ver] = 2; S.a[ver] = 5; antwoord(S, { k: 'effect', c: 4 }); antwoord(S, { f: ver }); moet(S.a[ver] === 1 && !(S.vraag && S.vraag.doel !== undefined), 'upgrade ver weg: wel een oordeel, geen aanval'); }
for (const up of [0, 1]) { const S = speel(7, up), n = FACTIE.horde.legers[up]; moet(S.vraag.t === 'plaats' && S.vraag.over === n, 'Het Kale Land' + (up ? ' (upgrade)' : '') + ': ' + n + ' legers'); antwoord(S, { f: A, n }); antwoord(S, { klaar: 1 }); moet(S.vraag.t === 'acties' && S.vraag.lijst.join() === 'aanval,tien', 'daarna aanvallen of 10 verplaatsen'); }
{ const S = maak(10); S.o[A] = 1; S.o[B] = 0; S.hand = [[14], [10], [], []]; S.stapel[0] = DECK.filter(c => c !== 14); S.vraag.p = S.b.p = 1; antwoord(S, { k: 'effect', c: 10 }); antwoord(S, { van: A, naar: B }); while (S.vraag.p !== 0) antwoord(S, { k: 'niets' }); antwoord(S, { k: 'effect', c: 14 });
  moet(!S.g && S.a[A] === 12 && !S.muur.length && S.vraag.t === 'aanval' && S.vraag.p === 0, 'De Wilde Vrouw: de aanval gaat niet door en De Horde valt zelf aan'); antwoord(S, { van: B, naar: A }); strijd(S); while (S.vraag.p === 0) antwoord(S, bedenk(S)); moet(S.vraag.p === 1, 'daarna gaat de beurt van de ander gewoon verder'); }
console.log('Alles goed.');
`)();
