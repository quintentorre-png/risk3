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
  let lijn = null, vast = -1, vraag = [], nieuws = [], klok = 0, logTot = -1;
  const rand = (f, dik, a) => { const d = f >= 0 && T[f] && (typeof WERELD_VELD !== 'undefined' && WERELD_VELD[f].d || T[f].d);
    return d ? `<g opacity="${a}"><path d="${d}" fill="#fff" fill-opacity=".14" stroke="#18121e" stroke-width="${dik + 6}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${dik}" stroke-linejoin="round"/></g>` : ''; };
  /* wat er nu een rand heeft: het gebied dat je aanwijst (dik), de gebieden uit het laatste nieuws (even) en die uit de vraag die openstaat (dun) */
  const trek = f => {
    const k = document.getElementById('kaart'); if (!k) return;
    if (!lijn || lijn.parentNode !== k) { lijn = document.createElementNS('http://www.w3.org/2000/svg', 'g'); lijn.id = 'w-wijs'; lijn.setAttribute('pointer-events', 'none'); k.appendChild(lijn); }
    const h = f >= 0 ? rand(f, 7, 1) : [...new Set(nieuws)].map(g => rand(g, 6, .95)).join('') + vraag.filter(g => !nieuws.includes(g)).map(g => rand(g, 4, .8)).join('');
    if (lijn.innerHTML !== h) lijn.innerHTML = h;
    if (hoort) hoort(vast >= 0 ? [vast] : [...new Set(nieuws)], vast >= 0);
  };
  /* bij(f): f krijgt de gebieden die nu oplichten, en of iemand zelf op een naam tikte (alleen.js schuift daar het beeld heen) */
  let hoort = null; const bij = f => { hoort = f; };
  const wijs = f => trek(f);
  const velden = h => [...String(h).matchAll(/data-veld="(\d+)"/g)].map(m => +m[1]);
  /* vanzelf (Q 27-12 20:39 UTC: je moet meteen zien om welk gebied het gaat). De vraag die openstaat houdt een dunne rand,
     nieuws uit het logboek licht kort op en gaat dan weer weg, zodat het niet in de weg zit. */
  const bijVraag = h => { vraag = [...new Set(velden(h))].slice(0, 4); trek(vast); };
  const bijLog = S => { const n = S.log.length; if (logTot < 0 || n < logTot) { logTot = n; return; } if (n === logTot) return;
    const l = S.log.slice(logTot).slice(-3).map(r => r[2]).join(' · '); logTot = n; const v = velden(metVelden(l)).slice(-3); if (!v.length) return;
    nieuws = v; trek(vast); clearTimeout(klok); klok = setTimeout(() => { nieuws = []; trek(vast); }, 2600); };
  const veld = e => { const s = e.target.closest && e.target.closest('.veldnaam'); return s ? +s.dataset.veld : -1; };
  document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const f = veld(e); if (f >= 0) wijs(f); });
  document.addEventListener('pointerout', e => { if (e.pointerType !== 'touch' && veld(e) >= 0) wijs(vast); });
  /* met een vinger: een tik zet de rand vast, een tik ergens anders haalt hem weg */
  document.addEventListener('click', e => { const f = veld(e); if (f < 0 && vast < 0) return; vast = f === vast ? -1 : f; wijs(vast); });
  return { metVelden, wijs, bijVraag, bijLog, bij };
})();
const metVelden = VELDWIJS.metVelden;
