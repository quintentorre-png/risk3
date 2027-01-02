// Zoveel van het spel als je zonder scherm nodig hebt: het bord, de regels en de computerspelers, in de volgorde van src/laad.js
const fs = require('fs'), d = __dirname + '/../src/';
const lees = f => fs.readFileSync(d + f, 'utf8');
const SPEL = ['regels/kaart-poorten.js', 'regels/kaarten.js', 'regels/facties.js', 'regels/engine.js', 'regels/missies.js', 'regels/gevecht.js', 'regels/pact.js', 'regels/muren.js', 'bots/ai.js', 'bots/stijl.js', 'bots/politiek.js', 'bots/vooruit.js', 'bots/dealidee.js'];
module.exports = { lees, spel: SPEL.map(lees).join('\n') };
