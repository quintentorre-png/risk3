/* DRAAI · een telefoon die rechtop staat laat het potje een kwartslag gedraaid zien, zodat het bord het hele scherm vult (kaartrand.js).
   Het spel draait daarvoor in een eigen venster (iframe) binnen de pagina: dat venster kantelt in zijn geheel, dus het spel zelf denkt gewoon dat het
   scherm breed is en alles klopt, ook tikken, animaties en schermvullende keuzes. Het beginscherm staat rechtop; alleen tijdens het potje kantelt het.
   Draai je de telefoon, dan ligt alles weer gewoon recht. Laadt als allereerste (laad.js). */
const DRAAI = (() => {
  let binnen = false; try { binnen = !!(window.frameElement && window.frameElement.id === 'draai'); } catch {}
  const klein = () => matchMedia('(pointer:coarse)').matches && Math.min(innerWidth, innerHeight) < 600;
  /* alleen een kale telefoon: geen kamer (dan is hij een controller) en geen lab */
  const nodig = aan => aan && !binnen && window.top === window && klein() && !/lab|lijn=/.test(location.search) && !/kamer|tv/.test(location.hash);
  const buiten = () => {
    document.head.innerHTML = '<title>Speel Risk 3</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">';
    const vak = document.createElement('div'), f = document.createElement('iframe'), b = document.createElement('body'); let gekanteld = false;
    document.documentElement.append(b); b.style.cssText = 'margin:0;background:#17121f;overflow:hidden;overscroll-behavior:none';
    vak.style.cssText = 'position:fixed;inset:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
    f.id = 'draai'; f.title = 'Risk 3'; f.allow = 'fullscreen; autoplay; vibrate'; f.src = location.href;
    const leg = () => { const w = vak.clientWidth, h = vak.clientHeight, om = gekanteld && h > w; f.style.cssText = `position:absolute;left:0;top:0;border:0;width:${om ? h : w}px;height:${om ? w : h}px;transform-origin:0 0;transform:${om ? `translateX(${w}px) rotate(90deg)` : 'none'}`; };
    window.KANTEL = aan => { if (gekanteld !== aan) { gekanteld = aan; leg(); } };
    vak.append(f); b.append(vak); addEventListener('resize', leg); leg();
  };
  /* in het venster: loopt er een potje op dit toestel, dan mag het kantelen */
  const bij = () => { if (binnen) parent.KANTEL(typeof S !== 'undefined' && !!S && !ONLINE.aan && KAARTRAND.aan() && !document.getElementById('spel').hidden); };
  return { nodig, buiten, bij, binnen, get blad() { return binnen ? parent.document : document; } };
})();
