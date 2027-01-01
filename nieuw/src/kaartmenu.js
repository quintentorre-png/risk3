/* KAARTMENU · het menu en de opties als gelegde tarotkaarten op de sterrenhemel, zoals in het oude spel (uitleg en vormen: src/scherm/menublad.js en .css).
   Een nieuwe knop is een regel in opties() of spel(): [tekening 'menu-…', woord, wat hij doet, hoe het nu staat, naam voor de schermlezer]. */
const MENUBLAD = (() => {
  const blad = document.createElement('dialog'); blad.id = 'menublad'; document.body.append(blad); let lijst = [], begin = false, door = false;
  const weg = f => { door = true; blad.close(); door = false; f && f(); }, vernieuw = f => () => { f(); teken(); };
  const instel = () => [
    ['geluid', 'GELUID', vernieuw(() => { ANI.inst.geluid = !GELUID.aan(); ANI.bewaar(); }), GELUID.aan() ? 'aan' : 'uit'],
    [['rustig', 'tempo', 'snel'][tempo], 'TEMPO', vernieuw(wisselTempo), ['rustig', 'gewoon', 'snel'][tempo]],
    ['regels', 'REGELS', () => weg(() => VEL.regels(begin ? 'begin' : 'menu')), '', 'Spelregels'],
    ...document.fullscreenEnabled || document.webkitFullscreenEnabled ? [['vol', opVol() ? 'KLEINER' : 'VOL SCHERM', () => { weg(sluit); volScherm(); }, '', opVol() ? 'Verklein' : 'Volledig scherm']] : []];
  const spel = () => [['terugblik', 'VERSLAG', () => weg(VEL.log), '', 'Wat er gebeurde'], ...instel(),
    samen() ? ['kamer', 'KAMER', () => weg(LOBBY.toon), KAMER.code] : ['stoppen', 'STOPPEN', () => weg(BEGIN.toon), S && S.einde ? '' : 'bewaard', 'Terug naar het beginscherm']];
  const sluit = () => { if (VEL.soort === 'menu') VEL.sluit(); };
  const kaart = ([beeld, woord, , stand, naam], i) => `<button type="button" class="m-kaart" data-m="${i}" aria-label="${naam || woord.toLowerCase()}${stand ? ': ' + stand : ''}" style="--d:${(Math.sin(i * 2.7 + 1) * 1.6).toFixed(2)}deg"><i class="m-plaat">${KIJKDOOS.doek('menu-' + beeld, i * 5)}</i>${stand ? `<em>${stand}</em>` : ''}<span class="naamband">${HUIS.woord(woord)}</span></button>`;
  const teken = () => { const f = document.activeElement && document.activeElement.dataset.m; lijst = begin ? instel() : spel(); blad.innerHTML = `<div class="m-rooster gelegd">${lijst.map(kaart).join('')}</div><button type="button" class="plaat m-dicht" data-m="dicht" aria-label="Sluiten">${HUIS.woord('X')}</button>`; pas(); KIJKDOOS.wek(); const k = f && blad.querySelector(`[data-m="${f}"]`); if (k) k.focus({ preventScroll: true }); };
  /* de kaarten zo groot als kan en toch allemaal in beeld. Ligt het spel op een rechtop gehouden telefoon op zijn kant, dan het menu ook */
  const pas = () => {
    const om = !begin && PODIUM.om; blad.classList.toggle('om', om); const r = blad.querySelector('.m-rooster'), n = r.children.length, b = r.clientWidth, h = r.clientHeight, g = Math.min(20, b / 36) * 1.4; let m = [0, 1];
    for (let k = 1; k <= n; k++) { const rij = Math.ceil(n / k), w = Math.min(290, (b - g * (k - 1)) / k, (h - g * (rij - 1)) / rij * 95 / 163); if (w > m[0] + 1) m = [w, k]; }
    r.style.cssText = `--m:${Math.floor(m[0])}px;padding:0 ${Math.floor(Math.max(0, (b - m[1] * (m[0] + g) + g) / 2))}px;gap:${g}px`;
  };
  const leg = () => { if (blad.open) return; blad.setAttribute('aria-label', begin ? 'Opties' : 'Menu'); blad.showModal(); teken(); blad.querySelector('.m-dicht').focus({ preventScroll: true });
    if (!ANI.RM) gsap.fromTo(blad.querySelectorAll('.m-kaart'), { y: innerHeight * .7, rotation: i => i % 2 ? 40 : -40 }, { y: 0, rotation: 0, duration: .45, stagger: .045, ease: 'power3.out', clearProps: 'transform' }); };
  blad.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) { if (e.target === blad || e.target.classList.contains('m-rooster')) blad.close(); return; } if (b.dataset.m === 'dicht') blad.close(); else if (lijst[+b.dataset.m]) lijst[+b.dataset.m][2](); });
  blad.addEventListener('close', () => { if (!door) sluit(); }); addEventListener('resize', () => blad.open && pas());
  return { opties() { begin = true; leg(); }, open() { begin = false; VEL.soort = 'menu'; leg(); }, dicht: () => blad.open && weg() };
})();
