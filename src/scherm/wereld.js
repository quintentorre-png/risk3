/* WERELD · het spel op de getekende kaart De Wereld
   Vervangt de platte zeshoeken. Het bord zelf verandert nooit van kleur: van wie een gebied is zie je aan
   de stukken die er staan, net als op tafel. Dit bestand zet de 33 gebieden op hun plek op de tekening
   (omtrek, legers, bouwplekken) en tekent alles wat op het bord ligt. */
const WERELD = (() => {
  const V = WERELD_VELD, KLEUR = ['#4d92dd', '#e8455f', '#a263e0', '#f39a2c'], NAAM = ['Blauw', 'Rood', 'Paars', 'Oranje'];
  const STAD = { boer: 'boerderij', vest: 'vesting', toren: 'schutterstoren' };
  const ZEGEL = { kroon: 'hoofdstad', stad: 'steden', land: 'gebieden', holy1: 'holy', holy2: 'holy', hs1: 'tweede', hs2: 'tweede', graan: 'boerderijen', ring: 'rond' };
  /* de stukken hebben hun eigen kleuren; de namen van de spelers volgen die */
  NAAM.forEach((n, i) => { PN[i] = n; });
  /* de gebieden krijgen de omtrek en het midden van de tekening */
  V.forEach((v, i) => { T[i].d = v.d; T[i].l = ''; T[i].x = v.c[0]; T[i].y = v.c[1]; });
  /* waar de legers van een gebied staan */
  const legerPlek = f => { const v = V[f]; return f === 0 ? [672, 655] : v.t === 'Manabron' ? [v.nat[0] + 8, v.nat[1] + 66] : v.t === 'Boerderij' ? [v.c[0], v.c[1] + 48] : v.c; };
  const plekken = (PL, PC) => {
    KLEUR.forEach((k, i) => { PC[i] = k; });
    V.forEach((v, i) => { const l = legerPlek(i); T[i].c = [v.c]; PL[i] = { leg: l, s: v.sl || [], k: v.nat || l, vest: l, bron: v.nat || l }; });
    const k = document.getElementById('kaart'); if (k) k.setAttribute('viewBox', '0 0 1635 1090');
  };

  /* ---------- stukken ---------- */
  /* een leger: één figuur in de kleur van de speler (te paard vanaf 5), met het aantal op een schildje */
  const leger = (n, p, klein) => {
    const k = p < 0 ? 'b' : p, ruiter = n >= 5 && !klein, [w, h] = ruiter ? [86, 90] : klein ? [38, 52] : [57, 78];
    const beeld = `<image href="assets/stuk/${ruiter ? 'ruiter' : 'leger'}${k}.webp" x="${-w / 2}" y="${-h + 8}" width="${w}" height="${h}"/>`;
    if (klein) return beeld;
    return `<ellipse cx="0" cy="6" rx="${w * .42}" ry="9" fill="#18121e" opacity=".35"/>${beeld}<g transform="translate(${ruiter ? 30 : 22} -6)"><circle r="19" fill="#18121e" stroke="${p < 0 ? '#b9b3bf' : KLEUR[p]}" stroke-width="4"/><text class="w-n" y="10" font-size="${n > 9 ? 25 : 29}" fill="#fff">${n}</text></g>`;
  };
  const stad = soort => `<image href="assets/stad/${STAD[soort] || 'vesting'}.webp" x="-44" y="-108" width="88" height="121.6"/>`;
  const zon = `<circle r="22" fill="#18121e" stroke="#ecc43e" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0-26L4-38L-4-38Z" fill="#ecc43e"/>`).join('')}<circle cx="-7" cy="-4" r="3" fill="#ecc43e"/><circle cx="7" cy="-4" r="3" fill="#ecc43e"/><path d="M-8 9Q0 3 8 9" stroke="#ecc43e" stroke-width="2.5" fill="none"/>`;
  const bomPlek = f => { const [x, y] = legerPlek(f); return [x - 46, y - 78]; };

  /* animaties mogen een leger of een stad even uit beeld houden tot ze hem zelf hebben laten zien */
  const weg = { leger: new Set(), stad: new Set() };
  const verberg = (soort, sleutel, aan) => { weg[soort][aan ? 'add' : 'delete'](String(sleutel)); const e = document.getElementById(`w-${soort}-${sleutel}`); if (e) e.style.display = aan ? 'none' : ''; };
  const toonAlles = () => { for (const s in weg) { for (const k of weg[s]) { const e = document.getElementById(`w-${s}-${k}`); if (e) e.style.display = ''; } weg[s].clear(); } };

  /* ---------- tekenen ---------- */
  const lagen = k => {
    if (k.querySelector('#w-dyn')) return;
    k.setAttribute('viewBox', typeof BORD !== 'undefined' ? BORD.vbTekst() : '0 0 1635 1090');
    k.innerHTML = `<image href="assets/bord/kaart.webp" width="1635" height="1090"/><g id="w-molens" pointer-events="none">${molens(WERELD_LEVEN)}</g><g class="leven" id="w-leven">${leven(WERELD_LEVEN)}</g><g id="w-dyn"></g>`;
  };
  const pijl = (a, b, kleur, rand, dik) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], s = [a[0] + u[0] * 34, a[1] + u[1] * 34], e = [b[0] - u[0] * 52, b[1] - u[1] * 52], lijn = `M${s}L${e}`, punt = `M${e[0] + u[0] * 22} ${e[1] + u[1] * 22}L${e[0] - u[1] * 17} ${e[1] + u[0] * 17}L${e[0] + u[1] * 17} ${e[1] - u[0] * 17}Z`;
    return `<path d="${lijn}" stroke="${rand}" stroke-width="${dik + 8}" stroke-linecap="round"/><path d="${lijn}" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round"/><path d="${punt}" fill="${kleur}" stroke="${rand}" stroke-width="4" stroke-linejoin="round"/>`; };
  const teken = () => {
    const k = document.getElementById('kaart'); lagen(k);
    const op = new Set(opties()), g = S.g, bezig = op.size > 0, z = openZ(S).includes(ui.zegel) ? zegel(S, ui.zegel)[4] : null;
    const kies1 = [ui.van, ui.naar, ui.f].filter(x => x !== undefined);
    const rand = (f, kl, w = 7) => `<path d="${T[f].d}" fill="none" stroke="#18121e" stroke-width="${w + 5}" stroke-linejoin="round" opacity=".55"/><path d="${T[f].d}" fill="none" stroke="${kl}" stroke-width="${w}" stroke-linejoin="round"/>`;
    let q = '';
    /* de gebieden zelf: onzichtbaar, alleen om aan te tikken; wat nu niet kan wordt donkerder */
    q += T.map((t, i) => { const dim = bezig && !op.has(i) && !kies1.includes(i) || z && !z.includes(i) && !bezig && z.length; return `<path data-i="${i}" d="${t.d}" fill="${dim ? '#0f1524' : '#fff'}" fill-opacity="${dim ? .5 : 0}" ${op.has(i) ? `class="w-kan kan" tabindex="0" role="button" aria-label="${naam(i)}"` : ''}/>`; }).join('');
    q += '<g pointer-events="none">';
    if (z && z.length) z.forEach(f => q += rand(f, '#7ff0dc', 9)); if (bezig && op.size < 30) op.forEach(f => q += rand(f, '#fff', 6)); kies1.forEach(f => q += rand(f, '#ecc43e', 11)); if (S.knal != null) q += rand(S.knal, '#ff7a4d', 13);
    if (g) q += rand(g.van, '#fff', 8) + rand(g.naar, '#ff7a4d', 11);
    for (const f in S.pijl) q += pijl(legerPlek(+f), legerPlek(S.pijl[f]), '#c2281a', '#fff', 8);
    const lijn = g ? [g.van, g.naar] : ui.van !== undefined && ui.naar !== undefined ? [ui.van, ui.naar] : null;
    if (lijn && !g) q += pijl(legerPlek(lijn[0]), legerPlek(lijn[1]), '#ecc43e', '#18121e', 9);
    if (POL) q += praatKaart(rand);
    /* steden, legers en oordelen, van boven naar beneden zodat wat vooraan staat ook vooraan ligt */
    const ding = [];
    T.forEach((t, i) => {
      S.c[i].forEach((c, j) => { const p = V[i].sl[j]; if (p) ding.push([p[1], `<g id="w-stad-${i}-${j}" transform="translate(${p[0]} ${p[1] + 14})" ${weg.stad.has(i + '-' + j) ? 'style="display:none"' : ''}>${stad(c)}</g>`]); });
      const [x, y] = legerPlek(i);
      if (S.a[i]) ding.push([y, `<g id="w-leger-${i}" transform="translate(${x} ${y})" ${weg.leger.has(String(i)) ? 'style="display:none"' : ''}>${leger(S.a[i], S.o[i])}</g>`]);
      if (S.bom.some(b => b.f === i)) { const b = bomPlek(i); ding.push([y + 1, `<g transform="translate(${b[0]} ${b[1]})">${zon}</g>`]); }
    });
    for (const f of S.z.hs) { const [x, y] = legerPlek(f); ding.push([y - 1, `<g transform="translate(${x - 44} ${y - 30}) scale(1.3)">${kroon(0, 0, 1, '#ecc43e')}</g>`]); }
    q += ding.sort((a, b) => a[0] - b[0]).map(d => d[1]).join('');
    /* de zegels van dit potje op hun cirkels rechts, met het stuk van de eigenaar ernaast */
    if (S.zs && S.open) S.zs.forEach((kz, i) => { const [x, y] = WERELD_LEVEN.zeg[i], open = i < S.open, h = open ? S.h[kz] : -1;
      q += `<image href="assets/zegel/${open ? ZEGEL[kz] : 'achter'}.webp" x="${x - 68}" y="${y - 68}" width="136" height="136" ${open ? '' : 'opacity=".8"'}/>`;
      if (h >= 0) q += `<g transform="translate(${x + 104} ${y + 22})">${leger(1, h, true)}</g>`; });
    /* het licht schuift mee (o-dagnacht): van ochtend in ronde 1 tot rood avondlicht in de laatste ronde (b-slot) */
    const licht = [null, null, ['#fff0c8', .12], ['#ffe2a8', .18], ['#ffd08a', .24], ['#ffb877', .3], ['#ff9a6a', .36], ['#d9584a', .5]][Math.min(7, S.rd || 0)];
    k.querySelector('#w-dyn').innerHTML = q + '</g>' + (licht ? `<rect x="-60" y="-60" width="1755" height="1210" fill="${licht[0]}" opacity="${licht[1]}" style="mix-blend-mode:multiply" pointer-events="none"/>` : '');
  };

  /* het beginscherm laat de tekening zien in plaats van de platte kaart */
  addEventListener('load', () => {
    const b = document.getElementById('bk'); if (!b) return;
    const zet = () => { if (b.firstElementChild && b.firstElementChild.tagName === 'image') return; b.setAttribute('viewBox', '0 0 1635 1090'); b.innerHTML = '<image href="assets/bord/kaart.webp" width="1635" height="1090"/>'; };
    new MutationObserver(zet).observe(b, { childList: true }); zet();
  });

  return { aan: true, plekken, teken, leger, stad, zon, bomPlek, legerPlek, verberg, toonAlles, KLEUR };
})();
