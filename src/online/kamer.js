/* ONLINE · samen één potje spelen, ieder op een eigen scherm

   Er is geen baas en geen server die het potje kent. Iedereen in de kamer heeft altijd de hele stand.
   - Wie een keuze maakt, voert die zelf uit en stuurt de nieuwe stand rond, met een volgnummer n dat telkens 1 hoger is.
     De hoogste n geldt. Sturen twee spelers precies tegelijk dezelfde n, dan wint bij iedereen dezelfde (de laagste w).
   - Elke 5 seconden zegt iedereen "ik ben er", met het nummer van de stand die hij heeft. Loopt iemand achter, omdat er een
     berichtje kwijt was of omdat hij weg was, dan stuurt een ander de laatste stand opnieuw. Zo haakt iedereen altijd weer aan.
   - De stand staat ook in de eigen browser. Verversen kan dus altijd, zelfs als iedereen tegelijk weg was.
   - Wie op welke plek zit gaat net zo rond: elke plek heeft een versie v, de hoogste geldt.
   - Computerspelers worden door één scherm bediend (eerst de tv, dan een speler). Valt dat weg, dan neemt een ander het over.
   De tv is een gewone deelnemer zonder plek: hij heeft de stand, maar mens(p) is er nooit waar.

   Het scherm (scherm.js) merkt hier weinig van: mens, bewaar, verder en naarBegin vragen het hier na. */
