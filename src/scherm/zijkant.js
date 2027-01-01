/* ZIJ · wat er op het speelscherm om het bord heen staat (Q koos voorstel 1, 27-12 18:29 UTC: "alleen kelken, geen van de abc dingen").
   In elke hoek van de zee staat een strookje in de kleur van een speler, met zijn naam, zijn punten, zijn minor arcana en zijn aantal kaarten.
   Rechts ligt één perkament met de ronde en de open missies; naast elke missie staan de stukken van wie hem al haalde.
   Wie er aan de beurt is zie je aan het vaandel (vaandel.js); wie gepast heeft wordt hier grijs.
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

  /* een minor arcana: hetzelfde kaartje in het blauw */
  const KLEIN = '<svg viewBox="0 0 16 22" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="19" rx="2.5" fill="#e6eef6" stroke="#18121e" stroke-width="2"/><rect x="4" y="4" width="8" height="14" fill="#3f6fa6"/></svg>';
  const speler = (S, p, o) => {
    const aan = nu(S) === p, klein = S.klein ? S.klein[p].length : 0, [lr, bo] = HOEK[p], n = S.hand ? S.hand[p].length : 0;
    /* Q koos voorstel 2 zonder de tekens (27-12 18:57 UTC): alleen een strookje in de kleur van de speler met naam, punten, minor arcana en kaarten */
    return `<div class="z-speler ${lr} ${bo}${aan ? ' nu' : ''}${S.pas && S.pas[p] ? ' past' : ''}${p === o.ik ? ' ik' : ''}" data-p="${p}" style="--k:${PC[p]};--t:${PT[p]};--r:${PR[p]}">
      <button type="button" class="z-naam" data-p="${p}" aria-label="${PN[p]}, ${puntTekst(punten(S, p))}, ${klein} minor arcana, ${n} kaarten${aan ? ', aan de beurt' : S.pas && S.pas[p] ? ', heeft gepast' : ''}"><em>${PN[p]}</em><span class="z-pt">★<b>${komma(punten(S, p))}</b></span><span class="z-mana">${KLEIN}<b>${klein}</b></span><span>${KAARTJE}${n}</span></button></div>`;
  };
  /* kelken(el, S, {ik}): de vier spelers in de hoeken van el, het vlak boven het bord */
  const kelken = (el, S, o) => { if (!el || !S) return; o = Object.assign({ ik: -1 }, o); el.innerHTML = [1, 2, 3, 0].map(p => speler(S, p, o)).join(''); };

  /* perkament(el, S, {zegel}): de ronde en de zes zegels. zegel = het zegel dat nu is aangetikt. Het element heeft zelf zijn breedte en hoogte. */
  const perkament = (el, S, o) => {
    if (!el || !S) return; o = Object.assign({}, o);
    const k = el.offsetWidth || 290, d = Math.min(k * .36, 78), open = S.open || 0;
    /* alleen de open missies, en ernaast een stuk van iedereen die hem al haalde */
    const rij = i => { const z = S.zs[i], wie = [0, 1, 2, 3].filter(p => S.gehaald[p].includes(z) && !verborgen('zegel', i + '-' + p));
      return `<div class="z-rij">
        <button type="button" class="z-zegel" id="w-zegel-${i}" data-i="${i}" aria-pressed="${o.zegel === z}" aria-label="Missie ${MISSIE[z].naam}, ${puntTekst(MISSIE[z].p)}" style="width:${d}px;height:${d}px${verborgen('zegel', i) ? ';visibility:hidden' : ''}"><img src="${zegelBeeld(z)}" alt=""></button>
        <span class="z-wie">${wie.map(p => `<i class="z-eig" style="background:${PC[p]};border-color:${PR[p]}"><img src="assets/stuk/leger${p}.webp" alt=""></i>`).join('')}</span></div>`; };
    el.classList.add('z-kant'); el.style.setProperty('--rol', k * .29 + 'px');
    el.innerHTML = `<div class="z-perk" style="border-width:${k * .29}px 0"></div><div class="z-ronde">${S.rd ? `Ronde<b>${S.rd}</b>van ${REGELS.rondes}` : 'Opstelling'}</div><div class="z-lijst">${(S.zs || []).map((_, i) => i).filter(i => i >= S.weg && i < open).map(rij).join('')}</div>`;
  };
  return { kelken, perkament, maten, nu, na };
})();
