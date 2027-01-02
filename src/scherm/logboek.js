/* LOGBOEK · de terugblik: wat er gebeurde, in plaatjes (Q, 28-12: goed). Je opent hem met de kaart Terugblik in het menu (menublad.js).
   Het blad vult het scherm en scrolt niet: elke bladzijde heeft een paar regels, de laatste zijn de nieuwste, met de gouden platen blader je.
   Een regel is alles wat iemand achter elkaar deed, met de gespeelde kaart als plaatje. Het blad leest alleen S.log. */
const LOGBOEK = (() => {
  const log = document.getElementById('log'), blad = document.createElement('dialog'); blad.id = 'logblad'; blad.setAttribute('aria-label', 'Terugblik');
  blad.innerHTML = '<div class="lb-vel"><h2></h2><ol></ol><div class="lb-knoppen"></div></div>'; log.hidden = true; blad.appendChild(log); document.body.appendChild(blad);
  const $$ = s => blad.querySelector(s), ROMEINS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  /* hoe ver je van boven in de kaart kijkt voor het mooiste stuk, per kaart, in procenten */
  const HOOG = { 1: 15, 2: 14, 4: 14, 5: 14, 6: 13, 7: 19, 9: 28, 10: 22, 11: 14, 14: 16 };
  const kaartIn = (t, p) => { const m = /^(?:speelt|legt) (De (?:Wilde )?[A-Z][a-z]+|Het (?:Zwarte |Kale |Beloofde )?[A-Z][a-zé]+)/.exec(t); return m ? KAART.findIndex((k, c) => k && (k[0] === m[1] || naamVan(S, p, c) === m[1])) : -1; };
  const beeld = rij => {
    const c = kaartIn(rij.t[0], rij.p), t = rij.t.join(' '), img = p => `<i class="lb-los" style="background-image:url(${p})"></i>`;
    if (c > 0) return `<i style="background-image:url(${SC.heelPad(c, false, rij.p)});background-position:50% ${HOOG[c] || 16}%"></i>`;
    if (/oordeel/i.test(t)) return `<i style="background-image:url(${SC.heelPad(KAART.findIndex(k => k && k[0] === 'Het Oordeel'), false)});background-position:50% ${HOOG[4]}%"></i>`;
    if (/missie/.test(t)) { const k = S.zs.find(k => t.includes(MISSIE[k].naam)); return img(k === undefined ? 'assets/zegel/achter.webp' : SCHETSLAAG.zegelUrl(k)); }
    if (/minor arcana/.test(t)) return img(SC.heelPad('rug'));
    if (/deal|belofte|kaart/.test(t)) return img(SYM.pad(/kaart/.test(t) ? 'kaart' : 'handdruk'));
    if (/vrede|niet aan/.test(t)) return img(SYM.pad('duif'));
    return img(SYM.pad(/bouwt/.test(t) ? 'stad' : /plaatst/.test(t) ? 'helm' : /loopt|beweegt/.test(t) ? 'laars' : 'zwaarden'));
  };
  /* van losse regels naar één zin per beurt */
  const SAAI = /^(krijgt \d|past|heeft geen kaarten|begint|trekt een kaart|trekt \d)/;
  const rijen = () => {
    const r = [];
    for (const [rd, p, t] of S.log) {
      if (SAAI.test(t)) continue; const l = r[r.length - 1];
      if (l && l.rd === rd && l.p === p && p >= 0 && !/^(speelt|legt .* af)/.test(t) && l.t.length < 5) {
        if (/^(verovert|verliest)/.test(t) && /^valt /.test(l.t[l.t.length - 1])) l.t.pop(); /* de aanval zelf hoef je dan niet meer te lezen */
        l.t.push(t);
      } else r.push({ rd, p, t: [t] });
    }
    return r;
  };
  const zin = r => { const t = r.t.length > 3 ? [r.t[0], ...r.t.slice(-2)] : r.t, z = t.length > 1 ? t.slice(0, -1).join(', ') + ' en ' + t[t.length - 1] : t[0]; return r.p < 0 && /missie/.test(z) ? z + '.' : mv((r.p < 0 ? z : `<b>${PN[r.p]}</b> ${z}`) + '.'); };
  let vellen = [], nu = 0;
  const maak = () => {
    const n = innerHeight > innerWidth ? 6 : 5; vellen = [];
    for (let r = rijen(), i = r.length; i > 0; i -= n) vellen.unshift(r.slice(Math.max(0, i - n), i));
  };
  const teken = (kant = 0) => {
    const v = vellen[nu] || [], a = v.length ? v[0].rd : 0, b = v.length ? v[v.length - 1].rd : 0;
    $$('h2').innerHTML = HUIS.woord(!v.length ? 'NOG NIETS GEBEURD' : b ? `RONDE ${a && a !== b ? ROMEINS[a] + ' EN ' : ''}${ROMEINS[b]}` : 'HET BEGIN');
    $$('ol').innerHTML = v.map(r => `<li>${beeld(r)}${r.p < 0 ? '<img alt="">' : `<img src="assets/stuk/leger${r.p}.webp" alt="">`}<p>${zin(r)}</p></li>`).join('');
    const k = (d, w, naam, kan) => `<button type="button" class="plaat" data-l="${d}" aria-label="${naam}" ${kan ? '' : 'disabled'}>${HUIS.woord(w)}</button>`;
    $$('.lb-knoppen').innerHTML = k('-1', 'EERDER', 'Eerder', nu > 0) + k('0', 'SLUITEN', 'Sluiten', true) + k('1', 'LATER', 'Later', nu < vellen.length - 1);
    if (!ANI.RM) gsap.from(blad.querySelectorAll('li'), { opacity: 0, x: kant * 60, duration: .3, stagger: .06, clearProps: 'all' });
  };
  const ga = d => { const k = nu + d; if (k < 0 || k >= vellen.length) return; nu = k; teken(d); const b = $$(`[data-l="${d}"]:not(:disabled)`) || $$('[data-l="0"]'); b.focus({ preventScroll: true }); };
  blad.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) { if (b.dataset.l === '0') blad.close(); else ga(+b.dataset.l); } else if (e.target === blad) blad.close(); });
  blad.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); ga(d); } });
  addEventListener('resize', () => { if (blad.open) { maak(); nu = Math.min(nu, Math.max(0, vellen.length - 1)); teken(); } });
  return { open() { if (!S || blad.open) return; maak(); nu = Math.max(0, vellen.length - 1); blad.showModal(); teken(); $$('[data-l="0"]').focus({ preventScroll: true }); } };
})();
