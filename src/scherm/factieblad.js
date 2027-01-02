/* FACTIEBLAD · de facties bekijken en ruilen. In elk potje spelen dezelfde drie facties mee, met een gewone speler (Q, 2-1-2027). Wie wat speelt wordt geloot; op Wie ben jij
   ligt op elke kaart een plaatje met de factie van die speler. Tik erop en dit blad gaat open: bovenaan alle drie, met de prent, wat er anders is en de eigen kaarten.
   Kies je er een, dan ruil je met wie hem had. Online doet de lobby hetzelfde per stoel.
     open(nu, kies, naam)  nu = de factie van nu ('' = gewone speler), kies(sleutel) wordt geroepen als er gekozen is; zonder kies alleen om te lezen
     naam(f)               wat er op het plaatje staat   opBegin()  de plaatjes op Wie ben jij */
const FACTIEBLAD = (() => {
  const blad = document.createElement('dialog'); blad.id = 'factieblad'; document.body.appendChild(blad);
  const naam = f => FACTIE[f] ? FACTIE[f].naam : 'Gewone speler'; let bij = null, sterk = false, nu = '', wie = '', kijk = '';
  const kaarten = f => Object.keys(FACTIE[f].kaart).map(Number).sort((a, b) => NR[a] - NR[b]);
  const teken = () => {
    const f = kijk, F = FACTIE[f]; blad.setAttribute('aria-label', F.naam);
    blad.innerHTML = `<div class="fb-rij" role="tablist">${Object.keys(FACTIE).map(k => `<button type="button" role="tab" data-kijk="${k}" aria-selected="${k === f}"><img src="assets/doos/factie-${k}.webp" alt="">${FACTIE[k].naam}</button>`).join('')}</div>
      <div class="fb-kop"><img src="assets/doos/factie-${f}.webp" alt=""><div><h2>${HUIS.woord(F.naam.toUpperCase())}</h2>${F.regels.map(r => `<p>${r}</p>`).join('')}</div></div>
      <div class="fb-kaarten">${kaarten(f).map(c => `<img src="assets/kaart/heel/${f}-${NR[c]}-${sterk ? 1 : 0}.webp" alt="${F.kaart[c][0]}. ${F.kaart[c][sterk ? 4 : 3]}">`).join('')}</div>
      <div class="fb-knoppen"><button type="button" data-f="kant">${sterk ? 'Toon gewoon' : 'Toon upgrade'}</button>${bij ? `${nu ? `<button type="button" data-f="geen">${wie ? wie + ' als gewone' : 'Gewone'} speler</button>` : ''}${f === nu ? '<button type="button" class="go" data-f="dicht">Zo laten</button>' : `<button type="button" class="go" data-f="${f}">${wie ? `${wie} speelt` : 'Speel'} ${F.naam}</button>`}` : '<button type="button" class="go" data-f="dicht">Sluit</button>'}</div>`;
  };
  const open = (n, kies, naam_) => { nu = n || ''; kijk = FACTIE[nu] ? nu : Object.keys(FACTIE)[0]; bij = kies; wie = naam_ || ''; sterk = false; teken(); if (!blad.open) blad.showModal(); };
  blad.addEventListener('click', e => { if (e.target === blad) { blad.close(); return; } const k = e.target.closest('[data-kijk]'); if (k) { kijk = k.dataset.kijk; teken(); blad.querySelector(`[data-kijk=${kijk}]`).focus({ preventScroll: true }); return; }
    const b = e.target.closest('[data-f]'); if (!b) return; const f = b.dataset.f; if (f === 'kant') { sterk = !sterk; teken(); blad.querySelector('[data-f=kant]').focus({ preventScroll: true }); return; }
    blad.close(); if (bij && f !== 'dicht') bij(f === 'geen' ? '' : f); });

  /* de vier plaatjes op Wie ben jij; de eerste keer wordt er geloot */
  const rij = document.getElementById('b-rij'); let vak = null;
  const opBegin = () => {
    if (!rij) return; keuze.factie = keuze.factie || lootFacties(); if (!vak) { vak = document.createElement('div'); vak.id = 'b-factie'; rij.append(vak);
      vak.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const p = +b.dataset.q; open(keuze.factie[p], f => { ruilFactie(keuze.factie, p, f); opBegin(); }, KLEURNAAM[p]); }); }
    const h = KLEURNAAM.map((k, p) => { const f = keuze.factie[p]; return `<button type="button" data-q="${p}" class="${f ? 'aan' : ''}" style="--p:${p + 1};--r:${p >> 1};--kol:${p % 2};--d:${[-2.6, -.8, 1, 2.4][p]}deg" aria-label="${k}: ${naam(f)}">${naam(f)}</button>`; }).join('');
    if (vak._h !== h) vak.innerHTML = vak._h = h;
  };
  return { open, naam, opBegin };
})();
