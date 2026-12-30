/* DE VROUW · de poppetjes sluiten een grens af (Q, 30-12: zoveel stukken als er op de grens passen, geen stofwolk). Alles is stijf karton: het wordt gedragen, neergezet,
   het klapt plat of het wordt van het bord geschopt. Het rekt niet uit. Het bord tekent de stukken zelf (MUUR); hier staat alleen wat er beweegt.
   muur-zet   een poppetje draagt een doornhaag boven zijn hoofd naar de grens en zet hem neer, een ander brengt een stuk witte muur.
              Elk poppetje loopt hooguit twee keer; is het leger te klein, dan klappen de laatste stukken omhoog naast het stuk dat er al staat.
   muur-weg   aan het einde van de ronde krijgt elke doornhaag een duwtje. Hij klapt achterover en ligt plat.
   Het Oordeel schopt alle stukken om het gebied van het bord, ook de witte (oordeel.js roept MUURSPEL.schop aan). */
const MUURSPEL = (() => {
  const deel = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), zacht = u => u * u * (3 - 2 * u), R = n => n.toFixed(2), TIL = 58;
  /* de losse stukken van een grens, tussen de legers en gebouwen */
  const maak = (ctx, m) => MUUR.plekken(m).map((q, i) => { const g = DIEPTE.maak(MUUR.stuk(m, q), q.y); if (!g) return null; g.setAttribute('transform', `translate(${q.x} ${q.y})`); if (ctx) ctx.tmp(g); return { g, q, m, i, op: g.querySelector('.op'), sch: g.querySelector('.sch') }; }).filter(Boolean);
  /* h: x en y over de tafel, z omhoog, r gekanteld, sy = 1 rechtop en 0 plat, a zichtbaar */
  const pas = (s, h) => { const { x = 0, y = 0, z = 0, r = 0, sx = 1, sy = 1, a = 1 } = h; s.g.setAttribute('transform', `translate(${R(s.q.x + x)} ${R(s.q.y + y)})`); DIEPTE.zet(s.g, s.q.y + y + (h.voor ? 40 : 0)); s.op.setAttribute('transform', `translate(0 ${R(-z)}) rotate(${R(r)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`); s.g.style.display = a > 0 ? '' : 'none'; s.op.style.opacity = a; s.sch.style.opacity = h.sch == null ? Math.max(0, 1 - z / 90) : h.sch; };
  const wiebel = (v, k = 5) => v > 0 && v < .8 ? Math.sin(v * 22) * k * Math.exp(-v * 5.5) : 0;
  /* van het bord geschopt, weg van het punt waar het zwaard inslaat */
  const schop = (l, van, tl, t) => l.forEach((s, i) => { const h = Math.atan2(s.q.y - van[1], s.q.x - van[0] || 1), kx = Math.cos(h), o = { u: 0 }, kant = kx < 0 ? -1 : 1;
    tl.to(o, { u: 1, duration: 1.05, ease: 'none', onUpdate: () => { const u = o.u; pas(s, { x: (kx * 330 + kant * 70) * u, y: Math.sin(h) * 130 * u, z: 420 * u * (1 - u) + 14 * Math.sin(u * 3), r: kant * 520 * u, a: u > .82 ? (1 - u) / .18 : 1, sch: .5 * (1 - u), voor: 1 }); } }, t + i * Math.min(.05, .3 / l.length)); });
  /* wie helpt er? losse poppetjes eerst, wie het dichtst bij de grens staat. Is er niemand, dan komt het stuk vanzelf naar beneden */
  const helpers = (f, l, ctx, rondes = 2) => { const alle = S && S.a[f] || ctx && ctx.O && ctx.O.a[f] ? LEGER.stukken(f, ctx && ctx.los(f)) : [], bezet = new Map();
    l.forEach(s => { s.wie = alle.map(p => ({ p, ver: Math.hypot(p.plek[0] - s.q.x, p.plek[1] - s.q.y) + (p.ruiter ? 200 : 0) + (bezet.get(p) || 0) * 900 })).filter(x => (bezet.get(x.p) || 0) < rondes).sort((a, b) => a.ver - b.ver).slice(0, 1).map((x, j, a) => { const k = bezet.get(x.p) || 0; bezet.set(x.p, k + 1); return { p: x.p, beurt: k, kant: a.length > 1 ? (j ? 1 : -1) : 0 }; }); if (s.wie.length > 1 && s.wie[0].p.plek[0] > s.wie[1].p.plek[0]) s.wie.forEach(w => { w.kant *= -1; }); s.na = Math.max(0, ...s.wie.map(w => w.beurt)); });
    return alle; };
  return { deel, zacht, TIL, maak, pas, wiebel, schop, helpers };
})();
(() => {
  const { deel, zacht, TIL, maak, pas, wiebel, helpers } = MUURSPEL;
  const PAK = .34, LOOP = 1.02, NEER = 1.2, TERUG = 1.75, EEN = 1.35 /* zo lang is een poppetje bezig voor het aan een volgende begint */;
  ANI.scene('muur-zet', { titel: 'De Vrouw: poppetjes zetten de grenzen dicht', code: 'k-muur', versies: {
    A(e) {
      const tl = gsap.timeline(), [x, y] = BORD.plek(e.f), k = { t: 0 }; let l = null, alle = [], tot = 0;
      const begin = () => { if (l) return; l = [...e.muren].sort((a, b) => a.vast - b.vast).flatMap(m => maak(e.ctx, m)); alle = helpers(e.f, l, e.ctx); const stap = Math.min(.34, 2 / l.length); l.forEach((s, i) => { s.t0 = .5 + i * stap; });
        /* een poppetje draagt één stuk tegelijk */
        l.forEach((s, i) => l.slice(0, i).forEach(v => { if (v.wie.some(a => s.wie.some(b => a.p === b.p))) s.t0 = Math.max(s.t0, v.t0 + EEN); }));
        /* niemand over: het stuk klapt omhoog zodra zijn buur op dezelfde grens staat */
        l.forEach((s, i) => { if (s.wie.length || !alle.length) return; const buur = l.slice(0, i).filter(v => v.m === s.m).pop(); if (buur) s.t0 = buur.t0 + (buur.wie.length ? NEER + .04 : .14), s.klapt = 1; }); tot = Math.max(...l.map(s => s.t0)) + TERUG + .75; };
      const zet = () => { const t = k.t, H = new Map(); if (!l) return;
        for (const s of l) { const v = t - s.t0;
          if (v <= 0) { pas(s, { a: 0 }); continue; }
          if (s.klapt) { const u = deel(v, 0, .2); pas(s, { sy: Math.max(.06, Math.sin(u * Math.PI / 2)), r: wiebel(v - .2, 4), sch: u }); continue; }
          if (!s.wie.length) { const u = deel(v, .2, .62); pas(s, u < 1 ? { z: 300 * (1 - u * u), r: (1 - u) * -7, a: u > 0 ? 1 : 0, voor: 1 } : { r: wiebel(v - .62) }); continue; }
          const mx = s.wie.reduce((a, w) => a + w.p.plek[0], 0) / s.wie.length - s.q.x, my = s.wie.reduce((a, w) => a + w.p.plek[1], 0) / s.wie.length - s.q.y;
          const u = zacht(deel(v, PAK, LOOP)), neer = deel(v, LOOP, NEER), stap = u * (s.m.vast ? 4 : 5), hup = u > 0 && u < 1 ? Math.abs(Math.sin(stap * Math.PI)) : 0, leun = u > 0 && u < 1 ? (Math.floor(stap) % 2 ? 1 : -1) * hup : 0;
          /* het stuk klapt open boven hun hoofd, gaat mee op de pas, en wordt neergezet */
          const open = deel(v, 0, PAK);
          pas(s, neer < 1 ? { x: mx * (1 - u), y: my * (1 - u) + 6 * (1 - neer), z: (TIL + hup * 5 + Math.sin(Math.min(1, open) * Math.PI) * 10) * (1 - neer * neer), r: leun * 3, sx: Math.max(.06, Math.sin(open * Math.PI / 2)), voor: 1, sch: .5 * neer } : { r: wiebel(v - NEER, s.m.vast ? 3 : 6) });
          const weg = zacht(deel(v, NEER + .08, TERUG));
          for (const w of s.wie) { const doelx = s.q.x + w.kant * s.q.b * .3, d = { dx: 0, dy: 0, z: 0, r: 0 }, hx = w.kant * s.q.b * .3;
            /* eerst onder het stuk staan, dan samen lopen, en na het neerzetten met een sprong terug */
            const sx = s.q.x + mx + hx - w.p.plek[0], sy = s.q.y + my - w.p.plek[1], ex = doelx - w.p.plek[0], ey = s.q.y + 8 - w.p.plek[1], bij = zacht(deel(v, 0, PAK));
            d.dx = (sx * bij * (1 - u) + ex * u) * (1 - weg); d.dy = (sy * bij * (1 - u) + ey * u) * (1 - weg); d.z = hup * 5 + (weg > 0 && weg < 1 ? Math.sin(weg * Math.PI) * 24 : 0) + (bij > 0 && bij < 1 && w.kant ? Math.sin(bij * Math.PI) * 7 : 0); d.r = leun * .1;
            if (v > 0 && (v < TERUG)) H.set(w.p, d); } }
        /* wie niets draagt kijkt om, en aan het einde springt iedereen een keer */
        alle.forEach((p, i) => { let d = H.get(p) || null; const j = t - (tot - .62) - .04 * (i % 5); if (!d && j > 0 && j < .24) d = { z: Math.sin(j / .24 * Math.PI) * 17 }; p.pas(d); }); };
      tl.call(() => BORD.cam(x, y + 16, 1.85, .55), null, 0);
      begin(); if (!l.length) return tl; tl.to(k, { t: tot, duration: tot, ease: 'none', onUpdate: zet }, 0).call(() => { alle.forEach(p => p.pas(null)); l.forEach(s => pas(s, {})); BORD.camUit(.6); });
      l.forEach(s => pas(s, { a: 0 }));
      return tl;
    } } });
  ANI.scene('muur-weg', { titel: 'De Vrouw: aan het einde van de ronde klappen de doornen plat', code: 'k-muurweg', versies: {
    A(e) {
      const tl = gsap.timeline(), l = e.stukken || e.muren.flatMap(m => maak(e.ctx, m)), k = { t: 0 }, stap = Math.min(.16, .7 / l.length), tot = 1.25 + l.length * stap;
      return tl.to(k, { t: tot, duration: tot, ease: 'none', onUpdate: () => l.forEach((s, i) => { const v = k.t - .2 - i * stap, u = deel(v, .42, .78), w = deel(v, .78, 1.02);
        pas(s, u <= 0 ? { r: v > 0 ? Math.sin(v / .42 * Math.PI * 3) * 4 * deel(v, 0, .3) : 0 } : { sy: Math.max(.06, Math.cos(u * u * Math.PI / 2)), a: 1 - w, sch: 1 - u }); }) }).call(() => l.forEach(s => DIEPTE.weg(s.g)));
    } } });
})();
