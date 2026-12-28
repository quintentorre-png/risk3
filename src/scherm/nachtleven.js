/* NACHTLEVEN · wat er in de nacht beweegt (onderdeel van NACHT): de vlammen, een paar vuurvliegjes boven de akkers en het water, en twee vleermuizen bij een mijn.
   Alle vlammen verspringen samen, zeven keer per tel, zodat het bord maar zeven keer per tel een beetje bijgewerkt hoeft te worden in plaats van zestig keer.
   Meet ook of dit scherm het bijhoudt: gaat het te traag, dan zet NACHT zichzelf op zuinig en beweegt hier niets meer. */
const NACHTLEVEN = (() => {
  const rnd = k => ((Math.sin(k * 127.1 + 9.7) * 43758.5453) % 1 + 1) % 1, M = 'assets/nacht/', VLEER = [[274, 154], [188, 176]], SCHAAL = .13;
  const laag = () => '<g id="w-nachtleven" pointer-events="none"></g>';
  const vliegjes = () => { const v = WERELD_VELD.filter(q => q.t === 'Boerderij' || q.t === 'Manaveld'); return Array.from({ length: 12 }, (_, k) => { const [x, y] = v[k % v.length].c; return `<circle class="nt-vv" cx="${(x + (rnd(k) - .5) * 190).toFixed(0)}" cy="${(y + (rnd(k + 70) - .5) * 90).toFixed(0)}" r="2.4"/>`; }).join(''); };
  const vleer = () => [0, 1].map(() => `<g class="nt-vleer">${VLEER.map(([b, h], i) => `<image href="${M}vleer${i}.webp" x="${-b * SCHAAL / 2}" y="${-h * SCHAAL / 2}" width="${b * SCHAAL}" height="${h * SCHAAL}"/>`).join('')}</g>`).join('');
  let stap = 0, vorig = 0, meet = [], wacht = 0;
  const klok = t => {
    if (typeof S === 'undefined' || !S || document.hidden || !NACHT.vuur) { vorig = 0; meet = []; wacht = t + 3; return; }
    /* hoe lang duurt een beeld? De middelste van 150 telt, zodat één hapering niets uitmaakt */
    const nu = performance.now(); if (vorig && t > wacht && !NACHT.zuinig) { meet.push(nu - vorig); if (meet.length >= 150) { const m = meet.sort((a, b) => a - b)[75]; meet = []; if (m > 38) NACHT.spaar(); else wacht = t + 20; } } vorig = nu;
    const s = Math.floor(t * 7); if (s === stap) return; stap = s; const k = document.getElementById('kaart'), g = k && k.querySelector('#w-nachtleven'); if (!g) return;
    if (NACHT.stil()) { if (g.firstChild) g.innerHTML = ''; [k, document.getElementById('kaart-fx')].forEach(e => e && e.removeAttribute('data-vlam')); return; }
    [k, document.getElementById('kaart-fx')].forEach(e => e && e.setAttribute('data-vlam', s % 4));
    if (!g.firstChild) g.innerHTML = vliegjes() + vleer();
    const [mx, my] = WERELD_LEVEN.mijn[1] || WERELD_LEVEN.mijn[0];
    g.querySelectorAll('.nt-vv').forEach((e, i) => { const u = (t / (6 + rnd(i) * 4) + rnd(i + 30)) % 1, a = Math.max(0, Math.sin(u * Math.PI * 4)); e.style.opacity = a.toFixed(2); e.setAttribute('transform', `translate(${(Math.sin(u * 6.28) * 18).toFixed(1)} ${(-Math.sin(u * 3.14) * 24).toFixed(1)})`); });
    g.querySelectorAll('.nt-vleer').forEach((e, i) => { const a = t * (.8 + i * .35) + i * 2.6, R = 80 + i * 40; e.setAttribute('transform', `translate(${(mx + Math.cos(a) * R * 1.5).toFixed(1)} ${(my - 60 + Math.sin(a * 1.3) * R * .5).toFixed(1)}) scale(${Math.sin(a) > 0 ? -1 : 1} 1)`); e.children[0].style.visibility = (s + i) % 2 ? 'hidden' : ''; e.children[1].style.visibility = (s + i) % 2 ? '' : 'hidden'; });
  };
  const uit = () => { const g = document.querySelector('#w-nachtleven'); if (g && g.firstChild && !NACHT.vuur) g.innerHTML = ''; };
  if (NACHT.kan && typeof gsap !== 'undefined') gsap.ticker.add(t => { klok(t); uit(); });
  return { laag };
})();
