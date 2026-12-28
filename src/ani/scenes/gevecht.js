/* Gevecht: aanval, worp, doden, mis, terug, verover, afgeslagen */
(() => {
  const K = ANI.KL;
  /* vechten twee anderen en raakt het jou niet, dan speelt het kort (g-kort) */
  const balk = (p, v) => typeof SLAGVELD !== 'undefined' && SLAGVELD.kijkt(p, v);   // dan staan de stenen groot in de balk eronder
  const kort = (p, v) => typeof mens === 'function' && typeof S !== 'undefined' && S && S.mens.length > 0 && !balk(p, v) && !mens(p) && !(v >= 0 && mens(v));

  /* aanval, de stormloop (Q 28-12): iedereen rent tegelijk, knalt tegen de verdediger en valt terug tot vlak voor de grens. Daar blijft het aanvalsleger staan */
  const STORM = .72 / LEGER.GANG, TERUG = .36 / LEGER.GANG;
  const storm = (e, o) => {
    const wie = e.ctx.neem(e.van, e.n), L = e.ctx.zetLeger(e.van, e.naar, e.p, e.n); if (!L) return; L.volg = true;
    const D = LEGER.D, botst = [o.b[0] - o.u[0] * 52, o.b[1] - o.u[1] * 52];
    L.elk((q, i, tw) => {
      const van = (wie[i] || { van: o.a }).van, A = [van[0] - o.leger[0] - q.s.x, van[1] - o.leger[1] - q.s.y], B = [botst[0] - o.leger[0] - q.s.x * .55, botst[1] - o.leger[1] - q.s.y * .5], GX = o.leger[0] + q.s.x, GY = o.leger[1] + q.s.y, W = L.route(q, [GX + A[0], GY + A[1]], OMWEG.opzij([GX + B[0], GY + B[1]])), w = i * Math.min(.05, .2 / L.st.length), u = { t: 0 }, v = { t: 0 }, kijk = q.ruiter && B[0] < A[0] - 20 ? -1 : 1, hop = Math.max(3, Math.round(W.lang / 45)); [B[0], B[1]] = [W.op(1)[0] - GX, W.op(1)[1] - GY]; let stof = 0;
      Object.assign(q.s, { dx: A[0], dy: A[1] });
      tw(u, { t: 1, duration: D(STORM - w), delay: D(w), ease: 'power2.in', onUpdate: () => { const t = u.t, b = t < 1 ? Math.abs(Math.sin(t * hop * Math.PI)) : 0; const [x, y] = W.op(t); Object.assign(q.s, { dx: x - GX, dy: y - GY, z: b * 8, r: Math.sign(o.u[0] || 1) * .16 * Math.min(1, t * 6), sx: kijk }); if (Math.floor(t * hop) > stof && L.st.length < 7) { stof++; L.stof([L.abs(q)[0], L.abs(q)[1] + 4], 2, .4); } } });
      L.straks(D(STORM + .02), () => { q.dekt = null; }); L.straks(D(STORM + .02), () => tw(v, { t: 1, duration: D(TERUG), ease: 'power2.out', onUpdate: () => { const t = v.t, h = Math.sin(t * Math.PI); Object.assign(q.s, { dx: B[0] * (1 - t), dy: B[1] * (1 - t), z: h * 26, r: -Math.sign(o.u[0] || 1) * .2 * h, sx: t > .95 ? 1 : kijk }); }, onComplete: () => { Object.assign(q.s, { dx: 0, dy: 0, z: 0, r: 0, sx: 1 }); L.geland(q); } }));
    });
    L.straks(D(STORM), () => { const P = SC.sch([o.b[0] - o.u[0] * 26, o.b[1] - o.u[1] * 26 - 10]); ANI.stof(P.x, P.y, 12, null, 5 * SC.sc()); SC.klap([o.b[0] - o.u[0] * 28, o.b[1] - o.u[1] * 28 - 22], '#ffd84a', 30); ANI.schud(BORD.kaart(), kort(e.p, e.v) ? 2 : 6, 260); LEGER.schrik(document.getElementById('w-leger-' + e.naar), o.u); });
  };
  ANI.scene('aanval', { titel: 'Aanval begint', code: 'g-aankondigen', versies: {
    A(e) {
      const tl = gsap.timeline(), o = e.ctx.opstelling(e.van, e.naar);
      /* een heel gevecht (g-heel): de kaart zoomt in op de grens en de rest wordt donker. Niet bij een gevecht tussen anderen (g-kort). */
      /* het doel licht één keer rood op */
      const licht = t => { const r = SC.rand(e.naar, '#c8321f', 12); if (r) tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: .15, yoyo: true, repeat: 1, repeatDelay: .3, onComplete: () => SC.wegMet(r) }, t); };
      if (balk(e.p, e.v)) { /* beide legers springen van het bord naar voren (SLAGVELD). Stond het aanvalsleger al bij de grens, dan begint het daar */
        const zet = () => { e.ctx.neem(e.van, e.n); e.ctx.zetLeger(e.van, e.naar, e.p, e.n); }; if (e.klaar) zet(); else licht(0); const t = e.klaar ? 0 : .22;
        tl.call(() => { BORD.spot([e.van, e.naar]); if (!e.klaar) zet(); SLAGVELD.begin(e); }, null, t).to({}, { duration: 1.17 }, t);
        return e.heer ? tl.add(SLAGVELD.boos(0)) : tl;
      }
      /* met De Heer worden ze eerst boos, en dan stormen ze */
      const heer = e.heer && !kort(e.p, e.v) ? .9 : 0; if (heer) tl.add(BOOS.tl(e.ctx.los(e.van), heer), 0);
      if (!kort(e.p, e.v)) { tl.add(BORD.cam(o.m[0], o.m[1], 2.1, .6), 0).call(() => BORD.spot([e.van, e.naar]), null, .1); }
      tl.call(() => { storm(e, o); if (e.heer) { BOOS.kleed(e.ctx.los(e.van), 0); BOOS.kleed(e.ctx.strijd.l, 1); } }, null, heer).to({}, { duration: STORM + TERUG + .04 }, heer);
      licht(heer + .25);
      return tl.to({}, { duration: .1 });
    } } });

  /* worp: elke steen tolt vanaf zijn eigen kant het bord op; wat raak is springt op en wordt goud */
  ANI.scene('worp', { titel: 'Dobbelstenen', code: 'g-dobbel', versies: {
    A(e) {
      if (balk(e.g.p, e.g.v)) return SLAGVELD.worp(e);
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
      /* het bord tekende misschien al de stand van na de klap: dan stond wie sneuvelt er niet meer bij en zag je niemand weggaan */
      if (e.ctx.strijd.l && e.ctx.strijd.l.doel !== e.nA0) { e.ctx.zetLeger(e.van, e.naar, e.p, e.nA0); if (e.ctx.N.g && e.ctx.N.g.heer & 1) BOOS.kleed(e.ctx.strijd.l, 1); }
      const van = w => { /* waar komt de klap vandaan: een rake steen van die kant, anders het leger zelf */
        const l = st ? st.lijst.filter(s => s.w === w && s.raak && !s.op) : []; const s = l[0];
        if (!s) return { pos: w ? o.b : o.leger }; s.op = true;
        return { pos: [st.o.stenen[0] + gsap.getProperty(s.el, 'x'), st.o.stenen[1] + gsap.getProperty(s.el, 'y')], s };
      };
      const snel = kort(e.p, e.v), groot = balk(e.p, e.v);
      let nA = e.nA0, nV = e.nV0, t = 0;
      const klappen = [];
      for (let i = 0; i < Math.max(e.dA, e.dV); i++) { if (i < e.dV) klappen.push(0); if (i < e.dA) klappen.push(1); }
      const stap = snel ? .05 : groot ? .24 : klappen.length >= 3 ? .1 : .22; /* drie of meer: een roffel (g-reeks) */
      klappen.forEach((w, i) => {
        const doel = w ? o.leger : o.b, kl = w ? [BORD.kleur(e.v), '#fff'] : [BORD.kleur(e.p), '#fff'], kracht = 1 + Math.min(i, 5) * .12;
        const bron = van(w), plek = [doel[0] + ((i * 37) % 50 - 25), doel[1] + ((i * 23) % 26 - 6)];
        const raak = () => {
          if (groot) SLAGVELD.tel(w ? 0 : 1, w ? nA - 1 : nV - 1, true); else SC.klap(plek, '#ffd84a', 34 * kracht); ANI.schud(BORD.kaart(), (snel ? 1.5 : 3) + i * 1.2, 220);
          if (w) { nA--; e.ctx.slaLeger(nA, 'val', o.b); } /* wie geraakt is valt om, de rest sluit aan */
          else { nV--; e.ctx.tel(e.naar, nV, 'dood', o.leger); }
          if (i === klappen.length - 1 && klappen.length > 1 && !snel) ANI.hitstop(70);
        };
        if (bron.s && !snel) { /* de rake steen vliegt zelf weg en slaat één stuk om */
          const el = bron.s.el, q = el.querySelector('.st-ster');
          tl.call(() => { if (q) gsap.to(q, { opacity: 0, duration: .1 }); }, null, t)
            .to(el, { x: plek[0] - st.o.stenen[0], y: plek[1] - st.o.stenen[1], rotation: 200, scale: .7, duration: .24, ease: 'power2.in' }, t)
            .call(() => { gsap.set(el, { opacity: 0 }); raak(); }, null, t + .24);
        } else if (groot) { /* op het slagveld stormen ze op elkaar af */
          tl.call(() => SLAGVELD.tref(w), null, t).call(raak, null, t + .26);
        } else tl.add(SC.schot(bron.pos, plek, kl, { duur: .2, raak }), t);
        t += stap;
      });
      if (e.dV && !groot) tl.add(SC.zweef('−' + e.dV, o.b, '#ff9079'), t + .1);
      if (e.dA && !groot) tl.add(SC.zweef('−' + e.dA, o.leger, '#ff9079'), t + .1);
      return groot ? tl.to({}, { duration: .6 }) : tl;
    } } });

  ANI.scene('mis', { titel: 'Niemand raak', versies: { A(e) { const o = e.ctx.opstelling(e.van, e.naar); return SC.zweef('mis', o.m, '#d3dedb', { maat: 34, duur: .6 }); } } });

  /* verover: het aanvalsleger springt de grens over, de poppetjes juichen, en de nieuwe kleur loopt één keer langs de rand */
  ANI.scene('verover', { titel: 'Gebied veroverd', code: 'g-verover', versies: {
    A(e) {
      const tl = gsap.timeline(), kl = BORD.kleur(e.naar), b = BORD.plek(e.f);
      const land = () => {
        if (e.samen && !e.strijd) return; /* na het lopen: elk stuk landt zelf al */
        const P = SC.sch(b), s = SC.sc(), o = { t: 0 };
        ANI.stof(P.x, P.y + 14 * s, 8, null, 4 * s);
        if (e.strijd) { const l = ANI.laag(() => ANI.schokgolf(P.x, P.y, o.t * 150 * s, 10 * s, 1 - o.t, .6, kl)); gsap.to(o, { t: 1, duration: .6, ease: 'power2.out', onComplete: () => ANI.weg(l) }); ANI.schud(BORD.kaart(), 5, 260); }
      };
      if (e.strijd && e.uit != null) {
        if (balk(e.naar, e.van)) tl.add(SLAGVELD.slot('Veroverd', e.naar, [e.f, null])).call(() => BORD.spot(null));
        const t0 = tl.duration();
        const o = e.ctx.opstelling(e.uit, e.f);
        /* de laatste verdedigers vallen om, en dan stapt het aanvalsleger zelf de grens over tot precies op zijn nieuwe plek */
        const w = t0 + (e.ctx.O.a[e.f] > 0 ? .5 : 0), NEEM = .5 / LEGER.GANG;
        tl.call(() => e.ctx.tel(e.f, 0, 'dood'), null, t0).call(() => {
          const L = e.ctx.strijd.l, D = LEGER.D; if (!L) return;
          /* elk stuk loopt naar zijn eigen plek in het nieuwe gebied, om gebouwen heen */
          const P = WERELD.rij(WERELD.stuks(e.n), e.f).slice(), los = [P.filter(p => !p.ruiter), P.filter(p => p.ruiter)];
          L.elk((q, i, tw) => { const p = los[q.ruiter].shift(); if (!p) return; const u = { t: 0 }, m = q.s.m, G = [o.leger[0], o.leger[1]], W = L.route(q, [G[0] + q.s.x, G[1] + q.s.y], [b[0] + p.x, b[1] + p.y]);
            tw(u, { t: 1, duration: D(NEEM), ease: 'sine.inOut', onUpdate: () => { const h = u.t < 1 ? Math.abs(Math.sin(u.t * 4 * Math.PI)) : 0, [x, y] = W.op(u.t); Object.assign(q.s, { x: x - G[0], y: y - G[1], m: m + (p.m - m) * u.t, z: h * 5, r: (Math.floor(u.t * 4) % 2 ? .15 : -.15) * h }); } }); });
          const sch = WERELD.schildPlek(P); gsap.to(L.schild, { x: b[0] + sch[0] - o.leger[0], y: b[1] + sch[1] - o.leger[1], duration: D(NEEM), ease: 'sine.inOut' });
        }, null, w).call(() => { e.ctx.zetLeger(e.uit, e.f, 0, 0); e.ctx.tel(e.f, e.n, 'stil'); land(); }, null, w + NEEM + .04);
      } else tl.call(land, null, e.samen ? .4 : 0);
      const r = SC.rand(e.f, kl, 13), juich = e.strijd && e.naar >= 0, t1 = tl.duration();
      /* jouw poppetjes staan er en juichen: om de beurt twee sprongen (st-verover-2a, goedgekeurd door Q 28-12 19:08 UTC; de vlag is weg) */
      if (juich) tl.call(() => { BORD.spot(null); /* het hele bord weer licht */ const L = e.ctx.los(e.f); if (!L) return; const v = Math.min(.1, .4 / L.st.length);
        for (let k = 0; k < 2; k++) L.elk((q, i, tw) => tw(q.s, { z: q.ruiter ? 18 : 26, duration: .22, delay: .1 + k * .75 + i * v, yoyo: true, repeat: 1, ease: 'power1.out', onComplete: () => L.geland(q) })); }, null, t1).to({}, { duration: 1.75 }, t1);
      if (r) tl.fromTo(r, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: juich ? 1.2 : .55, ease: 'power1.inOut' }, juich ? t1 : '>-0.05').to(r, { opacity: 0, duration: .35, onComplete: () => SC.wegMet(r) });
      return tl;
    } } });

  /* afgeslagen: het laatste aanvalsleger valt, het gebied staat nog */
  ANI.scene('afgeslagen', { titel: 'Aanval afgeslagen', versies: {
    A(e) {
      const tl = gsap.timeline(), o = e.ctx.opstelling(e.uit, e.f); if (balk(e.p, e.v)) tl.add(SLAGVELD.slot('Afgeslagen', e.v, [null, e.f])).call(() => BORD.spot(null));
      const t0 = tl.duration();
      tl.call(() => { e.ctx.slaLeger(0); e.ctx.tel(e.f, e.n, 'dood'); }, null, t0).call(() => e.ctx.zetLeger(e.uit, e.f, 0, 0), null, t0 + 1);
      const r = SC.rand(e.f, '#fff', 12); if (r) tl.fromTo(r, { opacity: 1 }, { opacity: 0, duration: .6, onComplete: () => SC.wegMet(r) }, t0);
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
      const tl = gsap.timeline(); if (!e.blijft && balk(e.p, e.ctx.O.o[e.naar])) tl.add(SLAGVELD.uit([e.van, e.naar])).call(() => BORD.spot(null));
      tl.call(() => { const wie = e.ctx.slaLeger(e.blijft, 'weg'); e.ctx.erbij(e.van, wie, 'loop'); if (!e.blijft) e.ctx.zetLeger(e.van, e.naar, 0, 0); });
      return tl.to({}, { duration: 1 });
    } } });
})();
