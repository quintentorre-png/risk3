/* TITEL · het beginscherm (Q, 28-12: "nu goed"): je zweeft over het levende bord en kiest met tarotkaarten.
   De titel ligt als laag over de keuzes van #begin. "Nieuw spel" haalt hem weg; naarBegin() legt hem weer neer.
   Volledig scherm is een klein icoon rechtsboven (Q); Opties opent het menublad met alleen de instellingen. */
const TITEL = (() => {
  const begin = document.getElementById('begin'); if (!begin) return { toon() {}, weg() {}, extra() {} };
  /* een kaart: [woorden, naam voor de schermlezer, eigenschappen, tekening (een doos van KIJKDOOS)] */
  const kaart = ([woorden, naam, eigen, beeld]) => `<button type="button" class="titel-kaart ${beeld}" aria-label="${naam}" ${eigen}><span class="titel-raam">${KIJKDOOS.doek(beeld, beeld.length * 3)}</span><b>${woorden.split(' ').map(w => `<span>${w}</span>`).join(' ')}</b></button>`;
  /* het bord: de kaart in de wijde zee, met draaiende molens en de stromende kelk. Maten in delen van het land (1363 bij 1046, vanaf 22,22) */
  const X = x => (x - 22) / 13.63 + '%', Y = y => (y - 22) / 10.46 + '%', B = b => b / 13.63 + '%', beeld = (n, x, y, b, eigen = '') => `<img src="assets/bord/${n}.webp" alt="" draggable="false" style="left:${X(x)};top:${Y(y)};width:${B(b)}" ${eigen}>`;
  const land = () => `<div class="titel-land" aria-hidden="true">${beeld('zee', -700, -205, 2800)}${ANI.RM ? '' : beeld('kelkloop', 610.6, 385.5, 132)}${WERELD_LEVEN.wiek.map(([x, y]) => beeld('wiek', x - 35.8, y - 35.8, 71.7, 'class="titel-wiek"')).join('')}</div>`;
  const heeftVol = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  const ICOON = ['M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6', 'M3 9h6V3M21 9h-6V3M3 15h6v6M21 15h-6v6'];
  const laag = document.createElement('div'); laag.id = 'titel';
  laag.innerHTML = `${land()}<h1 aria-label="Risk 3"><span aria-hidden="true">RISK III.</span></h1>
    <nav>${kaart(['NIEUW SPEL', 'Nieuw spel', 'data-titel="nieuw"', 'titel-nieuw'])}<i hidden></i>${kaart(['OPTIES', 'Opties', 'data-titel="opties"', 'titel-opties'])}</nav>
    ${heeftVol ? '<button type="button" class="titel-vol" data-titel="vol"><svg viewBox="0 0 24 24" aria-hidden="true"><path/><path/></svg></button>' : ''}`;
  begin.prepend(laag);
  const icoon = () => { const k = laag.querySelector('.titel-vol'); if (!k) return; const vol = document.fullscreenElement || document.webkitFullscreenElement; k.setAttribute('aria-label', vol ? 'Verklein' : 'Volledig scherm'); k.title = vol ? 'Verklein' : 'Volledig scherm'; k.querySelectorAll('path').forEach(p => p.setAttribute('d', ICOON[vol ? 1 : 0])); };
  icoon(); for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, icoon);

  const kaarten = () => [...laag.querySelectorAll('.titel-kaart')], stil = () => ANI.RM || !ANI.aan();
  let bezig = null;
  const klaar = () => { if (bezig) { bezig.kill(); bezig = null; } gsap.set(kaarten(), { clearProps: 'transform' }); };
  const weg = () => { klaar(); laag.hidden = true; };
  /* de kaarten worden op het bord gedeeld */
  const toon = () => { klaar(); laag.hidden = false; KIJKDOOS.wek(); if (stil()) return;
    bezig = gsap.from(kaarten(), { x: innerWidth * .4, y: -innerHeight * 1.2, rotation: 50, duration: .6, stagger: .12, ease: 'power3.out', clearProps: 'transform' }); };
  /* Nieuw spel: jouw kaart komt naar voren, de andere glijden van tafel */
  const kies = b => {
    const door = () => { weg(); document.querySelector('#b-wie button').focus({ preventScroll: true, focusVisible: false }); };
    if (stil()) return door(); klaar(); const r = b.getBoundingClientRect();
    bezig = gsap.timeline({ onComplete: door }).to(kaarten().filter(k => k !== b), { y: innerHeight, rotation: 18, duration: .4, stagger: .06, ease: 'power2.in' }, 0)
      .to(b, { x: innerWidth / 2 - r.left - r.width / 2, scale: 1.1, duration: .4, ease: 'power2.inOut' }, 0).to(b, { y: -innerHeight, duration: .28, ease: 'power2.in' }, '+=.08');
  };
  laag.addEventListener('click', e => { const b = e.target.closest('[data-titel]'); if (!b) return; const wat = b.dataset.titel; if (wat === 'vol') volKnop(); else if (wat === 'opties') MENUBLAD.opties(); else kies(b); });
  /* extra kaarten, zoals samen online spelen (lobby.js); ze komen tussen Nieuw spel en Opties */
  const extra = l => { laag.querySelector('nav i').outerHTML = l.map(kaart).join(''); laag.dataset.n = kaarten().length; };
  return { toon, weg, extra };
})();
