/* MELDING · een klein kaartje van perkament onder het rondebord, met een of twee poppetjes erop. Het houdt het spel nooit op en neemt niets over:
   de poppetjes en het lijf komen uit het spel zelf (Q, 28-12 19:36 UTC: "gebruik wat er is, niet te veel extra dingen animeren").
   toon({ wie, tekst, onder, beeld, tel, nee }): wie = spelers, tekst = de regel, onder = een kleinere regel, beeld = eigen html in plaats van poppetjes,
   tel = hoe lang het blijft staan, nee = een speler die nee schudt: hij draait zich als een kartonnen stuk van links naar rechts. */
const MELDING = (() => {
  let nu = null;
  const veilig = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const weg = () => { if (nu) { gsap.killTweensOf([nu, ...nu.querySelectorAll('*')]); nu.remove(); nu = null; } };
  const toon = ({ wie = [], tekst, onder = '', beeld = '', tel = 3, nee }) => {
    weg(); if (!BORD.kaart() || BORD.kaart().closest('[hidden]')) return null;
    const t = document.getElementById('kr-tablet'), r = t && t.offsetWidth ? t.getBoundingClientRect() : null, k = BORD.kaart().getBoundingClientRect(), x0 = Math.max(0, k.left), x1 = Math.min(innerWidth, k.right), h = Math.min(innerHeight, (x1 - x0) * .62);
    const d = nu = SC.el(`${beeld ? `<div class="me-beeld">${beeld}</div>` : ''}<div class="me-kaart">${wie.map(p => `<span data-p="${p}">${OBEELD.stuk(p)}</span>`).join('')}<div><b>${veilig(tekst)}</b>${onder ? `<p>${veilig(onder)}</p>` : ''}</div></div>`, 'ani-melding');
    d.style.cssText = `left:${(x0 + x1) / 2}px;top:${(r ? r.bottom : Math.max(0, k.top)) + h * .012}px;--h:${h}px`;
    if (!ANI.RM) gsap.fromTo(d, { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: .35, ease: 'power2.out' });
    if (nee !== undefined && !ANI.RM) gsap.to(d.querySelector(`[data-p="${nee}"]`), { keyframes: [-1, 1, -1, 1].map(scaleX => ({ scaleX, duration: .24 })), delay: .55, ease: 'sine.inOut' });
    gsap.to(d, { y: ANI.RM ? 0 : -24, opacity: 0, duration: .35, delay: tel, ease: 'power2.in', onComplete: () => { if (nu === d) weg(); } });
    return d;
  };
  return { toon, weg };
})();
