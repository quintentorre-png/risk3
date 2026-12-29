/* VAAN · een getekende vaan met woorden erop, die in de wind waait en zich uitrolt (assets/titel/vaan.webp).
   VAAN(doek, tekst) geeft { rol: 0..1 = hoe ver hij open is, teken(t) }. De tekening schuift per smalle strook op en neer, dus hij blijft scherp. */
const VAAN = (doek, tekst) => {
  const im = new Image(); im.src = 'assets/titel/vaan.webp'; const heel = document.createElement('canvas'), c = doek.getContext('2d'), v = { rol: 1 };
  let maat = '';
  const maak = (w, h) => { /* de vaan met de letters, één keer in het klein getekend */
    heel.width = w; heel.height = h; const k = heel.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(im, 0, 0, w, h); k.fillStyle = '#18121e'; k.textAlign = 'center'; k.textBaseline = 'alphabetic';
    let g = h * .235; k.font = `${g}px Kaartletter,Alegreya Sans,serif`; const b = k.measureText(tekst).width; if (b > w * .5) { g *= w * .5 / b; k.font = `${g}px Kaartletter,Alegreya Sans,serif`; } k.fillText(tekst, w * .5, h * .5 + g * .35);
  };
  v.teken = t => {
    const s = Math.min(2, devicePixelRatio || 1), W = Math.round(doek.clientWidth * s), H = Math.round(doek.clientHeight * s); if (!W || !im.complete || !im.naturalWidth || !document.fonts.check('20px Kaartletter')) return;
    const ver = im.naturalWidth / im.naturalHeight, w = Math.round(Math.min(W, H * .84 * ver)), h = Math.round(w / ver); if (maat !== W + 'x' + H) { maat = W + 'x' + H; doek.width = W; doek.height = H; maak(w, h); }
    c.clearRect(0, 0, W, H); if (v.rol <= 0) return; const x0 = (W - w) / 2, y0 = (H - h) / 2, dicht = (1 - v.rol) * w * .235, stap = Math.max(2, Math.round(2 * s));
    for (let x = 0; x < w; x += stap) {
      const u = x / w - .5, eind = Math.abs(u) > .265, dx = eind ? -Math.sign(u) * dicht : 0; if (!eind && Math.abs(u) * w > w * .27 - dicht) continue;
      const f = u * 7 - t * 2.1, a = h * (.012 + .05 * Math.pow(Math.abs(u) * 2, 1.6)), y = Math.sin(f * (u < 0 ? -1 : 1) - (u < 0 ? t * 4.2 : 0)) * a + Math.sin(t * .9) * h * .012;
      c.drawImage(heel, x, 0, stap + 1, h, Math.round(x0 + x + dx), y0 + y, stap + 1, h);
    }
  };
  v.warm = () => { if (im.complete && im.naturalWidth) heel.getContext('2d').drawImage(im, 0, 0, 1, 1); };
  return v;
};
