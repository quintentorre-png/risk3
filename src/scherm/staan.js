/* STAAN · waar de poppetjes van een leger staan (Q, 28-12 13:55 UTC). Een poppetje staat nooit met zijn voet op de voet van een gebouw:
   een hoeve, een kelk, een fakkel, een mijn, een witte boom, een provinciesteen of een bouwplek, ook als daar nog niets staat, zodat niemand opzij hoeft als er gebouwd wordt.
   Ernaast, ervoor en erachter mag wel. Alles op het bord ligt van achter naar voor (op y), dus wie erachter staat gaat ook achter het gebouw langs.
   Een leger ligt als één groep in die volgorde. Daarom staat een heel leger vóór of achter een gebouw dat het raakt, nooit half om half.
   Alles komt uit de omtrek en de bouwplekken van de gebieden, dus het werkt op elk bord. In de hoofdstad staan ze gewoon in de stad. */
const STAAN = (() => {
  const V = WERELD_VELD, STAP = 7, RAND = 17, STEEN = WERELD_LEVEN.steen || [];
  const nat = f => V[f].nat || V[f].c;
  /* een stad die je bouwt (tools/steden.py): het beeld b bij h met de plek op (x, y) daarin; halve maten van de voet, en wat je ervan ziet: half breed en zicht hoog */
  const STAD = { b: 132, h: 182.4, x: 66, y: 162, rx: 40, ry: 17, half: 46, zicht: 104 };
  /* een gebouw: voet (midden x, y en halve maten rx, ry), wat je ervan ziet (links en rechts w, omhoog h) en z = zijn plek in de volgorde */
  /* een bord met eigen voeten (WERELD_LEVEN.voet: soort, land, x, y, rx, ry) gebruikt die; Kruisvuur leidt ze af uit de soort van het land */
  const MAAT = { hoeve: [88, 72] /* het erf met huis, schuur en bomen */, kelk: [24, 88], fakkel: [16, 78], mijn: [34, 52], steen: [15, 28], boom: [56, 140] /* de witte boom op een klein manaveld */ };
  const VOET = (WERELD_LEVEN.voet || []).map(([soort, f, x, y, rx, ry], j) => ({ soort, f, j, x, y, rx, ry, w: MAAT[soort][0], h: MAAT[soort][1], z: y + 2, ...(soort === 'mijn' ? { dicht: true } : soort === 'hoeve' ? { huis: 38 /* halve breedte van het huis midden op het erf */ } : {}) }));
  /* in een gebied passen hier veel steden; alleen de eerste drie plekken blijven altijd vrij van legers, anders is er nergens ruimte */
  const GEBOUW = WERELD_LEVEN.voet ? [...V.flatMap((v, f) => (v.sl || []).slice(0, 3).map(([x, y], j) => ({ soort: 'stad', f, j, x, y: y - 2, rx: STAD.rx, ry: STAD.ry, w: STAD.half, h: STAD.zicht, z: y }))), ...VOET] : [
    ...V.flatMap((v, f) => (v.sl || []).map(([x, y], j) => ({ soort: 'stad', f, j, x, y: y - 2, rx: STAD.rx, ry: STAD.ry, w: STAD.half, h: STAD.zicht, z: y }))),
    ...V.flatMap((v, f) => v.t === 'Boerderij' ? [{ soort: 'hoeve', f, x: nat(f)[0] + 4, y: nat(f)[1] + 6, rx: 55, ry: 15, w: 52, h: 66, z: nat(f)[1] + 8 }] : []),
    ...WERELD_LEVEN.kelk.map(([x, y], j) => ({ soort: 'kelk', j, x, y: y - 4, rx: 33, ry: 12, w: 24, h: 88, z: y })),
    ...WERELD_LEVEN.mijn.map(([x, y]) => ({ soort: 'mijn', x, y: y + 1, rx: 38, ry: 11, w: 34, h: 52, z: y + 2, dicht: true /* zit in de rots: er is geen achter */ })),
    ...STEEN.map(([x, y]) => ({ soort: 'steen', x, y: y - 2, rx: 16, ry: 6, w: 15, h: 28, z: y })),
  ];
  /* de legerstukken, uitgesneden figuren in een mantel (tools/mantels.py): eerst een los poppetje, dan een paard. Dit is de ene plek met hun maten.
     w en h = het beeld in bordeenheden, voet = de onderkant van de voet als deel van h, half = halve breedte van wat je ziet, rand = halve breedte van het houten voetje */
  const STUK = [{ w: 66, h: 90, voet: .892, half: 22, rand: 11 }, { w: 101, h: 105.6, voet: .892, half: 34, rand: 13 }];
  /* zoveel losse legers zijn samen een paard (Q, 28-12 17:36 UTC: vijf, was vier). Bord, gevecht, animaties en telefoon rekenen hiermee */
  const PAARD = 5;
  /* een poppetje op schaal 1: halve breedte en diepte van de voet, halve breedte en hoogte van wat je ziet */
  const POP = { rx: 16, ry: 6, w: 20, h: 76 };
  const hoeken = [], hoek = f => { if (hoeken[f]) return hoeken[f]; const g = V[f].d.match(/-?[\d.]+/g).map(Number), p = []; for (let i = 0; i < g.length; i += 2) p.push([g[i], g[i + 1]]); return hoeken[f] = p; };
  /* hoe diep een punt binnen het gebied ligt; buiten is -1 */
  const diep = (p, x, y) => { let in_ = false, d = 1e9;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, e] = p[j], l = (c - a) ** 2 + (e - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (e - b)) / l)) : 0;
      if (b > y !== e > y && x < (c - a) * (y - b) / (e - b) + a) in_ = !in_; d = Math.min(d, (x - a - t * (c - a)) ** 2 + (y - b - t * (e - b)) ** 2); }
    return in_ ? Math.sqrt(d) : -1; };
  /* hoeveel van een poppetje op x, y over een gebouw heen valt (0 tot 1) */
  const raakt = (g, x, y, w = POP.w, h = POP.h) => Math.max(0, Math.min(x + w, g.x + g.w) - Math.max(x - w, g.x - g.w)) * Math.max(0, Math.min(y, g.y + g.ry) - Math.max(y - h, g.y - g.h)) / (2 * w * h);

  /* alle punten in een gebied waar een voet mag staan. voor/na: tussen welke z het leger moet liggen als hier iemand staat */
  const punten = [], plekken = f => punten[f] || (punten[f] = (() => {
    const p = hoek(f), x0 = Math.min(...p.map(q => q[0])), x1 = Math.max(...p.map(q => q[0])), y0 = Math.min(...p.map(q => q[1])), y1 = Math.max(...p.map(q => q[1])), uit = [];
    const buurt = GEBOUW.filter(g => g.x > x0 - 90 && g.x < x1 + 90 && g.y > y0 - 60 && g.y < y1 + 130);
    for (let y = y0 + RAND; y < y1 - RAND; y += STAP) for (let x = x0 + RAND; x < x1 - RAND; x += STAP) {
      if (diep(p, x, y) < RAND || buurt.some(g => ((x - g.x) / (g.rx + POP.rx)) ** 2 + ((y - g.y) / (g.ry + POP.ry)) ** 2 < 1)) continue;
      let min = -1e9, max = 1e9, weg = 0, dekt = diep(p, x, y - 30) < 0 ? 2.6 : 0 /* zijn lijf steekt over de grens */, mis = false;
      for (const g of buurt) { const r = raakt(g, x, y); if (r < .06) continue; if (y < g.y) { if (g.dicht) mis = true; max = Math.min(max, g.z); weg += r; } else { min = Math.max(min, g.z); dekt += g.soort === 'hoeve' ? r * 6 : g.soort === 'stad' ? r * 8 : r; /* een erf en vooral een bouwplek blijven liever zichtbaar: je wilt kunnen tellen (Q, 30-12) */ } }
      if (!mis && weg < .5) uit.push({ x, y, min, max, weg, dekt });
    }
    return uit; })());

  /* hoe ver twee stukken uit elkaar staan, opzij en naar achter: twee losse, een los stuk en een paard (anders verdwijnt de ruiter erachter), twee paarden */
  const AFST = [[39, 20], [48, 30], [60, 26]];
  /* n poppetjes rond (x, y): steeds de dichtstbijzijnde vrije plek. l = 1 voor een paard, 0 voor een los poppetje */
  const vul = (f, x, y, l, m) => {
    const kan = plekken(f).filter(q => y > q.min && y < q.max && inbeeld(q.x, STUK[l[0]].half * m)).map(q => ({ q, k: Math.hypot((q.x - x) / 33, (q.y - y) / 15) + q.weg * 3 + q.dekt * .5 + (bedekt(q.x, q.y) ? 4 : 0) })).sort((a, b) => a.k - b.k), uit = []; let som = 0;
    for (const r of l) {
      const v = kan.find(({ q }) => uit.every(o => ((q.x - o.x) / (AFST[r + o.ruiter][0] * m)) ** 2 + ((q.y - o.y) / (AFST[r + o.ruiter][1] * m)) ** 2 >= 1)); if (!v) return null;
      uit.push({ ruiter: r, m, x: v.q.x, y: v.q.y }); som += v.k; }
    return { uit, som }; };

  /* de vaste plek van een leger: waar zes poppetjes samen het best passen, het liefst vlak bij het midden van het gebied */
  const los = (v, x, y) => v.uit.map(q => ({ ...q, x: q.x - x, y: q.y - y }));
  /* het speelscherm kan zeggen waar een leger in beeld blijft (WERELD_BORD.veilig); daarbuiten komt geen vaste plek */
  const ZONE = typeof WERELD_BORD !== 'undefined' && WERELD_BORD.veilig, bedekt = (x, y) => !!ZONE && ZONE.dicht.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d), veilig = q => !ZONE || q.x >= ZONE.x[0] && q.x <= ZONE.x[1] && q.y >= ZONE.y[0] && q.y <= ZONE.y[1] && !bedekt(q.x, q.y);
  /* en geen enkel stuk van een leger, en ook het schildje niet, steekt over de rand van het beeld: r = hoe breed het is naar beide kanten */
  const RAAM = typeof WERELD_BORD !== 'undefined' && WERELD_BORD.opening, inbeeld = (x, r) => !RAAM || x - r >= RAAM.x + 4 && x + r <= RAAM.x + RAAM.w - 4;
  const ankers = [], anker = f => ankers[f] || (ankers[f] = (() => {
    const [cx, cy] = V[f].c; let best = null;
    plekken(f).filter(veilig).forEach((q, i) => { if (i % 7 || q.weg > .2) return; const v = vul(f, q.x, q.y, [1, 0, 0, 0, 0, 0], .84), k = (v ? v.som : 0) + Math.hypot(q.x - cx, q.y - cy) / 28; if (!v || best && k >= best.k) return;
      /* ook het schildje moet goed kwijt kunnen, bij een groot en bij een klein leger */
      const w = vul(f, q.x, q.y, [0, 0], 1), k2 = k + 1.5 * (schild(f, los(v, q.x, q.y), [q.x, q.y])[0] + (w ? schild(f, los(w, q.x, q.y), [q.x, q.y])[0] : 9)); if (!best || k2 < best.k) best = { k: k2, x: q.x, y: q.y }; });
    return best ? [best.x, best.y] : V[f].c; })());

  /* het getal bij een leger (WERELD.schild): halve breedte en hoogte */
  const BORDJE = { w: 24, h: 24 };
  /* [hoe slecht, plek]: waar het schildje met het aantal komt: naast het leger, nooit achter een gebouw en liever niet eroverheen */
  /* de legers van de buurlanden met hun getal ernaast: daar gaat dit getal liever niet overheen */
  const plek = f => typeof WERELD_BORD !== 'undefined' && WERELD_BORD.anker && WERELD_BORD.anker[f] || anker(f);
  const buurleger = f => V.flatMap((_, i) => { if (i === f) return []; const [x, y] = plek(i); return [{ x, y, w: 30, h: 82, ry: 4 }, { x: x + 46, y: y + 18, w: 24, h: 44, ry: 0 }]; });
  const schild = (f, P, [ax, ay], buren = []) => {
    const x0 = Math.min(...P.map(q => q.x - STUK[q.ruiter].half * q.m)), x1 = Math.max(...P.map(q => q.x + STUK[q.ruiter].half * q.m)), y1 = Math.max(...P.map(q => q.y)), kan = [];
    for (const [x, y, k] of [[x1 + 16, y1 - 4, 0], [x1 + 16, y1 - 20, .1], [x0 - 16, y1 - 4, .2], [x0 - 16, y1 - 20, .3], [(x0 + x1) / 2, y1 + 24, .3], [x1 - 2, y1 + 20, .25], [x0 + 2, y1 + 20, .35], [x1 + 12, y1 - 38, .5], [x0 - 12, y1 - 38, .6], [x1 - 6, y1 - 4, .7], [x0 + 6, y1 - 4, .8], [(x0 + x1) / 2, y1 + 4, 1], [x0 - 10, y1 - 56, 1], [x1 + 10, y1 - 56, 1], [(x0 + x1) / 2, y1 - 72, 1.3]]) {
      let n = k; for (const g of GEBOUW) { const voor = ay < g.z, r = raakt(voor && g.soort === 'hoeve' && g.w < 72 ? { ...g, w: 72, h: 90 } /* met de wieken erbij */ : g, x + ax, y + ay + BORDJE.h, BORDJE.w, BORDJE.h * 2); n += r * (voor ? 16 : .8); } for (const b of buren) n += 3 * raakt(b, x + ax, y + ay + BORDJE.h, BORDJE.w, BORDJE.h * 2); for (const q of P) n += 1.5 * raakt({ x: q.x, y: q.y, w: STUK[q.ruiter].half * q.m, h: 80 * q.m, ry: 4 }, x, y + BORDJE.h, BORDJE.w, BORDJE.h * 2) /* en niet over de eigen poppetjes */; const d = diep(hoek(f), x + ax, y + ay); n += d < 0 ? 4 : d < BORDJE.w * .7 ? .5 : 0 /* altijd in het eigen gebied, anders weet je niet van wie het getal is */; if (!inbeeld(x + ax, BORDJE.w + 4) || bedekt(x + ax, y + ay)) n += 6; kan.push([n, [x, y]]); }
    return kan.sort((a, b) => a[0] - b[0])[0]; };

  /* de opstelling van een leger in gebied f: per stuk zijn plek naast het anker, van achter naar voor, en P.schild = het schildje */
  const bewaard = {};
  const rij = (l, f, groot) => {
    if (!l.length || V[f].t === 'Hoofdstad') return null;
    const s = f + ':' + l.join('') + (groot || ''); if (bewaard[s] !== undefined) return bewaard[s];
    const [ax, ay] = anker(f), soort = [...l].sort((a, b) => b - a); let v = null;
    for (let m = groot ? groot : l.length > 12 ? .62 : l.length > 8 ? .72 : l.length > 4 ? .84 : 1; !v && m > .4; m *= .9) v = vul(f, ax, ay, soort, m);
    if (!v) return bewaard[s] = null;
    const P = los(v, ax, ay).sort((a, b) => a.y - b.y || a.x - b.x); P.schild = schild(f, P, [ax, ay], buurleger(f))[1];
    return bewaard[s] = P; };

  /* staat het leger van gebied f (met stukken l) achter gebouw g langs? */
  const achter = (f, l, g, groot) => { const [x, y] = V[f].t === 'Hoofdstad' ? [0, 1e9] : anker(f), P = y < g.z ? rij(l, f, groot) : null; return !!P && P.some(q => q.y + y < g.y && raakt(g, q.x + x, q.y + y) > .01); };

  /* alle plekken in gebied f waar ook iets anders dan een leger mag staan (de adelaar), met zijn halve breedte helemaal in beeld */
  const vrij = (f, half) => plekken(f).filter(q => veilig(q) && inbeeld(q.x, half));

  return { vrij, STUK, STAD, POP, PAARD, GEBOUW, anker, rij, achter, raakt };
})();
