/* UITLEG · wat je leest als je een gebied, een zegel of een speler aanwijst (Q 27-12 20:37 UTC: het bleef te lang staan,
   en bij een zegel wist je niet hoe je terugkwam).
   Muis: even stilstaan is genoeg, en zodra de muis weg is, is de uitleg ook weg. Op een zegel of een naam klikken zet hem vast.
   Vinger: tikken toont hem. Een tik ergens anders haalt hem weg, en bij een gebied gaat hij na een paar tellen ook vanzelf.
   Wat vast staat heeft een grote knop om terug te gaan; Esc en een tik naast de uitleg doen hetzelfde.
   Dit is los van de stand en van ui: er verandert nooit iets aan het spel. */
const UITLEG = (() => {
  const $$ = i => document.getElementById(i), RUST = 350, VLOT = 90, TIKTIJD = 8000;
  let nu = null, straks = null, wacht = 0, klok = 0, mijd = '', slik = 0, net = 0, gelicht = '', inhoud = '', open = null;
  const sleutel = d => d ? d.soort + d.wat : '';
  const bij = (e, waar) => !!(e.target && e.target.closest && e.target.closest(waar));
  const speelt = () => typeof S !== 'undefined' && S && !S.einde;
  const doelVan = t => {
    if (!t || !t.closest || !speelt()) return null;
    const z = t.closest('.z-zegel[data-i]'), n = t.closest('.z-speler[data-p]'), f = t.closest('#kaart [data-i]');
    if (z) { const i = +z.dataset.i; return { soort: 'zegel', wat: i < S.open ? S.zs[i] : 'dicht' + i }; }
    return n ? { soort: 'speler', wat: +n.dataset.p } : f ? { soort: 'veld', wat: +f.dataset.i } : null;
  };
  /* bij een zegel wordt alles donker, behalve de gebieden waar het om gaat. Een los gebied krijgt alleen een witte rand */
  const licht = () => {
    const k = $$('kaart'), d = nu || open && speelt() && { soort: 'zegel', wat: open }, z = d && d.soort === 'zegel' && openZ(S).includes(d.wat) ? zegel(S, d.wat)[4] : null, los = d && d.soort === 'veld' ? d.wat : -1, s = z ? d.wat + z.join() : los >= 0 ? 'veld' + los : '';
    let g = $$('w-uitleg');
    if (s === gelicht && (g || !s)) return;
    gelicht = s; if (g) g.remove();
    if (!s || !WERELD.kelkvorm) return;
    const f = los >= 0 ? [los] : z.length ? z : T.map((_, i) => i), maat = 'x="-900" y="-500" width="4300" height="2300"', vlak = kl => `<rect ${maat} fill="${kl}"/>`, kelk = kl => `<path d="${WERELD.kelkvorm}" fill="${kl}"/>`;
    const lijn = (kl, w) => f.map(i => `<path d="${WERELD_VELD[i].lijn || T[i].d}" stroke="${kl}" stroke-width="${w}"/>`).join('');
    /* het donker en de lijn liggen op de grond, onder legers en gebouwen (grens.js); wat op andere gebieden staat wordt zelf donker (data-land, zie wereld.js) */
    g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'w-uitleg'; g.setAttribute('pointer-events', 'none');
    const dof = z && z.length ? `<style>#kaart #w-dyn [data-land]${f.map(i => `:not([data-land="${i}"])`).join('')}{filter:brightness(.42)}#kaart #w-wolken{opacity:.35}</style>` : '';
    g.innerHTML = dof + (z ? `<mask id="w-gat" maskUnits="userSpaceOnUse" ${maat}>${vlak('#fff')}${f.map(i => `<path d="${T[i].d}" fill="#000"/>`).join('')}${WERELD.eigenKelk ? kelk(f.includes(0) ? '#000' : '#fff') : ''}</mask><g opacity=".6" mask="url(#w-gat)">${vlak('#0a0c1c')}</g>` : '')
      + (los >= 0 || z.length ? GRENS.achter(`<g fill="none" stroke-linejoin="round">${lijn('#18121e', 13)}${lijn(z ? '#ffd23f' : '#fff', 7)}</g>`) : '');
    const dyn = k.querySelector('#w-dyn'); if (dyn) dyn.before(g);
  };
  const teken = () => {
    const i = $$('info'); if (!i) return;
    if (nu && !speelt()) nu = null;
    /* boven alles, los van de laag van de tafel: die bestaat niet als je alleen op een telefoon speelt */
    if (i.parentNode !== document.body) document.body.append(i);
    i.hidden = !nu; i.classList.toggle('vast', !!(nu && nu.vast));
    const h = nu ? UITLEGKAART.html(nu) + (nu.vast ? '<button type="button" class="go" id="u-terug">Terug naar het spel</button>' : '') : '';
    if (h !== inhoud) { inhoud = h; i.innerHTML = h; }
    if (nu) UITLEGKAART.leg(i, nu);
    licht();
  };
  /* het kaartje valt naast het gebied, zo kort dat je er nooit op wacht */
  const val = () => { const k = $$('info').firstElementChild; if (k && ANI.aan()) gsap.from(k, { y: -14, rotation: -2, opacity: 0, duration: .16, ease: 'power2.out', clearProps: 'all' }); };
  /* hetzelfde licht zonder uitleg erbij, voor een zegel dat opengaat (zegelopen.js) */
  const belicht = k => { open = k; if ($$('kaart')) licht(); };
  const stop = () => { clearTimeout(wacht); clearTimeout(klok); straks = null; };
  const toon = (d, vast) => { stop(); nu = { ...d, vast: !!vast }; mijd = ''; teken(); val(); };
  const weg = () => { stop(); if (!nu) return; mijd = sleutel(nu); net = performance.now(); nu = null; teken(); };

  /* een klik of tik: een zegel of speler blijft staan, een gebied niet */
  const tik = (soort, wat, vinger) => {
    if (mijd === soort + wat && performance.now() - net < 700) return; // de tik die hem net weghaalde
    toon({ soort, wat }, soort !== 'veld');
    if (soort === 'veld' && vinger) klok = setTimeout(weg, TIKTIJD);
  };

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || nu && nu.vast) return;
    const d = e.buttons ? null : doelVan(e.target), s = sleutel(d);
    if (s !== mijd) mijd = '';
    if (s && s === sleutel(nu)) { clearTimeout(wacht); straks = null; return; }
    if (s && s === sleutel(straks)) return;
    const vlot = nu || performance.now() - net < 250;
    if (nu) { weg(); mijd = ''; }
    clearTimeout(wacht); straks = null;
    if (!d || s === mijd) return;
    straks = d; wacht = setTimeout(() => { if (speelt()) toon(d); }, vlot ? VLOT : RUST);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { if (!nu || !nu.vast) weg(); });
  /* een tik naast de uitleg haalt hem weg. Stond hij vast, dan doet die tik op het bord verder niets. */
  addEventListener('pointerdown', e => {
    if (!nu || bij(e, '#info') || !nu.vast && e.pointerType === 'mouse') return;
    if (nu.vast && bij(e, '#kaart')) slik = performance.now();
    weg();
  }, true);
  addEventListener('click', e => {
    if (bij(e, '#u-terug')) { weg(); return; }
    if (slik && performance.now() - slik < 700 && bij(e, '#kaart')) { e.stopPropagation(); e.preventDefault(); }
    slik = 0;
  }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && nu) { weg(); e.preventDefault(); } });
  /* in volledig scherm houdt de browser Esc voor zichzelf */
  for (const s of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(s, weg);
  addEventListener('resize', () => { if (nu) UITLEGKAART.leg($$('info'), nu); });
  return { teken, belicht, tik, weg, nu: () => nu };
})();
