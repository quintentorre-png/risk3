/* DE LAATSTE RONDE · in één kleur die nergens anders gebruikt wordt (laatste-turkoois, goedgekeurd door Q 28-12 22:40 UTC). Zeven figuren, een voor elke ronde:
   zes zakken er weg, de laatste kijkt om zich heen, loopt naar het midden en springt op als de banier dichtslaat.
   De scène 'ronde' (rondemarker.js) speelt dit in plaats van de kartonnen letters, dus er is maar één aankondiging. */
const LAATSTE = (() => {
  const { INK, sil, woord, vel, klap } = AANKONDIG, KLEUR = '#22ab9f';
  const speel = e => {
    const tl = gsap.timeline(), d = vel(`<div class="gr-vlak"></div><div class="gr-zeven">${[0, 1, 2, 3, 0, 1, 2].map(p => sil(p, 0, INK)).join('')}</div><div class="gr-banier">${woord('De laatste ronde')}</div>`, 'laatst', KLEUR); if (e.ctx) e.ctx.tmp(d);
    const v = d.firstChild, l = [...d.querySelectorAll('.gr-sil')], held = l[6], b = d.lastElementChild, H = d.offsetHeight, r = held.getBoundingClientRect(), m = d.getBoundingClientRect().left + d.offsetWidth / 2 - r.left - r.width / 2;
    gsap.set(b, { scaleX: 0 }); gsap.set(l, { yPercent: 125, transformOrigin: '50% 100%' });
    tl.set(d, { visibility: 'visible' }, 0).fromTo(v, { clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: .3, ease: 'power3.in' }, 0); klap(tl, d, .3);
    l.forEach((s, i) => tl.to(s, { yPercent: 0, duration: .36, ease: 'back.out(1.4)' }, .3 + i * .05));
    /* de zes rondes die geweest zijn */
    l.slice(0, 6).forEach((s, i) => tl.to(s, { rotation: i % 2 ? 7 : -7, duration: .1 }, 1.25 + i * .19).to(s, { yPercent: 130, duration: .3, ease: 'power2.in' }, 1.35 + i * .19));
    /* de laatste kijkt om zich heen en loopt naar het midden */
    tl.to(held, { scaleX: -1, duration: .16 }, 2.75).to(held, { scaleX: 1, duration: .16 }, 3.07).to(held, { scaleX: -1, duration: .16 }, 3.43);
    tl.to(held, { x: m, scaleX: -1.6, scaleY: 1.6, duration: .9, ease: 'sine.inOut' }, 3.65).to(held, { y: -14, duration: .09, yoyo: true, repeat: 9, ease: 'power1.out' }, 3.65);
    tl.to(b, { scaleX: 1, duration: .26, ease: 'power3.in' }, 4.55).to(held, { scaleX: 1.6, duration: .15 }, 4.55); klap(tl, d, 4.81);
    tl.to(held, { y: -H * .06, duration: .16, yoyo: true, repeat: 5, ease: 'power1.out' }, 4.9);
    tl.to(b, { scaleX: 0, duration: .2, ease: 'power2.in' }, 6.8).to(held, { yPercent: 130, duration: .3, ease: 'power2.in' }, 6.8).fromTo(v, { clipPath: 'inset(0% 0 0% 0)' }, { clipPath: 'inset(0% 0 100% 0)', duration: .36, ease: 'power3.in', immediateRender: false }, 6.95);
    return tl.call(() => d.remove(), null, 7.35);
  };
  return { speel };
})();
