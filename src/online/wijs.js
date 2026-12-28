/* WIJS · wat iemand op zijn eigen scherm aan het kiezen is, licht meteen op bij de anderen, vooral op de tv.
   Dit is een vluchtig berichtje naast de stand: het verandert niets en het mag kwijtraken.
   Er staat in: welke gebieden kunnen, van, naar, het gebied waar hij op staat en het aantal. Nooit welke kaart hij vasthoudt. */
const WIJS = (() => {
  const RUST = 220; let vorig = '', klok = null, laatst = 0, gezien = null;
  /* zelf wijzen: de telefoon geeft zijn keuze mee, een gewoon scherm gebruikt wat er is aangetikt */
  const zend = w => {
    const mag = S && !S.einde && S.vraag && ONLINE.mens(S.vraag.p) && !ui.praat && !(S.pol && S.pol.wacht), m = mag ? w || (ui.van !== undefined || ui.f !== undefined ? { van: ui.van, naar: ui.naar, f: ui.f, n: ui.naar !== undefined ? ui.n : undefined } : {}) : {};
    const t = JSON.stringify([ONLINE.n, m]); if (t === vorig) return; const leeg0 = !Object.keys(m).length; if (leeg0 && (!vorig || vorig.endsWith('{}]'))) { vorig = t; return; }
    vorig = t; clearTimeout(klok); klok = setTimeout(() => { laatst = Date.now(); ONLINE.wijs(m); }, Math.max(0, RUST - (Date.now() - laatst)));
  };
  /* een ander wijst: alleen getallen van echte gebieden komen erdoor */
  const veld = f => Number.isInteger(f) && f >= 0 && f < T.length ? f : undefined;
  const hoor = (m, p) => { const w = m.w || {}; gezien = { n0: m.n, p, van: veld(w.van), naar: veld(w.naar), f: veld(w.f), n: w.n > 0 && w.n < 1000 ? Math.floor(w.n) : undefined, kan: Array.isArray(w.kan) ? w.kan.slice(0, T.length).map(veld).filter(f => f !== undefined) : undefined }; teken(); };
  const teken = () => {
    const k = document.getElementById('kaart'), dyn = k && k.querySelector('#w-dyn'); if (!dyn) return;
    let g = k.querySelector('#w-zoekt'); if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'w-zoekt'; g.setAttribute('pointer-events', 'none'); dyn.before(g); }
    const w = gezien, mag = geldt(w), h = mag ? OBEELD.licht(w, w.p) : ''; if (g._h !== h) { g._h = h; g.innerHTML = h; }
    AANVALSTAP.teken();
  };
  const geldt = w => w && S && !S.einde && w.n0 === ONLINE.n && S.vraag && S.vraag.p === w.p && p0(w.p);
  const p0 = p => p !== ONLINE.plek();
  return { zend, hoor, teken, ziet: () => geldt(gezien) ? gezien : null };
})();
