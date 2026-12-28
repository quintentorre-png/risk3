/* AANVALSTAP · kies je wie je aanvalt, dan stapt je leger alvast naar de grens (Q keurde dit goed in het animatielab, 28-12 18:09 UTC:
   geen pijl, het bord blijft licht, het doel krijgt een rode rand). Wie thuisblijft staat nog op zijn plek. Kies je een ander doel, dan loopt het leger
   daarheen; kies je niets meer, dan loopt het terug. Val je echt aan, dan neemt de regie het over op de plek waar de stukken staan.
   Dit is alleen wat je ziet: de stand verandert niet. */
const AANVALSTAP = (() => {
  let nu = null, thuis = null, laatst = null;   // nu: het leger dat klaarstaat; thuis: een leger dat terugloopt; laatst: waar iedereen stond toen de aanval begon
  /* wat er gekozen is: op dit scherm, of door iemand op een ander scherm (WIJS) */
  const keus = () => {
    if (typeof S === 'undefined' || !S || S.einde || S.g || !S.vraag || S.vraag.t !== 'aanval' || !ANI.aan() || !BORD.kaart() || BORD.kaart().closest('[hidden]')) return null;
    const w = ui.naar !== undefined ? ui : typeof WIJS !== 'undefined' && WIJS.ziet() || {}, { van, naar } = w; if (van === undefined || naar === undefined || van === naar || S.o[van] !== S.vraag.p || S.a[van] < 2) return null;
    return { van, naar, p: S.o[van], n: Math.max(1, Math.min(S.a[van] - 1, w.n || S.a[van] - 1)) };
  };
  const groep = f => document.getElementById('w-leger-' + f);
  /* waar elk stuk van een gebied nu op het bord staat */
  const staan = f => { const [x, y] = WERELD.legerPlek(f); return [...document.querySelectorAll(`#w-leger-${f} .w-stuk`)].map(s => { const m = /translate\(([-\d.]+)[ ,]([-\d.]+)\)/.exec(s.getAttribute('transform')) || [0, 0, 0]; return [x + +m[1], y + +m[2]]; }); };
  const plekken = L => L.st.map(q => L.abs(q));
  const loop = (L, n, van) => L.voeg(WERELD.stuks(n).map((ruiter, i, l) => ({ ruiter, van: van[i % van.length] })), 'loop', true);
  const klaarThuis = () => { if (!thuis) return; thuis.L.weg(); if (thuis.klok) thuis.klok.kill(); thuis = null; };
  /* het gebied zelf toont wie er blijft */
  const blijft = () => { const e = nu && groep(nu.van), n = nu && S.a[nu.van] - nu.n; if (e && e.dataset.blijft !== String(n)) { e.innerHTML = WERELD.leger(n, nu.p, false, nu.van); e.dataset.blijft = n; WERELD.getalBij(nu.van); } };
  const terug = () => {
    const { L, van, p, n } = nu, P = plekken(L); nu = null; L.weg(); klaarThuis(); const e = groep(van); if (!e || S.a[van] <= n || S.o[van] !== p) return;
    const [x, y] = WERELD.legerPlek(van), H = LEGER.maak(S.a[van] - n, p, x, y, van); if (!H) return; loop(H, n, P); thuis = { L: H, van }; e.style.display = 'none'; WERELD.getalBij(van);
    const wacht = () => { if (thuis && thuis.L === H) { if (LEGER.rest() > .01) thuis.klok = gsap.delayedCall(.1, wacht); else { klaarThuis(); teken(); } } }; thuis.klok = gsap.delayedCall(.4, wacht);
  };
  /* na elke tekening van het bord, en als je een ander aantal kiest */
  const teken = () => {
    const k = keus();
    if (nu && !nu.L.g.isConnected) { nu.L.weg(); nu = null; }
    if (!k) {
      if (nu && S && (S.g || !S.vraag || S.vraag.t !== 'aanval' || S.a[nu.van] !== nu.a0)) { /* de aanval gaat door: de regie begint waar de stukken staan */
        laatst = { van: nu.van, naar: nu.naar, plek: plekken(nu.L) }; nu.L.weg(); nu = null; setTimeout(() => { laatst = null; }, 0); }
      else if (nu) terug();
    } else {
      if (thuis) klaarThuis();
      const erbij = k.n - (nu ? nu.n : 0);
      if (nu && (nu.van !== k.van || nu.p !== k.p)) { nu.L.weg(); nu = null; }
      if (!nu || nu.naar !== k.naar) { const o = REGIE.opstelling(k.van, k.naar).leger, P = nu ? plekken(nu.L) : staan(k.van).reverse(); if (nu) nu.L.weg(); const L = LEGER.maak(0, k.p, o[0], o[1]); if (!L) { nu = null; return; } nu = { ...k, L, a0: S.a[k.van] }; loop(L, k.n, P.length ? P : [WERELD.legerPlek(k.van)]); }
      else if (erbij) { nu.n = k.n; if (erbij > 0) loop(nu.L, erbij, [WERELD.legerPlek(k.van)]); else nu.L.haal(-erbij, 'weg'); }
      blijft();
    }
    if (thuis) { const e = groep(thuis.van); if (e) { e.style.display = 'none'; WERELD.getalBij(thuis.van); } }
  };
  /* voor de regie: waar het leger stond dat nu aanvalt, of niets */
  const stond = (van, naar) => laatst && laatst.van === van && laatst.naar === naar ? laatst.plek : null;
  return { teken, stond };
})();
