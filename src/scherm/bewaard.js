/* BEWAARD · het potje met computerspelers dat klaarligt om verder te spelen (Q, 28-12 23:00 UTC: "als je een game met bots verlaat, moet die gewoon opgeslagen worden").
   Er is er altijd hooguit een. Na elke zet schrijft bewaar() in scherm.js hem weg; verlaten of het tabblad sluiten verandert daar niets aan. Een nieuw potje
   schrijft eroverheen, en een potje dat is afgelopen telt niet meer mee. Op het beginscherm ligt dan de kaart Verder (titel.js).
     schrijf(x)   bewaar { S, scherm, tempo, logVan }          wis()     gooi weg
     lees(ook)    het potje als je er echt mee verder kunt, anders null. ook: ook een potje dat al is afgelopen (na verversen zie je dan de winnaar weer)
     bezig        zat dit tabblad in het potje? Dan brengt verversen je er meteen in terug; anders kom je op het beginscherm
   DE REGELS VERANDEREN NOG VAAK. Bij elk potje staat daarom een stempel van de regels waarmee het gespeeld is. Klopt dat niet meer, dan spelen computers op een
   kopie eerst een stukje door. Gaat dat goed, dan kun je verder; gaat het mis, dan ligt de kaart er niet en loopt het spel dus ook nooit vast. */
const BEWAARD = (() => {
  const SLEUTEL = 'risk3-potje', TAB = 'risk3-bezig', kopie = x => JSON.parse(JSON.stringify(x));
  let stempel = '', gezien = '', goed = false;
  /* een getal dat verandert zodra het bord of een regel verandert */
  const merk = () => {
    if (stempel) return stempel; let h = 5381; const tel = t => { for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; };
    tel(JSON.stringify([REGELS, CAT, DECK, T.map(t => [t.t, t.s, t.n])])); for (const l of [STAP, ANTW, { nieuwSpel, loop, hertel, spoorKlaar }]) for (const k in l) tel(k + l[k]);
    return stempel = BORDDATA.naam + '-' + h.toString(36);
  };
  /* past de stand op dit bord en op deze vragen? */
  const vorm = S => S && S.v === 1 && [S.o, S.a, S.c].every(l => Array.isArray(l) && l.length === NV) && [S.hand, S.stapel, S.af, S.up, S.mana].every(l => Array.isArray(l) && l.length === 4) && Array.isArray(S.mens) && S.mens.length > 0 && Array.isArray(S.log) && !!(S.einde || S.vraag);
  /* proefspelen op een kopie: ongeveer een ronde, of zolang het vlot gaat */
  const proef = x => {
    const P = kopie(x.S), tot = performance.now() + 500; if (P.einde) return true; oudPotje(P); if (POL && !P.pol) nieuwePol(P); P.sterkte = 1;
    for (let i = 0; i < 40 && !P.einde && performance.now() < tot; i++) { if (!P.vraag || !ANTW[P.vraag.t]) return false; if (POL && P.vraag.t === 'beurt' && P.fase === 'ronde') politiek(P, P.vraag.p); (POL ? zet2 : antwoord)(P, bedenk(P)); if (P.mana.some(m => !(m >= 0)) || P.a.some(a => !(a >= 0))) return false; }
    return true;
  };
  const kan = x => {
    if (!vorm(x.S)) return false; if (x.st === merk()) return true; if (x.st && !x.st.startsWith(BORDDATA.naam + '-')) return false; /* een potje op het andere bord */
    try { return proef(x); } catch (e) { console.warn('het bewaarde potje past niet meer bij de regels', e); return false; }
  };
  const lees = ook => {
    try { const j = localStorage.getItem(SLEUTEL); if (!j) return null; const x = JSON.parse(j); if (!x || !x.S || x.S.einde && !ook) return null; if (j !== gezien) { goed = kan(x); gezien = j; } return goed ? x : null; } catch { return null; }
  };
  const schrijf = x => { try { localStorage.setItem(SLEUTEL, JSON.stringify({ ...x, st: merk() })); sessionStorage.setItem(TAB, 1); } catch {} };
  const wis = () => { try { localStorage.removeItem(SLEUTEL); } catch {} };
  /* het tempo mag je ook op het beginscherm kiezen */
  const tempo = t => { try { const x = JSON.parse(localStorage.getItem(SLEUTEL)); if (x && x.S) localStorage.setItem(SLEUTEL, JSON.stringify({ ...x, tempo: t })); } catch {} };
  return { schrijf, lees, wis, tempo, merk, get bezig() { try { return !!sessionStorage.getItem(TAB); } catch { return false; } }, set bezig(ja) { try { if (ja) sessionStorage.setItem(TAB, 1); else sessionStorage.removeItem(TAB); } catch {} } };
})();
