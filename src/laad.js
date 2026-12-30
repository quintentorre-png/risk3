/* Laadt het spel in vaste volgorde. Er is geen bouwstap: elk bestand is een gewoon script en ze delen hun namen.
   Volgorde: de kaart, de regels, de computerspelers, de animaties, het scherm. */
/* de lettertypes zitten in lib/letters/letters.css zelf (tools/letters.py); zet ze meteen klaar, ook voor tekst die op een doek getekend wordt */
if (document.fonts) document.fonts.forEach(f => f.load().catch(() => {}));
(() => {
  const basis = document.currentScript.src.replace(/laad\.js.*$/, ''), v = '';
  /* welk bord: De slang is de standaard (sinds 28-12). Het oude bord Kruisvuur blijft bereikbaar met ?bord=kruisvuur achter de link */
  const slang = !/[?&]bord=kruisvuur\b/.test(location.search);
  const lijst = [
    '../lib/gsap/gsap.min.js', '../lib/gsap/MotionPathPlugin.min.js', '../lib/gsap/DrawSVGPlugin.min.js', '../lib/gsap/CustomEase.min.js',
    slang ? 'regels/kaart-slang.js' : 'regels/kaart.js', 'regels/engine.js',
    ...(slang ? ['scherm/wereld-data-slang.js'] : ['scherm/wereld-data.js', 'scherm/wereld-kelk.js' /* de kelkvorm hoort alleen bij Kruisvuur */]), 'scherm/bordkeus.js', 'scherm/bezit.js', 'scherm/wereld-leven.js', 'scherm/huis.js', 'scherm/symbool.js', 'scherm/nacht.js', 'scherm/nachtlicht.js', 'scherm/nachtleven.js', 'scherm/uren.js', 'scherm/arend.js', 'scherm/staan.js', 'scherm/omweg.js', 'scherm/wereld.js', 'scherm/grens.js', 'scherm/inkt.js', 'scherm/til.js', 'scherm/kies.js', 'scherm/dieren.js', 'scherm/vogels.js',
    'bots/brein.js', 'bots/ai.js', 'bots/stijl.js', 'bots/politiek.js', 'bots/vooruit.js', 'bots/dealidee.js',
    'ani/kern.js', 'ani/bord.js', 'ani/diepte.js', 'ani/scenes/hulp.js', 'ani/leger.js', 'ani/boos.js', 'ani/geluid.js', 'ani/regie.js', 'ani/melding.js', 'ani/scenes/deals.js',
    'ani/scenes/gevecht.js', 'ani/scenes/legers.js', 'ani/scenes/bouw.js', 'ani/scenes/oordeel.js', 'ani/scenes/muur.js', 'ani/scenes/beurt.js', 'ani/schets.js', 'ani/schetslaag.js', 'ani/volgorde.js', 'ani/scenes/ronde2.js', 'ani/scenes/winst.js', 'ani/scenes/ronde2b.js', 'ani/scenes/ronde3.js', 'ani/scenes/herinnering.js', 'ani/scenes/opzetval.js', 'ani/scenes/huisstijl.js', 'ani/scenes/rondemarker.js', 'ani/scenes/groot.js', 'ani/scenes/laatste.js', 'ani/scenes/oogst.js', 'ani/scenes/buig.js', 'ani/scenes/geliefden.js', 'ani/scenes/begin.js', 'ani/scenes/arend.js', 'ani/manapot.js',
    'online/instelling.js', 'online/lijn.js', 'online/kamer.js', 'online/beeld.js', 'online/wijs.js', 'online/bod.js',
    'scherm/praat.js', 'scherm/veldnaam.js', 'scherm/spelerkaart.js', 'scherm/uitlegkaart.js', 'scherm/uitleg.js', 'scherm/zegelrij.js', 'scherm/zegelopen.js', 'scherm/eerstehand.js', 'scherm/kaartkeus.js', 'scherm/cijfers.js', 'scherm/winnaar.js', 'scherm/manakeus.js', 'scherm/slagtoneel.js', 'scherm/slagveld.js', 'scherm/opzetvak.js', 'scherm/vechtvak.js', 'scherm/muur.js', 'scherm/legerblad.js', 'scherm/aanvalstap.js', 'scherm/samenopzet.js', 'scherm/bewaard.js', 'scherm/scherm.js', 'ani/kijkdoos.js', 'ani/speelkaarten.js', 'ani/speelkaarten-zes.js', 'ani/speelkaart-vrouw.js', 'ani/kaartvel.js', 'ani/kaartdraai.js', 'scherm/landschap-data.js', 'scherm/landschap-doek.js', 'scherm/landschap-leven.js', 'scherm/landschap.js', 'scherm/titel.js', 'scherm/zijkant.js', 'scherm/beurtbord.js', 'scherm/vaandel.js', 'scherm/handplek.js', 'scherm/kaartrand.js', 'scherm/bordblad.js', 'scherm/loskaart.js', 'scherm/tafel.js', 'deal/regel.js', 'deal/teken.js', 'deal/dingen.js', 'deal/pop.js', 'deal/voorstel.js', 'deal/dealscherm.js', 'deal/seinen.js', 'scherm/toren.js', 'scherm/logboek.js', 'scherm/kaartblad.js', 'scherm/menublad.js', 'ani/hemel.js', 'scherm/toetsen.js', 'ani/hand.js', 'ani/poppen.js', 'ani/poppen-stukjes.js', 'ani/rust.js', 'ani/vaan.js', 'ani/menu.js', 'scherm/vooraf.js', 'ani/oorlogslog.js', 'ani/film.js', 'ani/terugblik.js', 'ani/lab-schermen.js', 'ani/lab.js',
    '../lib/qr/qrcode.js', 'online/tv.js', 'online/telefoon-kaart.js', 'online/telefoon-vraag.js', 'online/alleen.js', 'online/telefoon.js', 'online/oscherm.js', 'online/aanschuif.js', 'online/lobby.js', 'scherm/vers.js',
  ];
  /* een telefoon die rechtop kan staan krijgt het spel in een venster dat meekantelt (scherm/draai.js); alle andere schermen laden het gewoon */
  const schrijf = l => { for (const f of l) document.write(`<script src="${basis}${f}${v}"><\/script>`); };
  window.laadSpel = () => DRAAI.nodig(slang) ? DRAAI.buiten() : schrijf(lijst);
  schrijf(['scherm/draai.js']); document.write('<script>laadSpel()<\/script>');
})();
