/* SLAGVELD · zo zie en bedien je een gevecht (Q, 28-12 00:52 en 00:53 UTC: een paar worpen vanzelf (REGELS.reeks, sinds Q 30-12 twee), dan kiezen; simpel, wel met animatie).
   Het echte bord blijft altijd de achtergrond en wordt alleen donkerder (Q, 28-12 13:28 UTC). De twee legers springen van hun gebied naar voren:
   links jij, rechts de ander. Eronder rollen de stenen, of staan een paar grote knoppen. Een kaart kies je uit je hand, groot in beeld.
   Hier staan de namen, aantallen, knoppen en het lint; alles wat beweegt tekent TONEEL (slagtoneel.js).
   Een gevecht tussen twee anderen speelt kort op het bord. Dit bestand leest alleen de stand en antwoordt met zeg(). */
const SLAGVELD = (() => {
  const el = document.createElement('div'); el.id = 'slagveld'; el.className = 'grootblad'; el.hidden = true; document.body.appendChild(el);
  const $$ = s => el.querySelector(s), sein = n => SYM.deal(n), staand = () => innerHeight > innerWidth;
  let links = 0, midden = '', kies = false, over = null, bezig = false, wie = '';   // links: welke kant (0 aanval, 1 verdediging) links staat

  /* wie kijkt er echt mee? Een mens aan dit scherm die meevecht, of de tv als er een mens meevecht */
  const kijkt = (p, v) => { const m = q => q >= 0 && (ONLINE.tv ? ONLINE.echt(q) : mens(q)), echt = q => q >= 0 && (ONLINE.aan ? ONLINE.echt(q) : S.mens.includes(q)), hoe = ANI.inst.gevecht; /* Opties, Gevecht: ook een gevecht van anderen volledig zien */
    return typeof S !== 'undefined' && !!S && !document.getElementById('lab') && (m(p) || m(v) || hoe === 'altijd' || hoe === 'mens' && (echt(p) || echt(v))); };
  const naamVan = p => p < 0 ? 'Barbaren' : PN[p], kant = w => $$(`.sv-kant[data-w="${w}"]`);

  /* ---------- de balk ---------- */
  const bouw = g => {
    const w0 = !ONLINE.tv && g.v === scherm && mens(g.v) ? 1 : 0, sl = [g.p, g.v, g.van, g.naar, w0].join();
    if (sl === wie && !el.hidden) return; wie = sl; links = w0; midden = '-'; kies = false;
    const vak = w => { const p = w ? g.v : g.p, st = gebouwen(g, w); return `<div class="sv-kant${w === links ? '' : ' rechts'}" data-w="${w}" data-p="${p}" style="${OBEELD.vak(p)}"><b></b><small>${naamVan(p)}</small>${st.length ? `<span class="sv-steun">${st.map(b => `<img src="assets/stad/${b}.webp" alt="">`).join('')}</span>` : ''}</div>`; };
    el.innerHTML = `<div class="sv-sluier"></div><div class="sv-gloed"></div><div class="sv-hand"></div>${vak(links)}${vak(1 - links)}<p class="sv-nr"></p><div class="sv-mid"></div>`;
    el.className = 'grootblad' + (ONLINE.tv ? ' tv' : ''); el.hidden = false; const b = plaats(); TONEEL.open(el, links, [g.p, g.v], b); $$('.sv-gloed').after($$('.sv-doek'));
    if (!TONEEL.stil()) { gsap.from([$$('.sv-sluier'), $$('.sv-gloed')], { opacity: 0, duration: .35 }); gsap.from(el.querySelectorAll('.sv-kant'), { opacity: 0, y: 30 * maat(), duration: .3, delay: .25, clearProps: 'opacity,transform' }); }
  };
  /* rechtop op een telefoon ligt de balk onder het bord, over je kaarten heen */
  const plaats = () => { const h = document.body.classList.contains('half'), v = h && staand() ? ALLEEN.vak() : null; el.style.setProperty('--boven', v ? v.y + 'px' : '0px'); el.classList.toggle('dicht', staand() && !h); return v ? v.y : 0; };
  /* elke toren, vesting, woestijn, berg of de hoofdstad geeft een steen extra; het plaatje laat zien waar die vandaan komt */
  const gebouwen = (g, w) => w ? Array(heeft(S, g.naar, 'vest') + (T[g.naar].t === 'M')).fill('vesting') : Array(heeft(S, g.van, 'toren') + (T[g.van].t === 'D')).fill('schutterstoren');
  const tel = (w, n, klap) => { const b = kant(w) && kant(w).querySelector('b'); if (!b || b.textContent === String(n)) return; b.textContent = n; TONEEL.stel(w, n, klap); if (klap && !ANI.RM) gsap.fromTo(b, { scale: 1.5 }, { scale: 1, duration: .4, ease: 'back.out(2)', clearProps: 'all' }); };

  const zet = h => { if (h === midden) return false; midden = h; $$('.sv-mid').innerHTML = h; return true; };
  const weg = () => { if (el.hidden) return; TONEEL.dicht(); el.hidden = true; el.innerHTML = ''; wie = midden = ''; kies = false; };

  /* ---------- de worp ---------- */
  /* e.g = het gevecht op het moment van gooien. De stenen rollen van hun eigen kant het bord op; wat raak is wordt goud */
  const worp = e => {
    const g = e.g, tl = gsap.timeline(), vanaf = g.vanaf || raakNu(S);
    tl.call(() => { bouw(g); tel(0, e.nA); tel(1, e.nV); over = null; zet(''); midden = 'worp' + g.worp; nr((g.worp - 1) % REGELS.reeks + 1); });
    /* de kanten moeten er zijn voor de stenen gemaakt worden */
    if (el.hidden) { bouw(g); tel(0, e.nA); tel(1, e.nV); }
    return tl.add(TONEEL.worp([0, 1].map(w => g.st[w].map((n, i) => ({ n, raak: n >= vanaf[w], extra: i >= Math.min(5, w ? e.nV : e.nA) }))), TONEEL.stil()), .01);
  };
  /* de hoeveelste worp van de drie dit is */
  const nr = n => { const q = $$('.sv-nr'); if (q) { q.setAttribute('aria-label', `Worp ${n} van ${REGELS.reeks}`); q.innerHTML = !n ? '' : Array.from({ length: REGELS.reeks }, (_, i) => i + 1).map(i => `<i class="${i <= n ? 'aan' : ''}"></i>`).join(''); } };
  const maat = () => { const w = innerWidth, h = innerHeight; return staand() ? Math.min(w / 390, h / 780) : Math.min(w / 1600, h / 900); };
  /* hoe het afliep, op een lint in de kleur van wie won. Daarna landen de stukken weer op het bord en wordt het licht */
  const slot = (t, p, f) => {
    const tl = gsap.timeline(); if (el.hidden) return tl;
    tl.call(() => { TONEEL.leeg(); nr(0); zet(`<div class="sv-lint" style="${OBEELD.vak(p)}"><svg viewBox="0 0 900 190" aria-hidden="true"><path class="punt" d="M130 46H12l52 60-52 62h150zM770 46h118l-52 60 52 62H738z"/><path class="vouw" d="M130 144l32 24v-24zM770 144l-32 24v-24z"/><path class="doek" d="M130 16H770V144H130z"/><path class="stik" d="M144 28H756V132H144z"/></svg><b>${t}</b></div>`); TONEEL.juich(p === +kant(0).dataset.p ? 0 : 1);
      if (!TONEEL.stil()) gsap.from($$('.sv-lint'), { scaleX: .1, opacity: 0, duration: .3, ease: 'back.out(1.6)' }); });
    return tl.to({}, { duration: 1.05 }).add(uit(f));
  };
  /* de legers gaan terug naar het bord: f = op welk gebied elke kant landt */
  const uit = f => { const tl = gsap.timeline(); if (el.hidden || TONEEL.stil()) return tl; return tl.call(() => { TONEEL.terug(f); gsap.to([...el.querySelectorAll('.sv-kant,.sv-mid,.sv-nr')], { opacity: 0, duration: .2 }); gsap.to([$$('.sv-sluier'), $$('.sv-gloed')], { opacity: 0, duration: .45 }); }).to({}, { duration: .46 / LEGER.GANG + .05 }); };

  /* ---------- kiezen ---------- */
  const tegel = (k, beeld, t, sub = '', kl = '') => `<button type="button" class="sv-tegel ${kl}" data-k="${k}"><img src="${beeld}" alt="">${HUIS.woord(t)}${sub ? `<small>${sub}</small>` : ''}</button>`;
  /* wat elke handkaart hier kan. Eén kaart kan bij de verdediger twee dingen: versterking halen en terugtrekken */
  /* De Wending en De Magiër speel je in een gevecht om wat erop staat (Q, 30-12 12:36) */
  const effectZin = (p, c) => soortKaart(c) === 2 ? '2 legers erbij en een kaart upgraden' : soortKaart(c) === 9 ? `3 legers erbij en ${gevechtLoop(S, p, c).over} beweging` : `${plus(S, p, c) ? 4 : 2} legers erbij in dit gevecht`;
  const kaarten = () => { const v = S.vraag, g = S.g, p = v.p, l = [];
    for (const c of S.hand[p]) { const heer = soortKaart(c) === 10, k = [];
      if (v.t === 'vecht') { if (heer && !(g.heer & 1)) k.push(['heer', 'Raak op 4, 5 en 6']); if (!g.kaart[0] && kanHalen(S, 0, c)) k.push(['versterk', `Legers erbij halen, ${gevechtLoop(S, p, c).over} beweging`]); if (kanInGevecht(S, 0, c)) k.push(['effect', effectZin(p, c)]); }
      else { if (v.t === 'weer' && weerKaart(S, p) === c) k.push(['weer', `Raak op 4, 5 en 6${kost(S, p, c, false) ? ` <img src="assets/mana/druppel.webp" alt="mana">${kost(S, p, c, false)}` : ''}`]); if (g.worp && kanHalen(S, 1, c)) k.push(['steun', `Legers erbij halen, ${gevechtLoop(S, p, c).over} beweging`]); if (kanWeg(S, c)) k.push(['weg', `Legers terugtrekken, ${gevechtLoop(S, p, c).over} beweging`]); if (v.t === 'steun' && !v.voor && kanInGevecht(S, 1, c)) k.push(['effect', effectZin(p, c)]); }
      if (k.length) l.push([c, k]); }
    return l; };
  const antw = a => { if (bezig) return; kies = false; el.classList.remove('kies'); zeg(a); };
  const doe = (k, c) => { const v = S.vraag;
    if (k === 'kaart') { kies = true; keuze(); return; } if (k === 'dicht') { kies = false; keuze(); return; }
    if (k === 'door') { if (v.t === 'weer') over = {}; antw(v.t === 'vecht' ? { k: 'gooi' } : {}); return; }
    if (k === 'stop') { antw({ k: 'stop' }); return; }
    if (k === 'heer' || k === 'versterk' || k === 'effect' && v.t === 'vecht') { antw({ k, c }); return; }
    if (k === 'weer') { antw({ c }); return; }
    const a = k === 'weg' ? { c, weg: 1 } : k === 'effect' ? { c, effect: 1 } : { c }; if (v.t === 'weer') { over = a; antw({}); } else antw(a); };
  /* de kans is alleen een hulpje, geen getal om op te studeren */
  const kans100 = () => pct(kansNu(S, S.g)[links ? 1 : 0] ?? 0);
  const keuze = () => {
    TONEEL.leeg(); nr(0);
    const v = S.vraag, l = kaarten(), aanval = v.t === 'vecht', k = Math.round(100 * kansNu(S, S.g)[0]), mijn = Math.min(99, Math.max(1, aanval ? k : 100 - k));
    const nieuw = zet(kies ? `<div class="sv-keus een">${tegel('dicht', sein('kanniet'), 'Toch niet')}</div>` : `<div class="sv-keus">${tegel('door', sein('aanval'), aanval ? 'Vecht door' : 'Houd stand', `Je wint ${mijn} van de 100 keer`, 'goud')}${l.length ? tegel('kaart', sein('kaart'), 'Speel een kaart') : ''}${aanval ? tegel('stop', sein('ikdoe'), 'Stop', 'Legers terug') : ''}</div>`);
    el.classList.toggle('kies', kies);
    const h = kies ? l.map(([c, k]) => `<div>${KAARTLEEF.kaart(c, plus(S, v.p, c), KAART[c][0])}${k.map(([d, t]) => `<button type="button" class="g-knop" data-k="${d}" data-c="${c}">${t}</button>`).join('')}</div>`).join('') : '', q = $$('.sv-hand');
    if (q.dataset.h !== h) { q.dataset.h = h; q.innerHTML = h; q.style.setProperty('--k', Math.max(3, l.length)); if (h && !ANI.RM) gsap.from(q.children, { y: 500 * maat(), rotation: i => (i - (l.length - 1) / 2) * 9, duration: .38, stagger: .05, ease: 'back.out(1.2)', clearProps: 'all' }); }
    if (nieuw && !ANI.RM) gsap.from(el.querySelectorAll('.sv-tegel'), { scale: 0, duration: .3, stagger: .06, ease: 'back.out(1.7)', clearProps: 'transform' });
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { doe(b.dataset.k, b.dataset.c && +b.dataset.c); return; } const i = e.target.closest('.sv-hand>div'); if (i) { const k = i.querySelectorAll('button'); if (k.length === 1) k[0].click(); } });
  addEventListener('keydown', e => { if (!el.hidden && kies && e.key === 'Escape') doe('dicht'); });
  addEventListener('resize', () => { if (!el.hidden) TONEEL.plaats(plaats()); });

  /* scherm.js roept dit aan het eind van teken() aan. Komt er eerst nog een animatie, dan blijft staan wat er stond */
  const teken = () => {
    if (ANI.straks || typeof REGIE !== 'undefined' && REGIE.bezig) { if (!el.hidden && kies === false) { const q = $$('.sv-hand'); if (q.firstChild) { q.innerHTML = q.dataset.h = ''; } if (/sv-keus/.test(midden)) zet(''); } return; }
    const g = typeof S !== 'undefined' && S && !S.einde && S.g, v = g && S.vraag;
    if (!g || !kijkt(g.p, g.v) || v && v.t === 'loop' && mens(v.p)) { weg(); return; }
    bouw(g); tel(0, g.n); tel(1, S.a[g.naar]); TONEEL.rood(g.heer & 1, g.heer & 2);
    const mijn = v && mens(v.p) && v.p === scherm && !ONLINE.tv && !(S.pol && S.pol.wacht);
    if (mijn && ['vecht', 'steun', 'weer'].includes(v.t)) {
      /* je koos al bij de vraag ervoor (De Heer of iets anders): dan niet nog eens vragen */
      if (v.t === 'steun' && over) { const a = over; over = null; bezig = true; setTimeout(() => { bezig = false; if (S.vraag === v) zeg(a); }, 0); return; }
      over = null; keuze();
    } else if (v && v.t !== 'zien' && !/^worp/.test(midden)) zet(`<p class="sv-wacht">${naamVan(v.p)} kiest</p>`);
  };
  const begin = e => { bouw(e); tel(0, e.n0 || e.n); tel(1, e.nV0 ?? S.a[e.naar]); /* wie er staat vóór de eerste worp */ zet(''); TONEEL.op(e.van, e.naar, e.klaar && REGIE.opstelling(e.van, e.naar).leger); };
  /* De Heer: kant w wordt boos, en blijft rood tot het gevecht klaar is */
  const boos = w => { const tl = gsap.timeline(); return tl.call(() => { if (!el.hidden) TONEEL.boos(w); }).to({}, { duration: TONEEL.stil() ? .1 : 1.1 }); };
  return { teken, kijkt, worp, uit, tref: w => TONEEL.tref(w), tel, slot, begin, boos, weg, get open() { return !el.hidden; } };
})();
GROOT.push('vecht', 'steun', 'weer', 'zien');
