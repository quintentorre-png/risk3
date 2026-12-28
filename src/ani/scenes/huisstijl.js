/* HUISSTIJL · wat Q op 28-12 om 11:27 UTC goedkeurde: de wind bij een nieuwe ronde, de lucht van De Opmars en De Oogst,
   en de vlag van De Opmars. De beelden staan in assets/huis/ (gemaakt met PixelLab), het gereedschap in src/scherm/huis.js. */
const HUISSC = (() => {
  const INK = '#18121e', BOT = '#f3ead6', stuk = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), zacht = x => x * x * (3 - 2 * x), uit = x => 1 - (1 - x) ** 3;

  /* de molens op het bord draaien even harder mee */
  const molens = (tl, op, af) => {
    const o = { v: 1 }, zet = () => document.querySelectorAll('#kaart .wiek').forEach(w => w.getAnimations && w.getAnimations().forEach(a => { a.playbackRate = o.v; }));
    tl.to(o, { v: 9, duration: .6, onUpdate: zet }, op).to(o, { v: 1, duration: .8, onUpdate: zet }, af);
  };
  /* de wind steekt links zijn hoofd om de hoek en blaast over het bord. Staat klaar, maar speelt niet: sinds 28-12 19:11 UTC kondigen de kartonnen letters een ronde aan (rondemarker.js) */
  const wind = () => {
    const D = 2.6, tl = gsap.timeline();
    tl.add(SCHETSLAAG.speel({ d: D, f(t) {
      const c = ANI.ctx, v = BORD.vbTekst().split(' ').map(Number), k = v[2] / 1635, X = v[0], Y = v[1] + v[3] / 2 - 545 * k;
      const in_ = uit(stuk(t, 0, .5)) - zacht(stuk(t, 2.05, 2.55)), b = stuk(t, .45, 2.3);
      c.save(); c.translate(X, Y); c.scale(k, k); c.lineCap = c.lineJoin = 'round';
      for (let i = 0; i < 7; i++) {
        const q = b * 1.5 - i * .05, y = 280 + i * 76; if (q <= 0 || q >= 1.45) continue;
        c.beginPath(); let een = true;
        for (let j = 0; j <= 24; j++) { const p = q - .38 + j / 24 * .38; if (p < 0 || p > 1.05) continue; c[een ? 'moveTo' : 'lineTo'](290 + p * 1330, y + Math.sin(p * 9 + i) * 24 - p * 40); een = false; }
        /* aan de kop krult hij om, zoals de wind op een oude kaart */
        if (q < 1.05) { const a = 290 + q * 1330, h = y + Math.sin(q * 9 + i) * 24 - q * 40; for (let j = 1; j < 14; j++) { const u = j * .46, r = 26 * (1 - j / 15); c.lineTo(a + Math.sin(u) * r, h - 26 + Math.cos(u) * r); } }
        c.strokeStyle = INK; c.lineWidth = 10; c.stroke(); c.strokeStyle = BOT; c.lineWidth = 5.5; c.stroke();
      }
      HUIS.strook(c, 'wind', 8, t * 9, -390 + in_ * 380, 330, 370);
      c.restore();
    } }, D, { vast: true, geenStuk: true, zelf: true }), 0);
    molens(tl, .5, 1.8); return tl;
  };

  /* de vlag van De Opmars: zwart met de witte roos, zoals op de kaart. De voet van de stok staat op x,y */
  const vlag = (x, y, t, s = 1) => {
    const c = ANI.ctx; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 6) * .04); c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -120); c.stroke();
    c.beginPath(); c.moveTo(0, -118); for (let j = 0; j <= 8; j++) c.lineTo(j * 9, -118 + Math.sin(j * .8 - t * 9) * 4); for (let j = 8; j >= 0; j--) c.lineTo(j * 9, -72 + Math.sin(j * .8 - t * 9) * 4); c.closePath();
    c.fillStyle = '#101a2c'; c.fill(); c.lineWidth = 7; c.strokeStyle = BOT; c.stroke(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.fill();
    c.fillStyle = BOT; for (let j = 0; j < 5; j++) { const h = j * 1.257; c.beginPath(); c.arc(36 + 8 * Math.cos(h), -95 + 8 * Math.sin(h), 7, 0, 7); c.fill(); }
    c.fillStyle = '#d9a520'; c.beginPath(); c.arc(36, -95, 5, 0, 7); c.fill(); c.restore();
  };
  /* De Opmars: de grijsblauwe lucht van de kaart trekt over het bord en de vlag wordt geplant. Daarna zet je legers neer en ga je lopen, met de vlag voorop */
  ANI.scene('opmars', { titel: 'De Opmars: de lucht trekt over', code: 'k-opmars', versies: { A() { return UREN.lucht('#aebfd4', .85, 2.2); } } });

  return { wind, vlag };
})();
