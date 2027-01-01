/* DAGDEEL · het bord gaat in een potje van dag naar nacht, net als in het oude spel. Per uur ligt er een kant en klaar beeld over het dagbord
   (tools/nieuw_nacht.py), dat langzaam verschijnt. Een beeld wordt pas geladen als zijn ronde bijna begint. Verandert nooit de stand. */
const DAGDEEL = (() => {
  /* HIER AANPASSEN: hoe sterk avond en nacht zijn per ronde. Plek 0 is de opzet, daarna ronde 1 tot en met 7 */
  const AVOND = [0, 0, 0, 0, .55, 1, 1, 1], NACHT = [0, 0, 0, 0, 0, 0, .55, 1], heeft = BORDNAAM === 'twee-poorten'; let nu = -1;
  const beeld = (laag, naam, sterk, straks) => { let e = laag.querySelector(`[data-u="${naam}"]`); if (!sterk && !straks) { if (e) e.remove(); return; }
    if (!e) { e = document.createElementNS('http://www.w3.org/2000/svg', 'image'); e.dataset.u = naam; e.setAttribute('width', BORD.maat[0]); e.setAttribute('height', BORD.maat[1]); e.setAttribute('href', map + naam + '.webp'); e.style.opacity = 0; laag.append(e); }
    requestAnimationFrame(() => requestAnimationFrame(() => { e.style.opacity = sterk; })); };
  /* wat helemaal onder een ander beeld ligt hoeft niet mee getekend te worden */
  let ruimKlok = 0; const ruim = r => { clearTimeout(ruimKlok); const zien = (e, aan) => { if (e) e.style.display = aan ? '' : 'none'; }, doe = klaar => { for (const i of ['l-uur', 'l-uurhoog']) { zien($(i).previousElementSibling, !(klaar && AVOND[r] === 1)); zien($(i).querySelector('[data-u^=avond]'), !(klaar && NACHT[r] === 1)); } }; doe(0); ruimKlok = setTimeout(doe, 3000, 1); };
  return { zet(rd) { const r = Math.min(7, Math.max(0, rd)); if (!heeft || r === nu) return; nu = r; for (const [i, h] of [['l-uur', ''], ['l-uurhoog', '-hoog']]) { beeld($(i), 'avond' + h, AVOND[r], AVOND[r + 1]); beeld($(i), 'nacht' + h, NACHT[r], NACHT[r + 1]); } ruim(r); } };
})();
