/* HET BEGIN · een nieuw potje: vier legers stormen uit de hoeken naar het midden en dagen elkaar uit, daarna vult elk leger
   zijn eigen hoek met kleur en slaat de banier dicht, en ze rennen terug (begin-storm, Q 28-12 19:28 UTC, en begin-kwart, 21:33 UTC). Daarna begint de opzet.
   Het hoort niet bij een zet: het speelt een keer, als je op Ten strijde tikt of als een kamer begint. Een tik of toets slaat het over.
   Intussen ligt het bord leeg en in kleur; de echte legers, de inkt en het vak van de opzet komen erna (css: body.begint). */
const BEGIN = (() => {
  const HOEK = [[-1, 1], [-1, -1], [1, -1], [1, 1]]; let nu = null;
  /* een los poppetje: o is waar het staat en hoe het zich houdt */
  const pop = (p, ruiter, x, y, m) => { const g = BORD.maak(`<g class="w-stuk">${WERELD.stuk(ruiter, p)}</g>`, x, y), o = { x, y, z: 0, r: 0, sx: 1 }; return { g, o, ruiter, zet: () => { g.setAttribute('transform', `translate(${o.x.toFixed(2)} ${o.y.toFixed(2)}) scale(${m})`); g.removeAttribute('style'); LEGER.pas(g.firstChild, { z: o.z, r: o.r, sx: o.sx }, ruiter); } }; };
  ANI.scene('start', { titel: 'Het spel begint: vier legers stormen naar het midden', code: 'm-start', lang: true, versies: {
    A() {
      document.body.classList.add('begint'); const tl = gsap.timeline(), v = BORD.vbTekst().split(' ').map(Number), mx = v[0] + v[2] / 2, my = v[1] + v[3] / 2 + 60, l = [];
      [1, 2, 0, 3].forEach(p => { const [kx, ky] = HOEK[p]; for (let i = 0; i < 6; i++) { const rij = Math.floor(i / 2), k = i % 2, d = [mx + kx * (118 + rij * 82 + k * 26), my + ky * 108 + (k ? 34 : -34) + (ky > 0 ? 40 : 0)], q = pop(p, i === 2 ? 1 : 0, mx + kx * (v[2] * .56 + rij * 90), d[1] + ky * 190, 1.55); Object.assign(q, { d, k: -kx, van: [q.o.x, q.o.y], nr: i, p }); q.o.sx = q.k; q.zet(); l.push(q); } });
      const ren = (q, A, B, duur, op, ease) => { const u = { u: 0 }, n = Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 46); tl.to(u, { u: 1, duration: duur, ease, onUpdate: () => { const s = u.u * n, b = u.u < 1 ? Math.abs(Math.sin(s * Math.PI)) : 0; q.o.x = A[0] + (B[0] - A[0]) * u.u; q.o.y = A[1] + (B[1] - A[1]) * u.u; q.o.z = b * 9; q.o.r = u.u < 1 ? q.o.sx * .1 * (u.u < .92 ? 1 : 0) + (Math.floor(s) % 2 ? 1 : -1) * .1 * b : 0; } }, op); };
      let t = .9 /* eerst gaan de wolken open */; l.forEach(q => ren(q, q.van, q.d, 1.75, t + q.nr * .07 + (q.p % 2) * .1, 'sine.out')); t += 2.4;
      /* ze roepen om de beurt naar elkaar, steeds feller */
      const hap = (p, k = 1) => l.filter(q => q.p === p).forEach(q => { const op = t + q.nr * .025; tl.to(q.o, { x: q.d[0] + q.k * 17 * k, r: q.k * .2, duration: .1, yoyo: true, repeat: 1, ease: 'power2.out' }, op).to(q.o, { z: 13 * k, duration: .1, yoyo: true, repeat: 1 }, op); });
      for (const p of [0, 2, 1, 3]) { hap(p); t += .33; } for (let i = 0; i < 2; i++) { hap(0, 1.2); hap(1, 1.2); t += .26; hap(2, 1.2); hap(3, 1.2); t += .26; }
      /* elk leger slaat uit zijn eigen hoek zijn kleur het beeld in, en in het midden slaat de banier dicht (begin-kwart, goedgekeurd door Q 28-12 21:33 UTC) */
      const HK = ['l o', 'l b', 'r b', 'r o'], d = AANKONDIG.vel([0, 1, 2, 3].map(p => `<div class="gr-kwart ${HK[p]}" style="background:${PC[p]}">${AANKONDIG.sil(p, 1)}</div>`).join('') + `<div class="gr-banier">${AANKONDIG.woord('Het spel begint')}</div>`, 'kwart'), kw = [...d.querySelectorAll('.gr-kwart')], ban = d.lastElementChild, D = tl.duration() - .1;
      tl.set(d, { visibility: 'visible' }, D);
      kw.forEach((e, i) => { const x = HOEK[i][0] * 101, y = HOEK[i][1] * 101, s = e.firstChild, op = D + i * .12; gsap.set(e, { xPercent: x, yPercent: y }); gsap.set(s, { xPercent: -50, x: x * 5 });
        tl.to(e, { xPercent: 0, yPercent: 0, duration: .43, ease: 'power3.in' }, op).to(s, { x: 0, duration: .6, ease: 'back.out(1.6)' }, op + .36).to(s, { y: -18, duration: .19, yoyo: true, repeat: 5, ease: 'power1.out' }, D + 1.62 + i * .12); AANKONDIG.klap(tl, d, op + .43); });
      gsap.set(ban, { scaleX: 0 }); tl.to(ban, { scaleX: 1, duration: .31, ease: 'power3.in' }, D + 1.02); AANKONDIG.klap(tl, d, D + 1.33);
      const uit = D + 3.9; tl.to(ban, { scaleX: 0, duration: .24, ease: 'power2.in' }, uit); kw.forEach((e, i) => tl.to(e, { xPercent: HOEK[i][0] * 101, yPercent: HOEK[i][1] * 101, duration: .48, ease: 'power3.in' }, uit + .14 + i * .05));
      t = uit + .3; /* ze rennen al terug naar hun hoek als het beeld weer opengaat */
      l.forEach(q => { tl.to(q.o, { sx: -q.k, duration: .25 }, t); ren(q, q.d, q.van, 1.4, t + .28 + (5 - q.nr) * .06, 'sine.in'); });
      const weg = () => { l.forEach(q => q.g.remove()); d.remove(); document.body.classList.remove('begint'); };
      tl.timeScale(1.2); return tl.eventCallback('onUpdate', () => l.forEach(q => q.zet())).call(weg).eventCallback('onInterrupt', weg);
    } } });

  const klaar = () => { const n = nu; if (!n) return; nu = null; n.dek.remove(); removeEventListener('keydown', toets, true); if (n.tl.progress() < 1) n.tl.progress(1); n.tl.kill(); };
  const toets = e => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); klaar(); } };
  /* speel hem als het bord in beeld is en er nog niets is neergezet */
  const speel = () => {
    if (nu || typeof WERELD_BORD === 'undefined' || !S || S.rd || !ANI.aan() || ANI.RM || document.hidden || !BORD.kaart() || BORD.kaart().closest('[hidden]') || !BORD.kaart().getBoundingClientRect().width) return;
    const tl = ANI.maak('start', { S }); if (!tl) return; const dek = document.createElement('div'); dek.id = 'begin-dek'; dek.addEventListener('pointerdown', e => { e.preventDefault(); klaar(); }); document.body.append(dek);
    nu = { tl, dek }; addEventListener('keydown', toets, true); tl.eventCallback('onComplete', klaar);
  };
  addEventListener('load', () => { const b = document.getElementById('start'); if (b) b.addEventListener('click', () => setTimeout(speel, 0)); });
  return { speel, klaar, get bezig() { return !!nu; } };
})();
