/* BEZIT · van wie een gebied is, als een echte grenslijn (Q, 28-12 13:43 UTC: volle lijn in drukinkt; de vervagende rand is weg).
   Gebieden van dezelfde speler die aan elkaar liggen zijn één stuk land; de lijn loopt net binnen de buitenrand daarvan.
   Alles komt uit de omtrek van de gebieden, dus het werkt op elk bord. Het beeld wordt alleen opnieuw gemaakt als er iets van eigenaar wisselt.
   De andere voorstellen (pennenstreepjes, blokjes, perkament) staan in de projectmap grenslijnen. */
const BEZIT = (() => {
  const [BB, BH] = typeof WERELD_BORD !== 'undefined' ? WERELD_BORD.maat : [1635, 1090], M = .5, B = Math.ceil(BB * M), H = Math.ceil(BH * M), DIEP = 7.7; /* zo ver ligt het hart van de lijn binnen de rand; mee versmald, zodat de buitenkant blijft waar hij lag */
  /* drukinkt, gemeten aan het bord en de poppetjes: blauw, rood, geel, zwart en 4 = de barbaren. De schermkleuren (PC) vloeken op het bord */
  const VERF = ['#3f76ab', '#a32e40', '#d9a62e', '#2a2430', '#3f8a52'];
  /* zwart heeft een lichte rand nodig, de andere kleuren een donkere */
  const om = p => p === 3 ? '#f3e6c4' : '#18121e';
  const WAAS = [.42, .4, .5, .42, .34];
  let sleutel = '', laatst = null, url = '', paden = null, omtrek = null;

  /* het land van één speler als vlak; de kleine rand dicht de kier tussen twee eigen gebieden, het land van een ander gaat voor */
  const vlak = (x, o, p) => {
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, BB, BH);
    paden.forEach((q, f) => { if (o[f] === p) { x.stroke(q); x.fill(q, 'evenodd'); } });
    x.globalCompositeOperation = 'destination-out'; paden.forEach((q, f) => { if (o[f] !== p) x.fill(q, 'evenodd'); });
    return x.getImageData(0, 0, B, H).data; };

  /* hoe ver elk punt binnen de rand ligt (twee keer over het beeld vegen) */
  const diep = q => { const n = B * H, a = new Float32Array(n), R = Math.SQRT2; for (let i = 0; i < n; i++) a[i] = q[i * 4 + 3] > 127 && i >= B && i < n - B && i % B && i % B < B - 1 ? 999 : 0; /* land tot de rand van het bord: daar loopt de lijn langs de rand, anders springt hij schuin terug naar zijn begin */
    for (let i = B + 1; i < n; i++) if (a[i]) a[i] = Math.min(a[i], a[i - 1] + 1, a[i - B] + 1, a[i - B - 1] + R, a[i - B + 1] + R);
    for (let i = n - B - 2; i >= 0; i--) if (a[i]) a[i] = Math.min(a[i], a[i + 1] + 1, a[i + B] + 1, a[i + B + 1] + R, a[i + B - 1] + R);
    return a; };

  /* de lijn op vaste diepte: per hokje van vier punten de snijpunten met de lijn, aan elkaar geregen tot kringen.
     HOKJE: welke hoeken binnen liggen (als getal) geeft langs welke zijden de lijn in en uit gaat */
  const HOKJE = { 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 2], [1, 0]], 6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[2, 0]], 10: [[0, 3], [2, 1]], 11: [[2, 1]], 12: [[1, 3]], 13: [[1, 0]], 14: [[0, 3]] };
  const kringen = (a, d) => {
    const van = new Map(), t = d * M, uit = [];
    const punt = (i, j) => { const u = a[i], k = (t - u) / (a[j] - u), xi = i % B, yi = i / B | 0; return [(xi + (j % B - xi) * k + .5) / M, (yi + ((j / B | 0) - yi) * k + .5) / M]; };
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < B - 1; x++) {
      const i = y * B + x, c = (a[i] > t) + (a[i + 1] > t) * 2 + (a[i + B + 1] > t) * 4 + (a[i + B] > t) * 8; if (!HOKJE[c]) continue;
      const z = [[i, i + 1], [i + 1, i + B + 1], [i + B, i + B + 1], [i, i + B]];
      for (const [s, e] of HOKJE[c]) van.set(z[s].join(), { naar: z[e].join(), p: punt(...z[s]) });
    }
    while (van.size) { const l = []; let k = van.keys().next().value; while (van.has(k)) { const s = van.get(k); van.delete(k); l.push(s.p); k = s.naar; } if (l.length > 24) uit.push(l); }
    return uit; };

  /* gelijke stappen van 2 langs de kring, en dan twee keer het gemiddelde van de buren: weg zijn de trapjes */
  const glad = l => {
    let r = [], over = 0; const w = 5;
    l.forEach(([x, y], i) => { const [u, v] = l[(i + 1) % l.length], s = Math.hypot(u - x, v - y); while (over < s) { r.push([x + (u - x) * over / s, y + (v - y) * over / s]); over += 2; } over -= s; });
    const n = r.length;
    for (let k = 0; k < 2; k++) r = r.map((_, i) => { let x = 0, y = 0; for (let j = -w; j <= w; j++) { const q = r[(i + j + n) % n]; x += q[0]; y += q[1]; } return [x / (2 * w + 1), y / (2 * w + 1)]; });
    return 'M' + r.filter((_, i) => i % 2 === 0).map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z'; };

  const maak = o => {
    const d = document.createElement('canvas'); d.width = B; d.height = H; const x = d.getContext('2d', { willReadFrequently: true }); if (!x) return '';
    if (omtrek !== WERELD_VELD) { omtrek = WERELD_VELD; paden = WERELD_VELD.map(v => new Path2D(v.lijn || v.d)); }
    x.scale(M, M); x.lineJoin = 'round'; x.lineWidth = 4;
    const lijn = (pad, k, w) => `<path d="${pad}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linejoin="round"/>`;
    /* land in de kleur van de eigenaar: een vlakke waas onder de grenslijnen (BORDKEUS); over het rustige land mag hij iets lichter */
    const waas = BORDKEUS.aan('kleur') ? [0, 1, 2, 3, 4].filter(p => o.includes(p)).map(p => `<path d="${WERELD_VELD.map((v, f) => o[f] === p ? v.d : '').join('')}" fill-rule="evenodd" fill="${VERF[p]}" opacity="${WAAS[p] * (BORDKEUS.aan('land') ? .92 : 1.15)}"/>`).join('') : '';
    const g = waas + [4, 0, 1, 2, 3].filter(p => o.includes(p)).map(p => kringen(diep(vlak(x, o, p)), DIEP).map(glad).map(q => lijn(q, om(p), 10.4) + lijn(q, VERF[p], 6.8) /* 0,8 keer zo dik als eerst (Q, 28-12 15:31) */).join('')).join('');
    return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${BB}" height="${BH}" viewBox="0 0 ${BB} ${BH}">${g}</svg>`); };

  /* het beeld voor deze verdeling van het land, als adres voor een <image> op het bord. Een gebied zonder eigenaar waar legers staan is van de barbaren. */
  const beeld = o0 => { laatst = o0; const o = o0.map((p, f) => p < 0 && typeof S !== 'undefined' && S && S.a && S.a[f] > 0 ? 4 : p), s = o.join() + BORDKEUS.aan('kleur') + BORDKEUS.aan('land'); if (s !== sleutel) { sleutel = s; try { url = maak(o); } catch (e) { url = ''; } } return url; };
  const opnieuw = () => laatst ? beeld(laatst) : ''; /* hetzelfde land, met de schakelaars van nu */
  return { opnieuw, MAAT: `width="${BB}" height="${BH}"`, beeld, VERF };
})();
