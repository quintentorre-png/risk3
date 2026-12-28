/* Komt uit het ontwerp van de weegschaal (voorstel 2, Q 27-12 19:01 UTC), en wordt sinds 28-12 gewoon hier aangepast.
   WR.zetIk(p) zegt wie er aan het scherm zit. Het wegen zelf staat in src/bots/politiek.js. */
/* TEKEN · de losse beelden: de symbolen, de weegschaal, koppen en de kaart */
const WT = (() => {
  const pic = k => `<svg class="pic" viewBox="-22 -22 44 44" aria-hidden="true">${PIC[k] || IC[k] || ''}</svg>`;
  /* een stukje bord in een rondje, zodat je ziet over welk gebied het gaat */
  const plaatje = f => { const [x, y] = PL[f].leg; return `<svg class="gebied" viewBox="${x - 88} ${y - 95} 176 176" aria-hidden="true">${OBEELD.BORD0}${GRENS.achter(`<path d="${T[f].d}" fill="${S.o[f] < 0 ? '#fff' : PC[S.o[f]]}" fill-opacity=".22" stroke="${S.o[f] < 0 ? '#fff' : PC[S.o[f]]}" stroke-width="13"/>`)}</svg>`; };
  /* een symbool: het getekende rondje, met onderin over welk gebied of welke speler het gaat */
  const munt = (id, t = {}) => `<span class="mu ${WR.dreigt(id) ? 'dr' : ''}"><img src="assets/deal/t-${id}.webp" alt="">${t.f !== undefined ? `<i class="plek">${plaatje(t.f)}</i>` : t.q !== undefined ? `<i class="plek wie" style="background:${PC[t.q]}"><img src="assets/stuk/leger${t.q}.webp" alt=""></i>` : ''}</span>`;
  /* de kop van een speler met een gezicht (dezelfde koppen als in de animaties) */
  const KOP = {}; const kop = (p, st = 'rust', kx = 0) => { const s = p + st + kx; if (KOP[s]) return KOP[s]; const d = document.createElement('canvas'); d.width = d.height = 280; const x = d.getContext('2d'); SCHETSLAAG.wie(null); SCHETS.zet({ c: x, basis: new DOMMatrix(), haak: {} }); SCHETSLAAG.h.portret(p, 140, 136, 1.34, false, .2, st, kx, .4); return KOP[s] = d.toDataURL(); };
  const GEZICHT = { leeg: 'rust', ja: 'blij', twijfel: 'sluw', nee: 'boos', bang: 'bang', past: 'rust', vraag: 'verrast', wacht: 'sluw' };
  const WOORD = { leeg: '', ja: 'Graag', twijfel: 'Twijfelt', nee: 'Nee', bang: 'Schrikt', past: 'Past niet', vraag: 'Wat wil je?', wacht: '' };
  const kopImg = (p, m, kl = '') => `<img class="kop ${kl} k-${m.st}" src="${kop(p, GEZICHT[m.st], m.st === 'leeg' ? 0 : -.8)}" alt="${PN[p]}">`;

  /* de weegschaal: b = breedte van de balk. Alles hangt aan het draaipunt, dus alleen de hoek verandert */
  const M = b => { const e = b / 388, s = b * .37 / 147; return { e, s, px: b * .5 + b * .185, py: 30 * e + b * .1, arm: 176 * e, haak: 15 * e, sb: 147 * s, sh: 229 * s, hoog: b * .86, zh: b * .7, breed: b * 1.37 }; };
  const inWoord = t => t.k === 'wending' ? `De Wending voor ${naam(t.f)}` : inWoorden(t);
  const hoeken = {};
  const schaal = (id, D, q, b, tok, klik = true) => { const m = M(b), zelf = D.van !== undefined ? D.van : q, laatste = D.laatste, zk = D.van !== undefined ? 'mij' : 'hem';
    const vak = kant => { const l = D[kant].map((t, i) => [t, i]), n = l.length + (kant === zk && D.straf !== undefined ? 1 : 0);
      const stap = tok * .92, rij = [[0], [0], [-.5, .5], [-.5, .5, 0], [-.5, .5, -.5, .5], [-.78, 0, .78, -.42, .42]][Math.min(5, l.length)], beneden = l.length === 5 ? 3 : 2;
      const op = l.map(([t, i], j) => { const x = rij[j] * stap, y = j >= beneden ? -tok * .8 : 0; return `<button type="button" class="tok op ${x < 0 ? 'li' : ''} ${t.nr === laatste ? 'nieuw' : ''} ${t.erbij ? 'erbij' : ''}" data-op="${kant}:${i}" style="left:${m.sb / 2 + x - tok / 2}px;top:${m.sh * .8 + y - tok}px;width:${tok}px;height:${tok}px" aria-label="${inWoord(t)}" ${klik ? '' : 'disabled'}>${munt(WR.idVan(t), t)}</button>`; }).join('');
      const g = tok * 1.3, zw = kant === zk && D.straf !== undefined ? `<button type="button" class="tok op ${D.laatste === 'zwaard' ? 'nieuw' : ''}" data-op="zwaard:0" style="left:${m.sb / 2 - g / 2}px;top:${m.sh * .8 - g}px;width:${g}px;height:${g}px" aria-label="Dreigen met ${D.met === 'oordeel' ? 'Het Oordeel' : 'een aanval'} op ${naam(D.straf)}" ${klik && D.van === undefined ? '' : 'disabled'}>${munt(D.met === 'oordeel' ? 'dreigO' : 'dreigA', { f: D.straf })}</button>` : '';
      return `<div class="schaal ${kant}" data-kant="${kant}" style="width:${m.sb}px;height:${m.sh}px"><img class="ketting" src="assets/deal/schaal.webp" alt=""><i class="raakvlak"></i>${n ? op + zw : ''}<img class="kom" src="assets/deal/schaal.webp" alt=""></div>`; };
    return `<div class="weeg" data-weeg="${id}" data-b="${b}" style="width:${m.breed}px;height:${m.hoog + m.py * .3}px"><img class="zuil" src="assets/deal/zuil.webp" alt="" style="height:${m.zh}px;left:${m.px}px;top:${m.py + 4 * m.e}px">${vak('mij')}${vak('hem')}<img class="arm" src="assets/deal/balk.webp" alt="" style="width:${b}px;left:${m.px - b / 2}px;top:${m.py - 27 * m.e}px"></div>`; };
  const zet = (el, a) => { const m = M(+el.dataset.b), r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); el.querySelector('.arm').style.transform = `rotate(${a}deg)`;
    el.querySelectorAll('.schaal').forEach(e => { const z = e.dataset.kant === 'mij' ? -1 : 1, x = z * m.arm, y = m.haak; e.style.transform = `translate(${m.px + x * c - y * s - m.sb / 2}px,${m.py + x * s + y * c - 6 * m.s}px)`; }); };
  /* de balk zwaait naar zijn nieuwe stand; hij begint waar hij was */
  const zwaai = (wortel, naar) => wortel.querySelectorAll('.weeg').forEach(el => { const id = el.dataset.weeg, h = hoeken[id] || (hoeken[id] = { a: 0 }), a = naar(id); zet(el, h.a); gsap.killTweensOf(h);
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { h.a = a; zet(el, a); } else gsap.to(h, { a, duration: 1.3, ease: 'elastic.out(1,.42)', onUpdate: () => zet(el, h.a) }); });

  /* het bord als tekening. kan = de gebieden die je mag kiezen */
  let vakken; const vak = f => { if (!vakken) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.innerHTML = T.map(t => `<path d="${t.d}"/>`).join(''); document.body.append(s); vakken = [...s.children].map(p => { const b = p.getBBox(); return [b.x, b.y, b.x + b.width, b.y + b.height]; }); s.remove(); } return vakken[f]; };
  const ZEE = '<defs><linearGradient id="zo" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1b4a73" stop-opacity="0"/><stop offset="1" stop-color="#1b4a73"/></linearGradient><linearGradient id="zb" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#1b4a73" stop-opacity="0"/><stop offset="1" stop-color="#1b4a73"/></linearGradient></defs><rect x="-3000" y="-3000" width="8000" height="8000" fill="#1b4a73"/>', ZEE2 = '<rect x="-700" y="1130" width="2800" height="166" fill="url(#zo)"/><rect x="-700" y="-206" width="2800" height="130" fill="url(#zb)"/>';
  const kaart = (id, vb, kan) => `<svg class="land" id="${id}" viewBox="${vb.map(n => n.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid slice">${ZEE}${OBEELD.BORD0}${ZEE2}<image href="${BEZIT.beeld(S.o)}" ${BEZIT.MAAT}/>${WERELD.HOOG}<g class="kies">${kan ? kiesvlak(kan) : ''}</g><g pointer-events="none">${OBEELD.stukken()}</g></svg>`;
  const kiesvlak = kan => `<path class="dof" d="${T.map((t, f) => kan.includes(f) ? '' : t.d).join('')}"/>` + GRENS.achter(kan.map(f => `<path class="kan" data-f="${f}" d="${T[f].d}" tabindex="0" role="button" aria-label="${naam(f)}"/>`).join(''));
  const passend = (kan, w, h, min = 620) => { const b = kan.map(vak); let x0 = Math.min(...b.map(q => q[0])) - 50, y0 = Math.min(...b.map(q => q[1])) - 70, x1 = Math.max(...b.map(q => q[2])) + 50, y1 = Math.max(...b.map(q => q[3])) + 50; const bw = Math.max(min, x1 - x0, (y1 - y0) * w / h), bh = bw * h / w; return [(x0 + x1 - bw) / 2, (y0 + y1 - bh) / 2, bw, bh]; };
  const doek = document.createElement('canvas').getContext('2d');
  /* welk gebied ligt er onder dit punt? Net ernaast tikken mag */
  const raak = (svg, kan, cx, cy) => { const p = new DOMPoint(cx, cy).matrixTransform(svg.getScreenCTM().inverse()); const in_ = kan.find(f => doek.isPointInPath(new Path2D(T[f].d), p.x, p.y)); if (in_ !== undefined) return in_;
    const l = kan.map(f => [Math.hypot(PL[f].leg[0] - p.x, PL[f].leg[1] - p.y), f]).sort((a, b) => a[0] - b[0])[0]; return l && l[0] < 110 ? l[1] : undefined; };
  return { pic, munt, plaatje, kop, kopImg, WOORD, GEZICHT, M, schaal, zwaai, kaart, kiesvlak, passend, raak };
})();
