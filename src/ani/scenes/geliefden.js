/* DE GELIEFDEN (gel-gooi en gel-gooi-2, goedgekeurd door Q 28-12 22:13 UTC) · "Een bunch of legers aan beide kanten. Ze gooien het allebei. Dat is het."
   Links wie de kaart speelt, rechts wie er een kaart krijgt. Trek je er zelf geen, dan gooien zij ook echt niets, en niemand wordt boos. */
ANI.scene('geliefden', { titel: 'De Geliefden: wie er een kaart trekt', code: 'gel-gooi', versies: {
  A(e) {
    const tl = gsap.timeline(), d = AANKONDIG.vel('<div class="gl-dim"></div>', 'gel'), W = d.offsetWidth, H = d.offsetHeight, dim = d.firstChild, alle = []; if (e.ctx) e.ctx.tmp(d);
    /* een stuk op het toneel: elke beweging is een tween op o. x en y in pixels, z omhoog, r in graden */
    const stuk = (html, klas, o0) => { const el = document.createElement('div'); el.className = klas; el.innerHTML = html; d.append(el); const o = { x: 0, y: 0, z: 0, r: 0, sx: 1, s: 1, ...o0 }, k = el.lastElementChild; alle.push(() => { el.style.transform = `translate(${o.x}px,${o.y}px)`; k.style.transform = `translate(0,${-o.z}px) rotate(${o.r}deg) scale(${o.s * o.sx},${o.s})`; }); return o; };
    const loop = (o, x0, x1, op, duur, stappen, ease) => { const u = { u: 0 }; tl.to(u, { u: 1, duration: duur, ease, onUpdate: () => { const s = u.u * stappen, b = u.u < 1 ? Math.abs(Math.sin(s * Math.PI)) : 0; o.x = x0 + (x1 - x0) * u.u; o.z = b * H * .02; o.r = (Math.floor(s) % 2 ? 1 : -1) * b * 5; } }, op); };
    const hop = (o, h, op, d1 = .12) => tl.to(o, { z: h, duration: d1, yoyo: true, repeat: 3, ease: 'power1.out' }, op);
    /* vijf poppetjes per kant, de voorste gooit */
    const PLEK = [[.06, .8, .62], [.15, .78, .66], [-.01, .87, .74], [.1, .9, .8], [.21, .93, 1]];
    const groep = (p, k) => PLEK.map(([x, y, s]) => { const mx = k > 0 ? W * (.07 + x) : W * (.93 - x), o = stuk(`<i style="--s:${s}"></i><img src="assets/gevecht/leger${p}.webp" alt="">`, 'gl-pop', { x: mx - k * W * .4, y: H * y, s, sx: k }); loop(o, mx - k * W * .4, mx, 0, .5, 4, 'power2.out'); return { o, mx, s }; });
    const A = groep(e.p, 1), B = groep(e.q, -1), xa = W * .28, xb = W * .72, rand = W * .055;
    const kaart = (p, van, naar, k) => { const o = stuk(`<div><img src="${SC.rugPad(p)}" alt=""></div>`, 'gl-krt', { x: van + k * rand, y: H * .72, r: -12 * k, s: 0 });
      tl.to(o, { s: 1, duration: .2, ease: 'back.out(1.6)' }, .32).to(o, { x: van + k * rand - k * W * .03, r: -26 * k, duration: .16 }, .62).to(o, { x: naar - k * rand, r: 348 * k, duration: .5, ease: 'none' }, .81).to(o, { z: H * .3, duration: .25, yoyo: true, repeat: 1, ease: 'sine.out' }, .81); hop(o, H * .06, 1.43); tl.to(o, { x: naar - k * rand + k * W * .45, duration: .5, ease: 'power2.in' }, 2.05); };
    kaart(e.q, xa, xb, 1); if (e.beide) kaart(e.p, xb, xa, -1);
    /* naar achteren, gooien, en wie een kaart kreeg springt */
    [[A[4].o, 1], [B[4].o, -1]].forEach(([o, k]) => tl.to(o, { r: -13 * k, duration: .16 }, .62).to(o, { r: 15 * k, duration: .1, ease: 'power3.in' }, .81).to(o, { r: 0, duration: .28, ease: 'sine.out' }, 1.03));
    [B, e.beide ? A : []].forEach(l => l.forEach((q, i) => hop(q.o, H * .06 * q.s, 1.31 + i * .03)));
    [[A, 1], [B, -1]].forEach(([l, k]) => l.forEach(q => { tl.set(q.o, { sx: -k }, 2.05); loop(q.o, q.mx, q.mx - k * W * .42, 2.05, .5, 5, 'power2.in'); }));
    tl.set(d, { visibility: 'visible' }, 0).fromTo(dim, { opacity: 0 }, { opacity: 1, duration: .2 }, 0).to(dim, { opacity: 0, duration: .25 }, 2.35);
    const zet = () => alle.forEach(f => f()); zet(); return tl.eventCallback('onUpdate', zet).call(() => d.remove(), null, 2.6);
  } } });
