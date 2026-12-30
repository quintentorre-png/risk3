/* SPEELKAARTEN, DE ZES NIEUWE · Q koos ze op 29-12 (00:58 UTC): 1 De Volle Kelk = het hert, 2 De Wending = de mantel, 3 De Herinnering = de veerman,
   10 De Toren, 11 De Bouwmeester = de reus, 12 De Magiër = de omkeerder. Zelfde opbouw als speelkaarten.js: venster 374 breed, KAARTDOOS.hoog hoog.
   Tekeningen los getekend in PixelLab (assets/doos/m<nummer>-...). Verander je hier een laag, draai dan tools/kaart-stil.cjs met het kaartnummer. */
const V6 = {"m2-fig": 1.2033, "m2-zwaard": 2.9, "m2-voor": 0.3402, "m2-lucht-land": 1.2457, "m2-lucht": 1.2457, "m11-fig": 1.5141, "m11-ramen": 1.5138, "m11-voor": 0.3261, "m11-lucht-land": 1.2457, "m11-lucht": 1.2457, "m1-fig": 1.9726, "m1-licht": 1.9726, "m1-kelk": 1.7, "m1-vlam": 1.66, "m1-lucht-land": 1.2457, "m1-lucht": 1.2457, "m1-voor": 0.3402, "m3-fig": 0.8783, "m3-vrouw": 0.8783, "m3-gloed": 0.8783, "m3-spiegel": 0.3043, "m3-lucht-land": 1.2457, "m3-lucht": 1.2457, "m10-fig": 1.137, "m10-ramen": 1.137, "m10-vuur": 0.9286, "m10-flits": 2.2672, "m10-koning": 0.8871, "m10-lucht-land": 1.2457, "m10-lucht": 1.2457, "m10-weerlicht": 1.2457, "m10-voor": 0.3402, "m12-fig": 1.5293, "m12-lucht-land": 1.2457, "m12-lucht": 1.2457, "m10-vuurtje": 0.9292};
{
  const l = (b, x, y, w, diep, f = {}) => ({ b, diep, x: (x + w / 2) / 374, b2: w / 374, o: (y + w * V6[b]) / 435, ...f });
  const ver = { licht: 'sterren', neg: 1, cel: 74, groot: 15, diep: 3, zaad: 7 }, dichtbij = { licht: 'sterren', neg: 1, cel: 112, groot: 11, diep: 11, zaad: 21 };
  const glad = (a, b, x) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
  /* het zwaard hangt voor de mantel en gaat rustig heen en weer. Het blijft altijd helemaal op de kaart (Q 29-12) */
  const HOEK = -.42, zwaard = t => [.012 * Math.sin(t * .9), .008 * Math.sin(t * 1.3 + 1), .075 * Math.sin(t * .9 + .4)];
  KIJKDOOS.dozen['kaart-2'] = [l('m2-lucht', -20, -22, 414, .06, { m: 1, soort: 'lucht', d: .8 }), l('m2-lucht-land', -20, -22, 414, .35), ver,
    l('m2-fig', 10, 28, 308, .9, { m: 1, d: 2, s: 1 }),
    l('m2-zwaard', 226, 44, 78, 1.15, { s: 1, kantel: HOEK, as: [.5, .12], baan: zwaard }),
    l('m2-voor', -26, 318, 430, 1.6, { s: 1 }), { licht: 'stof', kl: [.62, .5, .28], cel: 96, groot: 3.2, diep: 12 }, dichtbij];
  /* de reus loopt: hij komt langzaam omhoog en zet dan zwaar zijn voet neer, en de mist veert mee */
  const pas = t => { const p = (t % 3.6) / 3.6; return p < .78 ? glad(0, .78, p) : 1 - glad(.78, .9, p) + .12 * Math.sin((p - .9) * 60) * Math.exp(-(p - .9) * 40) * (p > .9); };
  const loop = { baan: t => [Math.sin(t * Math.PI / 3.6) * .006, -.013 * pas(t), Math.sin(t * Math.PI / 3.6) * .008] };
  if (V6['m11-fig']) KIJKDOOS.dozen['kaart-11'] = [l('m11-lucht', -20, -22, 414, .06, { m: 1, soort: 'lucht', d: .6 }), l('m11-lucht-land', -20, -22, 414, .35), ver, l('m11-voor', -60, 262, 520, .55, { sp: 1, baan: t => [Math.sin(t * .13) * .06, 0, 0] }),
    l('m11-fig', 44, 40, 292, .85, { s: 1, ...loop }), l('m11-ramen', 44, 40, 292, .85, { flakker: [.35, 2.1], ...loop }),
    l('m11-voor', -40, 312, 458, 1.6, { baan: t => [Math.sin(t * .19 + 1) * .022, .004 * pas(t), 0] }), { licht: 'stof', kl: [.95, .5, .2], cel: 120, groot: 2.6, diep: 12 }, dichtbij];
  const lh = (H, b, x, y, w, diep, f = {}) => ({ ...l(b, x, y, w, diep, f), o: (y + w * V6[b]) / H });
  /* HET HERT: de kelk zweeft tussen het gewei, de vlam likt, en het blauwe licht op het gewei leeft met de vlam mee */
  { const K = (...a) => lh(509, ...a), zw = { zweef: [.006, 1.1] };
    KIJKDOOS.dozen['kaart-1'] = [K('m1-lucht', -20, -20, 424, .06, { m: 1, soort: 'lucht', d: .7 }), K('m1-lucht-land', -20, -20, 424, .35), ver,
      K('m1-fig', 65, 34, 238, .85, { s: 1 }), K('m1-licht', 65, 34, 238, .85, { flakker: [.15, 3.1] }),
      K('m1-vlam', 169, 47, 44, .95, { soort: 'vuur', d: .7, ...zw }), K('m1-kelk', 169, 113, 44, .95, { ...zw }),
      K('m1-voor', -30, 416, 434, 1.5, { s: 1 }), { licht: 'stof', kl: [.35, .85, .98], cel: 88, groot: 2.2, diep: 10 }, dichtbij]; }
  /* DE VEERMAN: de boot deint, zijn spiegelbeeld golft mee, en de vrouw is een herinnering: de gloed om haar heen komt en gaat, zijzelf blijft bijna dicht (Q 29-12) */
  { const dein = { baan: t => [.004 * Math.sin(t * .5), .0045 * Math.sin(t * .9), .008 * Math.sin(t * .9 + .8)], as: [.45, .95] }, X = -14, Y = 46, B = 380, wl = Y + B * 411 / 492, licht = t => { const q = .5 + .5 * Math.sin(t * .7); return .86 + .14 * q * q * (3 - 2 * q); };
    KIJKDOOS.dozen['kaart-3'] = [l('m3-lucht', -20, -18, 414, .06, { m: 1, soort: 'lucht', d: .6 }), l('m3-lucht-land', -20, -18, 414, .35, { m: 1, w: .5 }), ver,
      l('m3-spiegel', X, wl - 3, B, .8, { soort: 'spiegel', baan: t => [.004 * Math.sin(t * .5), -.002 * Math.sin(t * .9), 0] }),
      l('m3-fig', X, Y, B, .8, dein), l('m3-gloed', X, Y, B, .8, { ...dein, flakker: t => .35 + .6 * (.5 + .5 * Math.sin(t * .7)) }), l('m3-vrouw', X, Y, B, .8, { ...dein, flakker: licht }),
      { licht: 'stof', kl: [.93, 1, .97], cel: 104, groot: 2, diep: 12 }, dichtbij]; }
  /* DE TOREN: elke zes tellen slaat de bliksem in. De lucht licht op, en de toren schudt. Geen losse kroon (Q 29-12); de koning blijft op de kaart */
  { const T = 6, na = t => (t + 1.2) % T, slag = t => { const p = na(t); return p < .07 ? 1 : p < .13 ? .25 : p < .32 ? 1 : p < 1.5 ? .85 * (1 - (p - .32) / 1.18) ** 1.5 : 0; }, dof = t => .3 * slag(t) * (na(t) < .4) + .12 * slag(t);
    const schud = { baan: t => { const p = na(t), a = Math.exp(-p * 5); return [.006 * Math.sin(p * 46) * a, 0, .010 * Math.sin(p * 38) * a]; }, as: [.5, .9] };
    KIJKDOOS.dozen['kaart-10'] = [l('m10-lucht', -20, -20, 414, .06, { m: 1, soort: 'lucht', d: 1 }), l('m10-weerlicht', -20, -20, 414, .06, { flakker: t => slag(t) * .75 }), l('m10-lucht-land', -20, -20, 414, .35), ver,
      l('m10-flits', 14, -26, 128, .6, { flakker: t => Math.max(slag(t), 0) }),
      l('m10-vuur', 141, 14, 126, .8, { soort: 'vuur', d: 1, ...schud }), l('m10-fig', 14, 70, 350, .85, { s: 1, ...schud }), l('m10-ramen', 14, 70, 350, .85, { flakker: [.3, 4.3], ...schud }),
      l('m10-vuurtje', 200, 156, 36, .87, { soort: 'vuur', d: .8, ...schud }), l('m10-vuurtje', 150, 214, 32, .87, { soort: 'vuur', d: .8, sp: 1, ...schud }),
      l('m10-koning', 266, 206, 88, 1.1, { s: 1, baan: t => [.008 * Math.sin(t * .7), .016 * Math.sin(t * .9), .16 * Math.sin(t * .55)] }),
      l('m10-voor', -30, 352, 434, 1.6, { s: 1 }), { licht: 'stof', kl: [1, .62, .16], cel: 78, groot: 2.6, diep: 12 }, dichtbij]; }
  /* DE OMKEERDER: links de gewone wereld, rechts dezelfde wereld in negatief, zoals een kaart die sterker wordt. De grens schuift langzaam over hem heen */
  { const d = KIJKDOOS.dozen['kaart-12'] = [l('m12-lucht', -20, -20, 414, .06, { m: 1, soort: 'lucht', d: .7 }), l('m12-lucht-land', -20, -20, 414, .35), ver,
      l('m12-fig', 38, 14, 300, .9, { m: 1, d: .9, s: 1 }), dichtbij]; d.helft = t => .5 + .2 * Math.sin(t * .45) ** 3 + .04 * Math.sin(t * .8); }
}
