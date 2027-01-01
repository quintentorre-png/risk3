/* SPEELKAARTEN, DE TIEN VAN NU · de tekeningen in speelkaarten.js, -zes.js en -vrouw.js hebben nog hun oude nummer. Hier krijgen ze het nummer dat nu op de kaart staat (NR in kaarten.js).
   OUD = [nummer van nu, oude nummer]. De Magiër, De Herinnering, De Bouwmeester en De Genade kregen een nieuwe prent (tools/kaart_tien.py): die heeft geen losse lagen,
   dus daar staat de prent stil en waait er stof langs. */
{
  const OUD = [[3, 13], [4, 7], [5, 6], [8, 8], [9, 4], [10, 5]], D = KIJKDOOS.dozen, H = KAARTDOOS.hoog, nieuw = {}, hoog = {};
  for (const [n, o] of OUD) { nieuw[n] = D['kaart-' + o]; hoog[n] = H[o]; }
  const STOF = { 1: [.95, .75, .3], 2: [.75, .7, .95], 6: [.9, .8, .6], 7: [1, .95, .8] };
  for (const n in STOF) { hoog[n] = 361; nieuw[n] = [{ b: 'k' + n, diep: 0, x: .5, b2: 1, o: 1 }, { licht: 'sterren', neg: 1, cel: 74, groot: 15, diep: 3, zaad: 7 }, { licht: 'stof', kl: STOF[n], cel: 96, groot: 3, diep: 12 }, { licht: 'sterren', neg: 1, cel: 112, groot: 11, diep: 11, zaad: 21 }]; }
  for (let n = 1; n <= 13; n++) { delete D['kaart-' + n]; delete H[n]; }
  for (let n = 1; n <= 10; n++) { D['kaart-' + n] = nieuw[n]; H[n] = hoog[n]; }
}
