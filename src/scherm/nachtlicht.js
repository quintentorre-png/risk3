/* NACHTLICHT · het bord van dit uur als één plaatje (onderdeel van NACHT). De grond, het land in kleur, de bergen en daken, het licht en de ramen worden
   op een doek buiten beeld samengevoegd. Dat plaatje ligt over het gewone bord, en dat hoeft dan niet meer getekend te worden: 's nachts is het bord
   dus lichter voor de computer dan overdag. Het samenvoegen gebeurt naast het spel (een Worker); lukt dat niet, dan gewoon hier.
   Alleen opnieuw als er iets verandert: een ander uur, een leger met een fakkel, een stad, een eigenaar of een schakelaar van BORDKEUS.
   Vuur geeft echt licht: rond elke vlam wordt de lichtkaart zelf licht geverfd, zodat je daar de echte kleuren van het land weer ziet. */
const NACHTLICHT = (() => {
  if (!NACHT.kan) return { bij() {}, plaat: () => '', hoog: '' };
  const EIGEN = WERELD_BORD.nacht, M = EIGEN ? EIGEN.map : 'assets/nacht/' /* het licht hoort bij de tekening van het bord */, [BB, BH] = WERELD_BORD.maat, vol = n => new URL(n, document.baseURI).href;
  /* per uur: de lichtkaart; dof = hoeveel donkerder verder van het vuur; vuur = hoe sterk het vuur is; land = hoe sterk de kleur van de eigenaar erbovenop komt; dim = hoeveel die kleur met de nacht mee donker wordt; ramen = welke branden; glim = maanlicht op water en sneeuw */
  const LICHT = { ochtend: { land: .15 }, avond: { dof: .22, vuur: .5, land: .12, dim: .8 }, schemer: { dof: .52, vuur: .8, land: .36, dim: .9, ramen: [0, 1], glim: .2 }, nacht: { dof: .62, vuur: .85, land: .62, dim: .85, ramen: [0, 1, 2], glim: .55 } };

  if (EIGEN) for (const u in LICHT) { const L = LICHT[u]; if (L.ramen) L.ramen = L.ramen.filter(i => i < EIGEN.ramen); if (!EIGEN.glim) L.glim = 0; }

  /* ---------- het samenvoegen zelf. Deze functie draait ook in de Worker en mag dus niets van buiten gebruiken ---------- */
  const bak = async (b, o, doek) => {
    const { W, H, BB, l } = o, nieuw = (w, h) => { const c = doek(w, h); return [c, c.getContext('2d')]; }, [plaat, x] = nieuw(W, H);
    x.imageSmoothingQuality = 'high'; for (const n of ['kaal', 'bezit', 'hoog']) if (b[n]) x.drawImage(b[n], 0, 0, W, H);
    /* de lichtkaart met de vuren erin; een kring licht is een paar vlakke treden met een ongelijke rand, zoals in een houtsnede */
    const w = b.licht.width, h = b.licht.height, k = w / BB, [kaart, y] = nieuw(w, h); y.drawImage(b.licht, 0, 0);
    if (o.vuur) { y.fillStyle = `rgba(16,20,58,${o.dof})`; y.fillRect(0, 0, w, h); y.globalAlpha = o.vuur;
      for (const [m, a] of [[1, .34], [.77, .5], [.52, .92]]) l.forEach(([X, Y, R, s], i) => { const r = R * k * m; y.fillStyle = `rgba(${s === 'blauw' ? '150,222,240' : '255,216,150'},${a})`; y.beginPath();
        for (let j = 0; j <= 48; j++) { const v = j / 48 * Math.PI * 2, q = r * (.93 + .035 * Math.sin(v * 5 + i * 2) + .025 * Math.sin(v * 11 + i * 5) + .01 * Math.sin(v * 23 + i)); y.lineTo(X * k + Math.cos(v) * q, Y * k + Math.sin(v) * q * .64); } y.fill(); }); }
    x.globalCompositeOperation = 'multiply'; x.drawImage(kaart, 0, 0, W, H); x.globalCompositeOperation = 'source-over';
    /* de kleur van de eigenaar nog eens, alleen op de grond: zo blijft goed te zien van wie een gebied is. De kleur krijgt hetzelfde licht als de grond (dim), anders wordt de nacht er licht van */
    if (b.bezit && o.land) { const [c, z] = nieuw(w, h); z.drawImage(b.bezit, 0, 0, w, h); if (o.dim) { z.globalCompositeOperation = 'multiply'; z.globalAlpha = o.dim; z.drawImage(kaart, 0, 0); z.globalAlpha = 1; z.globalCompositeOperation = 'destination-in'; z.drawImage(b.bezit, 0, 0, w, h); }
      z.globalCompositeOperation = 'destination-out'; z.drawImage(b.hoog, 0, 0, w, h); x.globalAlpha = o.land; x.drawImage(c, 0, 0, W, H); x.globalAlpha = 1; }
    o.ramen.forEach(i => x.drawImage(b['raam' + i], 0, 0, W, H)); if (o.glim) { x.globalAlpha = o.glim; x.drawImage(b.glim, 0, 0, W, H); x.globalAlpha = 1; }
    /* alleen wat omhoog steekt, met hetzelfde licht: voor een schuur of berg die voor een leger langs staat */
    const [hoog, z] = nieuw(w, h); z.drawImage(plaat, 0, 0, w, h); z.globalCompositeOperation = 'destination-in'; z.drawImage(b.hoog, 0, 0, w, h);
    return [plaat, hoog];
  };
  const WERK = `const bak=${bak.toString()};const oud={};
const haal=(n,u,w)=>{const s=u+w;if(!oud[n]||oud[n].s!==s)oud[n]={s,b:fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>createImageBitmap(b,w?{resizeWidth:w[0],resizeHeight:w[1],resizeQuality:'high'}:{}))};return oud[n].b};
onmessage=async e=>{const{nr,o,url,bezit}=e.data;try{const b={bezit};await Promise.all(Object.keys(url).map(async n=>{b[n]=await haal(n,url[n],n==='kaal'||n==='hoog'?[o.W,o.H]:0)}));
const c=await bak(b,o,(w,h)=>new OffscreenCanvas(w,h)),u=await Promise.all([c[0].convertToBlob({type:'image/jpeg',quality:.92}),c[1].convertToBlob({type:'image/webp',quality:.85})]);bezit&&bezit.close();postMessage({nr,u})}catch(f){postMessage({nr,fout:String(f)})}}`;
  let werker, wacht = {}, nr = 0;
  const maakWerker = () => { try { const w = new Worker(URL.createObjectURL(new Blob([WERK], { type: 'text/javascript' }))); w.onmessage = e => { const f = wacht[e.data.nr]; delete wacht[e.data.nr]; if (f) f(e.data); }; w.onerror = () => { werker = null; for (const n in wacht) { wacht[n]({ fout: 'werker' }); delete wacht[n]; } }; return w; } catch { return null; } };
  const plaatje = {}, laad = u => { const i = new Image(); i.src = u; return i.decode().then(() => i); }, hier = u => plaatje[u] ||= laad(u).catch(e => { delete plaatje[u]; throw e; });
  const maak = async (uur, l, bezit) => {
    const L = LICHT[uur], breed = NACHT.zuinig ? 1602 : Math.min(3000, Math.max(2402, Math.round(innerWidth * Math.min(2, devicePixelRatio || 1) * 1.2))), W = breed, H = Math.round(breed * BH / BB);
    const o = { W, H, BB, l, dof: L.dof || 0, vuur: L.vuur || 0, land: L.land, dim: L.dim || 0, ramen: L.ramen || [], glim: L.glim || 0 }, url = { kaal: vol(WERELD_BORD.kaal), hoog: vol(WERELD_BORD.hoog), licht: vol(`${M}licht-${uur}.webp`) };
    o.ramen.forEach(i => { url['raam' + i] = vol(`${M}ramen${i}.webp`); }); if (o.glim) url.glim = vol(M + 'glim.webp');
    const land = bezit ? await laad(bezit) : null; if (werker === undefined) werker = typeof OffscreenCanvas !== 'undefined' && typeof Worker !== 'undefined' ? maakWerker() : null;
    if (werker) { try { const kaart = land && await createImageBitmap(land, { resizeWidth: W, resizeHeight: H }), n = ++nr, q = await new Promise((ok, nee) => { wacht[n] = ok; try { werker.postMessage({ nr: n, o, url, bezit: kaart }, kaart ? [kaart] : []); } catch (e) { delete wacht[n]; nee(e); } }); if (q.u) return q.u; } catch {} werker = null; /* voortaan zonder */ }
    if (W > 2402) { o.W = 2402; o.H = BH; } const b = { bezit: land }; await Promise.all(Object.keys(url).map(async n => { b[n] = await hier(url[n]); }));
    const c = await bak(b, o, (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })); return Promise.all([['image/jpeg', .92], ['image/webp', .85]].map(([t, q], i) => new Promise(ok => c[i].toBlob(ok, t, q))));
  };

  /* ---------- op het bord ---------- */
  let sleutel = '', bezig = false, straks = null, ligt = null; /* ligt = { uur, plaat, hoog } wat er nu te zien is */
  const kaart = () => document.getElementById('kaart'), vak = () => kaart() && kaart().querySelector('#w-nacht');
  const plaatTekst = u => `<image href="${u}" width="${BB}" height="${BH}" preserveAspectRatio="none"/>`;
  const dekt = aan => { const k = kaart(); if (k) k.classList.toggle('nt-vol', aan); };
  const daken = () => document.querySelectorAll('.nt-hoog').forEach(e => e.setAttribute('href', ligt ? ligt.hoog : WERELD_BORD.hoog));
  const grond = () => { document.querySelectorAll('.nt-grond').forEach(e => { e.innerHTML = WERELD.grond(); }); }; /* een gebied dat omhoog staat (TIL) krijgt hetzelfde licht */
  const weg = l => l && setTimeout(() => [l.plaat, l.hoog].forEach(u => URL.revokeObjectURL(u)), 4000);
  /* een nieuw plaatje komt over het oude heen: bij een ander uur langzaam, anders meteen */
  const leg = (nieuw, ander) => {
    const g = vak(), was = ligt; ligt = nieuw; if (ander && !NACHT.stil()) setTimeout(grond, 1200); else grond(); if (!g) { weg(was); return; } const traag = ander && !NACHT.stil(), duur = traag ? 2400 : 0, oud = [...g.children]; daken();
    if (nieuw) { g.insertAdjacentHTML('beforeend', plaatTekst(nieuw.plaat)); const e = g.lastChild; if (traag) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duur, easing: 'ease-in-out' }); setTimeout(() => { oud.forEach(q => q.remove()); if (ligt && g.isConnected) dekt(true); weg(was); }, duur + 120); }
    else { dekt(false); oud.forEach(e => { if (traag) e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duur, easing: 'ease-in-out', fill: 'forwards' }); setTimeout(() => e.remove(), duur); }); weg(was); }
  };
  let laatste = null;
  const werk = async () => {
    straks = null; if (bezig) return; bezig = true;
    try { while (laatste) { const { s, uur, l, bezit } = laatste; laatste = null;
      if (uur === 'dag') { if (ligt) leg(null, true); setTimeout(() => { if (NACHT.doel === uur) NACHT.omkleden(uur); }, NACHT.stil() ? 0 : 700); continue; }
      const u = (await maak(uur, l, bezit)).map(b => URL.createObjectURL(b)); await Promise.all(u.map(q => laad(q).catch(() => {})));
      if (NACHT.doel !== uur || sleutel !== s && !laatste) { u.forEach(q => URL.revokeObjectURL(q)); continue; }
      const ander = !ligt || ligt.uur !== uur; leg({ uur, plaat: u[0], hoog: u[1] }, ander); if (ander) setTimeout(() => { if (NACHT.doel === uur) NACHT.omkleden(uur); }, NACHT.stil() ? 0 : 700);
      if (NACHT.zuinig) await new Promise(k => setTimeout(k, 600)); } }
    catch (e) { console.warn('nachtlicht', e); } bezig = false; if (laatste && !straks) straks = setTimeout(werk, 60);
  };
  /* WERELD vraagt dit na elke tekening: klopt het plaatje nog met de stand? */
  const bij = (k, uur, l) => {
    const g = vak(); if (g && ligt && !g.firstChild && ligt.uur !== 'dag') { g.innerHTML = plaatTekst(ligt.plaat); dekt(true); daken(); } /* het bord is opnieuw opgezet */
    const b = uur === 'dag' ? '' : (k.querySelector('#w-bezit') || { getAttribute: () => '' }).getAttribute('href') || '', s = [uur, uur === 'dag' ? '' : WERELD_BORD.hoog + NACHT.zuinig + l.map(q => q.slice(0, 3).map(Math.round)).join('|'), b].join('#'); if (s === sleutel) return;
    sleutel = s; laatste = { s, uur, l, bezit: b }; if (!bezig && !straks) straks = setTimeout(werk, 60);
  };
  return { bij, plaat: () => ligt ? plaatTekst(ligt.plaat) : '', get hoog() { return ligt ? ligt.hoog : ''; }, get klaar() { return !bezig && !straks && !laatste; } };
})();
