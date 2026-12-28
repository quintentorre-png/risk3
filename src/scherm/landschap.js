/* LANDSCHAP · het levende bord achter het beginscherm en "Wie ben jij?" (Q, 28-12: het moet één geheel zijn en er moet iets gebeuren)
   Eén bord, met een camera die beweegt in plaats van een nieuw scherm:
     'boven'  recht van boven, langzaam zwevend: het beginscherm
     'over'   het bord kantelt weg tot een landschap met lucht; stad, bergen, molens en bomen klappen overeind
   naar(stand, duur) beweegt de camera, zet(stand) springt. tik(kracht) laat het land even schrikken.
   volk(p, ja) zet de ruiters van een speler op zijn thuisland. wolken(door) trekt een wolkendek dicht, doet door() en trekt het weer open. */
const LANDSCHAP = (() => {
  const begin = document.getElementById('begin'); if (!begin) return { naar() {}, zet() {}, tik() {}, volk() {}, wolken(d) { d(); } };
  const stil = () => ANI.RM || !ANI.aan(), staand = () => innerWidth < innerHeight, klein = Math.min(innerWidth, innerHeight) < 600;
  /* bordmaten naar delen van het vlak: het vlak is het hele bord */
  const [BW, BH] = LANDBORD.maat, X = x => x / BW * 100 + '%', B = X, Y = y => y / BH * 100 + '%', H = Y;
  const plaat = (n, x, y, b, eigen = '') => `<img src="${n}" alt="" draggable="false" style="left:${X(x)};top:${Y(y)};width:${B(b)}" ${eigen}>`;
  const wiek = (x, y) => plaat('assets/bord/wiek.webp', x - 35.8, y - 35.8, 71.7, 'class="l-wiek"');
  const vel = (b, h, x, y) => `background-size:${LANDVEL[0] / b * 100}% ${LANDVEL[1] / h * 100}%;background-position:${x / (LANDVEL[0] - b) * 100}% ${y / (LANDVEL[1] - h) * 100}%`;
  /* een stuk dat overeind kan: hetzelfde plaatje, met zijn voet op het land. Molens en de stromende kelk gaan mee omhoog */
  const stuk = ([x, y, b, h, vx, vy, groter = 1, wie]) => {
    const in_ = (px, py) => px > x - 20 && px < x + b + 20 && py > y - 20 && py < y + h + 20, P = (px, py, pb) => `left:${(px - x) / b * 100}%;top:${(py - y) / h * 100}%;width:${pb / b * 100}%`;
    const erbij = (groter !== 1 ? [] : LANDBORD.wiek).filter(w => in_(...w)).map(([wx, wy]) => `<img src="assets/bord/wiek.webp" alt="" class="l-wiek" style="${P(wx - 35.8, wy - 35.8, 71.7)}">`).join('');
    return `<i class="l-stuk${wie === undefined ? '' : ' karton'}"${wie >= 0 ? ` data-leger="${wie}"` : ''} style="left:${X(x)};top:${Y(y)};width:${B(b)};height:${H(h)}"><u style="${vel(b / groter * LANDVEL[2], h / groter * LANDVEL[2], vx, vy)}"></u>${erbij}</i>`;
  };
  /* waar het bord ophoudt begint een zee van wolken (Q, 28-12: de knip met de horizon was te hard): banken die over het land rollen, bergen steken erdoorheen.
     Elke bank staat overeind en ligt gespiegeld op de grond, dus hij heeft aan beide kanten krullen: [y op het bord, breedte van de tekening, snelheid] */
  const MIST = [[4, 360, 5], [66, 260, -8], [118, 180, 11]];
  /* overeind in repen die half over elkaar vallen, om dezelfde reden als in tools/landschap_stukken.py: anders kapt de browser een brede plaat rechts af */
  const mist_ = (n, y, b, x, w, soort = '') => `<b class="l-mist${soort}" data-n="${n}" data-w="${w}" style="left:${X(x)};width:${B(w)};top:${Y(y)};height:${H(b * .41)};background-size:${b / w * 100}% auto;background-position-x:${-(((x + 430) % b) / (w - b)) * 100}%"></b>`;
  const laag = document.createElement('div'); laag.id = 'land'; laag.setAttribute('aria-hidden', 'true');
  laag.innerHTML = `<div class="l-lucht"></div><div class="l-bank ver"><i></i><i></i></div><div class="l-bank"><i></i><i></i></div>
    <div class="l-vlak">${plaat(LANDBORD.beeld, 0, 0, BW)}${LANDBORD.wiek.map(w => wiek(...w)).join('')}${/* de vlammen liggen plat op het land zolang je er recht boven hangt; in het landschap staan ze zelf overeind (LANDSTUK) */(LANDBORD.vlam || []).map(([x, y], n) => plaat(`assets/bord/vlam${ANI.RM ? '-stil' : n % 4}.webp`, x - 22, y - 59.5, 44, 'class="l-vlam"')).join('')}
    <b class="l-kim"></b><canvas class="l-schaduw"></canvas>
    <div class="l-op">${LANDSTUK.filter(s => !klein || s[2] * s[3] > 2000).map(stuk).join('')}${MIST.flatMap(([y, b], n) => [-430, 170, 770, 1370, 1970].map(x => mist_(n, y, b, x, 1200)).concat(mist_(n, y, b, -430, 3300, ' plat'))).join('')}</div></div>`;
  begin.prepend(laag);
  const vlak = laag.querySelector('.l-vlak'), op = laag.querySelector('.l-op'), kim = laag.querySelector('.l-kim'), stukken = [...laag.querySelectorAll('.l-stuk:not(.karton)')], karton = [...laag.querySelectorAll('.karton')];
  const mist = [...laag.querySelectorAll('.l-mist')], schaduw = laag.querySelector('.l-schaduw'), vlammen = [...laag.querySelectorAll('.l-vlam')];
  /* alles wat overeind staat werpt een schaduw op het land: in één keer getekend op één doek */
  const beeld = new Image(); beeld.onload = () => {
    const f = klein ? .5 : .75, c = schaduw.getContext('2d'); schaduw.width = BW * f; schaduw.height = BH * f;
    for (const [x, y, b, h, vx, vy, g = 1] of LANDSTUK) { c.setTransform(f, 0, -.55 * f, -.42 * f, (x + .55 * h) * f, (y + h + .42 * h - 3) * f); c.drawImage(beeld, vx, vy, b / g * LANDVEL[2], h / g * LANDVEL[2], 0, 0, b, h); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#120d20'; c.fillRect(0, 0, schaduw.width, schaduw.height);
  }; beeld.src = 'assets/bord/rechtop.webp';
  /* over: 0 = van boven, 1 = landschap. duik: 1 = de camera zakt het land in. mx, my = waar de muis is */
  const cam = { over: 0, duik: 0, schok: 0, mx: 0, my: 0 }, KANTEL = 60;
  let t0 = 0, vast = false;
  /* de camera kijkt naar een plek in bordmaten, gerekend vanaf de hoofdstad in het midden */
  const zweef = t => { /* de rustige vlucht van het beginscherm: over de hoofdstad heen en weer */
    const k = (1 - Math.cos(t * Math.PI / 80)) / 2, m = (a, b) => a + (b - a) * k;
    return staand() ? [m(-60, 90), m(-60, -20), 1] : [m(-120, 330), -120 + Math.sin(t * Math.PI / 80) * 30, 1 + Math.sin(k * Math.PI) * .04];
  };
  const teken = t => {
    const [fx, fy, fs] = zweef(ANI.RM ? 40 : t), o = cam.over, m = (a, b) => a + (b - a) * o, h = innerHeight, S = staand();
    const deint = ANI.RM ? 0 : Math.sin(t * .22) * o, P = h * 2;
    const x = 50 - (LANDBORD.hart[0] + m(fx, (S ? 0 : -265 - deint * 19) + cam.mx * 22)) / BW * 100, y = 50 - (LANDBORD.hart[1] + m(fy, S ? -75 : Math.min(0, innerWidth / h - 1.6) * 260) - cam.duik * 146) / BH * 100, s = m(fs, S ? .9 : .92) * (1 + cam.duik * 1.1);
    laag.style.perspective = P + 'px';
    vlak.style.transform = `translate(-50%,-50%) translateY(${(m(0, S ? .1 : .1) * h + cam.schok).toFixed(2)}px) rotateX(${(KANTEL * o * (1 - cam.duik * .55) - cam.my * o).toFixed(3)}deg) rotateZ(${(deint * .8 - cam.mx * 1.2 * o).toFixed(3)}deg) scale(${s.toFixed(4)}) translate(${x.toFixed(3)}%,${y.toFixed(3)}%)`;
    schaduw.style.opacity = (o * .45).toFixed(3);
    vlammen.forEach(e => e.style.opacity = (1 - o).toFixed(3));
    if (o) mist.forEach(e => { const [, b, v] = MIST[e.dataset.n], w = ((t * v + cam.mx * 8 + (1 - o) * (v > 0 ? -900 : 900)) % b + b) % b - b;
      e.style.transform = `translateX(${(w / e.dataset.w * 100).toFixed(3)}%) ` + (e.classList.contains('plat') ? `translateY(${(70 * o * o).toFixed(2)}%) scaleY(${(-.7 * o * o).toFixed(3)})` : `rotateX(${(-KANTEL * Math.min(1, o * 1.2)).toFixed(2)}deg)`); });
    if (o) laag.style.setProperty('--kim', kim.getBoundingClientRect().top.toFixed(1) + 'px'); /* de horizon: waar het bord ophoudt */
    laag.style.setProperty('--dx', (t * 3 % 4000 - cam.mx * 14).toFixed(1) + 'px');
  };
  const klok = t => { if (begin.hidden) return; if (!t0) t0 = t; teken(t - t0); if (ANI.RM) return; };
  const start = () => { if (!vast && typeof gsap !== 'undefined') { vast = true; gsap.ticker.add(klok); } };
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !ANI.RM) addEventListener('pointermove', e => { if (!begin.hidden && cam.over) gsap.to(cam, { mx: e.clientX / innerWidth * 2 - 1, my: e.clientY / innerHeight * 2 - 1, duration: 1.2, ease: 'power2.out', overwrite: 'auto' }); }, { passive: true });

  const DOEL = { boven: { over: 0, duik: 0 }, over: { over: 1, duik: 0 } };
  let tl = null;
  const zet = w => { start(); if (tl) tl.kill(); tl = null; gsap.killTweensOf(cam); Object.assign(cam, DOEL[w]); laag.classList.toggle('over', w === 'over'); gsap.set(stukken, { rotationX: w === 'over' ? -KANTEL : 0, yPercent: w === 'over' ? 5 : 0 }); gsap.killTweensOf(karton); gsap.set(karton, { rotationX: -KANTEL, z: 0, y: 0, autoAlpha: w === 'over' ? 1 : 0 }); if (w === 'boven') volk(); teken(0); };
  const naar = (w, duur = 1.5) => {
    if (stil()) return zet(w); start(); if (tl) tl.kill(); gsap.killTweensOf(cam); laag.classList.add('over'); const ja = w === 'over';
    tl = gsap.timeline({ onComplete: () => laag.classList.toggle('over', ja) }).to(cam, { ...DOEL[w], schok: 0, duration: duur, ease: 'power2.inOut' }, 0)
      /* de verste dingen komen het laatst overeind, als een uitklapboek */
      .to(ja ? [...stukken].reverse() : stukken, { rotationX: ja ? -KANTEL : 0, yPercent: ja ? 5 : 0, duration: ja ? .7 : .4, ease: ja ? 'back.out(2.2)' : 'power2.in', stagger: { amount: ja ? .7 : .2 } }, ja ? duur * .35 : 0);
    /* legers en gebouwen liggen niet op de kaart: die worden er van bovenaf op gezet, van achter naar voren */
    if (ja) tl.fromTo(karton, { rotationX: -KANTEL, z: 420, autoAlpha: 0, y: 0 }, { z: 0, duration: .5, ease: 'bounce.out', stagger: { amount: .9 } }, duur * .5).to(karton, { autoAlpha: 1, duration: .12, stagger: { amount: .9 } }, duur * .5);
    else tl.to(karton, { z: 300, autoAlpha: 0, duration: .25, ease: 'power2.in', stagger: { amount: .2 } }, 0);
    if (!ja) volk(); return tl;
  };
  const tik = (kracht = 1) => { if (!stil()) gsap.fromTo(cam, { schok: 7 * kracht }, { schok: 0, duration: .45, ease: 'elastic.out(1.2,.35)', overwrite: false }); };
  /* de ruiters van wie meespeelt springen op hun thuisland. volk() zonder speler ruimt ze allemaal op */
  const volk = (p, ja) => {
    if (ja && !stil()) gsap.fromTo(op.querySelectorAll(`[data-leger="${p}"]`), { y: 0 }, { keyframes: { y: [0, -16, 0, -7, 0] }, duration: .7, stagger: { amount: .35 }, delay: .1, ease: 'sine.inOut', overwrite: 'auto' }); /* zijn legers juichen */
    if (p === undefined) { op.querySelectorAll('.l-volk').forEach(e => e.remove()); return; }
    op.querySelectorAll(`.l-volk[data-p="${p}"]`).forEach(e => { if (ja) return; if (stil()) return e.remove(); gsap.to(e, { z: 260, opacity: 0, duration: .3, ease: 'power2.in', onComplete: () => e.remove() }); });
    if (!ja || op.querySelector(`.l-volk[data-p="${p}"]`)) return;
    LANDBORD.thuis[p].forEach(([x, y], i) => { [[-34, 6, 'leger'], [0, -6, 'ruiter'], [36, 8, 'leger']].forEach(([dx, dy, n], j) => {
      const b = n === 'ruiter' ? 78 : 50, e = document.createElement('i'); e.className = 'l-stuk l-volk'; e.dataset.p = p; e.style.cssText = `left:${X(x + dx - b / 2)};top:${Y(y + dy - b * 1.2)};width:${B(b)};height:${H(b * 1.2)}`; e.innerHTML = `<img src="assets/stuk/${n}${p}.webp" alt="">`; op.append(e);
      gsap.set(e, { rotationX: -KANTEL }); if (!stil()) gsap.from(e, { z: 420, opacity: 0, duration: .42, delay: .12 + i * .09 + j * .05, ease: 'bounce.out' }); }); });
  };
  /* een wolkendek van onderen: dicht, dan gebeurt door(), dan weer open. Zo wissel je van scherm zonder knip */
  const wolken = door => {
    if (stil()) return door(); const d = document.createElement('div'); d.id = 'l-dek'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i></i><i></i><i></i>'; document.body.append(d); const l = d.children;
    gsap.timeline({ onComplete: () => d.remove() }).fromTo(l, { yPercent: 105 }, { yPercent: 0, duration: .62, ease: 'power2.inOut', stagger: .07 }).call(door).to([...l].reverse(), { yPercent: 105, duration: .8, ease: 'power2.inOut', stagger: .09 }, '+=.18');
  };
  const duik = (duur = .9) => { if (!stil()) gsap.to(cam, { duik: 1, duration: duur, ease: 'power2.in', overwrite: true }); };
  return { naar, zet, tik, volk, wolken, duik, cam };
})();
