/* Het scherm: houdt de stand S bij, laat de computers zetten en vertaalt tikken naar antwoorden voor de regels */
let S = null, ui = {}, zicht = -1, stoel = [0], tempo = 1, klok = 0, haast = false, alles = false, terug = [], uitslagTot = 0;
/* speel je samen in een kamer (kamer.js)? */
const samen = () => typeof KAMER !== 'undefined' && KAMER.aan;
const SLOT = 'tarot3-nieuwe-regels', TEMPO = [1.7, 1, .4];
const bewaar = () => { if (samen()) { KAMER.stuur(); return; } try { S.einde ? localStorage.removeItem(SLOT) : localStorage.setItem(SLOT, JSON.stringify(S)); } catch (e) { /* mag niet overal */ } };
const bewaard = () => { try { const s = JSON.parse(localStorage.getItem(SLOT)); return s && s.v === 2 && s.bord === BORDNAAM ? s : null; } catch (e) { return null; } };
const wisselTempo = () => { tempo = (tempo + 1) % 3; };
const volScherm = () => { const e = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (e.requestFullscreen) e.requestFullscreen().catch(() => zeg('Volledig scherm mag hier niet van de browser.')); else zeg('Volledig scherm kan niet in deze browser.'); };
const TONEEL = { w: 1600, h: 900, s: 1, om: false, l: 0, t: 0,
  pas() { const w = innerWidth, h = innerHeight, tel = Math.min(w, h) < 600, om = tel && h > w, W = om ? h : w, H = om ? w : h, a = W / H; TONEEL.w = tel ? Math.max(1750, 900 * a) : Math.max(1600, Math.min(2000, 900 * a)); TONEEL.h = tel ? 900 : Math.min(1180, Math.max(900, TONEEL.w / a)); TONEEL.s = Math.min(W / TONEEL.w, H / TONEEL.h); TONEEL.om = om; const s = TONEEL.s, bw = (om ? TONEEL.h : TONEEL.w) * s, bh = (om ? TONEEL.w : TONEEL.h) * s; TONEEL.l = (w - bw) / 2; TONEEL.t = (h - bh) / 2;
    document.body.classList.toggle('tel', tel); const e = $('toneel').style; e.width = TONEEL.w + 'px'; e.height = TONEEL.h + 'px'; e.left = TONEEL.l + 'px'; e.top = TONEEL.t + 'px'; e.transform = om ? `translateX(${bw}px) rotate(90deg) scale(${s})` : `scale(${s})`; if (S) teken(); },
  /* plek op het scherm naar plek op het toneel */
  punt: (x, y) => { x -= TONEEL.l; y -= TONEEL.t; return TONEEL.om ? [y / TONEEL.s, TONEEL.h - x / TONEEL.s] : [x / TONEEL.s, y / TONEEL.s]; } };
const aanZet = () => S && S.vraag && S.mens.includes(S.vraag.p) && zicht === S.vraag.p && !uitslagTot && !S.einde;
const wachtOp = () => samen() && S.vraag && S.mens.includes(S.vraag.p) && S.vraag.p !== zicht ? S.vraag.p : -1;
const wieNu = () => S.g ? S.g.p : S.b ? S.b.p : S.vraag ? S.vraag.p : -1;
let nu = null; /* wat je nu kunt doen, zie doen.js */
let zegKlok = 0;
const zeg = t => { const n = $('nieuws'); n.innerHTML = `<p>${t}</p>`; clearTimeout(zegKlok); zegKlok = setTimeout(() => { n.innerHTML = ''; }, 2600); };

