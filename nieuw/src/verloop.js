/* VERLOOP · laat zien wat er tussen twee standen gebeurde. Na elk antwoord roept scherm.js VERLOOP.na(verder): dit vergelijkt wat er op het bord stond
   met de nieuwe stand S, speelt de scènes die daarbij horen en roept dan verder() aan. De regels weten hier niets van, en de stand verandert er nooit door.
   Komt er tussendoor iets nieuws (een bericht in een kamer, een tik om door te gaan), dan stopt alles meteen en staat het bord goed.
   De scènes zelf zijn ANI-scènes die met n- beginnen; ze krijgen e en geven een tijdlijn terug. */
const VERLOOP = (() => {
  const STOP = {}, NS = 'http://www.w3.org/2000/svg', D = s => LEGER.D(s), over = () => $('l-over'), stuk = (a, n) => document.querySelector(`#l-stuk [data-${a}="${n}"]`);
  let beurt = 0, kaartVan = null, toen = null, zichtbaar = null, sloeg = false;
  const foto = () => JSON.parse(JSON.stringify({ o: S.o, a: S.a, st: S.st, muur: S.muur, g: S.g, rd: S.rd, up: S.up, klein: S.klein }));
  const groep = (h, x = 0, y = 0) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = h; over().append(g); gsap.set(g, { x, y }); return g; };
  /* laat een stand op het bord zien die tussen toen en nu in ligt */
  const beeld = V => { zichtbaar = { ...S, loopt: null, knal: null, valt: null, g: null, ...V }; BEELD.teken(zichtbaar); };

  /* een getekend stofwolkje links en rechts van waar iets neerkomt, zoals op het grote slagveld */
  const wolk = [[-15, 0, 12], [0, -8, 16], [17, -2, 12], [30, 3, 7]].map(([x, y, r]) => [`<circle cx="${x}" cy="${y}" r="${r + 4}" fill="#18121e"/>`, `<circle cx="${x}" cy="${y}" r="${r}" fill="#e9ddbd"/>`]), WOLK = wolk.map(x => x[0]).join('') + wolk.map(x => x[1]).join('');
  const stof = (x, y, m = .8) => { for (const k of [-1, 1]) { const g = groep(WOLK, x + k * 30 * m, y); gsap.timeline({ onComplete: () => g.remove() }).fromTo(g, { scaleX: .4 * m * k, scaleY: .4 * m }, { scaleX: m * k, scaleY: m, x: x + k * 52 * m, duration: D(.16), ease: 'power1.out' }).to(g, { scaleX: .05 * k, scaleY: .05, x: x + k * 78 * m, y: y - 14 * m, duration: D(.32), ease: 'power1.in' }); } };
  /* een stuk dat neerkomt waggelt na op zijn voet: het is stijf karton */
  const waggel = l => gsap.fromTo(l, { rotation: i => i % 2 ? -7 : 7 }, { rotation: 0, transformOrigin: '50% 100%', duration: D(.5), ease: 'elastic.out(1.1,.35)' });

  /* ---------- de scènes ---------- */
  /* n legers van p springen van plek naar plek; punten = [[x, y, tunnel]] */
  ANI.scene('n-loop', { titel: 'Legers lopen over het bord', code: 'n-loop', versies: { A({ p, n, punten }) {
    const tl = gsap.timeline(), g = groep(BEELD.leger('w', p, n, [0, 0]), ...punten[0]), s = [...g.querySelectorAll('.s')];
    punten.slice(1).forEach(([x, y, tunnel], i) => { const [vx, vy] = punten[i], l = Math.hypot(x - vx, y - vy), d = D(tunnel ? .3 : Math.min(.8, .24 + l / 700)), t0 = tl.duration(), hup = tunnel ? 1 : Math.max(1, Math.round(l / 130));
      if (tunnel) { tl.to(g, { scale: .05, duration: d / 2, ease: 'power2.in' }, t0).set(g, { x, y }).to(g, { scale: 1, duration: d / 2, ease: 'back.out(1.4)' }); return; } /* de ene mijn in, de andere uit */
      tl.to(g, { x, y, duration: d, ease: 'power1.inOut' }, t0); s.forEach((q, j) => tl.fromTo(q, { y: 0 }, { y: -34, duration: d / hup / 2, repeat: hup * 2 - 1, yoyo: true, ease: 'power1.out', immediateRender: false }, t0 + j * D(.02)).fromTo(q, { rotation: -6 }, { rotation: 6, transformOrigin: '50% 100%', duration: d / hup / 2, repeat: hup * 2 - 1, yoyo: true, ease: 'sine.inOut', immediateRender: false }, t0 + j * D(.02))); });
    return tl.call(() => { const [x, y] = punten.at(-1); stof(x, y + 14, .9); g.remove(); }); } } });
  /* een klap op het bord zelf, bij een gevecht tussen computers: de aanvallers stoten toe en wie valt tolt weg. e.raak() tekent de nieuwe aantallen */
  ANI.scene('n-klap', { titel: 'Gevecht tussen twee computers, op het bord', code: 'n-klap', versies: { A({ g, dood, raak }) {
    const tl = gsap.timeline(), a = stuk('l', 'a'), v = stuk('l', g.naar), [x, y] = T[g.naar].plek, [vx, vy] = BEELD.front(g), l = Math.hypot(x - vx, y - vy) || 1, ux = (x - vx) / l, uy = (y - vy) / l;
    if (a) tl.to(a, { x: -ux * 16, y: -uy * 16, duration: D(.14), ease: 'power1.out' }).to(a, { x: ux * 46, y: uy * 46, duration: D(.12), ease: 'power2.in' });
    tl.call(() => { dood.forEach((n, w) => { const [sx, sy] = w ? [x, y] : [vx, vy], k = w ? ux >= 0 ? 1 : -1 : ux >= 0 ? -1 : 1, p = w ? g.v : g.p; for (let i = 0; i < Math.min(4, n); i++) { const d = groep(BEELD.leger('d', p, 1, [0, 0])), q = d.querySelector('.s'); d.querySelector('.n').remove(); gsap.set(d, { x: sx, y: sy });
      gsap.timeline({ delay: D(i * .07), onComplete: () => d.remove() }).to(d, { x: sx + k * ANI.rnd(150, 250), duration: D(.7), ease: 'none' }, 0).to(d, { y: sy - ANI.rnd(90, 150), duration: D(.28), ease: 'power2.out' }, 0).to(d, { y: sy + 90, duration: D(.42), ease: 'power2.in' }, D(.28)).to(q, { rotation: k * 540, transformOrigin: '50% 50%', duration: D(.7), ease: 'none' }, 0).to(d, { opacity: 0, duration: D(.16) }, D(.54)); } }); stof((x + vx) / 2, (y + vy) / 2 + 10, .9); GELUID.speel('doden', { dA: dood[0], dV: dood[1] }); raak(); const q = stuk('l', 'a'); if (q) gsap.fromTo(q, { x: ux * 46, y: uy * 46 }, { x: 0, y: 0, duration: D(.26), ease: 'power2.out' }); const b = stuk('l', g.naar); if (b) gsap.fromTo(b, { x: ux * 14, y: uy * 14 }, { x: 0, y: 0, duration: D(.3), ease: 'elastic.out(1,.4)' }); });
    return tl.to({}, { duration: D(.55) }); } } });
  /* nieuwe legers vallen neer, met het aantal erbij */
  ANI.scene('n-erbij', { titel: 'Nieuwe legers komen neer', code: 'n-erbij', versies: { A({ f, n }) {
    const g = stuk('l', f), tl = gsap.timeline(); if (!g) return tl; const s = [...g.querySelectorAll('.s')], [x, y] = T[f].plek, l = s.slice(-Math.max(1, Math.min(s.length, n)));
    tl.from(l, { y: -150, opacity: 0, duration: D(.3), stagger: D(.05), ease: 'power2.in' }).call(() => { stof(x, y + 14, .8); waggel(l); GELUID.speel('plaats'); });
    const t = groep(`<text class="plus" text-anchor="middle">+${n}</text>`, x, y - 78); tl.fromTo(t, { opacity: 0 }, { opacity: 1, duration: D(.15) }, D(.2)).to(t, { y: y - 118, duration: D(.8), ease: 'power1.out' }, D(.2)).to(t, { opacity: 0, duration: D(.25) }, D(.85)).call(() => t.remove()); return tl; } } });
  /* een stad ploft neer op het bord */
  ANI.scene('n-bouw', { titel: 'Een barak, vesting of schutterstoren wordt gebouwd', code: 'n-bouw', versies: { A({ f, s }) {
    const g = stuk('s', `${f}-${s}`), tl = gsap.timeline(); if (!g) return tl; const [x, y] = stadPlek(f)[['boer', 'vest', 'toren'].indexOf(s)];
    return tl.from(g, { y: -130, opacity: 0, duration: D(.3), ease: 'power2.in' }).call(() => { stof(x, y + 6, .9); GELUID.speel('bouw'); }).fromTo(g, { scaleY: .72, scaleX: 1.14 }, { scaleY: 1, scaleX: 1, transformOrigin: '50% 100%', duration: D(.45), ease: 'elastic.out(1.1,.4)' }); } } });
  ANI.scene('n-muur', { titel: 'Een muur komt op de grens te staan', code: 'n-muur', versies: { A({ k }) {
    const g = document.querySelector(`#l-muur [data-m="${k}"]`), tl = gsap.timeline(); if (!g) return tl; const b = g.getBBox(); GELUID.speel('muur-zet'); return tl.from(g, { y: -70, opacity: 0, duration: D(.3), ease: 'power2.in' }).call(() => stof(b.x + b.width / 2, b.y + b.height / 2 + 8, 1)); } } });
  /* een gebied krijgt een nieuwe baas: zijn grenslijn licht op */
  ANI.scene('n-bezit', { titel: 'Een gebied krijgt een nieuwe eigenaar', code: 'n-bezit', versies: { A({ f }) { const g = document.querySelector(`#l-bezit [data-b="${f}"]`), tl = gsap.timeline(); return g ? tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: D(.14), repeat: 2, yoyo: true }) : tl; } } });
  /* Het Oordeel: het zwaard hangt even boven het gebied en valt dan. e.raak() tekent het bord zoals het erna is */
  ANI.scene('n-oordeel', { titel: 'Het Oordeel valt op een gebied', code: 'n-oordeel', versies: { A({ f, raak }) {
    const [x, y] = T[f].plek, tl = gsap.timeline(), vlak = groep(land(f, 'fill="#ff7a3a" fill-opacity=".38" stroke="#ff7a3a" stroke-width="12"')), z = groep('<image href="assets/bord/zwaard.webp" x="-44" y="-352" width="88" height="352"/>', x, y - 330); GELUID.speel('oordeel-leg');
    return tl.fromTo(vlak, { opacity: 0 }, { opacity: 1, duration: D(.25) }).from(z, { opacity: 0, y: y - 520, duration: D(.35), ease: 'power2.out' }, 0).to(z, { rotation: 2.5, duration: D(.16), repeat: 3, yoyo: true, transformOrigin: '50% 0%', ease: 'sine.inOut' }).to(z, { y: y - 420, rotation: 0, duration: D(.2), ease: 'power1.out' }).to(z, { y: y + 20, duration: D(.16), ease: 'power3.in' })
      .call(() => { GELUID.speel('oordeel-klap'); raak(); stof(x, y + 10, 1.8); stof(x, y + 34, 1.3); ANI.schud($('bord'), 11, 420); }).to(vlak, { opacity: 0, duration: D(.5) }, '+=' + D(.1)).to(z, { opacity: 0, duration: D(.4) }, '+=' + D(.35)).call(() => { z.remove(); vlak.remove(); }); } } });

  /* ---------- wat hoort er bij deze verandering ---------- */
  /* de weg van a naar b door het eigen land van p; een stap van mijn naar mijn die niet aan elkaar grenst gaat ondergronds */
  const weg = (o, p, a, b) => { const van = { [a]: -1 }, q = [a]; for (const x of q) { if (x === b) break; if (x !== a && o[x] !== p) continue; for (const n of BUREN[x]) if (!(n in van)) { van[n] = x; q.push(n); } } const l = [b]; while (b in van && van[l[0]] >= 0) l.unshift(van[l[0]]); if (l[0] !== a || l.length > 7) return [T[a].plek, T[b].plek];
    return l.flatMap((f, i) => { const v = l[i - 1]; if (!i || BORD.grens[Math.min(f, v) + ',' + Math.max(f, v)]?.length) return [T[f].plek]; return [[...(T[v].ingang || T[v].plek)], [...(T[f].ingang || T[f].plek), 1], T[f].plek]; }); };
  const speel = (naam, e) => { const tl = ANI.maak(naam, e); return tl ? tl.duration() : 0; };
  const min = (a, f, n) => { const l = [...a]; l[f] = Math.max(0, l[f] - n); return l; };
  /* alles wat er na de beweging nog bij kwam: legers, steden, muren en nieuwe eigenaars. Dit houdt niemand op */
  const tooi = (O, los) => { let n = 0; S.o.forEach((p, f) => { if (p !== O.o[f] && p >= 0) speel('n-bezit', { f }); const d = S.a[f] - O.a[f]; if (d > 0 && !los.includes(f) && p === O.o[f]) { speel('n-erbij', { f, n: d }); n = .35; } for (const s in STAD) if (S.st[f][s] > O.st[f][s]) { speel('n-bouw', { f, s }); n = .4; } });
    S.muur.forEach(([a, b]) => { if (!O.muur.some(([x, y]) => x === a && y === b)) { speel('n-muur', { k: Math.min(a, b) + ',' + Math.max(a, b) }); n = .4; } }); return n; };

  /* eerst de kaart die gespeeld werd, dan wat er opengedraaid werd */
  const kaarten = async (O, slaap) => { const k = S.speelt, kan = !ANI.RM; if (k && kan) await slaap(speel('n-kaart', { ...k, u: O.up[k.p].includes(k.c) ? 1 : 0, van: kaartVan })); if (kan) for (let p = 0; p < NP; p++) for (const c of S.up[p]) if (!O.up[p].includes(c)) await slaap(speel('n-upgrade', { p, c })); };
  const verhaal = async (O, slaap) => { if (kaartVan) await kaarten(O, slaap); const L = S.loopt, u = S.uitslag, g = O.g, los = [], x = S.g || u && u.st && u || null;
    /* een gevecht met een mens erin, groot in beeld */
    if (x && !g ? SLAG.groot(x) : g && SLAG.groot(g)) { if (S.knal >= 0 && S.knal !== null) { SLAG.weg(); beeld({ ...O }); await slaap(speel('n-oordeel', { f: S.knal, raak: () => beeld({ ...foto() }) })); if (S.g) return [S.knal]; }
      const w = x || g; if (L && L.aanval) los.push(L.van); if (!SLAG.open) beeld({ ...O, g: null, a: min(min(O.a, w.van, 999), w.naar ?? w.f, 999) }); await SLAG.speel(O, slaap); SLAG.weg(); return [w.van, w.naar ?? w.f, ...los]; }
    if (S.knal >= 0 && S.knal !== null) { beeld(O); const d = speel('n-oordeel', { f: S.knal, raak: () => beeld(foto()) }); await slaap(d); los.push(S.knal); }
    /* een gevecht tussen computers: klein, op het bord zelf */
    if (g) { const N = S.g ? [S.g.n, S.a[g.naar]] : u && u.st ? [u.n, u.over] : [S.o[g.van] === g.p ? S.a[g.van] : 0, S.a[g.naar]], dood = [Math.max(0, g.n - N[0]), Math.max(0, O.a[g.naar] - N[1])], na = { ...O, g: N[0] ? { ...g, n: N[0] } : null, a: O.a.map((n, f) => f === g.naar ? N[1] : n) };
      if (dood[0] + dood[1]) { beeld(O); await slaap(speel('n-klap', { g, dood, raak: () => beeld(na) })); }
      if (!S.g && N[0]) { const wint = u && u.over <= 0; beeld({ ...na, g: null }); GELUID.speel(wint ? 'verover' : 'loop', { naar: g.p }); await slaap(speel('n-loop', { p: g.p, n: N[0], punten: [BEELD.front(g), T[wint ? g.naar : g.van].plek] })); } los.push(g.van, g.naar); return los; }
    if (L) { const n = L.aanval ? O.a[L.van] : Math.max(1, L.n || O.a[L.van] - S.a[L.van]); los.push(L.van, L.naar); if (!(n > 0) || L.van === L.naar) return los;
      beeld({ ...O, a: min(O.a, L.van, n) }); GELUID.speel('loop'); await slaap(speel('n-loop', { p: L.p, n, punten: S.g ? [T[L.van].plek, BEELD.front(S.g)] : weg(O.o, L.p, L.van, L.naar) })); if (S.g) return los; if (S.o[L.naar] !== O.o[L.naar]) GELUID.speel('verover', { naar: L.p }); }
    return los; };

  /* nieuwe ronde: je hand wordt gedeeld; anders alleen de minor arcana die erbij kwamen */
  const nieuweHand = O => { if (zicht < 0 || ANI.RM || VEL.soort) return; const ronde = S.rd !== O.rd, k = [...(ronde ? document.querySelectorAll('#hand .krt img') : []), ...[...document.querySelectorAll('#klein .krt')].filter(e => !O.klein[zicht].includes(e.dataset.c)).map(e => e.firstChild)]; if (k.length) speel('n-hand', { kaarten: k }); if (ronde) GELUID.speel('ronde'); };

  const mag = () => toen && toen.a.length === S.a.length && ANI.aan() && !VEL.soort && !BEGIN.open && !(haast && !S.mens.includes(S.vraag && S.vraag.p));
  const opruimen = () => { if (!$('l-over')) return; gsap.killTweensOf('#l-over *, #l-stuk *, #l-muur *, #l-bezit *'); over().innerHTML = ''; KAARTVLUCHT.leeg(); zichtbaar = null; uitslagTot = 0; };
  return {
    /* wat BEELD nu moet tekenen */
    get beeld() { return zichtbaar || S; }, get sloeg() { return sloeg; },
    /* teken() onthoudt hier wat er op het bord staat */
    onthoud() { if (!uitslagTot) toen = foto(); },
    vergeet() { beurt++; opruimen(); toen = null; SLAG.weg(); },
    /* meteen naar het eind */
    stop() { beurt++; opruimen(); },
    na(klaar) { const O = toen, mijn = ++beurt; opruimen(); sloeg = false; if (!O || !mag()) { klaar(); return; }
      const slaap = async s => { if (mijn !== beurt) throw STOP; await new Promise(k => setTimeout(k, s * 1000)); if (mijn !== beurt) throw STOP; };
      kaartVan = S.speelt ? KAARTVLUCHT.vanaf(S.speelt.p, S.speelt.c) : { plek: [0, 0] }; uitslagTot = 1; zichtbaar = { ...S, ...O, loopt: null, knal: null, valt: null }; teken();
      verhaal(O, slaap).catch(e => { if (e === STOP) throw e; console.error(e); return []; }).then(los => { opruimen(); sloeg = los.length > 0 || !!S.speelt && !ANI.RM; if (VEL.soort) { klaar(); return; } klaar(); if (!S || S.einde) return; tooi(O, los); nieuweHand(O); }).catch(e => { if (e !== STOP) console.error(e); }); },
  };
})();
