/* TITEL · het beginscherm (Q, 28-12: goed): de omslag van het spel met de stromende kelk, de naam met de pen, en gouden platen.
   De titel ligt als laag over de keuzes van #begin. "Nieuw spel" haalt hem weg; naarBegin() legt hem weer neer. */
const TITEL = (() => {
  const begin = document.getElementById('begin'); if (!begin) return { toon() {}, weg() {}, extra() {} };
  const plaat = (woord, naam, eigen) => `<button type="button" class="plaat" aria-label="${naam}" ${eigen}>${HUIS.woord(woord)}</button>`;
  const laag = document.createElement('div'); laag.id = 'titel';
  laag.innerHTML = `<div class="omslag" aria-hidden="true"><img src="assets/huis/omslag.webp" alt=""><img class="kelk" src="assets/huis/omslagkelk.webp" alt=""></div>
    <div class="t-onder"><h1>${HUIS.woord('RISK III')}</h1><div class="t-platen">${plaat('NIEUW SPEL', 'Nieuw spel', 'data-titel="nieuw"')}<span></span>${document.fullscreenEnabled || document.webkitFullscreenEnabled ? plaat('VOLLEDIG SCHERM', 'Volledig scherm', 'data-titel="vol"') : ''}</div></div>`;
  begin.prepend(laag); document.getElementById('start').innerHTML = HUIS.woord('BEGIN HET SPEL');
  const weg = () => { laag.hidden = true; }, toon = () => {
    laag.hidden = false; if (ANI.RM || !ANI.aan()) return;
    gsap.fromTo(laag.querySelectorAll('h1 .hl'), { opacity: 0 }, { opacity: 1, duration: .16, stagger: .09, delay: .3, clearProps: 'opacity' });
    gsap.fromTo(laag.querySelector('.t-platen'), { opacity: 0 }, { opacity: 1, duration: .35, delay: .9, clearProps: 'opacity' });
  };
  laag.addEventListener('click', e => { const b = e.target.closest('[data-titel]'); if (!b) return; if (b.dataset.titel === 'vol') volKnop(); else { weg(); document.querySelector('#b-wie button').focus({ preventScroll: true, focusVisible: false }); } });
  /* extra knoppen, zoals samen online spelen (lobby.js): [woord, naam, eigenschappen] */
  const extra = l => { laag.querySelector('.t-platen span').outerHTML = l.map(k => plaat(...k)).join(''); };
  return { toon, weg, extra };
})();
