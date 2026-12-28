/* TONEEL · wat er beweegt in een groot gevecht: de stukken, de stenen, de klappen en het stof (Q, 28-12 13:31 UTC: "korrelig", moet mooi zijn op
   een groot scherm). Eén doorzichtig doek over het echte bord. Alles behalve de stukken is lijnwerk dat hier getekend wordt, dus het is op elk
   scherm scherp; de stukken komen uit assets/gevecht/ (tools/mantels.py) en zijn groot genoeg voor een 4K-tv.
   Maten in u (zie groot.css), met (0,0) midden op het scherm, of op een staand scherm midden boven het vak onder het bord.
   Dit bestand weet niets van de regels: slagveld.js zegt wat er moet gebeuren. */
const TONEEL = (() => {
  const INK = '#18121e', BOT = '#f4ead0', GOUD = '#f3c23a', KL = ['#2f86f0', '#e0304a', '#f4c20d', '#8a80a6'], BARB = '#5fae52';
  const kleur = p => p < 0 ? BARB : KL[p], stil = () => ANI.RM || !ANI.aan(), D = s => LEGER.D(s), rnd = ANI.rnd;
  let cv = null, x = null, U = 1, OX = 0, OY = 0, vuil = false, boven = 0, L = null;
  let kant = [null, null], stenen = [], klappen = [], stof = [], dood = [];   // kant[w]: { p, k: -1 links of 1 rechts, st: stukken, dx: hoe ver de rij naar voren staat }

  /* ---------- waar alles staat ---------- */
  const LIG = { grond: 40, voor: 190, stap: 134, breed: 236, diep: 64, stuk: 1.16, steen: 90, ruimte: 110, rij: () => 222, mid: k => k * 400 };
  const STA = { grond: 122, voor: 40, stap: 34, breed: 62, diep: 20, stuk: .4, steen: 44, ruimte: 53, rij: k => k < 0 ? 192 : 274, mid: () => 0 };
  const maat = () => { const w = innerWidth, h = innerHeight, sta = h > w; L = sta ? STA : LIG; U = sta ? Math.min(w / 390, h / 780) : Math.min(w / 1600, h / 900); OX = w / 2; OY = sta ? boven : h / 2;
    const d = Math.min(2, devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } vuil = true; };
  const opBord = p => { const P = BORD.scherm(p); return [(P.x - OX) / U, (P.y - OY) / U]; }, naarU = f => opBord(BORD.plek(f));

  /* ---------- de stukken ---------- */
  const beeld = {}, haal = (p, r) => { const n = (r ? 'ruiter' : 'leger') + (p < 0 ? 'b' : p); if (!beeld[n]) { const i = beeld[n] = new Image(); i.onload = () => { vuil = true; }; i.src = `assets/gevecht/${n}.webp`; } return beeld[n]; };
  /* hetzelfde stuk met een rode snijrand en een beetje rood in het papier, voor een leger met De Heer (net als src/ani/boos.js op het bord) */
  const roodBeeld = {}, haalRood = (p, r) => { const n = p + '/' + r, i = haal(p, r); if (roodBeeld[n] || !i.naturalWidth) return roodBeeld[n]; const W = i.naturalWidth, H = i.naturalHeight, maak = f => { const c = document.createElement('canvas'); c.width = W; c.height = H; f(c.getContext('2d')); return c; };
    const vorm = maak(c => { c.drawImage(i, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#b8281a'; c.fillRect(0, 0, W, H); });
    return roodBeeld[n] = maak(c => { c.drawImage(i, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(255,168,153)'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-in'; c.drawImage(i, 0, 0); c.globalCompositeOperation = 'destination-over'; for (let k = 0; k < 16; k++) c.drawImage(vorm, Math.cos(k * Math.PI / 8) * 6, Math.sin(k * Math.PI / 8) * 6); }); };
  /* rood: welke kant De Heer heeft. boos: die kant wordt rood en wipt even onrustig van voet op voet */
  const rood = (...l) => l.forEach((aan, w) => { const q = kant[w]; if (q && !q.boos && (q.rood || 0) !== (aan ? 1 : 0)) { q.rood = aan ? 1 : 0; vuil = true; } });
  const boos = w => { const q = kant[w]; if (!q) return; if (stil()) { q.rood = 1; vuil = true; return; } q.boos = { t: 0 }; tw(q.boos, { t: 1.1, duration: D(1.1), ease: 'none', onUpdate: () => { if (q.boos) q.rood = Math.min(1, q.boos.t / .5) ** 2; }, onComplete: () => { q.boos = null; q.rood = 1; vuil = true; } }); };
  const wip = (q, i) => { if (!q || !q.boos || i < 0) return null; const t = q.boos.t, k = q.rood * Math.min(1, (1.1 - t) / .15), a = t * (9 + i % 6 * 1.7) + i * 2.1, b = Math.sin(a); return { r: (b * 6 + Math.sin(t * 31 + i)) * k, z: Math.abs(b) * ((Math.floor(a / Math.PI) + i) % 5 ? 3 : 20) * k * L.stuk }; };
  /* [breed, hoog, waar het midden van de voet zit (x, y), hoe hoog in u, halve breedte van de voet in u] */
  const VORM = [[440, 599, 220, 534, 208, 46], [574, 601, 287, 536, 244, 74]], OPBORD = STAAN.STUK[0].h /* zo hoog is een los stuk op het bord */;
  const plek = (w, i, n) => { const q = kant[w], rijen = n > 6 ? 3 : n > 2 ? 2 : 1, kol = Math.floor(i / rijen), r = i % rijen, st = Math.min(L.stap, L.breed / Math.max(1, Math.ceil(n / rijen) - 1)); return { x: q.k * (L.voor + kol * st + r * st * .45), y: L.grond + (rijen < 2 ? .4 : rijen > 2 ? r * .8 - .4 : r) * L.diep }; };
  const tw = (o, v) => { const u = v.onUpdate; return gsap.to(o, Object.assign(v, { onUpdate: () => { vuil = true; u && u(); } })); };
  const nieuw = (w, ruiter) => ({ w, p: kant[w].p, ruiter: ruiter ? 1 : 0, x: 0, y: 0, z: 0, r: 0, m: 1, a: 1, sx: 1, sy: 1 });
  const plof = q => { /* stijf karton: het waggelt na op zijn voet */ q.sx = q.sy = 1; q.r = 7; tw(q, { r: 0, duration: D(.5), ease: 'elastic.out(1.1,.35)' }); };
  /* n legers bij kant w; de voorste staan het dichtst bij de vijand. klap: er viel er een. Zonder klap ploffen nieuwe stukken neer */
  const stel = (w, n, klap) => {
    const q = kant[w], doel = WERELD.stuks(n).slice(0, 9).map(r => r ? 1 : 0), rust = stil(), eerst = !q.st.length; vuil = true;
    if (klap && !rust) { /* het voorste losse stuk valt; is er geen, dan springt een paard uiteen en valt er een van die vijf */
      let v = q.st.filter(s => !s.ruiter).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]; if (v) q.st.splice(q.st.indexOf(v), 1); else { const r = q.st[0]; v = nieuw(w, 0); if (r) Object.assign(v, { x: r.x, y: r.y }); else Object.assign(v, plek(w, 0, 1)); } val(v, q.k); }
    const over = [...q.st], st = doel.map(r => { const i = over.findIndex(s => s.ruiter === r); return i < 0 ? null : over.splice(i, 1)[0]; }); let uit = over[0];
    over.forEach(s => stofje(s.x, s.y, 1.2));
    q.st = st.map(s => s); doel.forEach((r, i) => { const P = plek(w, i, doel.length); let s = q.st[i];
      if (s) { if (rust) Object.assign(s, P); else if (Math.abs(s.x - P.x) + Math.abs(s.y - P.y) > 1) tw(s, { x: P.x, y: P.y, duration: D(.3 / LEGER.GANG), delay: D(klap ? .12 : 0), ease: 'power2.inOut', overwrite: 'auto' }); return; }
      s = q.st[i] = nieuw(w, r); Object.assign(s, P); if (rust || eerst) return;
      if (uit) { Object.assign(s, { x: uit.x, y: uit.y }); tw(s, { x: P.x, y: P.y, duration: D(.32), ease: 'power2.out' }); tw(s, { z: 40 * L.stuk, duration: D(.16), yoyo: true, repeat: 1, ease: 'power1.out' }); }
      else { s.z = 420 * L.stuk; tw(s, { z: 0, duration: D(.3), delay: D(i * .04), ease: 'power2.in', onComplete: () => { stofje(s.x, s.y); plof(s); } }); } });
  };
  /* STOOT (wacht op Q, staat uit): de aanvaller geeft zelf de klap, zonder ontploffing, en wie sneuvelt scheurt doormidden (Q, 28-12 19:12 UTC) */
  let stootAan = false; const stoot = aan => { stootAan = aan; };
  const scheur = (s, k) => { dood.push(s); gsap.killTweensOf(s); s.om = 0; s.scheur = 0; s.k = k; s.z = 0; s.r = 0; tw(s, { scheur: 1, duration: D(.62), ease: 'power2.out' }); tw(s, { a: 0, duration: D(.4), delay: D(.6), onComplete: () => { dood = dood.filter(q => q !== s); vuil = true; } }); };
  const RAFEL = Array.from({ length: 10 }, (_, i) => [.62 - .24 * i / 9 + (i % 2 ? 1 : -1) * (.034 + i * 1.7 % 2.4 / 66), i / 9]);
  const tekenHelften = (s, i, V, k) => { const w = V[0] * k, h = V[1] * k, X = -V[2] * k, Y = -V[3] * k, u = s.scheur, m = h / 90, op = -Math.sin(Math.min(1, u * 1.25) * Math.PI) * 13 * m, R = RAFEL.map(([a, b]) => [X + a * w, Y + (b * 1.04 - .02) * h]);
    for (const c of [-1, 1]) { x.save(); x.translate((c * 25 + s.k * 13) * u * m, op * (c === s.k ? 1.35 : .8) + u * u * 5 * m); x.rotate(c * 27 * u * Math.PI / 180);
      const lijn = d => { x.beginPath(); R.forEach((q, j) => j ? x.lineTo(q[0] + d, q[1]) : x.moveTo(q[0] + d, q[1])); }; x.save(); lijn(0); x.lineTo(X + (c > 0 ? w * 1.1 : -w * .1), Y + h * 1.05); x.lineTo(X + (c > 0 ? w * 1.1 : -w * .1), Y - h * .05); x.closePath(); x.clip(); x.drawImage(i, X, Y, w, h); x.restore();
      /* de lichte rafelrand van het karton, alleen waar het figuur is */
      x.beginPath(); x.rect(X, Y + h * .06, w, h * .84); x.clip(); x.lineJoin = 'round'; x.strokeStyle = '#f8f1e0'; x.lineWidth = 4.4 * m; lijn(c * 1.6 * m); x.stroke(); x.strokeStyle = INK; x.lineWidth = 1.6 * m; lijn(0); x.stroke(); x.restore(); } };
  /* het voorste stuk van kant w springt naar zijn slachtoffer, geeft hem een schouderduw en springt terug */
  const stomp = w => { const q = kant[w], v = kant[1 - w], s = stenen.find(s => s.w === w && s.raak && !s.op); if (s) { s.op = .01; tw(s, { op: 1, duration: D(.3) }); } const los = v.st.filter(z => !z.ruiter), doel = (los.length ? los : v.st).reduce((a, z) => !a || Math.abs(z.x) < Math.abs(a.x) ? z : a, null), rij = [...q.st].sort((a, b) => Math.abs(a.x) - Math.abs(b.x)), a = rij[0]; if (!a || !doel) return;
    gsap.killTweensOf(a); const n = q.st.indexOf(a), P = plek(w, n, q.st.length), m = L.stuk, K = -q.k; Object.assign(a, P, { z: 0, r: -9 * K }); tw(a, { r: 17 * K, duration: D(.22), ease: 'power2.in' }); tw(a, { z: 46 * m, duration: D(.12), yoyo: true, repeat: 1, ease: 'power1.out' });
    tw(a, { x: doel.x - K * 62 * m, y: doel.y + 3, duration: D(.24), ease: 'power1.in', onComplete: () => { tw(a, { r: 0, duration: D(.2), delay: D(.06) }); tw(a, { x: P.x, y: P.y, duration: D(.32), delay: D(.1), ease: 'power2.inOut' }); tw(a, { z: 34 * m, duration: D(.16), delay: D(.1), yoyo: true, repeat: 1, ease: 'power1.out' }); } }); };
  /* omver: weggeslagen, draait in de lucht om als een kaart, stuiteren, blijven liggen en verdwijnen */
  const val = (s, k) => {
    if (stootAan) return scheur(s, k);
    dood.push(s); gsap.killTweensOf(s); const m = L.stuk, d = rnd(120, 200) * m; s.wit = 1; s.om = 1; tw(s, { sx: -1, duration: D(.22), yoyo: true, repeat: 1, ease: 'sine.inOut' });
    tw(s, { wit: 0, duration: D(.16) }); tw(s, { x: s.x + k * d, duration: D(.62), ease: 'power2.out' }); tw(s, { y: s.y + rnd(20, 60) * m, duration: D(.5) }); tw(s, { r: k * 94, duration: D(.44), ease: 'power1.in' });
    tw(s, { z: 105 * m, duration: D(.2), ease: 'power2.out', onComplete: () => tw(s, { z: 0, duration: D(.24), ease: 'power2.in', onComplete: () => { stofje(s.x + k * 40 * m, s.y, 1.1); tw(s, { z: 20 * m, duration: D(.09), yoyo: true, repeat: 1, ease: 'power1.out' }); tw(s, { r: k * 88, duration: D(.18) }); } }) });
    tw(s, { a: 0, duration: D(.22), delay: D(.86), onComplete: () => { dood = dood.filter(q => q !== s); vuil = true; } });
  };
  /* de twee legers springen van hun eigen plek op het bord naar voren */
  const op = (van, naar, klaar) => { if (stil()) return; const bord = BORD.kaart() && !BORD.kaart().closest('[hidden]') && innerWidth && BORD.kaart().getBoundingClientRect().width > 0;
    kant.forEach((q, w) => { const B = bord ? klaar && !w ? opBord(klaar) : naarU(w ? naar : van) : [q.k * 900, L.grond], m = bord ? BORD.schaal() * OPBORD / (VORM[0][4] * U) / L.stuk : 1; q.st.forEach((s, i) => { const P = { x: s.x, y: s.y }, o = { t: 0 }, h = 150 * L.stuk; Object.assign(s, { x: B[0], y: B[1], m, a: 0 });
      tw(o, { t: 1, duration: D(.52 / LEGER.GANG), delay: D(.05 * i), ease: 'power1.inOut', onStart: () => { s.a = 1; }, onUpdate: () => { const t = o.t; s.x = B[0] + (P.x - B[0]) * t; s.y = B[1] + (P.y - B[1]) * t; s.m = m + (1 - m) * t; s.z = Math.sin(t * Math.PI) * h; s.r = Math.sin(t * Math.PI) * -q.k * 9; }, onComplete: () => { stofje(s.x, s.y); plof(s); } }); }); }); };
  /* en na afloop weer terug: wie er nog staat landt op gebied f[w] */
  const terug = f => { if (stil()) return; stenen = []; kant.forEach((q, w) => { if (!q || f[w] == null) return; const B = naarU(f[w]), m = BORD.schaal() * OPBORD / (VORM[0][4] * U) / L.stuk; q.st.forEach((s, i) => { gsap.killTweensOf(s); const A = { x: s.x, y: s.y }, o = { t: 0 }; Object.assign(s, { sx: 1, sy: 1, r: 0 });
      tw(o, { t: 1, duration: D(.46 / LEGER.GANG), delay: D(.03 * i), ease: 'power1.inOut', onUpdate: () => { const t = o.t; s.x = A.x + (B[0] - A.x) * t; s.y = A.y + (B[1] - A.y) * t; s.m = 1 + (m - 1) * t; s.z = Math.sin(t * Math.PI) * 130 * L.stuk; }, onComplete: () => { s.a = 0; } }); }); }); };
  const juich = w => { const q = kant[w]; if (q && !stil()) q.st.forEach((s, i) => { tw(s, { z: 62 * L.stuk, duration: D(.17), delay: D(.05 * i), yoyo: true, repeat: 3, ease: 'power2.out', onComplete: () => plof(s) }); }); };
  const tekenStuk = s => {
    if (s.a <= 0) return; const i = haal(s.p, s.ruiter), V = VORM[s.ruiter], q = kant[s.w], m = s.m * L.stuk, h = V[4] * m, k = h / V[1], X = s.x + (s.om ? 0 : q.dx * -q.k), b = s.om ? null : wip(q, q.st.indexOf(s)), hoog = s.z + (b ? b.z : 0), hoek = s.r + (b ? b.r : 0);
    x.save(); x.globalAlpha = s.a * .5; x.fillStyle = '#080610'; x.beginPath(); x.ellipse(X + 8 * m, s.y + 5 * m, (V[5] + (s.om ? 26 : 0)) * m * 1.1 / (1 + hoog / 260), V[5] * m * .42 / (1 + hoog / 260), 0, 0, 7); x.fill();
    if (!i.complete || !i.naturalWidth) return x.restore();
    x.globalAlpha = s.a; x.translate(X, s.y - hoog); if (hoek) { if (s.om) { const c = h * .36 * Math.min(1, Math.abs(s.r) / 90); x.translate(0, -c * .35); x.rotate(s.r * Math.PI / 180); x.translate(0, c); } else { const v = Math.sign(hoek) * V[5] * m; x.translate(v, 0); x.rotate(hoek * Math.PI / 180); x.translate(-v, 0); } }
    x.scale((q.k < 0 ? 1 : -1) * s.sx, s.sy); if (s.wit > .02) x.filter = `brightness(${(1 + s.wit * 1.3).toFixed(2)})`;
    if (s.scheur !== undefined) { tekenHelften(s, i, V, k); return x.restore(); }
    x.drawImage(i, -V[2] * k, -V[3] * k, V[0] * k, V[1] * k);
    const R = q.rood > 0 && haalRood(s.p, s.ruiter); if (R) { x.globalAlpha = s.a * q.rood * .7; x.drawImage(R, -V[2] * k, -V[3] * k, V[0] * k, V[1] * k); } x.restore();
  };

  /* ---------- stenen ---------- */
  /* Een echte kubus: X naar rechts, Y naar je toe over de tafel, Z omhoog, van schuin boven bekeken. Boven op een steen in rust ligt zijn worp */
  const EL = 1.13, SE = Math.sin(EL), CE = Math.cos(EL);
  const draai = (a, h) => { const l = Math.hypot(...a) || 1, [u, v, w] = a.map(z => z / l), c = Math.cos(h), s = Math.sin(h), t = 1 - c; return [t * u * u + c, t * u * v - s * w, t * u * w + s * v, t * u * v + s * w, t * v * v + c, t * v * w - s * u, t * u * w - s * v, t * v * w + s * u, t * w * w + c]; };
  const maal = (a, b) => [0, 1, 2].flatMap(i => [0, 1, 2].map(j => a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]));
  const op3 = (m, v) => [0, 1, 2].map(i => m[i * 3] * v[0] + m[i * 3 + 1] * v[1] + m[i * 3 + 2] * v[2]);
  const VLAK = [[[0, 0, 1], [1, 0, 0], [0, 1, 0], 1], [[0, 0, -1], [1, 0, 0], [0, -1, 0], 6], [[0, 1, 0], [1, 0, 0], [0, 0, -1], 2], [[0, -1, 0], [1, 0, 0], [0, 0, 1], 5], [[1, 0, 0], [0, 1, 0], [0, 0, -1], 3], [[-1, 0, 0], [0, 1, 0], [0, 0, 1], 4]];
  const Hf = Math.PI / 2, LEG = [, [1, 0, 0, 0], [1, 0, 0, Hf], [0, 1, 0, -Hf], [0, 1, 0, Hf], [1, 0, 0, -Hf], [1, 0, 0, Math.PI]].map(l => l && draai(l.slice(0, 3), l[3]));
  const OOG = [, [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  const HOEK = [-1, 1].flatMap(a => [-1, 1].flatMap(b => [-1, 1].map(c => [a, b, c])));
  const hul = p => { p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const kr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = l => { const h = []; for (const q of l) { while (h.length > 1 && kr(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } h.pop(); return h; }; return [...half(p), ...half([...p].reverse())]; };
  /* mengt twee kleuren */
  const meng = (a, b, t) => { const f = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), A = f(a), B = f(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join()})`; };
  const LICHT = [-.42, .2, .88];
  const kubus = (d, X, Y, maatje, M) => {
    const r = maatje / 2, rond = .24 * r, in_ = r - rond, pr = ([a, b, c]) => [a, b * SE - c * CE];
    const P = hul(HOEK.map(h => pr(op3(M, h.map(v => v * in_))))), lijn = Math.max(2.2, maatje * .042), basis = d.goud > 0 ? (d.goud >= 1 ? GOUD : meng(d.basis, GOUD, d.goud)) : d.basis, hex = d.goud > 0 && d.goud < 1 ? BOT : basis;
    const pad = () => { x.beginPath(); P.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); };
    const trek = (br, kl) => { pad(); x.lineWidth = 2 * rond + br; x.strokeStyle = x.fillStyle = kl; x.stroke(); x.fill(); };
    x.save(); x.translate(X, Y); x.lineJoin = 'round'; trek(4 * lijn + 2 * maatje * .05, INK); trek(2 * lijn + 2 * maatje * .05, d.rand); trek(2 * lijn, INK); trek(0, d.mis ? '#5d566e' : meng(hex, '#6a3f22', .45));
    for (const [n, a, b, oog] of VLAK) {
      const N = op3(M, n); if (N[1] * CE + N[2] * SE < .03) continue; const A = pr(op3(M, a)), B = pr(op3(M, b)), C = pr(N.map(v => v * r)), li = Math.max(0, N[0] * LICHT[0] + N[1] * LICHT[1] + N[2] * LICHT[2]), licht = li > .62, z = in_ + rond * .42;
      x.save(); x.transform(A[0], A[1], B[0], B[1], C[0], C[1]); x.beginPath(); x.roundRect(-z, -z, 2 * z, 2 * z, rond * 1.1); x.fillStyle = d.mis ? (licht ? '#8f88a0' : '#6f6883') : licht ? basis : meng(hex, '#7a4a26', li > .3 ? .22 : .42); x.fill(); x.clip();
      /* arcering: op een vlak in de schaduw overal, op het bovenvlak alleen in een hoek */
      x.strokeStyle = INK; x.globalAlpha = licht ? .5 : .62; x.lineWidth = maatje * .013 * (licht ? 1 : 1.5); x.beginPath(); const van = licht ? 1.15 * z : -2 * z; for (let q = van; q < 2 * z; q += maatje * .062) { x.moveTo(q - z * 1, z * 1.02); x.lineTo(z * 1.02, q - z * 1); } x.stroke(); x.globalAlpha = 1;
      x.fillStyle = d.goud > .5 ? INK : d.pit; const st = OOG[oog], pr2 = maatje * (oog === 1 ? .125 : .088); for (const [u, v] of st) { x.beginPath(); x.arc(u * r * .5, v * r * .5, pr2, 0, 7); x.fill(); }
      x.restore();
    }
    x.restore();
  };
  /* een worp: lijst per kant met { n: ogen, raak, extra }. Geeft een tijdlijn terug die de regie afspeelt */
  const worp = (st, rust) => {
    const tl = gsap.timeline(); stenen = []; vuil = true;
    st.forEach((l, w) => { const q = kant[w], k = q.k, sch = Math.min(1, 6.4 / l.length); l.forEach((o, i) => {
      const s = { w, k, n: o.n, raak: o.raak, basis: o.extra ? meng2(q.p) : BOT, pit: o.extra && q.p !== 2 ? '#fff6e0' : INK, rand: kleur(q.p), goud: 0, mis: 0, op: 0, m: sch, spat: 0,
        x: L.mid(k) + (i - (l.length - 1) / 2) * L.ruimte * sch, y: L.rij(k), z: 0, t: rust ? 1 : 0, as: [rnd(-.45, .45), 1, rnd(-.3, .3)], slag: -k * rnd(9, 12.5), scheef: rnd(-.16, .16), kr: rnd(.8, 1.15) };
      stenen.push(s); if (rust) { s.goud = o.raak ? 1 : 0; s.mis = o.raak ? 0 : 1; return; }
      const t0 = i * .045 + rnd(0, .03); tl.to(s, { t: 1, duration: .74, ease: 'none', onUpdate: () => { vuil = true; } }, t0);
      tl.call(() => { s.mis = o.raak ? 0 : 1; vuil = true; }, null, .92 + (o.raak ? 0 : .08));
      if (o.raak) { tl.to(s, { goud: 1, duration: .1, onUpdate: () => { vuil = true; } }, .88 + i * .03).to(s, { z: 34 * L.stuk, duration: .13, yoyo: true, repeat: 1, ease: 'power2.out' }, .88 + i * .03).fromTo(s, { spat: 0 }, { spat: 1, duration: .32, ease: 'power1.out', onUpdate: () => { vuil = true; } }, .88 + i * .03); }
    }); });
    if (!rust) tl.to({}, { duration: .22 }, '>'); return tl;
  };
  const meng2 = p => p < 0 ? '#5fae52' : ['#2f7fe0', '#cf2c46', '#f4c20d', '#5a5170'][p];
  const tekenSteen = s => {
    if (s.op >= 1) return; const t = s.t, u = 1 - Math.pow(1 - t, 2.4), ver = (1 - u) * 1080 * (L === STA ? .3 : 1), X = s.x + s.k * ver, Y = s.y - (1 - u) * 60 * L.stuk;
    /* hij komt aanvliegen, stuitert drie keer en rolt uit */
    const b = t < .3 ? Math.cos(t / .3 * Hf) * 190 : t < .58 ? Math.sin((t - .3) / .28 * Math.PI) * 74 : t < .78 ? Math.sin((t - .58) / .2 * Math.PI) * 24 : 0, z = b * s.kr * L.stuk + s.z;
    const M = maal(draai([0, 0, 1], s.scheef + (1 - u) * 1.4), maal(draai(s.as, s.slag * (1 - u)), LEG[s.n])), g = L.steen * s.m * (s.mis ? .86 : 1) * (1 - s.op);
    x.fillStyle = '#080610'; x.globalAlpha = .5; x.beginPath(); x.ellipse(X + 5 + z * .12, Y + g * .42, g * .66 / (1 + z / 300), g * .3 / (1 + z / 300), 0, 0, 7); x.fill(); x.globalAlpha = 1;
    if (s.spat > 0 && s.spat < 1) streepjes(X, Y - z, g * (.72 + s.spat * .5), s.spat, 14);
    kubus(s, X, Y - z, g, M);
  };
  /* de streepjes om iets dat raak is, zoals in een houtsnede */
  const streepjes = (X, Y, r, t, n) => { x.save(); x.translate(X, Y); x.lineCap = 'round'; for (const [kl, br] of [[INK, 9], [BOT, 4.5]]) { x.strokeStyle = kl; x.lineWidth = br * L.stuk * (1 - t * .6); x.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .2, l = r * (i % 2 ? .22 : .34) * (1 - t); x.moveTo(Math.cos(a) * r, Math.sin(a) * r); x.lineTo(Math.cos(a) * (r + l), Math.sin(a) * (r + l)); } x.stroke(); } x.restore(); };

  /* ---------- raak ---------- */
  /* een rake steen vliegt zelf naar het voorste stuk aan de overkant; daar knalt het. w = de kant die raak gooide */
  const tref = w => {
    if (stil()) { const s = stenen.find(s => s.w === w && s.raak && !s.op); if (s) s.op = 1; vuil = true; return; }
    if (stootAan) return stomp(w);
    const q = kant[w], v = kant[1 - w], s = stenen.find(s => s.w === w && s.raak && !s.op), los = v.st.filter(z => !z.ruiter), doel = (los.length ? los : v.st).reduce((a, z) => !a || Math.abs(z.x) < Math.abs(a.x) ? z : a, null);
    const B = doel ? [doel.x + v.k * -14 * L.stuk, doel.y - 84 * L.stuk] : [v.k * L.voor, L.grond - 80 * L.stuk], A = s ? [s.x, s.y] : [q.k * L.voor, B[1]], o = { t: 0 }, vl = Object.assign({}, s || {}, { vlucht: 1 }); if (s) { s.op = 1; stenen.push(vl); }
    tw(o, { t: 1, duration: D(.24), ease: 'power1.in', onUpdate: () => { const t = o.t; vl.vx = A[0] + (B[0] - A[0]) * t; vl.vy = A[1] + (B[1] - A[1]) * t - Math.sin(t * Math.PI) * 120 * L.stuk; vl.h = t * 7 * -q.k; vl.vm = 1 - .25 * t; }, onComplete: () => { stenen = stenen.filter(z => z !== vl); knal(B[0], B[1], 1); } });
    /* beide rijen doen een uitval */
    gsap.killTweensOf(q, 'dx'); tw(q, { dx: 46 * L.stuk, duration: D(.16), ease: 'power2.in', onComplete: () => tw(q, { dx: 0, duration: D(.34), ease: 'power2.out' }) });
  };
  const tekenVlucht = s => { if (s.vx == null || !s.basis) return; const g = L.steen * s.m * s.vm; kubus(s, s.vx, s.vy, g, maal(draai([.3, 1, .4], s.h), LEG[s.n])); };
  let zaad = 1; const knal = (X, Y, m) => { const k = { x: X, y: Y, m: m * L.stuk, t: 0, z: zaad++ }; klappen.push(k); tw(k, { t: 1, duration: D(.42), ease: 'none', onComplete: () => { klappen = klappen.filter(q => q !== k); vuil = true; } }); };
  const gok = z => { let s = z * 9301 + 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const ster = (R, n, r0, r1, dr) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + dr + (R() - .5) * .16, r = i % 2 ? r0 * (.85 + R() * .3) : r1 * (.62 + R() * .5); x.lineTo(Math.cos(a) * r, Math.sin(a) * r * .9); } x.closePath(); };
  const tekenKnal = k => {
    const t = k.t, stap = Math.min(2, Math.floor(t * 4)), gr = t < .16 ? .45 + t / .16 * .6 : 1.05 + (t - .16) * .22, uit = t > .55 ? (t - .55) / .45 : 0;
    x.save(); x.translate(k.x, k.y); x.scale(k.m * gr, k.m * gr); x.lineJoin = 'round'; const R = () => gok(k.z * 7 + stap), dr = k.z * 1.3 + stap * .2, n = 11;
    /* drie sterren in elkaar: wijnrood, goud en bot, elk met een inktlijn; op het eind krimpen ze tot dunne punten */
    if (uit < 1) { const in1 = Math.pow(1 - uit, 1.7), in2 = 1 - uit * .45;
      for (const [r0, r1, kl, br] of [[62, 128, '#8e1f2f', 13], [44, 92, GOUD, 7], [24, 56, '#fff6dc', 6]]) { ster(R(), n, r0 * in1, r1 * in2, dr); x.strokeStyle = INK; x.lineWidth = br * (1 - uit * .75); x.stroke(); x.fillStyle = kl; x.fill(); }
      /* arcering van binnen naar buiten */
      if (!uit) { const g = R()(); x.strokeStyle = INK; x.lineWidth = 2.6; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283 + dr + g * .1, r = 50 + (i * 37 % 11), l = 12 + (i * 53 % 17); x.moveTo(Math.cos(a) * r, Math.sin(a) * r * .9); x.lineTo(Math.cos(a) * (r + l), Math.sin(a) * (r + l) * .9); } x.stroke(); } }
    /* splinters */
    const G = gok(k.z); for (let i = 0; i < 9; i++) { const a = G() * 6.283, v = 90 + G() * 120, r = 40 + v * (1 - Math.pow(1 - t, 2.2)), g = (7 + G() * 8) * (1 - t * .75); x.save(); x.translate(Math.cos(a) * r, Math.sin(a) * r * .8 + t * t * 60); x.rotate(a + t * 6); x.beginPath(); x.moveTo(-g, -g * .4); x.lineTo(g * 1.1, 0); x.lineTo(-g * .6, g * .7); x.closePath(); x.strokeStyle = INK; x.lineWidth = 6; x.stroke(); x.fillStyle = i % 3 ? BOT : GOUD; x.fill(); x.restore(); }
    x.restore();
  };
  /* stof: een getekend wolkje links en rechts van waar iets neerkomt */
  const stofje = (X, Y, m = 1) => { if (stil()) return; for (const k of [-1, 1]) { const s = { x: X, y: Y, k, m: m * L.stuk * rnd(.85, 1.1), t: 0 }; stof.push(s); tw(s, { t: 1, duration: D(.44), ease: 'power1.out', onComplete: () => { stof = stof.filter(q => q !== s); vuil = true; } }); } };
  const tekenStof = s => { const t = s.t, g = s.m * (t < .3 ? .5 + t * 1.7 : 1.01 - (t - .3) * 1.15); if (g <= .04) return; x.save(); x.translate(s.x + s.k * (34 + 46 * t) * s.m, s.y + 4 - 14 * t * s.m); x.scale(s.k * g, g); const B = [[-15, 0, 12], [0, -8, 16], [17, -2, 12], [30, 3, 7]]; for (const [kl, e] of [[INK, 4], ['#e9ddbd', 0]]) { x.fillStyle = kl; x.beginPath(); for (const [a, b, r] of B) { x.moveTo(a + r + e, b); x.arc(a, b, r + e, 0, 7); } x.fill(); } x.strokeStyle = INK; x.lineWidth = 2.4; x.beginPath(); x.arc(0, -6, 9, .3, 1.9); x.moveTo(25, 0); x.arc(17, 0, 7, .2, 1.6); x.stroke(); x.restore(); };

  /* ---------- tekenen, alleen als er iets veranderd is ---------- */
  const teken = () => {
    if (!vuil || !cv || !cv.isConnected) return; vuil = false; const d = Math.min(2, devicePixelRatio || 1);
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(U * d, 0, 0, U * d, OX * d, OY * d);
    [...stenen].filter(s => !s.vlucht).forEach(tekenSteen); x.globalAlpha = 1;
    [...kant.flatMap(q => q ? q.st : []), ...dood].sort((a, b) => a.y - b.y).forEach(tekenStuk); stof.forEach(tekenStof); stenen.filter(s => s.vlucht).forEach(tekenVlucht); klappen.forEach(tekenKnal);
  };
  gsap.ticker.add(teken);

  /* ---------- begin en eind ---------- */
  /* zet het doek in el; links = welke kant links staat; p = de twee spelers; bovenPx = waar het vak op een staand scherm begint */
  const open = (el, links, p, bovenPx) => { if (!cv) { cv = document.createElement('canvas'); cv.className = 'sv-doek'; x = cv.getContext('2d'); } el.prepend(cv); boven = bovenPx; kant = [0, 1].map(w => ({ p: p[w], k: w === links ? -1 : 1, st: [], dx: 0 })); stenen = []; klappen = []; stof = []; dood = []; p.forEach(q => { haal(q, 0); haal(q, 1); }); maat(); };
  const plaats = b => { if (!cv || !kant[0]) return; boven = b; const was = L; maat(); if (was !== L) stenen = []; kant.forEach((q, w) => q.st.forEach((s, i) => { gsap.killTweensOf(s); Object.assign(s, plek(w, i, q.st.length), { z: 0, r: 0, m: 1, a: 1, sx: 1, sy: 1 }); })); };
  const leeg = () => { stenen = []; vuil = true; };
  const dicht = () => { kant.forEach(q => q && q.st.forEach(s => gsap.killTweensOf(s))); kant = [null, null]; stenen = []; klappen = []; stof = []; dood = []; vuil = true; };
  return { open, plaats, stel, boos, rood, op, terug, juich, worp, tref, stoot, leeg, dicht, stil };
})();
