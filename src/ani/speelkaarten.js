/* SPEELKAARTEN · de elf speelkaarten als kijkdoos (Q keurde ze goed op 28-12 14:40 UTC). Alle tekeningen zijn los getekend in PixelLab.
   KAARTDOOS maakt per kaart de doos 'kaart-<nummer>'; zijn venster is 374 breed en hoog[nummer] hoog, op een kaart van 420 bij 720.
   KAARTLEEF legt zo'n venster over een gewone kaart. Het stilstaande beeld eronder (assets/kaart/heel/) heeft de lijst en de tekst en is
   uit dezelfde doos gemaakt met tools/kaart-stil.cjs: verander je hier een laag, draai dat dan opnieuw. */
/* hoogte gedeeld door breedte van elke tekening */
const V5 = {"n1-fig": 1.3796, "n1-voor": 0.3042, "n1-lucht": 1.2414, "n2-wiel": 1.0, "n2-fig": 1.0905, "n2-klim": 1.9412, "n2-val": 1.2157, "n2-boven": 0.431, "n2-onder": 0.4655, "n2-lucht": 1.2414, "n4-fig": 1.059, "n4-voor": 0.3828, "n4-lucht-land": 1.2523, "n4-lucht": 1.2523, "n5-fig": 1.9934, "n5-vlag": 0.5899, "n5-voor": 0.5125, "n5-lucht-land": 1.2414, "n5-lucht": 1.2414, "n6-lucht-land": 1.2546, "n6-lucht": 1.2546, "n6-voor": 0.3083, "n8-fig": 3.2727, "n8-voor": 0.3256, "n8-lucht": 1.2414, "n9-fig": 1.1078, "n9-engel": 0.6163, "n9-voor": 0.5208, "n9-lucht-land": 1.2414, "n9-lucht": 1.2414, "n10-fig": 2.1583, "n10-voor": 0.4157, "n10-boog": 1.2414, "n10-lucht": 1.2414, "n11-fig": 1.2951, "n11-voor": 0.9871, "n11-lucht-land": 1.2545, "n11-lucht": 1.2545, "n3-put": 0.7273, "n3-lamp": 2.0385, "n3-fig": 1.1955, "n3-lucht-land": 1.2414, "n3-lucht": 1.2414, "n3-jong": 0.436, "n3-oud": 0.436};
const KAARTDOOS = (() => {
  const hoog = { 1: 509, 2: 435, 3: 506, 4: 435, 5: 440, 6: 472, 7: 436, 8: 425, 9: 468, 10: 428, 11: 435, 12: 428 }; /* 12 = De Magiër (was 10, zijn lagen heten nog n10-...); 10 = De Toren, nog zonder bewegend beeld */
  /* een laag op zijn plek op de kaart: x, y en breedte in kaartpunten, v = hoogte gedeeld door breedte van de tekening */
  const op = (nr, b, x, y, w, v, diep, f = {}) => ({ b, diep, x: (x + w / 2 - 23) / 374, b2: w / 374, o: (y + w * v - 23) / hoog[nr], ...f });
  /* sterren op de sterke kant (Q 28-12: rustiger): alleen te zien op het negatief */
  const ver = { licht: 'sterren', neg: 1, cel: 74, groot: 15, diep: 3, zaad: 7 }, dichtbij = { licht: 'sterren', neg: 1, cel: 112, groot: 11, diep: 11, zaad: 21 };
  /* een laag in het venster zelf: x, y en breedte in punten van het venster van 374 breed. V = hoogte gedeeld door breedte */
  const l = (nr, b, x, y, w, diep, f = {}) => ({ b: `n${nr}-${b}`, diep, x: (x + w / 2) / 374, b2: w / 374, o: (y + w * V5[`n${nr}-${b}`]) / hoog[nr], ...f });
  const L = (nr, x, y, w, land = 1) => [l(nr, 'lucht', x, y, w, .08, { m: 1, soort: 'lucht', d: .35 }), ...land ? [l(nr, 'lucht-land', x, y, w, .4, land === 2 ? { m: 1, w: .3 } : {})] : [], ver];
  const kaart = (nr, ...lagen) => { KIJKDOOS.dozen['kaart-' + nr] = [...lagen.flat(), dichtbij]; };
  kaart(1, L(1, -20, -8, 424, 0), l(1, 'fig', 32, 24, 310, .9, { m: 1, s: 1, d: .5, w: 1.6 }), l(1, 'voor', -18, 384, 412, 1.5, { m: 1, s: 1, w: .6 }));
  kaart(2, l(2, 'lucht', -13, -20, 400, .06), ver, l(2, 'boven', -13, -12, 400, .3), l(2, 'wiel', 48, 163, 278, .7, { draai: .1, s: 1 }), l(2, 'klim', 14, 206, 80, .95, { s: 1, zweef: [.004, .7] }), l(2, 'val', 240, 218, 118, 1.1, { m: 1, s: 1, d: .8, zweef: [.009, .9, 2] }), l(2, 'fig', 100, 12, 193, 1, { m: 1, s: 1, d: .8 }), l(2, 'onder', -30, 300, 434, 1.5));
  kaart(3, L(3, -22, -6, 418), l(3, 'fig', -101, 16, 358, .8, { m: 1, s: 1, d: .8 }), l(3, 'jong', 41, 266, 318, 1, { soort: 'water', b3: 'n3-oud', val: [.58, .52], plat: 2.5 }), l(3, 'put', -19, 233, 430, 1), l(3, 'lamp', 207, 74, 52, .8, { slinger: [.07, 1.3], as: [.5, .03], s: 1 }));
  kaart(4, L(4, -14, -8, 402, 2), l(4, 'fig', 0, 96, 306, .9, { m: 1, s: 1 }), l(4, 'voor', -22, 288, 418, 1.5, { sp: 1, s: 1 }));
  kaart(5, L(5, -14, -22, 402), l(5, 'vlag', 146, 6, 206, .92, { m: 1, d: 1.7, s: 1 }), l(5, 'fig', 50, 4, 242, .9, { m: 1, s: 1, d: 1.1 }), l(5, 'voor', -16, 262, 404, 1.5, { s: 1 }));
  kaart(8, L(8, -22, -20, 418, 0), l(8, 'fig', 134, -26, 106, .9, { slinger: [.012, .8], as: [.5, 0], s: 1 }), l(8, 'voor', -22, 302, 418, 1.4, { s: 1 }));
  kaart(9, L(9, -13, -22, 400, 2), l(9, 'engel', 16, -2, 342, .6, { zweef: [.004, .6], s: 1 }), l(9, 'fig', 34, 172, 306, .9, { m: 1, s: 1 }), l(9, 'voor', -18, 284, 410, 1.5, { m: 1, s: 1 }));
  kaart(12, L(10, -15, -22, 404, 0), l(10, 'boog', -15, -10, 404, .5, { s: 1 }), l(10, 'fig', 94, 10, 188, .9, { m: 1, s: 1 }), l(10, 'voor', -22, 262, 418, 1.4, { s: 1 }));
  kaart(11, L(11, -14, -10, 402), l(11, 'fig', 40, -4, 350, .8, { m: 1, s: 1, d: .8 }), l(11, 'voor', -16, 224, 240, 1.4, { m: 1, s: 1, d: .8 }));
  const h = (b, x, y, w, v, diep, f) => op(7, 'sheer-' + b, x, y, w, v, diep, f), mist = (i, s, b, o, d) => ({ b: 'nw' + i, diep: .5, x: 0, b2: s, o, drijf: [d, b] });
  KIJKDOOS.dozen['kaart-7'] = [h('lucht', -4, -26, 428, 531 / 428, .12, { m: 1, soort: 'lucht' }), ver, h('berg', -4, -26, 428, 531 / 428, .38), mist(0, .3, .1, .74, .011), mist(1, .36, .5, .82, .008), mist(2, .28, .8, .7, .013), h('vaan', 6, 8, 424, 526 / 424, .6, { m: 1, d: 1.4 }), h('fig', 54, 64, 316, 392 / 316, .8, { m: 1, d: 1.2, s: 1 }), h('voor', -2, -8, 424, 526 / 424, 1.25, { m: 1, d: 1.3, h: 1.5 }), { licht: 'stof', kl: [.75, .5, .16], cel: 118, groot: 4.2, diep: 12 }, dichtbij];
  kaart(6, L(6, -14, -8, 402), op(6, 'soogst-fig', 26, 34, 356, 454 / 366, .85, { m: 1, d: 1.5, s: 1 }), l(6, 'voor', -28, 352, 430, 1.5, { m: 1, h: 3, s: 1 }), { licht: 'stof', kl: [.94, .77, .35], cel: 92, groot: 3.4, diep: 12 });

  /* de rand van een sterke kaart: een paar sterren op het kader */
  KIJKDOOS.dozen.sterrand = [{ licht: 'sterren', maat: 420, rand: 1, cel: 38, groot: 11, zaad: 40, sterk: .85 }];
  return { hoog };
})();
const KAARTLEEF = (() => {
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII'];
  const kant = (c, up) => { const nr = NR[c]; return [nr, !!up && nr !== 12]; }; /* De Magiër heeft geen sterke kant */
  /* het bewegende venster, met het nummer en het manahoekje er weer bovenop. svg: hij ligt over een kaart van SC.kaartSvg, die een rand om zich heen heeft */
  /* tekst: over de kaart met tekst (assets/kaart/heel/), waar het venster per kaart een eigen hoogte heeft. Zonder tekst ligt hij over de kaart met
     pictogrammen (assets/kaart/sym/): daar is het venster altijd 428 hoog, dus we kijken door een raam van die maat naar hetzelfde bewegende beeld.
     OOG = welk deel je dan ziet (0 = de bovenkant), gelijk aan de uitsnede van het stilstaande beeld */
  const OOG = { 1: 8, 2: 8, 3: 8, 4: 40, 5: 60, 6: 22, 7: 45, 8: 30, 9: 72, 10: 12, 11: 20, 12: 12 };
  /* NAAMTOP: het naamvak van deze kaarten schoof omhoog toen er meer tekst op kwam (28-12 23:05). De tekening is hoger, dus ook hier een raam: anders ligt hij over de naam */
  const NAAMTOP = { 3: 435, 5: 435 };
  const raamtekst = (nr, H, doek) => { const V = Math.min(H, NAAMTOP[nr] || H), h = `height:${V / 7.2}%`; return V === H ? doek.replace('<canvas', `<canvas style="${h}"`) : `<span class="raam-t" style="${h}">${doek.replace('<canvas', `<canvas style="height:${(H / V * 100).toFixed(2)}%;top:${(-(H - V) * OOG[nr] / V).toFixed(2)}%"`)}</span>`; };
  const laag = (c, up, svg, tekst) => {
    const [nr, st] = kant(c, up); if (!KIJKDOOS.dozen['kaart-' + nr]) return ''; /* nog geen bewegend beeld: alleen de stilstaande kaart */
    const H = KAARTDOOS.hoog[nr], doek = KIJKDOOS.doek('kaart-' + nr, nr * 3, st);
    return `<span class="lk ${st ? 'sterk' : ''} ${svg ? 'op-svg' : ''} ${tekst ? '' : 'sym'}" aria-hidden="true">${tekst ? raamtekst(nr, H, doek) : `<span class="raam">${doek.replace('<canvas', `<canvas style="height:${(H / 4.28).toFixed(2)}%;top:${(-Math.max(0, H - 428) * OOG[nr] / 428).toFixed(2)}%"`)}</span>`}`
      + `${st ? KIJKDOOS.doek('sterrand', nr * 3, true).replace('<canvas', '<canvas class="rand"') : ''}<span class="nr">${HUIS.woord(ROM[nr])}</span></span>`;
  };
  /* een hele kaart als plaatje met het venster eroverheen */
  /* een hele kaart als plaatje met het venster eroverheen: de kaart met tekst, of met o.sym de kaart met pictogrammen */
  const kaart = (c, up, alt = '', o = {}) => `<span class="lk-kaart"><img src="${o.sym ? SC.symPad(c, up) : SC.heelPad(c, up)}" alt="${alt}" draggable="false">${laag(c, up, false, !o.sym)}</span>`;
  /* groot bekijken: de kaart met tekst, en klein in de hoek dezelfde kaart met pictogrammen (Q 28-12) */
  const beide = (c, up, alt = '', sym = 0) => `<span class="lk-beide">${kaart(c, up, alt, { sym })}<span class="lk-klein">${kaart(c, up, '', { sym: !sym })}</span></span>`; /* sym: andersom, de pictogrammen groot en de tekst klein (telefoon) */
  const laad = l => { if (typeof VOORAF !== 'undefined') VOORAF.kaarten(); /* alle kaartbeelden staan klaar voor er een gespeeld wordt */ return laadDoos(l); };
  const laadDoos = l => KIJKDOOS.laad([...new Set(l.filter(c => c > 0).map(c => 'kaart-' + NR[c]).filter(n => KIJKDOOS.dozen[n]))]);
  return { laag, kaart, beide, laad };
})();
