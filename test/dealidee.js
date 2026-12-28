// node test/dealidee.js [potjes]: hoe vaak zegt een computerspeler echt ja op de ideeën van dealIdeeen()?
const fs = require('fs'), d = __dirname + '/../src/', N = +process.argv[2] || 6;
new Function('N', ['regels/kaart.js', 'regels/engine.js', 'bots/brein.js', 'bots/ai.js','bots/stijl.js','bots/politiek.js', 'bots/dealidee.js'].map(f => fs.readFileSync(d + f, 'utf8')).join('\n') + `
const t = { zeker: [0, 0], misschien: [0, 0] }, per = {}; let vragen = 0, leeg = 0, ms = 0, traag = 0;
for (let i = 0; i < N; i++) { const S = nieuwePol(nieuwSpel({ mens: [], soort: 'dobbel', zaad: i * 7919 + 5 })); let vorig = -1;
  while (!S.einde) {
    if (S.vraag.t === 'beurt' && S.fase === 'ronde' && S.beurt !== vorig && S.beurt % 3 === 0) { vorig = S.beurt; const p = S.vraag.p;
      for (let q = 0; q < 4; q++) if (q !== p) { const voor = JSON.stringify(S), t0 = Date.now(), l = dealIdeeen(S, p, q), d = Date.now() - t0; ms += d; traag = Math.max(traag, d); vragen++; if (!l.length) leeg++;
        if (JSON.stringify(S) !== voor) throw Error('dealIdeeen verandert de stand');
        for (const u of l) { t[u.kans][1]++; if (oordeel(S, u.v).ja) t[u.kans][0]++; const s = u.v.geef.map(x => x.k).join('+') + ' voor ' + u.v.vraag.map(x => x.k).join('+'); per[s] = (per[s] || 0) + 1; } } }
    zet2(S, bedenk(S)); } }
for (const k in t) console.log(k + ':', t[k][0], 'van', t[k][1], 'keer ja (' + Math.round(100 * t[k][0] / (t[k][1] || 1)) + '%)');
console.log('gevraagd', vragen, 'geen idee', leeg, 'gemiddeld ms', Math.round(ms / vragen), 'traagste', traag); console.log(per);
`)(N);
