/* ZEGELRIJ · gaan er meer zegels tegelijk open (de eerste drie, vlak voor ronde 1), dan rolt er één vel perkament open. De dichte zegels vliegen
   erheen, draaien een voor een om, en alle missies blijven naast elkaar staan tot je klikt (zegel-open-b, goedgekeurd door Q 28-12 20:15 UTC).
   Hier staat alleen hoe het vel eruitziet en beweegt; ZEGELOPEN bepaalt wanneer het komt en gaat. */
const ZEGELRIJ = (() => {
  const TEMPO = 1.3; // zo veel sneller dan de tijden hieronder (Q, 28-12 22:24 UTC)
  const LES = 'Heb je na een ronde drie zegels, dan win je.', klem = (x, a, b) => Math.max(a, Math.min(b, x));
  const zin = k => k === 'arend' ? 'Bezit het gebied waar de adelaar zit. Elke ronde vliegt hij verder.' : zegel(S, k)[1].split('. ')[0].replace(/\.?$/, '.');
  /* wie heeft er hoeveel: alleen als dat al iets zegt */
  const stand = k => { const z = zegel(S, k); return z[2] === 1 || ![0, 1, 2, 3].some(p => z[3](p)) ? '' : `<div class="zr-stand">${[0, 1, 2, 3].map(p => `<span><img src="assets/stuk/leger${p}.webp" alt="${PN[p]}">${z[3](p)}</span>`).join('')}</div>`; };
  const schijf = k => `<div class="zo-vlieg"><div class="kt-lijf">${KAARTDRAAI.ring}<img src="assets/zegel/achter.webp" alt=""><img class="voor" src="${SCHETSLAAG.zegelUrl(k)}" alt=""></div></div>`;

  /* l: de plekken van de zegels, knop: wat erop staat ('' = geen, op de tv), plek(i): waar zegel i boven het bord hangt, om(i): zegel i draait nu om */
  const maak = (l, { knop, plek, om }) => {
    const el = document.createElement('div'); el.id = 'zegelopen'; el.className = 'rij';
    el.innerHTML = `<div class="zo-vel zr-vel" role="dialog" aria-modal="true" aria-label="De zegels"><h2>De zegels</h2><p class="zr-les">${LES}</p><div class="zr-rij" style="--n:${l.length}">${l.map(i => `<div class="zr-een"><i></i><div class="zr-uit"><h3>${zegel(S, S.zs[i])[0].replace(/:.*/, '')}</h3><p>${zin(S.zs[i])}</p>${stand(S.zs[i])}</div></div>`).join('')}</div>${knop ? `<button type="button" id="zo-ok">${knop}</button>` : ''}</div>${l.map(i => schijf(S.zs[i])).join('')}`;
    document.body.append(el);
    const vel = el.firstElementChild, vak = [...el.querySelectorAll('.zr-een i')], uit = [...el.querySelectorAll('.zr-uit')], sch = [...el.querySelectorAll('.zo-vlieg')], ok = el.querySelector('#zo-ok');
    /* elke missie een kolom, of op een staand scherm een rij. Past het niet, dan wordt alles samen kleiner */
    const leg = () => {
      const lab = document.getElementById('lab'), x = lab ? lab.getBoundingClientRect().left : 0, B = x > innerWidth * .4 ? x : innerWidth, H = innerHeight, staand = H > B * 1.1, maat = u => el.style.setProperty('--zh', u + 'px'); el.classList.toggle('staand', staand);
      let u = staand ? Math.min(B * 1.05, H * .62) : Math.min(H, B * .62); maat(u); const te = Math.max(vel.offsetWidth / (B - 24), vel.offsetHeight / (H - 24)); if (te > 1) maat(u / te);
      vel.style.left = klem((B - vel.offsetWidth) / 2, 0, B) + 'px'; vel.style.top = klem((H - vel.offsetHeight) / 2, 0, H) + 'px';
    };
    const doel = i => { const r = vak[i].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, scale: r.width / 200 }; };
    const boven = j => { const r = plek(l[j]); return r ? { x: r.x, y: r.y, scale: r.b / 200 } : { x: innerWidth / 2, y: -60, scale: .3 }; };
    /* alles ligt op zijn plek: na de animatie, en na een draai van het scherm */
    const vast = () => { leg(); sch.forEach((d, i) => { gsap.set(d, { ...doel(i), rotation: 0 }); gsap.set(d.firstElementChild, { rotationY: 180 }); }); };
    leg();
    const heen = () => {
      const t = gsap.timeline().timeScale(TEMPO); sch.forEach((d, i) => gsap.set(d, boven(i))); gsap.set(ok ? [...uit, ok] : uit, { opacity: 0 });
      t.fromTo(vel, { clipPath: 'inset(-6% 50% -6% 50%)' }, { clipPath: 'inset(-6% -6% -6% -6%)', duration: .9, ease: 'power2.inOut', clearProps: 'clipPath' }, .2);
      sch.forEach((d, i) => t.to(d, { ...doel(i), duration: .85, ease: 'power2.inOut' }, 1.5 + i * .16));
      sch.forEach((d, i) => {
        const van = 3.1 + i * 1.9, k = d.firstElementChild;
        t.to(k, { rotationY: 180, duration: .95, ease: 'power1.inOut' }, van).to(k, { y: -26, duration: .47, ease: 'power2.out' }, van).to(k, { y: 0, duration: .47, ease: 'power2.in' }, van + .47)
          .to(d, { keyframes: [{ rotation: -7, duration: .47 }, { rotation: 5, duration: .38 }, { rotation: -2, duration: .16 }, { rotation: 0, duration: .14 }] }, van)
          .call(() => om(l[i]), null, van + .6).fromTo(uit[i], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .4, immediateRender: false }, van + .65);
      });
      if (ok) t.fromTo(ok, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .3, immediateRender: false }, 3.1 + l.length * 1.9);
      return t;
    };
    /* het vel rolt dicht en elk zegel gaat naar zijn plek boven het bord */
    const terug = thuis => {
      const t = gsap.timeline().timeScale(TEMPO); t.fromTo(vel, { clipPath: 'inset(-6% -6% -6% -6%)' }, { clipPath: 'inset(-6% 50% -6% 50%)', duration: .6, ease: 'power2.inOut' }, .15);
      sch.forEach((d, i) => t.to(d, { ...boven(i), duration: .75, ease: 'power2.inOut' }, i * .17).set(d, { autoAlpha: 0 }, i * .17 + .75).call(() => thuis(l[i]), null, i * .17 + .75));
      return t;
    };
    return { el, heen, terug, vast };
  };
  return { maak };
})();
