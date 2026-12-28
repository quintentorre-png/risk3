/* BOOS · De Heer maakt een leger boos (Q keurde dit goed in het animatielab, 28-12 18:09 UTC: "een beetje rood en onrustig", klein en subtiel).
   De snijrand van het karton krijgt een rode lijn, de tekening kleurt een beetje rood en de stukken wippen onrustig van voet op voet.
   kleed(L, k)    kleurt een los leger (LEGER.maak): k van 0 (gewoon) naar 1 (rood). Stukken die er later bij komen kleuren vanzelf mee
   tl(L, duur)    een tijdlijn: het leger wordt rood en blijft de hele tijd onrustig. Daarna staat het weer stil, nog steeds rood */
const BOOS = (() => {
  let nr = 0;
  /* het licht van de tekening kleurt, het zwart van de inkt blijft zwart */
  const zet = (F, k) => { F.querySelector('feColorMatrix').setAttribute('values', `1 ${.1 * k} 0 0 0 0 ${1 - .34 * k} 0 0 0 0 0 ${1 - .4 * k} 0 0 0 0 0 1 0`); F.querySelector('feFlood').setAttribute('flood-opacity', k); };
  const maak = () => { const F = document.createElementNS('http://www.w3.org/2000/svg', 'filter'); F.id = 'w-boos-' + nr++; for (const [a, v] of [['x', '-20%'], ['y', '-10%'], ['width', '140%'], ['height', '120%'], ['color-interpolation-filters', 'sRGB']]) F.setAttribute(a, v);
    F.innerHTML = '<feColorMatrix type="matrix" result="kleur"/><feMorphology in="SourceAlpha" operator="dilate" radius="1.6" result="dik"/><feFlood flood-color="#b8281a"/><feComposite in2="dik" operator="in" result="rand"/><feMerge><feMergeNode in="rand"/><feMergeNode in="kleur"/></feMerge>'; return F; };
  const kleed = (L, k) => {
    if (!L || !L.g.isConnected) return; if (!L.boos) { if (k <= 0) return; L.boos = maak(); L.g.append(L.boos); }
    zet(L.boos, k); const id = `url(#${L.boos.id})`; L.st.flatMap(q => [...q.el.querySelectorAll('image:not(.nt-x)')]).forEach(i => { if (k > 0) { if (i.getAttribute('filter') !== id) i.setAttribute('filter', id); } else i.removeAttribute('filter'); });
  };
  /* elk stuk wipt in zijn eigen, ongelijke ritme, met af en toe een stamp waar stof onder vandaan komt */
  const tl = (L, duur = 1.1) => {
    const o = { t: 0 }, stap = new Map(), t = gsap.timeline(); if (!L) return t;
    return t.to(o, { t: duur, duration: duur, ease: 'none', onUpdate: () => { const q = o.t, k = Math.min(1, q / .5), uit = Math.min(1, (duur - q) / .15); kleed(L, k * k);
      L.st.forEach((s, i) => { const a = q * (9 + i % 6 * 1.7) + i * 2.1, b = Math.sin(a), n = Math.floor(a / Math.PI), hard = (n + i) % 5 === 0; if (hard && stap.has(i) && stap.get(i) !== n) L.stof([L.abs(s)[0], L.abs(s)[1] + 4], 2, .4); stap.set(i, n);
        s.s.r = (b * .11 * k + Math.sin(q * 31 + i) * .018 * k) * uit; s.s.z = Math.abs(b) * (hard ? 11 : 2) * uit; }); } });
  };
  return { kleed, tl };
})();
