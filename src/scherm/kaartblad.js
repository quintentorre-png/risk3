/* KAARTBLAD · al je eigen kaarten bij elkaar (Q, 27-12 19:29 UTC): hoeveel kaarten liggen er nog in je trekstapel en je aflegstapel,
   en een bibliotheek met al je kaarten en hun upgrades. Je opent het vanuit het menu, of door op de stapeltjes te tikken.
   Op het grote scherm liggen de stapeltjes linksonder, op de telefoon staan ze als getal onder de menuknop (telefoon.js).
   Het blad leest alleen de stand en laat alleen de kaarten zien van wie nu op dit scherm mag kijken.
   De trekstapel staat altijd op nummer: de volgorde waarin je trekt blijft geheim. */
const KAARTBLAD = (() => {
  const $$ = i => document.getElementById(i), PLEK = { hand: 'Op hand', stapel: 'Trekstapel', af: 'Aflegstapel' };
  const blad = document.createElement('dialog'); blad.id = 'kaartblad'; blad.setAttribute('aria-label', 'Mijn kaarten'); document.body.appendChild(blad);
  let vak = 'alle', groot = 0, stapels = null;

  /* dezelfde regel als voor de hand in scherm.js: geeft een ander mens op dit scherm antwoord, dan blijven de kaarten dicht. De tv heeft geen eigen kaarten. */
  const mag = () => { if (typeof S === 'undefined' || !S || !S.stapel || scherm < 0 || !mens(scherm)) return false; const v = S.vraag; return !v || !mens(v.p) || v.p === scherm; };
  const opNr = l => [...l].sort((a, b) => NR[a] - NR[b] || a - b);
  const kaarten = w => opNr(w === 'alle' ? DECK : S[w][scherm]);
  const waar = c => Object.keys(PLEK).find(w => S[w][scherm].includes(c));
  const tel = () => ({ hand: S.hand[scherm].length, stapel: S.stapel[scherm].length, af: S.af[scherm].length });
  const beeld = (c, up) => `<img src="${SC.heelPad(c, up)}" alt="" draggable="false">`;

  /* zoveel kaarten naast elkaar dat ze zo groot mogelijk worden en toch allemaal passen: er scrolt niets */
  const pas = () => {
    const r = blad.querySelector('.kb-rooster'); if (!r) return; const n = r.children.length, b = r.clientWidth, h = r.clientHeight, gat = 10, onder = 24; let best = [0, 1];
    for (let k = 1; k <= n; k++) { const rij = Math.ceil(n / k), w = Math.min((b - gat * (k - 1)) / k, ((h - gat * (rij - 1)) / rij - onder) * 420 / 720, 230); if (w > best[0]) best = [w, k]; }
    r.style.gridTemplateColumns = `repeat(${best[1]},${Math.floor(best[0])}px)`;
  };
  const kaart = c => { const up = plus(S, scherm, c), w = waar(c);
    return `<button type="button" class="kb-kaart ${vak === 'alle' ? 'in-' + w : ''}" data-c="${c}" aria-label="${KAART[c][0]}${up ? ', geüpgraded' : ''}, ${PLEK[w].toLowerCase()}">${beeld(c, up)}${up ? '<i>Upgrade</i>' : ''}<small>${vak === 'alle' ? PLEK[w] : KAART[c][0]}</small></button>`; };
  const LEEG = { hand: 'Je hebt geen kaarten op hand.', stapel: 'Je trekstapel is leeg. Moet je trekken, dan wordt je aflegstapel eerst geschud.', af: 'Je aflegstapel is leeg.' };
  const teken = () => {
    if (!blad.open) return; if (!mag()) { blad.close(); return; }
    const n = tel(), l = kaarten(vak), actief = document.activeElement, was = blad.contains(actief) ? actief.dataset.w || actief.dataset.c : null;
    const tab = (w, t, k) => `<button type="button" data-w="${w}" aria-pressed="${vak === w && !groot}"><b>${k}</b>${t}</button>`;
    blad.innerHTML = `<div class="kb-kop"><h2>Mijn kaarten</h2><button type="button" class="go" data-w="dicht">Sluiten</button></div>
      <div class="kb-tabs">${tab('alle', 'Alle', DECK.length)}${Object.keys(PLEK).map(w => tab(w, PLEK[w], n[w])).join('')}</div>`
      + (groot ? `<div class="kb-groot"><div class="kb-paar"><figure>${beeld(groot, false)}<figcaption>Gewoon</figcaption></figure>${KAART[groot][4] ? `<figure>${beeld(groot, true)}<figcaption>Upgrade</figcaption></figure>` : ''}</div>
          <div class="kb-tekst">${kaartVak(groot)}<p>Deze kaart ligt nu ${{ hand: 'in je hand', stapel: 'in je trekstapel', af: 'op je aflegstapel' }[waar(groot)]}${plus(S, scherm, groot) ? ' en is geüpgraded' : ''}.</p><button type="button" data-w="terug">Terug</button></div></div>`
        : l.length ? `<div class="kb-rooster">${l.map(kaart).join('')}</div>` : `<p class="kb-leeg">${LEEG[vak]}</p>`);
    pas(); if (was) (blad.querySelector(`[data-w="${was}"],[data-c="${was}"]`) || blad.querySelector('[data-w=dicht]')).focus({ preventScroll: true });
  };
  const open = w => { if (!mag()) return; vak = w || 'alle'; groot = 0; if (!blad.open) blad.showModal(); teken(); };
  blad.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.c) { groot = +b.dataset.c; teken(); blad.querySelector('[data-w=terug]').focus({ preventScroll: true }); return; }
    const w = b.dataset.w; if (w === 'dicht') { blad.close(); return; }
    const c = groot; groot = 0; if (w !== 'terug') vak = w; teken();
    if (w === 'terug') { const k = blad.querySelector(`[data-c="${c}"]`); if (k) k.focus({ preventScroll: true }); }
  });
  /* Escape gaat eerst van de grote kaart terug naar alle kaarten */
  blad.addEventListener('keydown', e => { if (e.key === 'Escape' && groot) { e.preventDefault(); blad.querySelector('[data-w=terug]').click(); } });
  addEventListener('resize', pas);

  /* de twee stapeltjes op de tafel: de trekstapel dicht, de aflegstapel met de laatste kaart boven */
  const tekenStapels = () => {
    const t = $$('tafel'); if (!t) return;
    if (!stapels) { stapels = document.createElement('div'); stapels.id = 't-stapels'; stapels.addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) open(b.dataset.w); }); t.appendChild(stapels); }
    stapels.hidden = !mag(); if (stapels.hidden) return;
    const n = tel(), boven = S.af[scherm].at(-1), dik = k => Math.min(3, Math.ceil(k / 3));
    const een = (w, t, b) => `<button type="button" data-w="${w}" class="dik${dik(n[w])}" aria-label="${PLEK[w]}: ${n[w]} ${n[w] === 1 ? 'kaart' : 'kaarten'}"><span>${n[w] ? b : ''}<b>${n[w]}</b></span><small>${t}</small></button>`;
    stapels.classList.toggle('hoger', scherm !== 0);
    const h = een('stapel', 'Trekken', '<img class="rug" src="assets/zegel/achter.webp" alt="">') + een('af', 'Afgelegd', boven ? beeld(boven, plus(S, scherm, boven)) : '');
    if (stapels.dataset.h !== h) { stapels.dataset.h = h; stapels.innerHTML = h; }
  };
  /* scherm.js roept dit aan het eind van teken() aan */
  const na = () => { tekenStapels(); teken(); };

  /* het menu wordt elke keer opnieuw opgebouwd; daarna komt onze knop erbij, bovenaan */
  $$('menu').addEventListener('click', () => {
    const dlg = $$('dlg'); if (!dlg.open || dlg.querySelector('#kaartknop') || !mag()) return; const n = tel();
    const k = document.createElement('button'); k.type = 'button'; k.id = 'kaartknop'; k.className = 'go'; k.innerHTML = `Mijn kaarten<small>${n.stapel} in je trekstapel, ${n.af} op je aflegstapel</small>`;
    k.addEventListener('click', () => { dlg.close(); open(); }); dlg.querySelector('h2').after(k);
  });
  const MINI = vol => `<svg viewBox="0 0 16 22" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="19" rx="2.5" fill="${vol ? '#16243f' : '#efe3c4'}" stroke="currentColor" stroke-width="2"/>${vol ? '<path d="M8 6.5L11 11L8 15.5L5 11Z" fill="#e2b33c"/>' : '<path d="M4.5 15.5L11.5 6.5" stroke="#a3172a" stroke-width="2"/>'}</svg>`;
  /* voor de telefoon: het knopje met de twee getallen */
  const mini = () => { if (!mag()) return ''; const n = tel(); return `<button type="button" data-t="stapels" class="t-stapels" aria-label="Mijn kaarten: ${n.stapel} in je trekstapel, ${n.af} op je aflegstapel">${MINI(true)}${n.stapel}${MINI(false)}${n.af}</button>`; };
  return { open, na, mini };
})();