const teken = () => { if (!S) return; const mijn = aanZet(), v = S.vraag; nu = mijn ? DOEN[v.t](v) : null; B.kan = nu && nu.kan || []; B.kies = nu && nu.kies || []; HAND.groot(); $('info').hidden = true;
  BEELD.teken(S); platen(); missies(); STRIJD.teken(S, S.g && !['oordeel', 'loop', 'hulp', 'vlucht', 'kets'].includes(mijn && v.t) && (tempo < 2 && !haast || S.mens.includes(S.g.p) || S.mens.includes(S.g.v)));
  const kan = c => !mijn || v.t !== 'beurt' && v.t !== 'moment' ? null : v.t === 'moment' ? gevechtKan(S, v.w, c).length > 0 : !!(isKlein(c) ? v.klein : v.groot);
  if (zicht >= 0) HAND.teken(S, zicht, kan); else { $('hand').innerHTML = `<span class="sec">${S.mens.length ? '' : 'Je kijkt mee met de computers.'}</span>`; $('klein').innerHTML = ''; }
  doePaneel(); const s = !mijn && S.speelt && !S.mens.includes(S.speelt.p) ? S.speelt : null; $('speelt').innerHTML = s ? `<img src="${beeldVan(s.c, up(S, s.p, s.c))}" alt="">` : ''; if (s) $('speelt').className = S.loopt && T[S.loopt.naar].plek[0] > 1500 || S.g && T[S.g.naar].plek[0] > 1500 ? 'li' : '';
  if (nu && nu.kaarten && !ui.bord && VEL.soort !== 'kaarten') VEL.kaarten(nu); };
const platen = () => { const l = [0, 1, 2, 3].sort((a, b) => T[S.thuis[a]].plek[1] - T[S.thuis[b]].plek[1]), x = p => T[S.thuis[p]].plek[0], b = l.slice(0, 2).sort((a, c) => x(a) - x(c)), o = l.slice(2).sort((a, c) => x(a) - x(c));
  $('platen').innerHTML = [b[0], b[1], o[0], o[1]].map((p, i) => `<div class="plaat p${p} ${wieNu() === p ? 'nu' : ''} ${S.pas[p] && S.rd ? 'weg' : ''}" style="${i < 2 ? 'top' : 'bottom'}:8px;${i % 2 ? 'right' : 'left'}:8px"><b>${PN[p]}<i>${punten(score(S, p))}</i></b><span>${uit(S, p) ? 'uitgespeeld' : `${S.hand[p].length} gewoon, ${S.klein[p].length} minor`}</span>${S.o[S.thuis[p]] !== p ? '<span><em>begin kwijt</em></span>' : ''}</div>`).join(''); };
