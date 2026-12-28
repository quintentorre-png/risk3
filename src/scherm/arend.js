/* AREND · de adelaar van het zegel Eagle's Flight (Q, 28-12 18:31 UTC: "de adelaar is gewoon een leger"). Hij staat als kartonnen stuk op de grond in
   gebied S.z.arend, naast het leger dat er staat, en ligt net als een leger van achter naar voor tussen de gebouwen en de andere legers.
   Om het gebied ligt een rand in de kleur van het zegel; die verhuist met hem mee. Hoe hij vliegt staat in ani/scenes/arend.js. */
const AREND = (() => {
  const KLEUR = '#b5501b', B = 103, H = B * 340 / 321, VB = 130 /* 1,2 keer zo groot (Q, 28-12 19:10 UTC) */, VH = VB * 372 / 316;
  /* waar hij staat: op de grond, waar hij het leger van zijn gebied (klein of groot) en de legers van de buren het minst bedekt */
  const plekken = {}, kaders = {};
  const kader = f => kaders[f] || (kaders[f] = [1, 3, 7].flatMap(n => { const [x, y] = WERELD.legerPlek(f), l = WERELD.stuks(n), P = WERELD.rij(l, f, true), [sx, sy] = WERELD.schildPlek(P);
    return [...P.map(q => { const { h } = STAAN.STUK[q.ruiter], w = STAAN.STUK[q.ruiter].half * q.m; return [x + q.x - w, y + q.y - h * .86 * q.m, x + q.x + w, y + q.y]; }), [x + sx - 14, y + sy - 14, x + sx + 14, y + sy + 14, 4]]; }));
  const plek = f => { if (plekken[f]) return plekken[f];
    const [lx, ly] = WERELD.legerPlek(f), half = B * .44, buurt = T.flatMap((_, i) => { const [x, y] = WERELD.legerPlek(i); return Math.hypot(x - lx, y - ly) < 330 ? kader(i) : []; });
    const los = Array.from({ length: 15 }, (_, i) => ({ x: lx - 175 + i * 25, y: ly + 3, weg: 0, dekt: 0 })).filter(q => WERELD_VELD[f].t === 'Hoofdstad'), l = [...STAAN.vrij(f, half), ...los];
    const slecht = q => buurt.reduce((n, k) => n + (k[4] || 1) * Math.max(0, Math.min(k[2], q.x + half) - Math.max(k[0], q.x - half)) * Math.max(0, Math.min(k[3], q.y) - Math.max(k[1], q.y - H * .9)), 0) / (half * H) + Math.hypot(q.x - lx, q.y - ly) / 130 + (q.weg || 0) * 5 + (q.dekt || 0) * .55 + Math.max(0, q.y - ly - 25) / 45 /* niet ver eronder: daar liggen soms de kaarten */;
    let best = null; for (const q of l) { const n = slecht(q); if (!best || n < best[0]) best = [n, [q.x, q.y]]; }
    return plekken[f] = best ? best[1] : [lx - half - 34, ly + 4]; };
  /* het staande stuk en het vliegende stuk, met de voet op 0,0. Het vliegende kijkt naar links */
  const staat = () => `<image href="${NACHT.beeld('arend-staat') || 'assets/bord/arend-staat.webp'}" x="${-B / 2}" y="${(4 - H).toFixed(1)}" width="${B}" height="${H.toFixed(1)}"/>`;
  const vliegt = `<image href="assets/bord/arend-vliegt.webp" x="${-VB / 2}" y="${(-VH * .8).toFixed(1)}" width="${VB}" height="${VH.toFixed(1)}"/>`;
  const schaduw = `<ellipse cx="2" cy="1" rx="${(B * .3).toFixed(1)}" ry="7" fill="#18121e" opacity=".36"/>`;
  const rand = f => { const d = WERELD_VELD[f].lijn || T[f].d; return `<path d="${d}" fill="none" stroke="#18121e" stroke-width="13" stroke-linejoin="round" opacity=".6"/><path d="${d}" fill="none" stroke="${KLEUR}" stroke-width="8" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#f4ead0" stroke-width="2.4" stroke-linejoin="round" stroke-dasharray="3 13" stroke-linecap="round"/>`; };
  /* [plek in de volgorde van het bord, het stuk]: net als een leger ligt hij op zijn y */
  const opBord = f => { const [x, y] = plek(f); return [y, `<g pointer-events="none" transform="translate(${x} ${y})">${schaduw}${staat()}</g>`]; };
  return { KLEUR, plek, get staat() { return staat(); }, vliegt, schaduw, rand, opBord };
})();
