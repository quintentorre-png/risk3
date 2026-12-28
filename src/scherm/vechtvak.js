/* VECHTVAK · het vel als je aanvalt, en de camera die meekijkt.
   Kies je met welk leger en dan wie je aanvalt, dan ligt het vel op een plek waar niets ligt dat je kunt aantikken. Heb je gekozen, dan vliegt de camera naar het gevecht en
   ligt het vel er groot naast (Q, 28-12 21:06 UTC: "1,5x zo groot en in de buurt van de fight"; 21:08: "meer gebruik maken van de camera").
   Het vel ligt nooit over de twee legers. LEGERBLAD vraagt stijl(hoogte) als het vel gevuld is, REGIE vraagt camera() bij elke tekening.
   Elk ander vel dat na een klik komt, ligt met bij() naast het aangeklikte gebied.
   Alleen op het speelscherm met de kaartrand. */
const VECHTVAK = (() => {
  const GROOT = 1.5, B = 390;
  const scherm_ = () => KAARTRAND.aan() && typeof S !== 'undefined' && !!S && !S.einde && !['tv', 'telefoon', 'half'].some(k => document.body.classList.contains(k));
  const aan = () => scherm_() && !!S.vraag && S.vraag.t === 'aanval', gekozen = () => ui.naar !== undefined && ui.van !== undefined;

  /* ---------- de camera ---------- */
  /* welk stuk van het bord vult het scherm: [x, y, zoom], of niets. Het gevecht komt iets naast het midden, dan is er plek voor het vel */
  const kijk = (l, opzij, hoogst) => {
    const H = BORD.thuisVb(), x = l.map(p => p[0]), y = l.map(p => p[1]), x0 = Math.min(...x) - 80, x1 = Math.max(...x) + 90, y0 = Math.min(...y) - 95, y1 = Math.max(...y) + 40;
    const z = Math.max(1, Math.min(hoogst, H.w * (opzij ? .5 : .8) / (x1 - x0), H.h * .78 / (y1 - y0))), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; if (z < 1.12) return null;
    return [mx + (opzij ? (mx < H.x + H.w / 2 ? 1 : -1) * H.w / z * .18 : 0), my, z];
  };
  const paar = (van, naar) => [WERELD.legerPlek(van), WERELD.legerPlek(naar)];
  const camera = () => {
    if (!scherm_() || ui.praat || S.pol && S.pol.wacht) return null; const g = S.g, v = S.vraag;
    if (g) return SLAGVELD.kijkt(g.p, g.v) && !(v && v.t === 'loop') ? kijk(paar(g.van, g.naar), false, 1.7) : null;
    if (!LEGERBLAD.mag() || v.t !== 'aanval') return null;
    if (gekozen()) return kijk(paar(ui.van, ui.naar), true, 1.7);
    const van = LEGERBLAD.vanAanval(), l = LEGERBLAD.nuAanval();   // eerst al je legers; is er een leger gekozen, dan dat gebied met zijn buren
    return van === undefined ? kijk(l.map(WERELD.legerPlek), false, 1.6) : kijk([van, ...l].map(WERELD.legerPlek), true, 1.6);
  };

  /* ---------- waar het vel ligt ---------- */
  /* wat een vak bedekt van een ander vak, in pixels */
  const dek = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  /* de poppetjes van een gebied, op de plek waar ze straks staan als de camera er is */
  const om = p => { const q = BORD.straks(p), m = q.m; return [q.x - 74 * m, q.y - 84 * m, q.x + 86 * m, q.y + 26 * m]; };
  const rond = f => { const e = document.querySelector(`#kaart [data-i="${f}"]`), L = e.getTotalLength(); return Array.from({ length: 24 }, (_, i) => { const q = e.getPointAtLength(L * i / 24); return BORD.straks([q.x, q.y]); }); };
  /* nooit: vakken die vrij moeten blijven; liever: [vak, hoe erg]; punten: randen die je graag wilt blijven zien; M: waar het vel dichtbij hoort */
  const zoek = (t, b, h, nooit, liever, punten, M, rand = 130) => {
    const u = TAFEL.schaal(), R = 18 * u; let best = null;
    for (const e of document.querySelectorAll('.z-speler,#hand,#kr-tablet,#menu')) { const r = e.getBoundingClientRect(); if (r.width) liever.push([[r.left, r.top, r.right, r.bottom], .25]); }
    for (let i = 0; i <= 48; i++) for (let j = 0; j <= 27; j++) {
      const x = t.left + R + (t.width - b - 2 * R) * i / 48, y = t.top + R + (t.height - h - 2 * R) * j / 27, v = [x, y, x + b, y + h];
      const ver = Math.hypot(Math.max(x - M.x, 0, M.x - x - b), Math.max(y - M.y, 0, M.y - y - h)), scheef = Math.hypot(x + b / 2 - M.x, y + h / 2 - M.y);
      const straf = nooit.reduce((n, r) => n + dek(v, r), 0) * 9 + liever.reduce((n, [r, k]) => n + dek(v, r) * k, 0) + punten.filter(q => q.x > x && q.x < x + b && q.y > y && q.y < y + h).length * rand * u * u + (ver * 4 + scheef * .6) * u * 10;
      if (!best || straf < best[0]) best = [straf, x, y];
    }
    return best;
  };
  const vlak = () => { const r = document.getElementById('tafel').getBoundingClientRect(), t = { left: Math.max(0, r.left), top: Math.max(0, r.top) }; t.width = Math.min(innerWidth, r.right) - t.left; t.height = Math.min(innerHeight, r.bottom) - t.top; return t; };
  const css = (p, s) => `left:${p[1]}px;top:${p[2]}px;width:${B}px;transform-origin:0 0;transform:scale(${s})`;
  /* h = hoe hoog het vel is in zijn eigen maten; schaal = de gewone schaal van het vel; ook = gebieden die je nog kunt aantikken */
  const stijl = (h, schaal, ook) => {
    const t = vlak();
    const s = Math.min(schaal * (gekozen() ? GROOT : 1.2), t.height * .94 / h); let p;
    if (gekozen()) { const o = REGIE.opstelling(ui.van, ui.naar), n = WERELD.legerPlek(ui.naar), M = BORD.straks([(n[0] + o.leger[0]) / 2, (n[1] + o.leger[1]) / 2 - 30]);
      p = zoek(t, B * s, h * s, [...paar(ui.van, ui.naar), o.leger].map(om), ook.map(f => [om(WERELD.legerPlek(f)), .8]), rond(ui.naar), M); }
    else { const van = LEGERBLAD.vanAanval(), l = van === undefined ? ook : [van, ...ook];   // is er een leger gekozen, dan ligt het vel daar in de buurt
      p = zoek(t, B * s, h * s, l.map(f => om(WERELD.legerPlek(f))), [], l.flatMap(rond), van === undefined ? { x: t.left + t.width / 2, y: t.top + t.height / 2 } : BORD.straks(WERELD.legerPlek(van))); }
    return css(p, s);
  };
  /* elk ander vel: naast gebied f, waar je net klikte. Nooit over f of vrij, liever niet over wat je nog kunt aantikken (Q, 28-12 22:39 UTC) */
  const bij = (h, schaal, f, vrij, ook) => { const t = vlak(), s = Math.min(schaal * 1.2, t.height * .94 / h), p = zoek(t, B * s, h * s, [f, ...vrij].map(g => om(WERELD.legerPlek(g))), ook.map(g => [om(WERELD.legerPlek(g)), .8]), [f, ...vrij].flatMap(rond), BORD.straks(WERELD.legerPlek(f)), 900); return css(p, s); };
  return { aan, camera, stijl, bij };
})();
