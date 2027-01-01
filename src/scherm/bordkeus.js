/* BORDKEUS · hoe rustig het bord is, met drie schakelaars die je elk moment kunt omzetten, ook midden in een beurt (Q, 28-12 22:17 UTC).
     land   Rustig land: dezelfde tekening met veel minder inktlijntjes (tools/rustig_bord.py)
     kleur  Land in kleur: over elk gebied ligt een vlakke waas in de kleur van de eigenaar (BEZIT.beeld)
     een    Eén poppetje per leger, een paard vanaf vijf (WERELD.zicht en WERELD.rij); in een gevecht zie je nog steeds iedereen
   Grote getallen staan altijd aan en wolken zijn er niet meer; daar is geen schakelaar voor (Q, 28-12 22:12).
   Elk scherm onthoudt zijn eigen keuze. Dit verandert alleen wat je ziet, nooit de stand. De knop en de kaart zelf staan in bordblad.js. */
const BORDKEUS = (() => {
  const WB = typeof WERELD_BORD !== 'undefined' ? WERELD_BORD : null, MAP = WB && WB.rustig /* de map met de rustige tekening van dit bord, als die er is */, GEWOON = WB && { kaal: WB.kaal, hoog: WB.hoog };
  const keus = { land: false, kleur: true, een: false };
  try { const b = JSON.parse(localStorage.getItem('risk3-bord') || '{}'); for (const k in keus) if (typeof b[k] === 'boolean') keus[k] = b[k]; } catch {}
  if (!MAP) keus.land = false; /* dit bord heeft geen rustige tekening */
  /* welke tekening er ligt. Met alleen kleur loopt de onderrand van een erf zacht uit, anders zie je daar een rechte naad */
  const beelden = () => !WB ? null : keus.land ? { kaal: MAP + 'rustig-kaal.webp', hoog: MAP + 'rustig-hoog.webp' } : { kaal: GEWOON.kaal, hoog: keus.kleur && MAP ? MAP + 'hoog-zacht.webp' : GEWOON.hoog };
  const leg = () => { if (WB) Object.assign(WB, beelden()); };
  /* eerst ophalen en uitpakken, dan pas wisselen: zo is het bord nooit even leeg */
  const klaar = l => Promise.all(l.map(n => { const i = new Image(); i.src = n; return i.decode().catch(() => {}); }));
  let beurt = 0;
  const zet = async (k, aan) => {
    if (!(k in keus) || keus[k] === aan) return; keus[k] = aan; try { localStorage.setItem('risk3-bord', JSON.stringify(keus)); } catch {}
    const nr = ++beurt; if (WB && k !== 'een') await klaar(Object.values(beelden())); if (nr !== beurt) return; leg(); WERELD.herkleed();
  };
  leg();
  return { aan: k => keus[k], zet, kan: k => k !== 'land' || !!MAP, get beelden() { return Object.values(beelden() || {}); } };
})();
