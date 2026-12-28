/* OSCHERM · welk beeld hoort bij dit scherm: het gewone spel, de tv of de telefoon als controller?
   scherm.js roept na() aan zodra het getekend heeft. De tv en de telefoon lezen dan de stand en tekenen hun eigen beeld;
   het gewone scherm blijft eronder gewoon meedoen, zodat er maar één plek is waar keuzes worden verwerkt. */
const OSCHERM = (() => {
  let tvGezien = false, keuze = '';   // keuze: 'bord' of 'kaarten', als de speler zelf wisselt
  const klein = () => Math.min(innerWidth, innerHeight) < 600;
  const speelt = () => ONLINE.aan && !ONLINE.tv && !!S && !ONLINE.lobby && ONLINE.plek() >= 0;
  const isTel = () => speelt() && (keuze ? keuze === 'kaarten' : klein() && tvGezien) || ALLEEN.mag();
  let beurt = null; const na = () => { clearTimeout(beurt); beurt = setTimeout(teken, 0); };   // even wachten: dan weten we of er een animatie begint
  const teken = () => {
    DRAAI.bij();
    if (typeof DEALS !== 'undefined') DEALS.na();
    BOD.na();   // ligt er een voorstel klaar en ben ik aan zet, dan voert dit scherm het uit
    if (ONLINE.aan && ONLINE.tvs > 0) tvGezien = true;
    const tel = isTel(), was = document.body.classList.contains('telefoon');
    if (tel !== was) { document.body.classList.toggle('telefoon', tel); ALLEEN.zet(tel && !ONLINE.aan); ANI.zetStil(tel && ONLINE.aan); if (tel && typeof REGIE !== 'undefined') REGIE.stop(); TELEFOON.wissel(tel); if (S && !tel) { BORD.leg(); REGIE.sync(S); } }
    if (!ONLINE.aan) { if (tel) { ALLEEN.teken(); TELEFOON.teken(); } return; }
    if (ONLINE.tv) TV.teken(); else if (tel) TELEFOON.teken();
    WIJS.zend(tel ? TELEFOON.wijst() : null); WIJS.teken(); knop.hidden = !(speelt() && !tel && (klein() || keuze === 'bord'));
  };
  const knop = document.createElement('button'); knop.type = 'button'; knop.id = 'naarkaarten'; knop.textContent = 'Alleen mijn kaarten'; knop.hidden = true; document.getElementById('kop').appendChild(knop);
  const kies = k => { keuze = k; teken(); }; knop.addEventListener('click', () => kies('kaarten'));
  ONLINE.bij(na); addEventListener('resize', na); document.addEventListener('fullscreenchange', na);
  return { na, teken, kies, klein, get telefoon() { return isTel(); } };
})();
