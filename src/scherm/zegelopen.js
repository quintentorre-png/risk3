/* ZEGELOPEN · gaat er een zegel open, dan vliegt het van zijn plek, draait om en wordt een kaartje dat zegt wat de missie is
   (vraag van Q 27-12 19:06 UTC, akkoord 28-12 00:40 UTC). Je klikt het zelf weg met Begrepen; daarna vliegt het zegel terug.
   Speel je op één scherm, dan wacht het spel daarop (verder() in scherm.js vraagt het aan houdt()). Online leest ieder het op zijn
   eigen scherm en wacht niemand op een ander; op de tv kan niemand klikken, dus daar gaat het vanzelf weg.
   Gaan er meer tegelijk open (de eerste drie na de opzet), dan staan ze samen op één vel: zegelrij.js.
   Hoeveel zegels je al gelezen hebt staat in de browser, niet in de stand. De tekst en het plaatje komen van UITLEGKAART. */
const ZEGELOPEN = (() => {
  const $$ = i => document.getElementById(i), TVTIJD = 5500, TVRIJ = 9000, OPSLAG = 'risk3-zegel', klem = (x, a, b) => Math.max(a, Math.min(b, x));
  let straks = null, laag = null, vel = null, nu = null, rij = [], potje = '', gepland = 0, klok = 0, tl = null;
  /* wie kijkt er: een mens aan dit scherm, of de tv. In het lab speelt alleen de scène */
  const kijkt = () => typeof S !== 'undefined' && !!S && !S.einde && !$$('lab') && (ONLINE.aan ? ONLINE.tv || !ONLINE.lobby && ONLINE.plek() >= 0 : S.mens.length > 0);
  const lees = () => { try { return JSON.parse(localStorage.getItem(OPSLAG)) || {}; } catch { return {}; } };
  const onthoud = n => { try { localStorage.setItem(OPSLAG, JSON.stringify({ potje, n })); } catch {} };

  /* ---------- het kaartje en waar het ligt ---------- */
  const breed = () => innerWidth >= 700 && !document.body.classList.contains('telefoon');
  const maak = (k, knop) => {
    const l = document.createElement('div'); l.id = 'zegelopen'; l.classList.toggle('lig', breed()); l.classList.toggle('dicht', document.body.classList.contains('telefoon') && !document.body.classList.contains('half'));
    l.innerHTML = `<div class="zo-vel" role="dialog" aria-modal="true" aria-label="Nieuw zegel">${UITLEGKAART.html({ soort: 'zegel', wat: k })}</div><div class="zo-vlieg" hidden><div class="kt-lijf">${KAARTDRAAI.ring}<img src="assets/zegel/achter.webp" alt=""><img class="voor" src="${SCHETSLAAG.zegelUrl(k)}" alt=""></div></div>`;
    if (knop) l.querySelector('.kader').insertAdjacentHTML('beforeend', '<button type="button" class="go" id="zo-ok">Begrepen</button>');
    document.body.appendChild(l); return l;
  };
  /* onder de zegelbalk (uitlegkaart.js). Is er geen balk, dan onder het midden van het bord, of hoger als daar juist de gebieden liggen waar het om gaat */
  const leg = (l, k) => {
    const el = l.firstElementChild; if (UITLEGKAART.lig({ soort: 'zegel' })) { UITLEGKAART.leg(el, { soort: 'zegel', wat: k }); return; }
    const B = innerWidth, H = innerHeight, maat = u => el.style.setProperty('--u', u.toFixed(3));
    if (!breed()) {
      if (document.body.classList.contains('half')) { UITLEGKAART.leg(el, { soort: 'zegel', wat: k }); return; }
      maat(Math.min(1.2, (B - 24) / 272)); const h = el.offsetHeight; if (h > H - 20) maat(Math.min(1.2, (B - 24) / 272) * (H - 20) / h);
      el.style.left = (B - el.offsetWidth) / 2 + 'px'; el.style.top = (H - el.offsetHeight) / 2 + 'px'; return;
    }
    const s = Math.min(H / 900, B / 1600); maat(Math.max(.72, s * 1.1));
    const p = $$(ONLINE.tv ? 'tv-perkament' : 'z-perkament'), pr = p && p.getBoundingClientRect(), x0 = pr && pr.width ? pr.left : B, w = el.offsetWidth, h = el.offsetHeight, x = Math.max(8, x0 / 2 - w / 2);
    const vakken = zegel(S, k)[4].map(f => document.querySelector(`#kaart path[data-i="${f}"]`)).filter(Boolean).map(e => e.getBoundingClientRect());
    const last = y => vakken.reduce((n, r) => n + Math.max(0, Math.min(r.right, x + w) - Math.max(r.left, x)) * Math.max(0, Math.min(r.bottom, y + h) - Math.max(r.top, y)), 0);
    const y = [H - h - 14 * s, (H - h) / 2, 14 * s].map(y => [y, last(y)]).reduce((a, b) => b[1] < a[1] * .8 ? b : a)[0];
    el.style.left = x + 'px'; el.style.top = klem(y, 8, H - h - 8) + 'px';
  };

  /* ---------- de vlucht ---------- */
  /* het zegel zelf is nu verborgen; zet het even terug om te meten waar het hoort */
  const plekRij = i => { const e = $$('w-zegel-' + i), was = e && e.style.display; if (e) e.style.display = ''; const r = e && e.getBoundingClientRect(); if (e) e.style.display = was; return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, b: r.width } : null; };
  const plekKaart = l => { const r = l.querySelector('.beeld img').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, b: r.width }; };
  /* dicht: het lag nog omgekeerd, dus het begint met de achterkant; anders draait het een heel rondje */
  const heen = (l, i, dicht) => {
    const v = l.querySelector('.zo-vlieg'), d = v.firstElementChild, vel = l.firstElementChild, b = plekKaart(l), a = plekRij(i) || b, m = b.b / 200;
    v.hidden = false; vel.style.visibility = 'hidden'; gsap.set(v, { x: a.x, y: a.y, scale: a.b / 200 }); gsap.set(d, { rotationY: dicht ? 0 : 180 });
    /* eerst groot in het midden, daar draait het rustig om en blijft het even staan; dan wordt het het plaatje op de kaart */
    const g = Math.min(innerWidth * .6, innerHeight * .42) / 200;
    return gsap.timeline()
      .to(v, { x: innerWidth / 2, y: innerHeight / 2, scale: g, duration: .75, ease: 'power2.inOut' }).to(d, { rotationY: 540, duration: 1, ease: 'power2.inOut' }, .5)
      .to(v, { x: b.x, y: b.y, scale: m, duration: .65, ease: 'power2.inOut' }, 2.4)
      .set(vel, { visibility: 'visible' }, 2.6).fromTo(vel, { y: -26, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'power3.out', clearProps: 'transform,opacity' }, 2.6)
      .set(v, { autoAlpha: 0 }, 3.06);
  };
  const terug = (l, i) => {
    const v = l.querySelector('.zo-vlieg'), van = plekKaart(l), r = plekRij(i), t = gsap.timeline(); if (!r) return t.to(l.firstElementChild, { opacity: 0, duration: .15 });
    v.hidden = false;
    return t.set(v.firstElementChild, { rotationY: 180 }).set(v, { x: van.x, y: van.y, scale: van.b / 200, autoAlpha: 1 }).set(l.firstElementChild, { visibility: 'hidden' })
      .to(v, { x: r.x, y: r.y, scale: r.b / 200, duration: .4, ease: 'power2.inOut' });
  };

  /* de adelaar zelf komt pas in beeld als zijn zegel open is */
  const arend = (j, weg) => { if (S.zs[j] === 'arend' && S.z.arend != null) WERELD.verberg('arend', S.z.arend, weg); };

  /* ---------- één voor één laten zien ---------- */
  const ruim = () => { clearTimeout(klok); if (tl) tl.kill(); tl = null; if (laag) laag.remove(); laag = vel = null; UITLEG.belicht(null); };
  const samen = () => {
    ruim(); const l = rij.splice(0, 3); nu = { i: l[l.length - 1], rij: l, weg: false }; UITLEG.weg();
    for (const j of [...l, ...rij]) { WERELD.verberg('zegel', j, true); arend(j, true); }
    beeld(); vel = ZEGELRIJ.maak(l, { knop: ONLINE.tv ? '' : straks ? 'Ronde 1' : 'Begrepen', plek: plekRij, om: j => arend(j, false) }); laag = vel.el;
    const open = () => { l.forEach(j => arend(j, false)); vel.vast(); const b = $$('zo-ok'); if (b) b.focus({ preventScroll: true }); else klok = setTimeout(sluit, TVRIJ); };
    laag.addEventListener('click', tikLaag); if (ANI.aan()) tl = vel.heen().call(open); else open();
  };
  /* ergens tikken slaat de animatie over; daarna sluit alleen de knop */
  const tikLaag = e => {
    if (tl && tl.isActive()) { tl.progress(1); return; }
    if (e.target.closest('#zo-ok')) sluit(); else if (ANI.aan() && $$('zo-ok')) gsap.fromTo('#zo-ok', { scale: 1 }, { scale: 1.1, duration: .12, yoyo: true, repeat: 1, clearProps: 'transform' });
  };
  const volgende = () => {
    if (rij.length > 1) { samen(); return; }
    ruim(); const i = rij.shift(), k = S.zs[i]; nu = { i, k, weg: false }; UITLEG.weg();
    /* wat nog komt ligt er nog niet open bij */
    for (const j of [i, ...rij]) { WERELD.verberg('zegel', j, true); arend(j, true); }
    beeld(); // eerst de indeling die bij dit scherm hoort
    laag = maak(k, !ONLINE.tv); leg(laag, k);
    const open = () => { arend(i, false); UITLEG.belicht(k); const b = $$('zo-ok'); if (b) b.focus({ preventScroll: true }); else klok = setTimeout(sluit, TVTIJD); };
    laag.addEventListener('click', tikLaag);
    if (ANI.aan()) tl = heen(laag, i, !!straks).call(open); else open();
  };
  const sluit = () => {
    if (!nu || nu.weg) return; const { i, rij: l = [i] } = nu; nu.weg = true; clearTimeout(klok); onthoud(i + 1); UITLEG.belicht(null);
    const thuis = j => WERELD.verberg('zegel', j, false), klaar = () => { l.forEach(thuis); if (rij.length) { volgende(); return; } nu = null; ruim(); if (straks) verderNa(); else if (ONLINE.aan) teken(); else verder(); };
    if (ANI.aan()) { if (tl) tl.kill(); tl = (vel ? vel.terug(thuis) : terug(laag, i)).call(klaar); } else klaar();
  };
  const stop = () => { if (!nu && !rij.length) return; for (const j of [...(nu ? nu.rij || [nu.i] : []), ...rij]) { WERELD.verberg('zegel', j, false); arend(j, false); } straks = null; rij = []; nu = null; ruim(); };

  /* de opzet is klaar: eerst gaan de zegels open, dan pas begint ronde 1 (Q, 28-12 19:26). naAni() in scherm.js vraagt dit; daarna roept het
     zelf na() aan. In een kamer begint de ronde na 25 tellen toch, ook als iemand nog leest: niemand houdt de anderen op */
  const eerst = (O, na) => {
    if (O.rd || S.rd !== 1 || O.open || !S.open || !kijkt()) return false;
    bij(true); if (!rij.length) return false;
    const mijn = straks = { na, S, beeld: { ...S, rd: 0, hand: O.hand, pas: O.pas, vraag: { t: 'zegels', p: -1 } } };
    if (ONLINE.aan) setTimeout(() => { if (straks === mijn) verderNa(); }, 25000);
    if (!nu) volgende(); return true;
  };
  const verderNa = () => { const x = straks; straks = null; if (x && x.S === S) x.na(); else if (ONLINE.aan) teken(); else verder(); };
  /* zolang ronde 1 nog moet beginnen staat het bord erbij zoals na de opzet: nog geen ronde, geen beurt en geen kaarten */
  const beeld = () => { const echt = S; if (straks && straks.S === S) S = straks.beeld; try { teken(); if (OSCHERM.telefoon !== document.body.classList.contains('telefoon')) OSCHERM.teken(); } finally { S = echt; } };

  /* verder() vraagt: moet er nog iets gelezen worden? Alleen zonder kamer wacht het spel daarop */
  const bij = net => {
    const p = [S.zs, S.stijl[0]].join();
    /* een potje dat al liep toen je erbij kwam begint niet alsnog met uitleg */
    if (p !== potje) { stop(); potje = p; const l = lees(); gepland = l.potje === p ? l.n : S.rd && !net ? S.open : 0; if (l.potje !== p) onthoud(gepland); }
    while (gepland < S.open) rij.push(gepland++);
  };
  const houdt = () => {
    if (!kijkt()) { stop(); return false; }
    bij();
    if (!nu && rij.length) {
      /* een bewaard potje gaat al open terwijl de rest van het spel nog laadt: wacht daar even op */
      if (document.readyState === 'loading') { addEventListener('load', () => { if (!nu && rij.length) volgende(); }, { once: true }); return !ONLINE.aan; }
      volgende();
    }
    return !!nu && !ONLINE.aan;
  };
  addEventListener('keydown', e => { if (e.key === 'Escape' && nu && !ONLINE.tv && !(tl && tl.isActive())) { e.preventDefault(); sluit(); } });
  addEventListener('resize', () => requestAnimationFrame(() => { if (laag && nu) { if (nu.weg) return; if (tl && tl.isActive()) tl.progress(1); if (vel) { vel.vast(); return; } laag.classList.toggle('lig', breed()); leg(laag, nu.k); } }));

  /* in het lab, en als er alleen computers spelen: heen, even lezen, en terug */
  ANI.scene('zegel-open', { titel: 'Een nieuw zegel gaat open', code: 'z-open', lang: true, versies: {
    A(e) {
      const l = maak(e.k, false); leg(l, e.k); WERELD.verberg('zegel', e.i, true); l.style.visibility = 'hidden'; let u = null;
      const t = gsap.timeline().set(l, { visibility: 'visible' }).add(heen(l, e.i, true)).call(() => UITLEG.belicht(e.k)).to({}, { duration: 2.2 }).call(() => { UITLEG.belicht(null); u = terug(l, e.i); }).to({}, { duration: .42 })
        .call(() => { if (u) u.kill(); l.remove(); WERELD.verberg('zegel', e.i, false); });
      return t;
    } } });
  /* de eerste drie samen, los in het lab: het vel gaat open, blijft even staan en gaat weer dicht */
  const toonRij = async () => {
    const wacht = ms => new Promise(k => setTimeout(k, ms)), l = [0, 1, 2], hang = (j, weg) => { WERELD.verberg('zegel', j, weg); arend(j, weg); }; l.forEach(j => hang(j, true));
    const v = ZEGELRIJ.maak(l, { knop: 'Ronde 1', plek: plekRij, om: j => arend(j, false) }); try { await v.heen(); v.vast(); await wacht(2500); await v.terug(j => hang(j, false)); } finally { v.el.remove(); l.forEach(j => hang(j, false)); }
  };
  /* weg uit het potje: wat je nog niet las komt terug als je verdergaat */
  return { toonRij, houdt, eerst, kijkt, stop: () => { stop(); potje = null; }, nu: () => nu };
})();
