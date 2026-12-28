/* TERUGBLIK · na afloop het hele potje in tien tellen (z-terugblik)
   Tijdens het spel onthoudt dit bestand na elke verandering van wie welk gebied is. Na afloop speelt de
   knop Terugblik dat af: alleen hier kleurt het bord in de kleur van de eigenaar.
   De geschiedenis staat los van de stand, in de sessie van de browser. */
const TERUGBLIK = (() => {
  let lijst = [], sleutel = '', knop = null, loopt = null;
  const bewaar = () => { try { sessionStorage.setItem('risk3-terugblik', JSON.stringify(lijst)); } catch {} };
  const noteer = S => {
    if (!S || !S.o) return;
    if (!sleutel) { sleutel = '1'; try { lijst = JSON.parse(sessionStorage.getItem('risk3-terugblik') || '[]'); } catch { lijst = []; } }
    /* een nieuw potje: de ronde is lager dan wat er al staat */
    if (lijst.length && (S.rd || 0) < lijst[lijst.length - 1][0]) lijst = [];
    const o = S.o.map(p => p < 0 ? '-' : p).join(''), l = lijst[lijst.length - 1];
    if (!l || l[1] !== o) { lijst.push([S.rd || 0, o]); if (lijst.length > 600) lijst.splice(1, 1); bewaar(); }
    if (knop) knop.hidden = !(S.einde && lijst.length > 3);
  };
  const stop = () => { if (loopt) { loopt.kill(); loopt = null; } document.querySelectorAll('.tb-laag,.ani-terugblik').forEach(e => e.remove()); const d = document.getElementById('w-dyn'); if (d) d.style.visibility = ''; };
  const speel = () => {
    stop(); const L = BORD.laag(); if (!L || lijst.length < 2) return;
    BORD.camUit(0);
    /* de kleuren en lijnen liggen op de grond, achter wat er op het bord getekend is; de legers van nu gaan zolang weg */
    const g = GRENS.maak(T.map((t, f) => `<path data-f="${f}" d="${t.d}" fill="none" fill-opacity=".62" stroke="#18121e" stroke-width="3" stroke-linejoin="round"/>`).join('')); if (!g) return;
    g.classList.add('tb-laag'); document.getElementById('w-dyn').style.visibility = 'hidden';
    const vak = [...g.children], bord = SC.el('<b></b><i><u></u></i>', 'ani-terugblik'), tekst = bord.querySelector('b'), balk = bord.querySelector('u');
    const r = BORD.kaart().getBoundingClientRect(); Object.assign(bord.style, { left: r.left + r.width / 2 + 'px', top: r.top + 14 + 'px' });
    const duur = Math.min(10, Math.max(5, lijst.length * .06)), p = { i: 0 }; let vorig = -1, oud = null;
    const toon = () => {
      const i = Math.min(lijst.length - 1, Math.round(p.i)); if (i === vorig) return; vorig = i;
      const [rd, o] = lijst[i];
      vak.forEach((v, f) => { const c = o[f]; v.setAttribute('fill', c === '-' ? '#b9b3bf' : PC[+c]); v.setAttribute('fill-opacity', c === '-' ? .25 : .62);
        if (oud && oud[f] !== c && c !== '-') gsap.fromTo(v, { attr: { 'stroke-width': 12 }, stroke: '#fff' }, { attr: { 'stroke-width': 3 }, stroke: '#18121e', duration: .35 }); });
      oud = o; tekst.textContent = rd ? 'Ronde ' + rd : 'Opstelling'; balk.style.width = (i / (lijst.length - 1) * 100) + '%';
    };
    loopt = gsap.timeline({ onComplete: () => { loopt = null; gsap.to([g, bord], { opacity: 0, duration: .6, delay: 1.6, onComplete: stop }); } })
      .from([g, bord], { opacity: 0, duration: .4 }).to(p, { i: lijst.length - 1, duration: duur, ease: 'none', onUpdate: toon }, .2);
    toon();
  };
  if (typeof addEventListener === 'function') addEventListener('load', () => {
    const k = document.getElementById('kop'); if (!k) return;
    knop = document.createElement('button'); knop.type = 'button'; knop.id = 'terugblik'; knop.textContent = 'Terugblik'; knop.hidden = true;
    knop.addEventListener('click', speel); k.appendChild(knop);
  });
  return { noteer, speel, stop, get lengte() { return lijst.length; } };
})();
