/* TOETSEN · het spel met het toetsenbord van je laptop (Q, 29-12 00:18 UTC).
   Een toets doet niets nieuws: hij klikt op een knop die er op dat moment staat, of kiest een gebied dat je ook zou kunnen aantikken.
   nu() is de enige lijst: welke toets hoort bij welke knop. Dezelfde lijst zet de kleine letters op de knoppen. Die zie je alleen terwijl je
   met toetsen speelt; beweeg je de muis, dan is het scherm weer leeg. Een nieuwe knop krijgt een toets met één regel in nu() en één in LIJST.
   Typt iemand een naam of een code, dan gebeurt er niets. */
const TOETSEN = (() => {
  const $$ = i => document.getElementById(i), $q = s => document.querySelector(s), $a = s => [...document.querySelectorAll(s)];
  const LIJST = [
    ['Jouw beurt', [['1 – 9', 'Kies een kaart of een minor arcana'], ['A', 'Aanvallen'], ['S', 'Spelen'], ['B', 'Bewegen'], ['P', 'Pas of klaar, nog een keer is zeker']]],
    ['Op het bord', [['← ↑ → ↓', 'Wijs een gebied aan'], ['Enter', 'Kies het, of ga verder'], ['1 – 9', 'Hoeveel legers, of welke stad'], ['+ −', 'Een leger meer of minder'], ['R', 'Zet de rest hier neer'], ['N', 'Niet doen'], ['Backspace', 'Zet terug'], ['Esc', 'Kies iets anders']]],
    ['In een gevecht', [['Enter', 'Vecht door of houd stand'], ['K', 'Speel een kaart'], ['S', 'Stop'], ['G', 'Geen kaarten meer, dit hele gevecht']]],
    ['Altijd', [['M', 'Menu'], ['D', 'Deal'], ['K', 'Al je kaarten'], ['L', 'Terugblik'], ['Z', 'Beeld'], ['F', 'Volledig scherm'], ['?', 'Deze lijst']]],
  ];
  const laag = document.createElement('div'); laag.id = 'toetsen'; laag.setAttribute('aria-hidden', 'true'); laag.hidden = true; document.body.append(laag);
  const blad = document.createElement('dialog'); blad.id = 'toetsblad'; blad.setAttribute('aria-label', 'Toetsen'); document.body.append(blad);
  let aan = false, tab = false, wijs = null, vraagWas = null, tel = 0;   // aan: je speelt met toetsen · tab: je loopt met Tab langs de knoppen · wijs: het gebied dat je met de pijltjes aanwijst

  const kan = e => !!e && !e.disabled && e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 0;
  const speelt = () => typeof S !== 'undefined' && !!S && !$$('spel').hidden;
  const opBlad = () => speelt() && LEGERBLAD.open && LEGERBLAD.mag();

  /* ---------- gebieden aanwijzen ---------- */
  const gebieden = () => { if (!opBlad() || !BORD.kaart()) return []; const v = S.vraag; if (v.t === 'loop' && ui.van !== undefined) { const l = lopers(S, v.p, v)[ui.van]; if (l) return Object.keys(l).map(Number); } return v.t === 'aanval' ? LEGERBLAD.nuAanval() : [...new Set(opties())]; };
  const plek = f => WERELD.legerPlek(f);
  /* de dichtstbijzijnde in die richting; hoe schuiner hij ligt, hoe verder hij telt */
  const naast = (l, van, [dx, dy]) => { const [x, y] = plek(van); let best = null; for (const f of l) { if (f === van) continue; const [a, b] = plek(f), u = (a - x) * dx + (b - y) * dy, w = Math.abs((a - x) * dy - (b - y) * dx); if (u <= 1) continue; const d = u + w * 2; if (!best || d < best[0]) best = [d, f]; } return best ? best[1] : van; };
  const dichtst = (l, [x, y]) => [...l].sort((a, b) => Math.hypot(plek(a)[0] - x, plek(a)[1] - y) - Math.hypot(plek(b)[0] - x, plek(b)[1] - y))[0];
  const stap = r => { const l = gebieden(); if (!l.length) return false; if (l.includes(wijs)) wijs = naast(l, wijs, r); else { const w = LEGERBLAD.wijst(), van = w.van ?? w.f ?? ui.laatst ?? wijs; wijs = dichtst(l, van != null ? plek(van) : [WERELD.opening ? WERELD.opening.x + WERELD.opening.w / 2 : 0, WERELD.opening ? WERELD.opening.y + WERELD.opening.h / 2 : 0]); } rand(); return true; };
  /* de rand ligt op de grond, achter legers en gebouwen; staat het gebied omhoog (TIL), dan gaat hij mee */
  const rand = () => {
    const oud = $$('w-toets'), dyn = $q('#kaart #w-dyn'), l = wijs === null ? [] : gebieden(); if (!l.includes(wijs)) wijs = null; if (oud) oud.remove(); if (wijs === null || !aan || !dyn) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), d = typeof WERELD_VELD !== 'undefined' && WERELD_VELD[wijs].lijn || T[wijs].d; g.id = 'w-toets'; g.setAttribute('pointer-events', 'none'); if (TIL.aan) g.setAttribute('transform', 'translate(0 -21)'); else g.setAttribute('mask', 'url(#w-masker)');
    g.innerHTML = `<path d="${d}" fill="#ffe9a0" fill-opacity=".3" stroke="#18121e" stroke-width="17" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#ffd84a" stroke-width="10" stroke-linejoin="round"/>`; dyn.before(g);
  };
  const kiesVeld = () => { const f = wijs, t = S.vraag.t; if (t !== 'plaats') wijs = null; tik(f); if (t === 'plaats' && S.vraag && S.vraag.t === t) { ui.laatst = f; TEKEN(); } };

  /* ---------- hoeveel legers ---------- */
  const legers = () => $a('#legerblad [data-n]');
  const zetN = n => { const l = legers(); if (!l.length) return false; n = Math.max(1, Math.min(l.length, n)); if (n !== ui.n) l[n - 1].click(); return true; };

  /* ---------- welke toets hoort nu bij welke knop: [toets, knop, of wat hij doet als er geen knop is] ---------- */
  const nummers = l => l.slice(0, 9).map((e, i) => [String(i + 1), e]);
  const nu = () => {
    if ($q('dialog[open]')) return [];
    if ($$('lab')) return [];
    if (!speelt()) { const lob = $$('olobby'); if (lob && !lob.hidden) return []; return kan($$('b-vel')) ? [...nummers($a('#b-wie>button')), ['Enter', $$('start')], ['Escape', $$('b-terug')]] : nummers($a('.titel-kaart')); }
    if (DEALS.open()) return [...nummers($a('#deal .dl-tegel').filter(kan)), ['Enter', $q('#deal .o1-voet .ga')], ['Escape', $q('#deal [data-doe=dicht],#deal [data-doe=terug]')], ['N', $q('#deal [data-doe=negeer],#deal [data-doe=mensnee]')]];
    const eerst = $$('eh-ok') || $$('zo-ok'); if (eerst || $$('eerstehand') || $$('zegelopen')) return [['Enter', eerst]];
    if (kan($$('winnaar'))) return nummers($a('#winnaar [data-w]'));
    if (kan($$('seinen'))) return [...nummers($a('#seinen .se-keus')), ['Escape', $q('#seinen .se-niet')]];
    if (MANAKEUS.open) return [...nummers($a('#manakeus .mk-keus')), ['Escape', $q('#manakeus .mk-terug')]];
    if (KAARTKEUS.open) return [...nummers($a('#kaartkeus .kk-rij button')), ['Enter', $q('#kaartkeus [data-k=ok]')], ['N', $q('#kaartkeus [data-k=klaar]')]];
    if (SLAGVELD.open && $q('.sv-keus')) return $q('.sv-keus.een') ? [...nummers($a('.sv-hand button')), ['Escape', $q('.sv-keus [data-k=dicht]')]] : [['Enter', $q('.sv-keus [data-k=door]')], ['K', $q('.sv-keus [data-k=kaart]')], ['S', $q('.sv-keus [data-k=stop]')], ['G', $q('.sv-keus [data-k=rest]')]];
    const l = [['M', $$('menu')], ['D', $$('kr-deal')], ['Z', $$('kr-bord')], ['K', null, () => KAARTBLAD.open()], ['L', null, () => LOGBOEK.open()]], bb = $$('bordblad');
    if (kan(bb)) return [...nummers($a('#bordblad button')), ['Z', $$('kr-bord')], ['Escape', $$('kr-bord')]];
    if (opBlad()) { const k = (w, extra = '') => $q(`#legerblad [data-k=${w}]${extra}`);
      if (wijs !== null) l.push(['Enter', null, kiesVeld]); else l.push(['Enter', $q('#legerblad .lb-verder,#legerblad .lb-knop.goud')]);
      l.push(...nummers($a('#legerblad .lb-bouw button,#legerblad .oz-steden button')), ['Backspace', k('terug')], ['Escape', k('anders')], ['N', k('niet') || k('klaar', ':not(.goud,.lb-verder)')], ['R', k('rest')]); return l; }
    if ($$('hand').dataset.mag || $q('#kleinhand.mag')) l.push(...nummers([...($$('hand').dataset.mag ? $a('#hand button[data-c]') : []), ...$a('#kleinhand.mag button')]), ['P', $$('kr-pas')], ['Escape', $q('#hand button[aria-pressed=true],#kleinhand button[aria-pressed=true]') || null, ui.pas ? () => { leeg(); TEKEN(); } : null]);
    const p = $$('paneel'); if (kan(p)) { const k = i => p.querySelector('#k-' + i); l.push(['A', k('aanval')], ['S', k('speel')], ['B', k('loop')], ['M', k('zetmuur')], ['N', k('nee')], ['Backspace', k('terug')]); if (!ui.kaart) l.push(['Enter', p.querySelector('.go')], ...nummers([...p.querySelectorAll('.st4 button')])); }
    return l;
  };

  /* ---------- de letters op de knoppen ---------- */
  const NAAM = { Escape: 'Esc', Backspace: '⌫' };
  const letters = () => {
    if (!aan) return; const l = nu().filter(([, e]) => kan(e)), kinderen = laag.children; while (kinderen.length < l.length) laag.append(document.createElement('kbd')); while (kinderen.length > l.length) laag.lastChild.remove();
    const maat = l.map(([, e]) => e.getBoundingClientRect());   // eerst alles meten, dan pas schrijven
    l.forEach(([t, e], i) => { const k = kinderen[i], r = maat[i], hand = e.parentNode.id === 'hand', x = Math.max(16, Math.min(innerWidth - 30, hand ? r.left + r.width / 2 : r.left - 4)), y = Math.max(14, Math.min(innerHeight - 16, r.top + (hand ? 2 : -2))), w = NAAM[t] || t; if (k.textContent !== w) k.textContent = w; k.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; });
  };
  const loop = () => { if (aan && ++tel % 2) letters(); };   // knoppen schuiven nog naar hun plek: de letters lopen mee
  const zet = v => { if (v === aan) return; aan = v; laag.hidden = !v; document.body.classList.toggle('met-toetsen', v); if (v) { gsap.ticker.add(loop); HANDPLEK.omhoog(); letters(); } else { gsap.ticker.remove(loop); wijs = null; } rand(); };

  /* ---------- de lijst met alle toetsen: het vraagteken in het menu, of de toets ? ---------- */
  const toon = () => {
    if (blad.open) { blad.close(); return; }
    blad.innerHTML = `<button type="button" class="plaat" data-t="dicht" aria-label="Sluiten">${HUIS.woord('X')}</button><h2>Toetsen</h2><div class="tb-vakken">${LIJST.map(([kop, l]) => `<section><h3>${kop}</h3><dl>${l.map(([t, w]) => `<dt>${t.split(' ').map(x => x === '–' ? x : `<kbd>${x}</kbd>`).join('')}</dt><dd>${w}</dd>`).join('')}</dl></section>`).join('')}</div><p>Druk op een toets en de letters staan op de knoppen. Beweeg je muis en ze zijn weer weg.</p>`;
    blad.showModal(); blad.querySelector('button').focus({ preventScroll: true, focusVisible: false });
  };
  blad.addEventListener('click', e => { if (e.target === blad || e.target.closest('[data-t=dicht]')) blad.close(); });

  /* ---------- een toets ---------- */
  const RICHTING = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const inDialoog = (e, d) => {   // in het menu lopen de pijltjes langs de kaarten; de rest van een venster regelt de browser zelf
    if (d.id === 'menublad') { if (e.key.toLowerCase() === 'm') { MENUBLAD.dicht(); return true; } const r = RICHTING[e.key]; if (r) { const l = [...d.querySelectorAll('.m-rooster button:not(:disabled)')], i = l.indexOf(document.activeElement); if (l.length) l[i < 0 ? 0 : (i + r[0] + r[1] + l.length) % l.length].focus({ preventScroll: true, focusVisible: true }); return true; } }
    return false;
  };
  addEventListener('keydown', e => {
    if (e.key === 'Tab') { tab = true; return; }
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.isComposing || ONLINE.tv || document.body.classList.contains('telefoon') || ['Shift', 'CapsLock'].includes(e.key)) return;
    if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return;
    const pijl = RICHTING[e.key], meer = e.key === '+' || e.key === '=' ? 1 : e.key === '-' || e.key === '_' ? -1 : 0; if (e.repeat && !pijl && !meer) return;
    if (e.key === '?') { e.preventDefault(); toon(); return; }
    const d = $a('dialog[open]').at(-1); if (d) { if (inDialoog(e, d)) e.preventDefault(); return; }
    if ($$('lab')) return;
    const doen = e.key === 'Enter' || e.key === ' '; if (doen && tab && document.activeElement && document.activeElement.matches('button,a,[role=button]')) return;   // je liep er met Tab heen: dan is dit gewoon een klik op die knop
    const klaar = () => { e.preventDefault(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); };
    if (!aan) zet(true);
    if (doen && speelt() && REGIE.bezig && !SLAGVELD.open) { klaar(); REGIE.tik(); return; }   // zoals een klik: de animatie gaat sneller, nog een keer slaat hem over
    if (pijl) { const vrij = speelt() && !DEALS.open() && !SLAGVELD.open && !MANAKEUS.open && !KAARTKEUS.open; if (!vrij) return;
      if (stap(pijl) || opBlad() && zetN((ui.n || 1) + pijl[0] - pijl[1])) { klaar(); return; }
      const h = $$('hand').dataset.mag && S.vraag.t === 'beurt' ? $a('#hand button[data-c]') : []; if (h.length && pijl[0]) { const i = h.findIndex(b => b.getAttribute('aria-pressed') === 'true'), n = i < 0 ? pijl[0] > 0 ? 0 : h.length - 1 : (i + pijl[0] + h.length) % h.length; klaar(); if (n !== i) h[n].click(); } return; }
    if (meer) { if (opBlad() && zetN((ui.n || 1) + meer)) klaar(); return; }
    const c = /^(?:Digit|Numpad)([1-9])$/.exec(e.code), t = c && !/^[a-z]$/i.test(e.key) ? c[1] : e.key === ' ' ? 'Enter' : e.key.length === 1 ? e.key.toUpperCase() : e.key;
    if (c && opBlad() && legers().length) { klaar(); zetN(+c[1]); return; }
    if (t === 'F' && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) { klaar(); volKnop(); return; }
    const r = nu().find(([k, el, f]) => k === t && (el ? kan(el) : f)); if (!r) return;
    klaar(); if (r[1]) r[1].click(); else r[2](); letters();
  });
  /* een klein duwtje tegen de muis telt niet, echt bewegen wel */
  let weg = 0; addEventListener('pointermove', e => { if (!aan || e.pointerType !== 'mouse') return; weg += Math.abs(e.movementX) + Math.abs(e.movementY); if (weg > 24) { weg = 0; zet(false); } }, { passive: true });
  addEventListener('pointerdown', () => { tab = false; weg = 0; zet(false); }, true);

  /* scherm.js roept dit aan het eind van teken() aan: een nieuwe vraag begint zonder aangewezen gebied */
  const teken = () => { const v = speelt() && S.vraag ? [S.vraag.t, S.vraag.p, S.vraag.nr].join() : ''; if (v !== vraagWas) { vraagWas = v; wijs = null; } if (aan) { rand(); letters(); } };
  return { teken, toon, nu, naast, get aan() { return aan; }, get wijs() { return wijs; } };
})();
