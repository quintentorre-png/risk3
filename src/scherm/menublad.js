/* MENUBLAD · het menu (Q, 28-12 00:35 UTC): in beeld staat alleen het woord Menu, erachter ligt een schermvullend blad met grote knoppen.
   Een nieuwe knop is een regel in tegels(): [beeld, naam, wat hij doet, kan het nu]. Hij doet iets wat elders al bestaat; het blad verandert de stand niet. */
const MENUBLAD = (() => {
  const $$ = i => document.getElementById(i), blad = document.createElement('dialog'); blad.id = 'menublad'; blad.setAttribute('aria-label', 'Menu'); document.body.appendChild(blad);
  let lijst = [];
  const dicht = () => blad.open && blad.close();
  const heeftVol = () => document.fullscreenEnabled || document.webkitFullscreenEnabled;

  const tegels = () => {
    const speelt = scherm >= 0 && mens(scherm), snel = TEMPO.findIndex(t => t[1] === tempo), l = [
      ['deal/t-vriend', 'Deal of dreig', () => { dicht(); DEALS.begin(); }, typeof DEALS !== 'undefined' && DEALS.kan() && !DEALS.open()],
      ['zegel/hoofdstad', 'Zegels', zegels, S.zs && S.open > 0],
      ['deal/t-kaart', 'Al je kaarten', () => { dicht(); KAARTBLAD.open(); }, speelt && KAARTBLAD.mag()],
      ['schets/klok', 'Wat er gebeurde', () => { dicht(); LOGBOEK.open(); }, true],
      ['deal/t-sein', $$('geluid').textContent, () => { $$('geluid').click(); teken(); }, true],
    ];
    if (heeftVol()) l.push(['deal/t-jij', opVol() ? 'Verklein' : 'Volledig scherm', () => { dicht(); volKnop(); }, true]);
    if (!$$('deals').hidden && $$('deals').innerHTML) l.push(['deal/t-vrede', 'Afspraken', () => { dicht(); dialoog(`<h2>Afspraken</h2>${$$('deals').innerHTML}<div class="rij" style="margin-top:14px">${B('dicht', 'Sluit', 'go')}</div>`); }, true]);
    l.push(['deal/t-wending', `Tempo: ${(TEMPO[snel] || TEMPO[1])[0].toLowerCase()}`, () => { tempo = TEMPO[(snel + 1) % TEMPO.length][1]; bewaar(); teken(); verder(); }, true]);
    l.push(['zegel/achter', 'Spelregels', () => { dicht(); spelregels(); }, true]);
    if (ONLINE.aan) l.push(['deal/t-ikdoe', `Kamer ${ONLINE.code}`, () => { dicht(); MENUBLAD.kamer(); }, true]);
    else l.push(['deal/t-kanniet', 'Stop dit potje', () => { dicht(); stopPotje(); }, true]);
    return l;
  };
  const kruis = '<button type="button" class="m-dicht" data-m="dicht" aria-label="Sluiten">✕</button>';
  const vak = (beeld, naam, i, kan = true) => `<button type="button" data-m="${i}" ${kan ? '' : 'disabled'}><img src="${beeld}" alt="" draggable="false"><b>${naam}</b></button>`;
  const zet = h => { const f = blad.contains(document.activeElement) && document.activeElement.dataset.m; blad.innerHTML = `<div class="m-rooster">${h}</div>${kruis}`; pas(); const k = f && blad.querySelector(`[data-m="${f}"]:not(:disabled)`); if (k) k.focus({ preventScroll: true }); };

  const teken = () => { lijst = tegels(); zet(lijst.map(([b, n, , kan], i) => vak(`assets/${b}.webp`, n, i, kan)).join('')); };
  /* de zes zegels groot, met wie ze heeft; tikken laat op het bord zien wat je ervoor nodig hebt */
  const zegels = () => {
    lijst = S.zs.map((k, i) => [0, 0, () => { dicht(); UITLEG.tik('zegel', i < S.open ? k : 'dicht' + i); }]);
    zet(S.zs.map((k, i) => { const e = i < S.open ? S.h[k] : -1; return vak(i < S.open ? SCHETSLAAG.zegelUrl(k) : 'assets/zegel/achter.webp', i < S.open ? `${ZK[k]}<small>${e < 0 ? 'van niemand' : `<i style="background:${PC[e]}"></i>${PN[e]}`}</small>` : `Dicht<small>open in ronde ${i}</small>`, i); }).join(''));
    gsap.fromTo(blad.querySelectorAll('.m-rooster>*'), { opacity: 0 }, { opacity: 1, duration: .2, clearProps: 'opacity' });
  };

  /* zoveel knoppen naast elkaar dat ze zo groot mogelijk worden en toch allemaal passen: er scrolt niets */
  const pas = () => {
    const r = blad.querySelector('.m-rooster'); if (!r) return; const n = r.children.length, b = r.clientWidth, h = r.clientHeight, gat = Math.min(20, b / 36); let best = [0, 1, 0, 0];
    for (let k = 1; k <= n; k++) { const rij = Math.ceil(n / k), w = Math.min(400, (b - gat * (k - 1)) / k), hh = Math.min(330, (h - gat * (rij - 1)) / rij), maat = Math.min(w, hh * 1.1); if (maat > best[0] + 1) best = [maat, k, w, hh]; }
    const [maat, k, w, hh] = best; Object.assign(r.style, { gridTemplateColumns: `repeat(${k},${Math.floor(Math.min(w, hh * 1.6))}px)`, gridAutoRows: `${Math.floor(hh)}px`, gap: gat + 'px' }); r.style.setProperty('--m', maat + 'px');
  };
  const open = () => {
    if (typeof S === 'undefined' || !S || blad.open) return; blad.showModal(); teken(); blad.querySelector('.m-dicht').focus({ preventScroll: true });
    if (!ANI.RM) gsap.fromTo(blad.querySelectorAll('.m-rooster>*'), { scale: 0 }, { scale: 1, duration: .3, stagger: .025, ease: 'back.out(1.6)', clearProps: 'transform,scale' });
  };
  blad.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) { if (e.target === blad || e.target.classList.contains('m-rooster')) dicht(); return; } if (b.dataset.m === 'dicht') dicht(); else lijst[+b.dataset.m][2](); });
  addEventListener('resize', () => blad.open && pas());
  $$('menu').addEventListener('click', open);
  return { open, dicht, kamer() {} };
})();
