/* VELDNAAM op het scherm (Q 27-12 20:39 UTC): staat er in een tekst een gebied, dan kun je zien welk gebied dat is.
   metVelden(html) maakt van elke gebiedsnaam in gewone tekst een aanwijsbaar woord. Ga je erover of tik je erop,
   dan krijgt dat gebied op het bord een lichte rand. De rand is een los lijntje boven het bord en verandert niets aan het spel. */
const VELDWIJS = (() => {
  /* langste namen eerst, zodat "de westelijke heide van Noord" niet als een korter stuk wordt herkend */
  const lijst = VELDNAAM.map((n, f) => [n, f]).sort((a, b) => b[0].length - a[0].length);
  const RE = new RegExp('(' + lijst.map(([n]) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
  const nr = {}; lijst.forEach(([n, f]) => { nr[n.toLowerCase()] = f; });
  /* alleen in de tekst zelf, nooit binnen een tag (daar staan ook namen, voor schermlezers) */
  const metVelden = h => typeof h !== 'string' || h.indexOf(' van ') < 0 && h.indexOf('hoofdstad') < 0 ? h
    : h.split(/(<[^>]*>)/).map(s => s[0] === '<' ? s : s.replace(RE, m => `<span class="veldnaam" data-veld="${nr[m.toLowerCase()]}">${m}</span>`)).join('');
  let lijn = null, vast = -1;
  const wijs = f => {
    const k = document.getElementById('kaart'); if (!k) return;
    if (!lijn || lijn.parentNode !== k) { lijn = document.createElementNS('http://www.w3.org/2000/svg', 'g'); lijn.id = 'w-wijs'; lijn.setAttribute('pointer-events', 'none'); k.appendChild(lijn); }
    const d = f >= 0 && T[f] && (typeof WERELD_VELD !== 'undefined' && WERELD_VELD[f].d || T[f].d);
    lijn.innerHTML = d ? `<path d="${d}" fill="#fff" fill-opacity=".16" stroke="#18121e" stroke-width="13" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>` : '';
  };
  const veld = e => { const s = e.target.closest && e.target.closest('.veldnaam'); return s ? +s.dataset.veld : -1; };
  document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const f = veld(e); if (f >= 0) wijs(f); });
  document.addEventListener('pointerout', e => { if (e.pointerType !== 'touch' && veld(e) >= 0) wijs(vast); });
  /* met een vinger: een tik zet de rand vast, een tik ergens anders haalt hem weg */
  document.addEventListener('click', e => { const f = veld(e); if (f < 0 && vast < 0) return; vast = f === vast ? -1 : f; wijs(vast); });
  return { metVelden, wijs };
})();
const metVelden = VELDWIJS.metVelden;
