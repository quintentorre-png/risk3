// Proeflijn voor test/online.js: doet na wat wij van Supabase Realtime gebruiken (binnenkomen, berichtjes doorgeven, hartslag).
// node test/lijn.js [poort] [--verlies 0.1]: met verlies raakt een deel van de berichtjes kwijt. Heeft het pakket 'ws' nodig.
const { WebSocketServer } = require(process.env.WS || 'ws');
module.exports = (poort, o = {}) => {
  const wss = new WebSocketServer({ port: poort, host: '127.0.0.1' }), stand = { verlies: 0, dubbel: 0, traag: 0, dood: false, berichten: 0, grootst: 0, ...o };
  wss.on('connection', ws => {
    ws.on('message', d => {
      if (stand.dood) return; const m = JSON.parse(d), antwoord = x => ws.send(JSON.stringify({ topic: m.topic, event: 'phx_reply', ref: m.ref, payload: { status: 'ok', response: {} }, ...x }));
      if (m.event === 'phx_join') { ws.topic = m.topic; antwoord(); } else if (m.event === 'heartbeat') antwoord();
      else if (m.event === 'broadcast') { stand.berichten++; stand.grootst = Math.max(stand.grootst, d.length);
        const door = c => setTimeout(() => c.readyState === 1 && c.send(JSON.stringify({ topic: m.topic, event: 'broadcast', ref: null, payload: m.payload })), Math.random() < stand.traag ? 500 + Math.random() * 3000 : 20 + Math.random() * 60);
        for (const c of wss.clients) if (c !== ws && c.topic === m.topic && c.readyState === 1 && Math.random() >= stand.verlies) { door(c); if (Math.random() < stand.dubbel) door(c); } }
    });
  });
  return { stand, wss, verbreek() { for (const c of wss.clients) c.terminate(); }, stop() { wss.close(); for (const c of wss.clients) c.terminate(); } };
};
if (require.main === module) { const i = process.argv.indexOf('--verlies'); module.exports(+process.argv[2] || 8123, { verlies: i > 0 ? +process.argv[i + 1] : 0 }); console.log('proeflijn aan'); }
