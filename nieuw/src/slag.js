/* SLAG · het grote gevecht boven het bord, voor elk gevecht waar een mens in meedoet. Hier staat wat je leest (namen, aantallen, kans, uitkomst) en in welke
   volgorde alles gebeurt; de stukken, de stenen en de klappen tekent TONEEL (src/scherm/slagtoneel.js). Verandert nooit de stand. */
const wieP = p => p < 0 ? 'Barbaren' : PN[p];
const SLAG = (() => {
  let g = null, links = 0, staat = [0, 0], worp = 0, sleutel = '', gooide = ''; // g: wie en waar, staat: hoeveel legers er nu te zien zijn, worp: de laatste worp die te zien is
  const el = $('slag'), D = s => LEGER.D(s), toe = h => { el.querySelector('.sl-mid').innerHTML = h; }, kl = p => `p${p}`;
  /* bij deze vragen moet je op het bord kunnen tikken: dan gaat het gevecht even opzij */
  const BORDVRAAG = ['oordeel', 'loop', 'hulp', 'vlucht', 'kets', 'muur'];
  const mens = x => x && (S.mens.includes(x.p) || S.mens.includes(x.v));
  const steenlijst = (st, vanaf, naar) => st.map((l, w) => l.map((n, i) => ({ n, raak: n >= vanaf[w], extra: w === 1 && i >= l.length - vestingen(S, naar) && l.length > 1 })));

  const bouw = (x, n) => { g = { p: x.p, v: x.v, van: x.van, naar: x.naar ?? x.f }; links = T[g.van].plek[0] <= T[g.naar].plek[0] ? 0 : 1; staat = [...n]; gooide = '';
    el.innerHTML = `<div class="sl-sluier"></div>${[0, 1].map(w => `<div class="sl-kant ${kl(w ? g.v : g.p)} ${w === links ? '' : 'rechts'}"><b></b><small>${wieP(w ? g.v : g.p)}</small><span></span><em></em></div>`).join('')}<div class="sl-kans" role="img"><i class="${kl(links ? g.v : g.p)}"></i><i class="${kl(links ? g.p : g.v)}"></i></div><div class="sl-mid" aria-live="polite"></div><div class="sl-ligt"></div>`;
    el.hidden = false; el.classList.remove('opzij', 'uit'); el.style.setProperty('--u', Math.min(BORD.vlak()[0] / 1600, BORD.vlak()[1] / 900) + 'px'); TONEEL.open(el, links, [g.p, g.v], 0); [0, 1].forEach(w => TONEEL.stel(w, n[w])); tel(); };
  const tel = () => [...el.querySelectorAll('.sl-kant')].forEach((k, w) => { k.firstChild.textContent = staat[w]; });
  /* wat erbij staat: stenen, steden, kans en wat er op tafel ligt */
  const schrijf = () => { const x = S.g; if (!x || !g) return; const n = aantal(S, x), r = raakNu(S, x), t = torens(S, x.van) + x.heer[0], V = vestingen(S, x.naar), k = Math.max(1, Math.min(99, Math.round(kansNu(S) * 100))), K = el.querySelectorAll('.sl-kant');
    const st = [[['toren', t], ['vest', 0]], [['toren', x.heer[1]], ['vest', V]]]; K.forEach((q, w) => { q.children[2].innerHTML = st[w].map(([s, n]) => n ? `<img src="nieuw/beeld/${s}.webp" alt="${s === 'vest' ? 'vesting' : 'schutterstoren'}">`.repeat(Math.min(3, n)) : '').join(''); q.children[3].innerHTML = `${n[w]} ${n[w] === 1 ? 'steen' : 'stenen'}<br>raak vanaf ${r[w]}`; });
    const [a, b] = el.querySelector('.sl-kans').children, l = links ? 100 - k : k; a.style.width = Math.max(9, Math.min(91, l)) + '%'; a.textContent = l + '%'; b.textContent = 100 - l + '%'; el.querySelector('.sl-kans').setAttribute('aria-label', `${wieP(x.p)} wint ${k} van de 100 keer`); TONEEL.rood(x.heer[0], x.heer[1]);
    const na = S.vraag && S.vraag.t === 'moment' && x.st && !uitslagTot; toe(na ? `<p>${[0, 1].map(w => { const p = w ? x.v : x.p; return x.wacht[w] ? `<span class="${kl(p)}">${wieP(p)} verliest ${legers(x.wacht[w])}</span>` : x.raak[1 - w] ? `<span class="${kl(p)}">${wieP(p)} gered</span>` : ''; }).join('') || '<span>Niemand geraakt</span>'}</p>` : '');
    el.querySelector('.sl-ligt').textContent = x.liggen.length ? 'Gespeeld: ' + x.liggen.map(([w, c, h]) => `${wieP(w ? x.v : x.p)} ${kaartNaam(c)}${h === 'red' ? ' (gered)' : h === 'loop' ? ' (gelopen)' : ''}`).join(', ') : ''; };
  const nu = () => S.g ? [S.g.n, S.a[S.g.naar]] : [0, 0];

  /* legers die vallen: bij elke rake steen schopt iemand van de overkant er een weg */
  const sterf = async (doel, slaap) => { const t = [0, 1].map(w => Math.max(0, staat[w] - doel[w])), m = Math.max(...t), stap = D(Math.min(.42, 2.4 / (m || 1))); if (!m) return; GELUID.speel('doden', { dA: t[0], dV: t[1] });
    for (let i = 0; i < m; i++) { for (const w of [0, 1]) if (i < t[w]) TONEEL.tref(1 - w); await slaap(Math.min(stap, D(.24))); for (const w of [0, 1]) if (i < t[w]) TONEEL.stel(w, --staat[w], 1); tel(); await slaap(Math.max(0, stap - D(.24))); } await slaap(D(.45)); };
  const gooi = async (st, vanaf, slaap) => { toe(''); GELUID.speel('worp', { g: { st } }); const tl = TONEEL.worp(steenlijst(st, vanaf, g.naar), TONEEL.stil()), k = D(1); tl.timeScale(1 / Math.max(.01, k)); gooide = JSON.stringify(st); await slaap(TONEEL.stil() ? D(.5) : tl.duration() * k); };
  const legPlaats = doel => { doel.forEach((n, w) => { if (n !== staat[w]) { staat[w] = n; TONEEL.stel(w, n); } }); tel(); };

  return {
    get open() { return !!g; }, get van() { return g.van; }, get naar() { return g.naar; },
    /* hoort dit gevecht groot in beeld? */
    groot: x => !!x && mens(x) && !haast && zicht !== -1 || !!x && mens(x) && !haast && S.mens.length > 1,
    /* het hele verhaal van de vorige stand O naar S. slaap(sec) wacht, en breekt af als er iets nieuws komt */
    async speel(O, slaap) { const x = S.g, u = S.uitslag && S.uitslag.st ? S.uitslag : null, oud = O.g;
      if (!g || !oud) { const b = x || u; bouw(b, x ? [oud ? oud.n : x.n, oud ? O.a[x.naar] : S.a[x.naar]] : [u.n0, u.v0]); worp = 0; if (x) schrijf(); GELUID.speel('aanval', { p: g.p }); if (!TONEEL.stil()) { el.querySelectorAll('.sl-kant,.sl-kans').forEach(k => gsap.from(k, { opacity: 0, duration: D(.4), delay: D(.3) })); gsap.from(el.firstChild, { opacity: 0, duration: D(.4) }); } TONEEL.op(g.van, g.naar); await slaap(D(.9)); }
      el.classList.remove('opzij'); toe(''); const doel = x ? nu() : u ? [u.n, u.over] : [S.o[g.van] === g.p ? S.a[g.van] : 0, S.a[g.naar]], W = (x || u || { worp }).worp;
      if (worp && (W !== worp || !x)) await sterf(doel, slaap); else if (x && x.worp === worp && worp) await sterf(doel, slaap);
      if (x) { if (doel.some((n, w) => n !== staat[w])) { legPlaats(doel); await slaap(D(.45)); } if (x.st && x.worp !== worp) { worp = x.worp; TONEEL.leeg(); schrijf(); await gooi(x.st, x.vanaf, slaap); } return; }
      if (u && u.worp !== worp) { worp = u.worp; await gooi(u.st, u.vanaf, slaap); await sterf(doel, slaap); }
      /* de uitkomst op een lint, en dan springt wie er nog staat terug op het bord */
      const wint = u && u.n > 0 && u.over <= 0, p = wint ? g.p : g.v, tekst = wint ? `${wieP(p)} wint ${naam(g.naar).replace(/^./, c => c.toUpperCase())}` : u ? `${wieP(p)} ${p < 0 ? 'houden' : 'houdt'} stand` : `${wieP(g.p)} trekt zich terug`, k = u ? p : g.p;
      staat = [...doel]; tel(); TONEEL.leeg(); el.querySelector('.sl-ligt').textContent = ''; toe(`<div class="sl-lint ${kl(k)}"><svg viewBox="0 0 900 190" aria-hidden="true"><path class="punt" d="M130 46H12l52 60-52 62h150zM770 46h118l-52 60 52 62H738z"/><path class="vouw" d="M130 144l32 24v-24zM770 144l-32 24v-24z"/><path class="doek" d="M130 16H770V144H130z"/><path class="stik" d="M144 28H756V132H144z"/></svg><b style="--l:${tekst.length}">${tekst}</b></div>`);
      if (u) { GELUID.speel(wint ? 'verover' : 'afgeslagen', { naar: k }); TONEEL.juich(wint ? 0 : 1); } if (!TONEEL.stil()) gsap.from(el.querySelector('.sl-lint'), { scaleX: .1, opacity: 0, duration: D(.3), ease: 'back.out(1.6)' });
      await slaap(Math.max(D(1.5), TEMPO[tempo] > .1 ? .9 : 0)); el.classList.add('uit'); toe(''); TONEEL.terug([wint ? g.naar : g.van, g.naar]); await slaap(D(.62)); },
    /* zonder beweging: laat zien hoe het ervoor staat (na verversen, na Terug, of als er een animatie is overgeslagen) */
    teken() { const x = S.g; if (!SLAG.groot(x)) { SLAG.weg(); return; } const k = [x.van, x.naar, x.worp, ...nu()].join(), st = x.st ? JSON.stringify(x.st) : '';
      if (!g || g.van !== x.van || g.naar !== x.naar || k !== [g.van, g.naar, worp, ...staat].join() || st !== gooide) { bouw(x, nu()); worp = x.worp; if (x.st) { TONEEL.worp(steenlijst(x.st, x.vanaf, x.naar), true); gooide = st; } }
      schrijf(); el.classList.toggle('opzij', !!(S.vraag && BORDVRAAG.includes(S.vraag.t))); },
    /* het vak is van maat veranderd */
    maat() { if (!g) return; g = null; if (S) teken(); },
    weg() { if (!g && el.hidden) return; g = null; worp = 0; TONEEL.dicht(); el.hidden = true; el.innerHTML = ''; },
  };
})();
