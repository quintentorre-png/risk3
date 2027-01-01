/* SLAGBRUG · het grote gevecht (src/scherm/slagtoneel.js) komt uit het oude spel en vraagt daar een paar dingen aan het bord en de legers.
   Hier krijgt het wat het nieuwe spel daarvoor heeft. Laadt na src/ani/kern.js en voor slagtoneel.js. */
/* hoe lang iets duurt, naar het tempo uit het menu (0 rustig, 1 gewoon, 2 snel) */
const LEGER = { D: s => s * TEMPO[tempo] * .9, GANG: .85 };
const STAAN = { STUK: [{ h: 76 }] }, NACHT = { groot: () => '' };
const WERELD = { stuks: n => [...Array(Math.floor(n / 5)).fill(true), ...Array(n % 5).fill(false)] }; /* een paard is 5 legers */
Object.assign(BORD, {
  kaart: () => $('bord'),
  /* hoe groot is het vak waarin gevochten wordt, en hoe scherp moet het doek zijn? */
  vlak: () => [$('veld').clientWidth, $('veld').clientHeight, Math.min(2, (devicePixelRatio || 1) * PODIUM.s)],
  schaal: () => { const [w, h] = BORD.vlak(); return Math.min(w / BORD.maat[0], h / BORD.maat[1]); },
  plek: f => ({ x: T[f].plek[0], y: T[f].plek[1] }),
  scherm: p => { const [w, h] = BORD.vlak(), s = BORD.schaal(); return { x: (w - BORD.maat[0] * s) / 2 + p.x * s, y: (h - BORD.maat[1] * s) / 2 + p.y * s }; },
});
