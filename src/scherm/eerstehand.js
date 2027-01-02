/* EERSTEHAND · je eerste kaarten eerst heel groot (hand-eerste-1 in het animatielab, goedgekeurd door Q 28-12 21:32 UTC)
   Na de opzet en de zegels krijg je voor het eerst je hand. Die ligt dan groot in het midden, kaart voor kaart omgedraaid, en ronde 1 begint
   pas als je op Verder klikt. Daarna gaan de kaarten naar je hand. naAni() in scherm.js vraagt het aan eerst(), verder() aan houdt().
   In een kamer leest ieder op zijn eigen scherm en wacht niemand op een ander. Op de tv, in het lab en met meer mensen aan één scherm
   (dan zou een ander je kaarten zien) gebeurt dit niet. De stand verandert er nooit door. */
const EERSTEHAND = (() => {
  let nu = null, tl = null; const G = 1.72; /* een kaart is zoveel hoger dan breed */
  const mag = O => !O.rd && S.rd === 1 && !S.einde && !ONLINE.tv && ZEGELOPEN.kijkt() && !(!ONLINE.aan && veel()) && scherm >= 0 && S.hand[scherm].length > 1;
  const hand = () => { const l = [...document.querySelectorAll('#hand button[data-c]')], e = document.getElementById('hand'), r = l.length ? l[Math.floor(l.length / 2)].getBoundingClientRect() : e && e.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth * .2, y: innerHeight }; };

  /* op een breed scherm vijf naast elkaar, op een telefoon rechtop twee aan twee */
  const pas = () => {
    const d = nu && nu.d; if (!d) return; const n = nu.kaarten.length, W = innerWidth, H = innerHeight, kol = W > H ? n : 2, rijen = Math.ceil(n / kol), gat = Math.max(8, Math.min(W, H) * .02), rest = Math.max(118, H * .24);
    d.style.setProperty('--b', Math.floor(Math.min((W - gat * (kol + 3)) / kol, ((H - rest) / rijen - gat) / G, H * .36)) + 'px'); d.style.setProperty('--gat', gat + 'px'); d.style.setProperty('--kol', kol); d.style.setProperty('--s', Math.max(.5, Math.min(W / (W > H ? 1600 : 760), H / 900)));
  };
  const maak = (p, na, stand) => {
    const draait = ANI.aan() && !ANI.RM, kaarten = [...stand.hand[p]], d = document.createElement('div'); d.id = 'eerstehand'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Je eerste kaarten');
    d.innerHTML = `<div class="naamband">${HUIS.woord('JE EERSTE KAARTEN')}</div><div class="eh-rij">${kaarten.map(c => `<div class="eh-k" data-c="${c}"><div class="eh-om"${draait ? ' data-rust' : ''}>${KAARTLEEF.kaart(c, plus(stand, p, c), naamVan(stand, p, c))}${draait ? KAARTDRAAI.rug(p) : ''}</div></div>`).join('')}</div><button type="button" id="eh-ok">Verder</button>`;
    nu = { d, p, na, S: stand, kaarten, weg: false }; document.body.append(d); document.body.classList.add('eerste-hand'); pas(); UITLEG.weg();
    const k = [...d.querySelectorAll('.eh-k')], knop = d.querySelector('#eh-ok'), klaar = () => { k.forEach(e => { const r = e.querySelector('.kd-rug'), o = e.firstChild; if (r) r.remove(); delete o.dataset.rust; gsap.set(o, { clearProps: 'transform' }); }); KIJKDOOS.wek(); knop.focus({ preventScroll: true }); };
    d.addEventListener('click', e => { if (nu && !nu.weg && d.classList.contains('wacht')) { d.classList.remove('wacht'); klaar(); return; } if (nu && !nu.weg && tl && tl.isActive()) { tl.progress(1); return; } if (e.target.closest('#eh-ok')) { sluit(); return; } const q = e.target.closest('.eh-k'), was = d.querySelector('.op'); if (was) groot(was, false); if (q && q !== was && q.offsetWidth < 230) groot(q, true); });
    if (!draait) { klaar(); return; }
    const naam = document.querySelector(`.z-speler[data-p="${p}"]`), r = naam && naam.getBoundingClientRect(), van = r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : hand();
    /* de kaarten komen pas als beide kanten helemaal klaarstaan. Lukt dat niet op tijd, dan liggen ze meteen open */
    gsap.from(d, { backgroundColor: '#0d0a1400', duration: .4 }); gsap.from(d.querySelector('.naamband'), { opacity: 0, y: -30, duration: .35, delay: .2 });
    d.classList.add('wacht'); KAARTDRAAI.klaar(d, kaarten).then(goed => { if (!nu || nu.d !== d || nu.weg || !d.classList.contains('wacht')) return; d.classList.remove('wacht'); if (goed) speel(); else klaar(); });
    const speel = () => {
    tl = gsap.timeline({ onComplete: klaar });
    k.forEach((e, i) => { const q = e.getBoundingClientRect(), t = 1.35 + i * .38;
      tl.from(e, { x: van.x - q.left - q.width / 2, y: van.y - q.top - q.height / 2, scale: .25, rotation: -40, duration: .6, ease: 'power3.out' }, .1 + i * .11)
        .set(e, { clearProps: 'transform' }); KAARTDRAAI.om(tl, e.firstChild, t, () => GELUID.speel('pas')); });
    tl.from(knop, { opacity: 0, duration: .3 }, '>');
    };
  };
  /* op een klein scherm: tik op een kaart en hij komt groot in het midden, nog een tik legt hem terug */
  const groot = (e, aan) => {
    e.classList.toggle('op', aan); const r = e.getBoundingClientRect(), m = Math.min(innerHeight * .94 / e.offsetHeight, innerWidth * .9 / e.offsetWidth);
    gsap.to(e, aan ? { x: innerWidth / 2 - r.left - r.width / 2, y: innerHeight / 2 - r.top - r.height / 2, scale: m, duration: ANI.aan() ? .25 : 0 } : { x: 0, y: 0, scale: 1, duration: ANI.aan() ? .2 : 0, clearProps: 'transform' });
  };
  const ruim = () => { if (tl) tl.kill(); tl = null; if (nu) nu.d.remove(); nu = null; document.body.classList.remove('eerste-hand'); };
  const sluit = () => {
    if (!nu || nu.weg) return; const n = nu; n.weg = true; HAND.direct(); /* de kaarten komen van hier, dus niet nog eens uitdelen */
    const eind = () => { const door = n.S === S && n.na; ruim(); if (door) door(); else if (n.lab) n.lab(); };
    if (!ANI.aan() || ANI.RM) { eind(); return; }
    const h = hand(), k = [...n.d.querySelectorAll('.eh-k')]; if (tl) tl.kill();
    tl = gsap.timeline({ onComplete: eind }).to(n.d.querySelectorAll('.naamband,#eh-ok'), { opacity: 0, duration: .2 }, 0).to(n.d, { backgroundColor: '#0d0a1400', duration: .5 }, 0);
    k.forEach((e, i) => { const r = e.getBoundingClientRect(); tl.to(e, { x: '+=' + (h.x + (i - (k.length - 1) / 2) * r.width * .25 - r.left - r.width / 2), y: '+=' + (h.y - r.top - r.height / 2), scale: .42, duration: .55, ease: 'power2.inOut' }, i * .06); });
    tl.to(k, { opacity: 0, duration: .12 }, '>-.05');
  };

  /* gaat ronde 1 beginnen? Dan eerst dit. Zonder kamer wacht het spel tot je klaar bent */
  const eerst = (O, na) => {
    if (nu || !mag(O) || EERSTEHAND.gezien === S.log && !ONLINE.aan) return !!nu && !ONLINE.aan;
    EERSTEHAND.gezien = S.log; if (ONLINE.aan) { maak(scherm, null, S); return false; }
    clearTimeout(klok); maak(scherm, na, S); return true;
  };
  const houdt = () => { if (!nu) return false; if (!ONLINE.aan && nu.S !== S && !nu.lab) { ruim(); return false; } return !ONLINE.aan && !nu.lab; };
  /* in het lab: laten zien en op Verder wachten */
  const toon = () => new Promise(k => { ruim(); maak(0, null, S); nu.lab = k; });
  addEventListener('resize', () => requestAnimationFrame(() => { if (!nu || nu.weg) return; if (tl && tl.isActive()) tl.progress(1); const o = nu.d.querySelector('.op'); if (o) { o.classList.remove('op'); gsap.set(o, { clearProps: 'transform' }); } pas(); }));
  return { eerst, houdt, toon, sluit, stop: ruim, gezien: null, nu: () => nu };
})();
