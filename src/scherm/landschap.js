/* LANDSCHAP · het levende bord achter het beginscherm en "Wie ben jij?" (Q, 28-12: het moet één geheel zijn en er moet iets gebeuren)
   Eén bord, met een camera die beweegt in plaats van een nieuw scherm:
     'boven'  recht van boven, langzaam zwevend: het beginscherm
     'over'   het bord kantelt weg tot een landschap; het land loopt achter en naast het bord door, zodat je nauwelijks lucht ziet (Q, 28-12 20:46)
   naar(stand, duur) beweegt de camera, zet(stand) springt. tik(kracht) laat het land even schrikken. duik() zakt het land in.
   volk(p, ja) laat het leger van een speler juichen. wolken(door) trekt een wolkendek dicht, doet door() en trekt het weer open.
   Bord en verre land zijn twee platte platen. Alles wat staat tekent LANDDOEK (landschap-doek.js), wat de poppetjes doen staat in LANDLEVEN (landschap-leven.js). */
const LANDSCHAP = (() => {
  const begin = document.getElementById('begin'); if (!begin) return { naar() {}, zet() {}, tik() {}, volk() {}, duik() {}, warm() {}, wolken(d) { d(); } };
  const stil = () => ANI.RM || !ANI.aan(), staand = () => innerWidth < innerHeight, [BW, BH] = LANDBORD.maat, deel = (v, d) => v / d * 100 + '%';
  const laag = document.createElement('div'); laag.id = 'land'; laag.setAttribute('aria-hidden', 'true');
  laag.innerHTML = `<div class="l-lucht"></div><div class="l-bank"><i></i></div><div class="l-vlak"><img src="${LANDBORD.beeld}" alt="" draggable="false" style="left:0;top:0;width:100%">
    <img class="l-ver" src="${LANDBORD.ver || 'assets/bord/verland.webp'}" alt="" draggable="false" style="left:${deel(-LANDBORD.zij, BW)};top:${deel(-LANDBORD.achter, BH)};width:${deel(BW + 2 * LANDBORD.zij, BW)}"><canvas class="l-schaduw"></canvas></div><div class="l-waas"></div>`;
  const $ = q => laag.querySelector(q), vlak = $('.l-vlak'), grond = $('.l-vlak img'), schaduw = $('.l-schaduw'), lucht = [$('.l-lucht'), $('.l-bank')], bank = $('.l-bank i'), waas = $('.l-waas');
  const staan = LANDDOEK(schaduw, Math.min(innerWidth, innerHeight) < 600), leven = LANDLEVEN(staan), { alle, vlam } = staan, vast = alle.filter(s => s.soort === ''), plat = alle.filter(s => s.soort === 'p'), los = alle.filter(s => s.soort !== '' && s.soort !== 'p'); /* plat: hoort bij de tekening van het bord en ligt daar op het beginscherm al op */
  /* een paar poppetjes en dieren staan al op het beginscherm (Q, 28-12 21:45: niet te veel). Ze liggen dan plat, zoals op het spelbord, en komen met het land overeind */
  const VROEG = LANDBORD.vroeg || [ /* [tekening, x in LANDBORD.stuk, en zijn plek op het beginscherm: daar liggen geen tarotkaarten overheen] */
    ['ros0', 915, 1300, 362], ['man0', 879, 1258, 372], ['man0', 951, 1342, 372], ['ros1', 1437, 1445, 432], ['man1', 1401, 1487, 440],
    ['varken', 1377, 1377, 314], ['schaap', 1581, 1581, 277], ['geit', 1604, 1700, 745], ['graas', 653, 653, 496], ['hond', 752, 752, 625], ['gans', 857, 1060, 905]];
  const vroeg = VROEG.map(([n, x, tx, ty]) => { const s = los.find(s => s.n === n && Math.abs(s.x - x) < 2); return s && Object.assign(s, { plek: { boven: [tx, ty], over: [s.x, s.voet] } }); }).filter(Boolean), laat = los.filter(s => !s.plek);
  const woon = w => vroeg.forEach(s => { [s.x0, s.voet0] = s.plek[w]; });
  waas.before(staan.doek); begin.prepend(laag);

  /* over: 0 = van boven, 1 = landschap. duik: 1 = de camera zakt het land in. mx, my = waar de muis is */
  const cam = { over: 0, duik: 0, schok: 0, mx: 0, my: 0 }, KANTEL = 54, RECHTOP = -60;
  let t0 = 0, loopt = false, was = -1;
  const zweef = t => { /* de rustige vlucht van het beginscherm: over de hoofdstad heen en weer. Plek in bordmaten, gerekend vanaf de hoofdstad */
    const k = (1 - Math.cos(t * Math.PI / 80)) / 2, m = (a, b) => a + (b - a) * k;
    return staand() ? [m(-60, 90), m(-60, -20), 1] : [m(-120, 330), -120 + Math.sin(t * Math.PI / 80) * 30, 1 + Math.sin(k * Math.PI) * .04];
  };
  const teken = t => {
    const [fx, fy, fs] = zweef(ANI.RM ? 40 : t), o = cam.over, m = (a, b) => a + (b - a) * o, W = innerWidth, H = innerHeight, S = staand(), deint = ANI.RM ? 0 : Math.sin(t * .22) * o;
    const x = 50 - (LANDBORD.hart[0] + m(fx, S ? 0 : -120 - deint * 19) + cam.mx * 22 * o) / BW * 100, y = 50 - (LANDBORD.hart[1] + m(fy, S ? -95 : 0) - cam.duik * 146) / BH * 100, s = m(fs, S ? 1.02 : .95) * (1 + cam.duik * 1.1);
    const P = H * 2, VB = Math.max(W * 2.2, H * 3), u = VB / BW, kantel = KANTEL * o * (1 - cam.duik * .5) - cam.my * o, draai = deint * .8 - cam.mx * 1.2 * o, ty = .02 * o * H + cam.schok;
    laag.style.perspective = P + 'px';
    vlak.style.transform = `translate(-50%,-50%) translateY(${ty.toFixed(2)}px) rotateX(${kantel.toFixed(3)}deg) rotateZ(${draai.toFixed(3)}deg) scale(${s.toFixed(4)}) translate(${x.toFixed(3)}%,${y.toFixed(3)}%)`;
    staan.kijk({ W, H, u, P, ty, kantel, draai, s, x: x / 100 * VB * s, y: y / 100 * BH * u * s, o }); staan.teken(t);
    if (o !== was) schaduw.style.opacity = (o * .42).toFixed(3);
    if (o || was !== o) {
      /* de lucht hangt aan de horizon, waar het verre land ophoudt. Hangt de camera recht boven het bord, dan wacht hij erachter: zo is hij al getekend als hij nodig is */
      const rand = staan.punt(BW / 2, 14 - LANDBORD.achter)[1], kim = o && rand > 0 && rand < H ? rand : H * .6;
      if (grond.complete) lucht.forEach(e => { e.style.visibility = 'visible'; e.style.transform = `translateY(calc(${kim.toFixed(1)}px + 3px - 100%))`; });
      waas.style.visibility = o ? 'visible' : 'hidden'; waas.style.opacity = o; waas.style.transform = `translateY(${(o && rand > -H ? rand - 4 : -H).toFixed(1)}px)`;
      bank.style.transform = `translateX(${(t * 2.2 % 900 - cam.mx * 8 - 450).toFixed(1)}px)`;
    }
    was = grond.complete ? o : -1;
  };
  const stilstaan = () => cam.over % 1 === 0 && !cam.duik && !stil() && !(tl && tl.isActive()); /* de camera is waar hij wezen moet */
  const klok = t => { if (begin.hidden) return; if (!t0) t0 = t; teken(t - t0); if (stilstaan()) leven.leef(t, !cam.over); };
  const start = () => { if (!loopt && typeof gsap !== 'undefined') { loopt = true; gsap.ticker.add(klok); } };
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !ANI.RM) addEventListener('pointermove', e => {
    if (begin.hidden) return; if (cam.over) gsap.to(cam, { mx: e.clientX / innerWidth * 2 - 1, my: e.clientY / innerHeight * 2 - 1, duration: 1.2, ease: 'power2.out', overwrite: 'auto' });
    if (stilstaan()) leven.groet(e.clientX, e.clientY);
  }, { passive: true });

  const DOEL = { boven: { over: 0, duik: 0 }, over: { over: 1, duik: 0 } }, diep = l => [...l].sort((a, b) => a.voet0 - b.voet0);
  let tl = null;
  const schoon = () => { if (tl) tl.kill(); tl = null; gsap.killTweensOf(cam); leven.rust(); };
  const zet = w => { start(); schoon(); const ja = w === 'over'; woon(w); Object.assign(cam, DOEL[w], { schok: 0 }); alle.forEach(s => Object.assign(s, { x: s.x0, voet: s.voet0, k: s.k0, r: 0, hoek: RECHTOP, z: 0, a: +ja })); [...vlam, ...plat, ...vroeg].forEach(s => Object.assign(s, { hoek: ja ? RECHTOP : 0, a: 1 })); teken(0); };
  const naar = (w, duur = 1.5) => {
    if (stil()) return zet(w); start(); schoon(); woon(w); const ja = w === 'over';
    tl = gsap.timeline().to(cam, { ...DOEL[w], schok: 0, duration: duur, ease: 'power2.inOut' }, 0).to([...vlam, ...plat, ...vroeg], { hoek: ja ? RECHTOP : 0, duration: duur * .7, ease: 'power2.inOut' }, 0).to(vroeg, { x: i => vroeg[i].x0, voet: i => vroeg[i].voet0, duration: duur, ease: 'power2.inOut' }, 0);
    if (ja) {
      /* het land klapt overeind als een uitklapboek, het verste het laatst. Daarna worden gebouwen en poppetjes er van bovenaf op gezet */
      vast.forEach(s => Object.assign(s, { hoek: 0, a: 0 })); laat.forEach(s => Object.assign(s, { x: s.x0, voet: s.voet0, hoek: RECHTOP, a: 0, z: 420 })); const v = diep(vast).reverse(), l = diep(laat);
      tl.to(v, { hoek: RECHTOP, duration: .7, ease: 'back.out(1.8)', stagger: { amount: .75 } }, duur * .3).to(v, { a: 1, duration: .16, stagger: { amount: .75 } }, duur * .3)
        .to(l, { z: 0, duration: .5, ease: 'bounce.out', stagger: { amount: .8 } }, duur * .55).to(l, { a: 1, duration: .12, stagger: { amount: .8 } }, duur * .55);
    } else tl.to(laat, { z: 300, a: 0, duration: .25, ease: 'power2.in', stagger: { amount: .2 } }, 0).to(vast, { hoek: 0, duration: .45, ease: 'power2.in', stagger: { amount: .2 } }, 0).to(vast, { a: 0, duration: .2, stagger: { amount: .2 } }, .3);
    return tl;
  };
  const tik = (kracht = 1) => { if (!stil()) gsap.fromTo(cam, { schok: 7 * kracht }, { schok: 0, duration: .45, ease: 'elastic.out(1.2,.35)', overwrite: false }); };
  const volk = (p, ja) => { if (ja && cam.over && stilstaan()) leven.juich(p); };
  /* het wolkendek hangt al klaar onder het scherm */
  const dek = () => { let d = document.getElementById('l-dek'); if (!d) { d = document.createElement('div'); d.id = 'l-dek'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i></i><i></i><i></i>'; document.body.append(d); gsap.set(d.children, { yPercent: 150 }); } return d; };
  const warm = async () => { if (ANI.RM) return; dek(); await staan.klaar; staan.warm(); };
  /* een wolkendek van onderen: dicht, dan gebeurt door(), dan weer open. Zo wissel je van scherm zonder knip */
  const wolken = door => {
    if (stil()) return door(); const d = dek(), l = d.children;
    /* het zware werk, een heel spelbord opbouwen, gebeurt achter de dichte wolken. Die gaan pas open als het scherm weer vlot tekent */
    gsap.fromTo(l, { yPercent: 150 }, { yPercent: 0, duration: .62, ease: 'power2.inOut', stagger: .07, onComplete: async () => {
      door(); await VOORAF.rustig(1500); gsap.to([...l].reverse(), { yPercent: 150, duration: .8, ease: 'power2.inOut', stagger: .09, delay: .1, onComplete: () => d.remove() }); } });
  };
  const duik = (duur = .9) => { if (!stil()) gsap.to(cam, { duik: 1, duration: duur, ease: 'power2.in', overwrite: true }); };
  if (!begin.hidden) zet('boven'); /* bij het openen staat het beginscherm er al voor dit bestand geladen is: dan begint de vlucht hier (TITEL.toon loopt pas als je terugkomt) */
  return { naar, zet, tik, volk, wolken, duik, warm, cam, staan, leven };
})();
