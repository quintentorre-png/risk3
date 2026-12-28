/* SAMEN OPZETTEN · iedereen zet tegelijk op (Q, 28-12 19:24)

   De regels houden voor elke speler een eigen spoor bij (engine.js, draai). Dit bestand zorgt dat elk scherm zijn eigen spoor voor heeft:
   - de computerspelers zetten meteen en ongezien op, zonder animatie;
   - online legt elk scherm het spoor van zijn eigen plek voor, de tv dat van niemand;
   - online kan een stand van een ander de jouwe inhalen. Daarom onthoudt dit scherm wat jij al antwoordde (plan) en zet dat er zo nodig opnieuw in.
   verder() in scherm.js roept doe() aan zolang de opzet loopt. */
const SAMEN = (() => {
  let plan = [], zaad = null;
  const vers = () => { if (zaad !== S.zaad) { zaad = S.zaad; plan = []; } };
  const computer = p => ONLINE.aan ? !ONLINE.echt(p) : !S.mens.includes(p);
  /* een mens antwoordt in de opzet: onthoud het */
  const noteer = a => { vers(); const n = S.spoor.w[S.spoor.p].n; plan.length = n; plan[n] = a; };
  /* na Terug: wat daarna kwam telt niet meer */
  const kort = () => { if (S && S.spoor && S.spoor.p >= 0) plan.length = Math.min(plan.length, S.spoor.w[S.spoor.p].n); };
  const namens = p => {
    const voor = S.spoor.p; draai(S, p);
    for (let n = 0; S.spoor && S.spoor.p === p && S.vraag && n < 20; n++) { try { antwoord(S, bedenk(S)); } catch (e) { console.error(e); break; } }
    if (S.spoor) draai(S, voor);
  };
  /* online ligt op elk scherm het spoor van de eigen plek voor, ook als je klaar bent: dan blijf je je eigen opzet zien */
  const richt = () => { if (S && S.spoor && ONLINE.aan) draai(S, ONLINE.plek()); };
  const doe = () => {
    if (!S || !S.spoor || S.einde) return; vers(); let anders = false;
    if (ONLINE.aan) {
      const ik = ONLINE.plek(); draai(S, ik);
      if (ik >= 0 && ONLINE.echt(ik)) for (;;) {
        const t = S.spoor && S.spoor.w[ik]; if (!t || t.klaar || S.spoor.p !== ik || plan[t.n] === undefined) break;
        try { antwoord(S, plan[t.n]); anders = true; } catch { plan.length = t.n; break; }
      }
    }
    if (S.spoor && (!ONLINE.aan || ONLINE.magBots())) for (const p of opzetNog(S)) if (S.spoor && computer(p)) { namens(p); anders = true; }
    richt();
    if (anders) bewaar();
  };
  /* op wie wachten we nog? Leeg als jij zelf nog bezig bent of de opzet voorbij is */
  const wacht = () => S && S.spoor && !S.vraag ? opzetNog(S) : [];
  /* het briefje "Wachten op ...": alleen als jij klaar bent en een ander nog bezig is. teken() in scherm.js roept dit aan */
  const briefje = () => {
    let d = document.getElementById('samen-wacht'); const l = wacht();
    if (!l.length) { if (d) d.hidden = true; return; }
    if (!d) { d = document.createElement('div'); d.id = 'samen-wacht'; d.setAttribute('role', 'status'); document.body.append(d); }
    const n = l.map(p => `<b style="color:${PD[p]}">${PN[p]}</b>`); d.innerHTML = `<span>Wachten op</span> ${n.length > 1 ? n.slice(0, -1).join(', ') + ' en ' + n.at(-1) : n[0]}`; d.hidden = false;
  };
  /* de opzet is net voorbij: wat de anderen neerzetten spelen we niet één voor één af (Q): het valt in één keer (val, hieronder). De oude stand krijgt daarom de legers en steden van de nieuwe */
  const zonder = (oud, nieuw) => { if (oud && oud.spoor && !nieuw.spoor) {
    vallen = nieuw.a.flatMap((n, f) => n > oud.a[f] && nieuw.o[f] >= 0 && (ONLINE.tv || nieuw.o[f] !== scherm) ? [[f, BORDKEUS.aan('een') ? 0 : WERELD.stuks(oud.a[f]).length]] : []);
    oud.a = [...nieuw.a]; oud.c = nieuw.c.map(c => [...c]); } return oud; };
  /* de legers van de anderen vallen allemaal tegelijk neer; daarna roept het na(). Geeft true als er iets te spelen is */
  let vallen = [];
  const val = (O, na) => {
    const velden = vallen; vallen = []; if (!velden.length || !ANI.aan() || ANI.RM || document.hidden || !document.getElementById('w-dyn')) return false;
    /* jouw eigen stad mag eerst afgebouwd worden, daarna gaat de camera terug naar het hele bord */
    aniNr++; /* wat er nog speelde gaat niet zelf verder: dat doet na() straks */
    clearTimeout(klok); const potje = S, start = n => {
      if (S !== potje) return; if (REGIE.bezig && n < 20) return setTimeout(start, 100, n + 1);
      REGIE.stop(); BORD.camUit(.35);
      /* het bord staat er nog bij zoals in de opzet: geen ronde, geen beurt, geen kaarten en dichte zegels */
      S = { ...potje, rd: 0, open: O.open, hand: O.hand, pas: O.pas, vraag: { t: 'zegels', p: -1 } }; ANI.straks = true; try { TEKEN(); } finally { ANI.straks = false; S = potje; }
      const tl = ANI.maak('opzet-val', { velden }), door = () => { if (S === potje) na(); }; if (tl) tl.eventCallback('onComplete', door); else door();
    }; start(0); return true;
  };
  return { doe, val, richt, noteer, kort, wacht, zonder, briefje };
})();
