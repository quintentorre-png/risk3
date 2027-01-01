/* HULPTROEPEN · het gevecht gaat door, maar het leger verandert: De Genade zet er legers bij, of de aanvaller liep weg en komt terug bij de grens.
   Op het slagveld telt het getal mee en komen er stukken bij; op het bord vallen ze naast de andere neer. */
(() => {
  const groot = e => SLAGVELD.kijkt(e.p, e.v);
  ANI.scene('versterk', { titel: 'De Genade: legers erbij in een gevecht', code: 'g-erbij', versies: {
    A(e) {
      const tl = gsap.timeline(), o = e.ctx.opstelling(e.van, e.naar), eind = e.n0 + e.n;
      tl.call(() => { if (e.w) e.ctx.tel(e.naar, eind, 'val'); else e.ctx.zetLeger(e.van, e.naar, e.p, eind); if (groot(e)) SLAGVELD.tel(e.w, eind); });
      if (!groot(e)) tl.add(SC.zweef('+' + e.n, e.w ? o.b : o.leger, '#bff0a8'), .05);
      return tl.to({}, { duration: .5 });
    } } });
  ANI.scene('hervat', { titel: 'Het aanvalsleger komt terug bij de grens', code: 'g-hervat', versies: {
    A(e) {
      const tl = gsap.timeline();
      tl.call(() => { e.ctx.neem(e.van, e.n); e.ctx.zetLeger(e.van, e.naar, e.p, e.n); BORD.spot([e.van, e.naar]); });
      return tl.to({}, { duration: .35 });
    } } });
})();
