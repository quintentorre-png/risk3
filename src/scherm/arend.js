/* AREND · de adelaar van het zegel Eagle's Flight (Q, 28-12 13:11 UTC). Hij zweeft boven het gebied S.z.arend, met zijn schaduw op de grond
   en een rand om het gebied in de kleur van het zegel. Het beeld is een strook met acht standen van de vleugels (PixelLab).
   Hoe hij elke ronde naar een ander gebied vliegt staat in ani/scenes/arend.js. */
const AREND = (() => {
  const N = 8, MAAT = 136, KLEUR = '#b5501b', LAAG = MAAT * .56 /* de schaduw ligt zo ver onder hem */;
  /* waar hij hangt: bij de legers van zijn gebied, op de plek waar hij de minste legers en getallen bedekt, ook die van de buren */
  const plekken = {};
  const plek = f => {
    if (plekken[f]) return plekken[f];
    const vlak = [], [lx, ly] = WERELD.legerPlek(f), b = MAAT * .42, h = MAAT * .38; let best = null;
    T.forEach((_, i) => { const [x, y] = WERELD.legerPlek(i); if (Math.hypot(x - lx, y - ly) < 330) vlak.push([x - 45, y - 55, x + 45, y + 10, i === f ? .7 : 1], [x + 26, y - 16, x + 80, y + 20, 5]); });
    for (let dx = -90; dx <= 90; dx += 10) for (let dy = -110; dy <= 60; dy += 10) {
      const x = lx + dx, y = ly + dy, s = vlak.reduce((n, v) => n + v[4] * Math.max(0, Math.min(v[2], x + b) - Math.max(v[0], x - b)) * Math.max(0, Math.min(v[3], y + h) - Math.max(v[1], y - h)), 0) + 14 * Math.hypot(dx, dy + 70);
      if (!best || s < best[0]) best = [s, [x, y]];
    }
    return plekken[f] = best[1];
  };
  /* de vogel zelf, met zijn midden op 0,0; hij kijkt naar links */
  const vogel = (klas = '') => `<svg x="${-MAAT / 2}" y="${-MAAT / 2}" width="${MAAT}" height="${MAAT}" viewBox="0 0 100 100" overflow="hidden"><image class="${klas}" href="assets/bord/adelaar.webp" width="${N * 100}" height="100" preserveAspectRatio="none"/></svg>`;
  const schaduw = '<ellipse rx="34" ry="9" fill="#18121e" opacity=".4"/>';
  const rand = f => { const d = WERELD_VELD[f].lijn || T[f].d; return `<path d="${d}" fill="none" stroke="#18121e" stroke-width="13" stroke-linejoin="round" opacity=".6"/><path d="${d}" fill="none" stroke="${KLEUR}" stroke-width="8" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#f4ead0" stroke-width="2.4" stroke-linejoin="round" stroke-dasharray="3 13" stroke-linecap="round"/>`; };
  /* het bord wordt vaak opnieuw getekend: de klok zegt waar de beweging was, zodat hij dan niet verspringt */
  const opBord = f => { const [x, y] = plek(f), t = `style="animation-delay:-${(performance.now() / 1000 % 60).toFixed(2)}s"`;
    return `<g pointer-events="none"><g transform="translate(${x} ${y + LAAG})">${schaduw}</g><g transform="translate(${x} ${y})"><g class="ar-zweef" ${t}>${vogel('ar-slag').replace('<image ', `<image ${t} `)}</g></g></g>`; };
  return { N, KLEUR, LAAG, plek, vogel, schaduw, rand, opBord };
})();
