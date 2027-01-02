/* SPEELKAARTEN, DE FACTIES · de eigen kaarten van een factie leven met de tekening van de gewone kaart, want ze hebben nog geen eigen prent (Q, 2-1-2027: eerst mogen ze
   erin, daarna komt het beeld). Krijgt een kaart een eigen prent: zet hem in assets/doos/<factie>-<nummer>.webp en zijn nummer hier in EIGEN, en draai tools/kaart_factie.py. */
{
  const EIGEN = []; /* bijvoorbeeld 'horde-3' */
  for (const f in FACTIE) for (const c in FACTIE[f].kaart) { const id = f + '-' + NR[c];
    KIJKDOOS.dozen['kaart-' + id] = EIGEN.includes(id) ? [{ b: id, diep: .5, x: .5, b2: 1.07, o: 1.035 }, { licht: 'stof', kl: [.9, .7, .4], cel: 96, groot: 3, diep: 12 }] : KIJKDOOS.dozen['kaart-' + NR[c]]; }
}
