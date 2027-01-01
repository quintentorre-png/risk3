/* LANDDOEK · alles wat in het landschap overeind staat, op één doek (Q, 28-12: de overgang haperde heftig, met een eigen browserlaag per stuk)
   Dit bestand rekent zelf uit waar een stuk staat, met dezelfde camera als het bord eronder (landschap.js), en tekent het van achter naar voren.
     alle, vlam      de stukken, losse waarden die gsap beweegt: x en voet (plek op het bord), hoek (0 = plat, -60 = overeind), z (hoogte boven het land),
                     r (kantelen), k (kijkrichting, 1 of -1) en a (zichtbaar). x0, voet0 en k0 = zijn eigen plek
     kijk(camera)    camera = { W, H, u, P, ty, kantel, draai, s, x, y, o }, zie landschap.js. Daarna geeft punt(x, y, z) de plek op het scherm: [x, y]
     teken(t)        t = tijd in seconden, voor de vlammen
     warm()          tekent alles één keer, zodat het eerste beeld van de overgang niets meer hoeft te laden */
const LANDDOEK = (schaduw, klein) => {
  const doek = document.createElement('canvas'), c = doek.getContext('2d'), G = Math.PI / 180, [BW, BH] = LANDBORD.maat; doek.className = 'l-staand';
  const alle = LANDBORD.stuk.map(([n, x, voet, b, om, soort]) => { const v = LANDBORD.vel[n], k = om ? -1 : 1; return { n, soort, v, x, voet, b, h: b * v[3] / v[2], k, hoek: -60, z: 0, r: 0, a: 0, bezig: null, x0: x, voet0: voet, k0: k }; });
  const vlam = LANDBORD.vlam.map(([x, y], i) => ({ n: 'vlam', soort: 'v', v: LANDBORD.vel.vlam, begin: i * 5 % LANDBORD.vlammen, x, voet: y + 1, b: 44, h: 59.5, k: 1, hoek: 0, z: 0, r: 0, a: 1 }));
  const lijst = [...alle, ...vlam].sort((a, b) => a.voet - b.voet), loopt = s => s.soort === 'd' || typeof s.soort === 'number';
  let vellen = null;
  const maak = (b, h, f) => { const d = document.createElement('canvas'); d.width = Math.round(b); d.height = Math.round(h); f(d.getContext('2d'), d.width, d.height); return d; };
  const laad = n => new Promise((goed, fout) => { const i = new Image(); i.onload = () => i.decode().then(() => goed(i), fout); i.onerror = fout; i.src = n; });   // eerst binnen, dan pas uitpakken: in het animatielab krijgt een beeld zijn bron pas even later
  const klaar = Promise.all([LANDBORD.vast || 'assets/bord/rechtop.webp', LANDBORD.ver || 'assets/bord/verland.webp', LANDBORD.beeld, 'assets/titel/bank.webp', 'assets/titel/lucht.webp'].map(laad)).then(([vel]) => {
    /* hele, halve en kwart grootte: wat ver weg staat wordt uit een klein vel getekend, dan flikkert het niet */
    let vorig = vel; vellen = [1, .5, .25].map(f => { const d = maak(vel.width * f, vel.height * f, (k, b, h) => { k.imageSmoothingQuality = 'high'; k.drawImage(vorig, 0, 0, b, h); }); vorig = d; return { f, d }; });
    /* wat blijft staan werpt een lange schaduw op het land: in één keer getekend op een eigen doek dat plat op het bord ligt */
    const f = klein ? .5 : .75, k = schaduw.getContext('2d'); schaduw.width = BW * f; schaduw.height = BH * f;
    for (const s of alle) if (!loopt(s)) { const [vx, vy, vb, vh] = s.v; k.setTransform(f * s.k, 0, -.5 * f, -.38 * f, (s.x + .5 * s.h - s.b / 2 * s.k) * f, (s.voet + .38 * s.h - 5) * f); k.drawImage(vel, vx, vy, vb, vh, 0, 0, s.b, s.h); }
    k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#120d20'; k.fillRect(0, 0, schaduw.width, schaduw.height);
  }).catch(e => console.warn('landschap', e));

  /* de camera: van een plek op het bord (en z erboven) naar een punt op het doek */
  let K = null, sa = 0, ca = 1, sd = 0, cd = 1, qx = 0, qy = 0;
  const kijk = k => { K = k; sa = Math.sin(k.kantel * G); ca = Math.cos(k.kantel * G); sd = Math.sin(k.draai * G); cd = Math.cos(k.draai * G); };
  const reken = (x, y, z) => {
    const X = (x - BW / 2) * K.u * K.s + K.x, Y = (y - BH / 2) * K.u * K.s + K.y, a = X * cd - Y * sd, b = X * sd + Y * cd, m = K.H * .34, f = K.P / (K.P - b * sa - z * ca);
    qx = K.W / 2 + a * f; qy = K.H / 2 + m + (b * ca - z * sa + K.ty - m) * f;
  };
  const punt = (x, y, z = 0) => { reken(x, y, z); return [qx, qy]; };

  let scherp = 1, leeg = true;
  const maat = () => { scherp = Math.min(2, devicePixelRatio || 1); const p = innerWidth * innerHeight; if (p * scherp * scherp > 5e6) scherp = Math.max(1, Math.sqrt(5e6 / p)); const w = Math.round(innerWidth * scherp), h = Math.round(innerHeight * scherp); if (doek.width !== w || doek.height !== h) { doek.width = w; doek.height = h; } };
  const stuk = (s, t) => {
    if (s.a <= 0) return; const S = scherp, hoek = s.hoek * G, los = loopt(s), vuur = s.soort === 'v';
    /* wie nog plat op het bord ligt springt omhoog over het scherm, wie overeind staat van het land af */
    const om = Math.max(0, 1 + s.hoek / 60), vy0 = s.voet - s.z * om / K.u, z = s.z * (1 - om);
    reken(s.x, vy0, z); const fx = qx, fy = qy; if (fx < -260 || fx > K.W + 260) return;
    reken(s.x, vy0 - s.h * Math.cos(hoek), z - s.h * K.u * Math.sin(hoek)); const hx = fx - qx, hy = fy - qy; if (fy < -20 && qy < -20 || qy > K.H + 20) return;
    reken(s.x - s.b / 2, vy0, z); const lx = qx, ly = qy; reken(s.x + s.b / 2, vy0, z); const wx = qx - lx, wy = qy - ly, br = Math.hypot(wx, wy);
    if (los) { /* een kleine schaduw op de grond, die blijft liggen als hij springt */
      reken(s.x, s.voet, 0); c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = .34 * Math.min(1, s.a) * Math.max(.3, 1 - s.z / 300); c.fillStyle = '#18121e'; c.beginPath(); c.ellipse(qx + br * .06, qy - 1, br * .42, br * .1, 0, 0, 7); c.fill(); }
    const v = vellen[vuur || br * S >= s.v[2] * .62 ? 0 : br * S >= s.v[2] * .3 ? 1 : 2], f = v.f; let [vx, vy, vb, vh] = s.v;
    if (vuur) { vb /= LANDBORD.vlammen; vx += vb * (((ANI.RM ? 0 : Math.floor(t * 11)) + s.begin) % LANDBORD.vlammen); }
    const cr = Math.cos(s.r), sr = Math.sin(s.r), ax = wx * s.k, ay = wy * s.k, bx = ax * cr - ay * sr, by = ax * sr + ay * cr, ex = hx * cr - hy * sr, ey = hx * sr + hy * cr;
    c.globalAlpha = Math.min(1, s.a); c.setTransform(bx / vb / f * S, by / vb / f * S, ex / vh / f * S, ey / vh / f * S, (fx - bx / 2 - ex) * S, (fy - by / 2 - ey) * S); c.drawImage(v.d, vx * f, vy * f, vb * f, vh * f, 0, 0, vb * f, vh * f);
  };
  const teken = t => {
    if (!vellen) return; leeg = !K.o; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, doek.width, doek.height); c.globalAlpha = 1;
    for (let i = 1; i < lijst.length; i++) { const s = lijst[i]; let j = i - 1; while (j >= 0 && lijst[j].voet > s.voet) { lijst[j + 1] = lijst[j]; j--; } lijst[j + 1] = s; } /* wie loopt schuift op in de rij */
    for (const s of lijst) stuk(s, t);
  };
  addEventListener('resize', maat); maat();
  const warm = () => { if (!vellen || !leeg || !K) return; const a = alle.map(s => s.a), o = K.o; K.o = 1; alle.forEach(s => { s.a = 1; }); teken(0); alle.forEach((s, i) => { s.a = a[i]; }); K.o = o; teken(0); };
  return { doek, klaar, warm, kijk, punt, teken, alle, vlam, loopt };
};
