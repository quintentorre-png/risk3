/* ZIJ · de papieren zijkanten van het speelscherm (Q koos scherm 2 met de pijl, 27-12 17:56 UTC).
   Links en rechts een perkament met elk twee spelers: hun kelk met mana, hun naam met het aantal kaarten en hun zegels.
   Rechts in het midden liggen de zegels die nog van niemand zijn. De pijl langs de rand loopt van wie nu speelt naar wie daarna komt.
   Dit onderdeel leest alleen de stand en tekent in het element dat je meegeeft; de tv gebruikt het ook (ik = -1: niemand is 'jij'). */
const ZIJ = (() => {
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'], INKT = '#18121e';
  /* de vaste plekken aan tafel, met de klok mee vanaf linksonder */
  const PLEK = { links: [1, 0], rechts: [2, 3] };
  /* wie is er aan zet: in een gevecht de aanvaller, anders wie de vraag heeft */
  const nu = S => !S || S.einde ? -1 : S.g ? S.g.p : S.vraag ? S.vraag.p : -1;
  /* wie komt daarna: de volgende in de volgorde van deze ronde die nog niet gepast heeft */
  const na = S => { const p = nu(S), o = S.orde && S.orde.length === 4 ? S.orde : [0, 1, 2, 3], i = o.indexOf(p); if (p < 0 || i < 0) return -1;
    for (let j = 1; j < 4; j++) { const q = o[(i + j) % 4]; if (!S.pas[q]) return q; } return -1; };
  /* de maten van het scherm op een tafel van 900 hoog en b breed: schaal van het bord, breedte van een zijkant, het venster op het bord */
  const maten = b => { const s = Math.min(.885, (b - 352) / 1265), k = Math.min(300, (b - 1265 * s - 28) / 2), y0 = Math.max(6, (884 - 996 * s) / 2);
    return { s, k, vb: { x: 699 - b / 2 / s, y: 48 - y0 / s, w: b / s, h: 900 / s } }; };
  const zegelBeeld = k => typeof SCHETSLAAG !== 'undefined' ? SCHETSLAAG.zegelUrl(k) : 'assets/zegel/achter.webp';
  const verborgen = (soort, i) => typeof WERELD !== 'undefined' && WERELD.isWeg && WERELD.isWeg(soort, i);
  const zegel = (S, i, d, gekozen) => { const open = i < (S.open || 0), k = S.zs[i];
    return `<button type="button" class="z-zegel${open ? '' : ' dicht'}" id="w-zegel-${i}" data-i="${i}" aria-pressed="${gekozen === (open ? k : 'dicht' + i)}" aria-label="${open ? 'Zegel' : 'Dicht zegel, gaat open in ronde ' + i}" style="width:${d}px;height:${d}px${verborgen('zegel', i) ? ';display:none' : ''}"><img src="${open ? zegelBeeld(k) : 'assets/zegel/achter.webp'}" alt=""></button>`; };
  const KAARTJE = '<svg viewBox="0 0 16 22" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="19" rx="2.5" fill="#16243f" stroke="currentColor" stroke-width="2"/><path d="M8 6.5L11 11L8 15.5L5 11Z" fill="#e2b33c"/></svg>';

  const speler = (S, p, o, k, plek) => {
    const g = Math.min(136, k * .62), d = Math.min(58, k * .205), aan = nu(S) === p, mana = S.mana ? S.mana[p] : 0;
    const van = (S.zs || []).map((z, i) => i).filter(i => i < (S.open || 0) && S.h[S.zs[i]] === p), n = Math.max(3, van.length);
    const vakjes = Array.from({ length: n }, (_, j) => van[j] !== undefined ? zegel(S, van[j], n > 3 ? d * .8 : d, o.zegel) : `<i class="z-plek" style="width:${n > 3 ? d * .8 : d}px;height:${n > 3 ? d * .8 : d}px"></i>`).join('');
    return `<div class="z-speler ${plek}${aan ? ' nu' : ''}${S.pas && S.pas[p] ? ' past' : ''}${p === o.ik ? ' ik' : ''}" data-p="${p}" style="--k:${PC[p]};--t:${PT[p]};--r:${PR[p]}">
      <div class="z-kelk" style="width:${g}px;height:${g}px;font-size:${g * .235}px"><img src="assets/mana/kelkD.webp" alt=""><span class="z-raam"><i style="height:${Math.min(100, 12 + mana * 11)}%"></i></span><b aria-label="${mana} mana">${mana}</b></div>
      <button type="button" class="z-naam" data-p="${p}" aria-label="${PN[p]}, ${mana} mana, ${S.hand ? S.hand[p].length : 0} kaarten${S.pas && S.pas[p] ? ', heeft gepast' : ''}">${PN[p]}${p === o.ik ? '<small>jij</small>' : ''}<span>${KAARTJE}${S.hand ? S.hand[p].length : 0}</span></button>
      <div class="z-zegels">${vakjes}</div></div>`;
  };

  /* teken(el, S, {kant, ik, zegel}): een zijkant in het element el. kant = 'links' of 'rechts'; ik = wie er aan dit scherm zit (-1 = niemand);
     zegel = het zegel dat nu is aangetikt. Het element moet zelf zijn breedte en hoogte hebben. */
  const teken = (el, S, o) => {
    if (!el || !S) return; o = Object.assign({ kant: 'links', ik: -1 }, o);
    const k = el.offsetWidth || 226, [boven, onder] = PLEK[o.kant];
    let midden;
    if (o.kant === 'links') midden = `<div class="z-ronde">${S.rd ? `Ronde<b>${S.rd}</b>van ${REGELS.rondes}` : 'Opstelling'}</div>`;
    else { const vrij = (S.zs || []).map((z, i) => i).filter(i => i >= (S.open || 0) || S.h[S.zs[i]] < 0), dd = Math.min(vrij.length > 4 ? 60 : 72, k * .3);
      midden = `<div class="z-vrij">${vrij.map(i => `<span>${i >= (S.open || 0) ? `<em class="${i === S.rd + 1 ? 'straks' : ''}">${ROM[i] || ''}</em>` : '<em></em>'}${zegel(S, i, dd, o.zegel)}</span>`).join('')}</div>`; }
    el.classList.add('z-kant', 'z-' + o.kant); el.style.setProperty('--rol', k * .29 + 'px');
    el.innerHTML = `<div class="z-perk" style="border-width:${k * .29}px 0"></div>` + speler(S, boven, o, k, 'boven') + `<div class="z-midden">${midden}</div>` + speler(S, onder, o, k, 'onder');
  };

  /* een punt op de rand van de tafel: 0 = hoek linksonder, 1 = linksboven, 2 = rechtsboven, 3 = rechtsonder, en alles ertussen */
  const omloop = (van, tot, m, b, h) => { const hk = [[m, h - m], [m, m], [b - m, m], [b - m, h - m]], pt = t => { const i = Math.floor(t) % 4, f = t - Math.floor(t), p = hk[i], q = hk[(i + 1) % 4]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };
    const l = [pt(van)]; for (let i = Math.floor(van) + 1; i < tot; i++) l.push(pt(i)); l.push(pt(tot)); return l; };
  /* pijl(el, S): de beurtvolgorde in het element el, dat over de hele tafel ligt. Wie gepast heeft wordt overgeslagen. */
  const pijl = (el, S) => {
    if (!el) return; const p = S ? nu(S) : -1, q = S ? na(S) : -1, b = el.offsetWidth || el.clientWidth || 1600, h = el.offsetHeight || el.clientHeight || 900;
    if (p < 0 || q < 0 || q === p || !S.rd || S.pas.every(x => x)) { el.innerHTML = ''; return; }
    const n = (q - p + 4) % 4, l = omloop(p + (p % 2 ? .27 : .4), p + n - (q % 2 ? .43 : .15), 28, b, h), e = l[l.length - 1], v = l[l.length - 2], m = Math.hypot(e[0] - v[0], e[1] - v[1]) || 1, u = (e[0] - v[0]) / m, w = (e[1] - v[1]) / m;
    const d = 'M' + l.map(z => z.map(x => x.toFixed(1)).join(' ')).join('L'), pt = `M${e[0] + u * 34} ${e[1] + w * 34}L${e[0] - w * 25} ${e[1] + u * 25}L${e[0] + w * 25} ${e[1] - u * 25}Z`;
    el.innerHTML = `<svg class="z-pijl" width="${b}" height="${h}" viewBox="0 0 ${b} ${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="${PR[p]}" stroke-width="21" stroke-linejoin="round" stroke-linecap="round"/><path d="${pt}" stroke="${PR[q]}" stroke-width="10" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${PC[p]}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><path class="z-loopt" d="${d}" fill="none" stroke="${p === 2 ? '#b9b2a4' : '#fff'}" stroke-width="4" stroke-linejoin="round" stroke-dasharray="16 26" stroke-linecap="round"/><path d="${pt}" fill="${PC[q]}"/></svg>`;
    el.setAttribute('aria-label', `${PN[p]} speelt, daarna ${PN[q]}`);
  };
  return { teken, pijl, maten, nu, na };
})();
