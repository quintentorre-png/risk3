/* TAFEL · het speelscherm zonder scrollen (Q, 27-12 16:45 UTC: "de kaart is alles wat je ziet").
   Het bord vult het hele venster. Links en rechts ligt een papieren zijkant (ZIJ) met de spelers, je eigen kaarten liggen
   laag over de onderrand en komen omhoog als je ze aanwijst, en de vraag van dit moment staat op een vel rechts.
   Dit bestand verplaatst alleen wat het scherm al tekent en zet er de zijkanten bij. De knoppen doen wat ze altijd deden.
   Slepen (Q koos slD): sleep een kaart naar het raam. Links = aanvallen, midden = spelen, rechts = bewegen.
   Het geldt niet op de tv en de telefoon; die hebben hun eigen scherm (src/online/). */
const TAFEL = (() => {
  const B = document.body, $$ = i => document.getElementById(i);
  const actief = () => B.classList.contains('tafel') && !B.classList.contains('tv') && !B.classList.contains('telefoon');
  const thuis = {}, plek = {}, sprong = {};
  let laag = null, links, rechts, pijl, ramen, knoppen, dealknop, maat = '', schaal = 1, sleep = null, sleepKlaar = 0;
  const maak = (tag, id, ouder) => { const e = document.createElement(tag); e.id = id; ouder.appendChild(e); return e; };

  const bouw = () => {
    if (laag) return;
    laag = maak('div', 'tafel', $$('spel'));
    links = maak('div', 'z-links', laag); rechts = maak('div', 'z-rechts', laag); pijl = maak('div', 'z-pijl', laag);
    const bericht = maak('div', 't-bericht', laag); bericht.append($$('let'), $$('info'));
    knoppen = maak('div', 't-knoppen', laag);
    dealknop = maak('button', 't-deals', knoppen); dealknop.type = 'button'; dealknop.textContent = 'Afspraken'; dealknop.hidden = true;
    dealknop.addEventListener('click', () => dialoog(`<h2>Afspraken</h2>${$$('deals').innerHTML}<div class="rij" style="margin-top:14px">${B_('dicht', 'Sluit', 'go')}</div>`));
    ramen = maak('div', 't-ramen', laag); ramen.setAttribute('aria-hidden', 'true');
    ramen.innerHTML = '<img src="assets/tafel/raam-breed.webp" alt=""><span data-r="0">Aanvallen</span><span data-r="1">Spelen</span><span data-r="2">Bewegen</span>';
    laag.append($$('paneel'), $$('hand'));
    /* een zegel of een naam op het papier aantikken doet hetzelfde als de oude knop */
    laag.addEventListener('click', e => {
      const z = e.target.closest('.z-zegel[data-i]'), n = e.target.closest('.z-naam[data-p]');
      if (z) { const k = $$('zegels').children[+z.dataset.i]; if (k) k.click(); }
      else if (n) {
        /* in je eigen beurt begin je een deal door op de naam van een ander te tikken (Q, 18:07 UTC: het moet vanzelf duidelijk zijn) */
        const q = +n.dataset.p;
        if (kanDeal() && q !== scherm) { leeg(); ui.praat = { soort: 'deal', geef: [], vraag: [], naar: q }; teken(); return; }
        const k = $$('wie').querySelector(`[data-p="${q}"]`); if (k) k.click();
      }
    });
    const hand = $$('hand');
    hand.addEventListener('pointerdown', pak);
    hand.addEventListener('click', e => { if (performance.now() - sleepKlaar < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
    addEventListener('pointermove', beweeg, { passive: true }); addEventListener('pointerup', laat); addEventListener('pointercancel', laat);
  };
  /* mag je nu een deal voorstellen of dreigen? Dat is zo als het scherm de knop daarvoor laat zien */
  const kanDeal = () => !!$$('k-praat') && !ui.praat;
  const B_ = (id, t, k) => `<button type="button" id="k-${id}" class="${k}">${t}</button>`;

  /* de tafel is 900 hoog en zo breed als het venster toelaat; het bord krijgt het venster dat daarbij hoort */
  const pas = () => {
    let s0 = innerHeight / 900, b = innerWidth / s0; if (b < 1000) { b = 1000; s0 = innerWidth / 1000; }
    const top = Math.max(0, (innerHeight - 900 * s0) / 2), m = ZIJ.maten(b), sl = [innerWidth, innerHeight].join();
    schaal = s0;
    if (sl === maat) return; maat = sl;
    laag.style.width = b + 'px'; laag.style.transform = `translate(0,${top}px) scale(${s0})`;
    laag.style.setProperty('--k', m.k + 'px');
    const e = m.s * s0;
    if (typeof BORD !== 'undefined' && BORD.thuis) BORD.thuis(m.vb.x, m.vb.y - top / e, innerWidth / e, innerHeight / e);
  };

  const tekenTafel = () => {
    if (!actief() || typeof S === 'undefined' || !S) return;
    bouw(); pas();
    const v = S.vraag, ik = S.mens && mens(scherm) ? scherm : -1, wacht = typeof POL !== 'undefined' && POL && S.pol && S.pol.wacht;
    const oud = {}; laag.querySelectorAll('.z-zegel').forEach(z => { const r = z.getBoundingClientRect(); if (r.width) oud[z.dataset.i] = { r, ouder: z.closest('.z-speler, .z-vrij') }; });
    ZIJ.teken(links, S, { kant: 'links', ik, zegel: ui.zegel }); ZIJ.teken(rechts, S, { kant: 'rechts', ik, zegel: ui.zegel }); ZIJ.pijl(pijl, S);
    /* waar elk zegel nu ligt, en waar het lag als het net van plek is gewisseld (voor de animaties) */
    laag.querySelectorAll('.z-zegel').forEach(z => { const i = z.dataset.i, r = z.getBoundingClientRect(), wie = z.closest('.z-speler'), sl = wie ? wie.dataset.p : 'vrij'; if (!r.width) return;
      if (thuis[i] !== undefined && thuis[i] !== sl && oud[i]) sprong[i] = oud[i].r; thuis[i] = sl; plek[i] = r; });
    /* knoppen die anderen in de kop zetten (geluid, volledig scherm) horen nu op het papier */
    for (const k of [...document.querySelectorAll('#kop button')]) knoppen.insertBefore(k, dealknop);
    dealknop.hidden = $$('deals').hidden || !$$('deals').innerHTML;
    /* het vel met de vraag: alleen als er iets te kiezen of te weten valt. Speelt de computer, dan zie je dat aan de pijl en op het bord. */
    const p = $$('paneel');
    p.hidden = !S.einde && !wacht && (!v || !mens(v.p));
    p.dataset.t = !v || S.einde ? 'einde' : v.t + (ui.praat || wacht ? '-praat' : ui.kaart ? '-kaart' : ui.pas ? '-pas' : '');
    $$('hand').classList.toggle('t-mag', !!$$('hand').dataset.mag);
    laag.classList.toggle('kan-deal', kanDeal());
  };

  /* ---------- slepen ---------- */
  const raak = e => { const r = ramen.firstChild.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top - 30 || e.clientY > r.bottom + 20) return -1;
    const t = (e.clientX - r.left) / r.width; return t < .31 ? 0 : t > .69 ? 2 : 1; };
  const pak = e => {
    const b = e.target.closest('button[data-c]'), v = typeof S !== 'undefined' && S && S.vraag;
    if (!b || !$$('hand').dataset.mag || !v || v.t !== 'beurt' || ui.praat) return;
    sleep = { b, c: +b.dataset.c, x: e.clientX, y: e.clientY, id: e.pointerId, bezig: false, geest: null };
  };
  const beweeg = e => {
    const s = sleep; if (!s || e.pointerId !== s.id) return;
    if (!s.bezig) {
      if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 14) return;
      s.bezig = true; const r = s.b.getBoundingClientRect(), k = s.b.querySelector('.hk');
      s.geest = document.createElement('div'); s.geest.id = 't-sleep'; s.geest.style.width = r.width * 1.25 + 'px';
      s.geest.innerHTML = k ? k.innerHTML : ''; B.appendChild(s.geest);
      s.b.classList.add('t-weg'); ramen.classList.add('aan'); $$('hand').classList.add('hoog');
    }
    s.geest.style.left = e.clientX + 'px'; s.geest.style.top = e.clientY + 'px';
    const z = raak(e); ramen.dataset.raak = z; s.geest.classList.toggle('raak', z >= 0);
  };
  const laat = e => {
    const s = sleep; if (!s || e.pointerId !== s.id) return; sleep = null;
    if (!s.bezig) return;
    const z = e.type === 'pointerup' ? raak(e) : -1;
    s.geest.remove(); s.b.classList.remove('t-weg'); ramen.classList.remove('aan'); ramen.dataset.raak = -1; $$('hand').classList.remove('hoog');
    sleepKlaar = performance.now();
    if (z < 0) return;
    /* laten vallen = de kaart kiezen en dan de knop die erbij hoort; kan het niet, dan blijft de kaart gekozen en zegt het vel waarom */
    if (ui.kaart !== s.c) { const m = ui.modus; leeg(); ui.modus = m; ui.kaart = s.c; teken(); }
    const k = $$(['k-aanval', 'k-speel', 'k-loop'][z]); if (k && !k.disabled) k.click();
  };

  addEventListener('resize', () => { if (laag) { maat = ''; tekenTafel(); if (typeof BORD !== 'undefined') BORD.leg(); } });
  if (typeof S !== 'undefined' && S && S.vraag !== undefined) try { teken(); } catch (e) { console.error(e); }
  /* voor de animaties: het midden van zegel i op het scherm, en de plek waar het lag voor het van eigenaar wisselde (eenmalig) */
  const zegelPlek = i => plek[i] ? { x: plek[i].left + plek[i].width / 2, y: plek[i].top + plek[i].height / 2, b: plek[i].width } : null;
  const zegelSprong = i => { const r = sprong[i]; delete sprong[i]; return r || null; };
  return { teken: tekenTafel, actief, zegelPlek, zegelSprong, schaal: () => schaal };
})();
