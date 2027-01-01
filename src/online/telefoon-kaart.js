/* TELEFOON, DE KAART · een stuk van het bord waarop je een gebied kiest, en je handkaarten naast elkaar.
   Je ziet alleen het stuk dat ertoe doet; het hele bord staat op de tv. */
const TKAART = (() => {
  let vakken = null, oog = null, lees; /* lees: van deze kaart staat de tekst groot */
  /* de omtrek van elk gebied als rechthoek, één keer gemeten */
  const vak = f => { if (!vakken) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.innerHTML = T.map(t => `<path d="${t.d}"/>`).join(''); document.body.append(s); vakken = [...s.children].map(p => { const b = p.getBBox(); return [b.x, b.y, b.x + b.width, b.y + b.height]; }); s.remove(); } return vakken[f]; };
  /* passen alle keuzes samen in beeld, dan zie je ze allemaal; anders kijkt de kaart naar het gekozen gebied */
  const kijk = (k, veld, w, h) => {
    const om = l => [Math.min(...l.map(b => b[0])) - 40, Math.min(...l.map(b => b[1])) - 60, Math.max(...l.map(b => b[2])) + 40, Math.max(...l.map(b => b[3])) + 40], van = ui.van === undefined ? [] : [vak(ui.van)];
    let [x0, y0, x1, y1] = om([...k.map(vak), ...van]); if (Math.max(x1 - x0, (y1 - y0) * w / h) > 760) [x0, y0, x1, y1] = om([vak(veld), ...van]); if (Math.max(x1 - x0, (y1 - y0) * w / h) > 900) [x0, y0, x1, y1] = om([vak(veld)]);
    const bw = Math.max(620, x1 - x0, (y1 - y0) * w / h), bh = bw * h / w; return [(x0 + x1 - bw) / 2, (y0 + y1 - bh) / 2, bw, bh].map(v => Math.round(v)); };
  const teken = (k, veld, w, h, wijst) => { const vb = kijk(k, veld, w, h), donker = k.length > 30 ? '' : `<path fill="#0b1626" fill-opacity=".17" d="${T.map((t, f) => k.includes(f) || f === ui.van ? '' : t.d).join('')}"/>`;
    return `<svg id="landje" width="${w}" height="${h}" viewBox="${vb.join(' ')}" role="img" aria-label="Kies een gebied: ${naam(veld)}">${NACHT.plaat() || `${OBEELD.BORD0}${typeof BEZIT === 'undefined' ? '' : `<image href="${BEZIT.beeld(S.o)}" ${BEZIT.MAAT}/>${WERELD.HOOG}`}`}${donker}${OBEELD.licht({ ...wijst, kan: k.length > 30 ? undefined : k }, scherm)}${OBEELD.stukken()}</svg>`; };
  /* het beeld glijdt naar het volgende gebied */
  const glijd = () => { const e = document.getElementById('landje'); if (!e) { oog = null; return; } const naar = e.getAttribute('viewBox').split(' ').map(Number), van = oog; oog = naar; if (!van || van.join() === naar.join() || ANI.RM || typeof gsap === 'undefined') return;
    const o = [...van]; e.setAttribute('viewBox', o.join(' ')); gsap.to(o, { 0: naar[0], 1: naar[1], 2: naar[2], 3: naar[3], duration: .28, ease: 'power2.out', onUpdate: () => e.setAttribute('viewBox', o.join(' ')) }); };
  /* ernaast tikken mag: het dichtstbijzijnde gebied dat kan telt */
  const raak = (k, e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(document.getElementById('landje').getScreenCTM().inverse()), in_ = k.find(f => { const b = vak(f); if (p.x < b[0] || p.x > b[2] || p.y < b[1] || p.y > b[3]) return false; return new Path2D(T[f].d) && binnen(f, p); });
    return in_ !== undefined ? in_ : k.map(f => [Math.min(...[T[f].c[0], PL[f].leg].map(c => Math.hypot(c[0] - p.x, c[1] - p.y))), f]).sort((a, b) => a[0] - b[0])[0][1]; };
  const doek = document.createElement('canvas').getContext('2d'), binnen = (f, p) => doek.isPointInPath(new Path2D(T[f].d), p.x, p.y);
  /* je kaarten: de middelste groot en leesbaar, de buren steken er links en rechts naast uit */
  const waaier = (l, i0, h, uit = () => false) => { const w = h / 1.714; if (l[i0] !== lees) lees = undefined;
    return `<div class="t-kaarten" style="height:${h + 14}px">${l.map((c, i) => { const d = i - i0; return `<button type="button" class="t-kaart ${d ? '' : 'mid'} ${uit(c) ? 'uit' : ''}" data-tk="${i}" aria-label="${kaartNaam(c)}" style="width:${w}px;height:${h}px;left:${195 - w / 2}px;z-index:${20 - Math.abs(d)};transform:translateX(${d * (w * .5 + 88) - Math.sign(d) * 20}px) scale(${d ? .72 : 1}) rotate(${d * 3}deg)">${isKlein(c) ? `<img class="t-arcana" src="${KLEINHAND.pad(c)}" alt="" draggable="false">` : d ? KAARTLEEF.kaart(c, plus(S, scherm, c), '', { sym: 1 }) : KAARTLEEF.beide(c, plus(S, scherm, c), '', lees !== c)}</button>`; }).join('')}</div>`; }; /* de middelste met pictogrammen en klein de tekst erbij; tik je erop, dan staat de tekst groot. De buren met pictogrammen */
  const stippen = (l, i0) => `<div class="t-stippen">${l.map((_, i) => `<i class="${i === i0 ? 'aan' : ''}"></i>`).join('')}</div>`;
  return { teken, glijd, raak, waaier, stippen, draai: c => { lees = lees === c ? undefined : c; } };
})();
