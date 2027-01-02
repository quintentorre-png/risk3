/* LEGERBLAD · alles wat je op het bord zelf doet: legers zetten, bouwen, verplaatsen, kiezen wie je aanvalt, een oordeel leggen.
   Je tikt op het bord en het gebeurt. Ernaast staat groot wat er nog te doen is (Q, 28-12 01:00 UTC: zetten en bouwen door te tikken, verplaatsen per
   leger, een betere verder-knop met veel meer tijd). Bij verplaatsen en aanvallen staan de legers van een gebied er los: wie naar voren stapt, gaat.
   Eén blad voor elk scherm, getekend op 390 breed: over het perkament, onder het bord op een telefoon, en met een eigen kaartje als het bord op de tv staat.
   Het blad leest de stand en ui, en antwoordt met tik(), zeg() en terug(). */
const LEGERBLAD = (() => {
  const TYPES = ['aanval', 'over', 'loop', 'plaats', 'opzet', 'bouw', 'oogst', 'plaats1', 'bom', 'schuif', 'muur', 'zetmuur', 'voltooi', 'acties', 'steden'], TIJD = 15;
  const el = document.createElement('div'); el.id = 'legerblad'; el.hidden = true; document.body.appendChild(el);
  let oud = '', vakSleutel = '', vakStijl = '', veld, vorigVeld, klok = null, klokSleutel = '', knijp = null, wasTik = 0, gekozen = null;   // gekozen: [gebied, aantal] dat je zelf aantikte; dat blijft staan voor de volgende keer lopen
  const telefoon = () => document.body.classList.contains('telefoon'), los = () => telefoon() && !document.body.classList.contains('half');   // los: het bord staat ergens anders
  const v_ = () => typeof S !== 'undefined' && S && !S.einde && S.vraag;
  const mag = () => { const v = v_(); return !!v && TYPES.includes(v.t) && mens(v.p) && v.p === scherm && !ONLINE.tv && !ui.praat && !(S.pol && S.pol.wacht); };
  const beeldStad = { boer: 'boerderij', vest: 'vesting', toren: 'schutterstoren' };

  /* ---------- wat staat er per vraag: kop, uitleg, midden (html) en knoppen ---------- */
  const knop = (id, t, k = '') => `<button type="button" class="lb-knop ${k}" data-k="${id}">${t}</button>`;
  /* losse legers. n = zoveel gaan er, van = zoveel staan er, max = zoveel mogen er weg. De voorste stappen naar voren */
  const rij = (p, van, n, max) => { const br = rand() ? KAARTRAND.smal() ? Math.min(12, Math.max(8, van > 12 ? Math.ceil(van / 2) : van)) : van > 27 ? 11 : van > 12 ? 9 : van > 6 ? Math.ceil(van / 2) : 6 : van <= 3 ? 3 : van <= 8 ? 4 : van <= 15 ? 5 : van <= 24 ? 6 : Math.ceil(Math.sqrt(van * 1.5));
    return `<div class="lb-legers${max === undefined ? ' vast' : ''}" style="--b:${br};--r:${Math.ceil(van / br)}">${Array.from({ length: van }, (_, i) => `<button type="button" class="${i < n ? 'gaat' : ''}" ${max !== undefined && i < max ? `data-n="${i + 1}"` : 'disabled'} aria-label="${i + 1}">${OBEELD.stuk(p)}</button>`).join('')}</div>`; };
  const tel = (a, wa, b, wb, c) => `<div class="lb-tel"><p class="gaat"><b>${a}</b>${wa}</p>${b === undefined ? '' : `<p><b>${b}</b>${wb}</p>`}${c === undefined ? '' : `<p><b>${c}</b>over</p>`}</div>`;
  const prent = (...l) => `<div class="lb-prent">${l.map(x => `<img src="assets/${x}.webp" alt="">`).join('')}</div>`;
  const terugKnop = () => kanTerug() ? [knop('terug', 'Terug')] : [];
  const VERDER = () => `<button type="button" class="lb-verder" data-k="klaar"><i></i><b>Verder</b><span></span></button>`;
  const wat = {
    plaats: v => v.over ? { kop: 'Zet je legers neer', zin: (v.waarom === 'contract' ? 'De beloning van je contract. ' : '') + 'Tik op je gebieden. Elke tik is 1 leger.', html: (rand() ? '' : rij(v.p, v.over, 0)) + tel(v.over, 'nog te zetten'), knop: [...(v.over > 1 && ui.laatst !== undefined && S.o[ui.laatst] === v.p ? [knop('rest', `Alle ${v.over} in ${naam(ui.laatst)}`)] : []), ...terugKnop()] } : { kop: 'Alles staat', html: '', knop: terugKnop(), verder: 1 },
    opzet: v => v.groepen.length && OPZETVAK.aan() ? { html: rij(v.p, v.groepen[0], v.groepen[0]), knop: terugKnop(), ...OPZETVAK.wat.opzet(v) } : v.groepen.length ? { kop: `Waar komen er ${v.groepen[0]}?`, zin: 'Tik op een van je gebieden. Dat mag steeds hetzelfde zijn.', html: rij(v.p, v.groepen[0], v.groepen[0]) + (S.los && v.groepen.length === REGELS.startGroepen.length ? `<p class="lb-zin">Geloot: ${metVelden(S.los[v.p].map(naam).join(' en '))}.</p>` : v.groepen.length > 1 ? `<p class="lb-zin">Hierna nog ${v.groepen.slice(1).join(', ').replace(/, (\d+)$/, ' en $1')}.</p>` : ''), knop: terugKnop() } : { kop: 'Alles staat', html: '', knop: terugKnop(), verder: 1 },
    oogst: v => ({ kop: 'Waar oogst je?', zin: v.sterk ? 'Tik op een gebied van jou. Daar komen 2 legers bij, en in elk aangrenzend gebied van jou 1.' : 'Tik op een gebied. Daar komen 2 legers bij, en in elk aangrenzend gebied 1, ook bij een ander.', html: prent('stad/boerderij'), knop: terugKnop() }),
    plaats1: v => ({ kop: `Waar komen er ${v.n}?`, zin: v.eigen ? 'Tik op een van je gebieden. Daarna kies je een upgrade.' : 'Tik op een gebied. Is het van een ander, dan krijgt die de legers.', html: rij(v.p, v.n, v.n), knop: terugKnop() }),
    bom: v => ({ kop: 'Waar valt het oordeel?', zin: (v.sterk || ui.f !== undefined ? '' : 'Tik op een gebied dat aan jouw land grenst. ') + 'De steden en muren daar gaan kapot. Er blijft 1 leger over, met een vesting de helft.', html: ui.f === undefined ? prent('sym/oordeel-r') : `<div class="lb-doel">${S.a[ui.f] ? OBEELD.stuk(S.o[ui.f]) + `<b>${S.a[ui.f]}</b>` : ''}<p>${naam(ui.f)}</p></div>`, knop: [...(ui.f === undefined ? [] : [knop('bom', 'Laat het vallen', 'goud')]), ...terugKnop()] }),
    /* De Vrouw met de upgrade: twee muren om het gebied dat werd aangevallen */
    muur: v => { const n = MUUR.nodig(v), k = MUUR.gekozen().length; return { kop: k < n ? `Nog ${n - k} ${n - k === 1 ? 'muur' : 'muren'}` : 'Zo komen ze te staan', zin: k < n ? `Tik op het gebied dat je wilt afsluiten van ${naam(v.f)}.` : 'De muren blijven staan.', html: tel(k, `van de ${n} muren`), knop: [...(k < n ? [] : [knop('muur', 'Zet ze neer', 'goud')]), ...(k ? [knop('anders', 'Andere grens')] : [])] }; },
    /* De Waterspuwers zetten zelf een muur */
    zetmuur: v => { const klaar = ui.van !== undefined && ui.naar !== undefined; return { kop: klaar ? 'Hier komt je muur' : 'Waar komt je muur?', zin: klaar ? `Tussen ${naam(ui.van)} en ${naam(ui.naar)}. Hij blijft staan, en jij loopt er gewoon doorheen.` : ui.van === undefined ? 'Tik op een gebied van jou aan de rand van je land.' : `Tik op het gebied dat je wilt afsluiten van ${naam(ui.van)}.`, html: prent('stuk/muur-steen'), knop: [...(klaar ? [knop('zetmuur', 'Zet neer', 'goud')] : []), ...(ui.van === undefined ? [] : [knop('anders', 'Anders')]), ...(v.vast ? [] : [knop('klaar', 'Geen muur')]), ...terugKnop()] }; },
    /* De Zwarte Magiër: een contract voltooien zonder te veroveren */
    voltooi: v => ({ kop: 'Welk contract voltooi je?', zin: 'Je krijgt de beloning zonder het gebied te veroveren. Er komt een nieuw contract voor terug.', html: `<div class="lb-bouw lb-pact">${S.pact[v.p].c.map(c => `<button type="button" data-k="voltooi" data-s="${c.f}"><img src="assets/${[`gevecht/leger${v.p}`, 'kaart/arcana/rug', 'stad/vesting'][c.k]}.webp" alt=""><span><b>${CONTRACT.woord(c.k, CONTRACT.loon(v.p, c.k))}</b>${naam(c.f)}</span></button>`).join('')}</div>`, knop: terugKnop() }),
    /* De Opmars, en het laatste deel van Het Beloofde Land: jij kiest wat je doet */
    acties: v => { const t = { aanval: ['sym/zwaarden-r', 'Val aan', 'een gebied ernaast'], bouw: ['stad/vesting', 'Bouw een stad', 'op een vrije plek'], loop: ['sym/laars-r', 'Verplaats', 'zover je wilt door je eigen land'], tien: ['sym/laars-r', 'Verplaats 10', 'elk leger kost 1 per grens'], drie: [`gevecht/leger${v.p}`, 'Plaats 3 legers', 'in je eigen land'] };
      return { kop: 'Wat doe je nu?', zin: v.kies ? `Je mag nog ${v.kies} van deze kiezen${v.doen.loop ? ', en je legers verplaatsen' : ''}.` : 'In de volgorde die je wilt.', html: `<div class="lb-bouw">${v.lijst.map(k => `<button type="button" data-k="actie" data-s="${k}"><img src="assets/${t[k][0]}.webp" alt=""><span><b>${t[k][1]}</b>${t[k][2]}</span></button>`).join('')}</div>`, knop: [knop('klaar', 'Klaar'), ...terugKnop()] }; },
    /* na een verovering: de steden overnemen of allemaal vernietigen */
    steden: v => ({ kop: `${v.n === 1 ? 'Een stad' : v.n + ' steden'} veroverd`, zin: `In ${naam(v.f)}. Neem je ${v.n === 1 ? 'hem' : 'ze'} over, of breek je ${v.n === 1 ? 'hem' : 'ze allemaal'} af?`, html: `<div class="lb-bouw">${[['houd', `stad/${beeldStad[S.c[v.f][0]]}`, 'Overnemen', v.n === 1 ? 'de stad is van jou' : 'ze zijn van jou'], ['sloop', `gevecht/leger${v.p}`, 'Vernietigen', `je krijgt ${leg1(v.n * REGELS.sloopLegers)}`]].map(([k, b, t, z]) => `<button type="button" data-k="stedenkeus" data-s="${k}"><img src="assets/${b}.webp" alt=""><span><b>${t}</b>${z}</span></button>`).join('')}</div>`, knop: [] }),
    schuif: v => ({ kop: 'Stuur het oordeel weg', zin: `Het ligt in ${naam(v.f)}. Tik op een buurgebied.`, html: `<div class="lb-prent">${SYM.img('schuif-r', '')}</div>`, knop: terugKnop() }),
    bouw: v => { const f = ui.f; if (v.opzet && OPZETVAK.aan()) return { knop: terugKnop(), ...OPZETVAK.wat.bouw(v) }; if (f === undefined) return { kop: v.opzet ? 'Waar komt je stad?' : v.van > 1 ? `Stad ${v.nr} van de ${v.van}` : 'Waar bouw je?', zin: (v.contract ? 'De beloning van je contract. ' : '') + 'Tik op een van je gebieden. In een hoofdstad en in de woestijn kan het niet.', html: prent('stad/boerderij', 'stad/vesting', 'stad/schutterstoren'), knop: [...(v.opzet ? [] : [knop('klaar', 'Niet bouwen')]), ...terugKnop()] };
      return { kop: 'Wat bouw je?', html: `<div class="lb-bouw">${Object.keys(STAD).filter(s => kanStad(S, f, s)).map(s => `<button type="button" data-k="stad" data-s="${s}"><img src="assets/stad/${beeldStad[s]}.webp" alt=""><span><b>${STAD[s][0]}</b>${STAD[s][1]}</span></button>`).join('')}</div>`, knop: [knop('anders', 'Ander gebied')] }; },
    loop: v => { const l = lopers(S, v.p, v), kan = Object.keys(l).length, thuis = 'Verplaats je legers'; if (ui.van !== undefined && !l[ui.van]) ui.van = undefined;
      const klaar = knop('klaar', 'Klaar', 'goud'), over = v.vrij ? '' : (los() || rand() ? '' : rij(v.p, v.over, 0)) + tel(v.over, 'beweging over');
      if (!kan) return { kop: v.over ? 'Niemand kan nog lopen' : 'Iedereen is er', html: '', knop: terugKnop(), verder: 1 };
      if (ui.van === undefined) return { kop: v.strijd !== undefined ? thuis : 'Verplaats legers', zin: v.strijd !== undefined ? 'Haal versterking of trek legers weg. Tik op het gebied waar ze weggaan.' : v.vrij ? 'Zover je wilt door je eigen land. Tik op het gebied waar ze weggaan.' : 'Tik op het gebied waar ze weggaan.', html: over, knop: [klaar, ...terugKnop()] };
      const max = Math.max(...Object.values(l[ui.van])); ui.max = max; ui.n = Math.max(1, Math.min(max, ui.n || (gekozen && gekozen[0] === ui.van ? gekozen[1] : max)));
      return { kop: v.strijd !== undefined ? thuis : 'Wie gaan er?', zin: ui.ver !== undefined && l[ui.van][ui.ver] ? `Naar ${naam(ui.ver)} ${l[ui.van][ui.ver] === 1 ? 'kan er maar 1' : `kunnen er maar ${l[ui.van][ui.ver]}`}. Tik er nog eens op om te gaan.` : 'Tik aan hoeveel er gaan, en dan op het bord waarheen.' + (v.vrij ? '' : ' Elk leger kost 1 beweging per grens.'), html: rij(v.p, S.a[ui.van], ui.n, max) + tel(ui.n, ui.n === 1 ? 'gaat' : 'gaan', S.a[ui.van] - ui.n, S.a[ui.van] - ui.n === 1 ? 'blijft' : 'blijven', v.vrij ? undefined : v.over), knop: [...(kan > 1 ? [knop('anders', 'Ander gebied')] : []), klaar, ...terugKnop()] }; },
    /* na een gewonnen aanval: hoeveel legers gaan er over? Allemaal mag, dan blijft het oude gebied leeg achter (Q, 28-12 22:18) */
    over: v => { ui.max = v.max; ui.n = Math.max(1, Math.min(v.max, ui.n || v.max - 1)); const blijft = v.max - ui.n;
      return { kop: 'Gewonnen! Wie gaan er over?', zin: blijft ? `Tik aan hoeveel er naar ${naam(v.naar)} gaan.` : `Gaat iedereen, dan blijft ${naam(v.van)} leeg achter en is het van niemand meer.`, html: rij(v.p, v.max, ui.n, v.max) + tel(ui.n, ui.n === 1 ? 'gaat over' : 'gaan over', blijft, blijft === 1 ? 'blijft' : 'blijven'), knop: [knop('over', blijft ? 'Ga over' : 'Iedereen gaat over', 'goud')] }; },
    aanval: v => { const niet = v.nr === 2 || v.doel !== undefined || v.kaart === 14 || !kanTerug() ? [knop('niet', 'Niet aanvallen')] : [], extra = v.heer ? `Met ${naamVan(S, v.p, v.kaart)} heb je 1 schutterstoren extra.` : v.sloop ? `Steden daar gaan kapot. Je krijgt ${v.sloop} legers per stad.` : v.doel !== undefined ? 'Je valt aan waar het oordeel viel.' : v.nr === 2 ? 'Deze aanval is zonder De Heer.' : '';
      const op = rand() ? 'omhoog staat' : 'oplicht', zwaard = prent('sym/zwaarden-r'), eigen = v.nr === 2 ? 'Je tweede aanval' : '';
      if (vanAanval() === undefined) return { kop: eigen || 'Met welk leger val je aan?', zin: `${eigen ? 'Met welk leger val je aan? ' : ''}Tik op een gebied van jou dat ${op}. ${extra}`, html: zwaard, knop: [...niet, ...terugKnop()] };
      if (ui.naar === undefined) return { kop: ui.van === undefined && eigen || 'Wie val je aan?', zin: `Tik op een gebied dat ${op}. ${extra}`, html: zwaard, knop: [...(vanaf().length > 1 ? [knop('anders', 'Ander leger')] : []), ...niet, ...terugKnop()] };
      ui.max = ui.n = S.a[ui.van]; /* al je legers vechten mee; hoeveel er overgaan kies je na de winst (Q, 28-12 22:18) */ const vrij = leegVeld(S, ui.naar), q = S.o[ui.naar], w = vrij ? 0 : pct(kansOp(S, ui.van, ui.naar, v.heer || 0)[0]), vuur = isVulk(ui.naar) ? ' Gooi voor elk leger: bij 5 of 6 verbrandt het in de vulkaan.' : '';
      return { kop: vrij ? 'Daar is niemand' : `Tegen ${q < 0 ? 'de barbaren' : PN[q]}`, zin: extra + vuur, html: `<div class="lb-tegen">${OBEELD.stuk(v.p)}<b>${ui.n}</b>${vrij ? '' : `<span>tegen</span><b>${S.a[ui.naar]}</b>${OBEELD.stuk(q)}`}</div>`, knop: [knop('aanval', vrij ? 'Neem het over' : `Val aan!<small>Je wint ${w} van de 100 keer</small>`, 'goud'), ...(doelen(S, v.p, ui.van, v.doel).length > 1 ? [knop('anders', 'Ander doel')] : vanaf().length > 1 ? [knop('anders', 'Ander leger')] : [])] }; },
  };

  /* ---------- aanvallen: eerst met welk leger, dan wie (Q, 28-12 22:29 UTC). Kan maar één gebied aanvallen, dan is dat meteen gekozen ---------- */
  const vanaf = () => { return aanvallers(S, S.vraag.p, S.vraag.doel); };
  const vanAanval = () => { if (ui.van !== undefined) return ui.van; const l = vanaf(); return l.length === 1 ? l[0] : undefined; };
  /* waar het nu om gaat: je eigen legers, of wie je vanaf het gekozen gebied kunt aanvallen */
  const nuAanval = () => vanAanval() === undefined ? vanaf() : doelen(S, S.vraag.p, vanAanval(), S.vraag.doel);
  /* aantikken mag meer: een ander eigen leger wisselt meteen, en het gekozen leger nog eens gaat terug naar de eerste vraag */
  const kanAanval = () => [...new Set([...nuAanval(), ...(vanaf().length > 1 ? vanaf() : [])])];
  const tikAanval = f => { const van = vanAanval(); if (vanaf().includes(f)) { leeg(); if (f !== van) ui.van = f; } else { ui.van = van; ui.naar = f; ui.max = ui.n = S.a[van]; } };

  /* staat het blad er nog terwijl de vraag al beantwoord is (de zegels gaan net open), dan doet een tweede klik niets: anders antwoordt hij voor een ander */
  let blad = ''; const past = () => mag() && S.vraag.t === blad;
  const doe = b => { if (!past()) return; const v = S.vraag, k = b.dataset.k;
    if (k === 'terug') terug(); else if (k === 'klaar') zeg({ klaar: 1 }); else if (k === 'niet') zeg({}); else if (k === 'rest') zeg({ f: ui.laatst, n: v.over });
    else if (k === 'bom') zeg({ f: ui.f }); else if (k === 'muur') zeg({ n: MUUR.gekozen() }); else if (k === 'zetmuur') zeg({ van: ui.van, naar: ui.naar }); else if (k === 'voltooi') zeg({ f: +b.dataset.s }); else if (k === 'anders') { const van = v.t === 'aanval' && ui.naar !== undefined && doelen(S, v.p, ui.van, v.doel).length > 1 ? ui.van : undefined; leeg(); if (van !== undefined) ui.van = van; scherm_(); } else if (k === 'aanval') zeg({ van: ui.van, naar: ui.naar }); else if (k === 'over') zeg({ n: ui.n });
    else if (k === 'actie' || k === 'stedenkeus') zeg({ k: b.dataset.s }); else if (k === 'kiesstad') { if (ui.f !== undefined) zeg({ f: ui.f, s: b.dataset.s }); else { ui.stad = b.dataset.s; scherm_(); } } else if (k === 'stad') zeg({ f: ui.f, s: b.dataset.s });
    else if (k === 'kijk') { const l = [...kiesbaar()].sort((a, c) => T[a].c[0][0] - T[c].c[0][0]); veld = l[(l.indexOf(veld) + +b.dataset.d + l.length) % l.length]; teken(); } };
  /* wat de telefoon en de tv laten oplichten */
  const kiesbaar = () => S.vraag && S.vraag.t === 'aanval' && opties().length ? nuAanval() : [...opties()];
  const scherm_ = () => TEKEN();   // het hele scherm: het bord licht dan ook anders op
  /* tik op het derde leger: drie gaan er. Nog eens op het laatste dat gaat: dat blijft toch thuis. Je mag er ook overheen vegen */
  const zetN = (n, veeg) => { if (!veeg && n === ui.n) n = Math.max(1, n - 1); if (n === ui.n) return; ui.n = n; gekozen = [ui.van, n]; teken(); AANVALSTAP.teken(); };
  el.addEventListener('pointerdown', e => { const b = e.target.closest('[data-n]'); if (!b) return; knijp = +b.dataset.n; zetN(knijp); wasTik = performance.now(); try { e.target.releasePointerCapture(e.pointerId); } catch {} });
  addEventListener('pointermove', e => { if (!knijp) return; const b = document.elementFromPoint(e.clientX, e.clientY), q = b && b.closest && b.closest('#legerblad [data-n]'); if (q && +q.dataset.n !== knijp) { knijp = +q.dataset.n; zetN(knijp, true); } }, { passive: true });
  addEventListener('pointerup', () => { knijp = null; }); addEventListener('pointercancel', () => { knijp = null; });
  el.addEventListener('click', e => { const land = e.target.closest('#landje'); if (land) { const f = TKAART.raak(kiesbaar(), e), pl = S.vraag.t === 'plaats'; veld = f; tik(f); if (pl && S.vraag && S.vraag.t === 'plaats') { ui.laatst = f; teken(); } return; }
    const n = e.target.closest('[data-n]'); if (n) { if (performance.now() - wasTik > 700 && e.detail === 0) zetN(+n.dataset.n); return; } const b = e.target.closest('[data-k]'); if (b) doe(b); });

  /* ---------- de verder-knop: hij loopt zichtbaar leeg en gaat dan vanzelf. Raak je iets aan, dan begint de tijd opnieuw ---------- */
  const stop = () => { clearInterval(klok); klok = null; klokSleutel = ''; };
  const start = () => { const sl = JSON.stringify([S.beurt, S.rd, S.vraag, S.a]); if (klok && klokSleutel === sl) return; stop(); klokSleutel = sl; let over = TIJD * 1000, t0 = performance.now();
    const loopt = () => { const nu = performance.now(), b = el.querySelector('.lb-verder'); if (!b || !mag()) { stop(); return; } if (!document.hidden && !document.querySelector('dialog[open]')) over -= Math.min(500, nu - t0); t0 = nu;
      b.querySelector('i').style.transform = `scaleX(${Math.max(0, over / TIJD / 1000)})`; b.querySelector('span').textContent = Math.max(0, Math.ceil(over / 1000)); if (over <= 0) { stop(); zeg({ klaar: 1 }); } };
    opnieuw = () => { over = TIJD * 1000; }; klok = setInterval(loopt, 100); loopt(); };
  let opnieuw = () => {}; addEventListener('pointerdown', () => opnieuw(), true);

  /* waar het blad ligt: over het perkament (boven het woord Menu), of onder de kop van het telefoonblad */
  const rand = () => !telefoon() && KAARTRAND.aan();   // op de tarotkaart: een klein vel op de plek van Deal en Pas, zo hoog als nodig
  const plek = () => { let r; if (rand() && OPZETVAK.aan()) { const s = OPZETVAK.stijl(); if (s) { el.style.cssText = s; return 600; } } if (rand()) { const t = KAARTRAND.taakvak(); if (!t) return false; el.style.cssText = `right:${innerWidth - t.rechts}px;bottom:${innerHeight - t.onder}px;width:${t.breed}px;transform-origin:100% 100%;transform:scale(${t.schaal})`; return 600; }
    if (telefoon()) { const t = document.getElementById('tel').getBoundingClientRect(), k = document.querySelector('#tel .t-kop'), y = k ? k.getBoundingClientRect().bottom : t.top; r = { x: t.left, y, w: t.width, h: t.bottom - y }; }
    else { const p = document.getElementById('z-perkament'), m = document.getElementById('menu'); if (!p) return false; const a = p.getBoundingClientRect(), o = m && m.getBoundingClientRect().height ? m.getBoundingClientRect().top - 6 : a.bottom; r = { x: a.left + 4, y: Math.max(0, a.top) + 6, w: Math.min(a.right, innerWidth) - a.left - 10, h: o - Math.max(0, a.top) - 6 }; }
    if (!r.w) return false; const s = r.w / 390; el.style.cssText = `left:${r.x}px;top:${r.y}px;width:390px;height:${Math.floor(r.h / s)}px;transform:scale(${s})`; return Math.floor(r.h / s); };

  /* het gebied waar je net klikte: daar komt het vel naast (Q, 28-12 22:39 UTC). Zet of verplaats je er meer, dan blijft het bij de laatste. Nog niets aangeklikt: rechtsonder */
  let klikWas = {};
  const geklikt = v => { const nu = v.t === 'over' ? v.naar : v.t === 'schuif' || v.t === 'muur' || v.t === 'steden' ? v.f : v.t === 'plaats' ? ui.laatst : v.t === 'loop' || v.t === 'zetmuur' ? ui.van : ui.f, sl = v.t + v.p + S.rd + S.beurt;
    if (klikWas.sl !== sl) klikWas = { sl }; if (nu !== undefined) klikWas.f = nu; return nu ?? (['plaats', 'loop'].includes(v.t) ? klikWas.f : undefined); };
  const teken = () => {
    if (!mag() || S.vraag.t !== 'loop') gekozen = null;
    if (!mag()) { if (!el.hidden) { el.hidden = true; el.innerHTML = oud = ''; stop(); } return; }
    if (ANI.straks && el.hidden) return;   // eerst zien wat er gebeurde
    const v = S.vraag, w = wat[v.t](v), kl = [v.t, telefoon() ? 'tel' : rand() ? 'rand' : 'rol', los() ? 'los' : '', rand() && OPZETVAK.aan() ? 'opzetvak' : ''].join(' '); el.hidden = false; blad = v.t; const H = plek(); if (!H) { el.hidden = true; return; }
    let kaart = ''; const kan = los() ? kiesbaar() : []; if (kan.length) { if (!kan.includes(veld)) veld = ui.van !== undefined ? dichtbij(kan, ui.van) : kan[0]; const smal = v.t === 'bouw' && ui.f !== undefined || (v.t === 'loop' ? ui.van : v.t === 'aanval' ? ui.naar : undefined) !== undefined;
      if (!(v.t === 'bouw' && ui.f !== undefined)) kaart = `<div class="lb-kaart">${TKAART.teken(kan, veld, 390, Math.round(H * (smal ? .36 : v.t === 'loop' ? .5 : v.t === 'bom' || v.t === 'voltooi' || v.t === 'zetmuur' ? .42 : .56)), { van: v.t === 'aanval' ? vanAanval() : ui.van, f: ui.naar ?? ui.f })}${kan.length > 1 ? `<button type="button" class="lb-pijl" data-k="kijk" data-d="-1" aria-label="Vorig gebied">‹</button><button type="button" class="lb-pijl r" data-k="kijk" data-d="1" aria-label="Volgend gebied">›</button>` : ''}</div>`; }
    const h = kaart + (telefoon() ? '' : `<h3>${w.kop}</h3>`) + (w.zin && !(los() && (v.t === 'loop' ? ui.van : v.t === 'aanval' ? ui.naar : undefined) !== undefined) ? `<p class="lb-zin">${w.zin}</p>` : '') + `<div class="lb-mid">${w.html}</div>` + `<div class="lb-knoppen">${w.verder ? VERDER() : ''}${w.knop.join('')}</div>`;
    el.className = kl; el.dataset.p = v.p; if (h !== oud) { oud = h; el.innerHTML = h; if (kaart) TKAART.glijd(); }
    if (rand() && !OPZETVAK.aan()) { const strijd = VECHTVAK.aan(), bij = strijd ? undefined : geklikt(v); if (strijd || bij !== undefined) { /* vlak bij waar je klikt of vecht, nooit eroverheen */
      const ook = strijd ? ui.naar === undefined ? nuAanval() : [] : opties().length < 30 ? opties().filter(f => f !== bij) : [], q = BORD.straks(WERELD.legerPlek(0)), sl = [bij, strijd && vanAanval(), ui.naar, ook, innerWidth, innerHeight, el.offsetHeight, Math.round(q.x), Math.round(q.y)].join();
      if (sl !== vakSleutel) { const u = KAARTRAND.taakvak().schaal; vakSleutel = sl; vakStijl = strijd ? VECHTVAK.stijl(el.offsetHeight, u, ook) : VECHTVAK.bij(el.offsetHeight, u, bij, v.t === 'over' ? [v.van] : [], ook); } el.style.cssText = vakStijl; } }
    if (w.verder && !ANI.straks) start(); else if (!w.verder) stop();
  };
  const dichtbij = (k, van) => { const a = PL[van].leg; return [...k].sort((x, y) => Math.hypot(PL[x].leg[0] - a[0], PL[x].leg[1] - a[1]) - Math.hypot(PL[y].leg[0] - a[0], PL[y].leg[1] - a[1]))[0]; };
  /* de kop hoort op de telefoon in de kop van het telefoonblad */
  const kop = v => wat[v.t](v).kop;
  addEventListener('resize', () => requestAnimationFrame(teken));
  new MutationObserver(() => teken()).observe(document.body, { attributes: true, attributeFilter: ['class'] });   // het telefoonblad gaat aan of uit
  return { TYPES, mag, teken, kop, kanAanval, nuAanval, vanAanval, tikAanval, wijst: () => ({ van: v_() && v_().t === 'aanval' ? vanAanval() : ui.van, naar: ui.naar, f: ui.f, n: ui.naar !== undefined ? ui.n : undefined, kan: kiesbaar().length > 30 ? undefined : kiesbaar() }), get open() { return !el.hidden; } };
})();
GROOT.push(...LEGERBLAD.TYPES);
