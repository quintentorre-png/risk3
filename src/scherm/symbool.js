/* SYM · de vaste set symbolen, getekend door PixelLab in de stijl van de pictogramkaarten (Q, 28-12 19:18 UTC: "eindelijk goed").
   Overal in het spel staan dezelfde: deals, seinen, logboek, uitleg en de laars op het bord (st-tekens, goedgekeurd door Q 28-12).
   Nieuw symbool: laat PixelLab het bij de anderen tekenen en haal het door tools/symbolen.py. */
const SYM = (() => {
  const pad = k => `assets/sym/${k}.webp`, beeld = {};
  const img = (k, klas = 'ic') => `<img class="${klas}" src="${pad(k)}" alt="">`;
  /* voor op een doek: het beeld, of null zolang het laadt */
  const plaat = k => { const i = beeld[k] || (beeld[k] = Object.assign(new Image(), { src: pad(k) })); return i.complete && i.naturalWidth ? i : null; };
  addEventListener('load', () => plaat('laars'));
  return { pad, img, plaat };
})();
