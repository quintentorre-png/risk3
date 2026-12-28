/* LANDSCHAP · het levende bord achter het beginscherm en "Wie ben jij?" (Q, 28-12: het moet één geheel zijn en er moet iets gebeuren)
   Eén bord, met een camera die beweegt in plaats van een nieuw scherm:
     'boven'  recht van boven, langzaam zwevend: het beginscherm
     'over'   het bord kantelt weg tot een landschap met lucht; stad, bergen, molens en bomen klappen overeind
   naar(stand, duur) beweegt de camera, zet(stand) springt. tik(kracht) laat het land even schrikken.
   volk(p, ja) zet de ruiters van een speler op zijn thuisland. wolken(door) trekt een wolkendek dicht, doet door() en trekt het weer open. */
const LANDSCHAP = (() => {
  const begin = document.getElementById('begin'); if (!begin) return { naar() {}, zet() {}, tik() {}, volk() {}, warm() {}, wolken(d) { d(); } };
  const stil = () => ANI.RM || !ANI.aan(), staand = () => innerWidth < innerHeight, klein = Math.min(innerWidth, innerHeight) < 600;
  /* bordmaten naar delen van het vlak: het vlak is het hele bord */
  const [BW, BH] = LANDBORD.maat, X = x => x / BW * 100 + '%', B = X, Y = y => y / BH * 100 + '%', H = Y;
  const plaat = (n, x, y, b, eigen = '') => `<img src="${n}" alt="" draggable="false" style="left:${X(x)};top:${Y(y)};width:${B(b)}" ${eigen}>`;
  const wiek = (x, y) => plaat('assets/bord/wiek.webp', x - 35.8, y - 35.8, 71.7, 'class="l-wiek"');
  /* waar het bord ophoudt begint een zee van wolken (Q, 28-12: de knip met de horizon was te hard): banken die over het land rollen, bergen steken erdoorheen.
     Elke bank staat overeind en ligt gespiegeld op de grond, dus hij heeft aan beide kanten krullen: [y op het bord, breedte van de tekening, snelheid] */
  const MIST = [[4, 360, 5], [66, 260, -8], [118, 180, 11]];
  /* wat overeind staat tekent LANDDOEK (landschap-doek.js); hier ligt alleen de helft die plat op de grond ligt */
  const plat = ([y, b], n) => `<b class="l-mist" data-n="${n}" style="left:${X(-430)};width:${B(3300)};top:${Y(y)};height:${H(b * .41)};background-size:${b / 3300 * 100}% auto"></b>`;
  const laag = document.createElement('div'); laag.id = 'land'; laag.setAttribute('aria-hidden', 'true');
  laag.innerHTML = `<div class="l-lucht"></div><div class="l-bank ver"><i></i><i></i></div><div class="l-bank"><i></i><i></i></div>
    <div class="l-vlak">${plaat(LANDBORD.beeld, 0, 0, BW)}${LANDBORD.wiek.map(w => wiek(...w)).join('')}${/* de vlammen liggen plat op het land zolang je er recht boven hangt; in het landschap staan ze zelf overeind (LANDSTUK) */(LANDBORD.vlam || []).map(([x, y], n) => plaat(`assets/bord/vlam${ANI.RM ? '-stil' : n % 4}.webp`, x - 22, y - 59.5, 44, 'class="l-vlam"')).join('')}
    <canvas class="l-schaduw"></canvas>${MIST.map(plat).join('')}</div>`;
  const staan = LANDDOEK(klein, MIST), { stukken, karton } = staan; laag.append(staan.doek); begin.prepend(laag);
  const $ = q => laag.querySelector(q), vlak = $('.l-vlak'), schaduw = $('.l-schaduw'), grond = vlak.querySelector('img'), lucht = [...laag.querySelectorAll('.l-lucht,.l-bank')], [ver, dichtbij] = [...laag.querySelectorAll('.l-bank i:first-child')];
  const mist = [...laag.querySelectorAll('.l-mist')], vlammen = [...laag.querySelectorAll('.l-vlam')];
  /* alles wat overeind staat werpt een schaduw op het land: in één keer getekend op één doek */
  const beeld = new Image(); beeld.onload = () => {
    const f = klein ? .5 : .75, c = schaduw.getContext('2d'); schaduw.width = BW * f; schaduw.height = BH * f;
    for (const [x, y, b, h, vx, vy, g = 1] of LANDSTUK) { c.setTransform(f, 0, -.55 * f, -.42 * f, (x + .55 * h) * f, (y + h + .42 * h - 3) * f); c.drawImage(beeld, vx, vy, b / g * LANDVEL[2], h / g * LANDVEL[2], 0, 0, b, h); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#120d20'; c.fillRect(0, 0, schaduw.width, schaduw.height);
  }; beeld.src = 'assets/bord/rechtop.webp';
  /* over: 0 = van boven, 1 = landschap. duik: 1 = de camera zakt het land in. mx, my = waar de muis is */
  const cam = { over: 0, duik: 0, schok: 0, mx: 0, my: 0 }, KANTEL = 60;
  let t0 = 0, vast = false, was = -1, laatste = null;
  /* de camera kijkt naar een plek in bordmaten, gerekend vanaf de hoofdstad in het midden */
  const zweef = t => { /* de rustige vlucht van het beginscherm: over de hoofdstad heen en weer */
    const k = (1 - Math.cos(t * Math.PI / 80)) / 2, m = (a, b) => a + (b - a) * k;
    return staand() ? [m(-60, 90), m(-60, -20), 1] : [m(-120, 330), -120 + Math.sin(t * Math.PI / 80) * 30, 1 + Math.sin(k * Math.PI) * .04];
  };
  const teken = t => {
    const [fx, fy, fs] = zweef(ANI.RM ? 40 : t), o = cam.over, m = (a, b) => a + (b - a) * o, h = innerHeight, S = staand();
    const deint = ANI.RM ? 0 : Math.sin(t * .22) * o, P = h * 2;
    const x = 50 - (LANDBORD.hart[0] + m(fx, (S ? 0 : -265 - deint * 19) + cam.mx * 22)) / BW * 100, y = 50 - (LANDBORD.hart[1] + m(fy, S ? -75 : Math.min(0, innerWidth / h - 1.6) * 260) - cam.duik * 146) / BH * 100, s = m(fs, S ? .9 : .92) * (1 + cam.duik * 1.1);
    const W = innerWidth, VB = Math.max(W * 2.2, h * 3), u = VB / BW, kantel = KANTEL * o * (1 - cam.duik * .55) - cam.my * o, draai = deint * .8 - cam.mx * 1.2 * o, ty = .1 * o * h + cam.schok;
    laag.style.perspective = P + 'px';
    vlak.style.transform = `translate(-50%,-50%) translateY(${ty.toFixed(2)}px) rotateX(${kantel.toFixed(3)}deg) rotateZ(${draai.toFixed(3)}deg) scale(${s.toFixed(4)}) translate(${x.toFixed(3)}%,${y.toFixed(3)}%)`;
    staan.teken(laatste = { W, H: h, u, P, ty, kantel, draai, s, x: x / 100 * VB * s, y: y / 100 * BH * u * s, o, t, mx: cam.mx });
    if (o !== was) { schaduw.style.opacity = (o * .45).toFixed(3); vlammen.forEach(e => { e.style.opacity = (1 - o).toFixed(3); e.style.visibility = o === 1 ? 'hidden' : ''; }); }
    if (o) mist.forEach(e => { const [, b, v] = MIST[e.dataset.n], w = ((t * v + cam.mx * 8 + (1 - o) * (v > 0 ? -900 : 900)) % b + b) % b - b; e.style.transform = `translateX(${(w / 33).toFixed(3)}%) translateY(${(70 * o * o).toFixed(2)}%) scaleY(${(-.7 * o * o).toFixed(3)})`; });
    if (o || was !== o) {
      /* de lucht hangt aan de horizon, waar het bord ophoudt. Hangt de camera recht boven het bord, dan wacht hij erachter: zo is hij al getekend als hij nodig is */
      const G = Math.PI / 180, Y0 = (y / 100 - .5) * BH * u * s, m = h * .34, kim = h / 2 + m + (Y0 * Math.cos(kantel * G) + ty - m) * P / (P - Y0 * Math.sin(kantel * G)), dx = t * 3 % 4000 - cam.mx * 14;
      if (grond.complete) lucht.forEach(e => { e.style.visibility = 'visible'; e.style.transform = `translateY(calc(${(kim > 0 ? kim : h * .6).toFixed(1)}px + 3px - 100%))`; });
      ver.style.transform = `scaleX(-1) translateX(${(dx * .25).toFixed(1)}px)`; dichtbij.style.transform = `translateX(${(dx * .5).toFixed(1)}px)`;
    }
    was = grond.complete ? o : -1;
  };
  const klok = t => { if (begin.hidden) return; if (!t0) t0 = t; teken(t - t0); if (ANI.RM) return; };
  const start = () => { if (!vast && typeof gsap !== 'undefined') { vast = true; gsap.ticker.add(klok); } };
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !ANI.RM) addEventListener('pointermove', e => { if (!begin.hidden && cam.over) gsap.to(cam, { mx: e.clientX / innerWidth * 2 - 1, my: e.clientY / innerHeight * 2 - 1, duration: 1.2, ease: 'power2.out', overwrite: 'auto' }); }, { passive: true });

  const DOEL = { boven: { over: 0, duik: 0 }, over: { over: 1, duik: 0 } };
  let tl = null;
  const zet = w => { start(); if (tl) tl.kill(); tl = null; gsap.killTweensOf(cam); Object.assign(cam, DOEL[w]); gsap.killTweensOf([...stukken, ...karton]); stukken.forEach(e => Object.assign(e, { hoek: w === 'over' ? -KANTEL : 0, yp: w === 'over' ? .05 : 0 })); karton.forEach(e => Object.assign(e, { hoek: -KANTEL, z: 0, dy: 0, a: w === 'over' ? 1 : 0 })); if (w === 'boven') volk(); teken(0); };
  const naar = (w, duur = 1.5) => {
    if (stil()) return zet(w); start(); if (tl) tl.kill(); gsap.killTweensOf([cam, ...karton]); const ja = w === 'over';
    tl = gsap.timeline().to(cam, { ...DOEL[w], schok: 0, duration: duur, ease: 'power2.inOut' }, 0)
      /* de verste dingen komen het laatst overeind, als een uitklapboek */
      .to(ja ? [...stukken].reverse() : stukken, { hoek: ja ? -KANTEL : 0, yp: ja ? .05 : 0, duration: ja ? .7 : .4, ease: ja ? 'back.out(2.2)' : 'power2.in', stagger: { amount: ja ? .7 : .2 } }, ja ? duur * .35 : 0);
    /* legers en gebouwen liggen niet op de kaart: die worden er van bovenaf op gezet, van achter naar voren */
    if (ja) tl.fromTo(karton, { hoek: -KANTEL, z: 420, a: 0, dy: 0 }, { z: 0, duration: .5, ease: 'bounce.out', stagger: { amount: .9 } }, duur * .5).to(karton, { a: 1, duration: .12, stagger: { amount: .9 } }, duur * .5);
    else tl.to(karton, { z: 300, a: 0, duration: .25, ease: 'power2.in', stagger: { amount: .2 } }, 0);
    if (!ja) volk(); return tl;
  };
  const tik = (kracht = 1) => { if (!stil()) gsap.fromTo(cam, { schok: 7 * kracht }, { schok: 0, duration: .45, ease: 'elastic.out(1.2,.35)', overwrite: false }); };
  const beelden = {}; for (const n of ['leger', 'ruiter']) for (const p of [0, 1, 2, 3]) (beelden[n + p] = new Image()).src = `assets/stuk/${n}${p}.webp`;
  /* de ruiters van wie meespeelt springen op hun thuisland. volk() zonder speler ruimt ze allemaal op */
  const volk = (p, ja) => {
    if (ja && !stil()) gsap.fromTo(staan.leger(p), { dy: 0 }, { keyframes: { dy: [0, -16, 0, -7, 0] }, duration: .7, stagger: { amount: .35 }, delay: .1, ease: 'sine.inOut', overwrite: 'auto' }); /* zijn legers juichen */
    const l = staan.volk, eruit = e => { const i = l.indexOf(e); if (i >= 0) l.splice(i, 1); staan.schik(); };
    if (p === undefined) { gsap.killTweensOf(l); l.length = 0; staan.schik(); return; }
    if (!ja) { l.filter(e => e.p === p).forEach(e => { if (stil()) return eruit(e); e.weg = true; gsap.to(e, { z: 260, a: 0, duration: .3, ease: 'power2.in', overwrite: true, onComplete: () => eruit(e) }); }); return; }
    if (l.some(e => e.p === p && !e.weg)) return;
    LANDBORD.thuis[p].forEach(([x, y], i) => { [[-34, 6, 'leger'], [0, -6, 'ruiter'], [36, 8, 'leger']].forEach(([dx, dy, n], j) => {
      const b = n === 'ruiter' ? 78 : 50, im = beelden[n + p], e = { p, x: x + dx - b / 2, voet: y + dy, b, h: b * im.naturalHeight / im.naturalWidth || b, beeld: im, hoek: -KANTEL, yp: 0, z: 0, dy: 0, a: 1 }; l.push(e);
      if (!stil()) gsap.from(e, { z: 420, a: 0, duration: .42, delay: .12 + i * .09 + j * .05, ease: 'bounce.out' }); }); });
    staan.schik();
  };
  /* het wolkendek hangt al klaar onder het scherm */
  const dek = () => { let d = document.getElementById('l-dek'); if (!d) { d = document.createElement('div'); d.id = 'l-dek'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i></i><i></i><i></i>'; document.body.append(d); gsap.set(d.children, { yPercent: 150 }); } return d; };
  const warm = async () => { if (ANI.RM) return; dek(); await staan.warm(() => { teken(0); return laatste; }); };
  /* een wolkendek van onderen: dicht, dan gebeurt door(), dan weer open. Zo wissel je van scherm zonder knip */
  const wolken = door => {
    if (stil()) return door(); const d = dek(), l = d.children;
    /* het zware werk, een heel spelbord opbouwen, gebeurt achter de dichte wolken. Die gaan pas open als het scherm weer vlot tekent */
    gsap.fromTo(l, { yPercent: 150 }, { yPercent: 0, duration: .62, ease: 'power2.inOut', stagger: .07, onComplete: async () => {
      door(); await VOORAF.rustig(1500); gsap.to([...l].reverse(), { yPercent: 150, duration: .8, ease: 'power2.inOut', stagger: .09, delay: .1, onComplete: () => d.remove() }); } });
  };
  const duik = (duur = .9) => { if (!stil()) gsap.to(cam, { duik: 1, duration: duur, ease: 'power2.in', overwrite: true }); };
  return { naar, zet, tik, volk, wolken, duik, warm, cam };
})();
