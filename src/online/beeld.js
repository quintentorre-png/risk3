/* BEELD · tekenhulpjes die de tv en de telefoon delen. Kleuren en namen komen altijd uit PC en PN, stukken uit WERELD. */
const OBEELD = (() => {
  const INKT = '#18121e', bord0 = () => typeof WERELD_BORD !== 'undefined' ? `<image href="${WERELD_BORD.kaal}" width="${WERELD_BORD.maat[0]}" height="${WERELD_BORD.maat[1]}" preserveAspectRatio="none"/>` : '<image href="assets/bord/zee.webp" x="-700" y="-205" width="2800" height="1500"/>'; /* het bord als beeld, voor uitsneden: Kruisvuur of het bord uit WERELD_BORD */
  /* tekst op een vlak in de spelerskleur, en het randje om die kleur: uit wereld.js als die ze geeft */
  const tekst = p => typeof PT === 'undefined' ? INKT : PT[p], rand = p => typeof PR === 'undefined' ? INKT : PR[p], kleur = p => p < 0 ? '#b9b3bf' : PC[p];
  const vak = p => `--c:${kleur(p)};--ct:${p < 0 ? INKT : tekst(p)};--cr:${p < 0 ? INKT : rand(p)}`;
  const stuk = (p, soort = 'leger') => `<img class="o-stuk" src="assets/stuk/${soort}${p < 0 ? 'b' : p}.webp" alt="">`;
  /* de kelk met water: g is de breedte */
  const kelk = (n, g) => `<div class="o-kelk" style="--g:${g}px"><div class="o-raam"><i style="height:${Math.min(94, n * 11)}%"></i></div><img src="assets/mana/kelkD.webp" alt=""><b aria-label="${n} mana">${n}</b></div>`;
  const zegel = k => `<img class="o-zegel" src="${typeof SCHETSLAAG === 'undefined' ? 'assets/zegel/achter.webp' : SCHETSLAAG.zegelUrl(k)}" alt="${String(ZK[k] || '').replace(/&shy;/g, '')}">`;
  const omtrek = (f, kl, w = 9, klas = '') => `<path d="${T[f].d}" fill="none" stroke="${INKT}" stroke-width="${w + 6}" stroke-linejoin="round" opacity=".6"/><path class="${klas}" d="${T[f].d}" fill="none" stroke="${kl}" stroke-width="${w}" stroke-linejoin="round"/>`;
  /* een pijl tussen twee gebieden, met een rand die op elke ondergrond te zien is */
  const pijl = (a, b, p) => {
    const [x, y] = PL[a].leg, [q, r] = PL[b].leg, l = Math.hypot(q - x, r - y) || 1, u = (q - x) / l, v = (r - y) / l, s = [x + u * 40, y + v * 40], e = [q - u * 66, r - v * 66], kl = kleur(p), rd = p < 0 ? INKT : rand(p);
    const d = `M${s}L${e}`, t = `M${e[0] + u * 28} ${e[1] + v * 28}L${e[0] - v * 21} ${e[1] + u * 21}L${e[0] + v * 21} ${e[1] - u * 21}Z`;
    return `<path d="${d}" stroke="${rd}" stroke-width="22" stroke-linecap="round"/><path d="${t}" fill="${kl}" stroke="${rd}" stroke-width="10" stroke-linejoin="round"/><path d="${d}" stroke="${kl}" stroke-width="12" stroke-linecap="round"/><path d="${t}" fill="${kl}"/>`;
  };
  /* wat iemand nu kiest: van, naar en het gebied waar hij op staat. De tv en de telefoon tekenen hiermee hetzelfde */
  const licht = (w, p) => {
    let q = ''; const doel = w.naar !== undefined ? w.naar : w.f;
    if (w.kan) q += w.kan.filter(f => f !== doel && f !== w.van).map(f => omtrek(f, '#fff', 6, 'o-puls')).join('');
    /* aanvallen: het doel is rood en het leger stapt zelf naar de grens (AANVALSTAP), dus geen pijl */
    if (S.vraag && S.vraag.t === 'aanval' && w.van !== undefined && doel !== undefined && doel !== w.van) return GRENS.achter(q + omtrek(w.van, '#ecc43e', 9) + omtrek(doel, '#c8321f', 9));
    if (w.van !== undefined) q += omtrek(w.van, p < 0 ? '#fff' : kleur(p), 11);
    if (doel !== undefined && doel !== w.van) q += `<path d="${T[doel].d}" fill="#ffe08a" fill-opacity=".3"/>` + omtrek(doel, '#ffd23f', 13); else if (doel !== undefined) q += omtrek(doel, '#ffd23f', 13);
    q = GRENS.achter(q); /* de lijnen achter de gebouwen; de pijl en het getal erboven */
    if (w.van !== undefined && doel !== undefined && doel !== w.van) { q += pijl(w.van, doel, p);
      if (w.n) { const a = PL[w.van].leg, b = PL[doel].leg; q += `<g transform="translate(${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2})"><circle r="27" fill="${INKT}" stroke="#ffd23f" stroke-width="4"/>${WERELD.getal(w.n, 34)}</g>`; } }
    return q;
  };
  /* alles wat op het bord staat, voor de kleine kaart op de telefoon */
  const stukken = () => {
    const l = []; T.forEach((t, i) => { S.c[i].forEach((c, j) => { const p = PL[i].s[j]; if (p) l.push([p[1], `<g transform="translate(${p[0]} ${p[1] + 14})">${WERELD.stad(c)}</g>`]); });
      const [x, y] = PL[i].leg; if (S.a[i]) l.push([y, `<g transform="translate(${x} ${y})">${WERELD.leger(S.a[i], S.o[i], false, i)}</g>`]);
      if (S.bom.some(b => b.f === i)) { const [a, b] = WERELD.bomPlek(i); l.push([y + 1, `<g transform="translate(${a} ${b})">${WERELD.zon}</g>`]); } });
    l.push(...MUUR.dingen(MUUR.opBord())); l.push([-1, MUUR.voet(MUUR.open())]);
    l.push(...WERELD.ervoor(true)); if (S.z.arend != null) l.push([-1, GRENS.achter(AREND.rand(S.z.arend))], AREND.opBord(S.z.arend));
    return l.sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
  };
  const stenen = (l, p, vanaf = 5) => `<div class="o-stenen" style="${vak(p)}">${l.map(n => `<span class="${n >= vanaf ? 'r' : ''}">${n}</span>`).join('')}</div>`;
  /* de laatste worp van dit gevecht, met per kant vanaf welk cijfer het raak is */
  const worp = g => { const x = g.st ? { st: g.st, gen: g.genegeerd, vanaf: g.vanaf } : g.vorig; return x && x.st ? { st: x.st, gen: x.gen || [], vanaf: x.vanaf || raakNu(S) } : null; };
  /* wie is er aan de beurt (ook als een ander even iets moet kiezen), en wie komt daarna */
  const beurtVan = () => { const v = S.vraag; if (v && v.t === 'beurt') return v.p; const x = (S.todo || []).find(t => t.d === 'naBeurt'); return x ? x.p : S.g ? S.g.p : v ? v.p : -1; };
  const daarna = p => { if (p < 0 || !S.rd) return -1; for (let i = 1; i < 4; i++) { const q = (p + i) % 4; if (!S.pas[q]) return q; } return -1; };
  return { INKT, get BORD0() { return bord0(); }, tekst, rand, kleur, vak, stuk, kelk, zegel, omtrek, pijl, licht, stukken, stenen, worp, beurtVan, daarna };
})();
