/* DE STUKJES · wat de poppetjes doen (zie poppen.js). Allemaal goedgekeurd door Q in het animatielab, 28-12 (codes ac-...).
   rust(q)   mag dit bij dit leger als er niets gebeurt? Geeft de velden die meespelen, of niets
   speel(q)  ik = de poppetjes van het eerste veld, hij = die van het tweede, allebei van links naar rechts; kant = welke kant de ander op is */
(() => {
  const D = POPPEN.STUKJE, hoeve = f => STAAN.GEBOUW.find(g => g.soort === 'hoeve' && g.f === f);

  /* ac-klim · op de vesting klimmen bij een aanval. Hij staat achter de kantelen, dus die worden er nog eens overheen getekend (maten van assets/stad/vesting.webp) */
  const KANT = [[190, 325], [232, 325], [232, 345], [247, 345], [247, 308], [293, 308], [293, 335], [312, 335], [312, 302], [357, 302], [357, 335], [378, 335], [378, 310], [425, 310], [425, 345], [440, 345], [440, 325], [475, 325], [475, 480], [190, 480]];
  D.klimmen = { speel: async ({ f, ik: [h], pauze, doe, sp, leeft }) => {
    const j = S.c[f].indexOf('vest'), [sx, sy] = WERELD_VELD[f].sl[j], b = sy + 14, p = S.o[f], M = STAAN.STAD, u = M.b / 660, g = S.g, kant = g ? Math.sign(WERELD.legerPlek(g.van)[0] - sx) || 1 : 1;
    /* op de toren staat hij voor de stad en achter de kantelen */ const muur = DIEPTE.maak(`<clipPath id="kar-kant"><polygon points="${KANT.map(([x, y]) => `${(x * u - M.x).toFixed(1)},${(y * u - M.y).toFixed(1)}`).join(' ')}"/></clipPath><g clip-path="url(#kar-kant)">${WERELD.stad('vest')}</g>`, sy + .2, sx, b), toon = a => muur.setAttribute('opacity', a); toon(0); sp.ruim.push(() => muur.remove());
    h.hop(18); await pauze(480); await doe(h.loop(sx, b + 5)); h.kijk(kant); h.o.op = sy + .1;
    await doe(h.sprong({ x: sx, y: b - 57, m: .82 }, 22, .6)); await pauze(220); gsap.delayedCall(.29, () => leeft() && toon(1)); await doe(h.sprong({ x: sx, y: b - 84, m: .74 }, 26, .55));
    /* zolang er gevochten wordt kijkt hij uit over de aanvallers, en af en toe springt hij op */
    h.knik(0, .1); let n = 0; do { await pauze(700); if (n % 4 === 1) h.hop(12, 0, 3); if (n % 4 === 2) { h.kijk(-kant); h.kijk(kant, .6); } n++; } while (S.g && S.g.naar === f || REGIE.bezig || n < 4);
    if (S.o[f] !== p) { await doe(h.naar({ a: 0 }, .3)); return; }
    h.hop(14, 0, 3); await pauze(1250); toon(0); await doe(h.sprong({ x: sx, y: b + 7, m: 1 }, 30, .65)); h.o.op = null; await doe(h.thuisloop()); h.kijk(1); await pauze(260);
  } };

  /* ac-schuur · er dommelt er een tegen de schuur, tot de ander hem wakker maakt */
  D.slapen = { rust: q => q.stuks >= 2 && q.stuks <= 4 && hoeve(q.f) && [q.f], speel: async ({ f, A, ik, pauze, doe, to }) => {
    const h = hoeve(f), k = A[0] > h.x ? 1 : -1, l = [...ik].sort((p, q) => Math.abs(p.o.x - h.x) - Math.abs(q.o.x - h.x)), [a, b] = l, x = h.x + k * ((h.huis || h.rx) + 8), y = h.y + (h.huis ? 12 : 7);
    await doe(Promise.all([a.loop(x, y, 0, -k), b.loop(x + k * 34, y + 8, .2, -k)])); a.kijk(k); await pauze(280); a.naar({ r: -.3 * k }, .6); await pauze(700); const z = to(a.o, { r: -.35 * k, duration: 1, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    b.knik(.9, -.1 * k); await pauze(5200); b.hop(12, 0, 2); await pauze(800); b.naar({ x: b.o.x - k * 9 }, .3); await pauze(320); z.kill(); a.naar({ r: 0 }, .13); a.hop(26); await pauze(420); a.kijk(-k); a.kijk(k, .4); await pauze(1100); await doe(Promise.all([a.thuisloop(), b.thuisloop(.15)])); a.kijk(1); b.kijk(1); await pauze(280);
  } };

  /* ac-praatje · twee kletsen, de derde kijkt om en dan is er opeens niets */
  D.praatje = { rust: q => q.stuks >= 3 && q.stuks <= 4 && [q.f], speel: async ({ ik: [a, b, c], pauze }) => {
    a.kijk(1); b.kijk(-1); await pauze(500); a.knik(); a.knik(.45); b.knik(1.1, -.13); a.knik(1.7); b.hop(7, 2.2, 2); a.hop(6, 2.35, 2); await pauze(3000); c.kijk(-1); await pauze(700); b.kijk(1); await pauze(700); c.kijk(1); await pauze(500); b.kijk(-1); a.knik(.4); b.knik(.9, -.11); await pauze(1600); b.kijk(1); await pauze(300);
  } };

  /* ac-domino-2 · een pesterijtje: drie staan op een rij en de vierde geeft een duw. Ze vallen om, staan op, draaien zich om en zijn boos */
  D.domino = { rust: q => q.stuks === 4 && q.n === 4 && [q.f], speel: async ({ f, A: [x, y], ik, pauze, doe, to }) => {
    const pest = ik[3], rij = ik.slice(0, 3), P = i => OMWEG.opzij([x - 52 + i * 31, y + 10]);
    await doe(Promise.all([...rij.map((q, i) => q.loop(...P(i), i * .06, -1)), pest.loop(x + 52, y + 10, .1, -1)])); pest.kijk(1); await pauze(330); pest.kijk(-1); await pauze(380);
    await doe(pest.naar({ r: .22 }, .16)); pest.naar({ r: -.26, x: pest.o.x - 9 }, .08, 'power2.in'); await pauze(80);
    [2, 1, 0].forEach((k, i) => rij[k].naar({ r: -1.32 }, .3, 'power2.in', i * .1)); pest.naar({ r: 0, x: pest.o.x + 9 }, .2, 'sine.out', .1); await pauze(720); pest.hop(12, 0, 3); await pauze(850);
    rij.forEach((q, i) => q.naar({ r: 0 }, .32, 'back.out(1.6)', i * .1)); await pauze(560); rij.forEach((q, i) => q.kijk(1, i * .05)); pest.kijk(-1); await pauze(300);
    for (let k = 0; k < 6; k++) { rij[2 - k % 3].hap(1); if (k === 1) { pest.naar({ r: .16 }, .15); pest.loop(...OMWEG.opzij([pest.o.x + 24, pest.o.y]), .1, -1); } await pauze(150); }
    rij.forEach(q => { q.o.t = .05; }); await pauze(500); rij.forEach(q => { q.o.t = 0; }); pest.o.r = 0; pest.kijk(1); await doe(Promise.all(ik.map((q, i) => q.thuisloop(.25 + i * .08)))); ik.forEach(q => q.kijk(1)); await pauze(280);
  } };

  /* ac-tril · alleen tegenover een overmacht */
  D.trillen = { rust: q => { if (q.stuks !== 1 || q.n > 1 || q.p < 0) return null; const b = q.buren.filter(b => S.o[b] !== q.p && S.o[b] >= 0 && S.a[b] >= 5).sort((a, c) => S.a[c] - S.a[a])[0]; return b !== undefined && [q.f, b]; }, speel: async ({ ik: [a], kant, pauze, doe, to }) => {
    a.kijk(kant); await pauze(500); a.hop(12); to(a.o, { t: .06, duration: .5, delay: .4 }); await pauze(1500); a.o.t = .05; const [x, y] = OMWEG.opzij([a.o.x - kant * 24, a.o.y]); await doe(a.loop(x, y, 0, kant)); a.kijk(-kant); a.kijk(kant, .9); a.kijk(-kant, 1.7); a.kijk(kant, 2.3); await pauze(3000); to(a.o, { t: 0, duration: .4 }); await doe(a.thuisloop()); a.kijk(1); await pauze(280);
  } };

  /* ac-ongeduld · het is jouw beurt en het duurt lang */
  D.ongeduld = { speel: async ({ ik, pauze, doe, to }) => {
    const v = ik.at(-1), tik = to(v.o, { r: .09, duration: .17, yoyo: true, repeat: 15 }); await pauze(1500); ik[0].kijk(-1); ik[0].kijk(1, .8); await pauze(1300); tik.kill(); v.naar({ r: 0 }, .1); const [x, y] = OMWEG.opzij([v.o.x + 4, v.o.y + 20]); await doe(v.loop(x, y, 0, 1)); v.hop(19, 0, 3); await pauze(1500); await doe(v.naar({ r: .3 }, .5)); await pauze(900); v.naar({ r: 0 }, .3); await pauze(350); await doe(v.thuisloop()); v.kijk(1); await pauze(280);
  } };

  /* ac-afscheid · wie achterblijft springt de rest na, en de laatste draait zich nog even om */
  D.afscheid = { speel: async ({ ik, hij, kant, pauze }) => {
    const a = kant > 0 ? ik.at(-1) : ik[0], l = kant > 0 ? hij[0] : hij.at(-1); a.kijk(kant); a.hop(10, .2, 3); await pauze(1100); l.kijk(-kant); l.hop(9, .35, 2); await pauze(1300); l.kijk(1); a.naar({ r: -.1 * kant }, .7, 'sine.inOut', .3); await pauze(1500); a.naar({ r: 0 }, .3); a.kijk(1); await pauze(320);
  } };

  /* de twee die het dichtst bij elkaar staan lopen naar de grens */
  const naarGrens = async q => { const { ik, hij, A, B, kant, doe } = q, a = kant > 0 ? ik.at(-1) : ik[0], b = kant > 0 ? hij[0] : hij.at(-1), [x, y] = OMWEG.opzij([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]); await doe(Promise.all([a.loop(x - kant * 25, y, 0, kant), b.loop(x + kant * 25, y, .2, -kant)])); return [a, b]; };
  const terug = async ({ doe, pauze }, ...l) => { await doe(Promise.all(l.map((q, i) => q.thuisloop(i * .1)))); l.forEach(q => q.kijk(1)); await pauze(280); };

  /* ac-deal · buigen bij een deal */
  D.buigen = { speel: async q => { const [a, b] = await naarGrens(q), { kant: k, pauze } = q; await pauze(350); a.buig(k); b.buig(-k, .15); await pauze(1900); a.hop(9); b.hop(9, .1); await pauze(600); await terug(q, a, b); } };

  /* ac-verraad-2 · ruzie: fel om de beurt naar voren, steeds sneller, dan een duw. ik = wie verraden is */
  D.ruzie = { speel: async q => { const [a, b] = await naarGrens(q), { kant: k, pauze, doe, ik, hij } = q, rest = [...ik.filter(p => p !== a).map(p => [p, k]), ...hij.filter(p => p !== b).map(p => [p, -k])]; await pauze(250);
    b.hap(-k); await pauze(240); b.hap(-k); await pauze(300); a.hap(k); await pauze(220); a.hap(k); await pauze(280); rest.forEach(([p, r]) => p.kijk(r));
    for (let i = 0; i < 6; i++) { i % 2 ? a.hap(k) : b.hap(-k); if (i % 2) rest.forEach(([p], j) => p.hop(6, j * .04)); await pauze(150); }
    a.o.t = b.o.t = .07; rest.forEach(([p]) => { p.o.t = .04; }); a.naar({ r: .2 * k }, .12); b.naar({ r: -.2 * k }, .12); await pauze(650); a.o.t = b.o.t = 0; rest.forEach(([p]) => { p.o.t = 0; });
    b.naar({ r: -.42 * k, x: b.o.x - k * 14 }, .09, 'power3.in'); await pauze(90); a.naar({ r: -.22 * k }, .2); a.naar({ sy: .3 }, .4, 'bounce.out', .05); await pauze(420); b.naar({ r: 0 }, .15); await doe(a.naar({ sy: 1, r: 0 }, .2, 'back.out(2)'));
    b.hop(16); b.kijk(k); await pauze(160); const weg = b.thuisloop(); a.sprong({ x: a.o.x + k * 26 }, 14, .26); await pauze(280); a.hop(9, 0, 4); await pauze(1250); await doe(weg); await terug(q, a); [...rest.map(r => r[0]), b].forEach(p => p.kijk(1)); await pauze(280); } };
})();
