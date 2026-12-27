/* RUST · stukken in rust (o-rust) en het samenspringen tot een ruiter (o-groot)
   Af en toe verschuift er één leger, kijkt er één om of steigert een ruiter. Nooit allemaal
   tegelijk, zodat het bord rustig blijft. Het is alleen beweging: de stand verandert niet. */
const RUST = (() => {
  /* alleen de stukken bewegen. De plek op het bord staat op de groep eromheen: haal je daar de transform weg, dan springt het leger naar de hoek van het bord */
  const leger = f => document.querySelector(`#w-leger-${f} .w-stukken`);
  const beurt = () => {
    gsap.delayedCall(5 + Math.random() * 5, beurt);
    if (!ANI.aan() || ANI.RM || (typeof REGIE !== 'undefined' && REGIE.bezig) || typeof S === 'undefined' || !S || S.g) return;
    const velden = S.a.flatMap((n, f) => n > 0 && leger(f) ? [f] : []); if (!velden.length) return;
    const f = velden[Math.random() * velden.length | 0], el = leger(f), soort = Math.random();
    const o = { transformOrigin: '50% 85%' };
    if (S.a[f] >= 4 && soort < .4) gsap.timeline().to(el, { rotation: -9, y: '-=5', duration: .22, ease: 'power2.out', ...o }).to(el, { rotation: 0, y: '+=5', duration: .35, ease: 'bounce.out', clearProps: 'transform' }); /* de ruiter steigert */
    else if (soort < .7) gsap.timeline().to(el, { scaleX: -1, duration: .16, ...o }).to(el, { scaleX: 1, duration: .16, delay: .8, clearProps: 'transform' }); /* kijkt om */
    else gsap.timeline().to(el, { x: '+=5', duration: .25, ease: 'sine.inOut' }).to(el, { x: '-=5', duration: .3, ease: 'sine.inOut', delay: .5, clearProps: 'transform' }); /* verschuift */
  };
  /* elke vier poppetjes springen samen tot één paard; valt het uit elkaar, dan andersom */
  const groot = (O, N) => {
    if (!ANI.aan() || typeof SC === 'undefined' || !O || !N) return;
    N.a.forEach((n, f) => {
      const was = Math.floor(O.a[f] / 4), is = Math.floor(n / 4); if (was === is || !n || !O.a[f]) return;
      const el = leger(f); if (!el) return;
      SC.wolkjes(BORD.plek(f), 5, '#f0e4c4', .8);
      gsap.fromTo(el, { scale: is > was ? .6 : 1.3, transformOrigin: '50% 85%' }, { scale: 1, duration: .4, ease: 'back.out(3)', clearProps: 'transform' });
    });
  };
  if (typeof addEventListener === 'function') addEventListener('load', () => { if (typeof gsap !== 'undefined') gsap.delayedCall(6, beurt); });
  return { groot };
})();
