/* LOGBOEK · wat er gebeurde staat niet meer in het spelscherm (Q). Je vindt het in het menu:
   de knop opent een blad dat het hele scherm vult en dat je weer dicht tikt. */
(() => {
  const log = document.getElementById('log'), menu = document.getElementById('menu'), dlg = document.getElementById('dlg'); if (!log || !menu || !dlg) return;
  const blad = document.createElement('dialog'); blad.id = 'logblad';
  blad.innerHTML = '<div class="logkop"><h2>Wat er gebeurde</h2><button type="button" class="go" id="logdicht">Sluiten</button></div>';
  blad.appendChild(log); document.body.appendChild(blad);
  blad.querySelector('#logdicht').addEventListener('click', () => blad.close());
  blad.addEventListener('click', e => { if (e.target === blad) blad.close(); });
  /* het menu wordt elke keer opnieuw opgebouwd; daarna komt onze knop erbij */
  menu.addEventListener('click', () => {
    if (!dlg.open || dlg.querySelector('#logknop')) return;
    const k = document.createElement('button'); k.type = 'button'; k.id = 'logknop'; k.textContent = 'Wat er gebeurde';
    k.addEventListener('click', () => { dlg.close(); blad.showModal(); log.scrollTop = 0; });
    (dlg.querySelector('h2') || dlg.firstElementChild).after(k);
  });
})();
