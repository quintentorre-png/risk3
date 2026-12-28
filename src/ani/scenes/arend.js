/* EAGLE'S FLIGHT · aan het begin van een ronde vliegt de adelaar naar zijn nieuwe gebied. Het kartonnen stuk komt van de tafel, draait op zijn kant om
   (aan de andere kant heeft hij zijn vleugels wijd), vliegt over en zet zich neer zonder stof (Q, animatielab 28-12). Gaat het zegel net open, dan komt hij van buiten het bord. */
(() => {
  ANI.scene('arend', { titel: "Eagle’s Flight: de adelaar verhuist", versies: {
    A(e) {
      const tl = gsap.timeline(), b = AREND.plek(e.naar), nieuw = e.van == null, a = nieuw ? [b[0] < 684 ? 1500 : -130, 60] : AREND.plek(e.van), links = b[0] < a[0];
      const duur = Math.max(1.5, Math.min(2.6, Math.hypot(b[0] - a[0], b[1] - a[1]) / 260)), o = { x: a[0], y: a[1], z: nieuw ? 70 : 0, sx: 1, r: 0, v: nieuw ? 1 : 0 }; let s = null, g = null, was = -1;
      const zet = () => { if (!g) return; if (was !== o.v) { was = o.v; g.innerHTML = o.v ? AREND.vliegt : AREND.staat; }
        const k = Math.max(.04, Math.abs(o.sx)); g.setAttribute('transform', `translate(${o.x.toFixed(1)} ${(o.y - o.z).toFixed(1)}) rotate(${o.r.toFixed(2)}) scale(${(o.v && !links ? -k : k).toFixed(3)} 1)`);
        s.setAttribute('transform', `translate(${(o.x + o.z * .12).toFixed(1)} ${o.y.toFixed(1)}) scale(${(1 / (1 + o.z / 160)).toFixed(3)})`); };
      const naar = (v, duration, ease, bij) => tl.to(o, { ...v, duration, ease, onUpdate: zet }, bij);
      tl.call(() => { s = BORD.maak(AREND.schaduw); g = BORD.maak(AREND.staat); zet(); });
      if (!nieuw) { naar({ z: 46 }, .5, 'power2.out'); naar({ sx: 0 }, .28, 'power1.in', '-=.25'); tl.set(o, { v: 1 }); naar({ sx: 1, z: 70, r: links ? 7 : -7 }, .3, 'power1.out'); }
      naar({ x: b[0], y: b[1] }, duur, 'sine.inOut'); naar({ z: 92 }, duur / 2, 'sine.out', `-=${duur}`); naar({ z: 66 }, duur / 2, 'sine.in');
      naar({ sx: 0, r: 0 }, .28, 'power1.in'); tl.set(o, { v: 0 }); naar({ sx: 1 }, .3, 'power1.out'); naar({ z: 0 }, .45, 'power1.in', '-=.26');
      /* hij staat: even wiebelen, en de rand ligt nu om zijn nieuwe gebied */
      tl.call(() => { const r = document.getElementById('w-arendrand'); if (r) r.style.display = ''; });
      [[5, .09], [-3.5, .13], [2, .13], [-1, .1], [0, .1]].forEach(([r, d]) => naar({ r }, d, 'sine.inOut'));
      return tl.call(() => { if (s) s.remove(); if (g) g.remove(); g = null; WERELD.verberg('arend', e.naar, false); }).to({}, { duration: .3 });
    } } });
})();
