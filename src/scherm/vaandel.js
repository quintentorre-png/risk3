/* VAANDEL · wie is er aan de beurt (Q, 28-12 01:14 UTC: het vaandel, en de rand van het scherm in die kleur).
   Op één vaste plek hangt een doek in de kleur van wie speelt, met de naam en wie er daarna komt: boven aan het perkament op de computer en de tv,
   tussen de kelk en Menu op de telefoon. De rand van het hele scherm heeft dezelfde kleur.
   Elke beurt valt het nieuwe doek eerst groot voor het bord en vliegt dan naar zijn plek: val(p) (keuze Q, 28-12 01:42 UTC).
   Elk element met de klasse vaandelplek krijgt een doek dat in zijn maat past. De scène 'beurt' roept naar(p) aan als het vaandel mag wisselen;
   bij() vult nieuwe plekken en haalt de stand bij als er geen animatie loopt. Dit onderdeel leest alleen de stand. */
const VAANDEL = (() => {
  const rand = document.createElement('div'); rand.id = 'beurtrand'; rand.hidden = true; rand.setAttribute('aria-hidden', 'true'); document.body.appendChild(rand);
  let wie = -1, toen = 0, nr = 0, komt = -1; // komt: wiens doek er nu groot aan komt; de rand heeft dan al die kleur
  const loopt = () => typeof S !== 'undefined' && !!S && !S.einde && !(ONLINE.aan && ONLINE.lobby) && !document.getElementById('spel').hidden;
  const jij = p => !ONLINE.tv && !veel() && mens(p) && p === scherm;
  /* de volgende in de volgorde van deze ronde die nog niet gepast heeft */
  const daarna = p => { const o = S.orde && S.orde.length === 4 ? S.orde : [0, 1, 2, 3], i = o.indexOf(p); if (!S.rd || i < 0) return -1;
    for (let j = 1; j < 4; j++) { const q = o[(i + j) % 4]; if (!S.pas[q]) return q; } return -1; };
  const veilig = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const regel = (plek, p) => { const n = daarna(p); return plek.dataset.regel || (n < 0 ? '' : 'daarna ' + (jij(n) ? 'jij' : PN[n])); };

  /* touw: het grote doek hangt aan twee touwen die boven het scherm uit komen */
  const touwen = (w, h) => `<g class="touw">${[.06, .94].map(k => `<path d="M${w * k} 0V-2400" stroke="#18121e" stroke-width="${h * .035}"/><path d="M${w * k} 0V-2400" stroke="#c49a5c" stroke-width="${h * .018}" stroke-dasharray="${h * .03} ${h * .012}"/>`).join('')}</g>`;
  const doek = (p, w, h, touw) => {
    const e = document.createElement('div'), id = 'plooi' + ++nr, pt = h * .13, naam = jij(p) ? 'Jij' : PN[p];
    const vorm = `M0 0H${w}V${h - pt}L${w * .75} ${h}L${w * .5} ${h - pt}L${w * .25} ${h}L0 ${h - pt}Z`, bies = `M${w * .03} 0V${h - pt * 1.55}L${w * .25} ${h - pt * .62}L${w * .5} ${h - pt * 1.62}L${w * .75} ${h - pt * .62}L${w * .97} ${h - pt * 1.55}V0`;
    e.className = 'vaandel'; e.style.cssText = `color:${PT[p]};--h:${h}px;--w:${w}px`;
    e.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="${id}"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".16" stop-color="#fff" stop-opacity=".12"/><stop offset=".36" stop-color="#000" stop-opacity=".1"/><stop offset=".58" stop-color="#fff" stop-opacity=".12"/><stop offset=".82" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>${touw ? touwen(w, h) : ''}
      <path d="${vorm}" fill="${PC[p]}"/><path d="${vorm}" fill="url(#${id})"/><path d="${bies}" fill="none" stroke="#e8c25a" stroke-width="${w * .012}"/><path d="${vorm}" fill="none" stroke="#18121e" stroke-width="${h * .02}" stroke-linejoin="round"/>
      <rect x="${-w * .04}" y="${-h * .055}" width="${w * 1.08}" height="${h * .09}" rx="${h * .045}" fill="#6b4226" stroke="#18121e" stroke-width="${h * .019}"/><path d="M${-w * .01} ${-h * .025}H${w * 1.01}" stroke="#a9754a" stroke-width="${h * .018}" stroke-linecap="round"/></svg>
      <b style="font-size:${Math.min(h * .39, w * 1.75 / naam.length)}px">${veilig(naam)}</b><span>${jij(p) ? 'bent aan de beurt' : 'is aan de beurt'}</span><small></small>`;
    return e;
  };
  const vul = (plek, beweeg) => {
    const w = plek.offsetWidth, h = plek.offsetHeight; if (!w || !h) return;
    const sl = [wie, jij(wie), PN[wie], w, h].join(), oud = [...plek.children]; let e = oud.find(x => !x.dataset.weg);
    if (plek.dataset.sl !== sl) {
      plek.dataset.sl = sl; e = doek(wie, w, h); plek.prepend(e);
      if (!beweeg) oud.forEach(o => o.remove());
      else {
        oud.forEach(o => { o.dataset.weg = 1; gsap.to(o, { y: h * 1.4, rotation: 14, opacity: 0, duration: .4, ease: 'power2.in', onComplete: () => o.remove() }); });
        gsap.fromTo(e, { clipPath: 'inset(-10% -10% 100% -10%)' }, { clipPath: 'inset(-10% -10% -10% -10%)', duration: .36, delay: .12, ease: 'power2.out', clearProps: 'clipPath' });
        gsap.fromTo(e, { rotation: -3 }, { rotation: 0, duration: .9, delay: .24, ease: 'elastic.out(1.2,.35)', clearProps: 'transform' });
      }
    }
    const s = e && e.querySelector('small'), t = regel(plek, wie); if (s && s.textContent !== t) s.textContent = t;
  };
  const kleur = p => { rand.style.setProperty('--c', PC[p]); rand.style.setProperty('--r', PR[p]); };
  const teken = beweeg => {
    const aan = loopt() && wie >= 0; if (aan) kleur(komt < 0 ? wie : komt); rand.hidden = !aan; if (aan && komt >= 0) return; /* het nieuwe doek is onderweg: de plek blijft zo lang leeg */
    document.querySelectorAll('.vaandelplek').forEach(e => { if (aan) vul(e, beweeg); else { e.innerHTML = ''; delete e.dataset.sl; } });
  };
  /* de beurt gaat naar p. Volgen de beurten elkaar heel snel op (overslaan, kaartjes trekken), dan wisselt het doek zonder beweging */
  const naar = (p, stil) => { komt = -1; const nu = performance.now(), snel = nu - toen < 700, anders = p !== wie; wie = p; if (anders) toen = nu; teken(!stil && anders && !snel && ANI.aan() && !ANI.RM); };
  /* waar het grote doek hangt: midden voor het bord, naast het perkament als dat rechts ligt */
  const groteMaat = plek => {
    const b = BORD.kaart().getBoundingClientRect(), l = Math.max(0, b.left); let r = Math.min(innerWidth, b.right);
    if (plek && plek.left > (l + r) / 2) r = Math.min(r, plek.left - 20);
    const w = Math.min((r - l) * .82, innerHeight * .62), h = w * .7; return { x: (l + r) / 2 - w / 2, y: innerHeight * .22, w, h };
  };
  /* val(p): het nieuwe doek valt groot aan twee touwen voor het bord, hangt even stil en vliegt naar zijn vaste plek. Geeft een tijdlijn terug */
  const val = p => {
    const tl = gsap.timeline(); if (!loopt() || ANI.RM) return tl.call(() => naar(p, true), null, 0);
    let e = null;
    /* pas meten als de scène begint: het scherm kan intussen anders zijn */
    tl.call(() => {
      komt = p; const plek = [...document.querySelectorAll('.vaandelplek')].find(x => x.offsetWidth), v = plek && plek.getBoundingClientRect(), G = groteMaat(v), t = plek ? regel(plek, p) : regel(rand, p);
      e = doek(p, G.w, G.h, true); e.classList.add('groot'); e.style.cssText += `;left:${G.x}px;top:${G.y}px;width:${G.w}px;height:${G.h}px`; e.querySelector('small').textContent = t; SC.domLaag().appendChild(e);
      if (plek) document.querySelectorAll('.vaandelplek').forEach(q => { delete q.dataset.sl; [...q.children].forEach(o => { o.dataset.weg = 1; gsap.to(o, { y: q.offsetHeight * 1.4, rotation: 14, opacity: 0, duration: .35, ease: 'power2.in', onComplete: () => o.remove() }); }); });
      const val = gsap.timeline(); tl.add(val, 0);
      val.fromTo(e, { y: -G.y - G.h * 1.3 }, { y: 0, duration: .34, ease: 'power2.in' }, 0).to(e, { y: -G.h * .07, duration: .09, ease: 'power2.out' }).to(e, { y: 0, duration: .09, ease: 'power2.in' })
        .fromTo(e, { rotation: -2.5 }, { rotation: 0, duration: .5, ease: 'elastic.out(1.3,.4)' }, .34).to(e.querySelector('.touw'), { opacity: 0, duration: .1 }, .86);
      if (v) val.to(e, { x: v.left - G.x, y: v.top - G.y, scale: v.width / G.w, duration: .3, ease: 'power2.inOut' }, .88); else val.to(e, { opacity: 0, duration: .25 }, .93);
    }, null, 0).call(() => kleur(p), null, .12).call(() => { naar(p, true); if (e) e.remove(); }, null, 1.19);
    return tl;
  };
  const bij = () => { const wacht = ANI.straks || REGIE.bezig, p = loopt() ? OBEELD.beurtVan() : -1; if (!loopt()) wie = -1; else if ((!wacht || wie < 0) && p >= 0 && p !== wie) { naar(p); return; } teken(false); };
  return { bij, naar, val };
})();
