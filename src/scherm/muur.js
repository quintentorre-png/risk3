/* MUUR · de muren van De Muur op het bord (Q, 30-12: 3 muren om een gebied, helemaal dicht). Een muur staat op de grens tussen twee gebieden.
   De lijn van een grens wordt één keer uit de vorm van de twee gebieden gehaald, dus een nieuw bord werkt vanzelf. Raken twee gebieden elkaar niet (twee
   mijnen), dan komt er een stukje muur voor allebei de ingangen.
   dingen(muren, weg)   stukken om tussen de legers en gebouwen te leggen, [diepte, svg]
   voet(muren)     de gestippelde fundering, voor een grens die je nog kunt kiezen */
const MUUR = (() => {
  const INKT = '#18121e', STEEN = '#cfc3b2', TOP = '#efe4cd', ZIJ = '#94848c', HOOG = 24, R = n => Math.round(n * 10) / 10;
  const sleutel = m => Math.min(m.a, m.b) + '-' + Math.max(m.a, m.b);
  const punten = f => { const l = [...T[f].d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map(x => [+x[1], +x[2]]), r = []; l.forEach((a, i) => { const b = l[(i + 1) % l.length], n = Math.max(1, Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14)); for (let k = 0; k < n; k++) r.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }); return r; };
  const tot = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  const voorDeur = (f, g) => { const [x, y] = PL[f].leg, [u] = PL[g].leg, k = u < x ? -1 : 1; return Array.from({ length: 8 }, (_, i) => [x + k * 34 + (i - 3.5) * 13, y + 34 + Math.sin(i / 7 * Math.PI) * 9]); };
  const klaar = {}, vorm = {};
  /* de lijn(en) van een grens */
  const lijnen = m => { const k = sleutel(m); if (klaar[k]) return klaar[k]; const [a, b] = k.split('-').map(Number), A = vorm[a] = vorm[a] || punten(a), B = vorm[b] = vorm[b] || punten(b);
    const ok = A.map(p => B.some((q, i) => tot(p, q, B[(i + 1) % B.length]) < 7)), n = A.length; let best = [], nu = []; const s = ok.findIndex((x, i) => x && !ok[(i + n - 1) % n]);
    if (s >= 0) for (let i = 0; i < n; i++) if (ok[(s + i) % n]) { nu.push(A[(s + i) % n]); if (nu.length > best.length) best = nu; } else nu = [];
    return klaar[k] = best.length > 2 ? [best] : [voorDeur(a, b), voorDeur(b, a)]; };
  /* een muur staat overeind, met kantelen, en om de zoveel meter een toren. Een blijvende muur heeft een gouden vaan */
  const muur = (l, vast) => { const st = [], H = HOOG;
    for (let i = 1; i < l.length; i++) { const [[x, y], [u, v]] = [l[i - 1], l[i]].map(q => q.map(R)).sort((p, q) => p[0] - q[0]), steil = Math.abs(v - y) > Math.abs(u - x) * 1.4;
      st.push([Math.max(y, v), `<path d="M${x} ${y}L${u} ${v}V${R(v - H)}L${x} ${R(y - H)}Z" fill="${steil ? ZIJ : STEEN}" stroke="${INKT}" stroke-width="3" stroke-linejoin="round"/><path d="M${x} ${R(y - 9)}L${u} ${R(v - 9)}M${R((x + u) / 2)} ${R((y + v) / 2 - 9)}V${R((y + v) / 2 - H + 2)}" stroke="${INKT}" stroke-width="1.6" opacity=".65"/>` + (i % 2 ? `<path d="M${x} ${R(y - H - 9)}L${u} ${R(v - H - 9)}V${R(v - H + 1)}L${x} ${R(y - H + 1)}Z" fill="${TOP}" stroke="${INKT}" stroke-width="2.6" stroke-linejoin="round"/>` : '')]); }
    const stap = Math.max(6, Math.ceil((l.length - 1) / Math.max(1, Math.round((l.length - 1) / 9)))), t = new Set([0, l.length - 1]); for (let i = stap; i < l.length - 4; i += stap) t.add(i); const midden = [...t].sort((a, b) => a - b)[t.size >> 1];
    for (const i of t) { const [x, y] = l[i].map(R), g = (a, b) => `${R(x + a)} ${R(y + b)}`;
      st.push([y + 3, `<path d="M${g(-14, 5)}V${R(y - 42)}H${R(x + 14)}V${R(y + 5)}Z" fill="${STEEN}" stroke="${INKT}" stroke-width="3.2"/><path d="M${g(4, 4)}V${R(y - 41)}H${R(x + 13)}V${R(y + 4)}Z" fill="${ZIJ}"/><path d="M${g(-18, -41)}V${R(y - 56)}H${R(x - 9)}V${R(y - 50)}H${R(x - 4)}V${R(y - 56)}H${R(x + 4)}V${R(y - 50)}H${R(x + 9)}V${R(y - 56)}H${R(x + 18)}V${R(y - 41)}Z" fill="${TOP}" stroke="${INKT}" stroke-width="3"/><path d="M${g(-3, -20)}v-10h5v10z" fill="${INKT}"/>`
        + (vast && i === midden ? `<path d="M${g(0, -52)}V${R(y - 92)}" stroke="${INKT}" stroke-width="3.5"/><path d="M${g(1, -92)}L${g(36, -82)}L${g(1, -70)}Z" fill="#ecc43e" stroke="${INKT}" stroke-width="2.6"/>` : '')]); }
    return st; };
  const dingen = (l, weg = () => false) => l.flatMap(m => lijnen(m).flatMap(x => muur(x, m.vast)).map(([z, h]) => [z, `<g class="w-muur" data-muur="${sleutel(m)}" ${weg(sleutel(m)) ? 'style="display:none"' : ''}>${h}</g>`]));
  const voet = l => l.flatMap(m => lijnen(m).map(x => { const d = 'M' + x.map(p => p.map(R).join(' ')).join('L'); return `<path d="${d}" fill="none" stroke="${INKT}" stroke-width="15" stroke-linecap="round" opacity=".7"/><path d="${d}" fill="none" stroke="#ecc43e" stroke-width="8" stroke-linecap="round" stroke-dasharray="3 15"/>`; })).join('');
  /* waar de speler nu mee bezig is: ui.f het gebied, ui.muren de gekozen buren, ui.vast welke blijft */
  const bezig = () => { const v = typeof S !== 'undefined' && S && S.vraag; return v && v.t === 'muur' && LEGERBLAD.mag() && ui.f !== undefined ? v : null; };
  const nodig = v => Math.min(v.n, muurVrij(S, ui.f).length), gekozen = () => ui.muren || [];
  const opBord = () => [...(S.muur || []), ...(bezig() ? gekozen().map(b => ({ a: ui.f, b, vast: b === ui.vast })) : [])];
  const open = () => { const v = bezig(); return v && gekozen().length < nodig(v) ? muurVrij(S, ui.f).filter(b => !gekozen().includes(b)).map(b => ({ a: ui.f, b })) : []; };
  /* aantikken: eerst het gebied, dan de buren aan de andere kant; staan ze er alle drie en blijft er een, dan kies je welke */
  const kan = () => { const v = S.vraag; if (ui.f === undefined) return T.map((_, f) => f).filter(f => muurVrij(S, f).length); return gekozen().length >= nodig(v) ? gekozen() : muurVrij(S, ui.f); };
  const tik = f => { const v = S.vraag; if (ui.f === undefined) { ui.f = f; const l = muurVrij(S, f); ui.muren = l.length <= v.n ? l.slice() : []; ui.vast = undefined; return; }
    const l = gekozen(); if (l.length >= nodig(v) && v.sterk && l.includes(f)) { ui.vast = ui.vast === f ? undefined : f; return; }
    if (l.includes(f)) ui.muren = l.filter(x => x !== f); else if (l.length < nodig(v)) ui.muren = [...l, f]; };
  const af = () => { const v = bezig(); return !!v && gekozen().length === nodig(v) && (!v.sterk || !gekozen().length || ui.vast !== undefined); };
  return { dingen, voet, sleutel, lijnen, opBord, open, kan, tik, af, nodig, gekozen };
})();
