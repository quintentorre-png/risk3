/* KAMER · samen een potje spelen, ieder op een eigen scherm. Zelfde idee als src/online/kamer.js van het gewone spel, maar klein:
   - Er is geen baas. Iedereen heeft altijd de hele stand, met een volgnummer n. Wie een keuze maakt voert hem zelf uit, telt er 1 bij op en
     stuurt de nieuwe stand rond. De hoogste n geldt; zijn er twee gelijk, dan wint bij iedereen dezelfde (de laagste w).
   - Elke 4 seconden zegt iedereen "hier", met zijn n en de stoelen. Loopt iemand achter, dan krijgt hij de stand opnieuw.
   - De stand staat ook in de eigen browser, dus verversen of even wegvallen kan altijd.
   - Een scherm speelt voor de computers: het eerste van wie er is. Valt dat weg, dan neemt een ander het over.
   De lijn zelf is src/online/lijn.js. Kamers heten n-CODE, zodat ze nooit botsen met die van het gewone spel. */
const KAMER = (() => {
  const KLOP = 4000, WEG = 13000, TEKENS = 'ABCDEFGHJKMNPQRSTUVWXYZ', KAMERS = 'tarot3-nieuw-kamers', KLEUR = [...PN];
  const nummer = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const lees = (o, k) => { try { return JSON.parse(o.getItem(k)); } catch (e) { return null; } }, schrijf = (o, k, v) => { try { o.setItem(k, JSON.stringify(v)); } catch (e) { /* mag niet overal */ } };
  const leeg = () => [0, 1, 2, 3].map(() => ({ id: '', naam: '', comp: 0, v: 0 }));
  /* alles van een ander komt op het scherm: haal weg waar je een pagina mee kunt veranderen */
  const schoon = n => String(n || '').replace(/[^\p{L}\p{N} .-]/gu, '').trim().slice(0, 10);
  const veilig = j => JSON.parse(j, (k, x) => typeof x === 'string' ? x.replace(/[<>"&`]/g, '') : x);
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const pak = async j => typeof CompressionStream === 'undefined' ? 'j' + j : 'z' + b64(new Uint8Array(await new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()));
  const pakUit = async s => s[0] === 'j' ? s.slice(1) : new Response(new Blob([Uint8Array.from(atob(s.slice(1)), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();

  const K = { aan: false, code: '', id: '', lijn: null, stoel: leeg(), n: 0, w: '', er: new Map(), lobby: true, botKlok: 0, tik: 0, antwoord: 0, laatst: 0, keten: Promise.resolve(),
    plek: () => K.stoel.findIndex(s => s.id && s.id === K.id),
    erIs: p => { const s = K.stoel[p]; return !!s.id && (s.id === K.id || Date.now() - (K.er.get(s.id)?.t || 0) < WEG); },
    mensen: () => [0, 1, 2, 3].filter(p => K.stoel[p].id && !K.stoel[p].comp),
    /* een vrije plek, of een die de computer speelt omdat de speler weg is */
    vrij: p => p !== K.plek() && (!K.stoel[p].id || !K.erIs(p) && (!!K.stoel[p].comp || (!K.n || !S || !!S.einde) && Date.now() - K.sinds > WEG)),
    link: () => `${location.origin}${location.pathname}${BORDNAAM === "twee-poorten" ? "" : "?bord=" + BORDNAAM}#kamer=${K.code}`,
    bewaar() { const l = lees(localStorage, KAMERS) || {}; l[K.code] = { id: K.id, stoel: K.stoel, n: K.n, w: K.w, S: K.n ? S : null, t: Date.now() }; for (const c of Object.keys(l).sort((a, b) => l[b].t - l[a].t).slice(3)) delete l[c]; schrijf(localStorage, KAMERS, l); },
    /* de mensen en hun namen volgen uit de stoelen */
    namen() { K.stoel.forEach((s, p) => { PN[p] = s.id && !s.comp && s.naam || KLEUR[p]; }); if (S && K.n) S.mens = K.mensen(); zicht = K.plek(); },

    open(code) { K.stop(); clearTimeout(klok); K.code = code || Array.from({ length: 4 }, () => TEKENS[Math.floor(Math.random() * TEKENS.length)]).join(''); K.aan = true; K.lobby = true; K.n = 0; K.w = ''; K.stoel = leeg(); K.er.clear(); S = null; ui = {}; terug = []; uitslagTot = 0; haast = false; tempo = 1;
      const oud = (lees(localStorage, KAMERS) || {})[K.code], tab = lees(sessionStorage, 'tarot3-nieuw-wie'); K.id = tab || nummer(); schrijf(sessionStorage, 'tarot3-nieuw-wie', K.id);
      K.eerder = oud && oud.id !== K.id ? oud.id : ''; if (oud) { K.stoel = oud.stoel; if (oud.S && oud.S.v === 2 && oud.S.bord === BORDNAAM) { S = oud.S; K.n = oud.n; K.w = oud.w; K.lobby = K.plek() < 0; } }
      try { history.replaceState(null, '', '#kamer=' + K.code); } catch (e) { /* niet nodig */ }
      K.sinds = Date.now(); K.lijn = new Lijn('n-' + K.code, { bericht: K.bericht, staat: aan => { if (aan) K.hier(1); LOBBY.ververs(); } });
      K.tik = setInterval(K.klop, KLOP); K.namen(); if (K.n && !K.lobby) { VEL.weg(); verder(); } else LOBBY.toon(); },
    stop() { if (!K.aan) return; clearInterval(K.tik); clearTimeout(K.botKlok); clearTimeout(K.antwoord); clearTimeout(klok); K.lijn.stop(); K.aan = false; KLEUR.forEach((n, p) => { PN[p] = n; }); S = null; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* niet nodig */ } },

    hier(vraag) { K.lijn.stuur('hier', { id: K.id, n: K.n, w: K.w, stoel: K.stoel, z: document.hidden ? 0 : 1, vraag: vraag ? 1 : 0 }); },
    klop() { /* was ik hier eerder in deze browser, en is dat nummer weg? Dan ben ik dat weer */
      if (K.eerder && K.plek() < 0 && Date.now() - K.sinds > 3000) { const p = K.stoel.findIndex(s => s.id === K.eerder); if (p >= 0 && !K.er.has(K.eerder)) { K.id = K.eerder; schrijf(sessionStorage, 'tarot3-nieuw-wie', K.id); if (K.n) K.lobby = false; K.na(); } K.eerder = ''; }
      const ik = K.plek(); if (ik >= 0 && K.stoel[ik].comp && K.lijn.binnen && !document.hidden) K.zet(ik, { comp: 0 }); /* terug van weggeweest */
      K.hier(); LOBBY.ververs(); if (S && !K.lobby && !S.einde && !uitslagTot && !S.mens.includes(S.vraag.p)) K.bot(); },

    /* stoelen: per plek geldt de hoogste v */
    zet(p, x) { K.stoel[p] = { ...K.stoel[p], ...x, v: K.stoel[p].v + 1 }; K.na(); K.hier(); },
    ga(p, naam) { const was = K.plek(), n = schoon(naam); if (was === p) { K.zet(p, { naam: n, comp: 0 }); return; } if (!K.vrij(p)) return; if (was >= 0) K.stoel[was] = { id: '', naam: '', comp: 0, v: K.stoel[was].v + 1 }; K.zet(p, { id: K.id, naam: n, comp: 0 }); },
    /* iemand is weg: de computer speelt voor die plek tot hij terug is */
    neemOver(p) { if (!K.erIs(p)) K.zet(p, { comp: 1 }); },
    na() { K.namen(); K.bewaar(); LOBBY.ververs(); if (S && K.n && !K.lobby && !uitslagTot) { const open = B.kan.length; if (!S.einde && !S.mens.includes(S.vraag.p)) verder(); else if (!VEL.soort && !(aanZet() && open)) teken(); } },

    begin() { S = nieuwSpel({ mens: K.mensen() }); K.lobby = false; VEL.weg(); ui = {}; terug = []; K.stuur(); K.hier(); K.namen(); verder(); },
    stuur() { if (!S) return; K.namen(); K.n++; K.w = nummer(); K.laatst = Date.now(); K.bewaar(); K.zend(); },
    zend() { const n = K.n, w = K.w, j = JSON.stringify(S); K.keten = K.keten.then(async () => { const d = await pak(j); if (n === K.n && w === K.w && K.aan) K.lijn.stuur('stand', { n, w, d }); }).catch(console.error); },

    bericht(soort, m) { if (!K.aan || !m) return;
      if (soort === 'hier') { if (typeof m.id !== 'string' || m.id === K.id) return; const nieuw = !K.er.has(m.id); K.er.set(m.id, { t: Date.now(), z: m.z }); let anders = false;
        if (Array.isArray(m.stoel)) m.stoel.slice(0, 4).forEach((s, p) => { const i = K.stoel[p]; if (!s || !(s.v > i.v || s.v === i.v && String(s.id) < i.id)) return; K.stoel[p] = { id: String(s.id || '').replace(/[^a-z0-9]/g, ''), naam: schoon(s.naam), comp: s.comp ? 1 : 0, v: +s.v || 0 }; anders = true; });
        if (anders) K.na(); else if (nieuw) LOBBY.ververs(); if (m.vraag) setTimeout(() => K.aan && K.hier(), Math.random() * 300);
        if (K.n > m.n || K.n === m.n && K.w < m.w) { clearTimeout(K.antwoord); K.antwoord = setTimeout(K.zend, Math.random() * 500); } return; }
      if (soort === 'stand') K.keten = K.keten.then(async () => { const beter = () => m.n > K.n || m.n === K.n && m.w < K.w; if (m.n === K.n && m.w === K.w) clearTimeout(K.antwoord); if (!beter() || typeof m.d !== 'string') return; const s = veilig(await pakUit(m.d)); if (!K.aan || !beter() || s.v !== 2 || s.bord !== BORDNAAM) return; K.ontvang(s, m.n, String(m.w)); }).catch(console.error); },
    ontvang(s, n, w) { const eerste = !K.n, nieuwPotje = S && S.einde && !s.einde; S = s; K.n = n; K.w = w; K.laatst = Date.now(); K.namen(); K.bewaar(); terug = []; uitslagTot = 0; clearTimeout(klok); $('strijd').hidden = true;
      if (K.plek() < 0) { LOBBY.ververs(); return; } if (K.lobby && (eerste || !s.einde)) { K.lobby = false; VEL.weg(); } if (nieuwPotje || VEL.soort === 'kaarten') VEL.weg(); if (K.lobby) { LOBBY.ververs(); return; } na(1); },

    /* wie speelt voor de computers: schermen die aanstaan eerst, dan op volgorde */
    bediener() { const l = [{ id: K.id, z: document.hidden ? 0 : 1 }]; for (const [id, e] of K.er) if (Date.now() - e.t < WEG) l.push({ id, z: e.z }); return l.filter(x => K.stoel.some(s => s.id === x.id)).sort((a, b) => b.z - a.z || (a.id < b.id ? -1 : 1)).map(x => x.id); },
    bot() { clearTimeout(K.botKlok); const doe = () => { if (!K.aan || K.lobby || !S || S.einde || uitslagTot || S.mens.includes(S.vraag.p) || !K.lijn.binnen) return; const i = K.bediener().indexOf(K.id); if (i === 0 || i > 0 && Date.now() - K.laatst > 12000 + 4000 * i) zetBot(); }; K.botKlok = setTimeout(doe, botPauze()); },
  };
  return K;
})();
