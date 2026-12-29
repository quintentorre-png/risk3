/* BOD · voorstellen voor een deal, ook als een ander aan de beurt is (Q, 27-12 18:31 UTC).
   Een voorstel staat naast de stand, niet erin. Alleen het scherm dat aan zet is verandert de stand: dat voert een deal uit
   zodra de ander ja zegt. Zo schrijven er nooit twee schermen tegelijk en lopen de standen niet uit elkaar.
   Elk scherm kent alle voorstellen. Ze gaan meteen rond en nog eens mee met elke hartslag, dus een verloren berichtje geeft niet.
   Een voorstel: {id, van, naar, geef, vraag, straf, tot, rd, beurt, t, st, na}. st = open, ja, nee, weg (ingetrokken) of tegen (er kwam een tegenvoorstel).
   Klaar is een voorstel als zijn id in S.pol.bod staat; dat hoort bij de stand, dus niemand voert het nog een keer uit. */
const BOD = (() => {
  const RANG = { open: 0, ja: 1, nee: 2, tegen: 3, weg: 4 };
  let alle = new Map(), klok = null, teller = 0; const luister = [];
  const klaar = id => !!(S && S.pol && S.pol.bod && S.pol.bod.includes(id));
  const lijst = () => [...alle.values()];

  /* ---------- wat van een ander komt eerst nakijken ---------- */
  const heel = (x, tot) => Number.isInteger(x) && x >= 0 && x < tot;
  /* welke tekens er zijn staat bij de regels (DEALTEKENS in politiek.js): f = een gebied, q = een speler, 1 = moet erbij, 0 = mag erbij */
  const TEKENS = () => typeof DEALTEKENS !== 'undefined' ? DEALTEKENS : { kaart: {}, later: {}, legers: { f: 1 }, vrede: { f: 0 }, aanval: { q: 1 } };
  const teken1 = t => { const w = t && typeof t.k === 'string' && Object.hasOwn(TEKENS(), t.k) && TEKENS()[t.k]; if (!w) return null; const uit = { k: t.k };
    for (const [x, tot] of [['f', T.length], ['q', 4]]) { if (t[x] === undefined) { if (w[x]) return null; } else if (w[x] === undefined || !heel(t[x], tot)) return null; else uit[x] = t[x]; } return uit; };
  /* een dreigement: het gebied dat je anders aanvalt of waar je Het Oordeel legt (met) */
  const straf1 = s => s === undefined ? undefined : heel(s, T.length) ? s : null;
  const kant = l => Array.isArray(l) && l.length <= 8 && l.every(teken1) ? l.map(teken1) : null;
  const net = b => { if (!b || !/^[\w-]{3,60}$/.test(b.id) || !heel(b.van, 4) || !heel(b.naar, 4) || b.van === b.naar || !(b.st in RANG) || !heel(b.rd, 99) || !heel(b.beurt, 1e6) || !heel(b.tot, 99) || !heel(b.t, 1e14)) return null;
    const geef = kant(b.geef), vraag = kant(b.vraag), straf = straf1(b.straf); return geef && vraag && straf !== null && geef.length + vraag.length ? { id: b.id, van: b.van, naar: b.naar, geef, vraag, tot: b.tot, rd: b.rd, beurt: b.beurt, t: b.t, st: b.st, ...(straf === undefined ? {} : { straf, met: b.met === 'oordeel' ? 'oordeel' : 'aanval' }), ...(typeof b.na === 'string' ? { na: b.na.slice(0, 60) } : {}) } : null; };

  /* ---------- rondsturen en ontvangen ---------- */
  const pak = () => lijst().slice(-24);
  const zend = () => { if (ONLINE.aan) ONLINE.roep('bod', { b: pak() }); };
  const zet = b => { const o = alle.get(b.id); if (klaar(b.id) || o && RANG[b.st] <= RANG[o.st]) return false; alle.set(b.id, o ? { ...o, st: b.st } : b); return true; };
  const hoor = l => { let anders = false; if (S && Array.isArray(l)) for (const x of l.slice(0, 24)) { const b = net(x); if (b && !oud(b) && zet(b)) anders = true; } ruim(); if (anders) roep(); };
  const roep = () => { straks(); luister.forEach(f => f()); };

  /* een voorstel geldt in de ronde waarin het is gedaan. Is de beurt teruggegaan, dan is er een nieuw potje */
  const oud = b => !S || S.einde || S.rd > b.rd || S.beurt < b.beurt - 1;
  /* van elk tweetal telt alleen het nieuwste voorstel; een ouder blijft alleen liggen als er al ja op gezegd is */
  const ruim = () => { const l = lijst(); for (const b of l) if (klaar(b.id) || oud(b) || b.st !== 'ja' && l.some(x => x.van === b.van && x.naar === b.naar && x.t > b.t)) alle.delete(b.id); };

  /* ---------- wat een speler kan doen ---------- */
  const nieuw = v => ({ id: `${Date.now().toString(36)}-${++teller}-${Math.random().toString(36).slice(2, 8)}`, van: v.van, naar: v.naar, geef: v.geef || [], vraag: v.vraag || [], tot: v.tot === undefined ? S.rd : v.tot, rd: S.rd, beurt: S.beurt, t: Date.now(), st: 'open', ...(v.straf === undefined ? {} : { straf: v.straf, met: v.met }), ...(v.na ? { na: v.na } : {}) });
  /* een voorstel doen. Je vorige voorstel aan diezelfde speler vervalt, zodat er nooit twee tegelijk liggen */
  const doe = v => { const b = net(nieuw(v)); if (!b) return null; const l = lijst().filter(x => x.van === b.van && x.naar === b.naar); if (l.length) b.t = Math.max(b.t, ...l.map(x => x.t + 1)); alle.set(b.id, b); ruim(); zend(); roep(); return b.id; };
  /* antwoorden: 'ja', 'nee' of 'weg' (je eigen voorstel intrekken) */
  const zeg = (id, st) => { const b = alle.get(id); if (!b || b.st !== 'open' || !(st in RANG) || st === 'open') return false; b.st = st; zend(); roep(); return true; };
  /* een tegenvoorstel: het oude vervalt en er ligt een nieuw voorstel terug. geef en vraag zijn gezien vanuit wie het tegenvoorstel doet */
  const tegen = (id, v) => { const b = alle.get(id); if (!b || b.st !== 'open') return null; b.st = 'tegen'; return doe({ van: b.naar, naar: b.van, geef: v.geef, vraag: v.vraag, tot: v.tot === undefined ? b.tot : v.tot, na: b.id }); };
  const open = f => { ruim(); return lijst().filter(b => b.st === 'open' && f(b)); };

  /* ---------- uitvoeren: alleen op het scherm dat aan zet is, op een rustig moment ---------- */
  /* kaarten en legers geef je door er zelf een kaart voor te spelen, dus dat kan alleen in de beurt van wie het voorstel deed */
  const kan = b => typeof magDeal === 'function' ? magDeal(S, b) : !b.vraag.some(t => t.k === 'kaart' || t.k === 'legers')
    && b.geef.every(t => t.k === 'kaart' ? S.vraag.p === b.van && S.hand[b.van].includes(8) && kanEffect(S, b.van, 8, false) : t.k === 'legers' ? S.vraag.p === b.van && S.hand[b.van].includes(5) && kanEffect(S, b.van, 5, false) && S.o[t.f] === b.naar : true);
  const rustig = () => S && S.pol && !S.einde && S.fase === 'ronde' && S.vraag && S.vraag.t === 'beurt' && !S.pol.wacht && !(typeof REGIE !== 'undefined' && REGIE.bezig) && (!ONLINE.aan || !ONLINE.lobby && ONLINE.magDoen());
  const isMens = p => ONLINE.aan ? ONLINE.echt(p) : mens(p);
  const werk = () => {
    if (!S || !S.pol) { alle.clear(); return; }
    ruim(); if (!rustig()) { if (alle.size) klok = setTimeout(() => { klok = null; werk(); }, 400); return; } let anders = false; const oud_ = alle.size && ANI.aan() ? JSON.parse(JSON.stringify(S)) : null;
    for (const b of lijst()) {
      let ja = b.st === 'ja', o = null; const v = { van: b.van, naar: b.naar, geef: b.geef, vraag: b.vraag, tot: b.tot, ...(b.straf === undefined ? {} : { straf: b.straf, met: b.met }) };
      if (b.st === 'open') { if (isMens(b.naar)) continue; if (!kan(b)) continue; o = oordeel(S, v); ja = o.ja;
        if (!ja && o.tegen) { alle.set(b.id, { ...b, st: 'tegen' }); const t = nieuw({ van: b.naar, naar: b.van, geef: o.tegen.vraag, vraag: o.tegen.geef, tot: b.tot, na: b.id }); alle.set(t.id, t); } }
      if (ja && !kan(b)) continue;                                   // nog even bewaren: het kan pas in een andere beurt
      if (alle.get(b.id).st !== 'weg' && alle.get(b.id).st !== 'tegen') { verwerk(S, v, ja, o); if (ONLINE.aan && b.van === ONLINE.plek() && !oud_ && !document.body.classList.contains('telefoon') /* anders zegt de regie of DEALS het */) ONLINE.meld(`${PN[b.naar]} zegt ${ja ? 'ja' : 'nee'} tegen je voorstel.`); }
      (S.pol.bod = S.pol.bod || []).push(b.id); if (S.pol.bod.length > 40) S.pol.bod.shift(); alle.delete(b.id); anders = true;
      if (S.vraag.t !== 'beurt') break;
    }
    if (!anders) return;
    stapelTerug = [];                                               // een deal kun je niet terugdraaien met Terug
    zend(); bewaar(); naAni(oud_, { t: 'x', p: S.vraag ? S.vraag.p : 0 }, {}); /* de regie laat Akkoord of nee zien */ luister.forEach(f => f());
  };
  const straks = () => { if (!klok) klok = setTimeout(() => { klok = null; werk(); }, 0); };
  return { doe, zeg, tegen, hoor, pak, na: () => { if (alle.size) straks(); }, voor: p => open(b => b.naar === p), van: p => open(b => b.van === p), alles: () => { ruim(); return lijst(); }, bij: f => luister.push(f) };
})();
