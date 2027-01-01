/* PLATEN · de spelers in de hoeken: portret, naam, het lakzegel met de punten, en hoeveel gewone kaarten en minor arcana ze hebben.
   Ieder staat in de hoek waar zijn eigen hoofdstad ligt. Uiterlijk: tafel.css. */
const platen = () => { const plek = p => T[S.thuis[p]].plek, l = [0, 1, 2, 3].sort((a, b) => plek(a)[1] - plek(b)[1]), rij = r => r.sort((a, b) => plek(a)[0] - plek(b)[0]);
  const plaat = (p, i) => { const h = S.hand[p].length, k = S.klein[p].length, weg = uit(S, p), past = S.pas[p] && S.rd;
    return `<div class="hoekplaat p${p} ${i % 2 ? 'r' : 'l'} ${wieNu() === p ? 'nu' : ''} ${past || weg ? 'weg' : ''}" style="${i < 2 ? 'top' : 'bottom'}:8px;${i % 2 ? 'right' : 'left'}:8px"><img class="por" src="assets/rand/speler${p}.webp" alt=""><i aria-label="${punten(score(S, p))} punten">${punten(score(S, p))}</i><b>${PN[p]}</b>${weg ? '<span>is weg</span>' : `<span role="img" aria-label="${h} gewone kaarten, ${k} minor arcana"><em class="kl-k"></em>${h}<em class="kl-k m"></em>${k}</span>`}${!weg && S.o[S.thuis[p]] !== p ? '<span><em>begin kwijt</em></span>' : ''}</div>`; };
  $('platen').innerHTML = [...rij(l.slice(0, 2)), ...rij(l.slice(2))].map(plaat).join(''); };
