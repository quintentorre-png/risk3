// Kant-en-klare deals voor het scherm: welke voorstellen van p aan q hebben een goede kans? Verandert de stand niet.
// dealIdeeen(S, p, q, n) geeft hooguit n voorstellen {v, kans, reden}, de beste voor p eerst. kans: 'zeker' of 'misschien'.
// Net als een computerspeler kijkt het niet in de hand van q. Het blijft dus een schatting: q mag altijd nee zeggen.
const dealIdeeen = (S, p, q, n = 3) => {
  if (!S.pol || S.einde || S.fase !== 'ronde' || p === q) return [];
  const K = kijk(S, p), B = K.B, tot = Math.min(REGELS.rondes, S.rd + 1), uit = [], gezien = new Set();
  const ik = druk(S, B, p, q), jij = druk(S, B, q, p), al = alarm(S).find(a => a.q !== p && a.q !== q);
  const hangt = (van, voor) => S.bom.map(b => b.f).filter(f => S.o[f] === voor).map(f => ({ k: 'wending', f }));
  const mijn = ik ? { k: 'vrede', f: ik.f } : { k: 'vrede' }, jouw = jij ? { k: 'vrede', f: jij.f } : { k: 'vrede' };
  let top = al ? al.q : -1; if (top < 0) for (let r = 0; r < 4; r++) if (r !== p && r !== q && aantalZegels(S, r) >= 2 && (top < 0 || aantalZegels(S, r) > aantalZegels(S, top))) top = r;
  const geef = [[jouw], [{ k: 'vrede' }], [{ k: 'later' }], [{ k: 'kaart' }], [jouw, { k: 'later' }], ...hangt(p, q).map(t => [t])];
  const vraag = [[mijn], [{ k: 'vrede' }], [{ k: 'later' }], ...hangt(q, p).map(t => [t])];
  if (top >= 0) { const t = { k: 'aanval', q: top }; geef.push([t]); vraag.push([t]); }
  for (const g of geef) for (const w of vraag) {
    const v = { van: p, naar: q, geef: g, vraag: w, tot }, soort = w.map(t => t.k).join();
    if (gezien.has(JSON.stringify([g, w])) || !magDeal(S, v)) continue; gezien.add(JSON.stringify([g, w]));
    const x = som(S, p, v, K); if (x < -.002) continue;
    const o = oordeel(B, v, false); if (!o.ja) continue;
    uit.push({ v, x, soort, kans: o.x > .012 ? 'zeker' : 'misschien', reden: o.r[0] ? o.r[0].w : '' });
  }
  // hooguit één idee per ding dat je terugkrijgt, anders lijken ze te veel op elkaar
  uit.sort((a, b) => (b.kans === 'zeker') - (a.kans === 'zeker') || b.x - a.x);
  const keus = uit.filter((u, i) => uit.findIndex(z => z.soort === u.soort) === i);
  return [...keus, ...uit.filter(u => !keus.includes(u))].slice(0, n).map(({ v, kans, reden }) => ({ v, kans, reden }));
};
