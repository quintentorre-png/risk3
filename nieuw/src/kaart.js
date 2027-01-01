/* Het bord dat er ligt. Een bord is een map in nieuw/borden met bord.js (gemaakt door tools/nieuw_bord.py), bord.webp en hoog.webp.
   De regels kennen alleen T (de landen), BUREN en de lijsten hieronder; een ander bord neerleggen is dus een ander bestand laden. */
const BORDNAAM = Object.keys(window.BORDEN)[0], BORD = window.BORDEN[BORDNAAM], T = BORD.land, NV = T.length;
const MIJN = [], STEDEN = [], ZAND = [], VULK = [];
T.forEach((t, i) => { if (t.mijn) MIJN.push(i); if (t.t === 'S' || t.t === 'Z') STEDEN.push(i); if (t.t === 'D') ZAND.push(i); if (t.t === 'V') VULK.push(i); });
const MIDDEN = T.findIndex(t => t.t === 'S');
const BUREN = T.map(() => []);
for (const [a, b] of BORD.buren) { BUREN[a].push(b); BUREN[b].push(a); }
/* alle mijnen grenzen aan elkaar */
for (const a of MIJN) for (const b of MIJN) if (a !== b && !BUREN[a].includes(b)) BUREN[a].push(b);
const POORT = BUREN[MIDDEN]; /* de landen tegen De Middenstad */
const naam = f => T[f].naam;
const isStad = f => T[f].t === 'S' || T[f].t === 'Z', isVulk = f => T[f].t === 'V';
const magBouwen = f => T[f].t === 'L' || T[f].t === 'V'; /* niet in hoofdsteden en woestijnen; op vulkanen wel (Q, 1-1-2027) */
