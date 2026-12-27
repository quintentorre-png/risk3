/* WERELD · het spel op de getekende kaart De Wereld
   Vervangt de platte zeshoeken. Het bord zelf verandert nooit van kleur: van wie een gebied is zie je aan
   de stukken die er staan, net als op tafel. Dit bestand zet de 33 gebieden op hun plek op de tekening
   (omtrek, legers, bouwplekken) en tekent alles wat op het bord ligt. */
const WERELD = (() => {
  const V = WERELD_VELD, KLEUR = ['#2f86f0', '#d3202f', '#f4c20d', '#1d1822'], NAAM = ['Blauw', 'Rood', 'Geel', 'Zwart']; // Q 27-12 19:29 UTC: wit is geel geworden, de barbaren zijn groen (BEZIT.BARBAAR)
  /* leesbaarheid per speler: PT = tekst óp een vlak in de spelerskleur, PR = het randje eromheen (licht om zwart, donker om de rest),
     PH = de spelerskleur als tekst op een donkere ondergrond, PD = als tekst op perkament */
  Object.assign(window, { PT: ['#fff', '#fff', '#1d1822', '#f7f3ea'], PR: ['#14101c', '#14101c', '#14101c', '#efe6d0'], PH: ['#6fb0ff', '#ff6b78', '#ffd84a', '#b9b2c6'], PD: ['#1c63c4', '#b3121f', '#7d5c00', '#1d1822'] });
  const STAD = { boer: 'boerderij', vest: 'vesting', toren: 'schutterstoren' };
  const ZEGEL = { kroon: 'hoofdstad', stad: 'steden', land: 'gebieden', holy1: 'holy', holy2: 'holy', hs1: 'tweede', hs2: 'tweede', graan: 'boerderijen', heide: 'heide', ring: 'rond' };
  /* de stukken hebben hun eigen kleuren; de namen van de spelers volgen die */
  NAAM.forEach((n, i) => { PN[i] = n; });
  /* de gebieden krijgen de omtrek en het midden van de tekening */
  V.forEach((v, i) => { T[i].d = v.d; T[i].l = ''; T[i].x = v.c[0]; T[i].y = v.c[1]; });
  /* waar de legers van een gebied staan */
  const legerPlek = f => { const v = V[f]; return f === 0 ? [676, 596] : /* in de stad zelf, niet ervoor (Q 27-12 20:29 UTC) */ v.t === 'Manabron' ? [v.nat[0] + 8, v.nat[1] + 66] : v.t === 'Boerderij' ? [v.c[0], v.c[1] + 48] : v.c; };
  const plekken = (PL, PC) => {
    KLEUR.forEach((k, i) => { PC[i] = k; });
    V.forEach((v, i) => { const l = legerPlek(i); T[i].c = [v.c]; PL[i] = { leg: l, s: v.sl || [], k: v.nat || l, vest: l, bron: v.nat || l }; });
    const k = document.getElementById('kaart'); if (k) k.setAttribute('viewBox', '0 0 1635 1090');
  };

  /* ---------- stukken ---------- */
  /* een leger: één poppetje per leger, en elke vier poppetjes worden samen één paard (Q, 27-12).
     De paarden staan achteraan, de losse poppetjes vooraan; het schildje geeft het precieze aantal. */
  /* een getal precies in het midden van een rondje. De letter zet cijfers niet midden op hun plek (een 1 heeft rechts veel lucht),
     dus reken met de inkt: LV en RV zijn de lucht links en rechts van elk cijfer 0 tot 9, in duizendsten van de lettergrootte */
  const LV = [31, 0, 31, 16, 16, 16, 16, 0, 31, 16], RV = [33, 85, 17, 23, 26, 22, 17, 24, 33, 16];
  const getal = (n, g) => { const t = String(n), dx = (RV[t.at(-1)] - LV[t[0]]) / 2000 * g; return `<text class="w-n" x="${dx.toFixed(2)}" y="${(.3 * g).toFixed(2)}" font-size="${g}" fill="#fff" text-anchor="middle">${t}</text>`; };
  const leger = (n, p, klein) => {
    const k = p < 0 ? 'b' : p;
    if (klein) return `<image href="assets/stuk/leger${k}.webp" x="-19" y="-44" width="38" height="52"/>`;
    const paarden = Math.floor(n / 4), los = n % 4, stuks = [];
    for (let i = 0; i < paarden; i++) stuks.push(1);
    for (let i = 0; i < los; i++) stuks.push(0);
    /* rijen van hooguit vier; veel stukken worden iets kleiner zodat het gebied niet volloopt */
    const rijen = []; for (let i = 0; i < stuks.length; i += 4) rijen.push(stuks.slice(i, i + 4));
    const m = stuks.length > 12 ? .62 : stuks.length > 8 ? .72 : stuks.length > 4 ? .84 : 1, stap = 33 * m, hoog = 18 * m;
    let uit = '', breed = 0;
    rijen.forEach((rij, r) => {
      const y = (r - (rijen.length - 1)) * hoog, x0 = -(rij.length - 1) / 2 * stap + (r % 2 ? stap * .3 : 0);
      rij.forEach((paard, i) => {
        const [w, h] = paard ? [76 * m, 79 * m] : [48 * m, 65 * m], x = x0 + i * stap;
        breed = Math.max(breed, Math.abs(x) + w / 2);
        uit += `<ellipse cx="${x.toFixed(1)}" cy="${(y + 5).toFixed(1)}" rx="${(w * .36).toFixed(1)}" ry="${(6 * m).toFixed(1)}" fill="#18121e" opacity=".3"/><image href="assets/stuk/${paard ? 'ruiter' : 'leger'}${k}.webp" x="${(x - w / 2).toFixed(1)}" y="${(y - h + 7).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`;
      });
    });
    /* de stukken staan in een eigen groep (w-stukken): animaties bewegen die, nooit de buitenste groep, want daar staat de plek op het bord in.
       Zo kan een leger niet meer van zijn plek raken en blijft het schildje met het getal stil en leesbaar. */
    return `<g class="w-stukken">${uit}</g><g class="w-schild" transform="translate(${(Math.min(breed, 62) + 4).toFixed(1)} 2)"><circle r="14" fill="#18121e" stroke="${p < 0 ? '#b9b3bf' : KLEUR[p]}" stroke-width="3"/>${getal(n, n > 9 ? 18 : 21)}</g>`;
  };
  const stad = soort => `<image href="assets/stad/${STAD[soort] || 'vesting'}.webp" x="-44" y="-108" width="88" height="121.6"/>`;
  const zon = `<circle r="22" fill="#18121e" stroke="#ecc43e" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0-26L4-38L-4-38Z" fill="#ecc43e"/>`).join('')}<circle cx="-7" cy="-4" r="3" fill="#ecc43e"/><circle cx="7" cy="-4" r="3" fill="#ecc43e"/><path d="M-8 9Q0 3 8 9" stroke="#ecc43e" stroke-width="2.5" fill="none"/>`;
  const bomPlek = f => { const [x, y] = legerPlek(f); return [x - 46, y - 78]; };
  const zwaardPlek = f => { const [x, y] = legerPlek(f); return [x, y - 200]; };

  /* animaties mogen een leger of een stad even uit beeld houden tot ze hem zelf hebben laten zien */
  const weg = { leger: new Set(), stad: new Set(), zwaard: new Set(), zegel: new Set(), zstuk: new Set() };
  /* het perkament met de rondes: de zes kringen, de plek van het stuk ernaast, en per speler een lichte tint voor die plek */
  const ROLX = 1554, ROLKLEUR = ['#a9cdf2', '#f2a3a8', '#fffdf6', '#77707f'];
  WERELD_LEVEN.zeg = [128, 296, 464, 632, 800, 968].map(y => [1477, y]);
  const verberg = (soort, sleutel, aan) => { weg[soort][aan ? 'add' : 'delete'](String(sleutel)); const e = document.getElementById(`w-${soort}-${sleutel}`); if (e) e.style.display = aan ? 'none' : ''; };
  const toonAlles = () => { for (const s in weg) { for (const k of weg[s]) { const e = document.getElementById(`w-${s}-${k}`); if (e) e.style.display = ''; } weg[s].clear(); } };

  /* ---------- tekenen ---------- */
  const opTafel = () => typeof TAFEL !== 'undefined' ? TAFEL.naast() : document.body.classList.contains('tafel'), isWeg = (soort, sleutel) => weg[soort].has(String(sleutel));
  /* de omtrek van de kelk in de hoofdstad: ster, schaal en de twee watervallen (bordeenheden) */
  const bordBeeld = () => opTafel() ? '<image href="assets/bord/zee.webp" x="-700" y="-205" width="2800" height="1500"/>' : '<image href="assets/bord/kaart.webp" width="1635" height="1090"/>';
  const KELKVORM = 'M671.9 367.1L676.7 384.8L693.8 390L680.2 396.3L677.5 402.5L697.9 403.5L716.7 409.8L720.4 416L720.8 498.3L726 501.5L725 506.7L620.8 506.7L619.8 501.5L624.6 498.3L624.6 416L627.1 409.8L646.9 403.5L666.3 402.5L663.5 396.3L650 390L667.1 384.8Z';
  const lagen = k => {
    if (k.querySelector('#w-dyn') && k.dataset.tafel === String(opTafel())) return;
    k.dataset.tafel = opTafel();
    k.setAttribute('viewBox', typeof BORD !== 'undefined' ? BORD.vbTekst() : '0 0 1635 1090');
    /* op het speelscherm (TAFEL) ligt het eiland in een wijde zee en staan de zegels op de papieren zijkanten; anders het bord met het perkament */
    const bord = opTafel() ? '<image href="assets/bord/zee.webp" x="-700" y="-205" width="2800" height="1500"/><image id="w-bezit" width="1635" height="1090" pointer-events="none"/>'
      : '<image href="assets/bord/kaart.webp" width="1635" height="1090"/><image id="w-bezit" width="1635" height="1090" pointer-events="none"/><image href="assets/mana/zeehoek.webp" x="1172" y="906" width="220" height="170"/><g id="w-rol"><rect x="1348" y="30" width="40" height="1030" fill="url(#w-rolsch)"/><rect x="1388" y="44" width="228" height="1004" fill="#2a1c18"/><image href="assets/bord/perkament.webp" x="1378" y="20" width="246" height="1050" preserveAspectRatio="none"/></g><defs><linearGradient id="w-rolsch"><stop offset="0" stop-color="#0c0818" stop-opacity="0"/><stop offset="1" stop-color="#0c0818" stop-opacity=".55"/></linearGradient></defs>';
    k.innerHTML = `${bord}<g id="w-molens" pointer-events="none">${molens(WERELD_LEVEN)}</g><g class="leven" id="w-leven">${leven(WERELD_LEVEN)}</g><g id="w-dyn"></g>`;
  };
  const pijl = (a, b, kleur, rand, dik) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], s = [a[0] + u[0] * 34, a[1] + u[1] * 34], e = [b[0] - u[0] * 52, b[1] - u[1] * 52], lijn = `M${s}L${e}`, punt = `M${e[0] + u[0] * 22} ${e[1] + u[1] * 22}L${e[0] - u[1] * 17} ${e[1] + u[0] * 17}L${e[0] + u[1] * 17} ${e[1] - u[0] * 17}Z`;
    return `<path d="${lijn}" stroke="${rand}" stroke-width="${dik + 8}" stroke-linecap="round"/><path d="${lijn}" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round"/><path d="${punt}" fill="${kleur}" stroke="${rand}" stroke-width="4" stroke-linejoin="round"/>`; };
  const teken = () => {
    const k = document.getElementById('kaart'); lagen(k);
    /* de kleur van de eigenaar langs de buitengrens van zijn land */
    if (typeof BEZIT !== 'undefined') { const b = k.querySelector('#w-bezit'), u = BEZIT.beeld(S.o); if (b && b.getAttribute('href') !== u) b.setAttribute('href', u); }
    const op = new Set(opties()), g = S.g, bezig = op.size > 0, z = openZ(S).includes(ui.zegel) ? zegel(S, ui.zegel)[4] : null;
    const kies1 = [ui.van, ui.naar, ui.f].filter(x => x !== undefined);
    const lijn_ = f => V[f].lijn || T[f].d;
    const rand = (f, kl, w = 7) => `<path d="${lijn_(f)}" fill="none" stroke="#18121e" stroke-width="${w + 5}" stroke-linejoin="round" opacity=".55"/><path d="${lijn_(f)}" fill="none" stroke="${kl}" stroke-width="${w}" stroke-linejoin="round"/>`;
    let q = '';
    /* de gebieden zelf: onzichtbaar, alleen om aan te tikken; wat nu niet kan wordt donkerder */
    const isDim = i => bezig && !op.has(i) && !kies1.includes(i) || z && !z.includes(i) && !bezig && z.length;
    q += T.map((t, i) => { const dim = isDim(i); return `<path data-i="${i}" d="${t.d}" fill="${dim ? '#0f1524' : '#fff'}" fill-opacity="${dim ? .5 : 0}" ${op.has(i) ? `class="w-kan kan" tabindex="0" role="button" aria-label="${naam(i)}"` : ''}/>`; }).join('');
    q += '<g pointer-events="none">';
    if (z && z.length) z.forEach(f => q += rand(f, '#7ff0dc', 9)); if (bezig && op.size < 30) op.forEach(f => q += rand(f, '#fff', 6)); kies1.forEach(f => q += rand(f, '#ecc43e', 11)); if (S.knal != null) q += rand(S.knal, '#ff7a4d', 13);
    if (g) q += rand(g.van, '#fff', 8) + rand(g.naar, '#ff7a4d', 11);
    /* de kelk van de hoofdstad ligt een laag boven de grenzen: het bord wordt daar nog eens getekend, zodat elke lijn achter de kelk door loopt. Pijlen, afspraken, steden en legers komen er weer boven (Q 27-12 19:15 UTC) */
    q += `<clipPath id="w-kelkknip"><path d="${KELKVORM}"/></clipPath><g clip-path="url(#w-kelkknip)">${bordBeeld()}${isDim(0) ? `<path d="${KELKVORM}" fill="#0f1524" fill-opacity=".5"/>` : ''}</g>`;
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
      /* het oordeel hangt als zwaard aan een touw boven het gebied (Q, ronde 2) en valt pas als het zover is */
      if (S.bom.some(b => b.f === i)) { const zw = typeof SCHETSLAAG !== 'undefined', b = zw ? zwaardPlek(i) : bomPlek(i); ding.push([zw ? 5000 + y : y + 1, `<g id="w-zwaard-${i}" transform="translate(${b[0]} ${b[1]})" ${weg.zwaard.has(String(i)) ? 'style="display:none"' : ''}>${zw ? SCHETSLAAG.zwaardSvg() : zon}</g>`]); }
    });
    /* een boerderij die de tweede hoofdstad is geworden (Q 27-12 20:29 UTC): de stad uit het midden staat er in het klein, over de boerderij heen.
       Het is hetzelfde stuk van het bord, uitgeknipt langs de omtrek van de hoofdstad. Legers staan ervoor. */
    if (S.z.hs.length) q += `<clipPath id="w-hsknip"><path d="${T[0].d}"/></clipPath>`;
    for (const f of S.z.hs) { const [x, y] = V[f].nat || V[f].c, m = .5;
      ding.push([y + 30, `<g id="w-hoofd-${f}" pointer-events="none"><ellipse cx="${x}" cy="${y + 44}" rx="84" ry="20" fill="#18121e" opacity=".42"/><g transform="translate(${x} ${y - 6}) scale(${m}) translate(-674 -512)"><g clip-path="url(#w-hsknip)">${bordBeeld()}</g><path d="${V[0].lijn || T[0].d}" fill="none" stroke="#18121e" stroke-width="7" stroke-linejoin="round"/></g></g>`]); }
    q += ding.sort((a, b) => a[0] - b[0]).map(d => d[1]).join('');
    /* het perkament rechts (Q koos het perkament, niet de toren): per ronde een kring. Een zegel dat open is ligt erop,
       de plek ernaast heeft de kleur van de eigenaar met zijn stuk erin. Het cijfer van deze ronde is rood. */
    if (S.zs && !opTafel()) S.zs.forEach((kz, i) => { const [x, y] = WERELD_LEVEN.zeg[i], open = i < (S.open || 0), h = open ? S.h[kz] : -1;
      q += `<circle cx="${x}" cy="${y}" r="44" fill="rgba(120,84,50,.13)" stroke="#5a3a29" stroke-width="2.6"/><circle cx="${x}" cy="${y}" r="36" fill="none" stroke="#8a6a4a" stroke-width="1.8" stroke-dasharray="5 8"/>`
        + `<circle id="w-zplek-${i}" cx="${ROLX}" cy="${y + 16}" r="27" fill="${h >= 0 ? ROLKLEUR[h] : 'rgba(120,84,50,.15)'}" stroke="#5a3a29" stroke-width="2.6"/>`
        + (i ? `<text x="${ROLX}" y="${y - 20}" text-anchor="middle" font-family="Grenze Gotisch,serif" font-weight="700" font-size="${i === S.rd ? 38 : 32}" fill="${i === S.rd ? '#a3172a' : '#4a3026'}">${['', 'I', 'II', 'III', 'IV', 'V'][i]}</text>` : '');
      if (open && !weg.zegel.has(String(i))) q += `<image id="w-zegel-${i}" href="${typeof SCHETSLAAG !== 'undefined' ? SCHETSLAAG.zegelUrl(kz) : `assets/zegel/${ZEGEL[kz]}.webp`}" x="${x - 48}" y="${y - 48}" width="96" height="96" class="w-zegel${typeof ui !== 'undefined' && ui.zegel === kz ? ' gekozen' : ''}" data-k="${kz}" pointer-events="all" tabindex="0" role="button" aria-label="Zegel ${typeof ZK !== 'undefined' ? ZK[kz] : kz}"/>`;
      if (h >= 0 && !weg.zstuk.has(String(i))) q += `<g id="w-zstuk-${i}" transform="translate(${ROLX} ${y + 34}) scale(.8)">${leger(1, h, true)}</g>`; });
    /* het licht schuift mee (o-dagnacht): van ochtend in ronde 1 tot rood avondlicht in de laatste ronde (b-slot) */
    const licht = [null, null, ['#fff0c8', .12], ['#ffe2a8', .18], ['#ffd08a', .24], ['#ffb877', .3], ['#ff9a6a', .36], ['#d9584a', .5]][Math.min(7, S.rd || 0)];
    k.querySelector('#w-dyn').innerHTML = q + '</g>' + (licht ? `<rect x="-900" y="-400" width="3435" height="1890" fill="${licht[0]}" opacity="${licht[1]}" style="mix-blend-mode:multiply" pointer-events="none"/>` : '');
  };

  /* het beginscherm laat de tekening zien in plaats van de platte kaart */
  addEventListener('load', () => {
    const b = document.getElementById('bk'); if (!b) return;
    const zet = () => { if (b.firstElementChild && b.firstElementChild.tagName === 'image') return; b.setAttribute('viewBox', '0 0 1635 1090'); b.innerHTML = '<image href="assets/bord/kaart.webp" width="1635" height="1090"/>'; };
    new MutationObserver(zet).observe(b, { childList: true }); zet();
  });

  return { getal, aan: true, isWeg, plekken, teken, leger, stad, zon, bomPlek, zwaardPlek, legerPlek, verberg, toonAlles, KLEUR, ROLX, ROLKLEUR };
})();
