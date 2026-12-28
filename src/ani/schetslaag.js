/* SCHETSLAAG · speelt een scène uit SCHETS (de schetsen van ronde 2) af boven het echte bord
   De schets tekent op het doek van ANI, precies over de kaart. Het bord en de legers tekent hij niet zelf:
   die liggen er echt onder. Zoomt de schets in, dan zoomt het echte bord mee (BORD.cam).
   Een scène verandert nooit de stand; hij krijgt alleen mee wie er speelt en om welke gebieden het gaat. */
const SCHETSLAAG = (() => {
  const { S: SC_, B, KL, DK, W, H, h } = SCHETS;
  const beeld = (sleutel, pad) => { const i = new Image(); i.onload = () => { B[sleutel] = i; }; i.src = pad; return i; };
  /* de beelden die de schetsen nodig hebben, uit de beelden van het spel zelf */
  beeld('kaart', typeof WERELD_BORD !== 'undefined' ? WERELD_BORD.kaal : 'assets/bord/kaart.webp'); beeld('z-achter', 'assets/zegel/achter.webp');
  const STUK = [0, 1, 2, 3].map(p => beeld('leger' + p, `assets/stuk/leger${p}.webp`));
  [0, 1, 2, 3].forEach(p => beeld('ruiter' + p, `assets/stuk/ruiter${p}.webp`));
  beeld('legerb', 'assets/stuk/legerb.webp');
  ['kelkD', 'kelkD-m', 'water', 'druppel', 'zeehoek'].forEach(n => beeld(n, `assets/mana/${n}.webp`));
  ['vesting', 'boerderij', 'schutterstoren'].forEach(n => beeld(n, `assets/stad/${n}.webp`)); ['hart', 'klok'].forEach(n => beeld(n, `assets/schets/${n}.webp`));
  [0, 1, 2, 3].forEach(p => beeld('rug' + p, `assets/kaart/rug/${p}.webp`)); /* elke speler een eigen rug (Q 28-12 13:56) */
  /* de rug van een kaart, voor kaarten die getrokken worden */
  { const d = B.rug = document.createElement('canvas'); d.width = 280; d.height = 480; const x = d.getContext('2d'); x.fillStyle = '#16243f'; x.fillRect(0, 0, 280, 480); x.strokeStyle = '#18121e'; x.lineWidth = 10; x.strokeRect(5, 5, 270, 470); x.strokeStyle = '#e2b33c'; x.lineWidth = 4; x.strokeRect(20, 20, 240, 440); x.translate(140, 240); x.rotate(Math.PI / 4); x.strokeRect(-46, -46, 92, 92); x.fillStyle = '#e2b33c'; x.fillRect(-16, -16, 32, 32); }

  const donker = k => '#' + [1, 3, 5].map(i => Math.round(parseInt(k.substr(i, 2), 16) * .42).toString(16).padStart(2, '0')).join('');
  /* de schetsen kennen vier spelers met vaste kleuren: dat worden de kleuren van het spel. Scènes over één speler
     tekenen altijd "speler 0": daar zetten we de speler neer om wie het gaat. */
  const wie = (p, p2) => {
    for (let i = 0; i < 4; i++) { KL[i] = PC[i]; DK[i] = donker(PC[i]); }
    const q = p == null || p < 0 ? 0 : p; KL[0] = PC[q]; DK[0] = donker(PC[q]); if (STUK[q].complete) B.leger0 = STUK[q]; SCHETS.zet({ wie: PN[q] });
    /* een tweede speler in de scène (bondgenoot, of wie zijn zegel verliest) staat op plek 1 */
    const r = p2 == null || p2 < 0 ? 1 : p2; KL[1] = PC[r]; DK[1] = donker(PC[r]); if (STUK[r].complete) B.leger1 = STUK[r];
  };

  /* de camera van de schets stuurt het echte bord */
  const cam = (x, y, z, vrij) => {
    if (!vrij) { x = Math.max(W / 2 / z, Math.min(W - W / 2 / z, x)); y = Math.max(H / 2 / z, Math.min(H - H / 2 / z, y)); }
    BORD.cam(x, y, z, [W / 2, H / 2]);
  };
  /* Een ander bord dan Kruisvuur (WERELD_BORD) heeft een andere maat. Twee soorten schetsen:
     - toneel: de schets tekent op zijn eigen doek van 1635 bij 1090 en weet niets van het bord (een kaart in het midden, het hart).
       Dat doek leggen we midden op het scherm, hoe het bord ook staat.
     - de rest tekent op plekken van het bord: die krijgt het thuisvenster van dit bord als kader voor zijn camera. */
  const ANDER = typeof WERELD_BORD !== 'undefined', TONEEL = new Set(['upA', 'kaA', 'hrA', 'geB', 'geE']);
  const toneel = th => { const k = Math.min(th.w / W, th.h / H); return { k, x: th.x + (th.w - W * k) / 2, y: th.y + (th.h - H * k) / 2 }; };
  /* o.p: de speler om wie het gaat; o.zet: wat de schets verder moet weten (boerderijen, zegels, kosten);
     o.vast: de schets blijft van de camera af en tekent mee met hoe het bord nu staat (ook ingezoomd in een gevecht) */
  const teken = (sc, t, o) => {
    const c = ANI.ctx, k = BORD.kaart(); if (!c || !k) return;
    /* vast: teken door het venster zoals het bord nu staat; anders door het thuisvenster, en stuurt de schets zelf de camera */
    const n = BORD.vbTekst().split(' ').map(Number), th = BORD.thuisVb(), tn = ANDER && o.toneel ? toneel(th) : null, v = o.vast && !tn ? { x: n[0], y: n[1], w: n[2], h: n[3] } : th;
    const r = k.getBoundingClientRect(), s = Math.min(r.width / v.w, r.height / v.h); if (!s) return;
    c.save(); c.translate(r.left + (r.width - v.w * s) / 2, r.top + (r.height - v.h * s) / 2); c.scale(s, s); c.translate(-v.x, -v.y);
    c.beginPath(); c.rect(v.x, v.y, v.w, v.h); c.clip();
    let camS = cam, kader = null;
    if (tn) { c.translate(tn.x, tn.y); c.scale(tn.k, tn.k); camS = (x, y, z, vrij) => { if (!vrij) { x = Math.max(W / 2 / z, Math.min(W - W / 2 / z, x)); y = Math.max(H / 2 / z, Math.min(H - H / 2 / z, y)); } BORD.cam(tn.x + x * tn.k, tn.y + y * tn.k, z, [th.x + th.w / 2, th.y + th.h / 2]); }; }
    else if (ANDER) { kader = th; camS = (x, y, z, vrij) => { if (!vrij) { x = Math.max(th.x + th.w / 2 / z, Math.min(th.x + th.w - th.w / 2 / z, x)); y = Math.max(th.y + th.h / 2 / z, Math.min(th.y + th.h - th.h / 2 / z, y)); } BORD.cam(x, y, z, [th.x + th.w / 2, th.y + th.h / 2]); }; }
    if (!o.zelf) wie(o.p, o.p2); SCHETS.zet(Object.assign({ c, kader, basis: c.getTransform(), haak: Object.assign(o.vast ? { vast: true } : { cam: camS }, o.geenStuk ? { geenStuk: true } : null) }, o.zet));
    try { sc.f(t); } catch (e) { if (!teken.fout) { teken.fout = true; console.error('schets', e); } }
    c.restore();
  };
  /* opBord(f): teken met het gereedschap van de schetsen op het bord zoals het nu staat, ook ingezoomd (voor wat er altijd ligt, zoals de manapot) */
  const opBord = f => teken({ f }, 0, { vast: true, geenStuk: true, p: null, zelf: true });
  /* speel(scène, duur, o): een tijdlijn die de schets van begin tot eind laat zien. Zonder duur: zo lang als de schets zelf. */
  const speel = (sc, duur, o = {}) => {
    if (typeof sc === 'string') { if (TONEEL.has(sc)) o = Object.assign({ toneel: true }, o); sc = SC_[sc]; }
    const klok = { t: 0 }; let l = null;
    const uit = () => { if (l) { ANI.weg(l); l = null; if (!o.vast) BORD.camUit(0); } };
    return gsap.timeline({ onInterrupt: uit })
      .call(() => { if (!l) l = ANI.laag(() => teken(sc, klok.t, o)); })
      .to(klok, { t: sc.d, duration: duur || sc.d, ease: 'none' })
      .call(uit);
  };

  /* ---------- kaarten als beeld, voor het upgraden: dezelfde kaart als overal in het spel ---------- */
  const alsData = pad => new Promise(res => {
    const i = new Image(); i.onerror = () => res('');
    i.onload = () => { const d = document.createElement('canvas'); d.width = i.naturalWidth; d.height = i.naturalHeight; d.getContext('2d').drawImage(i, 0, 0); try { res(d.toDataURL('image/jpeg', .86)); } catch { res(''); } };
    i.src = pad;
  });
  const KD = {};
  const kaartDoek = (kaart, goud) => {
    const sl = kaart + (goud ? 'g' : ''); if (KD[sl]) return KD[sl];
    const d = KD[sl] = document.createElement('canvas'); d.width = 420; d.height = 720;
    const x = d.getContext('2d'), k = 420 / 144; let plaat = null;
    if (SC.HEEL) { x.fillStyle = '#efe3c4'; x.fillRect(0, 0, 420, 720); const i = new Image(); i.onload = () => x.drawImage(i, 0, 0, 420, 720); i.src = SC.heelPad(kaart, goud); return d; }
    /* de tekst zetten we er zelf op: in een los beeld doet het lettertype van het spel niet mee */
    const verf = () => {
      x.globalCompositeOperation = 'source-over'; x.fillStyle = '#efe3c4'; x.fillRect(0, 0, 420, 720);
      if (plaat) x.drawImage(plaat, -6 * k, -6 * k, 156 * k, 262 * k);
      const naam = KAART[kaart][0]; x.textAlign = 'center'; x.fillStyle = SC.INK;
      x.font = `700 ${(naam.length > 13 ? 18 : 22) * k}px "Grenze Gotisch",serif`; x.fillText(naam, 210, (82 + 124) * k);
      x.font = `600 ${16 * k}px "Grenze Gotisch",serif`; x.fillText(['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][NR[kaart]] || '', 210, (107 + 124) * k);
      /* de kant met de upgrade is het negatief van de kaart (Q, 27-12) */
      if (goud) { x.globalCompositeOperation = 'difference'; x.fillStyle = '#fff'; x.fillRect(0, 0, 420, 720); x.globalCompositeOperation = 'source-over'; }
    };
    let svg = SC.kaartSvg(kaart, {}).replace(/<text[^>]*>[^<]*<\/text>/g, '').replace('<svg ', '<svg width="156" height="262" ');
    const m = /href="([^"]+)"/.exec(svg);
    (m ? alsData(m[1]) : Promise.resolve('')).then(data => {
      if (m) svg = svg.replace(m[1], data);
      const i = new Image(); i.onload = () => { plaat = i; verf(); };
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
    verf();
    return d;
  };
  /* zet de kaart klaar die in de schets van het upgraden omdraait */
  /* de kaarten van De Herinnering: de stapel waaruit gekozen wordt, en de kaart zelf als lamp */
  const stapelBeeld = (lijst, opw) => { B['k11-1'] = kaartDoek(1, false); return lijst.map((c, i) => { B['hr' + i] = kaartDoek(c, opw(c)); return 'hr' + i; }); };
  const kaarten = kaart => { B['opm-v'] = B['k7-1'] = kaartDoek(kaart, false); B['opm-a'] = kaartDoek(kaart, true); };

  /* ---------- zegels in de gekozen vorm (B): los beeld voor de strook onder het bord ---------- */
  const ZNAAM = { kroon: 'hoofdstad', stad: 'steden', land: 'gebieden', holy: 'holy', hs: 'tweede', graan: 'boer', arend: 'arend', ring: 'rond' };
  const zegelSleutel = k => ZNAAM[k.replace(/\d$/, '')] || 'tweede';
  const ZU = {};
  const zegelUrl = k => {
    if (k === 'heide') return 'assets/zegel/heide.webp'; /* het zegel Heide is een los beeld (tools/zegel_heide.py), de rest tekent de schets */
    const z = zegelSleutel(k); if (ZU[z]) return ZU[z];
    const d = document.createElement('canvas'); d.width = d.height = 144; const x = d.getContext('2d');
    SCHETS.zet({ c: x, basis: new DOMMatrix(), haak: {} }); h.met(() => h.zegelB(z, 64), 70, 68);
    return ZU[z] = d.toDataURL('image/png');
  };
  /* het zwaard van het oordeel, als los beeld voor op het bord: het hangt met de punt omlaag aan een touw */
  let zwUrl = '';
  const zwaardSvg = (s = .42) => {
    if (!zwUrl) { const d = document.createElement('canvas'); d.width = 170; d.height = 430; const x = d.getContext('2d'); x.translate(85, 126); SCHETS.zet({ c: x, basis: new DOMMatrix(), haak: {} }); h.zwaard(1, 0, 0); zwUrl = d.toDataURL('image/png'); }
    return `<g class="w-zwaard"><path d="M0-1400V${-118 * s}" stroke="#18121e" stroke-width="5" fill="none"/><path d="M0-1400V${-118 * s}" stroke="#b8935a" stroke-width="2.6" fill="none" stroke-dasharray="5 3"/><image href="${zwUrl}" x="${-85 * s}" y="${-126 * s}" width="${170 * s}" height="${430 * s}"/></g>`;
  };
  /* de strook: elk open zegel krijgt het getekende zegel, met een rand in de kleur van de eigenaar */
  const kleedZegels = S => {
    if (!S || !S.h) return;
    document.querySelectorAll('#zegels button[data-k]').forEach(b => {
      const k = b.dataset.k, svg = b.querySelector('svg'); if (!svg || !(k in S.h)) return;
      const i = document.createElement('img'); i.className = 'zegel-b'; i.alt = ''; i.src = zegelUrl(k);
      i.style.setProperty('--c', S.h[k] < 0 ? 'transparent' : PC[S.h[k]]); svg.replaceWith(i);
    });
  };
  /* het lettertype van de zegels moet er zijn voor het eerste zegel getekend wordt */
  if (document.fonts && document.fonts.load) document.fonts.load('700 40px "Grenze Gotisch"').then(() => { for (const k in ZU) delete ZU[k]; if (typeof S !== 'undefined' && S) kleedZegels(S); }).catch(() => {});

  return { speel, opBord, stapelBeeld, wie, kaarten, kaartDoek, zegelSleutel, zegelUrl, kleedZegels, zwaardSvg, h, W, H };
})();
