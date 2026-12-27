/* ZIJ · wat er op het speelscherm om het bord heen staat (Q koos voorstel 1, 27-12 18:29 UTC: "alleen kelken, geen van de abc dingen").
   In elke hoek van de zee staat de kelk van een speler, met de mana erin en de naam met het aantal kaarten over de voet.
   Rechts ligt één perkament met de ronde en de zes zegels; naast elk zegel staat het stuk van wie het nu heeft.
   Er is geen pijl, cijfer of rand voor de beurtvolgorde: wie speelt krijgt een gouden gloed, wie gepast heeft wordt grijs.
   Dit onderdeel leest alleen de stand en tekent in het element dat je meegeeft (ik = -1: niemand is 'jij'). */
const ZIJ = (() => {
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  /* de vaste hoeken: 0 linksonder, 1 linksboven, 2 rechtsboven, 3 rechtsonder */
  const HOEK = [['links', 'onder'], ['links', 'boven'], ['rechts', 'boven'], ['rechts', 'onder']];
  /* wie is er aan zet: in een gevecht de aanvaller, anders wie de vraag heeft */
  const nu = S => !S || S.einde ? -1 : S.g ? S.g.p : S.vraag ? S.vraag.p : -1;
  /* wie komt daarna: de volgende in de volgorde van deze ronde die nog niet gepast heeft */
  const na = S => { const p = nu(S), o = S.orde && S.orde.length === 4 ? S.orde : [0, 1, 2, 3], i = o.indexOf(p); if (p < 0 || i < 0) return -1;
    for (let j = 1; j < 4; j++) { const q = o[(i + j) % 4]; if (!S.pas[q]) return q; } return -1; };
  /* de maten van het scherm op een tafel van 900 hoog en b breed: k = breedte van het perkament, r = waar het begint,
     mid = het midden van het bord, s = schaal van het bord, vb = het venster op het bord */
  /* smaller dan 238 mag het perkament niet: het vel met de vraag ligt eroverheen en moet van de gebieden af blijven */
  const maten = b => { const k = Math.max(238, Math.min(300, b - 1310)), r = b - k - 2, w = r + 12, s = Math.min(.885, (w - 90) / 1265), y0 = Math.max(6, (884 - 996 * s) / 2);
    return { s, k, r, mid: w / 2, vb: { x: 699 - w / 2 / s, y: 48 - y0 / s, w: b / s, h: 900 / s } }; };
  const zegelBeeld = k => typeof SCHETSLAAG !== 'undefined' ? SCHETSLAAG.zegelUrl(k) : 'assets/zegel/achter.webp';
  const verborgen = (soort, i) => typeof WERELD !== 'undefined' && WERELD.isWeg && WERELD.isWeg(soort, i);
  const KAARTJE = '<svg viewBox="0 0 16 22" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="19" rx="2.5" fill="#16243f" stroke="currentColor" stroke-width="2"/><path d="M8 6.5L11 11L8 15.5L5 11Z" fill="#e2b33c"/></svg>';

  const speler = (S, p, o) => {
    const g = p === o.ik ? 132 : 116, aan = nu(S) === p, mana = S.mana ? S.mana[p] : 0, [lr, bo] = HOEK[p], n = S.hand ? S.hand[p].length : 0;
    return `<div class="z-speler ${lr} ${bo}${aan ? ' nu' : ''}${S.pas && S.pas[p] ? ' past' : ''}${p === o.ik ? ' ik' : ''}" data-p="${p}" style="--k:${PC[p]};--t:${PT[p]};--r:${PR[p]}">
      <div class="z-kelk" style="width:${g}px;height:${g}px;font-size:${g * .235}px"><img src="assets/mana/kelkD.webp" alt=""><span class="z-raam"><i style="height:${Math.min(100, 12 + mana * 11)}%"></i></span><b aria-label="${mana} mana">${mana}</b></div>
      <button type="button" class="z-naam" data-p="${p}" aria-label="${PN[p]}, ${mana} mana, ${n} kaarten${aan ? ', aan de beurt' : S.pas && S.pas[p] ? ', heeft gepast' : ''}">${PN[p]}${p === o.ik ? '<small>jij</small>' : ''}<span>${KAARTJE}${n}</span></button></div>`;
  };
  /* kelken(el, S, {ik}): de vier kelken in de hoeken van el, het vlak boven het bord */
  const kelken = (el, S, o) => { if (!el || !S) return; o = Object.assign({ ik: -1 }, o); el.innerHTML = [1, 2, 3, 0].map(p => speler(S, p, o)).join(''); };

  /* perkament(el, S, {zegel}): de ronde en de zes zegels. zegel = het zegel dat nu is aangetikt. Het element heeft zelf zijn breedte en hoogte. */
  const perkament = (el, S, o) => {
    if (!el || !S) return; o = Object.assign({}, o);
    const k = el.offsetWidth || 290, d = Math.min(k * .36, 78), open = S.open || 0;
    const rij = (z, i) => { const is = i < open, e = is ? S.h[z] : -1, weg = verborgen('zegel', i), toon = e >= 0 && !verborgen('zstuk', i);
      return `<div class="z-rij${is ? '' : ' dicht'}${i === S.rd + 1 ? ' straks' : ''}">
        <button type="button" class="z-zegel" id="w-zegel-${i}" data-i="${i}" aria-pressed="${o.zegel === (is ? z : 'dicht' + i)}" aria-label="${is ? 'Zegel' + (e >= 0 ? ' van ' + PN[e] : ', nog van niemand') : 'Dicht zegel, gaat open in ronde ' + i}" style="width:${d}px;height:${d}px${weg ? ';visibility:hidden' : ''}"><img src="${is ? zegelBeeld(z) : 'assets/zegel/achter.webp'}" alt=""></button>
        <span class="z-wie"><em>${ROM[i] || ''}</em><i class="z-eig" data-i="${i}" style="${toon ? `background:${PC[e]};border-color:${PR[e]}` : ''}">${toon ? `<img src="assets/stuk/leger${e}.webp" alt="">` : ''}</i></span></div>`; };
    el.classList.add('z-kant'); el.style.setProperty('--rol', k * .29 + 'px');
    el.innerHTML = `<div class="z-perk" style="border-width:${k * .29}px 0"></div><div class="z-ronde">${S.rd ? `Ronde<b>${S.rd}</b>van ${REGELS.rondes}` : 'Opstelling'}</div><div class="z-lijst">${(S.zs || []).map(rij).join('')}</div>`;
  };
  return { kelken, perkament, maten, nu, na };
})();
