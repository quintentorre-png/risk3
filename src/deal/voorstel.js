/* VOORSTEL · de ontmoeting: het dealscherm (deal-5, goedgekeurd door Q 28-12 22:20 UTC, in plaats van de weegschaal).
   Een vak in het midden met twee grote poppetjes op een stuk van het bord: jij links, de ander rechts. Onder elk staat wat hij geeft; tik een tegel aan of uit.
   Het poppetje van de ander is het antwoord: hij springt, wiebelt, beeft, of draait zich om. De twee anderen staan klein ernaast; tik erop om met hen te praten.
   Dit bestand verandert de stand niet: dat doet dealscherm.js, via de bus. Het wegen staat in regel.js, de dingen in dingen.js, de poppetjes in pop.js.
   D.fase: maak (samenstellen of een aanbod lezen), denkt, nee, tegen (hij wil er iets bij), mens (iemand anders aan dit scherm mag het zeggen), ja en weg (afronden). */
const WV = (() => {
  let D = WR.NIEUW(), open = false, wortel = null, bus = {}, vel = null, P = {}, q = 0, zin = '', woord = '', bezig = false, gelegd = '', dingen = [], kiezer = null, beurt = 0, los = null, d = 1, M = null;
  const AND = () => [0, 1, 2, 3].filter(r => r !== WR.ik), HTML = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), wacht = ms => new Promise(k => setTimeout(k, DEALPOP.stilte() ? 0 : ms)), stil = () => DEALPOP.stilte();
  /* leeft het venster van nu nog? Voor alles wat op een animatie wacht */
  const leeft = () => { const b = beurt; return () => open && b === beurt; };
  const kreeg = () => D.van !== undefined && !D.anders, mag = () => !bezig && (D.fase === 'maak' && !kreeg() || D.fase === 'nee' || D.fase === 'tegen');
  /* wie van de anderen een mens is, daarvan raden we niet wat hij vindt */
  const mens_ = r => mens(r) || ONLINE.aan && ONLINE.echt(r);
  const WOORD = { ja: 'wil dit', twijfel: 'twijfelt', nee: 'wil dit niet', bang: 'schrikt', past: 'kan dit niet', vraag: 'wat wil je?' };

  /* ---------- maten: breed (tafel) en staand (telefoon in een kamer) ---------- */
  const BREED = { w: 1130, h: 352, ik: 235, hij: 725, ding: 160, grond: 332, top: 118, schaal: 1, klein: [[925, 306], [1035, 306]], m: .52, uit: 170, kijk: [600, 187, 118] }, STAAND = { w: 562, h: 436, ik: 88, hij: 474, ding: 116, grond: 418, top: 222, schaal: .84, klein: [[222, 176], [340, 176]], m: .44, uit: 150, kijk: [330, 256, 150] };
  const u = n => n * d;
  const meet = () => { const st = innerWidth < innerHeight * .8; M = st ? STAAND : BREED; d = st ? Math.min(innerWidth / 590, innerHeight / 1180) : Math.min(innerWidth / 1600, innerHeight / (innerHeight < 500 ? 790 : 800), innerWidth / 1150); wortel.style.setProperty('--d', d + 'px'); wortel.classList.toggle('staand', st); };

  /* ---------- het toneel ---------- */
  const toneel = () => vel.querySelector('.o1-toneel');
  /* de grond is een echt stuk van het bord: de plek waar jullie elkaar raken */
  const grond = () => { const f = DEALDING.zinplek(q, WR.ik) ?? DEALDING.zinplek(WR.ik, q) ?? van(S, q)[0] ?? van(S, WR.ik)[0] ?? 0, [x, y] = PL[f].leg, [w, h, o] = M.kijk, oud = toneel().querySelector('svg'), t = document.createElement('div'); t.innerHTML = `<svg viewBox="${x - w / 2} ${y - o} ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${OBEELD.BORD0}${WERELD.HOOG}</svg>`; if (oud) oud.replaceWith(t.firstChild); else toneel().prepend(t.firstChild); };
  const plekken = () => { const uit = { [WR.ik]: [M.ik, M.grond, 1], [q]: [M.hij, M.grond, 1] }; AND().filter(r => r !== q).forEach((r, i) => { uit[r] = [...M.klein[i], M.m]; }); return uit; };
  /* iedereen naar zijn plek; de twee anderen zijn er alleen als je nog kunt kiezen met wie je praat */
  const opstel = async loop => { const w = plekken(), ander = D.van === undefined; toneel().querySelectorAll('.o1-wissel').forEach(e => e.remove());
    await Promise.all([0, 1, 2, 3].map(r => { const [x, y, m] = w[r], a = P[r], bij = r !== WR.ik && r !== q; a.g.style.zIndex = bij ? 1 : 2; a.g.style.visibility = bij && !ander ? 'hidden' : '';
      if (bij) { a.voelt('leeg'); if (ander) toneel().insertAdjacentHTML('beforeend', `<button type="button" class="o1-wissel" data-doe="kijk${r}" aria-label="Praat met ${HTML(PN[r])}" style="left:${u(x)}px;top:${u(y + 20)}px"></button>`); }
      if (loop) return a.loop(u(x), u(y), m, r === WR.ik ? 1 : .9); a.plek(u(x), u(y), m); })); };
  /* wat ieder geeft staat voor hem. Meer dan twee dingen staan kleiner, in twee rijtjes */
  const toonDingen = () => {
    const dr = D.straf !== undefined && { k: 'zwaard', met: D.met }, eigen = dr && D.van === undefined ? [dr] : D.hem, zijn = dr && D.van !== undefined ? [dr, ...D.mij] : D.mij, nu = JSON.stringify([eigen, zijn, q, d]); if (nu === gelegd) return; gelegd = nu;
    const had = new Set(dingen.map(e => e.dataset.s)); dingen.forEach(e => { gsap.killTweensOf(e); e.remove(); }); dingen = [];
    const rij = (l, x0, wie) => l.forEach((t, i) => { const id = WR.idVan(t), n = l.length, e = document.createElement('div'), k = DEALDING.kaart(id), b = M.schaal * (n === 1 ? k ? 92 : 158 : n === 2 ? k ? 80 : 122 : k ? 54 : 84), s = wie + id + (t.q ?? ''), rijen = Math.ceil(n / 2);
      const x = n < 3 ? x0 : x0 + (i % 2 ? 44 : -44) * M.schaal, y = n === 1 ? M.top : n === 2 ? M.top - 84 + i * 146 * M.schaal : M.top - 74 + (3 - rijen) * 40 + (i >> 1) * 104 * M.schaal;
      e.className = 'dl-ding'; e.dataset.s = s; e.dataset.wie = wie; e.style.cssText = `width:${u(b)}px;left:${u(x - b / 2)}px;top:${u(y)}px`; e.innerHTML = DEALDING.beeld(id, { ...t, van: wie === 'ik' ? WR.ik : q, naar: wie === 'ik' ? q : WR.ik }); toneel().append(e); dingen.push(e);
      if (!had.has(s) && !stil()) gsap.from(e, { x: u(wie === 'ik' ? -60 : 60), y: 20, scale: .4, opacity: 0, duration: .35, ease: 'back.out(1.5)' }); });
    rij(eigen, M.ik + M.ding, 'ik'); rij(zijn, M.hij - M.ding, 'hij'); };

  /* ---------- het blad eronder ---------- */
  const knop = (doe, t, k = '', dis = false) => `<button type="button" class="dl-kn ${k}" data-doe="${doe}" ${dis ? 'disabled' : ''}>${HTML(t)}</button>`;
  const vol = () => D.straf !== undefined ? D.mij.length > 0 : D.mij.length + D.hem.length > 0;
  const tegel = (x, kant) => { const aan = x.dreig ? D.straf !== undefined : DEALDING.ligt(D, kant, x) >= 0, wie = kant === 'hem' ? [WR.ik, q] : [q, WR.ik], v = (x.id === 'vrede' || x.id === 'legers') && D[kant].find(t => t.k === x.id); return `<button type="button" class="dl-tegel ${x.dreig ? 'dreig' : ''}" data-kant="${kant}" data-id="${x.id}" ${x.q === undefined ? '' : `data-q="${x.q}"`} ${x.f === undefined ? '' : `data-f="${x.f}"`} aria-label="${HTML(x.hoor || x.t)}" aria-pressed="${aan}" ${mag() ? '' : 'disabled'}><span>${DEALDING.beeld(x.id, { van: wie[0], naar: wie[1], q: x.q, f: v ? v.f : x.f })}</span><b>${x.t}</b></button>`; };
  const anders_ = () => `Anders ${D.van !== undefined ? D.met === 'oordeel' ? `komt Het Oordeel op ${naam(D.straf)}` : `valt ${PN[q]} ${naam(D.straf)} aan` : D.met === 'oordeel' ? `komt Het Oordeel op ${naam(D.straf)}` : `val je ${naam(D.straf)} aan`}`;
  const kant = (p, kop, extra, inh) => `<div class="o1-kant" style="--k:${PC[p]};--t:${PT[p]}"><h3>${HTML(kop)}<span>${HTML(extra)}</span></h3>${inh}</div>`, regel = t => `<p class="o1-zin">${HTML(t)}</p>`;
  const voet = () => { const f = D.fase, z = zin ? `<b class="dl-kop dl-zin">${HTML(zin)}</b>` : '', n = PN[q];
    if (f === 'ja') return '<b class="dl-kop">Akkoord</b>';
    if (f === 'denkt' || f === 'weg') return `<b class="dl-kop">${f === 'weg' ? zin && HTML(zin) : `${HTML(n)} denkt na`}</b>`;
    if (f === 'mens') return `<b class="dl-kop dl-zin">${HTML(n)}, wat zeg jij?</b>${knop('mensja', 'Goed', 'ga')}${knop('mensnee', 'Nee')}`;
    if (f === 'tegen') return z + knop('tegenja', 'Goed', 'ga') + knop('dicht', 'Toch niet');
    if (kreeg()) return knop('neem', 'Goed', 'ga') + knop('anders', 'Iets anders') + knop('negeer', 'Nee');
    return z + knop('stuur' + q, D.straf !== undefined ? 'Dreig' : `Vraag het ${n}`, 'ga', !mag() || f === 'nee' || !vol() || !WR.past(D, q)) + knop(D.van !== undefined ? 'terug' : 'dicht', 'Toch niet', '', bezig); };
  const mening = () => { D.naar = q; if (D.fase !== 'maak' || kreeg()) return { st: 'leeg' }; try { return WR.mening(D, q); } catch (e) { console.warn(e); return { st: 'leeg' }; } };
  /* legers geven kan alleen in je eigen beurt; gaat die voorbij terwijl je kiest, dan vervalt dat deel */
  const klopt = () => { if (D.van === undefined && D.fase === 'maak') D.hem = D.hem.filter(t => t.k !== 'legers' || t.erbij || !WR.magNiet(D, 'legers', 'hem', bus.mijnBeurt()) && S.o[t.f] === q); };
  /* veel dingen of een lang antwoord maken het vak hoger dan een korte telefoon. Dan wordt het hele vak kleiner, en dat blijft zo tot het sluit: niet heen en weer springen */
  const pas = () => { const z = +vel.style.zoom || 1; vel.style.zoom = 1; vel.style.zoom = Math.min(z, (innerHeight - 8) / vel.offsetHeight); };
  const teken = () => {
    if (!open || !vel) return; klopt(); const m = mening(), dr = D.straf !== undefined, l = k => DEALDING.tegels(D, k, q, bus.mijnBeurt()), mn = PN[q];
    const ond = vel.querySelector('.o1-onder'), st = m.st === 'vraag' && mens_(q) || m.st === 'wacht' ? 'leeg' : m.st;
    if (D.van !== undefined && !D.anders || D.fase === 'ja' || D.fase === 'mens' || D.fase === 'weg') ond.innerHTML = kant(WR.ik, dr && D.van === undefined ? 'Jij dreigt' : 'Jij geeft', '', regel(dr && D.van === undefined ? anders_() : DEALDING.woorden(D.hem) || 'Niets')) + kant(q, `${mn} ${dr && D.van !== undefined ? 'dreigt' : 'geeft'}`, '', regel([dr && D.van !== undefined ? anders_() : '', DEALDING.woorden(D.mij)].filter(Boolean).join('. ') || 'Niets'));
    else { const a = l('hem'), b = l('mij'), dreig = D.van === undefined ? tegel({ id: 'dreigA', dreig: 1, t: 'Dreig' }, 'hem') : '', rij = (x, n) => `<div class="dl-tegels ${n > 4 ? 'vol' : ''}">${x}</div>`;
      ond.innerHTML = kant(WR.ik, dr ? 'Jij dreigt' : 'Jij geeft', '', rij(a.map(x => tegel(x, 'hem')).join('') + dreig, a.length + !!dreig) + regel(dr ? anders_() : DEALDING.woorden(D.hem))) + kant(q, `${mn} geeft`, woord || WOORD[st] || '', rij(b.map(x => tegel(x, 'mij')).join(''), b.length) + regel(DEALDING.woorden(D.mij))); }
    vel.querySelector('.o1-voet').innerHTML = voet(); pas(); toonDingen(); if (bezig) return;
    P[WR.ik].voelt(dr && D.van === undefined ? 'kwaad' : 'leeg');
    if (D.fase === 'maak') P[q].voelt(kreeg() ? dr ? 'kwaad' : 'leeg' : st);
    if (D.van === undefined) AND().filter(r => r !== q).forEach(r => P[r].voelt([...D.mij, ...D.hem].some(t => t.k === 'aanval' && t.q === r) ? 'bang' : 'leeg')); };

  /* ---------- openen en sluiten ---------- */
  const donker = aan => { const n = wortel.querySelector('.dl-nacht'); gsap.killTweensOf(n); if (stil()) n.style.opacity = +aan; else gsap.to(n, { opacity: +aan, duration: .45, ease: 'power1.inOut' }); };
  const ruim = () => { if (los) { los.kill(); los = null; } for (const p in P) P[p].weg(); P = {}; dingen.forEach(e => gsap.killTweensOf(e)); dingen = []; kiezer = null; gelegd = ''; if (vel) gsap.killTweensOf(vel); vel = null; wortel.innerHTML = ''; wortel.classList.remove('weg'); };
  const bouw = () => { meet(); wortel.innerHTML = `<div class="dl-nacht"></div><div class="o1 dl-vel" role="dialog" aria-label="Een deal maken"><div class="o1-toneel"><em></em></div><div class="o1-onder"></div><div class="o1-voet"></div></div>`; vel = wortel.querySelector('.o1');
    for (const p of [0, 1, 2, 3]) P[p] = DEALPOP.maak(toneel(), p, u(p === WR.ik ? -M.uit : M.w + M.uit), u(M.grond), u(292)); grond(); };
  /* e: van, mij, hem, straf, met, lang (het aanbod van een ander), of kijk (met wie je begint) */
  const begin = async (e = {}) => {
    beurt++; ruim(); D = Object.assign(WR.NIEUW(), e); open = true; bezig = true; zin = woord = ''; WR.schoon(); wortel.classList.add('open');
    if (D.van !== undefined) q = D.van; else { const l = AND(); q = e.kijk !== undefined ? e.kijk : l.map(r => [r, ['misschien', 'zeker'].indexOf(DEALDING.idee(r).kans)]).sort((a, b) => b[1] - a[1])[0][0]; vul(); }
    const nog = leeft(); bouw(); donker(true); teken(); if (!stil()) gsap.from(vel, { y: innerHeight * .5, opacity: 0, duration: .45, ease: 'power2.out' });
    if (stil()) opstel(false); else await opstel(true); if (!nog()) return; bezig = false; teken(); if (kreeg() && D.straf === undefined) P[q].buig(-1); };
  const vul = () => { const i = DEALDING.idee(q); D.hem = i.hem; D.mij = i.mij; D.straf = undefined; D.naar = q; };
  const sluit = klaar => { if (!open) return; open = false; beurt++; if (kiezer) kiezer(); wortel.classList.remove('open'); const eind = () => { los = null; if (!open) ruim(); };
    if (stil()) eind(); else { wortel.classList.add('weg'); donker(false); los = gsap.to(vel, { y: innerHeight * .6, opacity: 0, duration: .35, ease: 'power2.in', onComplete: eind }); }
    if (bus.dicht) bus.dicht(klaar, D); };

  /* ---------- een gebied aanwijzen ---------- */
  /* geen bord in beeld: een kaart die het scherm vult. Staat de telefoon rechtop, dan ligt de kaart een kwartslag gedraaid, net als het potje zelf (draai.js) */
  const kaartVak = l => { const h = innerHeight - u(M === STAAND ? 190 : 0), om = h > innerWidth, [b, t] = om ? [h, innerWidth] : [innerWidth, h]; return `<div class="dl-kaart"><div style="width:${b}px;height:${t}px;${om ? `transform:translateX(${t}px) rotate(90deg)` : ''}">${WT.kaart('dealveld', WT.passend(l, b, t, 700), l)}</div></div>`; };
  const kiesPlek = (vraag, l, overal, klaar) => {
    const k = bus.tel() ? null : BORD.kaart(), c = k && k.getScreenCTM(), vak = document.createElement('div'); vak.className = 'pop kies';
    vak.innerHTML = (c ? `<svg id="dealveld"><g transform="matrix(${[c.a, c.b, c.c, c.d, c.e, c.f].join(' ')})">${WT.kiesvlak(l)}</g></svg>` : kaartVak(l)) + `<div class="dl-balk dl-vel"><b class="dl-kop">${vraag}</b>${overal ? knop('overal', 'Overal', 'ga') : ''}${knop('kniet', 'Toch niet')}</div>`;
    if (c) { donker(false); gsap.killTweensOf(vel); if (stil()) vel.style.visibility = 'hidden'; else gsap.to(vel, { y: innerHeight, autoAlpha: 0, duration: .35, ease: 'power2.in' }); }
    wortel.append(vak); const weg = () => { kiezer = null; vak.remove(); }; kiezer = weg;
    weg.klaar = f => { weg(); if (c) { donker(true); gsap.killTweensOf(vel); if (stil()) gsap.set(vel, { y: 0, autoAlpha: 1 }); else gsap.to(vel, { y: 0, autoAlpha: 1, duration: .35, ease: 'power2.out' }); } if (f !== null) { klaar(f); anders(); } teken(); }; };
  /* er is iets veranderd aan het voorstel: het vorige antwoord telt niet meer */
  const anders = () => { D.fase = 'maak'; zin = woord = ''; D.hem.forEach(t => delete t.erbij); WR.schoon(); P[q].voelt('leeg'); };
  const tik = e => { const k = e.dataset.kant, id = e.dataset.id, n = x => e.dataset[x] === undefined ? {} : { [x]: +e.dataset[x] };
    if (e.classList.contains('dreig')) { if (D.straf !== undefined) { D.straf = undefined; anders(); return teken(); } const l = van(S, q); if (!l.length) return; return kiesPlek('Welk gebied bedreig je?', l, false, f => WR.leg(D, WR.kan('dreigA', 'hem', q).includes(f) ? 'dreigA' : 'dreigO', 'hem', { f })); }
    const i = DEALDING.ligt(D, k, { id, ...n('q') }); if (i >= 0) { WR.haal(D, k, i); anders(); return teken(); }
    if (id === 'vrede') return kiesPlek('Waar is het vrede?', WR.kan('vrede', k, q), true, f => WR.leg(D, f === undefined ? 'vriend' : 'vrede', k, f === undefined ? {} : { f }));
    if (id === 'legers') return kiesPlek(`Waar komen de legers voor ${HTML(PN[q])}?`, WR.kan('legers', k, q), false, f => WR.leg(D, 'legers', k, { f }));
    WR.leg(D, id, k, { ...n('q'), ...n('f') }); anders(); teken(); };

  /* ---------- vragen en antwoorden ---------- */
  /* rond: ze lopen naar elkaar toe, ruilen wat ze vasthouden en buigen. De afspraak zelf staat dan al in de stand */
  const rond = async () => { const nog = leeft(); D.fase = 'ja'; bezig = true; zin = woord = ''; teken(); if (stil()) return sluit(true);
    const a = P[WR.ik], b = P[q], x = (M.hij + M.ik) / 2, r = M === STAAND ? 74 : 95; a.voelt('leeg'); b.voelt('leeg'); await wacht(200); if (!nog()) return; await Promise.all([a.loop(u(x - r), u(M.grond), 1, .6), b.loop(u(x + r), u(M.grond), 1, .6)]); if (!nog()) return;
    dingen.forEach((e, i) => gsap.to(e, /dreig/.test(e.dataset.s) ? { opacity: 0, duration: .3 } : { delay: i * .06, left: u(e.dataset.wie === 'hij' ? x - r * 2.3 : x + r * 1.4), scale: .8, duration: .6, ease: 'power1.inOut' })); await wacht(650); if (!nog()) return;
    await Promise.all([a.buig(1), b.buig(-1)]); if (nog()) sluit(true); };
  const nee = (o, t) => { const r = o && o.r && o.r.filter(x => x.x < -.002)[0]; D.fase = 'nee'; woord = 'zegt nee'; zin = t || `${PN[q]} zegt nee. ${r ? `“${r.w[0].toUpperCase() + r.w.slice(1)}.”` : `Daar heeft ${PN[q]} te weinig aan.`}`; teken(); P[q].voelt('nee', true); };
  const stuur = async () => { D.naar = q; const v = WR.voorstel(D, q), niet = bus.magSturen(v, D); if (niet) { zin = niet; return teken(); } if (bus.stuurEcht(v, D)) return;
    if (D.van === undefined && mens_(q)) { D.fase = 'mens'; zin = ''; teken(); P[q].voelt('leeg'); return; }
    const nog = leeft(), o = WR.antwoordVan(D, q); D.fase = 'denkt'; zin = ''; woord = 'denkt na'; bezig = true; teken(); P[q].voelt('twijfel'); await new Promise(k => setTimeout(k, 1100)); if (!nog() || D.fase !== 'denkt') return; bezig = false; woord = ''; D.uit = o; bus.uitslag(v, o, D); if (!nog()) return;
    if (o.ja) return rond();
    if (o.tegen) { const t = o.tegen.geef[o.tegen.geef.length - 1]; WR.leg(D, WR.idVan(t), 'hem', { ...(t.f === undefined ? {} : { f: t.f }), ...(t.q === undefined ? {} : { q: t.q }), erbij: 1 }); D.fase = 'tegen'; zin = `${PN[q]} wil er iets bij: ${DEALDING.klein(DEALDING.naam1(t))}`; teken(); P[q].voelt('twijfel', true); return; }
    nee(o); };
  const doe = async a => {
    if (a === 'overal' || a === 'kniet') { if (kiezer) kiezer.klaar(a === 'overal' ? undefined : null); return; }
    if (bezig || D.fase === 'ja' || D.fase === 'weg') return;
    if (a === 'dicht') return sluit();
    if (a.startsWith('kijk')) { const r = +a[4], nog = leeft(); if (D.van !== undefined || r === q) return; P[q].voelt('leeg'); q = r; D.fase = 'maak'; zin = ''; woord = ' '; vul(); bezig = true; teken(); await opstel(!stil()); if (!nog()) return; grond(); bezig = false; woord = ''; return teken(); }
    if (a.startsWith('stuur')) return stuur();
    if (a === 'mensja' || a === 'mensnee') { const ja = a === 'mensja', nog = leeft(); bus.uitslag(WR.voorstel(D, q), { ja }, D); if (!nog()) return; return ja ? rond() : nee(null, `${PN[q]} zegt nee.`); }
    if (a === 'neem' || a === 'tegenja') { const nog = leeft(); bus.neem(a, D); return nog() && rond(); }
    if (a === 'anders') { D.oud = JSON.stringify([D.mij, D.hem, D.straf ?? null, D.met ?? null]); D.anders = true; D.straf = undefined; zin = woord = ''; return teken(); }
    if (a === 'terug') { const [m, h, s, w] = JSON.parse(D.oud); Object.assign(D, { mij: m, hem: h, straf: s ?? undefined, met: w ?? undefined, anders: false, fase: 'maak' }); zin = woord = ''; return teken(); }
    if (a === 'negeer') { const nog = leeft(); D.fase = 'weg'; bus.negeer(D); if (!nog()) return; teken(); bezig = true; P[q].voelt('nee'); await wacht(650); if (nog()) sluit(); } };
  const klik = e => { if (!open) return; const f = kiezer && e.target.closest('.kan[data-f]'), t = e.target.closest('.dl-tegel'), k = e.target.closest('[data-doe]'); if (f) return kiezer.klaar(+f.dataset.f); if (k) return doe(k.dataset.doe); if (t && mag()) tik(t); };
  const toets = e => { if (!open) return; if (e.key === 'Escape' && !kreeg()) { e.stopPropagation(); doe(kiezer ? 'kniet' : 'dicht'); } else if (kiezer && (e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.kan')) { e.preventDefault(); kiezer.klaar(+e.target.dataset.f); } };
  /* het scherm kreeg een andere maat: alles opnieuw op zijn plek */
  const maat = () => { if (!open || !vel) return; if (kiezer) kiezer.klaar(null); for (const p in P) P[p].weg(); P = {}; dingen.forEach(e => gsap.killTweensOf(e)); dingen = []; gelegd = ''; gsap.killTweensOf(vel); beurt++; if (D.fase === 'denkt') D.fase = 'maak'; if (D.fase === 'ja' || D.fase === 'weg') return sluit(D.fase === 'ja'); bezig = false; bouw(); wortel.querySelector('.dl-nacht').style.opacity = 1; opstel(false); teken(); };
  const hang = (el, b) => { wortel = el; bus = b; addEventListener('resize', maat); addEventListener('keydown', toets, true); };
  return { hang, klik, teken, begin, sluit, get open() { return open; }, get D() { return D; } };
})();
