/* DE OOGST · bij elke boerderij die iets opbrengt groeit een schoof. Hij schudt, er springen poppetjes uit en die lopen naar hun leger
   (st-oogst, goedgekeurd door Q 29-12). Het bord houdt zijn eigen kleur. Een oogst op tien boerderijen duurt niet veel langer dan op twee. */
(() => {
  const BREED = 84, HOOG = BREED * 186 / 139;
  /* de plek van de schoof: naast het leger, het liefst in het gebied zelf en niet over een gebouw of een ander leger */
  const papier = document.createElement('canvas').getContext('2d');
  const plek = f => {
    const [x, y] = BORD.plek(f), land = new Path2D(WERELD_VELD[f].d || T[f].d); let best = null;
    for (const dx of [104, -104, 78, -78, 132, -132]) for (const dy of [34, 12, 56]) {
      const a = x + dx, b = y + dy; let fout = (Math.abs(Math.abs(dx) - 104) + Math.abs(dy - 34)) / 100;
      if (!papier.isPointInPath(land, a, b)) fout += 3;
      for (const g of STAAN.GEBOUW) fout += STAAN.raakt(g, a, b, BREED * .4, HOOG * .8) * 4;
      S.a.forEach((n, k) => { if (n > 0 && k !== f) { const [p, q] = BORD.plek(k); if (Math.abs(p - a) < 80 && Math.abs(q - b) < 70) fout += 2; } });
      if (!best || fout < best[0]) best = [fout, a, b, Math.sign(dx)];
    }
    return best.slice(1);
  };
  ANI.scene('oogst', { titel: 'De Oogst', code: 'st-oogst', versies: {
    A(e) {
      const tl = gsap.timeline(), T0 = .9 /* eerst is de kaart weg */, stap = Math.min(.35, 1.4 / Math.max(1, e.velden.length - 1)), licht = NACHT.kan && NACHT.diep ? ` style="filter:brightness(${(1 - NACHT.diep * .7).toFixed(2)})"` : '';
      /* liggen de boerderijen dicht bij elkaar, dan komt het beeld iets dichterbij. Kijkt iemand mee, dan heeft de regie dat al gedaan */
      const l = e.velden.map(f => BORD.plek(f)), xs = l.map(q => q[0]), ys = l.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), th = BORD.thuisVb(), z = Math.min(1.8, th.w / (x1 - x0 + 460), th.h / (y1 - y0 + 420)); let zoom = false;
      if (z > 1.2) tl.call(() => { if (BORD.ingezoomd()) return; zoom = true; BORD.cam((x0 + x1) / 2, (y0 + y1) / 2 - 20, z, .7); }, null, .1);
      e.velden.forEach((f, i) => {
        const [x, y, kant] = plek(f), er = e.n[i] - e.n0[i], t = T0 + i * stap; let g = null;
        const h = { sx: .6, sy: 0, r: 0, x: 0 }, zet = () => { if (g) g.firstChild.setAttribute('transform', `translate(${h.x.toFixed(2)} 0) rotate(${h.r.toFixed(2)}) scale(${h.sx.toFixed(3)} ${h.sy.toFixed(3)})`); };
        tl.call(() => { g = DIEPTE.maak(`<g><ellipse rx="34" ry="8" fill="#18121e" opacity=".35"/><image href="assets/stuk/schoof.webp" x="${-BREED / 2}" y="${4 - HOOG}" width="${BREED}" height="${HOOG}"${licht}/></g>`, y); if (!g) return; g.setAttribute('transform', `translate(${x} ${y})`); e.ctx.tmp(g); zet(); }, null, t);
        const naar = (v, op) => tl.to(h, { ...v, onUpdate: zet }, t + op);
        naar({ sx: 1, sy: 1, duration: .8, ease: 'back.out(1.3)' }, .02); naar({ r: 5, duration: .26, ease: 'sine.inOut' }, .9); naar({ r: -5, duration: .26, ease: 'sine.inOut' }, 1.16); naar({ r: 0, duration: .18 }, 1.42);
        naar({ keyframes: [{ x: 4, duration: .05 }, { x: -4, duration: .06 }, { x: 4, duration: .06 }, { x: -3, duration: .06 }, { x: 0, duration: .05 }] }, 1.7);
        /* wie eruit springt loopt naar zijn leger. Zijn het er meer, dan komen ze kort na elkaar */
        for (let k = 0; k < er; k++) tl.call(() => e.ctx.erbij(f, [{ ruiter: 0, van: [x - kant * 10, y + 6] }], 'loop'), null, t + 1.98 + k * Math.min(.22, .7 / er));
        const uit = 2.1 + Math.min(.22 * er, .7); naar({ sx: .7, sy: 0, duration: .35, ease: 'power2.in' }, uit); tl.call(() => { if (g) DIEPTE.weg(g); g = null; }, null, t + uit + .36);
      });
      return tl.to({}, { duration: .7 }).call(() => { if (zoom) BORD.camUit(.7); });
    } } });
})();
