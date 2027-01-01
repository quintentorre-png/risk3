/* CIJFERS · hoe het potje ging, per speler, op het scherm van de winnaar (Q, 28-12 20:43: "met wat statistieken erbij").
   Telt niets zelf: de gebieden komen uit de stand, de rest uit het oorlogslog (ani/oorlogslog.js). Het hoogste getal van een rij is goud, bij verloren legers het laagste. */
const CIJFERS = (() => {
  const RIJEN = [['Punten', 'punten'], ['Gebieden', 'land'], ['Gebieden veroverd', 'veroverd'], ['Legers verslagen', 'verslagen'], ['Legers verloren', 'verloren'], ['Steden gebouwd', 'steden']];
  const html = S => { const L = OORLOGSLOG.nu; if (!S || !S.einde || !L || !L.begin || L.begin.rd > 1) return '';   // wie halverwege binnenkomt heeft geen eerlijke cijfers
    const c = OORLOGSLOG.cijfers(L).map((x, p) => ({ ...x, punten: punten(S, p), land: S.o.filter(q => q === p).length })), best = k => (k === 'verloren' ? Math.min : Math.max)(...c.map(x => x[k])), wint = p => p === S.einde.p ? ' class="wint"' : '';
    return `<table class="w-cijfers"><thead><tr><td></td>${c.map((_, p) => `<th scope="col"${wint(p)}><img src="assets/stuk/leger${p}.webp" alt="${PN[p]}"></th>`).join('')}</tr></thead><tbody>${RIJEN.map(([naam, k]) => `<tr><th scope="row">${naam}</th>${c.map((x, p) => `<td${wint(p)}>${x[k] === best(k) ? `<b>${komma(x[k])}</b>` : komma(x[k])}</td>`).join('')}</tr>`).join('')}</tbody></table>`; };
  return { html };
})();
