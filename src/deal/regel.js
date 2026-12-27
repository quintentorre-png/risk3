/* Overgenomen uit het ontwerp van de weegschaal (voorstel 2, Q 27-12 19:01 UTC) met tools/neem_deal.py; pas het daar aan.
   WR.zetIk(p) zegt wie er aan het scherm zit. Het wegen zelf staat in src/bots/politiek.js. */
/* REGEL · wat er op de weegschaal ligt, wat mag en wat de ander ervan vindt. Weet niets van het beeld.
   De deal heet D. mij = wat ik krijg (de linker schaal), hem = wat de ander krijgt (de rechter schaal).
   D.straf = het gebied waar ik mee dreig, D.met = waarmee: 'oordeel' of 'aanval'. De vorm voor politiek.js komt uit voorstel(). */
const WR = (() => {
  let ik = 0;
  const NIEUW = () => ({ naar: undefined, mij: [], hem: [], straf: undefined, lang: true, fase: 'maak' });
  /* de symbolen in de la, met wat ze betekenen */
  const LA = [
    { id: 'kaart', k: 'kaart', naam: 'Kaart nu', nu: 1, uit: 'De ander trekt meteen een kaart. Kost je beurt en De Geliefden.' },
    { id: 'later', k: 'later', naam: 'Kaart later', uit: 'Een kaart via je volgende Geliefden. Een belofte.' },
    { id: 'wending', k: 'wending', naam: 'De Wending', gebied: 1, uit: 'Bescherming: komt hier Het Oordeel, dan schuift De Wending het weg. Een belofte.' },
    { id: 'vrede', k: 'vrede', naam: 'Vrede hier', gebied: 1, uit: 'Niet aanvallen in dit gebied en alles wat eraan grenst.' },
    { id: 'vriend', k: 'vrede', naam: 'Vrienden', uit: 'Elkaars land met rust laten, overal.' },
    { id: 'aanval', k: 'aanval', naam: 'Val aan', speler: 1, uit: 'Samen tegen een ander: val die speler aan. Kies wie.' },
    { id: 'dreigO', k: 'zwaard', met: 'oordeel', naam: 'Het Oordeel', gebied: 1, uit: 'Dreigen: zegt de ander nee, dan leg je Het Oordeel op dit gebied.' },
    { id: 'dreigA', k: 'zwaard', met: 'aanval', naam: 'Aanval', gebied: 1, uit: 'Dreigen: zegt de ander nee, dan val je dit gebied aan.' },
  ];
  const la = id => LA.find(t => t.id === id), dreigt = id => id === 'dreigO' || id === 'dreigA', idVan = t => t.k === 'zwaard' ? (t.met === 'oordeel' ? 'dreigO' : 'dreigA') : t.k === 'vrede' && t.f === undefined ? 'vriend' : t.k;
  const voorstel = (D, q = D.naar) => D.van !== undefined
    ? { van: D.van, naar: ik, geef: D.mij.map(kaal), vraag: D.hem.map(kaal), tot: tot(D), ...(D.straf === undefined ? {} : { straf: D.straf, met: D.met }) }
    : { van: ik, naar: q, geef: D.hem.map(kaal), vraag: D.mij.map(kaal), tot: tot(D), ...(D.straf === undefined ? {} : { straf: D.straf, met: D.met }) };
  const kaal = t => { const { k, f, q } = t, x = { k }; if (f !== undefined) x.f = f; if (q !== undefined) x.q = q; return x; };
  const tot = D => Math.min(REGELS.rondes, S.rd + (D.lang ? 1 : 0));
  const heeftBelofte = D => [...D.mij, ...D.hem].some(t => t.k === 'vrede' || t.k === 'aanval' || t.k === 'wending') || D.straf !== undefined;

  /* waarom iets niet mag, in gewone woorden; undefined = het mag */
  const magNiet = (D, id, kant, mijnBeurt) => {
    const ander = D.van !== undefined ? D.van : D.naar, wieN = ander === undefined ? 'De ander' : PN[ander];
    if (dreigt(id) && kant === 'mij') return 'Een dreigement leg je bij de ander in de schaal.';
    if (dreigt(id) && D.van !== undefined) return 'Dreigen doe je met een eigen voorstel.';
    if (id === 'kaart' && D.bond && kant === 'hem') return;
    if (id === 'kaart') {
      if (kant === 'mij') return `${wieN} kan dat alleen in zijn eigen beurt geven. Vraag een kaart later.`.replace('zijn eigen', 'een eigen');
      if (!mijnBeurt) return 'Dat kan alleen in je eigen beurt. Beloof een kaart later.';
      if (!S.hand[ik].includes(8) || !kanEffect(S, ik, 8, false)) return 'Daar heb je De Geliefden voor nodig.';
    }
  };
  /* welke gebieden kun je kiezen? q = met wie; is die nog niet gekozen (voorstel 2 en 3), dan die van iedereen */
  const kan = (id, kant, q) => {
    const and = q === undefined ? [0, 1, 2, 3].filter(r => r !== ik) : [q];
    if (id === 'wending') return kant === 'mij' ? van(S, ik) : and.flatMap(r => van(S, r));
    if (id === 'dreigO') return and.flatMap(r => van(S, r)); // Het Oordeel mag overal, en bluffen mag ook
    if (id === 'dreigA') return [...new Set(aanvallers(S, ik).flatMap(x => doelen(S, ik, x)))].filter(n => and.includes(S.o[n]));
    return T.flatMap((t, i) => [i, ...t.n].some(n => S.o[n] === ik || and.includes(S.o[n])) ? [i] : []);
  };
  /* leg een symbool op een schaal. Van elke soort ligt er hooguit één op een schaal */
  const leg = (D, id, kant, x = {}) => {
    if (dreigt(id)) { D.straf = x.f; D.met = la(id).met; D.hem = []; return; }
    const l = D[kant], k = la(id).k;
    if (kant === 'hem') D.straf = undefined;
    weg(l, t => t.k === k); l.push({ k, ...x, nr: ++nr });
  };
  let nr = 0; const weg = (l, f) => { for (let i = l.length - 1; i >= 0; i--) if (f(l[i])) l.splice(i, 1); };
  const haal = (D, kant, i) => { if (kant === 'zwaard') { D.straf = undefined; return { k: 'zwaard', met: D.met }; } return D[kant].splice(i, 1)[0]; };
  /* past dit bij speler q? (het land van rood beschermen is niets voor wit) */
  const past = (D, q) => ![...D.mij, ...D.hem].some(t => t.k === 'aanval' && t.q === q) && !D.hem.some(t => t.k === 'wending' && S.o[t.f] !== q) && (D.straf === undefined || S.o[D.straf] === q);

  /* het oordeel van q komt uit politiek.js; dat kent ook De Wending en het dreigen met Het Oordeel */
  const antwoordVan = (D, q) => { const v = voorstel(D, q);
    if (D.van !== undefined) { const r = [], e = som(S, q, v, K(q), r); return { x: e, d: e - .002, ja: e > .002, r }; }
    const o = oordeel(S, v), grens = v.straf === undefined ? kar(S, q).marge : 0; return { x: o.x, d: o.x - grens, ja: o.ja, r: o.r, tegen: o.tegen }; };

  /* wat vindt q ervan? d = hoe ver over de streep, st = zijn gezicht */
  const oog = {}; const K = q => oog[q] || (oog[q] = kijk(S, q)), schoon = () => { for (const q in oog) delete oog[q]; };
  const mening = (D, q) => {
    if (D.van === undefined && typeof mens === 'function' && (mens(q) || ONLINE.aan && ONLINE.echt(q))) return { st: !D.mij.length && !D.hem.length && D.straf === undefined ? 'leeg' : past(D, q) ? 'vraag' : 'past', d: 0 };
    if (D.van !== undefined) { if (!D.anders || typeof ONLINE !== 'undefined' && ONLINE.aan && ONLINE.echt(q)) return { st: 'wacht', d: 0 }; const e = antwoordVan(D, D.van); return { st: e.ja ? 'ja' : e.d > -.006 ? 'twijfel' : 'nee', d: e.d }; }
    if (!D.mij.length && !D.hem.length && D.straf === undefined) return { st: 'leeg', d: 0 };
    if (!past(D, q)) return { st: 'past', d: 0 };
    if (D.straf !== undefined && !D.mij.length) return { st: 'vraag', d: .004 };
    const o = antwoordVan(D, q), d = o.d;
    return { o, d, st: d > .003 ? (D.straf !== undefined ? 'bang' : 'ja') : d > -.006 ? 'twijfel' : 'nee' };
  };
  /* de stand van de balk in graden: rechts omlaag = de ander is tevreden */
  const hoek = m => m.st === 'leeg' || m.st === 'past' ? 0 : m.st === 'wacht' ? 5 : Math.tanh(m.d / .016) * 13;
  return { antwoordVan, dreigt, get ik() { return ik; }, zetIk: p => { ik = p; schoon(); }, NIEUW, LA, la, idVan, voorstel, heeftBelofte, magNiet, kan, leg, haal, past, mening, hoek, schoon };
})();
