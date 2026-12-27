/* TOREN · de zegels in de toren op het bord zijn de knoppen: tik erop en je ziet wat je ervoor nodig hebt.
   De strook met zegels onder het bord blijft bestaan voor schermlezers, maar is niet meer te zien. */
(() => {
  const kaart = document.getElementById('kaart'), strook = document.getElementById('zegels');
  const kies = e => { const z = e.target.closest && e.target.closest('.w-zegel'); if (!z) return false;
    e.stopPropagation(); e.preventDefault(); const k = z.dataset.k, b = strook.querySelector(`[data-k="${k}"]`); if (b) b.click();
    const n = kaart.querySelector(`.w-zegel[data-k="${k}"]`); if (n) n.focus({ preventScroll: true }); return true; };
  kaart.addEventListener('click', kies, true);
  kaart.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') kies(e); }, true);
})();
