/* KLEINHAND · je minor arcana, naast je gewone kaarten (Q, 1-1-2027 13:12: gewone arcanakaarten naast je hand, verblauwd).
   Ze liggen klein naast elkaar. Aanwijzen maakt er een groter; in je eigen beurt zet een klik hem groot in het midden, met de knoppen Val aan en 10 beweging
   ernaast (hetzelfde vel als bij een gewone kaart). Zoveel per beurt als je wilt. Buiten je beurt is het alleen kijken.
   Een kaart houdt zijn eigen knop zolang je hem hebt, dus hij schuift vanzelf naar zijn nieuwe plek. Dit bestand leest alleen de stand en ui. */
const KLEINHAND = (() => {
  const $$ = i => document.getElementById(i); let vak = null, lijst = [], knop = {}, kijk = '', zien = false;
  const pad = c => `assets/kaart/arcana/${c}.webp`;
  const mag = () => { const v = S && S.vraag; return !!v && v.t === 'beurt' && !!v.klein && v.p === scherm && mens(v.p) && !S.einde && !ui.praat && !(S.pol && S.pol.wacht); };
  const bouw = laag => {
    vak = document.createElement('div'); vak.id = 'kleinhand'; vak.setAttribute('aria-label', 'Je minor arcana'); laag.append(vak);
    vak.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); const c = b.dataset.k;
      if (mag()) { const n = ui.kaart === c ? undefined : c; leeg(); ui.kaart = n; TEKEN(); } else { kijk = kijk === c ? '' : c; leg(); } });
    vak.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('button'); kijk = b ? b.dataset.k : ''; leg(); });
    vak.addEventListener('pointerleave', () => { kijk = ''; leg(); });
    document.addEventListener('pointerdown', e => { if (kijk && !e.target.closest('#kleinhand')) { kijk = ''; leg(); } }, true);
  };
  /* waar ligt alles? Maten van de tafel (kaartrand.js). n = aantal, h = hoeveel gewone kaarten er liggen */
  const leg = () => {
    if (!vak) return; const L = vak.parentNode, B = L.offsetWidth, H = L.offsetHeight, sm = L.classList.contains('smal'), n = lijst.length, k = isKlein(ui.kaart) ? ui.kaart : '', stand = HANDPLEK.stand, nu = mag(), h = S.hand[scherm] ? S.hand[scherm].length : 0;
    const alleen = nu && !S.vraag.groot && !k; // je gewone kaart is gespeeld: nu gaat het alleen nog om deze
    const p = sm && !nu ? { x: 772, b: 76, stap: 5, y: H - 20 } /* een stapeltje: ernaast staan de legers van de mijn en de hoofdstad in het zuiden */ : sm ? { x: alleen ? B / 2 - 150 : 800, b: alleen ? 190 : 128, stap: alleen ? 150 : Math.min(74, 400 / n), y: H - 20 }
      : alleen ? { x: B / 2 - 130 - (n - 1) * 65, b: 168, stap: 130, y: H - 16 }
      : stand === 'beurt' ? { x: B / 2 + 246, b: 104, stap: Math.min(40, 76 / Math.max(1, n - 1)), y: H - 20 }
      : stand === 'gekozen' && !k ? { x: B / 2 + 330, b: 72, stap: Math.min(30, 56 / Math.max(1, n - 1)), y: H - 20 }
      : k ? { x: B / 2 + 330, b: 72, stap: 24, y: H - 20 }
      : { x: h ? 226 + Math.min((h - 1) * 88, 232) + 54 + 38 : 226, b: 64, stap: Math.min(40, 64 / Math.max(1, n - 1)), y: H - 20 };
    let i = 0; for (const c of lijst) { const e = knop[c], groot = c === k, wijs = !groot && c === kijk, b = groot ? sm ? 440 : 270 : p.b * (wijs ? sm ? 3 : alleen ? 1.35 : 2.6 : 1), s = b / 270, x = groot ? sm ? 966 : B / 2 - 150 : Math.min(p.x + i * p.stap, B - 300 - (wijs ? b / 2 : 0));
      e.style.cssText = `left:${Math.round(x)}px;top:${groot ? H - 24 : p.y}px;--s:${s.toFixed(4)};z-index:${groot ? 9 : wijs ? 10 : i + 1}`; e.setAttribute('aria-pressed', groot); e.classList.toggle('wijs', wijs); if (!groot) i++; }
    vak.classList.toggle('mag', nu); vak.classList.toggle('alleen', alleen);
  };
  /* scherm.js roept dit aan voor de tafel getekend wordt; zie = mag deze speler zijn kaarten zien */
  const teken = zie => { zien = zie; if (zie) KAARTVEL.laad(...S.klein[scherm].map(pad)); };
  const na = () => {
    if (!vak) return; lijst = zien ? [...S.klein[scherm]] : [];
    for (const c in knop) if (!lijst.includes(c)) { knop[c].remove(); delete knop[c]; }
    for (const c of lijst) if (!knop[c]) { const b = knop[c] = document.createElement('button'); b.type = 'button'; b.dataset.k = c; b.setAttribute('aria-label', `${kaartNaam(c)}. ${KLEINTEKST}`); b.innerHTML = `<img src="${pad(c)}" alt="" draggable="false"><span>${KLEINTEKST}</span>`; vak.append(b); }
    if (kijk && !knop[kijk]) kijk = ''; leg();
  };
  return { bouw, teken, na, pad, knop: c => knop[c] };
})();
