/* VERS · altijd de nieuwste versie, maar NOOIT vanzelf verversen (Q, 29-12: "elke keer als ik van tabblad wissel moet ie helemaal weer laden").
   Er komt op een drukke dag om de paar minuten een nieuwe versie op de site; wie dan even wegklikte zat bij terugkomst naar het laden te kijken.
   1. Zet /vers.js aan: die vraagt bij het laden van elk bestand na of er een nieuwer is. Wie het spel opent heeft dus altijd de nieuwste.
   2. Kijkt om de twee minuten, en als je naar het tabblad terugkomt, of er een nieuwe versie op de site staat. Zo ja, dan komt er een knop
      "Nieuwe versie" op het beginscherm en in het menu. Pas als je daarop tikt laadt de pagina opnieuw; een potje gaat daarna verder waar het was.
   Alleen op de site zelf; op een andere plek met ?vers achter de link. Test: node test/vers.js */
const VERS = (() => {
  const aan = 'serviceWorker' in navigator && (location.hostname.endsWith('.github.io') || /[?&]vers\b/.test(location.search));
  if (!aan) return { aan };
  const TUSSEN = 120000;
  const wortel = new URL('../../', document.currentScript.src).href;
  let mijn = null, nieuw = false, gekeken = 0;
  navigator.serviceWorker.register(wortel + 'vers.js', { updateViaCache: 'none' }).catch(() => {});

  /* elk bestand krijgt bij het plaatsen op de site een nieuw kenmerk, dus één bestand navragen is genoeg */
  const kenmerk = () => fetch(wortel + 'src/laad.js', { method: 'HEAD', cache: 'no-store' }).then(r => r.ok ? r.headers.get('last-modified') || r.headers.get('etag') : null).catch(() => null);
  /* dezelfde knop op twee plekken: het beginscherm en het menu. Tijdens het spelen staat er dus niets op het bord */
  const meld = () => { for (const w of ['begin', 'menublad']) { const e = document.getElementById(w); if (!e || e.querySelector('.vers-knop')) continue; const k = document.createElement('button'); k.type = 'button'; k.className = 'vers-knop'; k.textContent = 'Nieuwe versie laden'; k.addEventListener('click', x => { x.stopPropagation(); location.reload(); }); e.append(k); } };
  const kijk = async () => { gekeken = Date.now(); const k = await kenmerk(); if (k && mijn && k !== mijn) { nieuw = true; meld(); } else if (!mijn) mijn = k; };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !nieuw && Date.now() - gekeken > 15000) kijk(); });
  setInterval(() => { if (!document.hidden && !nieuw && Date.now() - gekeken > TUSSEN) kijk(); }, 3000);
  /* het menu tekent zichzelf elke keer opnieuw, dus daar komt de knop terug zodra dat gebeurt */
  const menu = document.getElementById('menublad'); if (menu) new MutationObserver(() => { if (nieuw) meld(); }).observe(menu, { childList: true });
  kijk();
  return { aan, kijk, get nieuw() { return nieuw; } };
})();
