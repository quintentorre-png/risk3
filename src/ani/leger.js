/* LEGER · een leger dat uit losse stukken bestaat (Q koos dit op 28-12: "Wat de legers doen")
   Elk stuk heeft zijn eigen plek. Verandert het aantal, dan loopt elk stuk naar zijn nieuwe plek; niets wordt zomaar
   opnieuw getekend en niets verdwijnt opeens. De regie zet zo'n leger tijdens een animatie op de plek van het echte.
   maak(n, p, x, y, f)   een leger van speler p, meteen op zijn plaats; met gebied f staan de stukken zoals STAAN ze daar neerzet
   .voeg(lijst, hoe)     er komen stukken bij. hoe: 'val' ploft neer, 'loop' komt aangelopen (elk stuk met van: [x, y]), 'land' staat er en waggelt na
   .haal(k, hoe)         er gaan er k weg. hoe: 'val' klapt achterover, 'weg' is gewoon vertrokken. Geeft terug wie dat waren en waar ze stonden
   Vier losse stukken springen vanzelf samen tot een paard, en een paard springt uiteen als er minder dan vier weg moeten.
   Een animatie verandert nooit de stand: dit is alleen wat je ziet. */
const LEGER = (() => {
  const levend = new Set(); let snel = 1;
  const D = s => s / snel, nu = () => gsap.globalTimeline.time();
  /* De stukken zijn stijf karton op een houten voetje (Q koos de mantels op 28-12). Karton veert en rekt niet. Het waggelt op de rand van zijn voet,
     het draait plat om zijn as (sx van 1 naar -1) en het klapt achterover op tafel (sy naar PLAT). */
  const PLAT = .3;
  /* een stuk dat landt waggelt even na op zijn voet */
  const inveer = (u, k = 1) => u < 0 || u > .7 ? null : { r: Math.exp(-u * 6) * Math.sin(u * 27) * .15 * k };
  /* zet een houding op een getekend stuk: dx en dy over de tafel, z omhoog, r kantelen om de rand van de voet */
  const pas = (el, h, ruiter) => {
    if (!el) return; const b = el.firstChild, lijf = b && b.lastChild, sch = b && b.firstChild; if (!lijf) return;
    if (!h) { b.removeAttribute('transform'); lijf.removeAttribute('transform'); sch.removeAttribute('transform'); return; }
    const { dx = 0, dy = 0, z = 0, r = 0, sx = 1, sy = 1 } = h, vx = STAAN.STUK[ruiter ? 1 : 0].rand * Math.sign(r) * Math.min(1, Math.abs(r) * 9), bx = Math.abs(sx) < .06 ? .06 : sx /* op zijn kant zie je nog net de dikte */;
    b.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
    lijf.setAttribute('transform', `translate(${vx.toFixed(2)} ${(-z).toFixed(2)}) rotate(${(r * 180 / Math.PI).toFixed(2)}) translate(${(-vx).toFixed(2)} 0) scale(${bx.toFixed(3)} ${sy.toFixed(3)})`);
    sch.setAttribute('transform', `translate(${(z * .12).toFixed(1)} 0) scale(${(1 / (1 + z / 160)).toFixed(3)})`);
  };
  const NUL = { dx: 0, dy: 0, z: 0, r: 0, sx: 1, sy: 1 };

  const maak = (n, p, x, y, f) => {
    const g = BORD.maak(`<g class="w-stukken"></g>${f === undefined ? '' : `<g transform="translate(${-x} ${-y})">${WERELD.voor(f, n)}</g>`}<g class="w-schild"></g>`, x, y); if (!g) return null;
    const vak = g.firstChild, bord = g.lastChild, tw = new Set();
    const L = { g, p, st: [], doel: 0, toont: 0, schild: { x: 0, y: 2, s: 1 }, tot: 0, volg: false };
    const klaarOver = s => { L.tot = Math.max(L.tot, nu() + s); };
    const tween = (o, v) => { const t = gsap.to(o, v); tw.add(t); klaarOver((v.delay || 0) + v.duration * (1 + (v.repeat || 0))); return t; };
    const straks = (s, f) => { if (s <= 0) return f(); const t = gsap.delayedCall(s, f); tw.add(t); klaarOver(s); };
    const nieuw = (ruiter, s) => { const el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); vak.appendChild(el); const q = { ruiter: ruiter ? 1 : 0, el, s: Object.assign({ x: 0, y: 0, m: 1, a: 1 }, NUL, s), land: -9 }; kleed(q); return q; };
    const kleed = q => { q.el.innerHTML = WERELD.stuk(q.ruiter, L.p); };
    const toon = n => { L.toont = n; bord.innerHTML = n > 0 ? WERELD.schild(n, L.p) : ''; };
    const tik = n => { toon(n); L.schild.s = 1.3; tween(L.schild, { s: 1, duration: D(.25), ease: 'power2.out' }); };
    /* iedereen naar zijn plek in de rij; paarden staan vooraan in de lijst */
    const schik = (duur = .3, na = 0) => {
      const P = WERELD.rij(L.st.map(q => q.ruiter).sort((a, b) => b - a), f), [sx, sy] = WERELD.schildPlek(P), vrij = L.st;
      /* elke plek krijgt het stuk dat er het dichtst bij staat, zodat er zo min mogelijk gelopen wordt */
      L.st = P.map(p => { let k = -1, b = 1e9; vrij.forEach((q, i) => { const d = q.plek ? Math.hypot(q.plek.x - p.x, q.plek.y - p.y) : 999; if (q.ruiter === p.ruiter && d < b) { b = d; k = i; } }); return vrij.splice(k, 1)[0]; });
      L.st.forEach((q, i) => { q.plek = P[i]; vak.appendChild(q.el); if (q.loopt) return; const v = { x: P[i].x, y: P[i].y, m: P[i].m };
        if (!duur) Object.assign(q.s, v); else tween(q.s, Object.assign(v, { duration: D(duur), delay: D(na), ease: 'power2.inOut', overwrite: 'auto' })); });
      if (!duur) Object.assign(L.schild, { x: sx, y: sy }); else tween(L.schild, { x: sx, y: sy, duration: D(duur), delay: D(na), ease: 'power2.inOut', overwrite: 'auto' });
    };
    const abs = q => [gsap.getProperty(g, 'x') + q.s.x + q.s.dx, gsap.getProperty(g, 'y') + q.s.y + q.s.dy];
    /* vier losse stukken worden een paard */
    const paarden = () => {
      const los = L.st.filter(q => !q.ruiter && !q.loopt); if (los.length < 4) return false;
      const vier = los.slice(0, 4), r = nieuw(1, { a: 0 }); L.st = L.st.filter(q => !vier.includes(q)); L.st.push(r); schik(.26); Object.assign(r.s, r.plek);
      tween(r.s, { duration: D(.01), x: r.plek.x, y: r.plek.y, m: r.plek.m, overwrite: true });
      vier.forEach(q => { gsap.killTweensOf(q.s); tween(q.s, { x: r.plek.x, y: r.plek.y, z: 22, duration: D(.26), ease: 'power2.in', onComplete: () => q.el.remove() }); wezen.add(q); });
      straks(D(.26), () => { r.s.a = 1; /* het paard draait open als een kaart */ r.s.sx = -.9; tween(r.s, { sx: 1, duration: D(.36), ease: 'power2.out', onComplete: () => { r.land = nu(); } }); vier.forEach(q => wezen.delete(q)); stofje(abs(r), 7, .8); if (!paarden()) return; });
      return true;
    };
    /* stukken die niet meer meetellen maar nog in beeld zijn: ze vallen om of springen samen */
    const wezen = new Set();
    const stofje = (P, n = 4, k = .5) => SC.wolkjes(P, n, '#f0e4c4', k);
    const geland = (q, n) => { q.loopt = false; q.land = nu(); Object.assign(q.s, { z: 0, r: 0 }); tik(L.toont + n); stofje(abs(q), 4, .55); };

    L.voeg = (lijst, hoe) => {
      if (!lijst.length) return; const leeg = !L.st.length, ps = lijst.map(l => { const q = nieuw(l.ruiter, { a: 0 }); q.loopt = true; q.van = l.van; q.telt = l.ruiter ? 4 : 1; return q; });
      L.st.push(...ps); L.doel += ps.reduce((a, q) => a + q.telt, 0); schik(leeg ? 0 : .3);
      const stap = Math.min(hoe === 'loop' ? .15 : .16, .7 / ps.length); let eind = 0;
      ps.forEach((q, i) => {
        const P = q.plek; Object.assign(q.s, { x: P.x, y: P.y, m: P.m });
        if (hoe === 'val') {
          const t0 = (leeg ? 0 : .22) + i * stap; eind = Math.max(eind, t0 + .32); q.s.z = 190;
          tween(q.s, { a: 1, duration: D(.08), delay: D(t0) }); tween(q.s, { z: 0, duration: D(.32), delay: D(t0), ease: 'power2.in' });
          straks(D(t0 + .32), () => { geland(q, q.telt); tween(q.s, { z: 7, duration: D(.09), yoyo: true, repeat: 1, ease: 'power1.out' }); });
        } else if (hoe === 'loop') {
          /* in de pas: waggelend van de ene rand van de voet op de andere, langs een boog, van waar het stuk stond tot zijn eigen plek */
          const A = [q.van[0] - gsap.getProperty(g, 'x'), q.van[1] - gsap.getProperty(g, 'y')], af = Math.hypot(P.x - A[0], P.y - A[1]), T = Math.max(.75, Math.min(1.35, af / 230)), n = Math.max(4, Math.round(af / 30)), t0 = i * stap, o = { u: 0 };
          eind = Math.max(eind, t0 + T); Object.assign(q.s, { x: A[0], y: A[1], a: 1, m: 1 }); const kijk = P.x < A[0] - 20 ? -1 : 1 /* naar links draait hij zich om, en bij aankomst weer terug */; let vorig = 0;
          tween(o, { u: 1, duration: D(T), delay: D(t0), ease: 'sine.inOut', onUpdate: () => {
            const u = o.u, w = 1 - u, Z = q.plek, mx = (A[0] + Z.x) / 2 + (Z.y - A[1]) * .12, my = (A[1] + Z.y) / 2 - (Z.x - A[0]) * .12, s = u * n, b = u < 1 ? Math.abs(Math.sin(s * Math.PI)) : 0, voet = Math.floor(s);
            q.s.x = w * w * A[0] + 2 * w * u * mx + u * u * Z.x; q.s.y = w * w * A[1] + 2 * w * u * my + u * u * Z.y; q.s.m = 1 + (Z.m - 1) * u;
            q.s.z = b * (q.ruiter ? 7 : 4); q.s.r = (voet % 2 ? 1 : -1) * (q.ruiter ? .13 : .19) * b; q.s.sx = kijk > 0 ? 1 : Math.cos(Math.PI * (Math.min(1, u / .1) - Math.max(0, (u - .9) / .1)));
            if (voet > vorig && u < .98) { vorig = voet; if (voet % 2 && ps.length < 7) stofje([abs(q)[0], abs(q)[1] + 3], 2, .32); }
          } });
          straks(D(t0 + T), () => geland(q, q.telt));
        } else { q.s.a = 1; q.loopt = false; if (hoe !== 'stil') { q.land = nu(); stofje(abs(q), 4, .6); } }
      });
      if (hoe === 'val' || hoe === 'loop') straks(D(eind + .2), paarden); else { tik(L.doel); if (hoe === 'stil') L.schild.s = 1; else straks(D(.3), paarden); }
    };

    L.haal = (k, hoe) => {
      k = Math.min(k, L.doel); const weg = [];
      while (k > 0) {
        const los = L.st.filter(q => !q.ruiter), paard = L.st.filter(q => q.ruiter);
        if (k >= 4 && paard.length) { const q = paard.at(-1); L.st.splice(L.st.indexOf(q), 1); weg.push(q); k -= 4; L.doel -= 4; }
        else if (los.length >= k || !paard.length) { los.slice(-k).forEach(q => { L.st.splice(L.st.indexOf(q), 1); weg.push(q); L.doel--; }); k = 0; }
        else { /* het paard springt uiteen in vier losse stukken */
          const q = paard.at(-1), i0 = L.st.indexOf(q); L.st.splice(i0, 1); q.el.remove();
          for (let i = 0; i < 4; i++) { const s = nieuw(0, { x: q.s.x + (i - 1.5) * 14, y: q.s.y, m: q.s.m }); L.st.push(s); tween(s.s, { z: 14, duration: D(.15), yoyo: true, repeat: 1, ease: 'power1.out' }); }
          stofje(abs(q), 6, .7);
        }
      }
      const uit = weg.map(q => ({ ruiter: q.ruiter, van: abs(q) }));
      if (hoe === 'val') weg.forEach((q, i) => {
        gsap.killTweensOf(q.s); wezen.add(q); const kant = q.s.x > 2 ? 1 : q.s.x < -2 ? -1 : i % 2 ? -1 : 1, w = D(i * Math.min(.1, .4 / weg.length));
        /* een tik, even op de achterrand van zijn voet, en dan plat achterover op tafel */
        q.s.wit = 1; Object.assign(q.s, { z: 0, r: 0, sx: 1 }); tween(q.s, { wit: 0, duration: D(.16), delay: w });
        tween(q.s, { r: .2 * kant, duration: D(.4), delay: w, ease: 'power2.out' }); tween(q.s, { sy: PLAT, duration: D(.46), delay: w + D(.06), ease: 'bounce.out' });
        tween(q.s, { x: q.s.x + 9 * kant, y: q.s.y - 5, duration: D(.4), delay: w, ease: 'power2.out' });
        straks(w + D(.22), () => stofje([abs(q)[0] + 10 * kant, abs(q)[1] - 8], 5, .7));
        tween(q.s, { a: 0, duration: D(.25), delay: w + D(.6), onComplete: () => { q.el.remove(); wezen.delete(q); } });
      }); else weg.forEach(q => { gsap.killTweensOf(q.s); q.el.remove(); });
      if (L.doel > 0) tik(L.doel); else toon(0);
      if (L.st.length) schik(.3, hoe === 'val' ? .5 : 0);
      return uit;
    };
    /* van eigenaar wisselen kan alleen als er niemand staat */
    L.kleur = q => { L.p = q; };
    L.weg = () => { levend.delete(L); tw.forEach(t => t.kill()); g.remove(); };
    L.teken = () => {
      const t = nu(); let mx = 0, my = 0, k = 0;
      const zet = q => { const s = q.s, v = inveer(t - q.land); q.el.setAttribute('transform', `translate(${(s.x + s.dx).toFixed(2)} ${(s.y + s.dy).toFixed(2)}) scale(${s.m.toFixed(3)})`); pas(q.el, { z: s.z, r: s.r + (v ? v.r : 0), sx: s.sx, sy: s.sy }, q.ruiter); q.el.setAttribute('opacity', s.a.toFixed(3)); if (s.wit !== undefined) q.el.style.filter = s.wit > .02 ? `brightness(${(1 + s.wit * 1.6).toFixed(2)})` : ''; };
      L.st.forEach(q => { zet(q); mx += q.s.dx; my += q.s.dy; k++; }); wezen.forEach(zet);
      if (!L.volg || !k) mx = my = 0; else { mx /= k; my /= k; }
      bord.setAttribute('transform', `translate(${(L.schild.x + mx).toFixed(2)} ${(L.schild.y + my).toFixed(2)}) scale(${L.schild.s.toFixed(3)})`);
    };
    /* een beweging van alle stukken samen: f(q, i, tween) */
    L.elk = f => L.st.forEach((q, i) => f(q, i, tween)); L.straks = straks; L.stof = stofje; L.abs = abs; L.geland = q => { q.land = nu(); };
    for (let i = 0; i < Math.floor(n / 4); i++) L.st.push(nieuw(1)); for (let i = 0; i < n % 4; i++) L.st.push(nieuw(0));
    L.doel = n; toon(n); schik(0); levend.add(L); L.teken(); return L;
  };
  if (typeof gsap !== 'undefined') gsap.ticker.add(() => levend.forEach(L => L.teken()));

  /* de stormloop slaat in: iedereen in een getekend leger deinst terug en komt weer recht. kant = de richting van de klap */
  const schrik = (el, kant) => {
    if (!el) return; const st = [...el.querySelectorAll('.w-stuk')], t0 = nu(), o = { t: 0 };
    gsap.to(o, { t: 1, duration: D(.8), ease: 'none', onUpdate: () => { const k = (nu() - t0) * snel; st.forEach((s, i) => { const v = k - i * .02, a = v < 0 ? 0 : Math.min(1, v * 20) * Math.exp(-v * 4.5); pas(s, { dx: kant[0] * 16 * a, dy: kant[1] * 8 * a, r: (kant[0] < 0 ? -1 : 1) * .42 * a * Math.cos(v * 17), z: v > 0 && v < .25 ? 8 * Math.sin(v / .25 * Math.PI) : 0 }, s.dataset.r === '1'); }); }, onComplete: () => st.forEach(s => pas(s, null)) });
  };
  /* iedereen springt op en waggelt na: u = tijd. Werkt op het getekende leger van gebied f, of op L als de regie daar een los leger heeft staan */
  const SPRONG = .55, hoog = u => u < .32 ? 46 * Math.sin(u / .32 * Math.PI) : u < .5 ? 15 * Math.sin((u - .32) / .18 * Math.PI) : 0;
  const spring = (f, u, L) => {
    const klaar = u <= 0 || u >= SPRONG, h = klaar ? null : { z: hoog(u), ...inveer(u - .32, .5) };
    if (L) L.st.forEach(q => { q.s.z = h ? h.z : 0; }); else { const e = document.getElementById('w-leger-' + f); if (e) e.querySelectorAll('.w-stuk').forEach(s => pas(s, h, s.dataset.r === '1')); }
  };
  return { maak, pas, inveer, PLAT, schrik, spring, SPRONG, D, tempo: s => { snel = s || 1; }, /* hoe lang er nog iets beweegt; net onder nul kan er in dit beeld nog iets landen */
    rest: () => { let r = -9; levend.forEach(L => { r = Math.max(r, L.tot - nu()); }); return r; } };
})();
