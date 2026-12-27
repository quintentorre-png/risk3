Balanstest van Risk 3. `node proef.js naam < lijst.json` speelt een lijst proeven op 4 processen (zie voorbeeld.json).
Per proef: soort (dobbel|klap), N potjes, s = wat alleen speler zaad%4 krijgt (ban, banS, perRonde, mana, legers, stijl, ai), g = voor iedereen (KAART {nr:[kost,plus]}, REGELS, negMana, negMax, ai).
Slimme computerspeler: ai {c6:1.5,c7:1.5,c11:1.2,aanval:-.5}. sim.js laadt ../engine.js en ../ai.js en past die in het geheugen aan; klopt een "patch" niet meer na een wijziging, dan geeft hij een fout.
basis.js en lees.js: brede telling van gewone potjes. uitslagen.txt: resultaten van 27-12-2026.
Ronde 2 (27-12-2026, regels van 12:24 UTC): uitslagen-ronde2.txt. Zonder s speelt proef.js nu elk potje met een eigen zaad. basis.js en zeg.js: gewone potjes en zegels; st.js: steden.
Controle na elke wijziging in engine.js: `node sim.js 6` en `SNEL=0 node sim.js 6` moeten dezelfde code geven.
ronde3/: nieuwste sim.js (REGELS.negLos, ORDE=leider|alle), regels van 13:20 UTC.
