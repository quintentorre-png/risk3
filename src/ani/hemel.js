/* HEMEL · de sterrenhemel achter het menu, het logboek, de winnaar en de uitlegkaartjes (Q, 29-12 00:30 UTC: goed). Alles is een tekening van lijnen en vlakken,
   geen plaatje: daardoor is hij op elk scherm scherp, en omdat hij het hele blad in een keer vult herhaalt er niets.
   De sterren zijn overgetrokken van De Ster uit het Rider-Waite-spel van 1909.
     HEMEL.achter(blad, tekst)   tekst = kiezer van wat los op de hemel staat; daar komen geen sterren. Hangt de hemel achter een schermvullend blad. Hij is er zodra het blad zichtbaar is; af en toe fonkelt er een ster
     .velours             (huis.css) een klein stukje hemel, als achtergrond van een vakje
   Het tekenen gebeurt een keer per schermmaat en al vooraf, in kleine stapjes als de browser niets te doen heeft. */
const HEMEL = (() => {
  const STER = [[100,6,39,22,64,71,14,40,0,98,-17,39,-79,64,-45,17,-91,3,-36,-14,-64,-70,-17,-43,3,-96,21,-37,76,-58,44,-8],[100,4,41,21,67,72,18,44,-1,91,-22,44,-78,65,-47,17,-100,0,-42,-22,-68,-72,-23,-45,-8,-90,14,-44,79,-66,38,-14],[100,3,41,14,66,67,20,35,2,96,-11,39,-69,66,-42,14,-94,-2,-41,-18,-62,-69,-18,-43,1,-85,17,-42,72,-61,44,-18],[90,1,43,18,70,66,20,36,0,100,-17,33,-70,53,-39,15,-97,-2,-38,-19,-69,-67,-19,-39,-6,-93,12,-40,72,-60,39,-16],[92,8,40,21,59,68,14,41,-1,86,-16,35,-67,60,-38,12,-100,1,-41,-16,-62,-67,-16,-37,4,-83,22,-39,70,-56,42,-14],[88,0,38,16,62,64,12,40,-4,100,-16,37,-64,58,-38,14,-89,2,-34,-20,-64,-68,-16,-38,2,-96,20,-37,70,-59,38,-13],[100,1,33,16,66,71,13,33,0,94,-16,34,-72,65,-36,11,-99,-3,-36,-15,-63,-68,-14,-36,1,-88,16,-34,69,-66,35,-15]];
  const INKT = '#080b1b', NACHT = '#141d3c', DIEP = '#0f1631', LICHT = '#22305f', GOUD = '#e3b85c', OKER = '#b27c34', BLEEK = '#ead9ae';
  /* vast toeval: de hemel is elke keer dezelfde */
  let z = 1; const r = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; }, tussen = (a, b) => a + (b - a) * r();
  const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const ruis = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const veld = (x, y) => ruis(x / 430 + 7, y / 300 + 3) * .7 + ruis(x / 170 + 31, y / 120 + 11) * .3;          // waar het donker is
  const stroom = (x, y) => -.42 + (ruis(x / 620 + 50, y / 520 + 90) - .5) * 2.6;                                // hoe de lijnen lopen
  /* een haal met de pen: dun begin, dik midden, dun eind, en hij buigt met de stroom mee */
  const haal = (c, x, y, lang, dik, extra = 0) => {
    const n = 7, l = []; for (let i = 0; i <= n; i++) { const a = stroom(x, y) + extra; l.push([x, y, a]); x += Math.cos(a) * lang / n; y += Math.sin(a) * lang / n; }
    c.moveTo(l[0][0], l[0][1]); for (const k of [1, -1]) for (let j = 0; j <= n; j++) { const i = k > 0 ? j : n - j, [px, py, a] = l[i], d = dik * Math.sin(Math.PI * (.06 + .88 * i / n)) / 2 * k; c.lineTo(px - Math.sin(a) * d, py + Math.cos(a) * d); }
    c.closePath();
  };
  const pad = (c, s, f = 1) => { const p = STER[s.vorm], a = Math.cos(s.hoek) * s.r * f / 100, b = Math.sin(s.hoek) * s.r * f / 100; c.beginPath(); for (let i = 0; i < 32; i += 2) c.lineTo(s.x + p[i] * a - p[i + 1] * b, s.y + p[i] * b + p[i + 1] * a); c.closePath(); };
  const ster = (c, s, deel = 1, kleur = GOUD) => {
    c.lineJoin = 'round'; pad(c, s, deel); c.lineWidth = Math.max(2.2, s.r * .13); c.strokeStyle = INKT; c.stroke(); c.fillStyle = kleur; c.fill();
    /* elke straal heeft een kant in de schaduw, zoals op een houtsnede */
    if (s.r > 11) { const p = STER[s.vorm], a = Math.cos(s.hoek) * s.r * deel / 100, b = Math.sin(s.hoek) * s.r * deel / 100, q = i => [s.x + p[i] * a - p[i + 1] * b, s.y + p[i] * b + p[i + 1] * a];
      c.fillStyle = OKER; c.beginPath(); for (let i = 0; i < 32; i += 4) { c.moveTo(s.x, s.y); c.lineTo(...q(i)); c.lineTo(...q((i + 2) % 32)); c.closePath(); } c.fill(); }
  };
  const maan = (c, x, y, m, hoek, vol) => {
    c.save(); c.translate(x, y); c.rotate(hoek); const sikkel = () => { c.beginPath(); c.arc(0, 0, m, -1.95, 1.95); c.bezierCurveTo(m * .34, m * .62, m * .34, -m * .62, Math.cos(1.95) * m, -Math.sin(1.95) * m); c.closePath(); };
    c.lineJoin = 'round'; sikkel(); c.lineWidth = Math.max(2.2, m * .12); c.strokeStyle = INKT; c.stroke(); c.fillStyle = GOUD; c.fill();
    if (vol) { c.clip(); c.strokeStyle = OKER; c.lineWidth = m * .045; c.beginPath(); for (let i = -9; i < 10; i++) { const b = i / 10 * m; c.moveTo(m * 1.05, b); c.lineTo(Math.sqrt(Math.max(0, m * m - b * b)) - m * (.13 + .1 * h2(i, 5)), b + m * .02); } c.stroke(); }
    c.restore();
  };
  const stappen = function* (doek, W, H, scherp, uit) {
    z = 20261229; const c = doek.getContext('2d'); doek.width = Math.round(W * scherp); doek.height = Math.round(H * scherp);
    /* op een groot scherm groeit alles een beetje mee */
    const m = Math.max(.72, Math.min(1.9, Math.sqrt(W * H / 1.4e6))), B = W / m, T = H / m; c.setTransform(scherp * m, 0, 0, scherp * m, 0, 0);
    c.fillStyle = NACHT; c.fillRect(0, 0, B, T);
    /* 1. de arcering: lange halen waar het donker is, en lichte halen ertussen */
    const st = 12; const laag = function* (kleur, kans, lang, dik, extra) { c.fillStyle = kleur; c.beginPath(); let k0 = 0; for (let y = -30; y < T + 30; y += st) { if (++k0 % 6 === 0) { c.fill(); const zaad = z; yield; z = zaad; c.fillStyle = kleur; c.beginPath(); } for (let x = -60; x < B + 20; x += st * 2.4) { const px = x + r() * st * 2.4, py = y + r() * st, k = kans(veld(px, py)); if (r() < k) haal(c, px, py, tussen(.6, 1.3) * lang, dik * (.55 + .6 * k), extra); else r(); } } c.fill(); };
    const klem = v => Math.max(0, Math.min(1, v));
    yield* laag(DIEP, v => klem((v - .42) * 6), 74, 15); yield* laag(LICHT, v => klem((.5 - v) * 6) * .62, 58, 3.6); yield* laag(INKT, v => klem((v - .45) * 7) * .92, 56, 3.5); yield* laag(INKT, v => klem((v - .6) * 7) * .75, 28, 2.6, 1.15);
    let zaad = z; yield; z = zaad;
    /* 2. sterrenstof */
    for (let i = 0, n = B * T / 1500; i < n; i++) { const x = r() * B, y = r() * T, v = veld(x, y), g = .5 + r() * r() * 1.3; if (r() < .25 + klem((.6 - v) * 4)) { c.globalAlpha = .35 + r() * .6; c.fillStyle = r() < .3 ? GOUD : BLEEK; c.beginPath(); c.arc(x, y, g, 0, 7); c.fill(); } } c.globalAlpha = 1;
    /* 3. sterren en manen, nooit te dicht op elkaar en van groot naar klein. Ze komen apart terug, zodat een blad ze kan weglaten waar tekst staat */
    const al = [], vrij = (x, y, a) => al.every(q => Math.hypot(q[0] - x, q[1] - y) > a + q[2]), groot = [], tekens = [], leg = (x, y, g, doe) => tekens.push({ x: x * m, y: y * m, r: g * m, doe });
    const zet = (dicht, ruim, doe) => { for (let n = Math.round(B * T / dicht), k = 0; n > 0 && k < 4000; k++) { const x = tussen(Math.min(34, ruim), B - Math.min(34, ruim)), y = tussen(Math.min(34, ruim), T - Math.min(34, ruim)); if (!vrij(x, y, ruim)) continue; al.push([x, y, ruim]); doe(x, y); n--; } };
    zet(330000, 105, (x, y) => { const s = { x, y, r: tussen(21, 27), vorm: 6, hoek: tussen(-.12, .12) }; leg(x, y, s.r, c => ster(c, s)); groot.push(s); });
    zet(260000, 80, (x, y) => { const g = tussen(14, 19), h = tussen(-.7, .5) + (r() < .35 ? Math.PI : 0); leg(x, y, g, c => maan(c, x, y, g, h, true)); });
    zet(75000, 48, (x, y) => { const s = { x, y, r: tussen(11.5, 16), vorm: r() * 6 | 0, hoek: tussen(-.25, .25) }; leg(x, y, s.r, c => ster(c, s)); groot.push(s); });
    zet(190000, 40, (x, y) => { const g = tussen(7, 9), h = tussen(-.9, .7) + (r() < .5 ? Math.PI : 0); leg(x, y, g, c => maan(c, x, y, g, h)); });
    zet(17000, 24, (x, y) => { const s = { x, y, r: tussen(5, 8), vorm: r() * 6 | 0, hoek: tussen(-.4, .4) }; leg(x, y, s.r, c => ster(c, s)); if (s.r > 6.5) groot.push(s); });
    zet(9000, 13, (x, y) => { const a = tussen(3, 5.5); leg(x, y, a, c => { c.fillStyle = GOUD; c.beginPath(); for (let i = 0; i < 8; i++) { const h = i * Math.PI / 4, q = i % 2 ? a * .22 : a; c.lineTo(x + Math.cos(h) * q, y + Math.sin(h) * q); } c.fill(); }); });
    uit.schaal = m; uit.tekens = tekens; uit.push(...groot.map(s => ({ ...s, x: s.x * m, y: s.y * m, r: s.r * m })));
  };
  /* de tekening voor het hele scherm: een keer per maat, gedeeld door alle bladen */
  let nu = null;
  const scherpte = (b, h) => Math.min(2, devicePixelRatio || 1, Math.sqrt(9e6 / (b * h)));
  const begin = (b, h) => { const s = scherpte(b, h), m = [b, h, s].join(); if (!nu || nu.maat !== m) { const doek = document.createElement('canvas'), ster = []; nu = { maat: m, s, doek, ster, af: false, werk: stappen(doek, b, h, s, ster) }; } return nu; };
  const stap = n => { if (!n.af && n.werk.next().done) n.af = true; return n.af; };
  const heel = (b, h) => { const n = begin(b, h); while (!stap(n)); return n; };
  const even = f => typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 400 }) : setTimeout(f, 30);
  const vooraf = () => { const n = begin(innerWidth, innerHeight), door = () => { if (n === nu && !stap(n)) even(door); }; even(door); };
  /* een stukje voor de kleine vakjes, als plaatje in --hemel */
  const vakje = () => { const d = document.createElement('canvas'), uit = [], w = stappen(d, 560, 340, 2, uit), door = () => { if (!w.next().done) return even(door); sterren(d.getContext('2d'), 2, uit); d.toBlob(b => b && document.documentElement.style.setProperty('--hemel', `url(${URL.createObjectURL(b)})`)); }; even(door); };

  /* alle sterren en manen op een doek, behalve waar `dicht` tekst heeft staan */
  const sterren = (c, s, uit, dicht = () => false) => { c.setTransform(s * uit.schaal, 0, 0, s * uit.schaal, 0, 0); for (const t of uit.tekens) if (!dicht(t)) t.doe(c); c.setTransform(1, 0, 0, 1, 0, 0); };

  const achter = (blad, tekst) => {
    const bak = document.createElement('div'), doek = document.createElement('canvas'), glim = document.createElement('canvas'), c = glim.getContext('2d'); bak.className = 'hemel'; bak.setAttribute('aria-hidden', 'true'); bak.append(doek, glim); blad.prepend(bak);
    let l = [], tl = null, maat = '', vorig = -1, klok = 0;
    const leg = () => { const b = blad.clientWidth, h = blad.clientHeight; if (!b || !h) return; const n = heel(b, h); if (n.maat === maat && !tekst) return; maat = n.maat; stop(); const o = blad.getBoundingClientRect(), vak = tekst ? [...blad.querySelectorAll(tekst)].map(e => { const k = document.createRange(); k.selectNodeContents(e); return k.getBoundingClientRect(); }) : [], dicht = q => vak.some(k => q.x + q.r + 8 > k.left - o.left && q.x - q.r - 8 < k.right - o.left && q.y + q.r + 8 > k.top - o.top && q.y - q.r - 8 < k.bottom - o.top); for (const d of [doek, glim]) { d.width = n.doek.width; d.height = n.doek.height; } const d = doek.getContext('2d'); d.drawImage(n.doek, 0, 0); sterren(d, n.s, n.ster, dicht); c.setTransform(n.s, 0, 0, n.s, 0, 0); l = n.ster.filter(q => q.r > 9 && !dicht(q)); };
    const stop = () => { if (tl) tl.kill(); tl = null; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, glim.width, glim.height); c.restore(); };
    /* om de paar tellen wordt een ster even groter en bleker: rustig, nooit twee tegelijk */
    const fonkel = () => {
      if (!l.length || !blad.clientWidth) { tl = null; return; } let i; do i = Math.random() * l.length | 0; while (i === vorig && l.length > 1); vorig = i; const s = l[i], o = { d: 1 }, q = s.r * 2;
      const wis = () => c.clearRect(s.x - q, s.y - q, q * 2, q * 2);
      tl = gsap.timeline({ onUpdate: () => { wis(); if (o.d > 1.005) ster(c, { ...s, hoek: s.hoek + (o.d - 1) * .5 }, o.d, '#f6d98c'); }, onComplete: () => { wis(); tl = gsap.delayedCall(.6 + Math.random() * 1.2, fonkel); } }).to(o, { d: 1.42, duration: .7, ease: 'sine.inOut' }).to(o, { d: 1, duration: .9, ease: 'sine.inOut' });
    };
    const kijk = () => { clearTimeout(klok); if (!blad.clientWidth) { stop(); return; } leg(); if (!tl && !ANI.RM && ANI.aan()) tl = gsap.delayedCall(.8, fonkel); };
    /* de bladen schrijven hun inhoud steeds opnieuw; dan hangt de hemel er meteen weer achter. Tijdens het slepen aan een venster rekt hij even mee */
    new MutationObserver(() => { if (!bak.isConnected) blad.prepend(bak); }).observe(blad, { childList: true });
    let was = 0; new ResizeObserver(() => { const b = blad.clientWidth, open = !was; was = b; if (open || !b) kijk(); else { clearTimeout(klok); klok = setTimeout(kijk, 180); } }).observe(blad);
  };
  addEventListener('load', () => setTimeout(() => { vakje(); vooraf(); }, 2500));
  let rek = 0; addEventListener('resize', () => { clearTimeout(rek); rek = setTimeout(vooraf, 700); });
  for (const [id, tekst] of [['menublad'], ['logblad'], ['winnaar', '.w-zij h2,.w-zij p,.w-zij .w-cijfers']]) { const b = document.getElementById(id); if (b) achter(b, tekst); }
  return { achter };
})();
