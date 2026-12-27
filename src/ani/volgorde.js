/* VOLGORDE · wie er na jou komt (Q, ronde 2, schets poD): de vier doodshoofden in spelerskleur
   De spelers staan in de strook op volgorde van de beurt. Wie aan de beurt is staat vooraan, groter en in een gouden ring;
   wie klaar is springt over de rest heen naar achteren. De volgorde komt steeds uit de stand zelf. */
const VOLGORDE = (() => {
  const KOP = {}; let nu = -1, vorige = '', plek = {};
  /* het kopje als los beeld: een doodshoofd in een kap in de kleur van de speler */
  const kop = (p, stemming) => {
    const sl = p + stemming + PC[p]; if (KOP[sl]) return KOP[sl];
    const d = document.createElement('canvas'); d.width = d.height = 132; const x = d.getContext('2d');
    SCHETSLAAG.wie(null); SCHETS.zet({ c: x, basis: new DOMMatrix(), haak: {} });
    SCHETSLAAG.h.portret(p, 66, 64, .62, false, .2, stemming, 0, .3);
    return KOP[sl] = d.toDataURL('image/png');
  };
  const kleed = S => {
    const strook = document.getElementById('wie'); if (!strook || !S || !S.vraag && !S.einde) return;
    if (S.vraag && S.vraag.t === 'beurt') nu = S.vraag.p; else if (nu < 0) nu = S.start || 0;
    const oud = plek, nieuw = {}, sleutel = [0, 1, 2, 3].map(q => (q - nu + 4) % 4).join('') + (S.einde ? 'e' : '');
    strook.classList.add('koppen');
    strook.querySelectorAll('button[data-p]').forEach(b => {
      const p = +b.dataset.p, rang = (p - nu + 4) % 4, voor = rang === 0 && !S.einde;
      b.style.order = rang; b.classList.toggle('voorop', voor);
      if (!b.querySelector('img.kop')) { const i = document.createElement('img'); i.className = 'kop'; i.alt = ''; i.src = kop(p, voor ? 'blij' : S.pas && S.pas[p] ? 'sluw' : 'rust'); b.prepend(i); }
    });
    strook.querySelectorAll('button[data-p]').forEach(b => { nieuw[b.dataset.p] = b.getBoundingClientRect(); });
    /* de volgorde is veranderd: iedereen schuift van zijn oude plek naar de nieuwe, de laatste met een sprong */
    if (vorige && sleutel !== vorige && ANI.aan() && typeof gsap !== 'undefined') strook.querySelectorAll('button[data-p]').forEach(b => {
      const a = oud[b.dataset.p], z = nieuw[b.dataset.p]; if (!a || !z || !a.width) return;
      const dx = a.left - z.left, dy = a.top - z.top; if (Math.abs(dx) + Math.abs(dy) < 2) return;
      const achter = +b.style.order === 3;
      gsap.fromTo(b, { x: dx, y: dy }, { x: 0, y: 0, duration: achter ? .55 : .4, ease: 'power2.inOut', clearProps: 'x,y,zIndex', zIndex: achter ? 3 : 1 });
      if (achter) gsap.fromTo(b, { scale: 1 }, { scale: 1.12, duration: .27, yoyo: true, repeat: 1, ease: 'sine.inOut', clearProps: 'scale' });
    });
    vorige = sleutel; plek = nieuw;
  };
  return { kleed, kop };
})();
