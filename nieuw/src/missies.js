/* De openbare missies (winsysteem van Q, 31-12). v = hoe ver je bent, n = zoveel heb je nodig, p = punten.
   Zonder de missies met "vuren", die hoorden bij een ander bord. Liggen er weinig landen tegen het midden, dan vraagt Voor de poort er 2 in plaats van 3. ronde:1 = telt wat je deze ronde doet. */
const telVan = (S, p, l) => l.reduce((n, f) => n + (S.o[f] === p), 0);
const landen = (S, p) => S.o.flatMap((q, f) => q === p ? [f] : []);
const gebouwd = (S, p, s) => landen(S, p).reduce((n, f) => n + (s ? S.st[f][s] : S.st[f].boer + S.st[f].vest + S.st[f].toren), 0);
const boerenOp = (S, f) => T[f].boer + S.st[f].boer;
const boerderijen = (S, p) => landen(S, p).reduce((n, f) => n + boerenOp(S, f), 0);
const thuisVan = (S, p) => S.thuis.filter((f, q) => q !== p && S.o[f] === p).length;
const POORTEN = POORT.length > 4 ? 3 : 2;
const MISSIE = {
  hs3: { p: 1, naam: 'Drie hoofdsteden', tekst: 'Heb 3 hoofdsteden. Die waarmee je begint telt mee.', n: 3, v: (S, p) => telVan(S, p, STEDEN), op: () => STEDEN },
  mijn2: { p: 1, naam: 'Twee mijnen', tekst: 'Heb 2 mijnen.', n: 2, v: (S, p) => telVan(S, p, MIJN), op: () => MIJN },
  alles: { p: 1, naam: 'Vulkaan, mijn en woestijn', tekst: 'Heb van elk minstens 1.', n: 3, v: (S, p) => [VULK, MIJN, ZAND].filter(l => telVan(S, p, l)).length, op: () => [...VULK, ...MIJN, ...ZAND] },
  poort: { p: 1, naam: 'Voor de poort', tekst: `Heb ${POORTEN} gebieden die tegen De Middenstad liggen.`, n: POORTEN, v: (S, p) => telVan(S, p, POORT), op: () => POORT },
  land9: { p: 1, naam: 'Negen gebieden', tekst: 'Heb 9 gebieden.', n: 9, v: (S, p) => landen(S, p).length },
  boer7: { p: 1, naam: 'Zeven boerderijen', tekst: 'Heb er samen 7. Die van het bord en die je zelf bouwt.', n: 7, v: (S, p) => boerderijen(S, p), op: S => T.flatMap((t, f) => boerenOp(S, f) ? [f] : []) },
  stad5: { p: 1, naam: 'Vijf steden', tekst: 'Heb 5 gebouwde steden. De soort maakt niet uit.', n: 5, v: (S, p) => gebouwd(S, p) },
  soort3: { p: 1, naam: 'Van elk één', tekst: 'Heb een gebouwde boerderij, een vesting en een schutterstoren.', n: 3, v: (S, p) => ['boer', 'vest', 'toren'].filter(s => gebouwd(S, p, s)).length },
  twee: { p: 1, ronde: 1, naam: 'Twee vijanden', tekst: 'Verover in één ronde een gebied van 2 verschillende spelers.', n: 2, v: (S, p) => S.buit[p].wie.length },
  roof3: { p: 1, ronde: 1, naam: 'Rooftocht', tekst: 'Verover in één ronde 3 gebieden van andere spelers.', n: 3, v: (S, p) => S.buit[p].n },
  buur: { p: 1, naam: 'Bij de buren', tekst: 'Heb de beginhoofdstad van een ander.', n: 1, v: thuisVan, op: S => S.thuis },
  Gmidden: { p: 2, naam: 'De Middenstad', tekst: 'Heb De Middenstad, de hoofdstad in het midden.', n: 1, v: (S, p) => +(S.o[MIDDEN] === p), op: () => [MIDDEN] },
  Ghs4: { p: 2, naam: 'Vier hoofdsteden', tekst: 'Heb 4 hoofdsteden.', n: 4, v: (S, p) => telVan(S, p, STEDEN), op: () => STEDEN },
  Gvulk2: { p: 2, naam: 'Twee vulkanen', tekst: 'Heb 2 vulkanen.', n: 2, v: (S, p) => telVan(S, p, VULK), op: () => VULK },
  Gland: { p: 2, naam: 'Twaalf gebieden', tekst: 'Heb 12 gebieden.', n: 12, v: (S, p) => landen(S, p).length },
  Gstad: { p: 2, naam: 'Acht steden', tekst: 'Heb 8 gebouwde steden.', n: 8, v: (S, p) => gebouwd(S, p) },
  Groof: { p: 2, ronde: 1, naam: 'Veldtocht', tekst: 'Verover in één ronde 5 gebieden van andere spelers.', n: 5, v: (S, p) => S.buit[p].n },
  Gbuur: { p: 2, naam: 'Twee paleizen', tekst: 'Heb de beginhoofdsteden van 2 anderen.', n: 2, v: thuisVan, op: S => S.thuis },
};
const missieKlaar = (S, p, k) => MISSIE[k].v(S, p) >= MISSIE[k].n;
