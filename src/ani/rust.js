/* RUST · wat legers doen als er niets gebeurt (Q koos deze zeven op 28-12; een rondje lopen en glans wilde Q niet)
   Om de twee à drie tellen (Q, 28-12 21:04 UTC: anderhalf keer zo vaak) doet één leger iets, de rest staat stil. Elke beweging is een functie van de tijd u en geeft per stuk
   een houding (zie LEGER.pas). Wordt het bord tussendoor opnieuw getekend, dan gaat de beweging gewoon verder op de nieuwe
   tekening. Alleen de stukken bewegen, nooit de groep eromheen: daar staat de plek op het bord in. */
const RUST = (() => {
  const kl = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a))), io = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, uit = t => 1 - (1 - t) ** 3, bult = t => Math.sin(t * Math.PI);
  const stuit = gsap.parseEase('bounce.out');
  /* de stukken zijn stijf karton: ze waggelen, draaien plat om en klappen achterover, ze rekken niet (zie LEGER) */
  /* f(u, i, w, P): u = tijd, i = welk stuk, w = het stuk dat het doet, P = alle plekken in de rij */
  const DOE = {
    wiebel: { d: 1.1, f: (u, i, w) => i === w ? { r: Math.sin(u * 17) * .2 * Math.exp(-u * 3.2) * kl(u, 0, .05) } : null },
    steiger: { d: 1.5, wie: P => P.flatMap((q, i) => q.ruiter ? [i] : []), f: (u, i, w) => i === w ? { r: -.42 * uit(kl(u, 0, .28)) * (1 - kl(u, .62, .82) ** 3), z: 7 * bult(kl(u, 0, .82)), ...LEGER.inveer(u - .82, .7) } : null },
    omkijk: { d: 1.7, f: (u, i, w) => i === w ? { sx: Math.cos(Math.PI * (io(kl(u, 0, .22)) - io(kl(u, 1.35, 1.57)))), z: 4 * (bult(kl(u, 0, .22)) + bult(kl(u, 1.35, 1.57))) } : null },
    golf: { d: 2, wie: P => P.length > 1 && P.length < 9 ? [0] : [], f: (u, i) => ({ z: 15 * bult(kl(u, i * .12, i * .12 + .3)), ...LEGER.inveer(u - i * .12 - .3, .6) }) },
    ruil: { d: 1.2, wie: P => P.flatMap((q, i) => P[i + 1] && !q.ruiter && !P[i + 1].ruiter && P[i + 1].y === q.y ? [i] : []), f: (u, i, w, P) => { if (i !== w && i !== w + 1) return null; const q = io(kl(u, 0, .5)), d = (P[w + 1].x - P[w].x) / P[w].m;
      /* de twee zijn gelijk, dus op het eind staan ze zonder dat je het ziet weer op hun eigen plek */
      if (u > .5) return LEGER.inveer(u - .5, i === w + 1 ? .8 : 0); return i === w ? { dx: d * q, z: 40 * bult(q) } : { dx: -d * q, z: 3 * Math.abs(Math.sin(q * Math.PI * 2)) }; } },
    val: { d: 2.6, wie: P => P.length > 1 && !P[0].ruiter ? [0] : [], f: (u, i, w) => i === w ? { sy: 1 - (1 - LEGER.PLAT) * (u < 1.7 ? stuit(kl(u, .1, .6)) : 1 - uit(kl(u, 1.7, 2.05))), z: 6 * bult(kl(u, 1.7, 2.05)), ...LEGER.inveer(u - 2.05, .5) } : i === w + 1 ? { r: -.14 * bult(kl(u, 1.45, 1.75)), z: 4 * bult(kl(u, 1.45, 1.75)) } : null },
  };
  /* loeren: twee vijanden aan weerszijden van een grens stappen naar elkaar toe, wiebelen dreigend en gaan terug */
  const LOER = 3, loer = (u, i, k, r) => { const s = k * .5, a = uit(kl(u, s, s + .3)) - io(kl(u, 2.1 + k * .2, 2.6 + k * .2)); return { dx: r[0] * 14 * a, dy: r[1] * 14 * a, z: (k ? 9 : 5) * bult(kl(u, s + i * .04, s + .3 + i * .04)), r: .11 * a * Math.sin(kl(u, .9 + i * .1 + k * .3, 1.5 + i * .1 + k * .3) * Math.PI * 4) }; };

  const stukken = f => { const e = document.getElementById('w-leger-' + f); return e ? [...e.querySelectorAll('.w-stuk')] : []; };
  const mag = () => ANI.aan() && !ANI.RM && !(typeof REGIE !== 'undefined' && REGIE.bezig) && typeof S !== 'undefined' && S && !S.g && !S.einde && document.getElementById('w-dyn');
  const kies = l => l[Math.random() * l.length | 0];
  let laatst = -1;
  /* speel een beweging op één of twee legers. Verandert het leger intussen, dan houdt hij op */
  const speel = (velden, d, f) => {
    const n = velden.map(v => S.a[v]), van = velden.map(v => S.o[v]), o = { u: 0 };
    const t = gsap.to(o, { u: d, duration: d / 1.15 /* Q, 28-12 18:58 UTC: iets vlugger */, ease: 'none', onUpdate: () => {
      const goed = typeof S !== 'undefined' && S && velden.every((v, k) => S.a[v] === n[k] && S.o[v] === van[k] && !WERELD.isWeg('leger', v));
      velden.forEach((v, k) => stukken(v).forEach((s, i) => LEGER.pas(s, goed ? f(o.u, i, k) : null, s.dataset.r === '1')));
      if (!goed) t.kill();
    }, onComplete: () => velden.forEach(v => stukken(v).forEach(s => LEGER.pas(s, null))) });
    return t;
  };
  const doe = (naam, veld) => {
    if (naam === 'loer') { const b = kies(T[veld].n.filter(b => S.a[b] > 0 && S.o[b] !== S.o[veld])); if (b === undefined) return null;
      const p = BORD.plek(veld), q = BORD.plek(b), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, r = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; /* wie dan op de voet van een gebouw zou stappen, wiebelt op zijn plek */
      const kan = [veld, b].map((v, k) => WERELD.rij(WERELD.stuks(S.a[v]), v).map(s => { const m = BORD.plek(v), z = (k ? -14 : 14) * s.m; return OMWEG.vrij([m[0] + s.x + r[0] * z, m[1] + s.y + r[1] * z]); }));
      return speel([veld, b], LOER, (u, i, k) => loer(u, i, k, !(kan[k] || [])[i] ? [0, 0] : k ? [-r[0], -r[1]] : r)); }
    const m = DOE[naam], P = WERELD.rij(WERELD.stuks(S.a[veld]), veld), wie = m.wie ? m.wie(P) : P.map((_, i) => i); if (!wie.length) return null;
    const [mx, my] = BORD.plek(veld), w = kies(naam === 'ruil' ? wie.filter(i => OMWEG.pad([mx + P[i].x, my + P[i].y], [mx + P[i + 1].x, my + P[i + 1].y]).recht) : wie); if (w === undefined) return null; return speel([veld], m.d, (u, i) => m.f(u, i, w, P));
  };
  const beurt = () => {
    gsap.delayedCall(2 + Math.random(), beurt); if (!mag()) return;
    const velden = S.a.flatMap((n, f) => n > 0 && f !== laatst && !WERELD.isWeg('leger', f) ? [f] : []); if (!velden.length) return;
    if (Math.random() < .3 && [...velden].sort(() => Math.random() - .5).some(POPPEN.rust)) return; /* iets met karakter: slapen, een praatje, trillen */
    const f = kies(velden), namen = [...Object.keys(DOE), 'loer'].sort(() => Math.random() - .5); laatst = f;
    namen.some(n => doe(n, f));
  };
  if (typeof addEventListener === 'function') addEventListener('load', () => gsap.delayedCall(4, beurt));
  return { doe, namen: [...Object.keys(DOE), 'loer'] };
})();
