/* CONTRACT · de open contracten van Het Duivelspact op het bord (regels/pact.js). Alles ligt open op tafel: iedereen ziet waar ze liggen en wat ze opleveren.
   stuk(c, p)   de rol met zijn zegel, wat je krijgt en hoeveel, met het midden op 0,0. c = {f, k}, n = het getal dat erop staat
   dingen()     alle rollen om op het bord te leggen, [diepte, svg]      plek(f)  waar de rol bij gebied f ligt
   loon(p, k)   wat het volgende contract van soort k oplevert            woord(k, n)  hetzelfde in woorden */
const CONTRACT = (() => {
  const BEELD = [p => [`assets/stuk/leger${p}.webp`, 38, 52], () => ['assets/kaart/arcana/rug.webp', 33, 46], () => ['assets/stad/vesting.webp', 42, 58]];
  const loon = (p, k) => pactLoon(k, S.pact[p].st[k] + 1), woord = (k, n) => k === 0 ? leg1(n) : k === 1 ? `${n} minor arcana` : `${n} ${n === 1 ? 'stad' : 'steden'}`;
  const plek = f => { const [x, y] = WERELD.legerPlek(f); return [x - 72, y - 14]; };
  const stuk = (k, p, n) => { const [b, w, h] = BEELD[k](p);
    return `<g transform="scale(1.22)"><ellipse cy="36" rx="36" ry="8" fill="#18121e" opacity=".4"/><image href="assets/stuk/contract.webp" x="-46" y="-46" width="92" height="92"/><image href="${b}" x="${4 - w / 2}" y="${-6 - h / 2}" width="${w}" height="${h}"/>`
      + `<circle cx="-25" cy="24" r="17" fill="${PC[p]}" stroke="#18121e" stroke-width="4"/><text x="-25" y="33" text-anchor="middle" font-family="Kopletter,Alegreya Sans,serif" font-weight="700" font-size="27" fill="${PT[p]}">${n}</text></g>`; };
  const alle = s => s && s.pact ? s.pact.flatMap((x, p) => x ? x.c.map(c => ({ ...c, p, n: pactLoon(c.k, x.st[c.k] + 1) })) : []) : [];
  const dingen = (weg = () => false) => alle(S).map(c => { const [x, y] = plek(c.f); return [3000 + y, `<g id="w-contract-${c.p}-${c.f}" pointer-events="none" transform="translate(${x} ${y})" ${weg(c.p + '-' + c.f) ? 'style="display:none"' : ''}>${stuk(c.k, c.p, c.n)}</g>`]; });
  return { stuk, dingen, plek, loon, woord, alle };
})();
