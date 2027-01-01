/* BORDMAAT · het hele bord is altijd te zien en vult toch het scherm (Q: fullscreen, geen balk, elk gebied zichtbaar).
   Een scherm is zelden precies zo breed als de tekening. Daarom rekt dit bestand het landschap in de hoogte een klein beetje uit of in, met alles wat erop ligt:
   omtrekken, legerplekken, bouwplekken. Legers, steden en getallen zelf worden niet gerekt. Alleen voor een bord met opening.vol; het staat meteen na de gegevens in laad.js. */
const BORDMAAT = (() => {
  if (typeof WERELD_BORD === 'undefined' || !WERELD_BORD.opening || !WERELD_BORD.opening.vol) return { k: 1, op: null };
  const [B, H] = WERELD_BORD.maat, SNIJ = .972 /* zoveel van de breedte zie je altijd; de randen zijn zee en bos */, lang = Math.max(innerWidth, innerHeight), kort = Math.min(innerWidth, innerHeight) || 1;
  const k = Math.max(.93, Math.min(1.16, B * SNIJ / (lang / kort) / H)), y = p => { if (p) p[1] = +(p[1] * k).toFixed(1); }, lijst = l => l && l.forEach(y);
  WERELD_BORD.maat = [B, Math.round(H * k)]; WERELD_BORD.opening.h = H * k; for (const f in WERELD_BORD.anker) y(WERELD_BORD.anker[f]);
  const pad = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${a} ${+(b * k).toFixed(1)}`);
  const gedaan = new Set(Object.values(WERELD_BORD.anker)), een = p => { if (p && !gedaan.has(p)) { gedaan.add(p); y(p); } };
  for (const v of WERELD_VELD) { v.d = pad(v.d); if (v.lijn) v.lijn = pad(v.lijn); een(v.c); een(v.nat); lijst(v.sl); }
  for (const s of ['wiek', 'kelk', 'fakkel', 'steen', 'mijn', 'raam', 'rook']) lijst(WERELD_LEVEN[s]); (WERELD_LEVEN.voet || []).forEach(v => { v[3] = +(v[3] * k).toFixed(1); });
  /* het stuk van de tekening dat een venster van b bij h laat zien: het hele bord, in het midden */
  const op = (b, h) => { const O = WERELD_BORD.opening, w = Math.max(O.w * SNIJ, O.h * b / h), hh = w * h / b; return [O.x + (O.w - w) / 2, O.y + (O.h - hh) / 2, w, hh]; };
  return { k, op };
})();
