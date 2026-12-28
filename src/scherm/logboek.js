/* LOGBOEK · wat er gebeurde staat niet meer in het spelscherm (Q). Je vindt het in het menu (menublad.js):
   de knop opent een blad dat het hele scherm vult en dat je weer dicht tikt. */
const LOGBOEK = (() => {
  const log = document.getElementById('log');
  const blad = document.createElement('dialog'); blad.id = 'logblad';
  blad.innerHTML = '<div class="logkop"><h2>Wat er gebeurde</h2><button type="button" class="go" id="logdicht">Sluiten</button></div>';
  blad.appendChild(log); document.body.appendChild(blad);
  blad.querySelector('#logdicht').addEventListener('click', () => blad.close());
  blad.addEventListener('click', e => { if (e.target === blad) blad.close(); });
  return { open() { blad.showModal(); log.scrollTop = 0; } };
})();
