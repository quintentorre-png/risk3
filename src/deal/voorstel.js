/* Overgenomen uit het ontwerp van de weegschaal (voorstel 2, Q 27-12 19:01 UTC) met tools/neem_deal.py; pas het daar aan.
   WR.zetIk(p) zegt wie er aan het scherm zit. Het wegen zelf staat in src/bots/politiek.js. */
/* VOORSTEL · de drie manieren om een deal te maken. Het zwarte scherm, de la met symbolen en het antwoord zijn gelijk;
   de weegschaal, het slepen en het kiezen van een speler of gebied verschillen.
   1 = één grote weegschaal, 2 = drie weegschalen tegelijk, 3 = op het bord leggen. */
const WV = (() => {
  let D = WR.NIEUW(), nr = 2, open = false, kies = null, keus = null, bericht = '', fout = 0, sleep = null, wortel = null, bus = {}, klok = 0;
  const N = q => PN[q], AND = () => [0, 1, 2, 3].filter(q => q !== WR.ik), tel = () => bus.tel(), beurt = () => bus.mijnBeurt();
  const knop = (id, t, k = '', dis = false) => `<button type="button" class="kn ${k}" data-doe="${id}" ${dis ? 'disabled' : ''}>${t}</button>`;
  const alarmD = () => alarm(S).find(a => a.q !== WR.ik);
  const met = () => D.van !== undefined ? D.van : D.naar;
  const mening = q => D.fase === 'denkt' ? { st: 'vraag', d: 0 } : D.fase === 'ja' ? { st: D.straf !== undefined && D.van === undefined ? 'bang' : 'ja', d: .05 } : D.fase === 'nee' ? { st: 'nee', d: -.03 } : D.fase === 'tegen' ? { st: 'twijfel', d: 0 } : WR.mening(D, q);

  /* ---------- onderdelen ---------- */
  const chips = () => `<div class="wie ${D.naar === undefined && D.fase !== 'sein' ? 'vraagt' : ''}">${AND().map(q => { const m = D.naar === q && D.fase !== 'sein' ? mening(q) : { st: 'leeg' }; return `<button type="button" class="chip ${D.naar === q && D.fase !== 'sein' ? 'aan' : ''}" data-doe="q${q}" data-speler="${q}" style="--k:${PC[q]};--t:${PT[q]};--r:${PR[q]}">${WT.kopImg(q, m)}<b>${N(q)}</b></button>`; }).join('')}</div>`;
  /* seinen kan alleen als iemand bijna wint; het ligt naast de symbolen, maar je tikt erop */
  const seinStuk = m => alarmD() && D.van === undefined ? `<div class="stuk sein"><button type="button" class="vlag" data-doe="sein" style="width:${m}px;height:${m}px" ${D.fase === 'maak' ? '' : 'disabled'} aria-label="Sein"><img src="assets/deal/t-sein.webp" alt=""></button><small>Sein</small></div>` : '';
  const la = (m = tel() ? 56 : 84) => { const dicht = !(D.fase === 'maak' && (D.van === undefined || D.anders)); return `<div class="la ${dicht ? 'dicht' : ''}">${WR.LA.map(t => { const op = !dicht && (t.id === 'kaart' ? WR.magNiet(D, t.id, 'hem', beurt() && D.van === undefined) : WR.dreigt(t.id) && D.van !== undefined); return `${t.id === 'dreigO' ? '<i class="streep"><b>Dreigen</b></i>' : ''}<div class="stuk ${WR.dreigt(t.id) ? 'dreig' : ''} ${keus === t.id ? 'gekozen' : ''} ${op ? 'op' : ''}"><button type="button" class="tok" data-la="${t.id}" style="width:${m}px;height:${m}px" aria-label="${t.naam}" ${dicht ? 'disabled' : ''}>${WT.munt(t.id)}</button><small>${t.naam}</small></div>`; }).join('')}${seinStuk(m)}</div>`; };
  const uitleg = () => { const t = keus && WR.la(keus); return `<p class="uitleg ${bericht ? 'mis' : ''}">${bericht || (t ? t.uit : D.van !== undefined && !D.anders ? '' : D.fase !== 'maak' ? '' : D.naar === undefined && D.van === undefined && nr !== 2 && !iets() ? (nr === 1 ? 'Kies eerst met wie, en sleep dan symbolen op de schalen.' : 'Sleep een symbool naar een kelk of naar een gebied.') : 'Sleep symbolen op de schalen. Links krijg jij, rechts krijgt de ander.')}</p>`; };
  const duur = () => { const kan = WR.heeftBelofte(D) && S.rd < REGELS.rondes, vast = D.van !== undefined && !D.anders || D.fase !== 'maak'; return `<div class="duur ${kan ? '' : 'weg'}" role="group" aria-label="Hoe lang geldt de belofte?"><button type="button" data-doe="kort" aria-pressed="${!D.lang}" ${vast ? 'disabled' : ''}>Deze ronde</button><button type="button" data-doe="lang" aria-pressed="${D.lang}" ${vast ? 'disabled' : ''}>t/m volgende</button></div>`; };
  const iets = () => D.straf !== undefined && D.van === undefined ? D.mij.length > 0 : D.mij.length + D.hem.length > 0;
  const redenen = () => { const o = D.uit; return o && o.r ? o.r.filter(x => D.fase === 'ja' ? x.x > .002 : x.x < -.002).slice(0, 2).map(x => x.w[0].toUpperCase() + x.w.slice(1) + '.').join(' ') || (D.fase === 'nee' ? `Daar heeft ${N(met())} te weinig aan.` : '') : ''; };
  const voet = () => {
    const f = D.fase, q = met();
    if (f === 'denkt') return `<div class="acties"><b class="zegt">${N(q)} denkt na</b></div>`;
    if (f === 'ja') return `<div class="acties"><b class="zegt">Afgesproken</b>${knop('klaar', 'Klaar', 'go')}</div>`;
    if (f === 'nee') return `<div class="acties"><b class="zegt">Nee.</b><span>${redenen()}</span>${knop('pasaan', 'Pas aan', 'go')}${knop('dicht', 'Laat maar')}</div>`;
    if (f === 'tegen') return `<div class="acties"><b class="zegt">Alleen als dit erbij komt</b>${knop('tegenja', 'Aannemen', 'go')}${knop('pasaan', 'Tegenvoorstel')}${knop('dicht', 'Negeren')}</div>`;
    if (D.van !== undefined && !D.anders) return `<div class="acties">${knop('neem', 'Aannemen', 'go')}${knop('anders', 'Tegenvoorstel')}${knop('negeer', 'Negeren')}</div>`;
    if (D.van !== undefined) return `<div class="acties">${duur()}${knop('stuur' + q, 'Stuur terug', 'go', !iets())}${knop('terug', 'Toch niet')}</div>`;
    return `<div class="acties">${duur()}${nr === 2 ? (tel() ? knop('stuur' + ((D.kijk ?? AND()[0])), D.straf === undefined ? 'Stuur' : 'Dreig', 'go', !iets() || !WR.past(D, (D.kijk ?? AND()[0]))) : '') : knop('stuur' + q, D.straf === undefined ? 'Stuur' : 'Dreig', 'go', !iets() || q === undefined)}${knop('dicht', 'Sluit')}</div>`;
  };
  const kant = (k, q) => k === 'mij' ? 'Jij krijgt' : `${q === undefined ? 'De ander' : N(q)} krijgt`;
  const stempel = () => D.fase === 'ja' ? `<div class="stempel"><img src="assets/deal/lak${met()}.webp" alt=""><b>✓</b></div>` : '';
  const kop = () => D.van !== undefined ? `<h2>${N(D.van)} ${D.anders ? 'krijgt een tegenvoorstel' : D.straf !== undefined ? (D.met === 'oordeel' ? 'dreigt met Het Oordeel' : 'dreigt met een aanval') : 'biedt je een deal'}</h2>` : '';
  const zij = (k, q, g) => { const p = k === 'mij' ? WR.ik : q, m = k === 'mij' || q === undefined ? { st: 'leeg' } : mening(q); return `<div class="zij ${k}"><span class="mond ${WT.WOORD[m.st] ? '' : 'weg'}">${WT.WOORD[m.st] || '&nbsp;'}</span>${p === undefined ? '<span class="kop leeg">?</span>' : WT.kopImg(p, m)}<b>${kant(k, q)}</b></div>`; };

  /* ---------- 1: één grote weegschaal ---------- */
  const een = () => { const q = met(), t = tel(); return `${D.van === undefined ? chips() : ''}${kop()}<div class="midden ${q === undefined ? 'wacht' : ''}">${zij('mij', q)}${WT.schaal('groot', D, q, t ? 262 : 520, t ? 54 : 100)}${zij('hem', q)}${stempel()}</div>`; };

  /* ---------- 2: drie weegschalen. Je legt het één keer neer en ziet bij alle drie wat ze ervan vinden ---------- */
  const unit = (q, b, tok, groot) => { const m = mening(q), bezig = D.fase !== 'maak'; return `<div class="unit ${m.st} ${bezig && D.naar !== q ? 'dof' : ''}" style="--k:${PC[q]};--t:${PT[q]};--r:${PR[q]}"><div class="uk">${WT.kopImg(q, m)}<span><b>${N(q)}</b><em>${WT.WOORD[m.st] || '&nbsp;'}</em></span></div>${WT.schaal('s' + q, D, q, b, tok)}<div class="onder"><small>Jij krijgt</small><small>${N(q)} krijgt</small></div>${D.fase === 'maak' && !tel() ? knop('stuur' + q, D.straf === undefined ? `Stuur naar ${N(q)}` : `Dreig ${N(q)}`, 'go', !iets() || m.st === 'past') : ''}${bezig && D.naar === q ? stempel() : ''}</div>`; };
  const drie = () => { if (D.van !== undefined) return een(); if (!tel()) return `<div class="drie">${AND().map(q => unit(q, 316, 64)).join('')}</div>`;
    const a = (D.kijk ?? AND()[0]); return `<div class="klein3">${AND().map(q => { const m = mening(q); return `<button type="button" class="mini ${q === a ? 'aan' : ''}" data-doe="kijk${q}" style="--k:${PC[q]}">${WT.kopImg(q, m)}${WT.schaal('m' + q, { ...D, mij: [], hem: [], straf: undefined }, q, 72, 12, false)}<em>${WT.WOORD[m.st] || N(q)}</em></button>`; }).join('')}</div><div class="drie">${unit(a, 250, 52)}</div>`; };

  /* ---------- 3: op het bord leggen. De plek waar je loslaat zegt over wie en wat het gaat ---------- */
  const bord = () => { const q = met(), t = tel(); return `${kop()}<div class="midden klein ${q === undefined ? 'wacht' : ''}">${zij('mij', q)}${WT.schaal('bord', D, q, t ? 232 : 330, t ? 40 : 52)}${zij('hem', q)}${stempel()}</div>`; };

  /* ---------- seinen: iemand wint bijna, laat iedereen iets weten ---------- */
  const sein = () => { const a = alarmD(), an = AND().filter(q => q !== a.q); return `<div class="seinen"><div class="wint">${WT.kopImg(a.q, { st: 'ja' })}<b>${N(a.q)} heeft ${aantalZegels(S, a.q)} zegels</b><span>Wat laat je de anderen weten?</span></div><div class="vlaggen">${[['kanniet', 'kanniet', 'Ik kan niet', ''], ...an.map(q => ['jij' + q, 'jij', `Doe jij het`, q]), ['ikdoe', 'ikdoe', 'Ik doe het', '']].map(([id, p, n, q]) => `<button type="button" class="vl" data-doe="s-${id}"><img class="groot" src="assets/deal/t-${p}.webp" alt="">${q ? `<img src="${WT.kop(q)}" alt="${N(q)}">` : ''}<small>${n}</small></button>`).join('')}</div></div>`; };

  /* ---------- iets kiezen: een gebied of een speler ---------- */
  const kiezer = () => { if (!kies) return '';
    const mu = `<span class="km">${WT.munt(kies.id)}</span>`;
    if (kies.spelers) return `<div class="pop spelers"><h3>Wie moet er aangevallen worden?</h3><div>${kies.spelers.map(q => `<button type="button" class="chip" data-doe="k${q}" style="--k:${PC[q]};--t:${PT[q]};--r:${PR[q]}">${WT.kopImg(q, { st: 'leeg' })}<b>${N(q)}</b></button>`).join('')}</div>${knop('kniet', 'Toch niet')}</div>`;
    if (kies.pop) { const w = tel() ? 366 : 760, h = tel() ? 430 : 560; return `<div class="pop land-pop">${WT.kaart('popland', WT.passend(kies.kan, w, h, tel() ? 700 : 900), kies.kan).replace('<svg', `<svg style="width:${w}px;height:${h}px"`)}<div class="kbalk">${mu}<b>${kies.tekst}</b>${knop('kniet', 'Toch niet')}</div></div>`; }
    return `<div class="kbalk los">${mu}<b>${kies.tekst}</b>${knop('kniet', 'Toch niet')}</div>`; };

  const teken = () => {
    if (!wortel) return; wortel.className = `deal v${nr} ${open ? 'open' : ''} ${kies && !kies.pop && !kies.spelers ? 'kiest' : ''} ${kies && (kies.pop || kies.spelers) ? 'heeftpop' : ''} f-${D.fase} ${D.van !== undefined ? 'kreeg' : ''} ${sleep && sleep.land ? 'sleept-land' : ''}`;
    if (!open) { wortel.innerHTML = ''; bus.lichtUit(); return; }
    const inh = D.fase === 'sein' ? sein() + `<div class="acties">${knop('seinuit', 'Terug')}</div>` : [een, drie, bord][nr - 1]() + `<div class="onderkant">${D.van !== undefined && !D.anders ? (bus.waar ? bus.waar(D) : '') : la() + uitleg()}${voet()}</div>`;
    wortel.innerHTML = `<div class="donker" data-doe="dicht"></div><div class="inhoud">${inh}</div>${kiezer()}`;
    WT.zwaai(wortel, id => { const q = id[0] === 's' || id[0] === 'm' ? +id[1] : met(); return q === undefined ? 0 : WR.hoek(mening(q)); });
    wortel.querySelectorAll('.nieuw').forEach(e => gsap.from(e, { y: -46, scale: 1.25, duration: .34, ease: 'bounce.out', clearProps: 'transform' })); D.laatste = undefined;
    const s = wortel.querySelector('.stempel'); if (s) gsap.from(s, { scale: 2.6, opacity: 0, rotate: -25, duration: .28, ease: 'power3.in' });
    if (D.fase === 'nee') wortel.querySelectorAll('.zij.hem .kop,.unit:not(.dof) .kop').forEach(e => gsap.fromTo(e, { rotate: -9 }, { rotate: 0, duration: .5, ease: 'elastic.out(2,.2)' }));
    if (fout) { fout = 0; const u = wortel.querySelector('.uitleg'); if (u) gsap.fromTo(u, { x: -10 }, { x: 0, duration: .4, ease: 'elastic.out(1.6,.25)' }); }
    if (kies && kies.kan && !kies.pop) bus.licht(kies.kan); else if (!sleep) bus.lichtUit();
  };
  const mis = t => { bericht = t; fout = 1; teken(); clearTimeout(klok); klok = setTimeout(() => { bericht = ''; if (!sleep && open && !kies) teken(); }, 3400); };

  /* ---------- leggen ---------- */
  const zetNaar = q => { D.naar = q; D.fase = 'maak'; for (const k of ['mij', 'hem']) D[k] = D[k].filter(t => !(t.k === 'aanval' && t.q === q) && !(k === 'hem' && t.k === 'wending' && S.o[t.f] !== q)); if (D.straf !== undefined && S.o[D.straf] !== q) D.straf = undefined; };
  const plaats = (id, k, x = {}) => {
    const nee = WR.magNiet(D, id, k, beurt()); if (nee) return mis(nee);
    const t = WR.la(id); bericht = '';
    if (t.gebied && x.f === undefined) { const kan = WR.kan(id, k, nr === 2 ? undefined : met()); if (!kan.length) return mis('Daar is nu geen gebied voor.');
      kies = { id, kan, pop: nr === 2 || tel() && nr === 1, tekst: { wending: 'Welk gebied wordt beschermd?', vrede: 'Waar is het vrede?', dreigO: 'Waar valt anders Het Oordeel?', dreigA: 'Welk gebied val je anders aan?' }[id], klaar: f => plaats(id, k, { f }) }; keus = null; return teken(); }
    if (t.speler && x.q === undefined) { const l = AND().filter(q => q !== met() || nr === 2); kies = { id, spelers: l, klaar: q => plaats(id, k, { q }) }; keus = null; return teken(); }
    WR.leg(D, id, k, x); D.laatste = WR.dreigt(id) ? 'zwaard' : D[k][D[k].length - 1].nr; kies = null; keus = null; if (nr === 2 && x.f !== undefined && id !== 'vrede') D.kijk = S.o[x.f]; teken(); };
  /* voorstel 3: losgelaten op een speler of op een gebied */
  const opSpeler = (id, p) => {
    if (id === 'aanval') { if (p === WR.ik) return mis('Leg hem op wie er aangevallen moet worden.'); if (met() === undefined || met() === p) { if (D.van !== undefined) return mis(`${N(p)} valt zichzelf niet aan.`); zetNaar(AND().filter(q => q !== p).sort((a, b) => stopkans(S, b, p) - stopkans(S, a, p))[0]); } return plaats(id, 'mij', { q: p }); }
    if (WR.la(id).gebied) return mis('Deze leg je op een gebied.');
    if (p !== WR.ik) { if (D.van === undefined && D.naar !== p) zetNaar(p); return plaats(id, 'hem'); }
    if (met() === undefined) return mis('Tik eerst op de speler van wie je iets wilt.'); plaats(id, 'mij'); };
  const opGebied = (id, f) => { const o = S.o[f]; if (id === 'wending' || WR.dreigt(id)) { if (D.naar !== o) zetNaar(o); return plaats(id, 'hem', { f }); }
    if (id === 'vrede') { if (o > 0 && D.van === undefined) { if (D.naar !== o) zetNaar(o); return plaats(id, 'hem', { f }); } if (met() === undefined) return mis('Tik eerst op de speler van wie je vrede wilt.'); return plaats(id, o === met() ? 'hem' : 'mij', { f }); }
    mis('Deze leg je op een kelk.'); };

  /* ---------- versturen en antwoorden ---------- */
  const stuur = q => { if (D.van === undefined) { if (nr === 2) { D.naar = q; D.kijk = q; } } const v = WR.voorstel(D, q), mag = bus.magSturen && bus.magSturen(v, D); if (mag) return mis(mag); const echt = bus.stuurEcht && bus.stuurEcht(v, D); if (typeof echt === 'string') return mis(echt); if (echt) return;
    const o = WR.antwoordVan(D, q); D.fase = 'denkt'; keus = null; bericht = ''; teken();
    clearTimeout(klok); klok = setTimeout(() => { if (!open || D.fase !== 'denkt') return; D.uit = o; if (o.ja) D.fase = 'ja'; else if (o.tegen) { D.fase = 'tegen'; const t = o.tegen.geef[o.tegen.geef.length - 1]; WR.leg(D, WR.idVan(t), 'hem', { ...(t.f === undefined ? {} : { f: t.f }), ...(t.q === undefined ? {} : { q: t.q }), erbij: 1 }); D.laatste = D.hem[D.hem.length - 1].nr; } else D.fase = 'nee'; if (bus.uitslag) bus.uitslag(v, o, D); teken(); }, 1100); };
  const doe = a => {
    if (a === 'dicht') { if (kies) { kies = null; return teken(); } return sluit(); }
    if (a === 'klaar') return sluit(true);
    if (a[0] === 'q') { if (D.van !== undefined || D.fase === 'denkt') return; if (D.fase === 'sein') D.fase = 'maak'; zetNaar(+a[1]); bericht = ''; return teken(); }
    if (a === 'sein' || a === 'seinuit') { D.fase = D.fase === 'sein' ? 'maak' : 'sein'; return teken(); }
    if (a.startsWith('s-')) { const s = a.slice(2); sluit(); return bus.sein(s.startsWith('jij') ? 'jij' : s, s.startsWith('jij') ? +s[3] : undefined); }
    if (a === 'kort' || a === 'lang') { D.lang = a === 'lang'; return teken(); }
    if (a.startsWith('stuur')) return stuur(+a.slice(5));
    if (a.startsWith('kijk')) { D.kijk = +a[4]; return teken(); }
    if (a === 'kniet') { kies = null; return teken(); }
    if (/^k\d/.test(a)) { const k = kies; kies = null; return k.klaar(+a[1]); }
    if (a === 'pasaan') { D.hem.forEach(t => delete t.erbij); D.fase = 'maak'; return teken(); }
    if (a === 'tegenja' || a === 'neem') { if (bus.neem) bus.neem(a, D); D.fase = 'ja'; D.uit = null; return teken(); }
    if (a === 'anders') { D.oud = JSON.stringify([D.mij, D.hem, D.lang, D.straf, D.met]); D.anders = true; return teken(); }
    if (a === 'terug') { [D.mij, D.hem, D.lang, D.straf, D.met] = JSON.parse(D.oud); if (D.straf === null) D.straf = undefined; D.anders = false; return teken(); }
    if (a === 'negeer') { if (bus.negeer) bus.negeer(D); return sluit(); }
  };
  const begin = (d = {}) => { D = Object.assign(WR.NIEUW(), d); kies = null; keus = null; bericht = ''; open = true; WR.schoon(); teken(); };
  const sluit = klaar => { open = false; kies = null; teken(); bus.dicht && bus.dicht(klaar, D); };

  /* ---------- slepen en tikken ---------- */
  const plek = (x, y) => { for (const e of document.elementsFromPoint(x, y)) { if (e.closest('.geest')) continue; const s = e.closest('.schaal'), w = e.closest('.weeg'), p = e.closest('[data-speler]'); if (p) return { speler: +p.dataset.speler }; if (s) return { kant: s.dataset.kant }; if (w && !w.closest('.mini')) { const r = w.getBoundingClientRect(); return { kant: x < r.left + r.width / 2 ? 'mij' : 'hem' }; } if (e.closest('.la,.acties')) return { la: 1 }; } return {}; };
  const landTok = s => nr === 3 && s && (['vrede', 'wending', 'dreigO', 'dreigA'].includes(s));
  const neer = e => { if (!open) return; const a = e.target.closest('[data-la]'), o = keus ? null : e.target.closest('[data-op]'); if (!a && !o || (a || o).disabled || D.fase !== 'maak' || D.van !== undefined && !D.anders) return; e.preventDefault(); sleep = { id: a ? a.dataset.la : null, op: o ? o.dataset.op : null, el: a || o, x: e.clientX, y: e.clientY, p: e.pointerId, bezig: false }; };
  const beweeg = e => { const s = sleep; if (!s || e.pointerId !== s.p) return; const sc = bus.schaal();
    if (!s.bezig) { if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 7) return; s.bezig = true;
      if (s.op) { const [k, i] = s.op.split(':'); s.kant = k; s.tok = k === 'zwaard' ? { k: 'zwaard', f: D.straf, met: D.met } : D[k][+i]; s.id = WR.idVan(s.tok); }
      const nee = s.op ? '' : s.id === 'kaart' && WR.magNiet(D, s.id, 'hem', beurt()); if (nee) { sleep = null; return mis(nee); }
      const g = s.geest = document.createElement('div'); g.className = 'geest'; const w = (tel() ? 62 : 92) * sc; g.style.width = g.style.height = w + 'px'; g.innerHTML = WT.munt(s.id, s.tok || {}); document.body.append(g);
      s.el.style.opacity = s.op ? 0 : .35; wortel.classList.add('sleept'); if (landTok(s.id) && !s.op) { s.land = WR.kan(s.id, 'hem', D.van !== undefined ? D.van : undefined); wortel.classList.add('sleept-land'); bus.licht(s.land); } if (nr === 3 && !landTok(s.id)) bus.kelken(true); }
    const op = s.tel || e.pointerType === 'touch' ? -46 : 0; s.geest.style.transform = `translate(${e.clientX}px,${e.clientY + op}px) translate(-50%,-50%)`;
    const d = plek(e.clientX, e.clientY); wortel.querySelectorAll('.schaal').forEach(z => z.classList.toggle('boven', d.kant === z.dataset.kant)); if (s.land) bus.wijs(s.f = bus.raak(s.land, e.clientX, e.clientY + op)); };
  const los = e => { const s = sleep; if (!s || e.pointerId !== s.p) return; sleep = null;
    if (!s.bezig) { if (e.type !== 'pointerup') return; if (s.op) { const [k, i] = s.op.split(':'); WR.haal(D, k, +i); bericht = ''; } else { keus = keus === s.id ? null : s.id; bericht = ''; } return teken(); }
    s.geest.remove(); wortel.classList.remove('sleept', 'sleept-land'); bus.lichtUit(); bus.kelken(false); const d = e.type === 'pointerup' ? plek(e.clientX, e.clientY) : {};
    if (s.op) { const [k, i] = s.op.split(':'); if (d.kant === k || k === 'zwaard' && d.kant === 'hem') return teken(); const { f, q } = s.tok, x = {}; if (f !== undefined) x.f = f; if (q !== undefined) x.q = q;
      if (d.kant) { const nee = WR.magNiet(D, s.id, d.kant, beurt()); if (nee) return mis(nee); WR.haal(D, k, +i); return plaats(s.id, d.kant, x); } WR.haal(D, k, +i); return teken(); }
    if (s.land && s.f !== undefined && !d.la) return opGebied(s.id, s.f);
    if (nr === 3 && d.speler !== undefined) return opSpeler(s.id, d.speler);
    if (d.kant) { if (met() === undefined && nr !== 2) return mis('Kies eerst met wie.'); return plaats(s.id, d.kant); } teken(); };
  const klik = e => { if (!open) return; const d = e.target.closest('[data-doe]'), f = e.target.closest('.kan[data-f]');
    if (f && kies && kies.kan) { const k = kies; kies = null; bus.lichtUit(); return k.klaar(+f.dataset.f); }
    if (keus && !(d && !d.matches('.donker'))) { const p = plek(e.clientX, e.clientY); if (p.kant) { if (met() === undefined && nr !== 2) return mis('Kies eerst met wie.'); return plaats(keus, p.kant); } }
    if (d) doe(d.dataset.doe); };
  /* in voorstel 3 mag je ook tikken in plaats van slepen: eerst het symbool, dan de kelk */
  const tikSpeler = p => { if (!open || nr !== 3 || D.fase !== 'maak' || D.van !== undefined && !D.anders) return false; if (keus) opSpeler(keus, p); else if (p !== WR.ik && D.van === undefined) { zetNaar(p); teken(); } return true; };
  const hang = (el, b) => { wortel = el; bus = b; el.addEventListener('pointerdown', neer); addEventListener('pointermove', beweeg); addEventListener('pointerup', los); addEventListener('pointercancel', los); };
  return { hang, klik, teken, begin, sluit, tikSpeler, get open() { return open; }, get D() { return D; }, get nr() { return nr; }, set nr(n) { nr = n; kies = null; keus = null; }, get kiest() { return kies; } };
})();
