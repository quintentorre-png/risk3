/* LOSKAART · de drie tarotkaarten waar je een kaart uit je hand op loslaat (los-kaart-4 in het animatielab, gekozen door Q op 29-12)
   Vijf Staven = aanvallen, Twee Munten (de jongleur) = spelen, de Ridder van Staven = bewegen: echte kaarten uit de Rider-Waite van 1909,
   geen van drieën ook een speelkaart. Blauw, paars en geel, want Q wilde drie verschillende kleuren (tools/loskaart_kaarten.py). Het slepen zelf doet tafel.js; hier staat hoe de drie kaarten eruitzien en bewegen.
     bouw(e)        zet de drie kaarten in blok e (#t-ramen)
     open()         ze komen op tafel        over(i)  je hangt boven kaart i (-1 = geen)        dicht()  ze gaan weer weg
     val(i, r, src) jouw kaart valt op kaart i en samen gaan ze van tafel. r = waar jouw kaart hing, src = zijn beeld
     lag(c)         heb je kaart c net zelf losgelaten? Dan hoeft het spel hem niet nog eens groot te laten zien (beurt.js). Geldt één keer */
const LOSKAART = (() => {
  const SOORT = [['aanval', 'AANVALLEN', '../tafel/los-aanval'], ['speel', 'SPELEN', '../tafel/los-speel'], ['loop', 'BEWEGEN', '../tafel/los-loop']];
  let R = null, til = [], dim = [], waas = null, raak = -1, isOpen = false, viel = null, ruim = 0;
  const lagen = SOORT.map(([n, , b]) => (KIJKDOOS.dozen['los-' + n] = [{ b, m: 1, soort: 'plaat', diep: 0, x: .5, b2: 1.03, o: 1.015 }])[0]);
  const stil = () => !ANI.aan() || ANI.RM, duur = d => stil() ? 0 : d;
  const LIG = i => ({ rotationX: 34, rotationZ: (i - 1) * 2.5, x: 0, y: 0, z: 0, scale: 1 });
  const VER = i => ({ x: 360 - i * 370, y: 700, z: 40, rotationX: 12, rotationZ: (1 - i) * 14, scale: .5 });

  const bouw = e => {
    R = e; waas = document.createElement('div'); waas.id = 't-waas'; R.before(waas);
    R.innerHTML = SOORT.map(([n, w], i) => `<div class="lo-vak" data-r="${i}"><div class="lo-til"><div class="lo-raam">${KIJKDOOS.doek('los-' + n, i * 9)}</div><div class="naamband">${HUIS.woord(w)}</div><i class="lo-dim"></i></div></div>`).join('');
    til = [...R.querySelectorAll('.lo-til')]; dim = [...R.querySelectorAll('.lo-dim')];
  };
  const leef = (i, aan) => { gsap.to(lagen[i], { b2: aan ? 1.13 : 1.03, o: aan ? 1.05 : 1.015, duration: duur(aan ? .6 : .35), ease: 'power2.out', overwrite: true }); };
  const leg = () => til.forEach((e, i) => {
    const op = raak === i, ander = raak >= 0 && !op; e.classList.toggle('lo-op', op); e.parentNode.style.zIndex = op ? 3 : 1;
    gsap.to(e, { ...LIG(i), ...(op ? { rotationX: 0, rotationZ: 0, y: 34, z: 130, scale: 1.05 } : ander ? { rotationX: 40, y: 12, scale: .95 } : {}), opacity: 1, duration: duur(.3), ease: op ? 'back.out(1.6)' : 'power2.out', overwrite: true });
    gsap.to(dim[i], { opacity: ander ? .42 : 0, duration: duur(.2), overwrite: true });
  });
  const open = () => {
    if (isOpen) return; isOpen = true; raak = -1; clearTimeout(ruim); R.classList.add('aan'); KIJKDOOS.wek(); gsap.to(waas, { opacity: .34, duration: duur(.25), overwrite: true });
    til.forEach((e, i) => { gsap.killTweensOf(e); dim[i].style.opacity = 0; e.classList.remove('lo-op'); gsap.fromTo(e, { ...VER(i), opacity: 1 }, { ...LIG(i), duration: duur(.42), delay: duur(i * .06), ease: 'power3.out', overwrite: true }); });
  };
  const over = i => { if (!isOpen || i === raak) return; if (raak >= 0) leef(raak, false); raak = i; if (i >= 0) leef(i, true); leg(); };
  const dicht = (houd = -1) => {
    if (!isOpen) return; isOpen = false; if (raak >= 0) leef(raak, false); raak = -1; gsap.to(waas, { opacity: 0, duration: duur(.35), overwrite: true });
    til.forEach((e, i) => { e.classList.remove('lo-op'); if (i !== houd) gsap.to(e, { ...VER(i), duration: duur(.34), delay: duur(i * .04), ease: 'power2.in', overwrite: true }); });
    clearTimeout(ruim); ruim = setTimeout(() => { if (!isOpen) R.classList.remove('aan'); }, stil() ? 0 : houd < 0 ? 460 : 1250);
  };
  const val = (i, r, src, c) => {
    viel = { c, S: S.log, rd: S.rd }; if (stil()) { dicht(); return; } dicht(i);
    const e = til[i], v = R.children[i].getBoundingClientRect(), d = new Image(); d.id = 't-valt'; d.alt = ''; d.src = src; d.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px`; document.body.append(d);
    const dx = v.left + v.width / 2 - r.left - r.width / 2, dy = v.top + v.height * .47 - r.top - r.height / 2; gsap.killTweensOf(e); dim[i].style.opacity = 0;
    gsap.timeline({ onComplete: () => d.remove() })
      .set(d, { rotation: -3 }).to(d, { x: dx, y: dy - 26, scale: 1.32, rotation: 4, duration: .18, ease: 'power2.out' })
      .to(d, { y: dy, scale: 1.02, rotation: -6, duration: .12, ease: 'power3.in' }).call(() => { if (typeof GELUID !== 'undefined') GELUID.speel('pas'); })
      .to(e, { z: 60, scale: 1, y: 4, rotationX: 0, rotationZ: 1.5, duration: .07, ease: 'power2.out' }).to(e, { z: 110, scale: 1.03, y: -4, rotationZ: 0, duration: .26, ease: 'elastic.out(1,.5)' })
      .to(e, { y: 900, rotationX: 50, scale: .6, duration: .36, ease: 'power2.in' }, '+=.1').to(d, { y: dy + innerHeight, scale: .6, rotation: -14, duration: .36, ease: 'power2.in' }, '<');
  };
  const lag = c => { const v = viel; viel = null; return !!v && v.c === c && typeof S !== 'undefined' && !!S && v.rd === S.rd; };
  return { bouw, open, over, dicht, val, lag };
})();
