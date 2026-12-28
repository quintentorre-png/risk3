/* ANI · de kern van alle animaties
   Eén klok (GSAP) voor alles wat beweegt, en één tekenlaag (een canvas over het hele scherm) voor
   stof en schaduw. Wat hier gebeurt is alleen beeld: de regels weten er niets van. Het spel wacht
   alleen waar de regie dat vraagt, en nooit langer dan een vaste grens.
   Zelfde opzet als het animatiesysteem van Elementalspel (nov 2026), nu op GSAP in plaats van een
   eigen klok, zodat tijdlijnen, bogen en veren er gratis bij zitten. */
const ANI = (() => {
  const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } })();
  const inst = { aan: true, vol: true, tempo: 1, gevecht: 'zoom' }; /* gevecht: hoe je gevechten van anderen ziet: 'zoom' (inzoomen, geen stenen), 'mens' (volledig als er een mens meevecht) of 'altijd' (Q, 28-12 21:10) */
  try { Object.assign(inst, JSON.parse(localStorage.getItem('risk3-ani') || '{}')); } catch {}
  const bewaar = () => { try { localStorage.setItem('risk3-ani', JSON.stringify(inst)); } catch {} };
  /* aan(): mogen er nu animaties spelen? Niet in een verborgen tabblad, niet als het spel vooruitspoelt. */
  let stil = false; const zetStil = v => { stil = !!v; };   // stil: dit scherm laat geen animaties zien (de telefoon als controller)
  const aan = () => inst.aan && !stil && !document.hidden && typeof gsap !== 'undefined';
  const lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- tekenlaag ---------- */
  let cv = null, ctx = null, W = 0, H = 0, dpr = 1, loopt = false;
  const lagen = [];
  const cam = { donker: 0 };
  const maat = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
  const doek = () => {
    if (cv && cv.isConnected) return true; if (!document.body) return false;
    cv = document.createElement('canvas'); cv.id = 'anidoek'; cv.setAttribute('aria-hidden', 'true');
    /* in een geopend dialoogvenster of op volledig scherm hoort de laag daar ook boven te liggen */
    (document.fullscreenElement || document.body).appendChild(cv); ctx = cv.getContext('2d'); maat(); return true;
  };
  document.addEventListener('fullscreenchange', () => { if (cv) (document.fullscreenElement || document.body).appendChild(cv); });

  /* stof: een getekend wolkje links en rechts, met een inktlijn, hetzelfde als op het grote slagveld. Dit is het enige effect bij een klap:
     vonken, flitsen en gloed zijn eruit (st-gloed, goedgekeurd door Q 28-12). m = hoe groot (1 is ongeveer 60 pixels), ver = hoe ver uit elkaar */
  const BOL = [[-15, 0, 12], [0, -8, 16], [17, -2, 12], [30, 3, 7]];
  const wolk = (x, y, m, k, t) => {
    const g = m * (t < .3 ? .5 + t * 1.7 : 1.01 - (t - .3) * 1.15); if (g <= .04) return;
    ctx.save(); ctx.translate(x + k * 46 * t * m, y - 14 * t * m); ctx.scale(k * g, g);
    for (const [kl, e] of [['#18121e', 4], ['#e9ddbd', 0]]) { ctx.fillStyle = kl; ctx.beginPath(); for (const [a, b, r] of BOL) { ctx.moveTo(a + r + e, b); ctx.arc(a, b, r + e, 0, 7); } ctx.fill(); }
    ctx.strokeStyle = '#18121e'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, -6, 9, .3, 1.9); ctx.moveTo(25, 0); ctx.arc(17, 0, 7, .2, 1.6); ctx.stroke(); ctx.restore();
  };
  const stof = (x, y, m = 1, ver = 26 * m) => {
    if (typeof gsap === 'undefined') return;
    const o = { t: 0 }, l = laag(() => { for (const k of [-1, 1]) wolk(x + k * ver, y, m, k, o.t); }); gsap.to(o, { t: 1, duration: .5, ease: 'power1.out', onComplete: () => weg(l) });
  };
  /* een laag: een functie die elk beeldje op het doek tekent tot hij false teruggeeft of wordt weggehaald */
  const laag = f => { const l = { f, aan: true }; lagen.push(l); start(); return l; };
  const weg = (...ls) => ls.forEach(l => l && (l.aan = false));

  /* ---------- camera ---------- */
  /* schudden: het element zelf trilt even en komt precies terug waar het stond */
  const wek = () => start(); /* de tekenlaag aanzetten, bijvoorbeeld voor cam.donker */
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
    if (!lagen.length && cam.donker <= .005) { gsap.ticker.remove(lus); loopt = false; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }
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
    RM, inst, bewaar, aan, zetStil, lerp, rnd, zetTempo,
    get ctx() { return ctx; }, get W() { return W; }, get H() { return H; }, cam,
    stof, laag, weg, wek, schud, hitstop, veilig,
    scene, scenes, maak, kiesVersie, versieVan, keuzes,
  };
})();