const missies = () => { const p = zicht, weg = volgendeWeg(S); $('missies').innerHTML = S.open.map(k => { const m = MISSIE[k], h = p >= 0 && S.gehaald[p].includes(k), wie = [0, 1, 2, 3].filter(q => S.gehaald[q].includes(k)); return `<button type="button" class="mis ${m.p > 1 ? 'twee' : ''} ${h ? 'klaar' : ''}" data-m="${k}"><span class="pt">${m.p}</span><div>${m.naam}<small>${h ? 'Gehaald' : p >= 0 ? `Jij hebt ${Math.min(m.v(S, p), m.n)} van ${m.n}` : ''}${k === weg ? `${p >= 0 ? ', gaat' : 'Gaat'} hierna weg` : ''} ${wie.map(q => `<i class="stip p${q}" title="${PN[q]}"></i>`).join('')}</small></div></button>`; }).join('') || '<span class="sec">Na de opzet liggen hier de missies.</span>'; };
const doePaneel = () => { const e = $('doe'), d = nu, kop = t => `<div class="kop"><div><small>${S.rd ? `Ronde ${S.rd} van ${REGELS.rondes}` : 'Opzet'}</small><h2>${esc(t)}</h2></div><span class="rij">${terug.length && aanZet() ? '<button type="button" class="mn" data-d="terug">Terug</button>' : ''}<button type="button" class="mn" data-d="menu">Menu</button><button type="button" class="mn" data-d="vol" aria-label="Volledig scherm">⛶</button></span></div>`;
  if (!d) { const p = wieNu(), l = S.log.slice(-2).filter(x => x[0] === S.rd); e.innerHTML = kop(S.einde ? `${PN[S.einde.p]} wint` : wachtOp() >= 0 ? `Wacht op ${PN[wachtOp()]}` : p >= 0 ? `${PN[p]} is aan de beurt` : '') + `<div class="nws">${l.map(regelLog).join('')}</div><div class="rij">${S.einde ? '<button type="button" class="go" data-d="einde">Uitslag</button>' : samen() ? LOBBY.wegKnop() : S.mens.length && !haast ? '<button type="button" data-d="haast">Ga naar mijn beurt</button>' : ''}</div>`; return; }
  const t = d.teller, n = t ? Math.min(t[1], ui.n ?? t[1]) : 0; e.innerHTML = kop(d.kop) + `${d.uitleg ? `<p>${esc(d.uitleg)}</p>` : ''}<div class="rij">${t ? `<span class="stap"><button type="button" data-d="min" aria-label="Minder" ${n <= t[0] ? 'disabled' : ''}>−</button><output>${n}</output><button type="button" data-d="plus" aria-label="Meer" ${n >= t[1] ? 'disabled' : ''}>+</button></span>` : ''}${d.kaarten && ui.bord ? '<button type="button" class="go" data-d="kaarten">Kies een kaart</button>' : ''}${(d.knop || []).map(([t, , go, uit], i) => `<button type="button" class="${go}" data-n="${i}" ${uit ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div>`; };

/* een antwoord van een mens; met Terug kun je het herstellen zolang er niets is gegooid of getrokken */
const zetMens = a => { if (!aanZet()) return; const oud = JSON.stringify(S), t = S.toeval, p = S.vraag.p; try { antwoord(S, a); } catch (e) { zeg(esc(e.message)); ui = {}; teken(); return; } if (S.toeval === t) terug.push(oud); else terug = []; if (S.vraag && S.vraag.p !== p && S.mens.includes(S.vraag.p)) terug = []; if (S.vraag && S.vraag.t !== 'plaats') alles = false; na(); };
const zetBot = () => { if (!S.vraag) return; let a; try { a = bedenk(S); antwoord(S, a); } catch (e) { console.error(e); antwoord(S, nood(S)); } terug = []; na(); };
const na = ontvangen => { ui = {}; if (!ontvangen) bewaar(); if (S.net) { const { p, k } = S.net; zeg(`<b class="p${p}">${PN[p]}</b> haalt ${MISSIE[k].naam}`); }
  const u = S.uitslag, ik = u && (S.mens.includes(u.p) || S.mens.includes(u.v)); if (u && u.st && (ik || tempo < 2 && !haast)) { uitslagTot = 1; teken(); STRIJD.uitslag(u); clearTimeout(klok); klok = setTimeout(naUitslag, (ik ? 2300 : 1300) * TEMPO[tempo]); return; } verder(); };
const naUitslag = () => { clearTimeout(klok); uitslagTot = 0; $('strijd').hidden = true; verder(); };
const verder = () => { clearTimeout(klok); if (samen() && !S.einde && !S.mens.includes(S.vraag.p)) { if (!VEL.soort) teken(); KAMER.bot(); return; } if (VEL.soort && VEL.soort !== 'kaarten') return; if (S.einde) { teken(); if (!ui.bord) VEL.einde(); return; } const v = S.vraag, mens = S.mens.includes(v.p);
  if (mens && zicht !== v.p && !samen()) { if (S.mens.length > 1) { zicht = -1; teken(); VEL.wissel(v.p); return; } zicht = v.p; } if (mens) haast = false; teken();
  if (!mens) klok = setTimeout(zetBot, botPauze()); };
const botPauze = () => haast ? 15 : (S.speelt ? 1150 : S.g && S.g.st ? 1000 : S.loopt || S.knal >= 0 && S.knal !== null ? 900 : S.rd ? 480 : 120) * TEMPO[tempo];
const start = () => { clearTimeout(klok); ui = {}; terug = []; uitslagTot = 0; haast = alles = false; zicht = S.mens.length === 1 ? S.mens[0] : -1; verder(); };
const begin = zaad => { S = nieuwSpel({ mens: [...stoel], ...(zaad ? { zaad } : {}) }); start(); };
const kiesKaart = (c, i) => { const v = S.vraag; if (!aanZet() || v.t !== 'beurt' && v.t !== 'moment') return; const k = v.t === 'moment' ? gevechtKan(S, v.w, c).length : isKlein(c) ? v.klein : v.groot; if (!k) { zeg(v.t === 'moment' ? 'Deze kaart kan hier niets.' : isKlein(c) ? 'Je speelde al een minor arcana deze beurt.' : 'Je speelde al een gewone kaart deze beurt.'); return; } ui = ui.kaart === c && ui.i === i ? {} : { kaart: c, i }; teken(); };

$('doe').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.n !== undefined) { nu.knop[+b.dataset.n][1](); return; } const t = nu && nu.teller, n = t ? Math.min(t[1], ui.n ?? t[1]) : 0;
  ({ menu: () => { clearTimeout(klok); if (uitslagTot) { uitslagTot = 0; $('strijd').hidden = true; } VEL.menu(); }, vol: volScherm, min: () => zet({ n: n - 1 }), plus: () => zet({ n: n + 1 }), kaarten: () => zet({ bord: 0 }), einde: () => VEL.einde(), haast: () => { haast = true; if (uitslagTot) naUitslag(); else verder(); }, terug: () => { S = JSON.parse(terug.pop()); ui = {}; bewaar(); verder(); } })[b.dataset.d]?.(); });
$('strijd').addEventListener('click', () => { if (uitslagTot) naUitslag(); });
const bordEl = $('bord'), landVan = e => { const x = e.target.closest && e.target.closest('.raak'); return x ? +x.dataset.f : -1; };
const tikLand = f => { if (nu && nu.tik && B.kan.includes(f)) { nu.tik(f); return true; } return false; };
const toonInfo = (f, x, y) => { const i = $('info'); i.innerHTML = BEELD.info(S, f); i.hidden = false; const [a, b] = TONEEL.punt(x, y), w = i.offsetWidth, h = i.offsetHeight; i.style.left = (a + 40 + w > TONEEL.w ? a - w - 40 : a + 40) + 'px'; i.style.top = Math.max(8, Math.min(TONEEL.h - h - 210, b - h / 2)) + 'px'; };
let infoKlok = 0, muis = false;
bordEl.addEventListener('pointerdown', e => { muis = e.pointerType === 'mouse'; });
bordEl.addEventListener('click', e => { const f = landVan(e); if (f < 0 || !S) return; clearTimeout(infoKlok); if (!tikLand(f)) toonInfo(f, e.clientX, e.clientY); });
bordEl.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const f = landVan(e); if (f >= 0) { e.preventDefault(); tikLand(f); } });
bordEl.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !S) return; const f = landVan(e), x = e.clientX, y = e.clientY; clearTimeout(infoKlok); $('info').hidden = true; if (f >= 0) infoKlok = setTimeout(() => toonInfo(f, x, y), 450); });
bordEl.addEventListener('pointerleave', () => { clearTimeout(infoKlok); if (muis) $('info').hidden = true; });
const wijsMissie = (e, aan) => { const b = e.target.closest('.mis'); if (!b && aan) return; const m = aan && MISSIE[b.dataset.m]; B.missie = m && m.op ? m.op(S) : []; BEELD.teken(S); if (!m) { $('info').hidden = true; return; } const i = $('info'); i.innerHTML = `<b>${m.naam}, ${m.p} ${m.p > 1 ? 'punten' : 'punt'}</b>${m.tekst}`; i.hidden = false; const r = b.getBoundingClientRect(), [x] = TONEEL.punt(r.left + r.width / 2, r.top + r.height / 2); i.style.left = Math.max(8, Math.min(TONEEL.w - i.offsetWidth - 8, x - i.offsetWidth / 2)) + 'px'; i.style.top = (TONEEL.h - 206 - i.offsetHeight) + 'px'; if (document.body.classList.contains('tel')) { i.style.left = (TONEEL.w - 580 - i.offsetWidth) + 'px'; i.style.top = '12px'; } };
$('missies').addEventListener('pointerover', e => { if (e.pointerType === 'mouse') wijsMissie(e, 1); }); $('missies').addEventListener('pointerout', e => { if (e.pointerType === 'mouse') wijsMissie(e, 0); });
$('missies').addEventListener('click', e => { if (B.missie && B.missie.length && !muis || !$('info').hidden && e.pointerType !== 'mouse') wijsMissie(e, 0); else wijsMissie(e, 1); });
/* niet herschikken terwijl het toetsenbord van een telefoon openstaat */
addEventListener('resize', () => { if (document.activeElement && document.activeElement.tagName === 'INPUT') return; TONEEL.pas(); });
addEventListener('focusout', e => { if (e.target.tagName === 'INPUT') setTimeout(TONEEL.pas, 300); });
addEventListener('keydown', e => { if (e.key === 'Escape' && S) { if (VEL.soort === 'menu' || VEL.soort === 'log') VEL.sluit(); else if (!VEL.soort && (ui.kaart !== undefined || ui.van !== undefined)) { ui = {}; teken(); } } });
BEELD.begin(); TONEEL.pas(); VEL.begin();
