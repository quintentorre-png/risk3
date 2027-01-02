/* TELEFOON · je telefoon als controller: jouw kaarten, jouw minor arcana en wat jij nu moet kiezen. Het bord staat op de tv.
   Getekend op 390 breed; de hoogte volgt het toestel en het geheel schaalt mee, dus er scrolt niets. */
const TELEFOON = (() => {
  const vel = document.createElement('div'); vel.id = 'tel'; vel.hidden = true; document.body.appendChild(vel);
  const houder = document.createElement('div'), kast = document.createElement('div'); kast.hidden = true; kast.appendChild(houder); document.body.appendChild(kast);   // hier wacht het gewone paneel als het niet te zien is
  let i0 = 0, veld, H = 780, SC1 = 1, oud = '', nu = null, sleep = null, wasMijn = false, sleutel = '', thuis = null, handWas = '', knoppen = new Map();
  const st = TVRAAG.st, B = (t, naam_, k = '', uit = false) => `<button type="button" data-t="${t}" class="${k}" ${uit ? 'disabled' : ''}>${naam_}</button>`;
  const maat = () => { const { x, y, w, h } = ALLEEN.vak(); H = Math.max(600, Math.min(900, Math.round(390 * h / w))); SC1 = Math.min(w / 390, h / H); vel.style.cssText = `width:390px;height:${H}px;left:${x + (w - 390 * SC1) / 2}px;top:${y + (h - H * SC1) / 2}px;transform:scale(${SC1})`; };
  /* het gewone paneel verhuist mee, voor de paar schermen die de telefoon niet zelf tekent (een deal maken) */
  const wissel = aan => { const p = document.getElementById('paneel'); if (aan) { p.hidden = false; thuis = thuis || { ouder: p.parentNode, na: p.nextSibling }; houder.appendChild(p); } else if (thuis) { thuis.ouder.insertBefore(p, thuis.na); thuis = null; } vel.hidden = !aan; oud = ''; };

  /* is er niets te kiezen dan je beurt zelf, of speelt een ander, dan hangt hier het vaandel; vaan is wat er in plaats van 'daarna ...' op staat */
  const kop = (t, sub, vaan) => `<header class="t-kop">${OBEELD.klein(S.klein[scherm].length, 62)}${vaan !== undefined ? `<div class="t-vaandel vaandelplek" data-regel="${vaan.replace(/[&"<]/g, '')}"></div>` : `<div><strong style="font-size:${Math.max(19, Math.min(31, Math.floor(420 / t.length)))}px">${t}</strong>${sub ? `<small>${sub}</small>` : ''}</div>`}<span class="t-rechts">${B('menu', 'Menu', 't-menu')}${KAARTBLAD.mini()}</span></header>`;
  const rijen = l => { const reus = l.filter(k => k.k === 'reus'), rest = l.filter(k => k.k !== 'reus'); return `<div class="t-onder">${reus.map(k => B(k.id, k.t, 'go reus', k.uit)).join('')}${rest.length ? `<div class="t-rest n${rest.length}">${rest.map(k => B(k.id, k.t, k.k, k.uit)).join('')}</div>` : ''}</div>`; };
  const handHoog = extra => Math.min(470, H - 118 - extra);
  const wacht = () => { const w = S.pol && S.pol.wacht && S.pol.wacht.nu, p = w && w.geef && w.fase === 0 ? w.naar : OBEELD.beurtVan(); return !S.vraag || p < 0 ? 'Even wachten' : p === scherm ? (S.vraag.p === scherm ? 'Even wachten' : `Wacht op ${PN[S.vraag.p]}`) : w && w.geef ? `${PN[p]} denkt na` : `${PN[p]} is aan de beurt`; };

  /* ook als een ander speelt kun je een deal voorstellen */
  const dealBalk = () => { if (!ONLINE.aan || typeof DEALS === 'undefined' || !DEALS.kan()) return ''; knoppen.set('praat', { doe: TVRAAG.praat }); return `<div class="t-extra"><span></span>${B('praat', ic('vriend') + 'Deal', 't-klein t-dealknop go')}<span></span></div>`; };

  const teken = () => {
    if (sleep || vel.hidden) return; maat(); nu = TVRAAG.nu(); const v = S.vraag, sl = v ? [S.beurt, v.t, v.p, v.over, ui.van, ui.naar, ui.f, !!ui.praat].join() : '';
    if (sl !== sleutel) { if (!v || v.t !== sleutel.split(',')[1]) TVRAAG.schoon(); sleutel = sl; nu = TVRAAG.nu(); }
    const mijn = !!nu && !nu.einde; if (mijn && !wasMijn && navigator.vibrate) try { navigator.vibrate([60, 60, 60]); } catch {} wasMijn = mijn;
    knoppen = new Map(); const erbij = l => (l || []).forEach(k => k && knoppen.set(k.id, k)), back = mijn && !nu.blad && !(S.pol && S.pol.wacht) ? TVRAAG.terugStap(v) : null; if (back) knoppen.set('terug', { doe: back });
    let h = '', terugB = back ? B('terug', 'Terug', 't-klein') : '';
    if (!nu) { const l = S.hand[scherm]; i0 = Math.max(0, Math.min(i0, l.length - 1)); const w = wacht(); h = kop(w, '', OBEELD.beurtVan() < 0 ? undefined : / aan de beurt$|^Even wachten$/.test(w) ? S.rd && S.pas[scherm] ? 'jij hebt gepast' : '' : w) + (l.length ? TKAART.waaier(l, i0, handHoog(ONLINE.aan ? 110 : 130)) + TKAART.stippen(l, i0) : '<div class="t-midden"><p class="t-zin">Kijk naar ' + (ONLINE.aan ? 'de tv' : 'het bord') + '.</p></div>') + dealBalk() + ALLEEN.vlug(knoppen); }
    else if (nu.kan && !nu.kan.length) { erbij(nu.extra); h = kop(nu.kop, nu.sub) + '<div class="t-midden"><p class="t-zin">Er is nu geen gebied waar dat kan.</p></div>' + `<div class="t-extra">${terugB}<span></span>${(nu.extra || []).map(x => B(x.id, x.t, 't-klein')).join('')}</div>`; }
    else if (nu.kan) {
      const k = [...nu.kan]; if (!k.includes(veld)) veld = k.includes(ui.laatst) ? ui.laatst : ui.van !== undefined && k.length ? dichtst(k, ui.van) : k.includes(0) && k.length > 1 ? k.find(f => f) : k[0]; st.veld = veld;
      const ex = nu.extra || []; erbij(ex); knoppen.set('vast', { doe: () => { ui.laatst = veld; const f = veld; nu.ok(f); } }); const hoog = H - 104 - 100 - (terugB || ex.length ? 58 : 0);
      h = kop(nu.kop, nu.sub) + `<div class="t-landje">${TKAART.teken(k, veld, 390, hoog, { van: ui.van, f: veld })}</div>${terugB || ex.length ? `<div class="t-extra">${terugB}<span></span>${ex.map(x => B(x.id, x.t, 't-klein')).join('')}</div>` : ''}<div class="t-kies">${B('vorig', '‹', 't-rond', k.length < 2)}${B('vast', nu.woord || 'Hier', 'go groot')}${B('volgend', '›', 't-rond', k.length < 2)}</div>`;
    } else if (nu.hand) {
      const l = nu.hand; i0 = Math.max(0, Math.min(i0, l.length - 1)); const c = l[i0], ks = typeof nu.knoppen === 'function' ? nu.knoppen(c) : []; erbij(ks);
      if (nu.beurt) { const klaar = !!v.mag; knoppen.set('pas', { doe: () => { if (klaar) { TVRAAG.schoon(); zeg({ k: 'klaar' }); return; } st.stap = 'pas'; teken(); } }); knoppen.set('praat', { doe: TVRAAG.praat }); const seint = SEINEN.kan(); if (seint) knoppen.set('sein', { doe: SEINEN.open }); const raam = (doe, t, b = `tafel/los-${doe}-klein`) => `<button type="button" class="t-raam" data-raam="${doe}" ${TVRAAG.mag(doe, c) ? '' : 'disabled'}><img src="assets/${b}.webp" alt="" draggable="false"><span>${t}</span></button>`, kl = isKlein(c);
        h = kop(nu.kop, '', '') + TKAART.waaier(l, i0, handHoog(H < 690 ? 190 : 206)) + `<div class="t-extra">${terugB}${POL ? B('praat', ic('vriend') + 'Deal', 't-klein t-dealknop go') : ''}${seint ? B('sein', `<img src="${SYM.deal('sein')}" alt="Sein">`, 't-seinknop') : ''}${TKAART.stippen(l, i0)}${B('pas', klaar ? 'Klaar' : 'Pas', 't-klein' + (klaar ? ' go' : ''))}</div><div class="t-ramen${kl && !isSpuwer(S, scherm) ? ' twee' : ''}">${raam('aanval', 'Aanvallen')}${kl ? isSpuwer(S, scherm) ? raam('muur', 'Muur', 'stuk/muur-steen') : '' : raam('speel', 'Spelen')}${raam('loop', 'Bewegen')}</div>`; }
      else h = kop(nu.kop) + TKAART.waaier(l, i0, handHoog(terugB ? 190 : 150)) + `<div class="t-extra">${terugB}${TKAART.stippen(l, i0)}</div>` + rijen(ks);
    } else { erbij(nu.knoppen); erbij(nu.stil); erbij(nu.extra); h = kop(nu.kop, nu.sub) + (nu.paneel ? '<div id="t-paneelplek"></div>' : `<div class="t-midden">${nu.html}</div>`) + (terugB || nu.extra ? `<div class="t-extra">${terugB}<span></span>${(nu.extra || []).map(x => B(x.id, x.t, 't-klein')).join('')}</div>` : '') + (nu.knoppen ? rijen(nu.knoppen) : ''); }
    vel.className = !nu ? 'wacht' : 'mag'; if (H < 690) vel.classList.add('kort'); if (H > 800) vel.classList.add('lang'); vel.setAttribute('style', vel.style.cssText + ';' + OBEELD.vak(nu && !nu.einde ? scherm : S.einde ? S.einde.p : OBEELD.beurtVan()));
    if (h !== oud) { oud = h; kast.appendChild(houder); vel.innerHTML = h; TKAART.glijd(); VAANDEL.bij(); }
    const plekje = document.getElementById('t-paneelplek'); if (plekje && !plekje.contains(houder)) plekje.appendChild(houder);
  };
  const dichtst = (k, van) => { const a = PL[van].leg; return [...k].sort((x, y) => { const v = f => { const b = PL[f].leg; return Math.hypot(a[0] - b[0], a[1] - b[1]) - (S.o[f] >= 0 && S.o[f] !== scherm ? 1 : 0); }; return v(x) - v(y); })[0]; };
  const stap = d => { const l = [...nu.kan].sort((a, b) => T[a].c[0][0] - T[b].c[0][0]); veld = l[(l.indexOf(veld) + d + l.length) % l.length]; hertek(); };
  const hertek = () => { teken(); WIJS.zend(wijst()); };
  /* dit licht op de tv op terwijl je kiest; een deal die je nog aan het bedenken bent blijft van jou */
  const wijst = () => LEGERBLAD.mag() ? LEGERBLAD.wijst() : !nu || nu.einde || ui.praat ? {} : nu.kan && nu.kan.length ? { van: ui.van, f: veld, kan: nu.kan.length > 30 ? undefined : [...nu.kan] } : ui.naar !== undefined ? { van: ui.van, naar: ui.naar, n: ui.n } : ui.f !== undefined ? { f: ui.f } : {};

  /* ---------- aanraken: vegen = een andere kaart, omlaag slepen naar een raam = gebruiken ---------- */
  const raamBij = e => [...vel.querySelectorAll('.t-raam:not(:disabled)')].find(b => { const r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 40 * SC1; });
  vel.addEventListener('pointerdown', e => { const k = e.target.closest('.t-kaart'); if (!k || sleep) return; const r = k.getBoundingClientRect(); sleep = { k, id: e.pointerId, x: e.clientX, y: e.clientY, mx: (e.clientX - r.left - r.width / 2) / SC1, my: (e.clientY - r.top - r.height / 2) / SC1 }; try { k.setPointerCapture(e.pointerId); } catch {} });
  vel.addEventListener('pointermove', e => { if (!sleep || e.pointerId !== sleep.id) return; const dx = (e.clientX - sleep.x) / SC1, dy = (e.clientY - sleep.y) / SC1; if (Math.hypot(dx, dy) < 8 || !sleep.k.classList.contains('mid')) return;
    const op = nu && nu.beurt && dy > 30, z = op ? Math.max(.36, 1 - dy / 300) : 1; sleep.k.style.transition = 'none'; sleep.k.style.transform = `translate(${dx + sleep.mx * (1 - z)}px,${op ? dy + sleep.my * (1 - z) - 40 * (1 - z) : 0}px) scale(${z})`; const r = op ? raamBij(e) : null; vel.querySelectorAll('.t-raam').forEach(b => b.classList.toggle('raak', b === r)); });
  const los = e => { if (!sleep || e.pointerId !== sleep.id) return; const s = sleep, l = nu && nu.hand || S.hand[scherm]; sleep = null; const dx = (e.clientX - s.x) / SC1, dy = (e.clientY - s.y) / SC1, r = e.type === 'pointerup' && nu && nu.beurt && dy > 60 && s.k.classList.contains('mid') && raamBij(e); oud = '';
    if (r && TVRAAG.gebruik(r.dataset.raam, l[i0])) return; const i = +s.k.dataset.tk; if (e.type === 'pointerup' && i === i0 && Math.hypot(dx, dy) < 10) TKAART.draai(l[i0]); if (e.type === 'pointerup') i0 = Math.max(0, Math.min(l.length - 1, Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) ? i0 - Math.sign(dx) : Math.hypot(dx, dy) < 10 ? i : i0)); teken(); };
  vel.addEventListener('pointerup', los); vel.addEventListener('pointercancel', los);
  vel.addEventListener('click', e => { const land = e.target.closest('#landje'); if (land && nu && nu.kan && nu.kan.length) { veld = TKAART.raak(nu.kan, e); hertek(); return; }
    const k = e.target.closest('.t-kaart'); if (k && e.detail === 0) { if (+k.dataset.tk === i0) TKAART.draai((nu && nu.hand || S.hand[scherm])[i0]); i0 = +k.dataset.tk; oud = ''; teken(); return; }   // met het toetsenbord
    const b = e.target.closest('button[data-t],button[data-raam]'); if (!b || b.disabled || houder.contains(b)) return; if (b.dataset.raam) { TVRAAG.gebruik(b.dataset.raam, nu.hand[i0]); return; } const t = b.dataset.t;
    if (t === 'menu') document.getElementById('menu').click(); else if (t === 'stapels') KAARTBLAD.open(); else if (t === 'vorig') stap(-1); else if (t === 'volgend') stap(1);
    else if (t === 'min' || t === 'meer') { ui.n = Math.max(1, Math.min(ui.max, ui.n + (t === 'min' ? -1 : 1))); hertek(); } else if (knoppen.has(t)) knoppen.get(t).doe(); });
  /* op het bord zelf een gebied aantikken kan ook, als dat in beeld is (alleen.js) */
  const kies = f => { if (!nu || !nu.kan || !nu.kan.includes(f)) return false; veld = f; hertek(); return true; };
  return { teken, wissel, wijst, kies };
})();
