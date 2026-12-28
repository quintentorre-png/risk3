/* NEVEL · wat er boven het land hangt (Q koos nevelA, 28-12): de getekende wolken van de tarotkaarten.
   Op de heide drijven ze laag voorbij, om de bergtoppen hangen ze en daar sneeuwt het. Uit de schoorsteen van een
   boerderij komt iets anders: een dun lint rook dat omhoog kringelt. Hoort bij de sfeer die altijd doorloopt (wereld-leven.js);
   de beweging zelf staat in nevel.css. */
const NEVEL = (() => {
  /* Kruisvuur: vaste landen. Een ander bord (WERELD_BORD): de manavelden en de bergen van dat bord */
  const ANDER = typeof WERELD_BORD !== 'undefined', soort = s => WERELD_VELD.flatMap((v, f) => v.t === s ? [f] : []);
  const HEIDE = ANDER ? soort('Manaveld') : [9, 10, 11, 12], BERG = ANDER ? soort('Berg') : [3, 4, 7, 8];
  const r = (a, b, k) => a + (b - a) * ((Math.sin(k * 127.1 + 9.7) * 43758.5453 % 1 + 1) % 1);
  const beeld = (n, b, h) => `<image href="assets/nevel/${n}.webp" x="${-b / 2}" y="${-h / 2}" width="${b}" height="${h}"/>`;
  const op = (x, y, s) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${s}</g>`;
  const doe = (klas, duur, voor, s) => `<g class="${klas}" style="animation-duration:${duur}s;animation-delay:-${voor.toFixed(1)}s">${s}</g>`;
  /* een op de vijf wolken blijft weg, netjes verdeeld over het bord (Q, 28-12 20:20 UTC: 20% minder wolken) */
  let teller = 0; const mag = () => teller++ % 5 !== 2;
  const heide = V => HEIDE.map((f, j) => [0, 1, 2].filter(mag).map(i => op(V[f].c[0], V[f].c[1] - 62 + i * 52, doe('nv-drijf', 34, 34 * ((i / 3 + j * .17) % 1), beeld('wolk' + (i + j) % 6, 82 + i * 13, 50 + i * 8)))).join('')).join('');
  const sneeuw = (x, y, j) => Array.from({ length: 7 }, (_, i) => { const k = i + j * 7, m = r(12, 19, k + 40);
    return op(x + r(-54, 54, k + 3), y - 30, doe('nv-val', r(7, 10, k).toFixed(1), r(0, 10, k + 11), doe('nv-tol', r(3.4, 5, k).toFixed(1), i, beeld('vlok' + k % 4, m, m)))); }).join('');
  const berg = V => BERG.map((f, j) => { const [x, y] = V[f].c;
    return sneeuw(x, y, j) + (mag() ? op(x - 24, y - 52, doe('nv-hang', 17, j * 3, beeld('wolk' + j, 96, 58))) : '') + (mag() ? op(x + 34, y - 36, doe('nv-hang', 21, j * 5 + 2, beeld('wolk' + (j + 3) % 6, 74, 45))) : ''); }).join('');
  /* de rook groeit uit de schoorsteen, waait iets opzij en lost bovenaan op */
  const LINT = [[2, 20, 54], [3, 25, 62], [1, 22, 38]];
  const rook = L => L.map(([x, y], k) => op(x, y, [0, 1].map(i => { const [n, b, h] = LINT[(i + k) % 3];
    return doe('nv-rook', 9, i * 4.5 + k * 1.3, `<image href="assets/nevel/rook${n}.webp" x="${-b / 2}" y="${-h}" width="${b}" height="${h}" preserveAspectRatio="none"/>`); }).join(''))).join('');
  const laag = D => (teller = 0, `<g class="nevel">${rook(D.rook)}${heide(WERELD_VELD)}${berg(WERELD_VELD)}</g>`);
  return { laag };
})();
