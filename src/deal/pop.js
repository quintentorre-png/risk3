/* DEALPOP · een groot kartonnen poppetje dat zelf laat zien wat het van een deal vindt (Q, 28-12: "doe iets met die poppetjes"; deal-5 goedgekeurd 22:20 UTC).
   maak(ouder, speler, x, y, hoogte): x en y zijn de plek van zijn voeten, in pixels. Hij loopt, knikt, buigt, beeft, en draait zich om als hij niet wil:
   dan zie je de kale achterkant (assets/gevecht/rug*.webp, gemaakt met tools/poprug.py). Weet niets van de regels. */
const DEALPOP = (() => {
  const G = gsap;
  /* zonder beweging springt alles meteen naar het eind */
  const stilte = () => ANI.RM || !ANI.inst.aan || document.hidden;
  const maak = (ouder, p, x, y, h) => {
    const g = document.createElement('div'); g.className = 'dl-pop'; g.style.setProperty('--h', h + 'px'); g.innerHTML = `<i></i><div><img class="voor" src="assets/gevecht/leger${p}.webp" alt=""><img class="rug" src="assets/gevecht/rug${p}.webp" alt=""></div>`; ouder.append(g);
    const lijf = g.lastChild, s = { x, y, m: 1, z: 0, r: 0, sx: 1, beef: 0 }; let om = false, thuis = x, stap = null, gevoel;
    const zet = () => { g.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) scale(${s.m.toFixed(3)})`; lijf.style.transform = `translateY(${-s.z.toFixed(1)}px) rotate(${(s.r + (s.beef ? Math.sin(performance.now() / 24) * s.beef : 0)).toFixed(2)}deg) scaleX(${(Math.abs(s.sx) < .05 ? .05 : s.sx).toFixed(3)})`; };
    G.ticker.add(zet); zet();
    /* elke beweging van een kant (lijf of plek) breekt de vorige af. De belofte komt altijd uit, ook als hij wordt afgebroken */
    const naar = o => new Promise(k => { if (stilte()) { const { duration, delay, ease, yoyo, repeat, keyframes, ...eind } = o; Object.assign(s, eind); zet(); k(); } else G.to(s, { ...o, onComplete: k, onInterrupt: k }); });
    const stil = () => { s.beef = 0; G.killTweensOf(s, 'r,z'); s.z = 0; s.r = 0; };
    const draai = async rug => { if (om === rug) return; om = rug; G.killTweensOf(s, 'sx'); await naar({ sx: 0, duration: .2, ease: 'power1.in' }); g.classList.toggle('om', om); await naar({ sx: 1, duration: .24, ease: 'power1.out' }); };
    const A = { g, p,
      plek: (nx, ny, m) => { if (stap) stap.kill(); G.killTweensOf(s, 'x'); Object.assign(s, { x: nx, y: ny, m }); thuis = nx; zet(); },
      loop: (nx, ny, m, duur) => { stil(); if (stap) stap.kill(); G.killTweensOf(s, 'x'); thuis = nx; if (stilte()) { A.plek(nx, ny, m); return Promise.resolve(); }
        const x1 = s.x, y1 = s.y, m1 = s.m, n = Math.max(2, Math.round(Math.hypot(nx - x1, ny - y1) / (h * .2))), u = { u: 0 };
        return new Promise(k => { stap = G.to(u, { u: 1, duration: duur, ease: 'sine.inOut', onInterrupt: k, onComplete: k, onUpdate: () => { const q = u.u * n, b = u.u < 1 ? Math.abs(Math.sin(q * Math.PI)) : 0; s.x = x1 + (nx - x1) * u.u; s.y = y1 + (ny - y1) * u.u; s.m = m1 + (m - m1) * u.u; s.z = b * h * .03; s.r = (Math.floor(q) % 2 ? 1 : -1) * 6 * b; } }); }); },
      buig: kant => { stil(); return naar({ keyframes: [{ r: 20 * kant, duration: .4 }, { r: 20 * kant, duration: .35 }, { r: 0, duration: .35 }], ease: 'sine.inOut' }); },
      /* wat hij ervan vindt: ja = een stap naar jou toe en springen, nee = zich omdraaien, twijfel = wiebelen, bang = beven, kwaad = rood stampen */
      voelt: (st, opnieuw) => { if (gevoel === st && !opnieuw) return; gevoel = st; stil(); const w = h * .13, kwaad = st === 'kwaad'; g.classList.toggle('kwaad', kwaad); draai(st === 'nee' || st === 'past');
        naar({ x: thuis + (st === 'ja' ? -w : st === 'nee' || st === 'past' ? w * .5 : st === 'bang' ? w * .7 : 0), duration: .4, ease: 'power2.out' }); if (stilte()) return;
        if (st === 'ja') G.to(s, { z: h * .05, duration: .17, delay: .2, yoyo: true, repeat: 3, ease: 'power1.out' });
        if (st === 'twijfel') G.to(s, { keyframes: [{ r: -6, duration: .7 }, { r: 6, duration: 1.4 }, { r: 0, duration: .7 }], repeat: -1, ease: 'sine.inOut' });
        if (st === 'bang') s.beef = 1.6;
        if (kwaad) G.to(s, { keyframes: [{ r: -4, z: h * .02, duration: .12 }, { r: 0, z: 0, duration: .1 }, { r: 4, z: h * .02, duration: .12 }, { r: 0, z: 0, duration: .1 }, { r: 0, duration: .5 }], repeat: -1 }); },
      weg: () => { if (stap) stap.kill(); G.killTweensOf(s); G.ticker.remove(zet); g.remove(); } };
    return A;
  };
  return { maak, stilte };
})();
