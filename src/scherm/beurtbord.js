/* BEURTBORD · wie is er aan de beurt, op het speelscherm (st-beurt-3c met st-beurt-3a, Q 28-12 19:16 UTC). Links van het rondebord hangt een bordje met
   het portret en de naam in de kleur van wie speelt, rechts een kleiner bordje met wie daarna komt. De portretten van de anderen zijn grijs (kaartrand.css).
   Gaat de beurt verder, dan klappen de bordjes om. VAANDEL weet wie er aan de beurt is en roept zet() aan; op de tv en de telefoon hangt nog zijn doek. */
const BEURTBORD = (() => {
  const $$ = i => document.getElementById(i), aan = () => typeof KAARTRAND !== 'undefined' && KAARTRAND.aan() && !!$$('kr-tablet') && !ONLINE.tv;
  const veilig = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), KLEUREN = ['Blauw', 'Rood', 'Geel', 'Zwart'];
  const el = id => $$(id) || $$('kr-tablet').parentNode.appendChild(Object.assign(document.createElement('div'), { id, className: 'kr-beurt' }));
  const klap = (e, html, stijl, beweeg) => {
    const sl = html + stijl; if (e.dataset.sl === sl) return; const was = !!e.innerHTML; e.dataset.sl = sl; if (e.tl) e.tl.kill();
    const vul = () => { e.innerHTML = html; e.style.cssText = stijl; e.hidden = !html; };
    if (!beweeg) { vul(); return; }
    const o = { transformOrigin: '50% 0%', transformPerspective: 500 }; e.tl = gsap.timeline();
    if (was) e.tl.to(e, { ...o, rotationX: -90, duration: .28, ease: 'power1.in' });
    e.tl.call(vul).fromTo(e, { ...o, rotationX: -90 }, { ...o, rotationX: 0, duration: .5, ease: 'back.out(1.6)', clearProps: 'transform', immediateRender: false });
  };
  /* p: wie er speelt (-1 = niemand), n: wie er daarna komt (-1 = niemand), jij(q): of dat jij bent */
  const zet = (p, n, jij, beweeg) => {
    if (!aan()) return; const a = el('kr-wie'), b = el('kr-dan'), t = $$('kr-tablet'); t.parentNode.style.setProperty('--tb', t.offsetWidth / 2 + 'px');
    const kl = q => `background:${PC[q]};color:${PT[q]}`, dan = q => jij(q) ? 'jij' : PN[q] === KLEUREN[q] ? PN[q].toLowerCase() : PN[q];
    klap(a, p < 0 ? '' : `<span style="background-image:url(assets/rand/speler${p}.webp)"></span><b>${jij(p) ? 'Jij' : veilig(PN[p])}</b>`, p < 0 ? '' : kl(p), beweeg);
    klap(b, p < 0 || n < 0 ? '' : `<b>dan ${veilig(dan(n))}</b>`, p < 0 || n < 0 ? '' : kl(n), beweeg);
  };
  return { zet, aan };
})();
