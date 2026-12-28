/* LANDDOEK · alles wat in het landschap overeind staat, op één doek (Q, 28-12: de overgang haperde heftig)
   Eerst was elk huis, elke berg en elk leger een eigen laag van de browser: ruim 250 lagen die op hetzelfde moment ontstonden. Nu rekent dit bestand zelf uit
   waar een stuk staat, met dezelfde camera als het bord eronder (landschap.js), en tekent het van achter naar voren.
     stukken, karton, leger(p)   losse waarden die gsap beweegt: hoek (0 = plat, -60 = overeind), yp (deel van zijn hoogte omlaag), z (hoogte boven het land), dy, a (zichtbaar)
     volk                        ruiters die erbij komen; zelfde waarden, met een eigen plaatje
     mist                        [y op het bord, breedte van de tekening, snelheid]
     teken(camera)               camera = { W, H, u, P, ty, kantel, draai, s, x, y, o, t, mx }, zie landschap.js
     warm(camera)                   zet alle tekeningen klaar, zodat het eerste beeld van de overgang niets meer hoeft te laden */
const LANDDOEK = (klein, mist) => {
  const doek = document.createElement('canvas'), c = doek.getContext('2d'), G = Math.PI / 180, SCH = LANDVEL[2]; doek.className = 'l-staand';
  const alle = LANDSTUK.filter(s => !klein || s[2] * s[3] > 2000).map(([x, y, b, h, vx, vy, g = 1, wie]) => ({ x, y, b, h, vx, vy, sb: b / g * SCH, sh: h / g * SCH, wie, voet: y + h, hoek: 0, yp: 0, z: 0, dy: 0, a: wie === undefined ? 1 : 0 }));
  const volk = []; let vellen = null, wolk = null;
  const maak = (b, h, f) => { const d = document.createElement('canvas'); d.width = Math.round(b); d.height = Math.round(h); f(d.getContext('2d'), d.width, d.height); return d; };
  const laad = n => new Promise((goed, fout) => { const i = new Image(); i.onload = () => i.decode().then(() => goed(i), fout); i.onerror = fout; i.src = n; });   // eerst binnen, dan pas uitpakken: in het animatielab krijgt een beeld zijn bron pas even later
  /* het vel op hele en halve grootte (verre stukken zijn klein), en in bruin: de kartonnen rand onder legers en gebouwen */
  const klaar = Promise.all([laad('assets/bord/rechtop.webp'), laad('assets/titel/bank.webp')]).then(([vel, bank]) => {
    const [B, H] = LANDVEL, op = f => { const beeld = maak(B * f, H * f, (k, b, h) => { k.imageSmoothingQuality = 'high'; k.drawImage(vel, 0, 0, b, h); }); return { f, beeld, bruin: maak(B * f, H * f, (k, b, h) => { k.drawImage(beeld, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#5b3d28'; k.fillRect(0, 0, b, h); }) }; };
    vellen = [op(1), op(.5)];
    /* een wolkenbank: het bovenste stuk van de tekening, twee keer over elkaar zodat hij dicht genoeg is. Hij loopt twee puntjes door, dan sluiten ze op elkaar aan */
    wolk = maak(770, 316, (k, b, h) => { const br = b - 2, ho = br * bank.naturalHeight / bank.naturalWidth; k.imageSmoothingQuality = 'high'; for (const x of [0, br, 0, br]) k.drawImage(bank, x, 0, br, ho); });
  }).catch(() => {});

  /* de camera: van een plek op het bord (en z erboven) naar een punt op het doek */
  let K = null, sa = 0, ca = 1, sd = 0, cd = 1, qx = 0, qy = 0;
  const zet = k => { K = k; sa = Math.sin(k.kantel * G); ca = Math.cos(k.kantel * G); sd = Math.sin(k.draai * G); cd = Math.cos(k.draai * G); };
  const punt = (x, y, z) => {
    const X = (x - LANDBORD.maat[0] / 2) * K.u * K.s + K.x, Y = (y - LANDBORD.maat[1] / 2) * K.u * K.s + K.y, a = X * cd - Y * sd, b = X * sd + Y * cd, m = K.H * .34, f = K.P / (K.P - b * sa - z * ca);
    qx = K.W / 2 + a * f; qy = K.H / 2 + m + (b * ca - z * sa + K.ty - m) * f;
  };
  /* een rechtop staande plaat: voet op (x..x+b, y), onder een hoek. Geeft de plek waar hij getekend moet worden, of niets als hij buiten beeld valt */
  const M = [0, 0, 0, 0, 0, 0];
  const plaat = (x, y, b, h, hoek, z) => {
    const ty = y - h * Math.cos(hoek * G), tz = z - h * K.u * Math.sin(hoek * G);
    punt(x, y, z); const ax = qx, ay = qy; punt(x + b, y, z); const bx = qx, by = qy; punt(x, ty, tz); const cx = qx, cy = qy; punt(x + b, ty, tz);
    const wx = (bx - ax + qx - cx) / 2, wy = (by - ay + qy - cy) / 2, tx = (cx + qx) / 2, tyy = (cy + qy) / 2; M[0] = wx; M[1] = wy; M[2] = (ax + bx) / 2 - tx; M[3] = (ay + by) / 2 - tyy; M[4] = tx - wx / 2; M[5] = tyy - wy / 2;
    return Math.max(ax, bx, cx, qx) > 0 && Math.min(ax, bx, cx, qx) < K.W && Math.max(ay, cy) > 0 && Math.min(ay, cy) < K.H;
  };
  const druk = (beeld, sx, sy, sb, sh, S, dx = 0, dy = 0) => { c.setTransform(M[0] / sb * S, M[1] / sb * S, M[2] / sh * S, M[3] / sh * S, (M[4] + M[0] * dx + M[2] * dy) * S, (M[5] + M[1] * dx + M[3] * dy) * S); c.drawImage(beeld, sx, sy, sb, sh, 0, 0, sb, sh); };

  let lijst = [], leeg = true, scherp = 1;
  const schik = () => { lijst = [...alle, ...volk, ...mist.map(([y, b, v]) => ({ mist: b, v, voet: y }))].sort((a, b) => a.voet - b.voet); }; schik();
  const maat = () => { scherp = Math.min(2, devicePixelRatio || 1); const p = innerWidth * innerHeight; if (p * scherp * scherp > 5e6) scherp = Math.max(1, Math.sqrt(5e6 / p)); const w = Math.round(innerWidth * scherp), h = Math.round(innerHeight * scherp); if (doek.width !== w || doek.height !== h) { doek.width = w; doek.height = h; } };
  const teken = k => {
    if (!k.o || !vellen) { if (!leeg) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, doek.width, doek.height); leeg = true; } return; }
    if (leeg) maat(); leeg = false; zet(k); const S = scherp; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, doek.width, doek.height);
    for (const s of lijst) {
      if (s.mist) { /* de wolkenzee schuift langzaam langs; zolang de camera kantelt komt hij van opzij aandrijven */
        const b = s.mist, w = ((k.t * s.v + k.mx * 8 + (1 - k.o) * (s.v > 0 ? -900 : 900)) % b + b) % b - b, hoek = -60 * Math.min(1, k.o * 1.2); c.globalAlpha = 1;
        for (let x = -430 + w; x < 2970; x += b) if (plaat(x, s.voet, b * 770 / 768, b * .41, hoek, 0)) druk(wolk, 0, 0, 770, 316, S); continue;
      }
      if (s.a <= 0 || !plaat(s.x, s.voet + s.dy / k.u + s.yp * s.h, s.b, s.h, s.hoek, s.z)) continue; c.globalAlpha = Math.min(1, s.a);
      if (s.beeld) { if (s.beeld.naturalWidth) druk(s.beeld, 0, 0, s.beeld.naturalWidth, s.beeld.naturalHeight, S); continue; }
      const v = vellen[Math.hypot(M[0], M[1]) * S < s.sb * .55 ? 1 : 0], f = v.f;
      if (s.wie !== undefined) druk(v.bruin, s.vx * f, s.vy * f, s.sb * f, s.sh * f, S, 1.5 / (s.b * k.u), 1 / (s.h * k.u));
      druk(v.beeld, s.vx * f, s.vy * f, s.sb * f, s.sh * f, S);
    }
  };
  addEventListener('resize', maat); maat();
  /* één keer alles tekenen terwijl het doek nog niet te zien is: dan staan de plaatjes al in het geheugen van de videokaart */
  const warm = camera => klaar.then(() => { if (!vellen || !leeg) return; const k = { ...camera(), o: 1, kantel: 60 }; const oud = alle.map(s => s.a); alle.forEach(s => { s.a = 1; }); teken(k); alle.forEach((s, i) => s.a = oud[i]); teken({ o: 0 }); });
  return { doek, klaar, warm, teken, schik, volk, stukken: alle.filter(s => s.wie === undefined), karton: alle.filter(s => s.wie !== undefined), leger: p => alle.filter(s => s.wie === p) };
};
