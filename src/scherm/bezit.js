/* BEZIT · de kleur van de eigenaar over het land (Q, 27-12 17:59 UTC: alleen de buitengrens, op 45%).
   Gebieden van dezelfde speler die aan elkaar liggen tellen als één stuk land: de kleur is vol aan de
   buitengrens van dat stuk en loopt weg naar binnen. Het beeld wordt alleen opnieuw gemaakt als er een gebied van eigenaar wisselt. */
const BEZIT = (() => {
  const B = 818, H = 545, M = .5, STERK = .45 * 1.5, VER = 54 * M;
  let sleutel = '', url = '', paden = null;
  /* de barbaren zijn groen en krijgen dezelfde grens als een speler (Q 27-12 19:29 UTC). Een gebied zonder eigenaar waar legers staan is van de barbaren. */
  const BARBAAR = '#17d86e';
  const kl = x => Math.max(0, Math.min(1, x));
  const maak = o => {
    const d = document.createElement('canvas'); d.width = B; d.height = H;
    const x = d.getContext('2d', { willReadFrequently: true }); if (!x) return '';
    paden = paden || WERELD_VELD.map(v => new Path2D(v.lijn || v.d));
    /* elk stuk land krijgt een nummer in de groene laag; de dunne rand dicht de kier tussen buren */
    x.scale(M, M); x.lineJoin = 'round'; x.lineWidth = 4;
    paden.forEach((p, f) => { const n = o[f] < 0 ? f + 10 : o[f] + 1; /* 5 = de barbaren, samen één stuk land */ x.fillStyle = x.strokeStyle = `rgb(0,${n * 5},0)`; x.stroke(p); x.fill(p); });
    const px = x.getImageData(0, 0, B, H), q = px.data, n = B * H, lab = new Uint8Array(n), af = new Float32Array(n).fill(999);
    for (let i = 0; i < n; i++) lab[i] = q[i * 4 + 3] < 128 ? 0 : Math.round(q[i * 4 + 1] / 5);
    /* voor elk punt de afstand tot de dichtstbijzijnde grens van zijn stuk land */
    for (let i = B; i < n - B; i++) if (lab[i] !== lab[i - 1] || lab[i] !== lab[i + 1] || lab[i] !== lab[i - B] || lab[i] !== lab[i + B]) af[i] = 0;
    const R2 = Math.SQRT2;
    for (let i = B + 1; i < n; i++) af[i] = Math.min(af[i], af[i - 1] + 1, af[i - B] + 1, af[i - B - 1] + R2, af[i - B + 1] + R2);
    for (let i = n - B - 2; i >= 0; i--) af[i] = Math.min(af[i], af[i + 1] + 1, af[i + B] + 1, af[i + B + 1] + R2, af[i + B - 1] + R2);
    const K = [...PC.slice(0, 4), BARBAAR].map(k => [1, 3, 5].map(j => parseInt(k.slice(j, j + 2), 16)));
    for (let i = 0; i < n; i++) {
      const l = lab[i], p = l && l < 6 ? l - 1 : -1; q[i * 4 + 3] = 0;
      if (p >= 0) { const a = kl(1 - af[i] / VER) ** 1.25 * kl((af[i] - .75) / 1) * STERK; q[i * 4] = K[p][0]; q[i * 4 + 1] = K[p][1]; q[i * 4 + 2] = K[p][2]; q[i * 4 + 3] = Math.min(1, a) * 255; }
    }
    x.putImageData(px, 0, 0); return d.toDataURL('image/png');
  };
  /* het beeld voor deze verdeling van het land, als adres voor een <image> op het bord */
  const beeld = o0 => { const o = o0.map((p, f) => p < 0 && typeof S !== 'undefined' && S && S.a && S.a[f] > 0 ? 4 : p), s = o.join(); if (s !== sleutel) { sleutel = s; try { url = maak(o); } catch (e) { url = ''; } } return url; };
  return { beeld };
})();
