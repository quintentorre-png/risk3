/* KAARTVLUCHT · kaarten die bewegen: een kaart spelen, een upgrade en je nieuwe hand. Alles in toneelmaten, dus ook goed op een gedraaide telefoon.
   verloop.js roept dit aan. Je eigen kaart gaat vlot (je weet wat je speelt); die van een ander komt met de rug naar je toe en blijft even liggen. */
const KAARTVLUCHT = (() => {
  const D = s => LEGER.D(s), vak = () => $('vlucht');
  /* midden van een element, in toneelmaten */
  const midden = e => { const r = e.getBoundingClientRect(); return PODIUM.punt(r.left + r.width / 2, r.top + r.height / 2); };
  /* waar komt hij vandaan: uit je hand, of uit de hoek van wie hem speelt */
  const vanaf = (p, c) => { const k = p === zicht && ([...document.querySelectorAll('#hand .krt[aria-pressed=true],#klein .krt[aria-pressed=true]')].find(e => e.dataset.c === String(c)) || document.querySelector(`#hand .krt[data-c="${c}"],#klein .krt[data-c="${c}"]`)), b = k || document.querySelector(`.hoekplaat.p${p}`); return { eigen: !!k, plek: b ? midden(b) : [PODIUM.w / 2, PODIUM.h] }; };
  const maak = (beeld, tekst, p) => { const d = document.createElement('div'); d.className = 'vl-kaart'; d.innerHTML = `<img src="${beeld}" alt=""><b class="p${p}">${esc(tekst)}</b>`; vak().append(d); const [bw, bh] = BORD.vlak(), h = Math.min(bh * .74, 620); d.style.width = h * 504 / 880 + 'px'; return { d, im: d.firstChild, t: d.lastChild, x: bw / 2, y: bh * .45 }; };
  /* omdraaien: smal worden, de andere kant erop, weer breed */
  const om = (tl, im, naar) => tl.to(im, { scaleX: .02, duration: D(.16), ease: 'power2.in' }).call(() => { im.src = naar; GELUID.speel('leg'); }).to(im, { scaleX: 1, duration: D(.34), ease: 'back.out(2.2)' });
  const zeg = (c, hoe) => hoe === 'aanval' ? `legt ${kaartNaam(c)} af om aan te vallen` : hoe === 'loop' ? `legt ${kaartNaam(c)} af voor ${REGELS.loop} beweging` : hoe === 'red' ? `redt legers met ${kaartNaam(c)}` : `speelt ${kaartNaam(c)}`;

  ANI.scene('n-kaart', { titel: 'Een kaart spelen', code: 'n-kaart', versies: { A({ p, c, u, hoe, van }) {
    const voor = beeldVan(c, u), rug = `assets/kaart/rug/${p}.webp`, { d, im, t, x, y } = maak(van.eigen ? voor : rug, `${PN[p]} ${zeg(c, hoe)}`, p), tl = gsap.timeline({ onComplete: () => d.remove() });
    if (!van.eigen) { const i = new Image(); i.src = voor; } GELUID.speel('kaart', { p }); gsap.set(d, { xPercent: -50, yPercent: -50, x: van.plek[0], y: van.plek[1], scale: van.eigen ? .32 : .14, rotation: van.eigen ? 0 : -14 }); gsap.set(t, { opacity: 0, y: 10 });
    tl.to(d, { x, y, scale: 1, rotation: 0, duration: D(van.eigen ? .42 : .6), ease: van.eigen ? 'back.out(1.3)' : 'power3.out' }); if (!van.eigen) om(tl, im, voor);
    tl.call(() => ANI.schud($('bord'), 4, 180)).to(t, { opacity: 1, y: 0, duration: D(.2) }, '<').to(d, { scale: 1.03, duration: D(van.eigen ? .5 : 1.5), ease: 'sine.inOut' });
    return hoe === 'effect' ? tl.to(d, { scale: .1, opacity: 0, rotation: 8, duration: D(.34), ease: 'power2.in' }) : tl.to(d, { y: y + 130, opacity: 0, rotation: 9, duration: D(.34), ease: 'power2.in' }); } } });
  /* een upgrade: de kaart draait om naar zijn andere kant en gaat terug naar wie hem heeft */
  ANI.scene('n-upgrade', { titel: 'Een kaart upgraden', code: 'n-upgrade', versies: { A({ p, c }) {
    const { d, im, t, x, y } = maak(beeldVan(c, 0), `${PN[p]} upgradet ${kaartNaam(c)}`, p), naar = p === zicht ? midden($('hand')) : vanaf(p, -1).plek, tl = gsap.timeline({ onComplete: () => d.remove() }); new Image().src = beeldVan(c, 1); gsap.set(d, { xPercent: -50, yPercent: -50, x, y });
    tl.fromTo(d, { scale: .3, opacity: 0 }, { scale: 1, opacity: 1, duration: D(.34), ease: 'back.out(1.5)' }).to({}, { duration: D(.25) }); om(tl, im, beeldVan(c, 1)); tl.call(() => GELUID.speel('upgrade'), null, '<').to({}, { duration: D(.7) }); return tl.to(d, { x: naar[0], y: naar[1], scale: .12, opacity: 0, duration: D(.4), ease: 'power2.in' }); } } });
  /* je nieuwe kaarten worden gedeeld */
  ANI.scene('n-hand', { titel: 'Je nieuwe kaarten', code: 'n-hand', versies: { A({ kaarten }) { kaarten.forEach((k, i) => gsap.delayedCall(D(i * .09), () => GELUID.speel('leg'))); return gsap.timeline().from(kaarten, { y: 300, rotation: 14, duration: D(.5), stagger: D(.09), ease: 'back.out(1.2)' }); } } });
  return { vanaf, leeg() { gsap.killTweensOf('#vlucht *,#hand img,#klein img'); vak().innerHTML = ''; gsap.set('#hand img,#klein img', { clearProps: 'transform' }); } };
})();
