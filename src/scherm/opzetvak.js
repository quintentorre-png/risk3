/* OPZETVAK · tijdens de opzet ligt het blad waarop staat wat je neerzet (legerblad.js) als een klein scherp vak op een vrije plek van het bord,
   dicht bij jouw kaart en nooit over een van jouw landen (opzet-inkt-3, goedgekeurd door Q 28-12 19:29 UTC). De plek blijft de hele opzet gelijk. */
const OPZETVAK = (() => {
  const B = 390, H = 372; let sleutel = '', plek = null;   // zo groot is het vak op zijn hoogst, in blad-maten
  const aan = () => KAARTRAND.aan() && !!S && !S.rd && !!S.vraag && (S.vraag.t === 'opzet' || S.vraag.t === 'bouw' && !!S.vraag.opzet);
  const zoek = (t, b, h, mijn) => {
    const punt = [], vast = [...document.querySelectorAll('.z-speler,#kr-tablet,#menu')].map(e => e.getBoundingClientRect()).filter(r => r.width), k = document.querySelector(`.z-speler[data-p="${scherm}"]`), e = k ? k.getBoundingClientRect() : { left: t.left, top: t.bottom, width: 0, height: 0 }, ex = e.left + e.width / 2, ey = e.top + e.height / 2;
    T.forEach((_, f) => { const m = mijn.includes(f), pad = document.querySelector(`#kaart [data-i="${f}"]`), [x, y] = WERELD.legerPlek(f); for (const [a, c] of [[0, -20], [-45, -20], [45, -20], [0, -70], [0, 10]]) { const q = SC.sch([x + a, y + c]); punt.push([q.x, q.y, m ? 60 : 5]); }
      if (m && pad && pad.getTotalLength) { const L = pad.getTotalLength(), M = pad.getScreenCTM(); for (let i = 0; i < 24; i++) { const q = pad.getPointAtLength(L * i / 24).matrixTransform(M); punt.push([q.x, q.y, 20]); } } });
    let best = null; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 14; j++) { const x = t.left + 8 + (t.width - b - 16) * i / 24, y = t.top + 8 + (t.height - h - 16) * j / 14;
      const over = vast.reduce((n, r) => n + Math.max(0, Math.min(r.right + 6, x + b) - Math.max(r.left - 6, x)) * Math.max(0, Math.min(r.bottom + 6, y + h) - Math.max(r.top - 6, y)), 0), s = over * 5 + punt.reduce((n, [px, py, w]) => n + (px > x - 14 && px < x + b + 14 && py > y - 10 && py < y + h + 24 ? w : 0), 0) + Math.hypot(x + b / 2 - ex, y + h / 2 - ey) / t.width * 12;
      if (!best || s < best[0]) best = [s, x, y]; }
    return best;
  };
  /* de stijl van het blad: linksboven op de gevonden plek */
  const stijl = () => {
    const r = document.getElementById('tafel').getBoundingClientRect(), t = { left: Math.max(0, r.left), top: Math.max(0, r.top), width: Math.min(innerWidth, r.right) - Math.max(0, r.left), height: Math.min(innerHeight, r.bottom) - Math.max(0, r.top) }; t.bottom = t.top + t.height; if (!t.width) return null;
    const mijn = S.o.flatMap((q, f) => q === scherm ? [f] : []), s = Math.max(t.height * .46, 200) / B, sl = [S.zaad, scherm, Math.round(t.width), Math.round(t.height), Math.round(t.left)].join();
    if (sl !== sleutel) { sleutel = sl; plek = zoek(t, B * s, H * s, mijn); }
    return `left:${plek[1]}px;top:${plek[2]}px;width:${B}px;transform-origin:0 0;transform:scale(${s})`;
  };
  const STEDEN = [['boerderij', 'boer', 'Boerderij'], ['vesting', 'vest', 'Vesting'], ['schutterstoren', 'toren', 'Schutterstoren']];
  const wat = {
    opzet: v => ({ kop: `Zet er ${v.groepen[0]} neer`, zin: `Daarna ${[...v.groepen.slice(1), 'een stad'].join(', ').replace(/, ([^,]+)$/, ' en $1')}` }),
    /* de stad is de vijfde keuze: kies hem en tik waar hij komt, of andersom */
    bouw: () => ({ kop: 'Kies en plaats een stad', zin: ui.stad ? 'Tik op een van je gebieden' : ui.f !== undefined ? `Voor ${naam(ui.f)}` : 'Tik daarna op je gebied', html: `<div class="oz-steden">${STEDEN.map(([b, s, n]) => `<button type="button" data-k="kiesstad" data-s="${s}" aria-pressed="${ui.stad === s}"><img src="assets/stad/${b}.webp" alt=""><b>${n}</b></button>`).join('')}</div>` }) };
  return { aan, stijl, wat };
})();
