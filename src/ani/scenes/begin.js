/* HET BEGIN · een nieuw potje: vier legers stormen uit de hoeken naar het midden en dagen elkaar uit, HET SPEL BEGINT wordt overeind gezet,
   ze juichen en rennen terug naar hun hoek (begin-storm, goedgekeurd door Q 28-12 19:28 UTC). Daarna begint de opzet.
   Het hoort niet bij een zet: het speelt een keer, als je op Ten strijde tikt of als een kamer begint. Een tik of toets slaat het over.
   Intussen ligt het bord leeg en in kleur; de echte legers, de inkt en het vak van de opzet komen erna (css: body.begint). */
const BEGIN = (() => {
  const HOEK = [[-1, 1], [-1, -1], [1, -1], [1, 1]]; let nu = null;
  /* een los poppetje: o is waar het staat en hoe het zich houdt */
  const pop = (p, ruiter, x, y, m) => { const g = BORD.maak(`<g class="w-stuk">${WERELD.stuk(ruiter, p)}</g>`, x, y), o = { x, y, z: 0, r: 0, sx: 1 }; return { g, o, ruiter, zet: () => { g.setAttribute('transform', `translate(${o.x.toFixed(2)} ${o.y.toFixed(2)}) scale(${m})`); g.removeAttribute('style'); LEGER.pas(g.firstChild, { z: o.z, r: o.r, sx: o.sx }, ruiter); } }; };
  ANI.scene('start', { titel: 'Het spel begint: vier legers stormen naar het midden', code: 'm-start', lang: true, versies: {
    A() {
      const tl = gsap.timeline(), v = BORD.vbTekst().split(' ').map(Number), mx = v[0] + v[2] / 2, my = v[1] + v[3] / 2 + 60, l = [];
      [1, 2, 0, 3].forEach(p => { const [kx, ky] = HOEK[p]; for (let i = 0; i < 6; i++) { const rij = Math.floor(i / 2), k = i % 2, d = [mx + kx * (118 + rij * 82 + k * 26), my + ky * 108 + (k ? 34 : -34) + (ky > 0 ? 40 : 0)], q = pop(p, i === 2 ? 1 : 0, mx + kx * (v[2] * .56 + rij * 90), d[1] + ky * 190, 1.55); Object.assign(q, { d, k: -kx, van: [q.o.x, q.o.y], nr: i, p }); q.o.sx = q.k; q.zet(); l.push(q); } });
      const ren = (q, A, B, duur, op, ease) => { const u = { u: 0 }, n = Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 46); tl.to(u, { u: 1, duration: duur, ease, onUpdate: () => { const s = u.u * n, b = u.u < 1 ? Math.abs(Math.sin(s * Math.PI)) : 0; q.o.x = A[0] + (B[0] - A[0]) * u.u; q.o.y = A[1] + (B[1] - A[1]) * u.u; q.o.z = b * 9; q.o.r = u.u < 1 ? q.o.sx * .1 * (u.u < .92 ? 1 : 0) + (Math.floor(s) % 2 ? 1 : -1) * .1 * b : 0; } }, op); };
      let t = .9 /* eerst gaan de wolken open */; l.forEach(q => ren(q, q.van, q.d, 1.75, t + q.nr * .07 + (q.p % 2) * .1, 'sine.out')); t += 2.4;
      /* ze roepen om de beurt naar elkaar, steeds feller */
      const hap = (p, k = 1) => l.filter(q => q.p === p).forEach(q => { const op = t + q.nr * .025; tl.to(q.o, { x: q.d[0] + q.k * 17 * k, r: q.k * .2, duration: .1, yoyo: true, repeat: 1, ease: 'power2.out' }, op).to(q.o, { z: 13 * k, duration: .1, yoyo: true, repeat: 1 }, op); });
      for (const p of [0, 2, 1, 3]) { hap(p); t += .33; } for (let i = 0; i < 2; i++) { hap(0, 1.2); hap(1, 1.2); t += .26; hap(2, 1.2); hap(3, 1.2); t += .26; }
      const r = BORD.kaart().getBoundingClientRect(), x0 = Math.max(0, r.left), x1 = Math.min(innerWidth, r.right), y0 = Math.max(0, r.top), y1 = Math.min(innerHeight, r.bottom), d = SC.el(`<div>${'HET SPEL BEGINT'.split(' ').map(w => `<em>${[...w].map(c => `<span>${HUIS.woord(c)}<i></i></span>`).join('')}</em>`).join('')}</div>`, 'ani-ronde ani-begin'), e = d.querySelectorAll('span');
      d.style.cssText = `left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px;--h:${Math.min(y1 - y0, (x1 - x0) * .56)}px`;
      gsap.set(e, { transformOrigin: '50% 100%', scaleY: .08, opacity: 0 }); tl.to(e, { scaleY: 1, opacity: 1, duration: .36, stagger: .045, ease: 'power2.out' }, t); t += .9;
      l.forEach(q => tl.to(q.o, { z: 26, duration: .19, yoyo: true, repeat: 5, ease: 'power1.out' }, t + q.nr * .05)); t += 2.7;
      tl.to(e, { scaleY: .08, opacity: 0, duration: .3, stagger: .02, ease: 'power2.in' }, t); l.forEach(q => { tl.to(q.o, { sx: -q.k, duration: .25 }, t); ren(q, q.d, q.van, 1.4, t + .28 + (5 - q.nr) * .06, 'sine.in'); });
      const weg = () => { l.forEach(q => q.g.remove()); d.remove(); };
      return tl.eventCallback('onUpdate', () => l.forEach(q => q.zet())).call(weg).eventCallback('onInterrupt', weg);
    } } });

  const klaar = () => { const n = nu; if (!n) return; nu = null; n.dek.remove(); removeEventListener('keydown', toets, true); if (n.tl.progress() < 1) n.tl.progress(1); n.tl.kill(); document.body.classList.remove('begint'); };
  const toets = e => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); klaar(); } };
  /* speel hem als het bord in beeld is en er nog niets is neergezet */
  const speel = () => {
    if (nu || typeof WERELD_BORD === 'undefined' || !S || S.rd || !ANI.aan() || ANI.RM || document.hidden || !BORD.kaart() || BORD.kaart().closest('[hidden]') || !BORD.kaart().getBoundingClientRect().width) return;
    const tl = ANI.maak('start', { S }); if (!tl) return; const dek = document.createElement('div'); dek.id = 'begin-dek'; dek.addEventListener('pointerdown', e => { e.preventDefault(); klaar(); }); document.body.append(dek);
    nu = { tl, dek }; document.body.classList.add('begint'); addEventListener('keydown', toets, true); tl.eventCallback('onComplete', klaar);
  };
  addEventListener('load', () => { const b = document.getElementById('start'); if (b) b.addEventListener('click', () => setTimeout(speel, 0)); });
  return { speel, klaar, get bezig() { return !!nu; } };
})();
