/* DE MUUR · muren komen uit de grond en zakken er weer in. Het bord tekent de muren zelf (MUUR); hier staat alleen wat er beweegt. */
(() => {
  const DIEP = 104; let nr = 0;
  /* elk stuk zit achter een venster dat bij de grond ophoudt, zodat een muur echt uit de grond komt */
  const maak = (e, m) => MUUR.dingen([m]).flatMap(([z, h]) => { const id = 'muurvenster' + nr++, g = DIEPTE.maak(`<clipPath id="${id}"><rect x="-900" y="-900" width="4400" height="${900 + z + 5}"/></clipPath><g clip-path="url(#${id})"><g class="op">${h.replace(/data-muur="[^"]*"/, '')}</g></g>`, z); if (!g) return []; e.ctx.tmp(g); return [g.querySelector('.op')]; });
  const zak = (g, y) => g.setAttribute('transform', `translate(0 ${y.toFixed(1)})`);
  const stof = m => { for (const l of MUUR.lijnen(m)) { const p = BORD.scherm(l[l.length >> 1]); ANI.stof(p.x, p.y, .8); } };
  ANI.scene('muur-zet', { titel: 'De Vrouw: drie muren komen uit de grond', code: 'k-muur', versies: {
    A(e) {
      const tl = gsap.timeline(), [x, y] = BORD.plek(e.f); tl.call(() => { BORD.cam(x, y, 1.6, .5); }, null, 0);
      e.muren.forEach((m, i) => { const t = .45 + i * .4; maak(e, m).forEach((g, j) => { zak(g, DIEP); const o = { y: DIEP }; tl.to(o, { y: 0, duration: .5, ease: 'back.out(1.2)', onUpdate: () => zak(g, o.y) }, t + (j % 24) * .012); }); tl.call(() => stof(m), null, t + .08); });
      return tl.add(() => {}, 2.4);
    } } });
  ANI.scene('muur-weg', { titel: 'De Vrouw: aan het einde van de ronde zakken de muren weg', code: 'k-muurweg', versies: {
    A(e) {
      const tl = gsap.timeline();
      e.muren.forEach(m => { maak(e, m).forEach((g, j) => { const o = { y: 0 }; tl.to(o, { y: DIEP, duration: .7, ease: 'power2.in', onUpdate: () => zak(g, o.y) }, .15 + (j % 9) * .03); }); tl.call(() => stof(m), null, .5); });
      return tl.add(() => {}, 1.2);
    } } });
})();
