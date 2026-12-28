/* VERS · altijd de nieuwste versie (Q, 28-12 18:02 UTC: een open tabblad speelde door met een oud bord en oude lijnen).
   1. Zet /vers.js aan: die vraagt bij het laden van elk bestand na of er een nieuwer is.
   2. Kijkt om de twee minuten, en als je naar het tabblad terugkomt, of er een nieuwe versie op de site staat. Zo ja, dan laadt de pagina
      zichzelf opnieuw, maar alleen als dat niemand stoort: op het beginscherm, of als het tabblad niet in beeld is. Een potje gaat daarna verder
      waar het was, want de stand is bewaard. Samen spelen (een kamer) laten we met rust.
   Alleen op de site zelf; op een andere plek met ?vers achter de link. */
const VERS = (() => {
  const aan = 'serviceWorker' in navigator && (location.hostname.endsWith('.github.io') || /[?&]vers\b/.test(location.search));
  if (!aan) return { aan };
  const TUSSEN = 120000, RUST = 5000, SLEUTEL = 'risk3-vers';
  const wortel = new URL('../../', document.currentScript.src).href;
  let mijn = null, nieuw = false, tik = 0, gekeken = 0;
  navigator.serviceWorker.register(wortel + 'vers.js', { updateViaCache: 'none' }).catch(() => {});

  /* elk bestand krijgt bij het plaatsen op de site een nieuw kenmerk, dus één bestand navragen is genoeg */
  const kenmerk = () => fetch(wortel + 'src/laad.js', { method: 'HEAD', cache: 'no-store' }).then(r => r.ok ? r.headers.get('last-modified') || r.headers.get('etag') : null).catch(() => null);
  const samen = () => (typeof ONLINE !== 'undefined' && ONLINE.aan) || /kamer|tv/.test(location.hash) || /[?&]lijn=/.test(location.search);
  const bezig = () => [...document.querySelectorAll('textarea,input:not([type=range]):not([type=checkbox]):not([type=radio])')].some(x => x.value !== x.defaultValue);
  const begin = () => { const b = document.getElementById('begin'), v = document.getElementById('b-vel'); return b && !b.hidden && v.hidden && Date.now() - tik > RUST; };
  const mag = () => !samen() && !document.fullscreenElement && !bezig() && (document.hidden || begin());
  const laad = () => {
    if (!nieuw || !mag()) return;
    /* nooit in een kringetje: hooguit eens per minuut */
    try { if (Date.now() - (+sessionStorage.getItem(SLEUTEL) || 0) < 60000) return; sessionStorage.setItem(SLEUTEL, Date.now()); } catch { return; }
    location.reload();
  };
  const kijk = async () => { gekeken = Date.now(); const k = await kenmerk(); if (k && mijn && k !== mijn) nieuw = true; else if (!mijn) mijn = k; laad(); };
  for (const s of ['pointerdown', 'pointermove', 'keydown']) addEventListener(s, () => { tik = Date.now(); }, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (!nieuw && Date.now() - gekeken > 15000) kijk(); else laad(); });
  setInterval(() => { if (!nieuw && Date.now() - gekeken > TUSSEN) kijk(); else laad(); }, 3000);
  kijk();
  return { aan, kijk, get nieuw() { return nieuw; } };
})();
