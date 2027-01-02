/* MUUR · de barrières van De Vrouw op het bord (Q, 30-12: 3 om een gebied, helemaal dicht). Op elke grens staan stukken karton naast elkaar, hoe langer de grens hoe meer:
   doornhagen gaan aan het einde van de ronde weg, witte muren blijven staan (Q, 30-12 10:49 UTC: een logisch aantal per grens; geen stofwolken).
   De lijn van een grens wordt één keer uit de vorm van de twee gebieden gehaald, dus een nieuw bord werkt vanzelf. Raken twee gebieden elkaar niet (twee
   mijnen), dan komt er een klein stuk voor allebei de ingangen.
   plekken(m)      waar de stukken van een grens staan: [{x, y, b}], b = hoe breed
   stuk(m, q)      de tekening van één stuk, met zijn voet op 0,0. De laag .op beweegt, de schaduw .sch blijft liggen
   dingen(muren, weg)   alles om tussen de legers en gebouwen te leggen, [diepte, svg]
   voet(muren)     de gestippelde grens, voor een grens die je nog kunt kiezen */
const MUUR = (() => {
  const INKT = '#18121e', R = n => Math.round(n * 10) / 10;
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
  /* de rekensom (Q, 30-12: "een logisch aantal per grens"): één stuk per STUK lengte, dus een korte grens krijgt er 1 en de langste 6. De stukken staan op gelijke
     afstand en zijn net zo breed als hun deel van de grens. Elk stuk mag een klein beetje opzij als daar een gebouw of een leger staat */
  const plaats = {}, STUK = 82, SMAL = 72, BREED = 98, DEUR = 86;
  const lengte = l => l.reduce((n, q, i) => i ? n + Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) : 0, 0), aantal = l => Math.max(1, Math.round(lengte(l) / STUK));
  const langs = (l, u) => { let d = lengte(l) * u, j = 1; for (; j < l.length - 1; j++) { const n = Math.hypot(l[j][0] - l[j - 1][0], l[j][1] - l[j - 1][1]); if (d <= n) break; d -= n; } const n = Math.hypot(l[j][0] - l[j - 1][0], l[j][1] - l[j - 1][1]) || 1, v = Math.min(1, d / n); return [l[j - 1][0] + (l[j][0] - l[j - 1][0]) * v, l[j - 1][1] + (l[j][1] - l[j - 1][1]) * v]; };
  const inDeWeg = (m, a, y, b) => { let fout = 0; for (const g of STAAN.GEBOUW) fout += STAAN.raakt(g, a, y, b * .42, b * .4); for (const f of [m.a, m.b]) { const [p, q] = PL[f].leg, dx = Math.abs(p - a) / (b * .5 + 24), dy = Math.abs(q - y + 8) / 44; fout += Math.max(0, 1 - Math.max(dx, dy)) * 1.4; /* het getal staat rechts onder het leger */ fout += Math.max(0, 1 - Math.max(Math.abs(p + 58 - a) / (b * .5 + 18), Math.abs(q + 22 - y + b * .22) / 34)) * .7; } return fout; };
  const plekken = m => { const k = sleutel(m); if (plaats[k]) return plaats[k]; const L = lijnen(m), deur = L.length > 1;
    return plaats[k] = L.flatMap(l => { const n = deur ? 1 : aantal(l), b = deur ? DEUR : Math.max(SMAL, Math.min(BREED, lengte(l) / n));
      return Array.from({ length: n }, (_, i) => { let best = null; for (const o of deur ? [0] : [0, -.12, .12, -.24, .24]) { const [a, y0] = langs(l, (i + .5 + o) / n), y = y0 + 14, fout = Math.abs(o) * 1.5 + inDeWeg(m, a, y, b); if (!best || fout < best[0]) best = [fout, a, y]; } return { x: R(best[1]), y: R(best[2]), b: R(b) }; }); }); };
  /* breed en hoog van de beelden in assets/stuk */
  const BEELD = { doorn: ['muur-doorn', 520, 372], steen: ['muur-steen', 520, 263] }, MAAT = { doorn: 1.06, steen: 1 };
  const stuk = (m, q) => { const s = m.vast ? 'steen' : 'doorn', [n, w, h] = BEELD[s], b = q.b * MAAT[s], H = b * h / w, nacht = NACHT.kan && NACHT.diep ? ` style="filter:brightness(${(1 - NACHT.diep * .6).toFixed(2)})"` : '';
    return `<ellipse class="sch" rx="${R(b * .5)}" ry="${R(b * .075)}" cy="1" fill="${INKT}" opacity=".42"/><g class="op"><image href="assets/stuk/${n}.webp" x="${R(-b / 2)}" y="${R(4 - H)}" width="${R(b)}" height="${R(H)}"${nacht}/></g>`; };
  const dingen = (l, weg = () => false) => l.flatMap(m => plekken(m).map(q => [q.y, `<g class="w-muur" data-muur="${sleutel(m)}" transform="translate(${q.x} ${q.y})" ${weg(sleutel(m)) ? 'style="display:none"' : ''}>${stuk(m, q)}</g>`]));
  const voet = l => l.flatMap(m => lijnen(m).map(x => { const d = 'M' + x.map(p => p.map(R).join(' ')).join('L'); return `<path d="${d}" fill="none" stroke="${INKT}" stroke-width="15" stroke-linecap="round" opacity=".7"/><path d="${d}" fill="none" stroke="#ecc43e" stroke-width="8" stroke-linecap="round" stroke-dasharray="3 15"/>`; })).join('');
  /* De Vrouw met de upgrade: je kiest twee buren van v.f, daar komt de muur. ui.muren = de gekozen buren */
  const bezig = () => { const v = typeof S !== 'undefined' && S && S.vraag; return v && v.t === 'muur' && LEGERBLAD.mag() ? v : null; };
  const vrij = () => muurVrij(S, S.vraag.f), nodig = v => Math.min(v.n, muurVrij(S, v.f).length), gekozen = () => ui.muren || [];
  /* zelf een muur zetten (De Waterspuwers, regels/muren.js): eerst een gebied van jou, dan het gebied aan de andere kant. ui.van en ui.naar. Een muur tussen twee gebieden van jezelf mag, maar alleen als er niets anders over is */
  const zelf = () => { const v = typeof S !== 'undefined' && S && S.vraag; return v && v.t === 'zetmuur' && LEGERBLAD.mag() ? v : null; };
  const over = f => { const ander = g => muurVrij(S, g).filter(n => S.o[n] !== S.vraag.p), l = ander(f); return l.length || van(S, S.vraag.p).some(g => ander(g).length) ? l : muurVrij(S, f); };
  const mijn = () => van(S, S.vraag.p).filter(f => over(f).length);
  const kanZelf = () => ui.van === undefined ? mijn() : [...new Set([...over(ui.van), ...mijn()])];
  const tikZelf = f => { if (ui.van !== undefined && over(ui.van).includes(f)) ui.naar = ui.naar === f ? undefined : f; else { ui.van = ui.van === f ? undefined : f; ui.naar = undefined; } };
  const opBord = () => { if (zelf()) return [...S.muur, ...(ui.van !== undefined && ui.naar !== undefined ? [{ a: ui.van, b: ui.naar, vast: 1 }] : [])]; const v = bezig(); return [...(S.muur || []), ...(v ? gekozen().map(b => ({ a: v.f, b, vast: 1 })) : [])]; };
  const open = () => { if (zelf()) return ui.van !== undefined && ui.naar === undefined ? over(ui.van).map(b => ({ a: ui.van, b })) : []; const v = bezig(); return v && gekozen().length < nodig(v) ? vrij().filter(b => !gekozen().includes(b)).map(b => ({ a: v.f, b })) : []; };
  const kan = () => gekozen().length >= nodig(S.vraag) ? gekozen() : vrij();
  const tik = f => { const l = gekozen(); if (l.includes(f)) ui.muren = l.filter(x => x !== f); else if (l.length < nodig(S.vraag)) ui.muren = [...l, f]; };
  return { dingen, plekken, stuk, voet, sleutel, lijnen, opBord, open, kan, tik, kanZelf, tikZelf, nodig, gekozen };
})();
