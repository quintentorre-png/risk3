/* POPPEN · de kartonnen poppetjes doen af en toe iets uit zichzelf (Q, 28-12 18:44 UTC: "de poppetjes van karton zijn je acteurs").
   Dit zijn achtergronddingen: het spel wacht er nooit op en de camera beweegt niet. Q keurde ze een voor een goed in het animatielab.
   Hier staat wanneer iets speelt en hoe een los poppetje beweegt. De stukjes zelf staan in poppen-stukjes.js.
   Hoe het werkt: de echte stukken van een leger gaan even uit beeld en losse poppetjes nemen hun plek in. Verandert er iets aan dat leger,
   dan houdt het stukje meteen op en staat het echte leger er weer. De stand verandert hier nooit.
   rust(f)          iets kleins bij gebied f als er niets gebeurt (geroepen door RUST). Geeft true als er iets begint
   gebeurt(ev, N)   de regie vertelt wat er gebeurd is: een deal, verraad, een leger dat vertrekt, een aanval op een vesting
   doe(naam, f, b)  speel een stukje, voor het lab */
const POPPEN = (() => {
  const SNEL = 1.15 /* Q, 28-12 18:58 UTC */, STUKJE = {}; let nu = null;
  const to = (o, v) => gsap.to(o, v).timeScale(SNEL), slaap = ms => new Promise(k => gsap.delayedCall(ms / 1000 / SNEL, k));

  /* ---------- een los poppetje: r = ruiter, m = maat. Stijf karton: het waggelt, kantelt, draait plat om en springt, het rekt niet ---------- */
  const pop = (sp, p, q, r = 0) => {
    const g = DIEPTE.maak(`<g class="w-stuk">${WERELD.stuk(r, p)}</g>`, q.laag ?? q.y), el = g.firstChild, o = { x: q.x, y: q.y, m: q.m || 1, a: 1, z: 0, r: 0, sx: 1, sy: 1, t: 0 };
    const zet = () => { g.setAttribute('transform', `translate(${o.x.toFixed(2)} ${o.y.toFixed(2)}) scale(${o.m.toFixed(3)})`); g.setAttribute('opacity', o.a); /* hij blijft in de laag van zijn leger, en loopt hij weg dan telt waar zijn voet staat; op = vast op die diepte, als hij ergens op klimt */ DIEPTE.zet(g, o.op ?? DIEPTE.poppetje(o.x, o.y, Math.hypot(o.x - q.x, o.y - q.y) < 4 ? q.laag : undefined), o.op == null ? [o.x, o.y] : null); LEGER.pas(el, { z: o.z, r: o.r + (o.t ? Math.sin(gsap.ticker.time * 38 + q.x) * o.t : 0), sx: o.sx, sy: o.sy }, r); };
    const vrij = new Set(), los = u => { vrij.add(u); return u; }, tik = () => zet(); g.removeAttribute('style'); gsap.ticker.add(tik); zet();
    sp.ruim.push(() => { gsap.ticker.remove(tik); gsap.killTweensOf(o); vrij.forEach(u => gsap.killTweensOf(u)); g.remove(); });
    const A = { g, o, thuis: [q.x, q.y],
      naar: (v, duration, ease = 'sine.inOut', delay = 0) => to(o, { ...v, duration, ease, delay }),
      /* waggelend lopen, om gebouwen heen; hij kijkt waar hij heen gaat, tenzij kijk iets anders zegt */
      loop: (x2, y2, delay = 0, kijk) => { const W = OMWEG.pad([o.x, o.y], [x2, y2]), d = Math.max(.6, W.lang / 105), n = Math.max(3, Math.round(W.lang / 26)), u = los({ u: 0 }), k = kijk || (x2 < o.x - 8 ? -1 : 1); if (k !== Math.sign(o.sx)) to(o, { sx: k, duration: .22, delay });
        return to(u, { u: 1, duration: d, delay, ease: 'sine.inOut', onUpdate: () => { const s = u.u * n, b = u.u < 1 ? Math.abs(Math.sin(s * Math.PI)) : 0; [o.x, o.y] = u.u < 1 ? W.op(u.u) : [x2, y2]; o.z = b * 4; o.r = (Math.floor(s) % 2 ? 1 : -1) * .17 * b; } }); },
      thuisloop: (delay = 0) => A.loop(q.x, q.y, delay),
      hop: (h = 16, delay = 0, keer = 1) => to(o, { z: h, duration: .19, delay, yoyo: true, repeat: keer * 2 - 1, ease: 'power1.out' }),
      sprong: (v, hoog, duration = .5) => { const a = { x: o.x, y: o.y, m: o.m }, u = los({ u: 0 }); return to(u, { u: 1, duration, ease: 'sine.inOut', onUpdate: () => { for (const k in a) o[k] = a[k] + ((v[k] ?? a[k]) - a[k]) * u.u; o.z = Math.sin(u.u * Math.PI) * hoog; } }); },
      kijk: (k, delay = 0) => to(o, { sx: k, duration: .26, delay, ease: 'power1.inOut' }),
      knik: (delay = 0, k = .11) => to(o, { keyframes: [{ r: k, duration: .16 }, { r: 0, duration: .2 }], delay }),
      buig: (kant, delay = 0) => to(o, { keyframes: [{ r: .42 * kant, duration: .5 }, { r: .42 * kant, duration: .55 }, { r: 0, duration: .45 }], delay, ease: 'sine.inOut' }),
      /* fel uitvallen naar een kant: zo zie je ruzie */
      hap: (k, delay = 0) => { to(o, { x: o.x + k * 11, r: .24 * k, duration: .085, delay, yoyo: true, repeat: 1, ease: 'power2.out' }); to(o, { z: 6, duration: .085, delay, yoyo: true, repeat: 1 }); } };
    return A;
  };

  /* ---------- een stukje spelen ---------- */
  const echte = f => { const e = document.getElementById('w-leger-' + f); return e ? [...e.querySelectorAll('.w-stuk')] : []; };
  const plekken = f => { const [x, y] = WERELD.legerPlek(f); return WERELD.rij(WERELD.zicht(S.a[f]), f).map(q => ({ x: x + q.x, y: y + q.y, m: q.m, laag: y, ruiter: q.ruiter ? 1 : 0 })); };
  const stil = () => !ANI.aan() || document.body.classList.contains('begint') || ANI.RM || typeof S === 'undefined' || !S || !!S.einde || !document.getElementById('w-dyn') || !!BORD.kaart().closest('[hidden]');
  const vrij = f => !WERELD.isWeg('leger', f) && ui.van !== f && ui.naar !== f && !(S.g && (S.g.van === f || S.g.naar === f));
  /* velden: de legers die meespelen. rest: hoeveel van hun echte stukken blijven staan (alleen bij klimmen) */
  const speel = (naam, velden, o = {}) => {
    if (nu || stil()) return false; const n = velden.map(f => S.a[f]), van = velden.map(f => S.o[f]), sp = { naam, velden, ruim: [], af: false }; nu = sp;
    const goed = o.goed || (() => velden.every((f, i) => S.a[f] === n[i] && S.o[f] === van[i] && vrij(f)));
    const weg = el => { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; };
    /* het bord wordt soms tussendoor opnieuw getekend, dus elk beeld opnieuw kijken wie er uit beeld moet */
    const wacht = () => { if (sp.af) return; if (stil() || !goed()) return klaar(); if (o.rest) { const l = echte(velden[0]); if (l.length > 1) weg(l[l.length - 1]); } else velden.forEach(f => echte(f).forEach(weg)); };
    const klaar = () => { if (sp.af) return; sp.af = true; gsap.ticker.remove(wacht); sp.ruim.forEach(f => f()); velden.forEach(f => echte(f).forEach(e => { e.style.visibility = ''; })); if (nu === sp) nu = null; };
    const [f, b] = velden, A = WERELD.legerPlek(f), B = b === undefined ? null : WERELD.legerPlek(b), P = velden.map(plekken);
    const mee = o.rest ? [P[0].slice(-1)] : P, l = mee.map((q, i) => [...q].sort((a, c) => a.y - c.y).map(s => pop(sp, van[i], s, s.ruiter)));
    const leeft = () => !sp.af, sein = { af: 1 }, pauze = async ms => { await slaap(ms); if (sp.af) throw sein; }, doe = async p => { await Promise.race([p, new Promise(k => sp.ruim.push(k))]); if (sp.af) throw sein; };
    gsap.ticker.add(wacht); wacht();
    STUKJE[naam].speel({ f, b, A, B, kant: B ? (B[0] > A[0] ? 1 : -1) : 1, ik: l[0].sort((p, q) => p.o.x - q.o.x), hij: (l[1] || []).sort((p, q) => p.o.x - q.o.x), pauze, doe, leeft, sp, to, pop: (p, q, r) => pop(sp, p, q, r) })
      .catch(e => { if (e !== sein) console.error(e); }).finally(klaar);
    return true;
  };

  /* ---------- wanneer ---------- */
  const buren = f => T[f].n.filter(b => b !== undefined && S.a[b] > 0 && vrij(b)), kies = l => l[Math.random() * l.length | 0];
  const stuks = f => WERELD.zicht(S.a[f]).length;
  let laatst = -99;
  const rust = f => {
    if (BORDKEUS.aan('een') || nu || stil() || S.g || REGIE.bezig || gsap.globalTimeline.time() - laatst < 14 || !vrij(f)) return false;
    const kan = Object.keys(STUKJE).filter(k => STUKJE[k].rust).map(k => [k, STUKJE[k].rust({ f, n: S.a[f], p: S.o[f], stuks: stuks(f), buren: buren(f) })]).filter(q => q[1]); if (!kan.length) return false;
    const [naam, velden] = kies(kan); if (!speel(naam, velden)) return false; laatst = gsap.globalTimeline.time(); return true;
  };
  /* na een gebeurtenis: zodra de animatie ervan klaar is en de legers weer op hun plek staan. Duurt dat te lang, dan niet meer */
  const straks = (naam, velden, tot = 12) => { const t0 = gsap.globalTimeline.time(), kijk = () => { if (stil() || gsap.globalTimeline.time() - t0 > tot) return; if (REGIE.bezig || !velden.every(vrij) || nu && nu.naam !== naam) { gsap.delayedCall(.15, kijk); return; } if (!nu && velden.every(f => S.a[f] > 0)) speel(naam, velden); }; gsap.delayedCall(.15, kijk); };
  /* twee legers van p en q die naast elkaar staan; liefst bij gebied f, en liefst dicht bij elkaar */
  const samen = (p, q, f) => S.a.flatMap((n, v) => n > 0 && S.o[v] === p ? T[v].n.filter(b => S.o[b] === q && S.a[b] > 0).map(b => { const A = WERELD.legerPlek(v), B = WERELD.legerPlek(b); return [v, b, Math.hypot(A[0] - B[0], (A[1] - B[1]) * 1.6) - (v === f || b === f ? 400 : 0)]; }) : []).filter(l => Math.abs(WERELD.legerPlek(l[0])[0] - WERELD.legerPlek(l[1])[0]) > 60).sort((a, b) => a[2] - b[2])[0];
  let uitgezwaaid = -99;
  const gebeurt = (ev, N) => {
    if (stil()) return;
    for (const e of ev) {
      if ((e.t === 'deal' || e.t === 'verraad') && dealVanMij(e)) { const l = samen(e.van, e.naar, e.f); if (l) straks(e.t === 'deal' ? 'buigen' : 'ruzie', e.t === 'deal' ? l.slice(0, 2) : [l[1], l[0]]); }
      if (e.t === 'loop' && e.van !== e.naar && N.a[e.van] > 0 && N.a[e.van] <= 2 && T[e.van].n.includes(e.naar) && gsap.globalTimeline.time() - uitgezwaaid > 25) { uitgezwaaid = gsap.globalTimeline.time(); straks('afscheid', [e.van, e.naar], 6); }
      if (e.t === 'aanval' && e.naar !== 0 && e.v >= 0 && (N.c[e.naar] || []).includes('vest')) klim(e.naar);
    }
  };
  /* bij een aanval op een vesting klimt er een op de toren. Hij blijft daar zolang er gevochten wordt */
  const klim = f => { if (nu) return; const p = S.o[f]; speel('klimmen', [f], { rest: true, goed: () => S.a[f] > 0 && (S.o[f] === p || REGIE.bezig || !!S.g) && (S.c[f] || []).includes('vest') }); };

  /* ben jij aan de beurt en gebeurt er lang niets, dan wordt een van je poppetjes ongeduldig */
  let bewoog = 0, sleutel = '';
  const wek = () => { bewoog = 0; };
  const klok = () => { gsap.delayedCall(1, klok); if (stil()) return; const v = S.vraag, k = [S.rd, S.beurt, v && v.t, v && v.p].join(); if (k !== sleutel) { sleutel = k; bewoog = 0; }
    if (!v || v.t !== 'beurt' || !S.mens.includes(v.p) || S.g || REGIE.bezig || (S.pol && S.pol.wacht)) { bewoog = 0; return; } if (++bewoog < 25) return;
    const l = S.a.flatMap((n, f) => n > 1 && S.o[f] === v.p && vrij(f) ? [f] : []); if (l.length && speel('ongeduld', [kies(l)])) bewoog = -10; };
  if (typeof addEventListener === 'function') { addEventListener('pointerdown', wek, true); addEventListener('keydown', wek, true); addEventListener('load', () => gsap.delayedCall(4, klok)); }

  /* voor het lab: zoek zelf een plek waar het kan */
  const doe = (naam, f, b) => { if (nu) return false; if (naam === 'klimmen') return speel(naam, [f], { rest: true, goed: () => true }); return speel(naam, b === undefined ? [f] : [f, b]); };
  return { STUKJE, rust, gebeurt, doe, samen, get bezig() { return !!nu; } };
})();
