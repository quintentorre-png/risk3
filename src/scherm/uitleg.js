/* UITLEG · wat je leest als je een gebied, een zegel of een speler aanwijst (Q 27-12 20:37 UTC: het bleef te lang staan,
   en bij een zegel wist je niet hoe je terugkwam).
   Muis op een gebied: alleen na een klik (Q 28-12 19:32 UTC, eerst kwam hij al bij aanwijzen). Hij gaat weg zodra de muis van het gebied
   én van het kaartje af is; ertussen zit een korte adempauze, zodat je van het gebied naar het kaartje kunt.
   Muis op een zegel of een naam: even stilstaan is genoeg, en met een klik staat hij vast.
   Vinger: tikken toont hem. Een tik ergens anders haalt hem weg, en bij een gebied gaat hij na een paar tellen ook vanzelf.
   Wat vast staat heeft een grote knop om terug te gaan; Esc en een tik naast de uitleg doen hetzelfde.
   Dit is los van de stand en van ui: er verandert nooit iets aan het spel. */
const UITLEG = (() => {
  const $$ = i => document.getElementById(i), RUST = 350, VLOT = 90, TIKTIJD = 8000, ADEM = 380;
  let nu = null, straks = null, wacht = 0, klok = 0, mijd = '', slik = 0, net = 0, gelicht = '', inhoud = '', open = null, dichtst = 0;
  const sleutel = d => d ? d.soort + d.wat : '';
  const bij = (e, waar) => !!(e.target && e.target.closest && e.target.closest(waar));
  const speelt = () => typeof S !== 'undefined' && S && !S.einde;
  const doelVan = t => {
    if (!t || !t.closest || !speelt()) return null;
    const z = t.closest('.z-zegel[data-i]'), n = t.closest('.z-speler[data-p]'), f = t.closest('#kaart [data-i]');
    if (z) { const i = +z.dataset.i; return { soort: 'zegel', wat: i < S.open ? S.zs[i] : 'dicht' + i }; }
    return n ? { soort: 'speler', wat: +n.dataset.p } : f ? { soort: 'veld', wat: +f.dataset.i } : null;
  };
  /* de gebieden waar het om gaat worden licht als perkament, zonder rand, en de rest van het bord blijft zoals het is (st-kaartje, goedgekeurd door Q 28-12 19:34 UTC) */
  const licht = () => {
    const k = $$('kaart'), d = nu || open && speelt() && { soort: 'zegel', wat: open }, z = d && d.soort === 'zegel' && openZ(S).includes(d.wat) ? zegel(S, d.wat)[4] : null, los = d && d.soort === 'veld' ? d.wat : -1, s = z ? d.wat + z.join() : los >= 0 ? 'veld' + los : '';
    let g = $$('w-uitleg');
    if (s === gelicht && (g || !s)) return;
    gelicht = s; if (g) g.remove();
    if (!s) return;
    /* het licht ligt op de grond, onder legers en gebouwen */
    g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'w-uitleg'; g.setAttribute('pointer-events', 'none');
    g.innerHTML = `<g class="licht" opacity=".48"><path d="${(z || [los]).map(i => T[i].d).join('')}" fill="#f4ead0"/></g>`;
    if (ANI.aan() && !ANI.RM) gsap.from(g, { opacity: 0, duration: .3 });
    const dyn = k.querySelector('#w-dyn'); if (dyn) dyn.before(g);
  };
  const teken = () => {
    const i = $$('info'); if (!i) return;
    if (nu && !speelt()) nu = null;
    /* boven alles, los van de laag van de tafel: die bestaat niet als je alleen op een telefoon speelt */
    if (i.parentNode !== document.body) document.body.append(i);
    i.hidden = !nu; i.classList.toggle('vast', !!(nu && nu.vast)); i.classList.toggle('muis', !!(nu && nu.muis)); i.classList.toggle('lig', !!nu && UITLEGKAART.lig(nu)); const portret = !!nu && nu.soort === 'speler' && SPELERKAART.past(); i.classList.toggle('speler', portret);
    const h = nu ? UITLEGKAART.html(nu) + (nu.vast && !portret ? '<button type="button" class="go" id="u-terug">Terug naar het spel</button>' : '') : '';
    if (h !== inhoud) { inhoud = h; i.innerHTML = h; }
    if (nu) UITLEGKAART.leg(i, nu);
    licht();
  };
  /* het kaartje valt naast het gebied, zo kort dat je er nooit op wacht */
  const val = () => { const k = $$('info').firstElementChild; if (nu.soort === 'speler' && SPELERKAART.past()) SPELERKAART.kom($$('info'), nu.wat); else if (k && ANI.aan()) gsap.from(k, { y: -14, rotation: -2, opacity: 0, duration: .16, ease: 'power2.out', clearProps: 'all' }); };
  /* hetzelfde licht zonder uitleg erbij, voor een zegel dat opengaat (zegelopen.js) */
  const belicht = k => { open = k; if ($$('kaart')) licht(); };
  const stop = () => { clearTimeout(wacht); clearTimeout(klok); klok = 0; straks = null; };
  const toon = (d, vast) => { const al = sleutel(d) === sleutel(nu); stop(); dichtst = 0; nu = { ...d, vast: !!vast }; mijd = ''; teken(); if (!al) val(); };
  const weg = () => { stop(); if (!nu) return; mijd = nu.muis ? '' : sleutel(nu); net = performance.now(); nu = null; teken(); };

  /* een klik of tik: een zegel of speler blijft staan, een gebied niet */
  const tik = (soort, wat, vinger) => {
    if (mijd === soort + wat && performance.now() - net < 700) return; // de tik die hem net weghaalde
    const muis = soort === 'veld' && !vinger; if (muis && sleutel(nu) === soort + wat) return;
    toon({ soort, wat, muis }, soort !== 'veld');
    if (soort === 'veld' && vinger) klok = setTimeout(weg, TIKTIJD);
  };

  /* het kaartje van een aangeklikt gebied blijft zolang de muis op dat gebied of op het kaartje staat, of ernaartoe op weg is */
  const blijf = e => {
    const d = doelVan(e.target);
    if (bij(e, '#info') || sleutel(d) === sleutel(nu)) { clearTimeout(klok); klok = 0; dichtst = 0; return; }
    const r = $$('info').getBoundingClientRect(), ver = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
    if (klok && ver >= dichtst - 2) return;
    dichtst = ver; clearTimeout(klok); klok = setTimeout(weg, ADEM);
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || nu && nu.vast) return;
    if (nu && nu.muis) { blijf(e); return; }
    const o = e.buttons ? null : doelVan(e.target), d = o && o.soort !== 'veld' ? o : null, s = sleutel(d);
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
    if (bij(e, '#u-terug') || bij(e, '#info.speler')) { weg(); return; }
    if (slik && performance.now() - slik < 700 && bij(e, '#kaart')) { e.stopPropagation(); e.preventDefault(); }
    slik = 0;
  }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && nu) { weg(); e.preventDefault(); } });
  /* in volledig scherm houdt de browser Esc voor zichzelf */
  for (const s of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(s, weg);
  addEventListener('resize', () => requestAnimationFrame(() => { if (nu) teken(); }));
  return { teken, belicht, tik, weg, nu: () => nu };
})();
