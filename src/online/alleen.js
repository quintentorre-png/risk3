/* ALLEEN · zonder tv en zonder kamer op een telefoon spelen: het bord en je kaarten delen één scherm, zonder schuiven.
   Rechtop staat het bord boven en liggen je kaarten en keuzes eronder; op zijn kant staan ze naast elkaar.
   De kaarten en keuzes zijn die van de telefoon als controller (telefoon.js), het bord is het gewone bord met zijn animaties.
   Hier staat alleen de indeling, plus wat er op het bord bij hoort: de spelers in de hoeken en een strook met de zegels.
   De namen van de klassen (z-speler, z-kelk, z-zegel, z-eig) zijn die van zijkant.js, zodat de animaties ze vanzelf vinden. */
const ALLEEN = (() => {
  const $$ = i => document.getElementById(i), STROOK = 38, rand = { l: 0, r: 0, t: 0, b: 0 };
  let laag = null;
  const half = () => document.body.classList.contains('half');
  /* met het bord op de tarotkaart is een telefoon op zijn kant gewoon het speelscherm (kaartrand.js) */
  const mag = () => !(KAARTRAND.aan() && (DRAAI.binnen || innerWidth > innerHeight)) && !ONLINE.aan && typeof S !== 'undefined' && !!S && !$$('spel').hidden && !$$('lab') && Math.min(innerWidth, innerHeight) < 600;
  /* het stuk van het bord dat je moet zien: hart, breedte en hoogte. Bij De slang het hele bord op een smal randje na; Kruisvuur is een eiland van 62 tot 1336 en van 36 tot 1058 */
  const WB = typeof WERELD_BORD !== 'undefined' ? WERELD_BORD : null, EILAND = WB ? { x: WB.maat[0] / 2, y: WB.maat[1] / 2, b: WB.maat[0] - 220, h: WB.maat[1] } : { x: 699, y: 547, b: 1286, h: 997 };
  /* bord: het vak van het bord met de strook; vak: wat er voor de kaarten overblijft */
  const maten = () => {
    const w = innerWidth, h = innerHeight; if (!half()) return { vak: { x: 0, y: 0, w, h } };
    if (h >= w) { const b = Math.round(Math.min(w * EILAND.h / EILAND.b, h * .37)); return { bord: { x: 0, y: 0, w, h: b }, strook: { x: 0, y: b, w }, vak: { x: 0, y: b + STROOK, w, h: h - b - STROOK } }; }
    const v = Math.round(Math.min(w * .42, Math.max(250, h * .65))); return { bord: { x: 0, y: 0, w: w - v, h: h - STROOK }, strook: { x: 0, y: h - STROOK, w: w - v }, vak: { x: w - v, y: 0, w: v, h } };
  };
  const speler = p => { const n = ZIJ.nu(S), k = S.hand[p].length; return `<button type="button" class="z-speler h-speler h${p}${n === p ? ' nu' : ''}${S.pas[p] ? ' past' : ''}" data-p="${p}" style="--k:${PC[p]};--t:${PT[p]};--r:${PR[p]}" aria-label="${PN[p]}, ${S.mana[p]} mana, ${k} kaarten"><span class="z-kelk"><img src="assets/mana/druppel.webp" alt=""><b>${S.mana[p]}</b><i></i>${k}</span></button>`; };
  const zegelRij = (z, i) => { const open = i < (S.open || 0), e = open && !WERELD.isWeg('zstuk', i) ? S.h[z] : -1;
    return `<span class="z-rij"><button type="button" class="z-zegel" id="w-zegel-${i}" data-i="${i}" aria-label="Zegel"${WERELD.isWeg('zegel', i) ? ' style="visibility:hidden"' : ''}><img src="${open ? SCHETSLAAG.zegelUrl(z) : 'assets/zegel/achter.webp'}" alt=""></button><i class="z-eig" data-i="${i}" style="${e >= 0 ? `background:${PC[e]};border-color:${PR[e]}` : ''}"></i></span>`; };
  const teken = () => {
    if (!half() || !S) return; const m = maten(), zet = (e, r) => Object.assign(e.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: (r.h || STROOK) + 'px' });
    zet($$('bord'), m.bord); zet(laag.firstChild, m.bord); zet(laag.lastChild, m.strook);
    /* alle gebieden passen altijd precies in het vak */
    const e = Math.min(m.bord.w / EILAND.b, m.bord.h / EILAND.h), w = m.bord.w / e, h = m.bord.h / e; BORD.thuis(EILAND.x - w / 2, EILAND.y - h / 2, w, h);
    laag.firstChild.innerHTML = [0, 1, 2, 3].map(speler).join('');
    laag.lastChild.innerHTML = `<b>${S.rd ? `Ronde ${S.rd}` : 'Begin'}</b>${(S.zs || []).map(zegelRij).join('')}`; TAFEL.meet(laag); BORD.leg(); if (doel.length) kijk(doel);
  };
  /* het bord is hier klein. Gaat het nieuws over een gebied en is het daarna aan jou, of tik je zelf op een gebiedsnaam, dan schuift het beeld
     daar even naartoe (Q 27-12 20:39 UTC). Bij de eerste aanraking zie je het hele bord weer; tijdens een gevecht of animatie blijft de camera van REGIE. */
  let doel = [], mijn = false;
  const kijk = (l, zelf) => {
    if (!half() || !S) { doel = []; mijn = false; return; } doel = l;
    if (l.length && (zelf || mijn || S.vraag && S.vraag.t === 'beurt' && mens(S.vraag.p)) && !S.g && !S.einde && !REGIE.bezig) {
      if (zelf && $$('dlg').open) $$('dlg').close();
      const x = l.map(f => PL[f].leg[0]), y = l.map(f => PL[f].leg[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y), t = BORD.thuisVb(), z = Math.min(2.1, t.w / (x1 - x0 + 420), t.h / (y1 - y0 + 380));
      if (z > 1.15) { mijn = true; BORD.cam((x0 + x1) / 2, (y0 + y1) / 2, z, .5); return; } }
    if (mijn) { mijn = false; if (!S.g) BORD.camUit(.4); }
  };
  if (typeof VELDWIJS !== 'undefined') VELDWIJS.bij(kijk);
  document.addEventListener('pointerdown', e => { if (mijn && !(e.target.closest && e.target.closest('#kaart'))) kijk([]); }, true);   // op het bord zelf eerst de tik, anders schuift het onder je vinger weg
  const zet = aan => {
    if (aan === half()) return; document.body.classList.toggle('half', aan);
    if (aan && !laag) {
      laag = document.createElement('div'); laag.id = 'half'; laag.innerHTML = '<div class="h-hoeken"></div><div class="h-strook"></div>'; document.body.appendChild(laag);
      laag.addEventListener('click', ev => { const z = ev.target.closest('.z-zegel'), p = ev.target.closest('.h-speler'); if (!z && !p) return;
        if (z) { const i = +z.dataset.i; UITLEG.tik('zegel', i < (S.open || 0) ? S.zs[i] : 'dicht' + i); } else UITLEG.tik('speler', +p.dataset.p); });
      /* een gebied op het grote bord aantikken is hetzelfde als het op het kaartje kiezen */
      $$('kaart').addEventListener('click', ev => { if (!half()) return; const g = ev.target.closest('[data-i]'); if (g && TELEFOON.kies(+g.dataset.i)) { ev.stopPropagation(); ev.preventDefault(); } }, true);
    }
    laag.hidden = !aan;
    if (aan) { for (const i of ['z-kelken', 'z-perkament']) if ($$(i)) $$(i).innerHTML = ''; teken(); WERELD.teken(); if (typeof ANI !== 'undefined') BORD.leg(); }
    else { $$('bord').removeAttribute('style'); if (S) dispatchEvent(new Event('resize')); }
  };
  /* de computer speelt: hier staat de knop die op het grote scherm in het vel staat */
  const slaOver = knoppen => { if (ONLINE.aan || vlug || !S || S.einde) return ''; knoppen.set('vlug', { doe: () => { vlug = true; verder(); } }); return '<div class="t-onder"><div class="t-rest n1"><button type="button" data-t="vlug">Sla over tot mijn beurt</button></div></div>'; };
  new MutationObserver(() => OSCHERM.na()).observe($$('spel'), { attributes: true, attributeFilter: ['hidden'] });
  return { mag, zet, teken, vak: () => maten().vak, vlug: slaOver };
})();
