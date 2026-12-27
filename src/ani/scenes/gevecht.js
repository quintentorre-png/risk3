/* Gevecht: aanval, worp, doden, mis, terug, verover, afgeslagen */
(() => {
  const K = ANI.KL, max = (n, m) => Math.min(n, m);
  /* vechten twee anderen en raakt het jou niet, dan speelt het kort (g-kort) */
  const kort = (p, v) => typeof mens === 'function' && typeof S !== 'undefined' && S && S.mens.length > 0 && !mens(p) && !(v >= 0 && mens(v));

  /* aanval: de legers stappen uit hun gebied naar de grens en vormen daar het aanvalsleger */
  ANI.scene('aanval', { titel: 'Aanval begint', code: 'g-aankondigen', versies: {
    A(e) {
      const tl = gsap.timeline(), o = e.ctx.opstelling(e.van, e.naar), k = max(e.n, 6);
      /* een heel gevecht (g-heel): de kaart zoomt in op de grens en de rest wordt donker. Niet bij een gevecht tussen anderen (g-kort). */
      if (!kort(e.p, e.v)) { tl.add(BORD.cam(o.m[0], o.m[1], 2.1, .6), 0).call(() => BORD.spot([e.van, e.naar]), null, .1); }
      tl.call(() => e.ctx.tel(e.van, e.van0 - e.n));
      for (let i = 0; i < k; i++) tl.add(SC.sprong(BORD.soldaat(e.p), o.a, o.leger, { duur: .34, land: () => { const P = SC.sch(o.leger); ANI.stof(P.x, P.y + 8 * SC.sc(), 3, null, 2.5 * SC.sc()); } }), i * .07);
      tl.call(() => { const g = e.ctx.zetLeger(e.van, e.naar, e.p, e.n); if (g) gsap.from(g, { scale: 1.5, duration: .3, ease: 'back.out(3)', transformOrigin: '50% 50%' }); }, null, .34);
      /* het doel licht rood op: hier gaat het om */
      const r = SC.rand(e.naar, '#ff7a4d', 16); if (r) tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: .15, yoyo: true, repeat: 3, onComplete: () => SC.wegMet(r) }, .25);
      /* de pijl naar het doel groeit erbovenop: pijl is altijd de bovenste laag (Q) */
      const pl = SC.pijl(o.leger, BORD.plek(e.naar), BORD.kleur(e.p));
      if (pl.g) { e.ctx.tmp(pl.g); tl.add(pl, .3).to(pl.g, { opacity: 0, duration: .25, onComplete: () => pl.g.remove() }, '>+.35'); }
      return tl.to({}, { duration: .1 });
    } } });

  /* worp: elke steen tolt vanaf zijn eigen kant het bord op; wat raak is springt op en wordt goud */
  ANI.scene('worp', { titel: 'Dobbelstenen', code: 'g-dobbel', versies: {
    A(e) {
      const tl = gsap.timeline(), g = e.g, st = e.ctx.zetStenen(g, e.soort); if (!st) return tl;
      const snel = kort(g.p, g.v), laatste = !snel && (e.nA === 1 || e.nV === 1), traag = laatste ? 1.5 : 1;
      st.lijst.forEach(s => { const q = s.el.querySelector('.st-ster'); if (q) gsap.set(q, { scale: 0, transformOrigin: '50% 50%' }); });
      if (snel) { /* alleen een kluwen stof en de uitslag */
        tl.call(() => SC.wolkjes(st.o.m, 7, '#f0e4c4', 1.2)).from(st.groep, { opacity: 0, scale: .6, duration: .18, transformOrigin: '50% 50%' });
        st.lijst.forEach(s => { const q = s.el.querySelector('.st-ster'); if (q) tl.to(q, { scale: 1, duration: .12 }, .16); });
        return tl.to({}, { duration: .12 });
      }
      /* waar je extra steen vandaan komt (g-bonus): kort en hard, rood zwaard = aanval, blauw schild = verdediging */
      (e.bonus || [[], []]).forEach((l, w) => l.forEach((b, i) => {
        const kl = w ? '#6fc3ff' : '#ff6a3d', pl = BORD.plek(b.f), r = SC.rand(b.f, kl, 15);
        const teken = w ? `<path d="M0-24Q16-18 22-20Q24 8 0 24Q-24 8-22-20Q-16-18 0-24Z" fill="${kl}" ${SC.LN} stroke-width="4"/>` : `<path d="M-4-30H4L6 8H-6Z" fill="#f4ead0" ${SC.LN} stroke-width="3.5"/><path d="M-15 8H15" ${SC.LN} stroke-width="7"/><path d="M0 10V26" ${SC.LN} stroke-width="6"/>`;
        const gg = BORD.maak(`${teken}<text y="-34" text-anchor="middle" font-family="Grenze Gotisch,serif" font-weight="700" font-size="30" fill="#fff" stroke="${SC.INK}" stroke-width="6" paint-order="stroke">+1 ${b.wat}</text>`, pl[0], pl[1] - 46);
        if (r) tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: .08, yoyo: true, repeat: 3, onComplete: () => SC.wegMet(r) }, i * .05);
        if (gg) { e.ctx.tmp(gg); tl.fromTo(gg, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1.25, duration: .12, ease: 'power3.out' }, i * .05).to(gg, { scale: 1, duration: .08 }).call(() => ANI.schud(BORD.kaart(), 3, 140), null, i * .05 + .1).to(gg, { opacity: 0, y: pl[1] - 70, duration: .22, onComplete: () => gg.remove() }, i * .05 + .42); }
      }));
      const t00 = (e.bonus && (e.bonus[0].length || e.bonus[1].length)) ? .3 : 0;
      /* de laatste man (g-laatste): het bord zakt weg in het donker en de stenen rollen langzamer */
      if (laatste) tl.to(ANI.cam, { donker: .32, duration: .25, onStart: () => ANI.flits(0) }, 0);
      const o = st.o, bron = [[o.leger[0] - o.stenen[0], o.leger[1] - o.stenen[1]], [o.b[0] - o.stenen[0], o.b[1] - o.stenen[1]]];
      st.lijst.forEach((s, i) => {
        const doel = { x: gsap.getProperty(s.el, 'x'), y: gsap.getProperty(s.el, 'y') }, tekst = s.el.querySelector('text'), vak = s.el.querySelector('rect'), echt = tekst.textContent, goud = vak.getAttribute('fill');
        const t0 = t00 + i * .045, d = (.5 + Math.random() * .12) * traag;
        vak.setAttribute('fill', '#fff'); s.el.firstChild.setAttribute('opacity', 1);
        tl.fromTo(s.el, { x: bron[s.w][0], y: bron[s.w][1], scale: .3, rotation: ANI.rnd(-540, 540), opacity: 0 },
          { x: doel.x, scale: gsap.getProperty(s.el, 'scaleX') || 1, rotation: 0, opacity: 1, duration: d, ease: 'power2.out', onUpdate() { if (this.progress() < .8 && e.soort !== 'klap') tekst.textContent = 1 + (Math.random() * 6 | 0); else tekst.textContent = echt; } }, t0)
          .to(s.el, { y: doel.y, duration: d, ease: 'bounce.out' }, t0)
          .call(() => { tekst.textContent = echt; const P = SC.sch([o.stenen[0] + doel.x, o.stenen[1] + doel.y + 16]); ANI.stof(P.x, P.y, 2, null, 2 * SC.sc()); }, null, t0 + d * .45);
        /* de uitslag: raak springt op, mis dooft */
        const t1 = t00 + (.72 + st.lijst.length * .045) * traag, q = s.el.querySelector('.st-ster');
        if (q) tl.to(q, { scale: 1, duration: .22, ease: 'back.out(3)' }, t1 + i * .03);
        if (s.raak) tl.call(() => { vak.setAttribute('fill', goud); const P = SC.sch([o.stenen[0] + doel.x, o.stenen[1] + doel.y]); ANI.burst(P.x, P.y, 8, K.goud, 3 * SC.sc(), { soort: 'gloed', s: 5 * SC.sc(), life: .5 }); }, null, t1 + i * .03)
          .to(s.el, { y: doel.y - 12, duration: .12, ease: 'power2.out', yoyo: true, repeat: 1 }, t1 + i * .03);
        else if (e.soort !== 'klap') tl.to(s.el.firstChild, { opacity: .45, duration: .25 }, t1);
      });
      if (laatste) tl.to(ANI.cam, { donker: 0, duration: .3 }, '>');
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
        if (!s) return { pos: w ? o.b : o.leger }; s.op = true;
        return { pos: [st.o.stenen[0] + gsap.getProperty(s.el, 'x'), st.o.stenen[1] + gsap.getProperty(s.el, 'y')], s };
      };
      const snel = kort(e.p, e.v);
      let nA = e.nA0, nV = e.nV0, t = 0;
      const klappen = [];
      for (let i = 0; i < Math.max(e.dA, e.dV); i++) { if (i < e.dV) klappen.push(0); if (i < e.dA) klappen.push(1); }
      const stap = snel ? .05 : klappen.length >= 3 ? .1 : .22; /* drie of meer: een roffel (g-reeks) */
      klappen.forEach((w, i) => {
        const doel = w ? o.leger : o.b, kl = w ? [BORD.kleur(e.v), '#fff'] : [BORD.kleur(e.p), '#fff'], kracht = 1 + Math.min(i, 5) * .12;
        const bron = van(w), plek = [doel[0] + ((i * 37) % 50 - 25), doel[1] + ((i * 23) % 26 - 6)];
        const raak = () => {
          SC.klap(plek, '#ffd84a', 34 * kracht); SC.val(w ? e.p : e.v, plek, w ? -1 : 1); ANI.schud(BORD.kaart(), (snel ? 1.5 : 3) + i * 1.2, 220);
          if (w) { nA--; const g = e.ctx.zetLeger(e.van, e.naar, e.p, nA); if (g) gsap.from(g, { scale: 1.3, duration: .2, transformOrigin: '50% 50%' }); }
          else { nV--; e.ctx.tel(e.naar, nV, '#c2281a'); }
          if (i === klappen.length - 1 && klappen.length > 1 && !snel) ANI.hitstop(70);
        };
        if (bron.s && !snel) { /* de rake steen vliegt zelf weg en slaat één stuk om */
          const el = bron.s.el, q = el.querySelector('.st-ster');
          tl.call(() => { if (q) gsap.to(q, { opacity: 0, duration: .1 }); }, null, t)
            .to(el, { x: plek[0] - st.o.stenen[0], y: plek[1] - st.o.stenen[1], rotation: 200, scale: .7, duration: .24, ease: 'power2.in' }, t)
            .call(() => { gsap.set(el, { opacity: 0 }); raak(); }, null, t + .24);
        } else tl.add(SC.schot(bron.pos, plek, kl, { duur: .2, raak }), t);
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
      const land = () => {
        e.ctx.tel(e.f, e.n);
        const P = SC.sch(b), s = SC.sc(), o = { t: 0 };
        ANI.stof(P.x, P.y + 14 * s, 8, null, 4 * s);
        if (e.strijd) { const l = ANI.laag(() => ANI.schokgolf(P.x, P.y, o.t * 150 * s, 10 * s, 1 - o.t, .6, kl)); gsap.to(o, { t: 1, duration: .6, ease: 'power2.out', onComplete: () => ANI.weg(l) }); ANI.schud(BORD.kaart(), 5, 260); }
      };
      if (e.strijd && e.uit != null) {
        const o = e.ctx.opstelling(e.uit, e.f);
        tl.call(() => e.ctx.zetLeger(e.uit, e.f, 0, 0)).add(SC.sprong(e.ctx.legerHtml(e.n, e.naar), o.leger, b, { duur: .38, van: 1, hoog: 60, land }));
      } else tl.call(land, null, e.samen ? .4 : 0);
      /* de vlag ploft neer en is de bovenste laag (Q); daarna is het bord weer gewoon het bord */
      if (e.strijd && e.naar >= 0) tl.call(() => {
        const vl = SC.vlag(e.naar, [b[0] + 34, b[1] + 6], 1.15); if (!vl) return; e.ctx.tmp(vl);
        gsap.timeline().fromTo(vl, { y: b[1] - 70, opacity: 0 }, { y: b[1] + 6, opacity: 1, duration: .2, ease: 'power3.in' }).call(() => SC.wolkjes([b[0] + 34, b[1] + 8], 5, '#f0e4c4', .8)).to(vl, { opacity: 0, duration: .3, delay: 1.1, onComplete: () => vl.remove() });
      }, null, '>');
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

  /* negeer: een kaart schuift als schild voor je leger en de treffers slaan erop stuk (g-negeren) */
  ANI.scene('negeer', { titel: 'Een worp negeren', code: 'g-negeren', versies: {
    A(e) {
      const tl = gsap.timeline(), o = e.ctx.opstelling(e.van, e.naar), eigen = e.w ? o.b : o.leger, st = e.ctx.strijd.stenen;
      const plek = [eigen[0] + (o.m[0] - eigen[0]) * .45, eigen[1] + (o.m[1] - eigen[1]) * .45];
      const g = BORD.maak(`<g transform="scale(.42)">${SC.kaartSvg(e.c).replace('<svg class="ani-k"', '<svg x="-78" y="-130" width="156" height="262"')}</g>`, plek[0], plek[1]); if (!g) return tl;
      e.ctx.tmp(g);
      tl.fromTo(g, { y: plek[1] + 90, opacity: 0, rotation: -18, transformOrigin: '50% 50%' }, { y: plek[1], opacity: 1, rotation: 0, duration: .22, ease: 'back.out(2)' });
      const raak = st ? st.lijst.filter(s => s.w !== e.w && (s.raak || s.d >= (e.ctx.N && e.ctx.N.g && e.ctx.N.g.vanaf ? e.ctx.N.g.vanaf[s.w] : REGELS.raak))) : [];
      raak.forEach((s, i) => {
        tl.to(s.el, { x: plek[0] - st.o.stenen[0], y: plek[1] - st.o.stenen[1], rotation: 200, scale: .7, duration: .2, ease: 'power2.in' }, .25 + i * .12)
          .call(() => { gsap.set(s.el, { opacity: 0 }); SC.klap(plek, '#fff', 30); ANI.schud(BORD.kaart(), 3, 160); gsap.fromTo(g, { scale: 1.12 }, { scale: 1, duration: .15 }); }, null, .45 + i * .12);
      });
      tl.to(g, { y: plek[1] - 16, duration: .12, yoyo: true, repeat: 1 }, '>+.1').to(g, { opacity: 0, duration: .22, onComplete: () => g.remove() }, '>+.2');
      return tl;
    } } });

  /* terug: de aanvallers stappen terug naar waar ze vandaan kwamen */
  ANI.scene('terug', { titel: 'Terugtrekken', code: 'g-terug', versies: {
    A(e) {
      const tl = gsap.timeline(), o = e.ctx.opstelling(e.van, e.naar), k = max(e.n, 5);
      tl.call(() => { e.ctx.zetLeger(e.van, e.naar, e.p, e.blijft); SC.wolkjes(o.leger, 7, '#f0e4c4', 1); });
      for (let i = 0; i < k; i++) tl.add(SC.sprong(BORD.soldaat(e.p), o.leger, o.a, { duur: .36 }), i * .07);
      tl.call(() => { if (e.n0 != null) e.ctx.tel(e.van, e.n0 + e.n); });
      return tl;
    } } });
})();
