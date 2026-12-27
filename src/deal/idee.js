/* DEALIDEE · kant-en-klare deals in het dealscherm: hooguit drie knoppen die de schalen vullen.
   De ideeën komen van dealIdeeen() in src/bots/dealidee.js (een schatting: de ander mag altijd nee zeggen).
   Alleen op het speelscherm, alleen als je zelf een voorstel maakt en alleen voor computerspelers.
   Een knop verandert niets aan het spel: hij legt de tekens op de schalen, sturen doe je zelf. */
const DEALIDEE = (() => {
  let balk = null, kijker = null, sleutel = '', lijst = [];
  const leeg = D => !D.mij.length && !D.hem.length && D.straf === undefined;
  const mag = () => typeof WV !== 'undefined' && WV.open && typeof dealIdeeen === 'function' && typeof S !== 'undefined' && S && S.pol && !S.einde
    && WV.D.fase === 'maak' && WV.D.van === undefined && !WV.D.bond && !WV.kiest && leeg(WV.D);
  const computer = q => !mens(q) && !(ONLINE.aan && ONLINE.echt(q));
  /* één idee per tegenstander, de zekerste eerst */
  const zoek = () => { const s = [S.beurt, S.rd, S.log.length, scherm].join(); if (s === sleutel) return lijst; sleutel = s; lijst = [];
    for (const q of [0, 1, 2, 3]) if (q !== scherm && computer(q)) { try { const i = dealIdeeen(S, scherm, q, 1)[0]; if (i && magDeal(S, i.v)) lijst.push({ q, ...i }); } catch (e) { /* geen idee is ook goed */ } }
    lijst.sort((a, b) => (b.kans === 'zeker') - (a.kans === 'zeker')); return lijst; };
  /* kort, want het moet op een knop passen; de symbolen op de schaal laten daarna precies zien wat het is */
  const kort1 = t => t.k === 'vrede' ? (t.f === undefined ? 'vrede' : `vrede bij ${naam(t.f)}`) : t.k === 'later' ? 'een kaart later' : t.k === 'kaart' ? 'een kaart' : t.k === 'wending' ? `De Wending in ${naam(t.f)}` : t.k === 'aanval' ? `een aanval op ${PN[t.q]}` : inWoorden(t);
  const woorden = l => l.length ? l.map(kort1).join(' en ') : 'niets';
  const teken = () => {
    if (!balk) return; const l = mag() ? zoek() : [];
    const h = l.length ? `<b>Idee</b>${l.map((i, n) => `<button type="button" data-idee="${n}" style="--c:${PC[i.q]};--t:${PT[i.q]}"><em>${PN[i.q]}</em><span>Jij geeft ${woorden(i.v.geef)}.<br>Jij krijgt ${woorden(i.v.vraag)}.</span><small>${i.kans === 'zeker' ? 'zegt vast ja' : 'zegt misschien ja'}</small></button>`).join('')}` : '';
    if (balk.innerHTML !== h) balk.innerHTML = h; balk.hidden = !l.length;
  };
  /* de tekens van het idee op de schalen leggen: links wat jij krijgt, rechts wat de ander krijgt */
  const kies = n => { const i = lijst[n], D = WV.D; if (!i || !mag()) return; const tok = (l, b) => l.map((t, j) => ({ ...t, nr: b + j }));
    D.mij = tok(i.v.vraag, 700); D.hem = tok(i.v.geef, 750); D.kijk = i.q; D.lang = i.v.tot > S.rd; WV.teken(); };
  /* het dealscherm tekent zichzelf opnieuw; deze balk kijkt mee en past zich aan */
  const hang = () => { const d = document.getElementById('deal'), t = document.getElementById('tafel'); if (!d || !t || d.parentNode !== t) { if (balk) balk.hidden = true; return; }
    if (!balk) { balk = document.createElement('div'); balk.id = 'dealidee'; balk.hidden = true; balk.addEventListener('click', e => { const b = e.target.closest('[data-idee]'); e.stopPropagation(); if (b) kies(+b.dataset.idee); }); }
    if (balk.parentNode !== t) t.append(balk);
    if (!kijker) { kijker = new MutationObserver(teken); kijker.observe(d, { childList: true, attributes: true, attributeFilter: ['class'] }); }
    teken(); };
  return { hang, teken };
})();
