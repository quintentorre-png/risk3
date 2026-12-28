/* TIL · mag je ergens iets neerzetten (legers, een stad), dan komen die gebieden een stukje van tafel als stukken karton, met alles wat erop staat.
   De rest van het bord wordt een heel klein beetje donkerder (kies-til-2, goedgekeurd door Q 28-12 19:15 UTC). Ook bij aanvallen: eerst je eigen legers, dan wie je vanaf daar kunt aanvallen
   (Q, 28-12 21:08 UTC: bij De Heer net als bij De Magiër); je eigen leger krijgt een gouden rand, het doel een rode. Bij bewegen en andere keuzes krijgt een gebied licht perkament (KIES), en in de opzet laat de inkt (INKT) al zien wat van jou is.
   WERELD roept teken(gebieden) aan na elke tekening van het bord. Zolang er iets beweegt ligt alles weer plat. */
const TIL = (() => {
  const H = 21, DONKER = .17, INK = '#18121e', PERK = '#f4ead0', GOUD = '#ecc43e', ROOD = '#c8321f', SOORT = new Set(['plaats', 'plaats1', 'terug', 'bouw', 'oogst', 'aanval']);
  let nu = null;   // { g, l, h, sleutel, tw }
  const mag = () => !!S && S.rd > 0 && !!S.vraag && SOORT.has(S.vraag.t) && !ui.praat && !S.g;
  const wil = kan => mag() && kan.length > 0 && kan.length < 30;
  const eigen = () => S.vraag.t === 'aanval' ? LEGERBLAD.vanAanval() : undefined;   // het leger waarmee je aanvalt: ook omhoog, met een gouden rand
  const V = f => WERELD_VELD[f].lijn || T[f].d;
  const ding = f => document.querySelectorAll(`#w-dyn [data-land="${f}"],#w-dyn #w-arend-${f},#w-dyn #w-zwaard-${f},#w-dyn #w-zwaardschaduw-${f}`);
  const zet = n => {
    n.g.querySelector('.los').setAttribute('transform', `translate(0 ${-n.h})`); n.g.querySelectorAll('.wand').forEach((w, k) => w.setAttribute('transform', `translate(0 ${(-n.h * k / 4).toFixed(2)})`));
    n.l.forEach(f => ding(f).forEach(e => { e.style.translate = n.h ? `0 ${-n.h}px` : ''; })); n.g.querySelector('.rest').setAttribute('opacity', (DONKER * Math.min(1, n.h / H)).toFixed(3));
  };
  const maak = l => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), alles = l.map(V).join(''); g.id = 'w-til'; g.setAttribute('pointer-events', 'none');
    g.innerHTML = `<path class="rest" fill="#0f1524" opacity="0" d="${T.map((t, f) => l.includes(f) ? '' : t.d).join('')}"/><clipPath id="w-tilknip"><path d="${l.map(f => T[f].d).join('')}"/></clipPath><path d="${l.map(f => T[f].d).join('')}" transform="translate(9 9)" fill="${INK}" opacity=".5"/>`
      + [0, 1, 2, 3].map(k => `<path class="wand" d="${alles}" fill="${k ? '#a88d63' : INK}" stroke="${k ? '#a88d63' : INK}" stroke-width="${k ? 7 : 13}" stroke-linejoin="round"/>`).join('')
      + `<g class="los"><path d="${alles}" fill="none" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/><g clip-path="url(#w-tilknip)">${WERELD.bordBeeld()}${typeof BEZIT === 'undefined' ? '' : `<image href="${BEZIT.beeld(S.o)}" ${BEZIT.MAAT}/>`}${WERELD.HOOG}</g><path d="${alles}" fill="none" stroke="${PERK}" stroke-width="6" stroke-linejoin="round"/><path class="goud" fill="none" stroke="${GOUD}" stroke-width="10" stroke-linejoin="round"/><path class="rood" fill="none" stroke="${ROOD}" stroke-width="10" stroke-linejoin="round"/></g>`;
    return g;
  };
  const af = snel => { const n = nu; if (!n) return; nu = null; if (n.tw) n.tw.kill(); const klaar = () => { n.h = 0; zet(n); n.g.remove(); }; if (snel) klaar(); else gsap.to(n, { h: 0, duration: .18, ease: 'power2.in', onUpdate: () => zet(n), onComplete: klaar }); };
  const teken = kan => {
    const d = document.getElementById('w-dyn'), l = d && wil(kan) && !ANI.straks && !REGIE.bezig ? [...kan].sort((a, b) => WERELD_VELD[a].c[1] - WERELD_VELD[b].c[1]) : []; if (!l.length) { af(!d || ANI.straks || REGIE.bezig || !ANI.aan()); return; }
    const s = l.join() + '|' + eigen() + '|' + S.o.join();
    if (!nu || nu.sleutel !== s || !nu.g.isConnected) { const was = nu && l.every(f => nu.l.includes(f)) ? nu.h : 0; af(true); nu = { l, sleutel: s, h: was, g: maak(l) }; const n = nu; if (ANI.aan() && !ANI.RM) { if (was < H) n.tw = gsap.to(n, { h: H, duration: .35, ease: 'back.out(1.8)', onUpdate: () => zet(n) }); } else n.h = H; }
    if (nu.g.nextSibling !== d) d.before(nu.g);
    const lijn = (k, l_) => nu.g.querySelector(k).setAttribute('d', l_.filter(f => l.includes(f)).map(V).join('')), aanval = S.vraag.t === 'aanval';
    lijn('.goud', aanval ? [eigen()] : [ui.f, ui.van, ui.naar]); lijn('.rood', aanval ? [ui.naar] : []); zet(nu);
  };
  return { teken, wil, af, get aan() { return !!nu; } };
})();
