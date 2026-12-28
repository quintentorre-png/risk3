/* OMWEG · legers lopen om gebouwen heen (Q, 28-12 17:36 UTC): om de voet van het gebouw, met een kleine cirkel ruimte eromheen.
   Zo'n cirkel is de voet (STAAN.GEBOUW: rx, ry) plus een halve poppetjesvoet plus RUIMTE. Krijgt een gebouw een andere voet, dan lopen
   de legers daar vanzelf omheen. Een lege bouwplek is geen gebouw, daar mag je overheen.
   pad(A, B)      de weg van A naar B in bordmaten: { op(u): punt voor u van 0 tot 1, lang, recht: er stond niets in de weg, achter: gebouwen waar je achterlangs gaat }
   opzij([x, y])  dezelfde plek, of de dichtstbijzijnde ernaast als er een gebouw staat */
const OMWEG = (() => {
  const RUIMTE = { x: 9, y: 5 }, HOEKEN = 20;
  /* achter een gebouw langs mag, maar dan zie je het leger even niet. Ervoor langs is dus liever, ook als dat wat verder is */
  const ACHTERLANGS = 2.5;
  const POP = STAAN.POP, staat = g => g.soort !== 'stad' || typeof S !== 'undefined' && !!S && !!(S.c[g.f] || [])[g.j];
  const kring = (g, ruim) => ({ g, x: g.x, y: g.y, rx: g.rx + POP.rx + (ruim ? RUIMTE.x : 0), ry: g.ry + POP.ry + (ruim ? RUIMTE.y : 0) });
  const diep = (k, [x, y]) => Math.hypot((x - k.x) / k.rx, (y - k.y) / k.ry);   /* onder 1: erin */
  /* gaat de lijn van a naar b door de kring heen? */
  const door = (k, a, b) => { const x = (a[0] - k.x) / k.rx, y = (a[1] - k.y) / k.ry, dx = (b[0] - a[0]) / k.rx, dy = (b[1] - a[1]) / k.ry, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, -(x * dx + y * dy) / l)) : 0; return (x + t * dx) ** 2 + (y + t * dy) ** 2 < .998; };
  const verscholen = (g, [x, y]) => y < g.y && STAAN.raakt(g, x, y) > .12;
  const afstand = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

  /* een lijn door punten als functie van u, met overal dezelfde snelheid */
  const langs = p => { const som = [0]; for (let i = 1; i < p.length; i++) som.push(som[i - 1] + afstand(p[i - 1], p[i])); const lang = som.at(-1);
    return { lang, op: u => { const d = Math.max(0, Math.min(1, u)) * lang; let i = 1; while (i < p.length - 1 && som[i] < d) i++; const t = (d - som[i - 1]) / (som[i] - som[i - 1] || 1), a = p[i - 1], b = p[i] || a; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } }; };
  /* hoeken afronden */
  const rond = p => { for (let k = 0; k < 2; k++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } q.push(p.at(-1)); p = q; } return p; };

  /* een omweg blijft op het bord dat je ziet */
  const RAAM = typeof WERELD_BORD !== 'undefined' && WERELD_BORD.opening, inbeeld = ([x, y]) => !RAAM || x > RAAM.x + 24 && x < RAAM.x + RAAM.w - 24 && y > RAAM.y + 60 && y < RAAM.y + RAAM.h - 12;
  /* de kortste weg langs punten op de rand van de kringen */
  const zoek = (A, B, K) => {
    const N = [A, B], van = [-1, -1];
    K.forEach((k, j) => { for (let i = 0; i < HOEKEN; i++) { const h = i / HOEKEN * Math.PI * 2, q = [k.x + Math.cos(h) * k.rx * 1.03, k.y + Math.sin(h) * k.ry * 1.03]; if (inbeeld(q) && K.every(o => diep(o, q) >= 1)) { N.push(q); van.push(j); } } });
    const kost = N.map(() => 1e9), vorig = N.map(() => -1), klaar = N.map(() => false); kost[0] = 0;
    for (;;) {
      let i = -1; for (let j = 0; j < N.length; j++) if (!klaar[j] && kost[j] < 1e9 && (i < 0 || kost[j] < kost[i])) i = j;
      if (i < 0) return null; if (i === 1) break; klaar[i] = true;
      for (let j = 1; j < N.length; j++) { if (klaar[j]) continue; const l = afstand(N[i], N[j]); if (kost[i] + l >= kost[j] || K.some(k => door(k, N[i], N[j]))) continue;
        const m = [(N[i][0] + N[j][0]) / 2, (N[i][1] + N[j][1]) / 2], w = kost[i] + l * (K.some(k => verscholen(k.g, m)) ? ACHTERLANGS : 1); if (w < kost[j]) { kost[j] = w; vorig[j] = i; } }
    }
    const p = []; for (let i = 1; i >= 0; i = vorig[i]) p.unshift(N[i]); return p;
  };

  const pad = (A, B) => {
    const l = afstand(A, B), geef = (p, recht) => { const r = langs(p), g = recht && l < 1 ? [] : STAAN.GEBOUW.filter(g => staat(g) && Array.from({ length: 21 }, (_, i) => r.op(i / 20)).some(q => verscholen(g, q))); return { ...r, recht, achter: g }; };
    /* het liefst een flauwe boog, zoals legers altijd al liepen; anders recht; anders eromheen */
    const boog = Array.from({ length: 13 }, (_, i) => { const u = i / 12, h = 2 * u * (1 - u) * .12; return [A[0] + (B[0] - A[0]) * u + (B[1] - A[1]) * h, A[1] + (B[1] - A[1]) * u - (B[0] - A[0]) * h]; });
    const x0 = Math.min(A[0], B[0]) - 170, x1 = Math.max(A[0], B[0]) + 170, y0 = Math.min(A[1], B[1]) - 130, y1 = Math.max(A[1], B[1]) + 130;
    /* wie al dicht bij een gebouw staat of daar moet zijn, krijgt daar een kleinere kring: hij moet er wel kunnen komen */
    const K = STAAN.GEBOUW.filter(g => g.x > x0 && g.x < x1 && g.y > y0 && g.y < y1 && staat(g)).map(g => { const k = kring(g, true), m = Math.min(1, diep(k, A) * .97, diep(k, B) * .97); return { ...k, rx: k.rx * m, ry: k.ry * m }; }).filter(k => k.rx > 6);
    const vrij = p => p.every((q, i) => !i || !K.some(k => door(k, p[i - 1], q)));
    if (vrij(boog)) return geef(boog, true);
    if (vrij([A, B])) return geef([A, B], true);
    const p = zoek(A, B, K); return p ? geef(rond(p), false) : geef(boog, true);
  };

  /* twee keer, want naast het ene gebouw kan het andere staan */
  const opzij = ([x, y]) => { for (let n = 0; n < 4; n++) { const g = STAAN.GEBOUW.find(g => staat(g) && diep(kring(g), [x, y]) < 1); if (!g) break; const k = kring(g), d = diep(k, [x, y]) || 1, dx = (x - k.x) / d, dy = (y - k.y) / d; [x, y] = dx || dy ? [k.x + dx * 1.02, k.y + dy * 1.02] : [k.x, k.y + k.ry * 1.02]; } return [x, y]; };
  /* achter welke gebouwen iemand op deze plek half verscholen staat */
  const achter = q => STAAN.GEBOUW.filter(g => staat(g) && verscholen(g, q));
  const vrij = q => !STAAN.GEBOUW.some(g => staat(g) && diep(kring(g), q) < 1);
  return { pad, opzij, vrij, achter };
})();
