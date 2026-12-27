/* LIJN · de verbinding met de anderen in de kamer. Weet niets van Risk. Afgeleid van Verbinding.js in coopspel.
   Valt de lijn weg (tunnel, wifi, telefoon op slot), dan probeert hij het vanzelf opnieuw. Elke 5 seconden vraagt hij
   de dienst om een teken van leven, want een dode lijn ziet er voor de browser soms nog open uit. */
class Lijn {
  constructor(kamer, { bericht, staat }) {
    this.topic = `realtime:risk3-${kamer}`; this.bericht = bericht; this.staat = staat || (() => {});
    this.ref = 0; this.binnen = false; this.gestopt = false; this.poging = 0; this.gehoord = 0;
    this.klok = setInterval(() => this.klop(), 5000); this.verbind();
  }
  verbind() {
    if (this.gestopt) return; clearTimeout(this.later); this.laatLos();
    let ws; try { ws = new WebSocket(`${ONLINE_LIJN.url}?apikey=${encodeURIComponent(ONLINE_LIJN.sleutel)}&vsn=1.0.0`); } catch { this.straks(); return; }
    this.ws = ws; this.gehoord = this.begon = Date.now();
    ws.onopen = () => { if (ws !== this.ws) return; this.joinRef = String(++this.ref);
      this.zend({ topic: this.topic, event: 'phx_join', ref: this.joinRef, join_ref: this.joinRef, payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '', enabled: false }, postgres_changes: [], private: false } } }); };
    ws.onmessage = e => {
      if (ws !== this.ws) return; this.gehoord = Date.now(); let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.topic !== this.topic) return;
      if (m.event === 'phx_reply' && m.ref === this.joinRef) {
        if (m.payload && m.payload.status === 'ok') { this.binnen = true; this.poging = 0; this.staat(true); } else { this.weg(); }
      } else if (m.event === 'broadcast' && m.payload) this.bericht(m.payload.event, m.payload.payload);
      else if (m.event === 'phx_error' || m.event === 'phx_close') this.weg();
    };
    ws.onclose = () => { if (ws === this.ws) this.weg(); }; ws.onerror = () => {};
  }
  laatLos() { const ws = this.ws; this.ws = null; if (ws) { ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null; try { ws.close(); } catch {} } }
  weg() { this.laatLos(); const was = this.binnen; this.binnen = false; if (this.gestopt) return; if (was) this.staat(false); this.straks(); }
  straks() { clearTimeout(this.later); this.later = setTimeout(() => this.verbind(), Math.min(5000, 400 * 2 ** this.poging++)); }
  klop() {
    if (!this.ws || this.gestopt) return;
    /* niets meer gehoord, of de lijn leeft wel maar het antwoord op binnenkomen is kwijt: opnieuw beginnen */
    if (Date.now() - this.gehoord > 11000 || !this.binnen && Date.now() - this.begon > 9000) { this.weg(); return; }
    if (this.ws.readyState === 1) this.zend({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++this.ref) });
  }
  /* scherm weer aan of internet terug: niet wachten tot de klok het merkt */
  wakker() {
    if (this.gestopt) return; if (!this.binnen) { this.poging = 0; this.verbind(); return; }
    const t = Date.now(); this.klop(); setTimeout(() => { if (this.binnen && this.gehoord < t) { this.poging = 0; this.weg(); } }, 2500);
  }
  zend(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  stuur(soort, inhoud) { if (!this.binnen) return false; this.zend({ topic: this.topic, event: 'broadcast', ref: String(++this.ref), join_ref: this.joinRef, payload: { type: 'broadcast', event: soort, payload: inhoud } }); return true; }
  stop() { this.gestopt = true; clearInterval(this.klok); clearTimeout(this.later); this.laatLos(); this.binnen = false; }
}
