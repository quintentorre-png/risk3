/* BORDBLAD · de knop Beeld boven Menu en de kaart met schakelaars erachter: alles wat het scherm makkelijker te lezen maakt, op één plek
   (Q, 28-12 22:17 en 22:20 UTC). Hij werkt op elk moment, ook als een ander speelt of er iets beweegt. Het bord blijft licht en zichtbaar, dus je ziet
   meteen wat een schakelaar doet. De keuzes van het bord staan in BORDKEUS, die van de kaarten in HANDPLEK. Een schakelaar erbij is een regel in RIJ. */
const BORDBLAD = (() => {
  const uitsnede = (x, y, n, extra = '') => `<svg viewBox="${x} ${y} 150 110" preserveAspectRatio="xMidYMid slice"><image href="assets/bord/slang/${n}.webp" width="2402" height="1186"/>${extra}</svg>`;
  const popje = (x, y, p, r = 0) => `<g transform="translate(${x} ${y})">${WERELD.stuk(r, p, false)}</g>`, getal = (x, y, n, p) => `<g transform="translate(${x} ${y})">${WERELD.schild(n, p)}</g>`;
  /* sleutel, woord, plaatje, staat hij aan, zet hem, bestaat hij hier */
  const RIJ = [
    ['kleur', 'Land in kleur', () => `<svg viewBox="0 0 150 110">${[['#3f76ab', 'M0 0H70L84 40L60 110H0Z'], ['#a32e40', 'M70 0H150V52L84 40Z'], ['#d9a62e', 'M84 40L150 52V110H60Z']].map(([k, d]) => `<path d="${d}" fill="${k}" stroke="#18121e" stroke-width="5" stroke-linejoin="round"/>`).join('')}</svg>`],
    ['land', 'Rustig land', () => uitsnede(1440, 400, 'rustig-kaal')],
    ['een', 'Eén poppetje per leger', () => `<svg viewBox="0 0 150 110">${popje(56, 102, 0)}${getal(106, 74, 3, 0)}</svg>`],
  ].map(([k, naam, beeld]) => ({ k, naam, beeld, aan: () => BORDKEUS.aan(k), zet: v => BORDKEUS.zet(k, v), kan: () => BORDKEUS.kan(k) }));
  const heeftTekst = () => typeof HANDPLEK !== 'undefined' && !!HANDPLEK.zetTekst;
  RIJ.push({ k: 'tekst', naam: 'Tekst op je kaarten', beeld: () => `<svg viewBox="0 0 150 110"><rect x="40" y="5" width="70" height="100" rx="6" fill="#fff8e4" stroke="#18121e" stroke-width="5"/>${[26, 42, 58, 74].map((y, i) => `<path d="M53 ${y}H${i === 3 ? 80 : 97}" stroke="#18121e" stroke-width="6"/>`).join('')}</svg>`, aan: () => HANDPLEK.tekst(), zet: v => HANDPLEK.zetTekst(v), kan: heeftTekst });

  let knop, blad;
  const teken = () => {
    blad.innerHTML = '<h3>Beeld</h3>' + RIJ.filter(r => r.kan()).map(r => `<button type="button" role="switch" data-k="${r.k}" aria-checked="${!!r.aan()}"><i>${r.beeld()}</i><b>${r.naam}</b><span aria-hidden="true"></span></button>`).join('');
  };
  const dicht = () => { if (!blad || blad.hidden) return; blad.hidden = true; knop.setAttribute('aria-expanded', 'false'); };
  const open = () => { teken(); blad.hidden = false; knop.setAttribute('aria-expanded', 'true'); };
  /* KAARTRAND roept dit aan als de tafel gebouwd is */
  const bouw = laag => {
    let vak = document.getElementById('kr-knoppen'); if (!vak) { vak = document.createElement('div'); vak.id = 'kr-knoppen'; laag.append(vak); }
    knop = document.createElement('button'); Object.assign(knop, { type: 'button', id: 'kr-bord', className: 'kr-knop' }); knop.setAttribute('aria-label', 'Beeld: maak het bord en de kaarten makkelijker te lezen'); knop.setAttribute('aria-expanded', 'false'); knop.setAttribute('aria-controls', 'bordblad');
    knop.innerHTML = `<span class="kr-beeld"><svg viewBox="30 28 98 76">${popje(56, 100, 0)}${getal(104, 74, 3, 0)}</svg></span><em>Beeld.</em>`; vak.prepend(knop);
    blad = document.createElement('div'); blad.id = 'bordblad'; blad.hidden = true; blad.setAttribute('role', 'group'); blad.setAttribute('aria-label', 'Beeld'); laag.append(blad);
    knop.addEventListener('click', e => { e.stopPropagation(); blad.hidden ? open() : dicht(); });
    blad.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'), r = b && RIJ.find(q => q.k === b.dataset.k); if (!r) return; const v = !r.aan(); b.setAttribute('aria-checked', v); r.zet(v); });
    document.addEventListener('pointerdown', e => { if (!blad.hidden && !e.target.closest('#bordblad,#kr-bord')) dicht(); }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !blad.hidden) { e.preventDefault(); dicht(); knop.focus(); } });
  };
  return { bouw, open, dicht };
})();
