/* SLAGVELD · zo zie en bedien je een gevecht (Q, 28-12 00:52 en 00:53 UTC: drie worpen vanzelf, dan kiezen; simpel, wel met animatie).
   Sinds 28-12 11:27 is het een getekend slagveld midden op het scherm: links jij, rechts de ander, elk met zijn legers en zijn aantal. Eronder staat
   wat er nu is: de stenen van deze worp, of een paar grote knoppen. Een kaart kies je uit je hand, groot in beeld.
   Een gevecht tussen twee anderen krijgt geen balk; dat speelt kort op het bord. De balk leest alleen de stand en antwoordt met zeg(). */
const SLAGVELD = (() => {
  const el = document.createElement('div'); el.id = 'slagveld'; el.className = 'grootblad'; el.hidden = true; document.body.appendChild(el);
  const $$ = s => el.querySelector(s), sein = n => `assets/deal/t-${n}.webp`, staand = () => innerHeight > innerWidth;
  let links = 0, midden = '', kies = false, over = null, bezig = false, wie = '';   // links: welke kant (0 aanval, 1 verdediging) links staat

  /* wie kijkt er echt mee? Een mens aan dit scherm die meevecht, of de tv als er een mens meevecht */
  const kijkt = (p, v) => { const m = q => q >= 0 && (ONLINE.tv ? ONLINE.echt(q) : mens(q)); return typeof S !== 'undefined' && !!S && !document.getElementById('lab') && (m(p) || m(v)); };
  const naamVan = p => p < 0 ? 'Barbaren' : PN[p], kant = w => $$(`.sv-kant[data-w="${w}"]`);

  /* ---------- de balk ---------- */
  const bouw = g => {
    const w0 = !ONLINE.tv && g.v === scherm && mens(g.v) ? 1 : 0, sl = [g.p, g.v, g.van, g.naar, w0].join();
    if (sl === wie && !el.hidden) return; wie = sl; links = w0; midden = '-'; kies = false;
    const vak = w => { const p = w ? g.v : g.p, st = gebouwen(g, w); return `<div class="sv-kant" data-w="${w}" style="${OBEELD.vak(p)}"><small>${naamVan(p)}</small><b></b>${st.length ? `<span class="sv-steun">${st.map(b => `<img src="assets/stad/${b}.webp" alt="">`).join('')}</span>` : ''}</div>`; };
    el.innerHTML = `<div class="sv-hand"></div><div class="sv-balk"><div class="sv-veld"><div class="sv-rij" data-w="${links}" data-p="${links ? g.v : g.p}"></div><div class="sv-rij rechts" data-w="${1 - links}" data-p="${links ? g.p : g.v}"></div>${vak(links)}${vak(1 - links)}</div><div class="sv-mid"></div></div>`;
    el.className = 'grootblad' + (ONLINE.tv ? ' tv' : ''); el.hidden = false; plaats();
    if (!ANI.RM) { gsap.from($$('.sv-balk'), { scaleY: 0, duration: .25, ease: 'power2.out', clearProps: 'all' });
      /* de stormloop: beide legers rennen het veld op */
      [[links, -1], [1 - links, 1]].forEach(([w, k]) => gsap.from(rij(w), { x: k * 700 * maat(), duration: .7, ease: 'power2.out', clearProps: 'transform' })); }
  };
  /* rechtop op een telefoon ligt de balk onder het bord, over je kaarten heen */
  const plaats = () => { const h = document.body.classList.contains('half'), v = h && staand() ? ALLEEN.vak() : null; el.style.setProperty('--boven', v ? v.y + 'px' : '0px'); el.classList.toggle('dicht', staand() && !h); };
  /* elke toren, vesting, woestijn, berg of de hoofdstad geeft een steen extra; het plaatje laat zien waar die vandaan komt */
  const gebouwen = (g, w) => w ? Array(heeft(S, g.naar, 'vest') + (T[g.naar].t === 'M')).fill('vesting') : Array(heeft(S, g.van, 'toren') + (T[g.van].t === 'D')).fill('schutterstoren');
  const tel = (w, n, klap) => { const b = kant(w) && kant(w).querySelector('b'); if (!b || b.textContent === String(n)) return; b.textContent = n; stel(w, n, klap); if (klap && !ANI.RM) gsap.fromTo(b, { scale: 1.5 }, { scale: 1, duration: .4, ease: 'back.out(2)', clearProps: 'all' }); };

  /* ---------- de legers op het slagveld ---------- */
  const rij = w => $$(`.sv-rij[data-w="${w}"]`), schildwacht = (p, ruiter) => `assets/stuk/${ruiter ? 'ruiter' : 'leger'}${p < 0 ? 'b' : p}.webp`;
  /* zet n legers neer, een paard voor elke vier, de voorste het dichtst bij de vijand. Viel er een, dan slaat die eerst om */
  const stel = (w, n, klap) => {
    const r = rij(w); if (!r) return; const p = +r.dataset.p, l = WERELD.stuks(n).slice(0, 7), stap = Math.min(92, 430 / Math.max(1, l.length - 1)), voor = r.lastElementChild;
    if (klap && voor && !ANI.RM) val(w, p, voor.style.getPropertyValue('--x'));
    r.innerHTML = l.map((ruiter, i) => `<img class="${ruiter ? 'ruiter' : ''}" src="${schildwacht(p, ruiter)}" alt="" style="--x:${(i * stap).toFixed(0)};--y:${i % 2 * 26}">`).join('');
  };
  const val = (w, p, x) => {
    const r = rij(w), k = w === links ? -1 : 1, u = maat(), d = document.createElement('img'); d.src = schildwacht(p); d.className = 'sv-val' + (k > 0 ? ' rechts' : ''); d.style.setProperty('--x', x); d.alt = '';
    r.parentNode.append(d); const y = { t: 0 };
    gsap.to(y, { t: 1, duration: .75, ease: 'none', onUpdate: () => { d.style.translate = `${k * y.t * 230 * u}px ${-Math.sin(y.t * Math.PI) * 130 * u}px`; d.style.rotate = k * y.t * 210 + 'deg'; d.style.opacity = Math.min(1, (1 - y.t) * 2.5); }, onComplete: () => d.remove() });
  };
  /* een rake steen slaat toe: beide legers stormen naar het midden en daar knalt de houtsnede. w = de kant die raak gooide */
  let klapNr = 0, stormt = 0;
  const tref = w => {
    const s = [...el.querySelectorAll(`.sv-worp[data-w="${w}"] .sv-steen.raak:not(.op)`)][0]; if (s) s.classList.add('op'); if (ANI.RM) return;
    const u = maat(), n = klapNr++, i = document.createElement('img'); i.className = 'sv-klap'; i.src = `assets/huis/klap${n % 2 ? 2 : ''}.webp`; i.alt = ''; $$('.sv-veld').append(i);
    gsap.timeline().set(i, { opacity: 0, rotation: (n % 3 - 1) * 12 }).fromTo(i, { scale: .2 }, { opacity: 1, scale: 1.12, duration: .13, delay: .2, ease: 'power2.out' }).to(i, { scale: 1, duration: .1 }).to(i, { opacity: 0, duration: .22 }, '+=.14').call(() => i.remove());
    if (performance.now() - stormt < 500) return; stormt = performance.now();
    [[links, 1], [1 - links, -1]].forEach(([q, k]) => gsap.timeline().to(rij(q), { x: k * 190 * u, duration: .22, ease: 'power2.in' }).to(rij(q), { x: 0, duration: .42, ease: 'power2.out', clearProps: 'transform' }));
  };
  const zet = h => { if (h === midden) return false; midden = h; $$('.sv-mid').innerHTML = h; return true; };
  const weg = () => { if (el.hidden) return; el.hidden = true; el.innerHTML = ''; wie = midden = ''; kies = false; };

  /* ---------- de worp ---------- */
  const STIP = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const steen = (n, w, extra) => `<i class="sv-steen${extra ? ' extra' : ''}" data-n="${n}">${Array.from({ length: 9 }, (_, i) => `<b class="${STIP[n].includes(i) ? 'a' : ''}"></b>`).join('')}</i>`;
  const ogen = (e, n) => [...e.children].forEach((b, i) => { b.className = STIP[n].includes(i) ? 'a' : ''; });
  const nr = worp => `<p class="sv-nr" aria-label="Worp ${worp}">${[1, 2, 3].map(i => `<i class="${i <= worp ? 'aan' : ''}"></i>`).join('')}</p>`;
  /* e.g = het gevecht op het moment van gooien. De stenen rollen vanaf hun eigen kant naar binnen; wat raak is wordt goud */
  const worp = e => {
    const g = e.g, tl = gsap.timeline(), n = (g.worp - 1) % REGELS.reeks + 1, vanaf = g.vanaf || raakNu(S); bouw(g); tel(0, e.nA); tel(1, e.nV); over = null;
    const vak = w => `<div class="sv-worp" data-w="${w}" style="--c:${OBEELD.kleur(w ? g.v : g.p)};--n:${Math.max(5, g.st[w].length)}">${g.st[w].map((d, i) => steen(d, w, i >= Math.min(5, w ? e.nV : e.nA))).join('')}</div>`;
    tl.call(() => {
      zet(`<div class="sv-worpen">${vak(links)}${nr(n)}${vak(1 - links)}</div>`); midden = 'worp' + g.worp;
      [0, 1].forEach(w => [...$$(`.sv-worp[data-w="${w}"]`).children].forEach((s, i) => {
        const kantje = w === links ? -1 : 1, u = maat(), echt = g.st[w][i], raak = echt >= vanaf[w], t = { x: 0 };
        gsap.from(s, { x: staand() ? 0 : kantje * 420 * u, y: staand() ? kantje * -200 * u : -160 * u, rotation: kantje * ANI.rnd(300, 620), duration: .62, delay: i * .035, ease: 'bounce.out' });
        gsap.to(t, { x: 1, duration: .5, delay: i * .035, onUpdate: () => ogen(s, t.x < 1 ? 1 + (Math.random() * 6 | 0) : echt), onComplete: () => ogen(s, echt) });
        gsap.delayedCall(.78 + i * .02, () => { s.classList.add(raak ? 'raak' : 'mis'); if (raak) gsap.fromTo(s, { scale: 1.45 }, { scale: 1, duration: .3, ease: 'back.out(3)' }); });
      }));
    });
    return tl.to({}, { duration: 1.12 });
  };
  const maat = () => { const w = innerWidth, h = innerHeight; return staand() ? Math.min(w / 390, h / 780) : Math.min(w / 1600, h / 900); };
  /* hoe het afliep, in grote letters */
  const slot = (t, p) => { if (el.hidden) return; zet(`<strong class="sv-slot" style="${OBEELD.vak(p)}">${HUIS.woord(t)}</strong>`); if (!ANI.RM) gsap.from($$('.sv-slot'), { scale: 0, duration: .35, ease: 'back.out(1.8)' }); };

  /* ---------- kiezen ---------- */
  const tegel = (k, beeld, t, sub = '', kl = '') => `<button type="button" class="sv-tegel ${kl}" data-k="${k}"><img src="${beeld}" alt="">${HUIS.woord(t)}${sub ? `<small>${sub}</small>` : ''}</button>`;
  /* wat elke handkaart hier kan. Eén kaart kan bij de verdediger twee dingen: versterking halen en terugtrekken */
  const kaarten = () => { const v = S.vraag, g = S.g, p = v.p, l = [];
    for (const c of S.hand[p]) { const heer = soortKaart(c) === 10, k = [];
      if (v.t === 'vecht') { if (heer && !(g.heer & 1)) k.push(['heer', 'Raak op 4, 5 en 6']); if (!g.kaart[0] && kanHalen(S, 0, c)) k.push(['versterk', `Tot ${gevechtLoop(S, p, c).over} erbij halen`]); }
      else { if (v.t === 'weer' && weerKaart(S, p) === c) k.push(['weer', `Raak op 4, 5 en 6${kost(S, p, c, false) ? ` <img src="assets/mana/druppel.webp" alt="mana">${kost(S, p, c, false)}` : ''}`]); if (g.worp && kanHalen(S, 1, c)) k.push(['steun', `Tot ${gevechtLoop(S, p, c).over} erbij halen`]); if (g.worp && kanWeg(S, c)) k.push(['weg', `Tot ${gevechtLoop(S, p, c).over} terugtrekken`]); }
      if (k.length) l.push([c, k]); }
    return l; };
  const antw = a => { if (bezig) return; kies = false; el.classList.remove('kies'); zeg(a); };
  const doe = (k, c) => { const v = S.vraag;
    if (k === 'kaart') { kies = true; keuze(); return; } if (k === 'dicht') { kies = false; keuze(); return; }
    if (k === 'door') { if (v.t === 'weer') over = {}; antw(v.t === 'vecht' ? { k: 'gooi' } : {}); return; }
    if (k === 'stop') { antw({ k: 'stop' }); return; }
    if (k === 'heer' || k === 'versterk') { antw({ k, c }); return; }
    if (k === 'weer') { antw({ c }); return; }
    const a = k === 'weg' ? { c, weg: 1 } : { c }; if (v.t === 'weer') { over = a; antw({}); } else antw(a); };
  /* de kans is alleen een hulpje, geen getal om op te studeren */
  const kans100 = () => pct(kansNu(S, S.g)[links ? 1 : 0] ?? 0);
  const keuze = () => {
    const v = S.vraag, l = kaarten(), aanval = v.t === 'vecht', k = Math.round(100 * kansNu(S, S.g)[0]), mijn = Math.min(99, Math.max(1, aanval ? k : 100 - k));
    const nieuw = zet(kies ? `<div class="sv-keus een">${tegel('dicht', sein('kanniet'), 'Toch niet')}</div>` : `<div class="sv-keus">${tegel('door', sein('aanval'), aanval ? 'Vecht door' : 'Houd stand', `Je wint ${mijn} van de 100 keer`, 'goud')}${l.length ? tegel('kaart', sein('kaart'), 'Speel een kaart') : ''}${aanval ? tegel('stop', sein('ikdoe'), 'Stop', 'Legers terug') : ''}</div>`);
    el.classList.toggle('kies', kies);
    const h = kies ? l.map(([c, k]) => `<div><img src="${SC.heelPad(c, plus(S, v.p, c))}" alt="${KAART[c][0]}">${k.map(([d, t]) => `<button type="button" class="g-knop" data-k="${d}" data-c="${c}">${t}</button>`).join('')}</div>`).join('') : '', q = $$('.sv-hand');
    if (q.dataset.h !== h) { q.dataset.h = h; q.innerHTML = h; q.style.setProperty('--k', Math.max(3, l.length)); if (h && !ANI.RM) gsap.from(q.children, { y: 500 * maat(), rotation: i => (i - (l.length - 1) / 2) * 9, duration: .38, stagger: .05, ease: 'back.out(1.2)', clearProps: 'all' }); }
    if (nieuw && !ANI.RM) gsap.from(el.querySelectorAll('.sv-tegel'), { scale: 0, duration: .3, stagger: .06, ease: 'back.out(1.7)', clearProps: 'transform' });
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { doe(b.dataset.k, b.dataset.c && +b.dataset.c); return; } const i = e.target.closest('.sv-hand>div'); if (i) { const k = i.querySelectorAll('button'); if (k.length === 1) k[0].click(); } });
  addEventListener('keydown', e => { if (!el.hidden && kies && e.key === 'Escape') doe('dicht'); });
  addEventListener('resize', () => { if (!el.hidden) plaats(); });

  /* scherm.js roept dit aan het eind van teken() aan. Komt er eerst nog een animatie, dan blijft staan wat er stond */
  const teken = () => {
    if (ANI.straks || typeof REGIE !== 'undefined' && REGIE.bezig) { if (!el.hidden && kies === false) { const q = $$('.sv-hand'); if (q.firstChild) { q.innerHTML = q.dataset.h = ''; } if (/sv-keus/.test(midden)) zet(''); } return; }
    const g = typeof S !== 'undefined' && S && !S.einde && S.g, v = g && S.vraag;
    if (!g || !kijkt(g.p, g.v) || v && v.t === 'loop' && mens(v.p)) { weg(); return; }
    bouw(g); tel(0, g.n); tel(1, S.a[g.naar]);
    const mijn = v && mens(v.p) && v.p === scherm && !ONLINE.tv && !(S.pol && S.pol.wacht);
    if (mijn && ['vecht', 'steun', 'weer'].includes(v.t)) {
      /* je koos al bij de vraag ervoor (De Heer of iets anders): dan niet nog eens vragen */
      if (v.t === 'steun' && over) { const a = over; over = null; bezig = true; setTimeout(() => { bezig = false; if (S.vraag === v) zeg(a); }, 0); return; }
      over = null; keuze();
    } else if (v && v.t !== 'zien' && !/^worp/.test(midden)) zet(`<p class="sv-wacht">${naamVan(v.p)} kiest</p>`);
  };
  const begin = e => { bouw(e); tel(0, e.n); tel(1, S.a[e.naar]); zet(''); };
  return { teken, kijkt, worp, tref, tel, slot, begin, weg, get open() { return !el.hidden; } };
})();
GROOT.push('vecht', 'steun', 'weer', 'zien');
