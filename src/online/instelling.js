/* ONLINE · waar de lijn tussen de spelers loopt. Zelfde gratis Supabase-project en openbare sleutel als coopspel van Q.
   We gebruiken alleen Realtime 'broadcast': berichtjes die meteen naar iedereen in de kamer gaan. Er wordt niets opgeslagen.
   Gratis plan: ongeveer 100 berichtjes per seconde en 2 miljoen per maand, samen met coopspel.
   Op je eigen computer (localhost) kun je met ?lijn=ws://... een proeflijn kiezen, zie test/online.js. */
const ONLINE_LIJN = (() => {
  const vast = { url: 'wss://ifvsqfeqopussnuwomfh.supabase.co/realtime/v1/websocket', sleutel: 'sb_publishable_Cq09jFKQFhl8_rypsHQP2A_Z_6n-zbf' };
  if (typeof location === 'undefined' || !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return vast;
  const eigen = new URLSearchParams(location.search).get('lijn');
  return eigen ? { url: eigen, sleutel: 'proef' } : vast;
})();
