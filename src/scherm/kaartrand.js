/* KAARTRAND · het speelscherm als tarotkaart (Q koos ontwerp 3 "Hoeken", 28-12 14:48 UTC).
   Het bord vult de kaart, met een smalle papieren rand eromheen. Alles wat je nodig hebt ligt op de vier hoeksteden: de spelers met hun zegels in de
   hoeken, je hand linksonder, Deal, Pas en Menu rechtsonder. De ronde en de zegels van niemand hangen middenboven. Er ligt niets op een ander gebied.
   Het staat aan zodra het bord zegt welk stuk van de tekening in de rand past: WERELD.opening = { x, y, w, h } in de maten van #kaart.
   De tafel is 1600 bij 900. Een breder of hoger scherm laat meer van de tekening zien; op een telefoon (smal) is alles op vingermaat en loopt het bord
   links en rechts door. Dit bestand leest alleen de stand. TAFEL roept bouw, pas, teken en na aan. */
const KAARTRAND = (() => {
  const RAND = 14, BIN = 1600 - 2 * RAND, BREEDST = 1948, HOOGST = 996, ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  /* de hoek van elke speler, met de namen die de animaties kennen (zijkant.js) */
  const HOEK = [['links', 'onder'], ['links', 'boven'], ['rechts', 'boven'], ['rechts', 'onder']];
  /* mana en kaarten: de vaste symbolen, in een svg zodat ze meeschalen met het cijfer ernaast */
  const plaatje = (k, b) => `<svg viewBox="0 0 ${b} 32" aria-hidden="true"><image href="${SYM.pad(k)}" width="${b}" height="32"/></svg>`, /* een minor arcana is een blauwe kaart, je punten staan bij de ster */ KLEIN = `<svg viewBox="0 0 24 32" aria-hidden="true"><rect x="2.5" y="2" width="19" height="28" rx="3" fill="#e6eef6" stroke="#18121e" stroke-width="2.4"/><rect x="6" y="5.5" width="12" height="21" fill="#3f6fa3" stroke="#18121e" stroke-width="1.4"/></svg>`, STER = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2.5L20.2 11.6L30 12.8L22.7 19.5L24.7 29.3L16 24.4L7.3 29.3L9.3 19.5L2 12.8L11.8 11.6Z" fill="#e3b440" stroke="#18121e" stroke-width="2.4" stroke-linejoin="round"/></svg>`, BLAD = plaatje('kaart', 24);
  const $$ = i => document.getElementById(i), veilig = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const aan = () => typeof WERELD !== 'undefined' && !!WERELD.opening;
  /* smal: een telefoon op zijn kant */
  const smal = () => Math.min(innerWidth, innerHeight) < 520;
  let laag, spelers, tablet, daden, kijk = 0;
  const toonKijk = () => $$('hand').querySelectorAll('button[data-c]').forEach(b => b.classList.toggle('kr-kijk', +b.dataset.c === kijk));

  const bouw = l => {
    laag = l; l.classList.add('kr'); document.body.classList.add('kaartrand');
    const maak = (id, html = '') => { const e = document.createElement('div'); e.id = id; e.innerHTML = html; l.appendChild(e); return e; };
    maak('kr-lijst'); spelers = maak('kr-spelers'); tablet = maak('kr-tablet');
    daden = maak('kr-daden', '<button type="button" class="kr-kaartje" id="kr-deal"><i></i><em>Deal.</em></button><button type="button" class="kr-kaartje" id="kr-pas"><i></i><em></em></button>');
    /* telefoon: veeg over de hand en de kaart onder je vinger is groot te zien; loslaten kiest hem, of laat hem liggen om te lezen als je niet aan de beurt bent */
    HANDPLEK.bouw(l); KLEINHAND.bouw(l); BORDBLAD.bouw(l);
    const hand = $$('hand'); let veegt = null, eerst = null;
    const onder = e => document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest('#hand button[data-c]')).find(Boolean);
    const groot = b => { if (veegt === b) return; if (veegt) veegt.classList.remove('kr-op'); veegt = b; b.classList.add('kr-op'); };
    hand.addEventListener('pointerdown', e => { const b = laag.classList.contains('smal') && onder(e); if (!b) return; try { e.target.releasePointerCapture(e.pointerId); } catch {} eerst = b; groot(b); });
    addEventListener('pointermove', e => { const b = veegt && onder(e); if (b) groot(b); }, { passive: true });
    const los = e => { const b = veegt; if (!b) return; veegt = null; b.classList.remove('kr-op'); if (e.type === 'pointerup' && b !== eerst && b.isConnected) b.click(); };
    addEventListener('pointerup', los); addEventListener('pointercancel', los);
    /* ben je niet aan de beurt, dan is aanwijzen genoeg om een kaart te lezen: geen venster erbij */
    hand.addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (!b || hand.dataset.mag) return; e.stopPropagation(); e.preventDefault(); kijk = smal() && kijk !== +b.dataset.c ? +b.dataset.c : 0; toonKijk(); }, true);
    document.addEventListener('pointerdown', e => { if (kijk && !e.target.closest('#hand')) { kijk = 0; toonKijk(); } }, true);
    /* naast de gekozen kaart tikken legt hem terug */
    $$('kaart').addEventListener('click', e => { if (!aan() || !S || !S.vraag || S.vraag.t !== 'beurt' || !ui.kaart) return; e.stopPropagation(); leeg(); TEKEN(); }, true);
  };

  /* de tafel zo groot mogelijk in het venster, en het bord precies in de opening van de rand. Geeft de schaal terug */
  const pas = l => {
    const W = innerWidth, H = innerHeight, sm = smal(), B0 = sm ? BREEDST : 1600, s = Math.min(W / B0, H / 900), b = Math.min(Math.max(W / s, B0), BREEDST), h = Math.min(Math.max(H / s, 900), HOOGST), x = (W - b * s) / 2, y = (H - h * s) / 2;
    l.classList.toggle('smal', sm); document.body.classList.toggle('kr-smal', sm);
    l.style.cssText = `width:${b}px;height:${h}px;transform:translate(${x}px,${y}px) scale(${s});--mid:${b / 2}px;--r:${b}px;--k:0px;--sch:${s}`;
    document.body.style.setProperty('--kr', s); document.body.style.setProperty('--krx', x + b * s + 'px'); document.body.style.setProperty('--kry', y + h * s + 'px');
    const O = WERELD.opening, u = O.w / BIN;
    if (O.vol) BORD.thuis(...BORDMAAT.op(W, H)); else BORD.thuis(O.x - ((b - 1600) / 2 + RAND + x / s) * u, O.y - ((h - 900) / 2 + RAND + y / s) * u, W / s * u, H / s * u);
    return s;
  };

  /* een missie is een zegel. De open missies hangen middenboven, voor iedereen. Haal je er een, dan hangt hij ook aan jouw hoek.
     i = zijn nummer in S.zs, p = van wie (-1: hij ligt open). Een missie van 2 punten heeft een gouden 2. De id's kennen de animaties */
  const zegel_ = (S, i, p = -1) => { const z = S.zs[i], n = MISSIE[z].p, id = p < 0 ? 'w-zegel-' + i : `w-zegel-${i}-${p}`;
    return `<span class="z-rij" data-i="${i}"${p < 0 ? '' : ` data-van="${p}"`}><button type="button" class="z-zegel" id="${id}" data-i="${i}" aria-label="Missie ${ZK[z]}, ${puntTekst(n)}${p < 0 ? '' : ', gehaald door ' + PN[p]}"${WERELD.isWeg('zegel', p < 0 ? i : i + '-' + p) ? ' style="visibility:hidden"' : ''}><img src="${SCHETSLAAG.zegelUrl(z)}" alt="">${n > 1 ? `<b class="z-twee">${n}</b>` : ''}</button></span>`; };
  /* wie gepast heeft krijgt een lakzegel met PAS op zijn portret, tot de ronde voorbij is (pas-lak, goedgekeurd door Q 28-12 22:13 UTC). De scène `pas` drukt het erop */
  const lak = p => `<span class="kr-lak" aria-hidden="true"><img src="assets/groot/lak${p}.webp" alt=""><b>${HUIS.woord('PAS')}</b></span>`;
  const lakLos = S => { if (!ANI.aan() || ANI.RM) return; [...spelers.querySelectorAll('.kr-lak')].filter(e => !(S.rd && S.pas[e.parentNode.dataset.p])).forEach((e, i) => { const r = e.getBoundingClientRect(), d = SC.el(e.innerHTML, 'kr-lak los'); if (!r.width) return d.remove();
    d.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;--k:${PC[e.parentNode.dataset.p]};--lw:${r.width}px`; gsap.fromTo(d, { rotation: -7 }, { scale: 1.5, y: -30, rotation: 18, opacity: 0, duration: .32, delay: i * .13, ease: 'power2.out', onComplete: () => d.remove() }); }); };
  const speler = (S, p, ik) => { const nu = ZIJ.nu(S) === p, past = S.pas && S.pas[p] && S.rd, n = S.hand[p].length, naam = veilig(PN[p]), l = Math.max(5, PN[p].length + 1);
    return `<div class="z-speler ${HOEK[p].join(' ')}${nu ? ' nu' : ''}${past ? ' past' : ''}${p === ik ? ' ik' : ''}" data-p="${p}" style="--k:${PC[p]};--t:${PT[p]};--l:${l}"><button type="button" class="z-naam" data-p="${p}" aria-label="${naam}, ${puntTekst(punten(S, p))}, ${S.klein[p].length} minor arcana, ${n} kaarten${nu ? ', aan de beurt' : past ? ', heeft gepast' : ''}"><i style="background-image:url(assets/rand/speler${p}.webp)"></i><em>${naam}.</em><span class="kr-st"><span class="z-punt">${STER}<b>${komma(punten(S, p)).replace(/^0,5$/, '½').replace(',5', '½')}</b></span><span class="z-mana">${KLEIN}<b>${S.klein[p].length}</b></span><span>${BLAD}<b>${n}</b></span></span></button>${past ? lak(p) : ''}</div>`; };

  const zetHtml = (e, h) => { if (e.dataset.h === h) return; e.dataset.h = h; e.innerHTML = h; };
  const teken = (S, ik) => {
    for (const z of S.zs) SCHETSLAAG.haalZegel(SCHETSLAAG.zegelUrl(z)); /* alvast ophalen, dan is een zegel nooit even leeg */
    const van = p => S.gehaald[p].map(z => S.zs.indexOf(z)).filter(i => i >= 0), vrij = S.zs.map((z, i) => i).filter(i => i >= S.weg && i < S.open);

    lakLos(S);
    zetHtml(spelers, [0, 1, 2, 3].map(p => `<div class="kr-hoek ${HOEK[p].join(' ')}">${speler(S, p, ik)}<div class="kr-zegels">${van(p).map(i => zegel_(S, i, p)).join('')}</div></div>`).join(''));
    zetHtml(tablet, (S.rd ? `<b class="kr-ronde" aria-label="Ronde ${S.rd} van ${REGELS.rondes}">${ROM[S.rd]}</b>` : '') + vrij.map(i => zegel_(S, i)).join(''));
  };

  /* na het tekenen: de hand als waaier, en Deal en Pas */
  const na = S => {
    const sm = smal(), l = [...$$('hand').querySelectorAll('button[data-c]')], n = l.length, m = (n - 1) / 2 || 1, b = sm ? 176 : 126, stap = n > 1 ? Math.min(((sm ? 500 : 384) - b) / (n - 1), sm ? 84 : 66) : 0;
    l.forEach((k, i) => { const u = n > 1 ? (i - (n - 1) / 2) / m : 0; k.style.cssText = `--x:${i * stap}px;--y:${u * u * 11}px;--d:${u * 4.5}deg`; });
    if ($$('hand').dataset.mag) kijk = 0; toonKijk(); const midden = HANDPLEK.na(S); /* op een laptop bepaalt HANDPLEK waar de kaarten liggen */
    const v = S.vraag, mijn = !!v && !S.einde && v.t === 'beurt' && v.p === scherm && mens(scherm) && !ui.praat && !(S.pol && S.pol.wacht) && !S.g, bezig = LEGERBLAD.mag(), i = l.findIndex(k => +k.dataset.c === ui.kaart);
    laag.classList.toggle('taak', bezig); laag.classList.toggle('kaart-op', i >= 0 || isKlein(ui.kaart)); KLEINHAND.na();
    if (!midden) laag.style.setProperty('--px', (sm ? 1240 : 170 + i * stap + b / 2 + 126) + 'px');
    const d = $$('kr-deal'), p = $$('kr-pas'), klaar = mijn && !!v.mag, zeker = mijn && ui.pas === 1;
    d.disabled = !TAFEL.kanDeal(); p.hidden = !mijn; p.classList.toggle('zeker', zeker || klaar); p.lastChild.textContent = klaar ? 'Klaar.' : zeker ? 'Zeker.' : 'Pas.'; p.setAttribute('aria-label', klaar ? 'Klaar, de volgende is aan de beurt' : zeker ? 'Tik nog eens om deze ronde te passen' : 'Pas deze ronde');
  };
  /* tikken op Deal of Pas. Passen vraagt één extra tik op hetzelfde kaartje: het geldt voor de hele ronde */
  const tik = e => {
    if (e.target.closest('#kr-deal')) { TAFEL.deal([1, 2, 3, 0].find(q => q !== scherm)); return true; }
    if (e.target.closest('#kr-pas')) { const k = $$('k-pas') || $$('k-klaar'); if (S.vraag && S.vraag.mag) zeg({ k: 'klaar' }); else if (k) k.click(); else if (S.vraag && S.vraag.t === 'beurt' && S.vraag.p === scherm) { leeg(); ui.pas = 1; TEKEN(); } return true; }
    return false;
  };
  /* waar het legerblad ligt: op de plek van Deal en Pas, met de onderkant vast. Geeft plek op het scherm en hoogte in blad-maten */
  const taakvak = () => { if (!laag) return null; const r = laag.getBoundingClientRect(), s = TAFEL.schaal(), sm = smal(), b = sm ? 390 : 246, u = b / 390 * s; return { rechts: r.right - (sm ? 322 : 252) * s, onder: r.bottom - 26 * s, schaal: u, breed: 390 }; };

  return { aan, smal: () => aan() && smal(), bouw, pas, teken, na, tik, taakvak };
})();
