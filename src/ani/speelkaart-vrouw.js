/* SPEELKAART DE VROUW (Q, 30-12: een vrouw centraal, met de doornen en de witte muur van het bord). Zelfde opbouw als speelkaarten-zes.js: venster 374 bij 435.
   Ze staat voor haar muur en houdt iedereen tegen; de haag voor haar is dezelfde als op het bord. De vrouw is los getekend in PixelLab, muur en haag komen
   uit assets/stuk. Verander je hier een laag, draai dan tools/kaart-stil.cjs met nummer 13. */
{
  const V = { 'm13-fig': 1, 'm13-muur': .5941, 'm13-voor': .4207, 'p-nacht': 1.2411, 'p-nacht-land': 1.2411 };
  const l = (b, x, y, w, diep, f = {}) => ({ b, diep, x: (x + w / 2) / 374, b2: w / 374, o: (y + w * V[b]) / 435, ...f });
  const ver = { licht: 'sterren', neg: 1, cel: 74, groot: 15, diep: 3, zaad: 7 }, dichtbij = { licht: 'sterren', neg: 1, cel: 112, groot: 11, diep: 11, zaad: 21 };
  /* ze ademt, en de haag wiegt een klein beetje op de wind */
  const adem = { baan: t => [0, .0035 * Math.sin(t * 1.1), 0], as: [.5, 1] };
  KAARTDOOS.hoog[13] = 435;
  KIJKDOOS.dozen['kaart-13'] = [l('p-nacht', -20, -40, 414, .06, { m: 1, soort: 'lucht', d: .7 }), l('p-nacht-land', -20, -40, 414, .35), ver,
    l('m13-muur', -28, 104, 430, .6, { s: 1 }), l('m13-fig', 8, 64, 359, .9, { m: 1, d: 1.1, s: 1, ...adem }),
    l('m13-voor', -26, 296, 426, 1.5, { s: 1, baan: t => [.006 * Math.sin(t * .6), 0, .006 * Math.sin(t * .8 + 1)], as: [.5, 1] }), { licht: 'stof', kl: [1, .95, .8], cel: 110, groot: 2.2, diep: 12 }, dichtbij];
}
