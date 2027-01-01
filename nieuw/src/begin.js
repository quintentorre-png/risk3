/* BEGIN · het beginscherm: TITEL (de tarotkaarten boven het bord), MENU ("Wie ben jij?") en het land waar een kamer klaarligt om samen te spelen.
   Hier zit alleen de lijm: wie er meedoet, de namen op de kaarten, en de wolken waardoor je het potje in zakt. Laadt als laatste van het beginscherm. */
const BEGIN = (() => {
  const b = $('begin'), BEZIG = 'tarot3-nieuw-bezig', onthoud = v => { try { v ? sessionStorage.setItem(BEZIG, 1) : sessionStorage.removeItem(BEZIG); } catch (e) { /* mag niet overal */ } };
  const namen = []; let wolk = false, zakt = false;
  const kleed = () => {
    const w = $('b-wie'); if (!w.children.length) w.innerHTML = KLEURNAAM.map((_, p) => `<button type="button" class="wk" data-p="${p}" style="--c:${MANTELKLEUR[p]}"></button>`).join('');
    KLEURNAAM.forEach((n, p) => { const k = w.children[p], m = stoel.includes(p); k.setAttribute('aria-pressed', m); k.setAttribute('aria-label', `${n}: ${m ? 'mens' : 'computer'}`); }); $('start').disabled = !stoel.length;
    let d = $('b-naam'); if (!d) { d = document.createElement('div'); d.id = 'b-naam'; $('b-rij').append(d); d.addEventListener('input', e => { namen[+e.target.dataset.p] = e.target.value; }); }
    d.innerHTML = stoel.map(p => `<label style="--p:${p + 1};--r:${p >> 1};--kol:${p % 2};--d:${[-2.6, -.8, 1, 2.4][p]}deg">Naam van ${KLEURNAAM[p]}<input data-p="${p}" maxlength="10" autocomplete="off" spellcheck="false" placeholder="Jouw naam" value="${nette(namen[p])}"></label>`).join(''); MENU.kleed(); };
  const open = () => { const was = b.hidden; clearTimeout(klok); uitslagTot = 0; $('strijd').hidden = true; VEL.weg(); b.hidden = false; return was; };
  const toon = () => { onthoud(0); open(); S = null; ui = {}; stoel = []; zetNamen(); kleed(); TITEL.toon(); };
  /* het land zonder kaarten: hier staat het blad van een kamer op */
  const land = () => { const was = open(); MENU.weg(); if (was || !$('titel').hidden) { TITEL.weg(); LANDSCHAP.naar('over', 1.4); } };
  const terug = () => { VEL.weg(); LANDSCHAP.naar('boven', 1.2); TITEL.toon(true); };
  /* er loopt een potje (verder() in scherm.js roept dit aan): zak door de wolken het bord op. Het potje staat er al klaar achter */
  const weg = () => { if (b.hidden || zakt) return; const door = () => { zakt = false; if (!S) return; b.hidden = true; TITEL.weg(); MENU.weg(); VEL.leegBegin(); }; if (!samen()) onthoud(1); if (wolk) { door(); return; } zakt = true; LANDSCHAP.duik(.8); LANDSCHAP.wolken(door); };
  /* voor wie zelf al in de wolken zit (Ten strijde, Verder) */
  const speel = f => { wolk = true; try { f(); } finally { wolk = false; } };

  $('b-wie').addEventListener('click', e => { const k = e.target.closest('[data-p]'); if (!k) return; const p = +k.dataset.p; stoel = stoel.includes(p) ? stoel.filter(x => x !== p) : [...stoel, p].sort(); kleed(); });
  $('b-terug').addEventListener('click', () => MENU.terug());
  $('start').addEventListener('click', () => speel(() => { const l = KLEURNAAM.map((_, p) => stoel.includes(p) ? nette(namen[p]) : ''); zetNamen(l); begin(0, l); }));
  if (typeof Lijn !== 'undefined') { TITEL.extra([['SAMEN SPELEN', 'Samen online spelen', 'data-doe="samen"', 'titel-samen']]); b.addEventListener('click', e => { if (e.target.closest('[data-doe=samen]')) LOBBY.kies(); }); }
  /* wie midden in een potje ververst speelt meteen door; wie later terugkomt vindt de kaart Verder */
  const eerst = () => { let bezig = 0; try { bezig = sessionStorage.getItem(BEZIG); } catch (e) { /* mag niet overal */ } const x = bezig && BEWAARD.lees(); if (x) { b.hidden = true; hervat(x); } else toon(); };
  return { toon, land, terug, weg, speel, eerst, kleed, get open() { return !b.hidden; } };
})();
if (!/kamer=[A-Za-z]{4}/.test(location.hash) || typeof Lijn === 'undefined') BEGIN.eerst();