const ONLINE = (() => {
  const KLOP = 5000, WEG = 13000, TEKENS = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  const nummer = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const klant = nummer(), sinds = Date.now(), KLEUR = typeof PN === 'undefined' ? [] : [...PN];
  const opslag = (waar, k, v) => { try { const o = waar === 'tab' ? sessionStorage : localStorage; if (v === undefined) return JSON.parse(o.getItem(k)); if (v === null) o.removeItem(k); else o.setItem(k, JSON.stringify(v)); } catch { return null; } };

  let aan = false, tv = false, code = '', id = '', lijn = null, stoel = legeStoelen(), er = new Map(), bekend = false;
  let nu = null;                 // de laatste stand: {n, w, j (JSON), v, a}
  let rij = [], bezig = 0;       // standen van anderen die nog getoond moeten worden, en sinds wanneer er een animatie loopt
  let laatst = 0, wasDoen = null, teller = 0, tikker = null, lobby = true, antwoordKlok = null, melding = null, geladen = false, keten = Promise.resolve();
  const luister = []; const teken_ = () => luister.forEach(f => f());
  function legeStoelen() { return [0, 1, 2, 3].map(() => ({ id: '', naam: '', door: 0, v: 0, f: '' })); }

  /* ---------- wie is wie ---------- */
  const plek = () => tv ? -1 : stoel.findIndex(s => s.id && s.id === id);
  const erIs = p => { const s = stoel[p]; if (!s.id) return false; if (s.id === id) return true; const e = er.get(s.id); return !!e && Date.now() - e.t < WEG; };
  const wegSinds = p => { const s = stoel[p]; if (!s.id || erIs(p)) return 0; const e = er.get(s.id); return Date.now() - (e ? e.weg || e.t : sinds); };
  /* mag ik hier gaan zitten? In een lopend potje houdt wie wegviel zijn plek een minuut vast, ook als de computer intussen voor hem speelt */
  const vrij = p => { const s = stoel[p]; return p !== plek() && (!s.id || !erIs(p) && wegSinds(p) > (nu && !nu.e ? 60000 : 4000)); };
  const echt = p => aan && p >= 0 && !!stoel[p].id && !stoel[p].door;   // hier beslist een mens
  /* TWEE VERSIES IN EEN KAMER. Elk scherm rekent met zijn eigen regels, dus iedereen stuurt het stempel van zijn regels mee (BEWAARD.merk).
     Speelt er iemand mee met andere regels, of komt de stand daarvandaan, en staat er een nieuwere versie op de site dan ik heb? Dan ben ik de oude:
     ik doe geen zetten meer tot de speler de nieuwe versie laadt (balkje in lobby.js). Verversen brengt je terug op je plek. */
  const merk = () => typeof BEWAARD === 'undefined' ? '' : BEWAARD.merk();
  const anders = m => !!m && m !== merk();
  const afwijkt = () => { if (!aan) return false; if (nu && !nu.e && anders(nu.m)) return true; for (const [k, e] of er) if (Date.now() - e.t < WEG && anders(e.m) && (e.tv || stoel.some(s => s.id === k))) return true; return false; };
  const isOud = () => typeof VERS !== 'undefined' && !!VERS.nieuw && afwijkt();
  let gevraagd = 0; const versie = () => { if (typeof VERS === 'undefined' || !VERS.aan || VERS.nieuw || Date.now() - gevraagd < 15000 || !afwijkt()) return; gevraagd = Date.now(); VERS.kijk().then(() => na()); };
  const mijn = p => echt(p) && p === plek() && !isOud();
  /* welk scherm bedient de computerspelers? Eerst een scherm dat aan staat, dan de tv, dan op volgorde */
  const bediener = () => {
    const l = isOud() ? [] : [{ id, tv, z: !document.hidden, zit: plek() >= 0 }]; for (const [k, e] of er) if (Date.now() - e.t < WEG && !e.oud) l.push({ id: k, tv: e.tv, z: e.z, zit: stoel.some(s => s.id === k) });
    return l.filter(x => x.tv || x.zit).sort((a, b) => b.z - a.z || !!b.tv - !!a.tv || (a.id < b.id ? -1 : 1)).map(x => x.id);
  };
  /* wie is er aan zet: een plek, of -1 voor een computerspeler */
  const aanZet = () => { if (!S || S.einde) return null; const w = S.pol && S.pol.wacht; if (w) return w.nu && w.nu.geef && w.fase === 0 && echt(w.nu.naar) ? w.nu.naar : -1; if (S.spoor) { const nog = opzetNog(S), ik = plek(); return nog.includes(ik) && echt(ik) ? ik : nog.some(p => !echt(p)) ? -1 : nog.length ? nog[0] : null; } /* de opzet doet iedereen tegelijk: je bent zelf aan zet zolang je niet klaar bent */
    return S.vraag ? (echt(S.vraag.p) ? S.vraag.p : -1) : null; };
  const magDoen = () => {
    const p = aanZet(); if (p === null || isOud()) return false; if (p >= 0) return p === plek(); return magBots();
  };
  /* bedient dit scherm nu de computerspelers? */
  const magBots = () => {
    if (!lijn || !lijn.binnen) return false; const l = bediener(), i = l.indexOf(id); if (i < 0) return false;
    return i === 0 || Date.now() - laatst > 14000 + 5000 * i;   // de bediener doet niets: de volgende neemt het over
  };

  /* ---------- inpakken: de stand als kleine tekst ---------- */
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const pak = async j => { if (typeof CompressionStream === 'undefined') return 'j' + j; const r = new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('gzip'))); return 'z' + b64(new Uint8Array(await r.arrayBuffer())); };
  const uit = async s => { if (s[0] === 'j') return s.slice(1); const b = Uint8Array.from(atob(s.slice(1)), c => c.charCodeAt(0)); return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); };
  /* tekst van een ander komt op het scherm: haal alles weg waar je een pagina mee kunt veranderen */
  const veilig = j => JSON.parse(j, (k, x) => typeof x === 'string' ? x.replace(/[<>"'&`]/g, '') : x);
  const schoon = n => String(n || '').replace(/[^\p{L}\p{N} .-]/gu, '').trim().slice(0, 10);

  /* Was ik hier eerder in deze browser onder een ander nummer, en is dat nummer weg? Dan ben ik dat gewoon weer.
     Zo raakt niemand zijn plek kwijt door snel te verversen, een tweede tabblad of een pagina die te vroeg dichtging. */
  let mijnIds = [];
  const wasIk = () => { if (tv || plek() >= 0) return false; const s = stoel.find(x => x.id && mijnIds.includes(x.id) && !(er.get(x.id) && Date.now() - er.get(x.id).t < WEG)); if (!s) return false;
    id = s.id; opslag('tab', 'risk3-wie', id); bewaarKamer(); hier(); if (nu && !nu.e) { lobby = false; rij = []; toon({ ...nu, volgt: false }); } return true; };

  /* ---------- bewaren in de eigen browser ---------- */
  const bewaarKamer = () => { if (!code) return; const k = opslag('thuis', 'risk3-kamers') || {}; if (!mijnIds.includes(id)) mijnIds = [...mijnIds, id].slice(-8); k[code] = { id, mijn: mijnIds, tv, t: Date.now(), stoel, nu, bekend };
    for (const c of Object.keys(k).sort((a, b) => k[b].t - k[a].t).slice(6)) delete k[c]; opslag('thuis', 'risk3-kamers', k); };

  /* ---------- berichten ---------- */
  const hier = (vraag = 0) => lijn && lijn.stuur('hier', { id, k: klant, s: sinds, tv: tv ? 1 : 0, z: document.hidden ? 0 : 1, n: nu ? nu.n : 0, w: nu ? nu.w : '', stoel, bekend: bekend ? 1 : 0, vraag, m: merk(), oud: isOud() ? 1 : 0, ...(typeof BOD !== 'undefined' && BOD.pak().length ? { b: BOD.pak() } : {}) });
  const nieuwer = (n, w, dan) => !dan || n > dan.n || n === dan.n && w < dan.w;
  const stuurStand = () => { const x = nu; if (!x) return; keten = keten.then(async () => { if (nu !== x && nu.n - x.n > 3) return; const s = await pak(x.j); lijn && lijn.stuur('stand', { n: x.n, w: x.w, s, v: x.v, a: x.a, m: x.m }); }).catch(console.error); };
  /* welke van twee stoelen geldt? De hoogste v. Veranderden twee schermen hem tegelijk, dan kiest ieder scherm dezelfde: liever bezet dan leeg,
     dan het laagste nummer, dan de mens boven de computer die voor hem speelt, dan de naam. Zo blijft er nooit een verschil staan */
  const wint = (s, o) => s.v !== o.v ? s.v > o.v : s.id !== o.id ? !!s.id && (!o.id || s.id < o.id) : s.door !== o.door ? !s.door : s.naam !== o.naam ? s.naam < o.naam : (s.f || '') > (o.f || '');
  const stoelen = l => { let anders = false; const was = stoel.map(s => s.id), ik = plek(); if (Array.isArray(l)) l.slice(0, 4).forEach((s, p) => { if (!s || !(+s.v >= 0)) return;
      const x = { id: String(s.id || '').slice(0, 40), naam: schoon(s.naam), door: s.door ? 1 : 0, v: +s.v, f: FACTIE[s.f] ? s.f : '' }; if (!wint(x, stoel[p])) return; stoel[p] = x; anders = true; });
    if (anders) { namen(); bewaarKamer(); if (nu && !nu.e && geladen) wissel(was, ik); } return anders; };
  /* tijdens een potje: zeg wie er is aangeschoven of weg is. Koos een ander net dezelfde plek, dan kies ik opnieuw */
  const wissel = (was, ik) => (ik >= 0 || tv) && stoel.forEach((s, p) => { if (s.id === was[p]) return; if (p === ik) { if (s.id !== id) meld_(`${s.naam || KLEUR[p]} zit nu op die plek. Kies een andere.`); }
    else if (s.id && s.id !== id) meld_(`${s.naam || 'Iemand'} speelt nu verder als ${KLEUR[p]}.`); else if (!s.id) meld_(`De computer speelt verder als ${KLEUR[p]}.`); });
  const bericht = (soort, m) => {
    if (!m || !aan) return;
    if (soort === 'weg') { const e = er.get(m.id); if (e && e.k === m.k) { e.t = 0; e.weg = Date.now(); } na(); return; }
    if (soort === 'stand') { keten = keten.then(() => ontvang(m)).catch(console.error); return; }
    if (soort === 'wijs') { const p = aanZet(); if (p >= 0 && p !== null && stoel[p].id === m.id && typeof WIJS !== 'undefined') WIJS.hoor(m, p); return; }
    if (soort === 'bod') { if (typeof BOD !== 'undefined') BOD.hoor(m.b); return; }
    if (soort !== 'hier' || !m.id) return;
    /* een laat berichtje van mezelf van voor het verversen telt niet: een echt tweede tabblad meldt zich elke 5 seconden opnieuw */
    if (m.id === id && m.k !== klant && Date.now() - sinds < 4500) return;
    if (m.id === id && m.k !== klant) { /* zelfde speler in twee tabbladen: het nieuwste wordt een nieuwe speler */
      if (m.s < sinds || m.s === sinds && m.k < klant) { id = nummer(); opslag('tab', 'risk3-wie', id); er = new Map(); } hier(); if (m.id === id) return; }
    const nieuw = !er.has(m.id) || Date.now() - er.get(m.id).t > WEG;
    er.set(m.id, { t: Date.now(), k: m.k, z: m.z, tv: m.tv, m: String(m.m || ''), oud: m.oud }); if (m.bekend) bekend = true;
    if (m.b && typeof BOD !== 'undefined') BOD.hoor(m.b);
    stoelen(m.stoel); if (m.vraag || nieuw) setTimeout(() => hier(), 50 + Math.random() * 250);
    /* heeft de ander een oudere stand? Stuur de onze, tenzij iemand anders dat net al deed */
    if (nu && (m.n !== nu.n || m.w !== nu.w) && nieuwer(nu.n, nu.w, { n: m.n, w: m.w || '~' }) && !antwoordKlok) { const x = nu; antwoordKlok = setTimeout(() => { antwoordKlok = null; if (nu === x) stuurStand(); }, nu.w.startsWith(klant) ? 60 : 200 + Math.random() * 500); }
    na();
  };
  const ontvang = async m => {
    if (!(m.n > 0) || typeof m.s !== 'string' || typeof m.w !== 'string') return;
    if (nu && m.n === nu.n && m.w === nu.w && antwoordKlok) { clearTimeout(antwoordKlok); antwoordKlok = null; }
    if (!nieuwer(m.n, m.w, nu)) return;
    const j = await uit(m.s), s = veilig(j); if (s.v !== 3 || !Array.isArray(s.o) || !nieuwer(m.n, m.w, nu)) return;
    const volgt = nu && m.n === nu.n + 1; nu = { n: m.n, w: m.w, j: JSON.stringify(s), v: m.v ? veilig(JSON.stringify(m.v)) : null, a: m.a ? veilig(JSON.stringify(m.a)) : null, e: !!s.einde, m: String(m.m || '') }; bekend = true; laatst = Date.now(); bewaarKamer();
    if (!geladen || !tv && plek() < 0) { teken_(); return; }
    rij.push({ ...nu, volgt }); if (rij.length > 4) rij = [{ ...rij.at(-1), volgt: false }];
    if (!lobby || !nu.e) { lobby = false; if (!bezig) volgende(); } teken_();
  };

  /* ---------- de stand tonen ---------- */
  const namen = () => { for (let p = 0; p < 4; p++) PN[p] = aan && stoel[p].id && stoel[p].naam ? stoel[p].naam : KLEUR[p]; };
  const toon = x => {
    const nieuw = JSON.parse(x.j), stil = !!(nieuw.spoor && S && S.spoor && S.zaad === nieuw.zaad);   // midden in de opzet: ieder is met zijn eigen opzet bezig, dus niets afspelen en je eigen keuze laten staan
    clearTimeout(klok); aniNr++; const oud = S, nr = S && S.pol ? S.pol.nr : 0, volgt = !stil && !anders(x.m) && x.volgt && oud && x.v && x.a && !document.hidden && typeof REGIE !== 'undefined' && ANI.aan();
    if (!volgt && !stil && typeof REGIE !== 'undefined') REGIE.stop();
    if (!oud) logVan = 1e9; S = nieuw; if (S.spoor) draai(S, plek()); logVan = Math.min(logVan, S.log.length); if (!stil) { stapelTerug = []; ui = {}; } vlug = false; scherm = plek(); laatst = Date.now();
    for (const m of S.pol ? S.pol.praat : []) if (oud && m.nr > nr && m.van === plek() && m.ja !== undefined) meld_(`${PN[m.naar]} zegt ${m.ja ? 'ja' : 'nee'} tegen je voorstel.`);
    bezig = Date.now(); if (!oud && S.spoor && S.spoor.w.every((w, p) => !echt(p) || !w.n && !w.klaar)) setTimeout(BEGIN.speel, 0); /* de kamer begint */ naAni(volgt ? SAMEN.zonder(oud, S) : null, x.v || { t: 'x', p: 0 }, x.a || {});
  };
  const volgende = () => { const x = rij.shift(); if (!x) return false; if (rij.length > 2) { x.volgt = false; } toon(x); return true; };
  /* verder() in scherm.js vraagt: mag dit scherm nu zelf iets doen? */
  const door = () => { bezig = 0; if (rij.length) { volgende(); return false; } const p = plek(); if (p >= 0) scherm = p; wasDoen = magDoen(); na(); if (!wasDoen) { teken(); return false; } return true; };
  /* bewaar() in scherm.js: de stand is veranderd, stuur hem rond */
  const stuur = (v, a) => {
    if (!S) return; if (v) bezig = Date.now(); if (!S.spoor && !S.einde) S.mens = [0, 1, 2, 3].filter(p => stoel[p].id); /* wie later aanschoof telt mee als mens */ const j = JSON.stringify(S); if (nu && nu.j === j) return; rij = [];
    nu = { n: (nu ? nu.n : 0) + 1, w: `${klant}-${++teller}`, j, v: v ? JSON.parse(JSON.stringify(v)) : null, a: a ? JSON.parse(JSON.stringify(a)) : null, e: !!S.einde, m: merk() }; laatst = Date.now(); bewaarKamer(); stuurStand();
  };

  /* ---------- de klok: elke seconde kijken of er iets moet ---------- */
  const na = () => {
    if (!aan) return; versie(); if (geladen && wasIk()) return; const p = plek();
    /* nog geen potje: ga vanzelf op de eerste vrije plek zitten */
    if (!nu && bekend && !tv && p < 0 && naamIk() && geladen) { const q = stoel.findIndex(s => !s.id); if (q >= 0) { zit(q); return; } }
    if (S && !lobby && !tv && p < 0 && geladen) lobby = true;
    if (S && !lobby && !bezig && magDoen() !== wasDoen) { verder(); return; }
    document.title = document.hidden && S && !lobby && p >= 0 && aanZet() === p ? '● Jij bent aan de beurt' : 'TAROT III'; teken_();
  };
  let klop = 0; const tik_ = () => { if (!aan) return; if (Date.now() - klop >= KLOP - 100) { klop = Date.now(); hier(); } if (bezig && Date.now() - bezig > 12000) { bezig = 0; if (rij.length) volgende(); } na(); };
  const terugErbij = () => { if (!aan || document.hidden) return; lijn && lijn.wakker(); ikBenEr(); };
  const ikBenEr = () => { const p = plek(); if (p >= 0 && stoel[p].door) zetStoel(p, { door: 0 }); };

  /* ---------- plekken ---------- */
  const zetStoel = (p, x) => { stoel[p] = { ...stoel[p], ...x, v: stoel[p].v + 1 }; namen(); bewaarKamer(); hier(); if (S && !lobby && !bezig) verder(); teken_(); };
  const zit = p => {
    const o = plek(); if (o === p || !vrij(p) || !bekend) return; if (o >= 0) stoel[o] = { ...stoel[o], id: '', naam: '', door: 0, v: stoel[o].v + 1 }; /* de factie hoort bij de plek */
    zetStoel(p, { id, naam: naamIk(), door: 0 }); if (nu && !nu.e) { lobby = false; rij = []; toon({ ...nu, volgt: false }); }
  };
  /* f = de factie van die plek; alleen te ruilen voor het potje begint. Wie hem had krijgt wat jij had */
  const zetFactie = (p, f) => { if (!lobby || nu && !nu.e) return; f = FACTIE[f] ? f : ''; const was = stoel[p].f, q = stoel.findIndex(s => (s.f || '') === f); if (q >= 0 && q !== p) stoel[q] = { ...stoel[q], f: was, v: stoel[q].v + 1 }; zetStoel(p, { f }); };
  /* bij een nieuwe kamer wordt er geloot met de code, zodat elk scherm zonder overleg hetzelfde ziet */
  const loot = () => { if (stoel.some(s => s.f)) return; let z = [...code].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7); const l = lootFacties(() => (z = z * 1664525 + 1013904223 >>> 0) / 4294967296); stoel.forEach((s, p) => { s.f = l[p]; }); };
  const opstaan = p => zetStoel(p, { id: '', naam: '', door: 0 });
  const laatComputer = p => zetStoel(p, { door: 1 });
  const naamIk = () => schoon(opslag('thuis', 'risk3-naam'));
  const zetNaam = n => { opslag('thuis', 'risk3-naam', schoon(n)); const p = plek(); if (p >= 0) zetStoel(p, { naam: schoon(n) }); else na(); };
  const wijs = w => { if (lijn && nu) lijn.stuur('wijs', { id, n: nu.n, w }); };   // vluchtig: zie wijs.js
  const roep = (soort, x) => { if (lijn) lijn.stuur(soort, { id, ...x }); };
  const meld_ = t => { melding = { t, tot: Date.now() + 6000 }; teken_(); };

  /* ---------- openen, beginnen, weggaan ---------- */
  const open = (c, alsTv, nieuw) => {
    const was = (opslag('thuis', 'risk3-kamers') || {})[c]; aan = true; tv = !!alsTv; code = c; bekend = !!nieuw; lobby = true; geladen = false;
    id = opslag('tab', 'risk3-wie') || nummer(); mijnIds = was && !was.tv && !tv ? was.mijn || [was.id] : [];
    if (was && !nieuw) { stoel = was.stoel; nu = was.nu && JSON.parse(was.nu.j).v === 3 ? was.nu : null; /* een potje van de vorige regels kan niet verder */ }
    loot();
    history.replaceState(null, '', `${location.pathname}${location.search}#${tv ? 'tv' : 'kamer'}=${c}`); DRAAI.adres();
    document.body.classList.add('online'); document.body.classList.toggle('tv', tv); namen();
    lijn = new Lijn(c, { bericht, staat: ok => { if (ok) { klop = Date.now(); hier(1); if (nu && nu.w.startsWith(klant)) stuurStand(); } na(); } });
    clearInterval(tikker); tikker = setInterval(tik_, 1000); teken_();
    /* even luisteren wie er al is. Was ik hier eerder in deze browser en zit er niemand op mijn plek, dan ben ik dat weer */
    const klaar = () => { if (geladen || !aan) return; if (!lijn.binnen && Date.now() - begin0 < 6000) { setTimeout(klaar, 400); return; }
      geladen = true; if (was && (nu || was.bekend || stoel.some(s => s.id && mijnIds.includes(s.id)))) bekend = true; wasIk(); opslag('tab', 'risk3-wie', id); hier();
      if (nu && (tv || plek() >= 0)) { lobby = false; if (!S) { rij = []; toon({ ...nu, volgt: false }); } } ikBenEr(); na(); teken_(); };
    const begin0 = Date.now(); setTimeout(klaar, nieuw ? 0 : 1300);
  };
  const maak = alsTv => { const u = crypto.getRandomValues(new Uint32Array(5)); open([...u].map(x => TEKENS[x % TEKENS.length]).join(''), alsTv, true); };
  const start = sterkte => { if (!bekend) return; rij = []; lobby = false; S = nieuwSpel({ mens: [0, 1, 2, 3].filter(p => stoel[p].id), soort: 'dobbel', sterkte, factie: vasteFacties(stoel.map(s => s.f)) }); if (POL) nieuwePol(S); scherm = plek(); logVan = 0; stapelTerug = []; ui = {}; stuur(); verder(); scrollTo(0, 0); };
  /* een potje dat je alleen op dit scherm speelt wordt een kamer: jij houdt je plek, en vrienden kunnen een computerspeler overnemen */
  const vanHier = naam => {
    if (aan || !S || S.einde || S.mens.length !== 1) return false; const p = S.mens[0], N = S; if (naam) opslag('thuis', 'risk3-naam', schoon(naam)); clearTimeout(klok); aniNr++; if (typeof REGIE !== 'undefined') REGIE.stop();
    stoel = legeStoelen(); maak(false); stoel[p] = { id, naam: naamIk() || KLEUR[p], door: 0, v: 1 }; stoel.forEach((s, q) => { s.f = N.factie && N.factie[q] || ""; }); namen(); S = N; scherm = p; lobby = false; stapelTerug = []; ui = {}; stuur(); opslag('thuis', 'risk3-potje', null); verder(); return true;
  };
  /* terug naar het beginscherm. Je plek blijft van jou, tenzij je hem opgeeft */
  const weg = opgeven => { if (opgeven && plek() >= 0) opstaan(plek()); afscheid(); aan = false; setTimeout(() => { if (lijn) lijn.stop(); if (opgeven) { const k = opslag('thuis', 'risk3-kamers') || {}; delete k[code]; opslag('thuis', 'risk3-kamers', k); } history.replaceState(null, '', location.pathname + location.search); DRAAI.adres(); location.reload(); }, 150); };
  const afscheid = () => { if (aan && lijn) lijn.stuur('weg', { id, k: klant }); };
  const naarLobby = () => { clearTimeout(klok); aniNr++; if (typeof REGIE !== 'undefined') REGIE.stop(); lobby = true; teken_(); };
  const uitLink = () => { const m = /^#(kamer|tv)=([A-Za-z]{4,6})$/.exec(location.hash); return m && { tv: m[1] === 'tv', code: m[2].toUpperCase() }; };
  /* begin() in scherm.js: staat er een kamer in de link, dan openen we die in plaats van het bewaarde potje */
  const vanLink = () => { const l = uitLink(); if (!l) return false; addEventListener('load', () => open(l.code, l.tv)); return true; };
  if (typeof addEventListener === 'function' && typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (aan) hier(); na(); } else terugErbij(); });
    addEventListener('online', terugErbij); addEventListener('pageshow', e => { if (e.persisted) terugErbij(); }); addEventListener('pagehide', afscheid);
    for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (aan) ikBenEr(); }, true);
    addEventListener('hashchange', () => { const l = uitLink(); if (l && (l.code !== code || l.tv !== tv)) location.reload(); });
  }
  return { get aan() { return aan; }, get tv() { return tv; }, get code() { return code; }, get stoel() { return stoel; }, get lobby() { return lobby; }, get geladen() { return geladen; }, get bekend() { return bekend; }, get potje() { return !!nu && !nu.e; }, get stand() { if (!nu) return null; if (!nu.o) Object.defineProperty(nu, 'o', { value: JSON.parse(nu.j) }); return nu.o; }, vrij, zetFactie, vanHier, get n() { return nu ? nu.n : 0; },
    get oud() { return isOud(); }, get verbonden() { return !!lijn && lijn.binnen; }, get melding() { return melding && melding.tot > Date.now() ? melding.t : ''; }, get kleur() { return KLEUR; },
    get tvs() { let n = 0; for (const [, e] of er) if (e.tv && Date.now() - e.t < WEG) n++; return n; },
    mens: mijn, echt, erIs, wegSinds, plek, aanZet, magDoen, magBots, door, stuur, zit, opstaan, laatComputer, wijs, roep, ikBenEr, naamIk, zetNaam, meld: meld_, open, maak, start, weg, naarLobby, vanLink, bij: f => luister.push(f),
    kamers: () => Object.entries(opslag('thuis', 'risk3-kamers') || {}).filter(([, k]) => Date.now() - k.t < (k.nu && !k.nu.e ? 30 : 1) * 864e5) /* een potje dat nog loopt blijft een maand op het beginscherm liggen */.sort((a, b) => b[1].t - a[1].t).map(([c, k]) => ({ code: c, tv: k.tv })), _lijn: () => lijn };
})();
