/* Gevecht: aanval, worp, doden, mis, terug, verover, afgeslagen */
(() => {
  const K = ANI.KL, max = (n, m) => Math.min(n, m);

  /* aanval: de legers stappen uit hun gebied naar de grens en vormen daar het aanvalsleger */
  ANI.scene('aanval', { titel: 'Aanval begint', code: 'g-aankondigen', versies: {
    A(e) {
      const tl = gsap.timeline(), o = e.ctx.opstelling(e.van, e.naar), k = max(e.n, 6);
      tl.call(() => e.ctx.tel(e.van, e.van0 - e.n));
      for (let i = 0; i < k; i++) tl.add(SC.sprong(BORD.soldaat(e.p), o.a, o.leger, { duur: .34, land: () => { const P = SC.sch(o.leger); ANI.stof(P.x, P.y + 8 * SC.sc(), 3, null, 2.5 * SC.sc()); } }), i * .07);
      tl.call(() => { const g = e.ctx.zetLeger(e.van, e.naar, e.p, e.n); if (g) gsap.from(g, { scale: 1.5, duration: .3, ease: 'back.out(3)', transformOrigin: '50% 50%' }); }, null, .34);
      /* het doel licht rood op: hier gaat het om */
      const r = SC.rand(e.naar, '#ff7a4d', 16); if (r) tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: .15, yoyo: true, repeat: 3, onComplete: () => SC.wegMet(r) }, .25);
      return tl.to({}, { duration: .15 });
    } } });

  /* worp: elke steen tolt vanaf zijn eigen kant het bord op; wat raak is springt op en wordt goud */
  ANI.scene('worp', { titel: 'Dobbelstenen', code: 'g-dobbel', versies: {
    A(e) {
      const tl = gsap.timeline(), g = e.g, st = e.ctx.zetStenen(g, e.soort); if (!st) return tl;
      const o = st.o, bron = [[o.leger[0] - o.stenen[0], o.leger[1] - o.stenen[1]], [o.b[0] - o.stenen[0], o.b[1] - o.stenen[1]]];
      st.lijst.forEach((s, i) => {
        const doel = { x: gsap.getProperty(s.el, 'x'), y: gsap.getProperty(s.el, 'y') }, tekst = s.el.querySelector('text'), vak = s.el.querySelector('rect'), echt = tekst.textContent, goud = vak.getAttribute('fill');
        const t0 = i * .045, d = .5 + Math.random() * .12;
        vak.setAttribute('fill', '#fff'); s.el.firstChild.setAttribute('opacity', 1);
        tl.fromTo(s.el, { x: bron[s.w][0], y: bron[s.w][1], scale: .3, rotation: ANI.rnd(-540, 540), opacity: 0 },
          { x: doel.x, scale: gsap.getProperty(s.el, 'scaleX') || 1, rotation: 0, opacity: 1, duration: d, ease: 'power2.out', onUpdate() { if (this.progress() < .8 && e.soort !== 'klap') tekst.textContent = 1 + (Math.random() * 6 | 0); else tekst.textContent = echt; } }, t0)
          .to(s.el, { y: doel.y, duration: d, ease: 'bounce.out' }, t0)
          .call(() => { tekst.textContent = echt; const P = SC.sch([o.stenen[0] + doel.x, o.stenen[1] + doel.y + 16]); ANI.stof(P.x, P.y, 2, null, 2 * SC.sc()); }, null, t0 + d * .45);
        /* de uitslag: raak springt op, mis dooft */
        const t1 = .72 + st.lijst.length * .045;
        if (s.raak) tl.call(() => { vak.setAttribute('fill', goud); const P = SC.sch([o.stenen[0] + doel.x, o.stenen[1] + doel.y]); ANI.burst(P.x, P.y, 8, K.goud, 3 * SC.sc(), { soort: 'gloed', s: 5 * SC.sc(), life: .5 }); }, null, t1 + i * .03)
          .to(s.el, { y: doel.y - 12, duration: .12, ease: 'power2.out', yoyo: true, repeat: 1 }, t1 + i * .03);
        else if (e.soort !== 'klap') tl.to(s.el.firstChild, { opacity: .4, duration: .25 }, t1);
      });
      return tl.to({}, { duration: .2 });
    },
    /* B: rustiger, de stenen vallen recht naar beneden op hun plek */
    B(e) {
      const tl = gsap.timeline(), st = e.ctx.zetStenen(e.g, e.soort); if (!st) return tl;
      st.lijst.forEach((s, i) => {
        const y = gsap.getProperty(s.el, 'y');
        tl.from(s.el, { y: y - 90, opacity: 0, duration: .4, ease: 'bounce.out' }, i * .05);
        if (s.raak) tl.to(s.el, { y: y - 10, duration: .1, yoyo: true, repeat: 1 }, .6 + i * .03);
      });
      return tl.to({}, { duration: .15 });
    } } });

  /* doden: elke rake steen vliegt als een klap naar een leger aan de overkant */
  ANI.scene('doden', { titel: 'Treffers en sneuvelen', code: 'g-treffer', versies: {
    A(e) {
      const tl = gsap.timeline(), o = e.ctx.opstelling(e.van, e.naar), st = e.ctx.strijd.stenen;
      const van = w => { /* waar komt de klap vandaan: een rake steen van die kant, anders het leger zelf */
        const l = st ? st.lijst.filter(s => s.w === w && s.raak && !s.op) : []; const s = l[0];
        if (!s) return w ? o.b : o.leger; s.op = true; gsap.to(s.el, { opacity: .3, scale: '*=.8', duration: .2, delay: tl.duration() });
        return [st.o.stenen[0] + gsap.getProperty(s.el, 'x'), st.o.stenen[1] + gsap.getProperty(s.el, 'y')];
      };
      let nA = e.nA0, nV = e.nV0, t = 0;
      const klappen = [];
      for (let i = 0; i < Math.max(e.dA, e.dV); i++) { if (i < e.dV) klappen.push(0); if (i < e.dA) klappen.push(1); }
      const stap = klappen.length > 4 ? .11 : .2;
      klappen.forEach((w, i) => {
        const doel = w ? o.leger : o.b, kl = w ? [BORD.kleur(e.v), '#fff'] : [BORD.kleur(e.p), '#fff'], kracht = 1 + Math.min(i, 5) * .12;
        tl.add(SC.schot(van(w), doel, kl, { duur: .24, raak: () => {
          SC.inslag(doel, K.bloed, kracht); ANI.schud(BORD.kaart(), 3 + i * 1.2, 220);
          if (w) { nA--; const g = e.ctx.zetLeger(e.van, e.naar, e.p, nA); if (g) gsap.from(g, { scale: 1.3, duration: .2, transformOrigin: '50% 50%' }); }
          else { nV--; e.ctx.tel(e.naar, nV, '#c2281a'); }
          if (i === klappen.length - 1 && klappen.length > 1) ANI.hitstop(70);
        } }), t);
        t += stap;
      });
      if (e.dV) tl.add(SC.zweef('−' + e.dV, o.b, '#ff9079'), t + .1);
      if (e.dA) tl.add(SC.zweef('−' + e.dA, o.leger, '#ff9079'), t + .1);
      return tl;
    } } });

  ANI.scene('mis', { titel: 'Niemand raak', versies: { A(e) { const o = e.ctx.opstelling(e.van, e.naar); return SC.zweef('mis', o.m, '#d3dedb', { maat: 34, duur: .6 }); } } });

  /* verover: het aanvalsleger springt de grens over, stof, en de nieuwe kleur loopt één keer langs de rand */
  ANI.scene('verover', { titel: 'Gebied veroverd', code: 'g-verover', versies: {
    A(e) {
      const tl = gsap.timeline(), kl = BORD.kleur(e.naar), b = BORD.plek(e.f);
      /* het gebied houdt zijn oude kleur tot de winnaar landt */
      const oud = SC.vlak(e.f, e.ctx.veldKleur(e.ctx.O, e.f)), groep = oud && oud.parentNode;
      if (groep) BORD.laag().prepend(groep);
      const land = () => {
        if (oud) gsap.to(oud, { opacity: 0, duration: .45, onComplete: () => SC.wegMet(oud) });
        e.ctx.tel(e.f, e.n);
        const P = SC.sch(b), s = SC.sc(), o = { t: 0 };
        ANI.stof(P.x, P.y + 14 * s, 8, null, 4 * s);
        if (e.strijd) { const l = ANI.laag(() => ANI.schokgolf(P.x, P.y, o.t * 150 * s, 10 * s, 1 - o.t, .6, kl)); gsap.to(o, { t: 1, duration: .6, ease: 'power2.out', onComplete: () => ANI.weg(l) }); ANI.schud(BORD.kaart(), 5, 260); }
      };
      if (e.strijd && e.uit != null) {
        const o = e.ctx.opstelling(e.uit, e.f);
        tl.call(() => e.ctx.zetLeger(e.uit, e.f, 0, 0)).add(SC.sprong(e.ctx.legerHtml(e.n, e.naar), o.leger, b, { duur: .38, van: 1, hoog: 60, land }));
      } else tl.call(land, null, e.samen ? .4 : 0);
      const r = SC.rand(e.f, kl, 13);
      if (r) tl.fromTo(r, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: .55, ease: 'power1.inOut' }, '>-0.05').to(r, { opacity: 0, duration: .35, onComplete: () => SC.wegMet(r) });
      return tl;
    } } });

  /* afgeslagen: het laatste aanvalsleger valt, het gebied staat nog */
  ANI.scene('afgeslagen', { titel: 'Aanval afgeslagen', versies: {
    A(e) {
      const tl = gsap.timeline(), o = e.ctx.opstelling(e.uit, e.f);
      tl.call(() => { e.ctx.zetLeger(e.uit, e.f, 0, 0); const P = SC.sch(o.leger); ANI.rook(P.x, P.y, 6, null, 16 * SC.sc()); e.ctx.tel(e.f, e.n); });
      const r = SC.rand(e.f, '#fff', 12); if (r) tl.fromTo(r, { opacity: 1 }, { opacity: 0, duration: .6, onComplete: () => SC.wegMet(r) }, 0);
      return tl;
    } } });

  /* terug: de aanvallers stappen terug naar waar ze vandaan kwamen */
  ANI.scene('terug', { titel: 'Terugtrekken', code: 'g-terug', versies: {
    A(e) {
      const tl = gsap.timeline(), o = e.ctx.opstelling(e.van, e.naar), k = max(e.n, 5);
      tl.call(() => e.ctx.zetLeger(e.van, e.naar, e.p, e.blijft));
      for (let i = 0; i < k; i++) tl.add(SC.sprong(BORD.soldaat(e.p), o.leger, o.a, { duur: .36 }), i * .07);
      tl.call(() => { if (e.n0 != null) e.ctx.tel(e.van, e.n0 + e.n); });
      return tl;
    } } });
})();
