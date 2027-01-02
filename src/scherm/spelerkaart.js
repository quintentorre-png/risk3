/* SPELERKAART · de kaart van een speler: portret (speler-kaart-1 in het animatielab, goedgekeurd door Q 28-12 21:35 UTC)
   Een grote tarotkaart in de kleur van de speler: het bewegende portret, de naam, de zegels en vier getallen. Bij elk getal staat wat er echt
   op het bord staat: zijn poppetje, een stuk van zijn land, de schuur en de manadruppel. Zijn sterke kaarten steken achter de kaart uit.
   Wanneer hij komt en gaat regelt uitleg.js; hier staat hoe hij eruitziet, waar hij ligt en hoe hij uit de hoek omdraait. */
const SPELERKAART = (() => {
  const B = 380, H = 664;
  /* de oude telefoonindeling (bord en kaarten boven elkaar) houdt het kleine kaartje uit uitlegkaart.js, met de deals erin */
  const past = () => !document.body.classList.contains('half');
  const naam = p => document.querySelector(`.z-speler[data-p="${p}"] .z-naam`) || document.querySelector(`.z-speler[data-p="${p}"]`);
  const veilig = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const links = p => { const e = naam(p); return !e || e.getBoundingClientRect().left < innerWidth / 2; };

  /* een stuk van het echte bord dat van deze speler is, uitgeknipt als karton */
  const land = p => {
    const vak = f => document.querySelector(`#kaart path[data-i="${f}"]`), mijn = van(S, p).filter(vak); if (!mijn.length || !WERELD.bordBeeld) return '';
    const doos = f => vak(f).getBBox(), vorm = f => { const b = doos(f); return Math.abs(b.width / b.height - 1.1) + ('MC'.includes(T[f].t) ? 9 : 0); }, f = mijn.map(f => [vorm(f), f]).sort((a, b) => a[0] - b[0])[0][1];
    const g = doos(f), r = 26, d = T[f].d, V = WERELD_VELD[f].lijn || d, lijn = (kleur, dik, extra = '') => `<path d="${V}" fill="${kleur}" stroke="#18121e" stroke-width="${dik}" stroke-linejoin="round" ${extra}/>`;
    return `<svg width="108" height="${Math.min(96, 108 * (g.height + 2 * r) / (g.width + 2 * r)).toFixed(0)}" viewBox="${g.x - r} ${g.y - r} ${g.width + 2 * r} ${g.height + 2 * r}" aria-hidden="true"><clipPath id="xs-knip"><path d="${d}"/></clipPath>${lijn('#8f7c5c', 20, 'transform="translate(0 15)"')}${lijn('#18121e', 20)}<g clip-path="url(#xs-knip)">${WERELD.bordBeeld()}${WERELD.HOOG}</g><path d="${V}" fill="none" stroke="${PC[p]}" stroke-width="13" stroke-linejoin="round"/></svg>`;
  };

  const html = p => {
    const l = van(S, p), legers = l.reduce((a, f) => a + S.a[f], 0), zegels = S.gehaald[p], n = PN[p].toUpperCase();
    const cel = (b, n, t, plus = '') => `<div><div class="ding">${b}</div><b data-n="${n}" data-plus="${plus}">${plus}${n}</b><small>${t}</small></div>`, ding = (src, stijl) => `<img src="assets/${src}.webp" alt="" style="${stijl}">`;
    return `<div class="xs ${links(p) ? 'links' : 'rechts'}" style="--k:${PC[p]}"><div class="xs-maat">${S.up[p].map((c, i) => `<img class="sterk" style="top:${40 + i * Math.min(70, 280 / S.up[p].length)}px" src="${SC.heelPad(c, true, p)}" alt="Sterk: ${naamVan(S, p, c)}">`).join('')}<div class="til kt-lijf">${KAARTDRAAI.rand}<div class="kant rug"><img src="assets/kaart/rug/${p}.webp" alt=""></div><div class="kant voor"><div class="vel"><div class="raam">${KIJKDOOS.doek('speler' + p, p * 7)}</div>${S.pas[p] && S.rd ? '<div class="gepast">Heeft gepast</div>' : ''}${factieVan(S, p) ? `<div class="factie">${factieVan(S, p).naam}${isPact(S, p) ? `<small>volgende contract: ${[0, 1, 2].map(k => CONTRACT.woord(k, CONTRACT.loon(p, k))).join(', ')}</small>` : ''}</div>` : ''}<div class="naamband" style="font-size:${Math.min(52, 52 * 9 / Math.max(9, n.length)).toFixed(0)}px">${/^[A-Z ]+$/.test(n) ? HUIS.woord(n) : veilig(n)}</div><div class="rij">`
      + cel(ding('stuk/leger' + p, 'height:102px;margin-bottom:-9px'), legers, legers === 1 ? 'leger' : 'legers') + cel(land(p), l.length, l.length === 1 ? 'gebied' : 'gebieden')
      + cel(ding('stad/boerderij', 'width:124px;margin-bottom:-13px'), legerPlus(S, p), 'legers<br>per ronde', '+') + cel(ding('kaart/arcana/c1', 'height:96px;border-radius:5px'), manaPlus(S, p), 'arcana<br>per ronde', '+')
      + `</div></div><div class="zeg">${zegels.map(k => `<img src="${SCHETSLAAG.zegelUrl(k)}" alt="Missie ${MISSIE[k].naam}">`).join('')}</div></div></div></div></div>`;
  };

  /* naast zijn eigen hoek, en altijd helemaal in beeld */
  const leg = (el, p) => {
    const e = naam(p), r = e ? e.getBoundingClientRect() : { left: innerWidth / 2, right: innerWidth / 2, top: 0 }, s = innerHeight / 900, u = Math.min(s * 1.06, innerWidth / 1100 * 1.06, (innerHeight - 16) / H), w = B * u, h = H * u, x = links(p) ? r.right + 26 * s : r.left - 26 * s - w;
    el.style.setProperty('--u', u.toFixed(3)); el.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px'; el.style.top = Math.max(8, Math.min(r.top, innerHeight - h - 8)) + 'px';
  };

  /* hij komt uit de kleine kaart in de hoek en draait om; dan vallen de dingen erop en tellen de getallen op */
  const kom = (el, p) => {
    const k = el.querySelector('.xs'), e = naam(p); if (!k || !e || !ANI.aan() || ANI.RM) return;
    const a = e.getBoundingClientRect(), b = k.getBoundingClientRect(), til = k.querySelector('.til'), l = links(p), tl = gsap.timeline();
    tl.from(k, { x: a.left - b.left, y: a.top - b.top, scale: a.width / b.width, duration: .5, ease: 'power3.out', clearProps: 'transform' }, 0).fromTo(til, { rotationY: 180 }, { rotationY: 0, duration: .52, ease: 'power2.out' }, .06)
      .from(k.querySelectorAll('.ding'), { scaleY: 0, y: -26, duration: .34, stagger: .08, ease: 'back.out(2)' }, .38);
    const st = k.querySelectorAll('.sterk'), zg = k.querySelectorAll('.zeg img'); if (st.length) tl.from(st, { x: l ? -110 : 110, duration: .35, stagger: .08, ease: 'back.out(1.5)' }, .5); if (zg.length) tl.from(zg, { scale: 2.1, y: -60, opacity: 0, rotation: -25, duration: .26, stagger: .12, ease: 'power3.in' }, .5);
    k.querySelectorAll('.rij b').forEach((b, i) => { const o = { n: 0 }, zet = () => { b.textContent = b.dataset.plus + Math.round(o.n); }; zet(); tl.to(o, { n: +b.dataset.n, duration: .5, ease: 'power1.out', onUpdate: zet }, .45 + i * .08); });
  };
  return { past, html, leg, kom };
})();
