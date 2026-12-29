/* DE LAATSTE RONDE · van elke kleur een ruiter. Samen dragen ze de banier van het beginscherm het bord over, houden in het midden halt en springen op
   (laatste-stoet, goedgekeurd door Q 29-12 10:07 UTC). Geen gekleurd scherm: "dat volle scherm vind ik niet zo mooi voor de laatste ronde". Het bord blijft te zien.
   De scène 'ronde' (rondemarker.js) speelt dit in plaats van de kartonnen letters. HALT: dan springen ook alle legers op het bord op; WEG: dan lopen ze door. */
const LAATSTE = (() => {
  const HALT = 2.7, WEG = 5.9, PLEK = [17, 38, 62, 83];
  const speel = e => {
    const tl = gsap.timeline(), rij = f => PLEK.map((x, p) => f(p, `style="--x:${x}%"`)).join('');
    const d = AANKONDIG.vel(`<div class="gr-dragers">${rij((p, s) => `<i ${s}></i>`)}<canvas></canvas>${rij((p, s) => `<img src="assets/gevecht/ruiter${p}.webp" alt="" ${s}>`)}</div>`, 'laatst'); if (e.ctx) e.ctx.tmp(d);
    const s = d.firstChild, W = d.offsetWidth, c = s.querySelector('canvas'), b = VAAN(c, 'DE LAATSTE RONDE'), r = [...s.querySelectorAll('img')], st = [...s.querySelectorAll('i')], o = { x: -W * 1.05, u: 0, loopt: 1, z0: 0, z1: 0, z2: 0, z3: 0 };
    d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'De laatste ronde');
    const zet = () => {
      s.style.transform = `translateX(${o.x.toFixed(1)}px)`; let som = 0;
      r.forEach((m, i) => { const q = o.u + i * .37, h = o.loopt ? Math.abs(Math.sin(q * Math.PI)) : 0, k = (Math.floor(q) % 2 ? 1 : -1) * h * 4, z = h * W * .007 + o['z' + i] * W; som += z; m.style.transform = `translate(-50%,${-z}px) rotate(${k}deg)`; st[i].style.transform = `translate(-50%,${-z * .6}px)`; });
      c.style.transform = `translateY(${-som * .15}px)`; b.teken(tl.time());
    };
    zet(); tl.eventCallback('onUpdate', zet).set(d, { visibility: 'visible' }, 0);
    tl.to(o, { x: 0, u: 11, duration: 2.3, ease: 'sine.out' }, .1).set(o, { loopt: 0 }, 2.4);
    for (const k of [0, 1, 2]) for (let i = 0; i < 4; i++) tl.to(o, { ['z' + i]: .024, duration: .17, yoyo: true, repeat: 1, ease: 'power2.out' }, HALT + k + (k === 1 ? 3 - i : i) * .1);
    tl.set(o, { loopt: 1, u: 0 }, WEG).to(o, { x: W * 1.05, u: 10, duration: 2, ease: 'sine.in' }, WEG);
    return tl.call(() => d.remove());
  };
  return { speel, HALT, WEG };
})();
