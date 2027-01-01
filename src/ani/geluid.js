/* GELUID · geluid bij elke beweging (m-geluid) en een tikje op de telefoon (m-trillen)
   Alles wordt ter plekke gemaakt met de Web Audio API: geen geluidsbestanden, niets te laden.
   Bot op hout voor de stenen, papier voor kaarten, een klok bij een zegel. Elke speler heeft
   zijn eigen twee noten, zodat je hoort wie er iets doet. De tegel Geluid in het menu zet het uit. */
const GELUID = (() => {
  let ac = null, uit = null, ruisBuf = null;
  const aan = () => ANI.inst.geluid !== false;
  const ctx = () => {
    if (ac) return ac;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { ac = new AC(); } catch { return null; }
    uit = ac.createGain(); uit.gain.value = .5; uit.connect(ac.destination);
    ruisBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = ruisBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ac;
  };
  /* browsers laten pas geluid toe na een tik van de speler */
  const wek = () => { const c = ctx(); if (c && c.state === 'suspended') c.resume(); };
  if (typeof addEventListener === 'function') addEventListener('pointerdown', wek, { capture: true, passive: true });

  /* een toon: frequentie, duur, golfvorm, sterkte, begin (tellen vanaf nu), eindfrequentie */
  const toon = (f, duur, vorm = 'sine', v = .3, t = 0, f2) => {
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + t;
    o.type = vorm; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + duur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .008); g.gain.exponentialRampToValueAtTime(.0008, t0 + duur);
    o.connect(g).connect(uit); o.start(t0); o.stop(t0 + duur + .02);
  };
  /* ruis door een filter: tik, veeg of dreun */
  const ruis = (duur, soort, f, q = 1, v = .3, t = 0, f2) => {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), t0 = ac.currentTime + t;
    s.buffer = ruisBuf; s.loop = true; fl.type = soort; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + duur); fl.Q.value = q;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .006); g.gain.exponentialRampToValueAtTime(.0008, t0 + duur);
    s.connect(fl).connect(g).connect(uit); s.start(t0, Math.random() * .5); s.stop(t0 + duur + .02);
  };

  const NOTEN = [[392, 587], [330, 494], [294, 440], [349, 523]]; /* per speler twee noten */
  const wijsje = (p, t = 0, v = .16) => { const n = NOTEN[p] || [262, 311]; toon(n[0], .16, 'triangle', v, t); toon(n[1], .24, 'triangle', v, t + .11); };
  const bot = (t = 0, v = .35) => { ruis(.05, 'bandpass', 1900 + Math.random() * 900, 6, v, t); toon(240 + Math.random() * 60, .05, 'sine', v * .5, t, 120); };
  const papier = (t = 0) => ruis(.16, 'highpass', 2500, .7, .16, t, 6000);
  const klok = (t = 0, f = 660, v = .22) => { [1, 2.01, 2.99, 4.2].forEach((k, i) => toon(f * k, 1.6 - i * .25, 'sine', v / (i + 1), t)); };
  const dreun = (t = 0, v = .7) => { toon(95, .5, 'sine', v, t, 38); ruis(.35, 'lowpass', 500, .7, v * .6, t, 80); };
  const klap = (t = 0) => { ruis(.07, 'bandpass', 900, 2, .4, t); toon(150, .09, 'square', .12, t, 70); };

  const BIJ = {
    kaart: e => { papier(); wijsje(e.p, .08); },
    /* een kaart die op tafel wordt gelegd */
    leg: () => { papier(); ruis(.09, 'lowpass', 420, 1, .3, .02, 120); },
    worp: e => { const n = e.g && e.g.st ? e.g.st[0].length + e.g.st[1].length : 4; for (let i = 0; i < n; i++) { bot(i * .045 + Math.random() * .02); bot(.3 + i * .05 + Math.random() * .03, .22); } },
    doden: e => { const n = Math.min(6, (e.dA || 0) + (e.dV || 0)); for (let i = 0; i < n; i++) klap(.24 + i * .16); },
    verover: e => { dreun(.3, .4); if (e.naar >= 0) wijsje(e.naar, .45, .2); },
    afgeslagen: () => dreun(0, .3),
    aanval: e => { toon(196, .12, 'sawtooth', .08, 0); toon(262, .2, 'sawtooth', .08, .1); if (e.p >= 0) wijsje(e.p, .25, .1); },
    loop: () => { for (let i = 0; i < 3; i++) ruis(.05, 'lowpass', 700, 1, .18, i * .11); },
    plaats: () => bot(0, .2),
    bouw: () => { for (let i = 0; i < 3; i++) bot(i * .16, .4); },
    'muur-zet': () => toon(90, .5, 'square', .06, 0, 60),
    'oordeel-leg': () => toon(110, .8, 'sawtooth', .1, 0, 70),
    'oordeel-valt': () => { dreun(1.9, .9); ruis(1.1, 'lowpass', 1800, .5, .3, 1.95, 120); },
    'oordeel-klap': () => { dreun(0, .9); ruis(1.1, 'lowpass', 1800, .5, .3, .05, 120); },
    'zegel-open': () => klok(0, 523),
    /* vleugelslagen, en een roep als hij aankomt */
    arend: () => { for (let i = 0; i < 4; i++) ruis(.2, 'lowpass', 900, .8, .2, i * .42, 260); [1.5, 1.72].forEach((t, i) => toon(2100 - i * 250, .3, 'triangle', .1, t, 1150)); },
    zegel: e => { klok(0, 784, .14); if (e.naar >= 0) wijsje(e.naar, .2); },
    ronde: () => { klok(0, 262, .25); klok(.5, 392, .15); },
    beurt: e => { if (e.p >= 0) wijsje(e.p); },
    pas: () => papier(),
    bijna: () => { [0, .22, .9, 1.12].forEach(t => toon(62, .16, 'sine', .7, t, 40)); },
    upgrade: () => { papier(); toon(523, .12, 'triangle', .14, .15); toon(784, .3, 'triangle', .14, .25); },
    einde: e => { const p = e.p >= 0 ? e.p : 0; wijsje(p, 0, .22); wijsje(p, .4, .22); klok(.8, 523, .3); },
  };
  const TRIL = { kaart: 12, 'oordeel-valt': 160 };

  const speel = (naam, e) => {
    if (TRIL[naam] && aan() && navigator.vibrate) { try { navigator.vibrate(TRIL[naam]); } catch {} }
    if (!aan() || !BIJ[naam]) return; const c = ctx(); if (!c || c.state !== 'running') return;
    try { BIJ[naam](e || {}); } catch (f) { console.error(f); }
  };

  /* de knop in de kop */
  if (typeof addEventListener === 'function') addEventListener('load', () => {
    const k = document.getElementById('kop'); if (!k) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'geluid';
    const zet = () => { b.textContent = aan() ? 'Geluid aan' : 'Geluid uit'; b.setAttribute('aria-pressed', aan()); };
    b.addEventListener('click', () => { ANI.inst.geluid = !aan(); ANI.bewaar(); zet(); if (aan()) { wek(); setTimeout(() => speel('zegel', { naar: -1 }), 60); } });
    zet(); k.appendChild(b);
  });
  return { speel, aan };
})();
