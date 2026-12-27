/* ANI · de kern van alle animaties
   Eén klok (GSAP) voor alles wat beweegt, en één tekenlaag (een canvas over het hele scherm) voor
   licht en deeltjes. Wat hier gebeurt is alleen beeld: de regels weten er niets van. Het spel wacht
   alleen waar de regie dat vraagt, en nooit langer dan een vaste grens.
   Zelfde opzet als het animatiesysteem van Elementalspel (nov 2026), nu op GSAP in plaats van een
   eigen klok, zodat tijdlijnen, bogen en veren er gratis bij zitten. */
const ANI = (() => {
  const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } })();
  const inst = { aan: true, vol: true, tempo: 1 };
  try { Object.assign(inst, JSON.parse(localStorage.getItem('risk3-ani') || '{}')); } catch {}
  const bewaar = () => { try { localStorage.setItem('risk3-ani', JSON.stringify(inst)); } catch {} };
  /* aan(): mogen er nu animaties spelen? Niet in een verborgen tabblad, niet als het spel vooruitspoelt. */
  let stil = false; const zetStil = v => { stil = !!v; };   // stil: dit scherm laat geen animaties zien (de telefoon als controller)
  const aan = () => inst.aan && !stil && !document.hidden && typeof gsap !== 'undefined';
  const nN = n => Math.max(1, Math.round(n * (inst.vol && !RM ? 1 : .45)));
  const lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), kies = l => l[Math.random() * l.length | 0];

  /* ---------- kleuren ---------- */
  const KL = {
    goud: ['#f4bd3a', '#ffe7a0', '#fff8de'], mana: ['#7ff0dc', '#d6f6f2', '#ffffff', '#3fbfae'],
    bloed: ['#c2281a', '#ff7a4d', '#ffb9a8', '#5a120c'], stof: ['#cdb894', '#9c8665', '#e8dcc0'],
    vuur: ['#ff6a2b', '#ffb347', '#ffd36b', '#fff1c0', '#c8281a'], as: ['#3b3340', '#6d6470', '#18121e'],
    licht: ['#fff2b0', '#ffffff', '#ffe08a'], steen: ['#8a8f99', '#c4c8cf', '#5a5f68'],
  };

  /* ---------- tekenlaag ---------- */
  let cv = null, ctx = null, W = 0, H = 0, dpr = 1, loopt = false;
  const dl = [], lagen = [];
  const cam = { flits: 0, flitsK: '#fff', donker: 0 };
  const maat = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
  const doek = () => {
    if (cv && cv.isConnected) return true; if (!document.body) return false;
    cv = document.createElement('canvas'); cv.id = 'anidoek'; cv.setAttribute('aria-hidden', 'true');
    /* in een geopend dialoogvenster of op volledig scherm hoort de laag daar ook boven te liggen */
    (document.fullscreenElement || document.body).appendChild(cv); ctx = cv.getContext('2d'); maat(); return true;
  };
  document.addEventListener('fullscreenchange', () => { if (cv) (document.fullscreenElement || document.body).appendChild(cv); });

  /* ---------- vormen ---------- */
  const GL = new Map();
  const gloedImg = k => {
    if (GL.has(k)) return GL.get(k);
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, k); g.addColorStop(.25, k); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); GL.set(k, c); return c;
  };
  const gloed = (x, y, r, k, a) => { if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(gloedImg(k), x - r, y - r, r * 2, r * 2); ctx.restore(); };
  const rgbVan = k => { const h = (k || '#ffffff').replace('#', ''), v = h.length === 3 ? h.split('').map(c => c + c).join('') : h; return [0, 2, 4].map(i => parseInt(v.substr(i, 2), 16)).join(','); };
  /* een zachte band van licht die uitdijt; sy < 1 legt hem plat op de grond */
  const schokgolf = (x, y, r, dik, a, sy, kleur) => {
    if (a <= 0 || r <= 0) return; const rgb = rgbVan(kleur), d = Math.max(4, dik) * 1.6;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.scale(1, sy || 1);
    const g = ctx.createRadialGradient(0, 0, Math.max(0, r - d), 0, 0, r + d);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(.55, `rgba(${rgb},${(.5 * a).toFixed(3)})`); g.addColorStop(.7, `rgba(255,255,255,${(.3 * a).toFixed(3)})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r + d, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  };
  const stralen = (x, y, r, a, k, draai) => {
    if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate(draai || 0);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6); const g = ctx.createLinearGradient(0, 0, r, 0); g.addColorStop(0, k); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = a * (.4 + .25 * Math.sin(i * 2.1)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r, -r * .07); ctx.lineTo(r, r * .07); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  };

  /* ---------- deeltjes ---------- */
  const deeltje = o => { if (dl.length > 900) return; dl.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, wr: .985, life: 1, s: 3, kleur: '#fff', soort: 'stip', spin: 0, rot: 0, groei: 0, a: 1 }, o, { max: o.life || 1 })); start(); };
  const burst = (x, y, n, kl, kracht, o) => {
    n = nN(n);
    for (let i = 0; i < n; i++) {
      const a = (o && o.hoek != null) ? o.hoek + rnd(-(o.spreid || 1), (o.spreid || 1)) : rnd(0, Math.PI * 2), v = kracht * rnd(.25, 1);
      deeltje(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.35, 1), kleur: kies(kl), s: rnd(2, 5) }, o || {}));
    }
  };
  const stof = (x, y, n, kl, kr) => { burst(x, y, n, kl || KL.stof, kr || 4, { g: .1, hoek: Math.PI, spreid: .5 }); burst(x, y, n, kl || KL.stof, kr || 4, { g: .1, hoek: 0, spreid: .5 }); };
  const rook = (x, y, n, kl, br) => { n = nN(n); for (let i = 0; i < n; i++) deeltje({ x: x + rnd(-(br || 30), br || 30), y: y + rnd(-6, 6), vx: rnd(-.8, .8), vy: -rnd(.3, 1.1), life: rnd(.7, 1.4), kleur: kl || 'rgba(60,52,66,.8)', soort: 'rook', s: rnd(10, 20), groei: .3, wr: .97, a: .6 }); };
  const tekenDeeltjes = dt => {
    for (let i = dl.length - 1; i >= 0; i--) {
      const d = dl[i]; d.life -= dt; if (d.life <= 0) { dl.splice(i, 1); continue; }
      const f = dt * 60; d.vx *= Math.pow(d.wr, f); d.vy = d.vy * Math.pow(d.wr, f) + d.g * f; d.x += d.vx * f; d.y += d.vy * f; d.rot += d.spin * f; d.s += d.groei * f;
      const a = Math.max(0, d.life / d.max) * d.a;
      if (d.soort === 'gloed') { gloed(d.x, d.y, d.s, d.kleur, a); continue; }
      if (d.soort === 'rook') { ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.drawImage(gloedImg(d.kleur), d.x - d.s, d.y - d.s, d.s * 2, d.s * 2); ctx.restore(); continue; }
      if (d.soort === 'vonk') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.strokeStyle = d.kleur; ctx.lineWidth = d.s * .6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.vx * 3, d.y - d.vy * 3); ctx.stroke(); ctx.restore(); continue; }
      if (d.soort === 'brok') { ctx.save(); ctx.globalAlpha = a; ctx.translate(d.x, d.y); ctx.rotate(d.rot); ctx.fillStyle = d.kleur; ctx.fillRect(-d.s / 2, -d.s / 2, d.s, d.s); ctx.restore(); continue; }
      ctx.globalAlpha = a; ctx.fillStyle = d.kleur; ctx.beginPath(); ctx.arc(d.x, d.y, d.s / 2, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    }
  };
  /* een laag: een functie die elk beeldje op het doek tekent tot hij false teruggeeft of wordt weggehaald */
  const laag = f => { const l = { f, aan: true }; lagen.push(l); start(); return l; };
  const weg = (...ls) => ls.forEach(l => l && (l.aan = false));

  /* ---------- camera ---------- */
  const flits = (a, k) => { cam.flits = Math.max(cam.flits, a * (RM ? .3 : 1)); cam.flitsK = k || '#fff'; start(); };
  /* schudden: het element zelf trilt even en komt precies terug waar het stond */
  const schud = (el, kracht, ms) => {
    if (RM || !el || !aan()) return; const k = kracht * (inst.vol ? 1 : .5), o = { t: 0 };
    gsap.to(o, { t: 1, duration: (ms || 380) / 1000, ease: 'none', onUpdate: () => { const r = k * (1 - o.t); el.style.translate = `${rnd(-r, r).toFixed(1)}px ${rnd(-r, r).toFixed(1)}px`; }, onComplete: () => { el.style.translate = ''; } });
  };
  /* hitstop: de hele klok staat een paar honderdsten stil, zodat een klap aankomt */
  let stopKlok = 0;
  const hitstop = ms => {
    if (RM || !aan()) return; const g = gsap.globalTimeline; clearTimeout(stopKlok);
    g.timeScale(.04); stopKlok = setTimeout(() => g.timeScale(inst.tempo), ms);
  };

  /* ---------- de hoofdlus, op de klok van GSAP ---------- */
  const lus = (tijd, dms) => {
    if (!doek()) return; if (W !== innerWidth || H !== innerHeight) maat();
    const dt = Math.min(50, dms) / 1000 * gsap.globalTimeline.timeScale();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (cam.donker > .005) { ctx.fillStyle = `rgba(6,12,18,${Math.min(.85, cam.donker).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
    for (let i = lagen.length - 1; i >= 0; i--) { const l = lagen[i]; if (!l.aan) { lagen.splice(i, 1); continue; } ctx.save(); try { if (l.f(dt) === false) l.aan = false; } catch (e) { console.error(e); l.aan = false; } ctx.restore(); }
    tekenDeeltjes(dt);
    if (cam.flits > 0) { ctx.save(); ctx.globalAlpha = cam.flits * .45; ctx.fillStyle = cam.flitsK; ctx.fillRect(0, 0, W, H); ctx.restore(); cam.flits = Math.max(0, cam.flits - dt * 3.2); }
    if (!dl.length && !lagen.length && cam.flits <= 0 && cam.donker <= .005) { gsap.ticker.remove(lus); loopt = false; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }
  };
  const start = () => { if (!loopt && typeof gsap !== 'undefined') { loopt = true; gsap.ticker.add(lus); } };

  /* ---------- wachten met een grens ---------- */
  /* de spelcode mag op een animatie wachten, maar nooit langer dan `ms` echte tijd */
  const veilig = (p, ms) => Promise.race([Promise.resolve(p), new Promise(r => setTimeout(r, ms || 2500))]);
  const zetTempo = t => { inst.tempo = t; bewaar(); if (typeof gsap !== 'undefined') gsap.globalTimeline.timeScale(t); };
  if (typeof gsap !== 'undefined') gsap.globalTimeline.timeScale(inst.tempo);

  /* ---------- de scènes ----------
     Elke animatie is een scène met een naam en een of meer versies. Een versie is een functie die een
     GSAP-tijdlijn teruggeeft. Zo kan het lab versies naast elkaar laten zien en kiest Q er een. */
  const scenes = {};
  const scene = (naam, o) => { scenes[naam] = Object.assign({ naam, gekozen: Object.keys(o.versies)[0] }, o); };
  const keuzes = (() => { try { return JSON.parse(localStorage.getItem('risk3-ani-keuzes') || '{}'); } catch { return {}; } })();
  const kiesVersie = (naam, v) => { keuzes[naam] = v; try { localStorage.setItem('risk3-ani-keuzes', JSON.stringify(keuzes)); } catch {} };
  const versieVan = naam => { const s = scenes[naam]; return s && (s.versies[keuzes[naam]] ? keuzes[naam] : s.gekozen); };
  const maak = (naam, e, versie) => {
    const s = scenes[naam]; if (!s) return null;
    try { return s.versies[versie || versieVan(naam)](e) || null; } catch (err) { console.error('scène ' + naam, err); return null; }
  };

  return {
    RM, inst, bewaar, aan, zetStil, nN, lerp, rnd, kies, KL, zetTempo,
    get ctx() { return ctx; }, get W() { return W; }, get H() { return H; }, cam,
    gloed, schokgolf, stralen, deeltje, burst, stof, rook, laag, weg, flits, schud, hitstop, veilig,
    scene, scenes, maak, kiesVersie, versieVan, keuzes,
  };
})();
