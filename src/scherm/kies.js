/* KIES · wijs je een gebied aan om iets anders te doen dan neerzetten (aanvallen, bewegen, een oordeel leggen of wegsturen), dan worden de gebieden
   die mogen licht als perkament en springen de poppetjes die er staan een keer op. Geen rand (st-kies, goedgekeurd door Q 28-12 19:38 UTC).
   Wat je al koos is lichter; alleen het doel van een aanval heeft een rode rand. Neerzetten doet TIL.
   WERELD vraagt vlak(gebieden, gekozen) bij het tekenen en roept daarna teken(gebieden) aan. */
const KIES = (() => {
  const LICHT = .4, VOL = .62, HOOG = 16, DUUR = .5; let sleutel = '', tw = null;
  const vorm = f => T[f].d;
  const vlak = (l, gekozen) => [[l.filter(f => !gekozen.includes(f)), LICHT], [gekozen, VOL]].map(([v, o]) => v.length ? `<path class="w-kies" d="${v.map(vorm).join('')}" fill="#f4ead0" opacity="${o}"/>` : '').join('');
  const op = l => { if (tw) tw.kill(); const o = { u: 0 }, tot = DUUR + .3, stukken = l.flatMap(f => { const e = document.getElementById('w-leger-' + f); return e ? [...e.querySelectorAll('.w-stuk')].map((s, i) => [s, i * .05 + WERELD.legerPlek(f)[0] / 6000]) : []; });
    tw = gsap.to(o, { u: tot, duration: tot, ease: 'none', onUpdate: () => stukken.forEach(([s, na]) => { const u = (o.u - na) / DUUR; LEGER.pas(s, u > 0 && u < 1 ? { z: HOOG * Math.sin(u * Math.PI) } : null, s.dataset.r === '1'); }), onComplete: () => { tw = null; } }); };
  const teken = l => { const s = S.vraag && l.length ? [S.vraag.t, S.vraag.p, S.beurt, ...l].join() : ''; if (ANI.straks || REGIE.bezig) return; if (s === sleutel) return; sleutel = s; if (tw) { tw.kill(); tw = null; } if (l.length && ANI.aan() && !ANI.RM) op(l); };
  return { vlak, teken };
})();
