/* LANDSCHAP · het levende bord achter het beginscherm en "Wie ben jij?" (Q, 28-12: het moet één geheel zijn en er moet iets gebeuren)
   Eén bord, met een camera die beweegt in plaats van een nieuw scherm:
     'boven'  recht van boven, langzaam zwevend: het beginscherm
     'over'   het bord kantelt weg tot een landschap met lucht; stad, bergen, molens en bomen klappen overeind
   naar(stand, duur) beweegt de camera, zet(stand) springt. tik(kracht) laat het land even schrikken.
   volk(p, ja) zet de ruiters van een speler op zijn thuisland. wolken(door) trekt een wolkendek dicht, doet door() en trekt het weer open. */
const LANDSCHAP = (() => {
  const begin = document.getElementById('begin'); if (!begin) return { naar() {}, zet() {}, tik() {}, volk() {}, wolken(d) { d(); } };
  const stil = () => ANI.RM || !ANI.aan(), staand = () => innerWidth < innerHeight, klein = Math.min(innerWidth, innerHeight) < 600;
  /* bordmaten naar delen van het vlak: het vlak is het land zelf, van 22 tot 1385 breed en 22 tot 1068 hoog */
  const X = x => (x - 22) / 13.63 + '%', Y = y => (y - 22) / 10.46 + '%', B = b => b / 13.63 + '%', H = h => h / 10.46 + '%';
  const plaat = (n, x, y, b, eigen = '') => `<img src="assets/bord/${n}.webp" alt="" draggable="false" style="left:${X(x)};top:${Y(y)};width:${B(b)}" ${eigen}>`;
  const wiek = (x, y) => plaat('wiek', x - 35.8, y - 35.8, 71.7, 'class="l-wiek"');
  const vel = (b, h, x, y) => `background-size:${LANDVEL[0] / b * 100}% ${LANDVEL[1] / h * 100}%;background-position:${x / (LANDVEL[0] - b) * 100}% ${y / (LANDVEL[1] - h) * 100}%`;
  /* een stuk dat overeind kan: hetzelfde plaatje, met zijn voet op het land. Molens en de stromende kelk gaan mee omhoog */
  const stuk = ([x, y, b, h, vx, vy]) => {
    const in_ = (px, py) => px > x - 20 && px < x + b + 20 && py > y - 20 && py < y + h + 20, P = (px, py, pb) => `left:${(px - x) / b * 100}%;top:${(py - y) / h * 100}%;width:${pb / b * 100}%`;
    const erbij = WERELD_LEVEN.wiek.filter(w => in_(...w)).map(([wx, wy]) => `<img src="assets/bord/wiek.webp" alt="" class="l-wiek" style="${P(wx - 35.8, wy - 35.8, 71.7)}">`).join('') + (b > 300 && !ANI.RM ? `<img src="assets/bord/kelkwater.webp" alt="" style="${P(610.6, 385.5, 132)}">` : '');
    return `<i class="l-stuk" style="left:${X(x)};top:${Y(y)};width:${B(b)};height:${H(h)}"><u style="${vel(b * LANDVEL[2], h * LANDVEL[2], vx, vy)}"></u>${erbij}</i>`;
  };
  const laag = document.createElement('div'); laag.id = 'land'; laag.setAttribute('aria-hidden', 'true');
  laag.innerHTML = `<div class="l-lucht"></div><div class="l-bank ver"><i></i><i></i></div><div class="l-bank"><i></i><i></i></div>
    <div class="l-vlak"><b class="l-zee links"></b><b class="l-zee rechts"></b><b class="l-zee achter"></b><b class="l-zee voor"></b>${plaat('zee', -700, -205, 2800)}${ANI.RM ? '' : plaat('kelkloop', 610.6, 385.5, 132)}${WERELD_LEVEN.wiek.map(w => wiek(...w)).join('')}
    <div class="l-op">${LANDSTUK.filter(s => !klein || s[2] * s[3] > 2000).map(stuk).join('')}</div></div>`;
  begin.prepend(laag);
  const vlak = laag.querySelector('.l-vlak'), op = laag.querySelector('.l-op'), kim = laag.querySelector('.l-zee.achter'), stukken = [...laag.querySelectorAll('.l-stuk')];
  /* over: 0 = van boven, 1 = landschap. duik: 1 = de camera zakt het land in. mx, my = waar de muis is */
  const cam = { over: 0, duik: 0, schok: 0, mx: 0, my: 0 }, KANTEL = 60;
  let t0 = 0, vast = false;
  const zweef = t => { /* de rustige vlucht van het beginscherm: heen en weer tussen drie plekken */
    const k = (1 - Math.cos(t * Math.PI / 80)) / 2, m = (a, b, q) => a + (b - a) * q, z = q => q * q * (3 - 2 * q);
    if (staand()) return [m(3, -4, k), m(5, 10, k), 1];
    return k < .5 ? [m(-3, 4, z(k * 2)), m(17, 20, z(k * 2)), m(1, 1.04, z(k * 2))] : [m(4, -5, z(k * 2 - 1)), m(20, 14, z(k * 2 - 1)), m(1.04, 1, z(k * 2 - 1))];
  };
  const teken = t => {
    const [fx, fy, fs] = zweef(ANI.RM ? 40 : t), o = cam.over, m = (a, b) => a + (b - a) * o, h = innerHeight, S = staand();
    const deint = ANI.RM ? 0 : Math.sin(t * .22) * o, P = h * 2;
    const x = m(fx, (S ? 0 : 20 + deint * 1.4) - cam.mx * 1.6), y = m(fy, S ? 2 : 5) + cam.duik * 14, s = m(fs, S ? .8 : .92) * (1 + cam.duik * 1.1);
    laag.style.perspective = P + 'px';
    vlak.style.transform = `translate(-50%,-50%) translateY(${(m(0, S ? .1 : .1) * h + cam.schok).toFixed(2)}px) rotateX(${(KANTEL * o * (1 - cam.duik * .55) - cam.my * o).toFixed(3)}deg) rotateZ(${(deint * .8 - cam.mx * 1.2 * o).toFixed(3)}deg) scale(${s.toFixed(4)}) translate(${x.toFixed(3)}%,${y.toFixed(3)}%)`;
    if (o) laag.style.setProperty('--kim', kim.getBoundingClientRect().top.toFixed(1) + 'px'); /* de horizon: waar de verste zee ophoudt */
    laag.style.setProperty('--dx', (t * 3 % 4000 - cam.mx * 14).toFixed(1) + 'px');
  };
  const klok = t => { if (begin.hidden) return; if (!t0) t0 = t; teken(t - t0); if (ANI.RM) return; };
  const start = () => { if (!vast && typeof gsap !== 'undefined') { vast = true; gsap.ticker.add(klok); } };
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !ANI.RM) addEventListener('pointermove', e => { if (!begin.hidden && cam.over) gsap.to(cam, { mx: e.clientX / innerWidth * 2 - 1, my: e.clientY / innerHeight * 2 - 1, duration: 1.2, ease: 'power2.out', overwrite: 'auto' }); }, { passive: true });

  const DOEL = { boven: { over: 0, duik: 0 }, over: { over: 1, duik: 0 } };
  let tl = null;
  const zet = w => { start(); if (tl) tl.kill(); tl = null; gsap.killTweensOf(cam); Object.assign(cam, DOEL[w]); laag.classList.toggle('over', w === 'over'); gsap.set(stukken, { rotationX: w === 'over' ? -KANTEL : 0, yPercent: w === 'over' ? 5 : 0 }); if (w === 'boven') volk(); teken(0); };
  const naar = (w, duur = 1.5) => {
    if (stil()) return zet(w); start(); if (tl) tl.kill(); gsap.killTweensOf(cam); laag.classList.add('over'); const ja = w === 'over';
    tl = gsap.timeline({ onComplete: () => laag.classList.toggle('over', ja) }).to(cam, { ...DOEL[w], schok: 0, duration: duur, ease: 'power2.inOut' }, 0)
      /* de verste dingen komen het laatst overeind, als een uitklapboek */
      .to(ja ? [...stukken].reverse() : stukken, { rotationX: ja ? -KANTEL : 0, yPercent: ja ? 5 : 0, duration: ja ? .7 : .4, ease: ja ? 'back.out(2.2)' : 'power2.in', stagger: { amount: ja ? .7 : .2 } }, ja ? duur * .35 : 0);
    if (!ja) volk(); return tl;
  };
  const tik = (kracht = 1) => { if (!stil()) gsap.fromTo(cam, { schok: 7 * kracht }, { schok: 0, duration: .45, ease: 'elastic.out(1.2,.35)', overwrite: false }); };
  /* de ruiters van wie meespeelt springen op hun thuisland. volk() zonder speler ruimt ze allemaal op */
  const volk = (p, ja) => {
    if (p === undefined) { op.querySelectorAll('.l-volk').forEach(e => e.remove()); return; }
    op.querySelectorAll(`.l-volk[data-p="${p}"]`).forEach(e => { if (ja) return; if (stil()) return e.remove(); gsap.to(e, { z: 260, opacity: 0, duration: .3, ease: 'power2.in', onComplete: () => e.remove() }); });
    if (!ja || op.querySelector(`.l-volk[data-p="${p}"]`)) return;
    THUIS[p].forEach((f, i) => { const [x, y] = WERELD.legerPlek(f); [[-34, 6, 'leger'], [0, -6, 'ruiter'], [36, 8, 'leger']].forEach(([dx, dy, n], j) => {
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
