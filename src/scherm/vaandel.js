/* VAANDEL · wie is er aan de beurt (Q, 28-12 01:14 UTC: het vaandel, en de rand van het scherm in die kleur).
   Op één vaste plek hangt een doek in de kleur van wie speelt, met de naam en wie er daarna komt: boven aan het perkament op de computer en de tv,
   tussen de kelk en Menu op de telefoon. De rand van het hele scherm heeft dezelfde kleur.
   Elk element met de klasse vaandelplek krijgt een doek dat in zijn maat past. De scène 'beurt' roept naar(p) aan als het vaandel mag wisselen;
   bij() vult nieuwe plekken en haalt de stand bij als er geen animatie loopt. Dit onderdeel leest alleen de stand. */
const VAANDEL = (() => {
  const rand = document.createElement('div'); rand.id = 'beurtrand'; rand.hidden = true; rand.setAttribute('aria-hidden', 'true'); document.body.appendChild(rand);
  let wie = -1, toen = 0, nr = 0;
  const loopt = () => typeof S !== 'undefined' && !!S && !S.einde && !(ONLINE.aan && ONLINE.lobby) && !document.getElementById('spel').hidden;
  const jij = p => !ONLINE.tv && !veel() && mens(p) && p === scherm;
  /* de volgende in de volgorde van deze ronde die nog niet gepast heeft */
  const daarna = p => { const o = S.orde && S.orde.length === 4 ? S.orde : [0, 1, 2, 3], i = o.indexOf(p); if (!S.rd || i < 0) return -1;
    for (let j = 1; j < 4; j++) { const q = o[(i + j) % 4]; if (!S.pas[q]) return q; } return -1; };
  const veilig = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const regel = (plek, p) => { const n = daarna(p); return plek.dataset.regel || (n < 0 ? '' : 'daarna ' + (jij(n) ? 'jij' : PN[n])); };

  const doek = (p, w, h) => {
    const e = document.createElement('div'), id = 'plooi' + ++nr, pt = h * .13, naam = jij(p) ? 'Jij' : PN[p];
    const vorm = `M0 0H${w}V${h - pt}L${w * .75} ${h}L${w * .5} ${h - pt}L${w * .25} ${h}L0 ${h - pt}Z`, bies = `M${w * .03} 0V${h - pt * 1.55}L${w * .25} ${h - pt * .62}L${w * .5} ${h - pt * 1.62}L${w * .75} ${h - pt * .62}L${w * .97} ${h - pt * 1.55}V0`;
    e.className = 'vaandel'; e.style.cssText = `color:${PT[p]};--h:${h}px;--w:${w}px`;
    e.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="${id}"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".16" stop-color="#fff" stop-opacity=".12"/><stop offset=".36" stop-color="#000" stop-opacity=".1"/><stop offset=".58" stop-color="#fff" stop-opacity=".12"/><stop offset=".82" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>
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
  const teken = beweeg => {
    const aan = loopt() && wie >= 0; if (aan) { rand.style.setProperty('--c', PC[wie]); rand.style.setProperty('--r', PR[wie]); } rand.hidden = !aan; document.querySelectorAll('.vaandelplek').forEach(e => { if (aan) vul(e, beweeg); else { e.innerHTML = ''; delete e.dataset.sl; } });
  };
  /* de beurt gaat naar p. Volgen de beurten elkaar heel snel op (overslaan, kaartjes trekken), dan wisselt het doek zonder beweging */
  const naar = p => { const nu = performance.now(), snel = nu - toen < 700, anders = p !== wie; wie = p; if (anders) toen = nu; teken(anders && !snel && ANI.aan() && !ANI.RM); };
  const bij = () => { const wacht = ANI.straks || REGIE.bezig, p = loopt() ? OBEELD.beurtVan() : -1; if (!loopt()) wie = -1; else if ((!wacht || wie < 0) && p >= 0 && p !== wie) { naar(p); return; } teken(false); };
  return { bij, naar };
})();
