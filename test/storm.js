// STORM: hele online potjes in echte browsers waarbij op willekeurige momenten van alles misgaat.
// node test/storm.js [aantal potjes] [zaad]   Heeft 'ws' en 'playwright' nodig (WS=pad mag). POORT, DUUR (seconden per potje), RUSTIG=1, DRAAI=1 en KIJK=1 kunnen erbij.
// Elk potje: 1 tot 4 mensen, soms een tv, telefoons en gewone schermen door elkaar, computerspelers voor de rest.
// Wat er misgaat: lijn van één of iedereen weg (dicht of stil), berichtjes kwijt, dubbel of te laat, verversen, sluiten en later terug,
// telefoon op slot, twee tabbladen van dezelfde speler, twee mensen op dezelfde plek, de computer die iemand overneemt, stap terug, voorstellen buiten de beurt.
// Goed is: geen fouten, het potje loopt altijd door tot het einde, en iedereen heeft dan precies dezelfde stand en zijn eigen plek.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), wortel = path.join(__dirname, '..');
const AANTAL = +process.argv[2] || 3, ZAAD = +process.argv[3] || Date.now() % 1e6, POORT = +process.env.POORT || 8150, DUUR = (+process.env.DUUR || 240) * 1000;
/* RUSTIG=1: de schermen bewegen niet (zoals bij iemand die beweging uit heeft staan), dan past er veel meer spel in dezelfde tijd */
const STIL = process.env.RUSTIG ? { reducedMotion: 'reduce' } : {};
const SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml' }, bestand = new Map();
/* alles één keer lezen: dan mag er aan de bron gewerkt worden terwijl de storm loopt */
const lees = f => { if (!bestand.has(f)) { let d = null; try { d = fs.readFileSync(f); } catch {} bestand.set(f, d); } return bestand.get(f); };
for (const m of ['src', 'lib']) (function loop(d) { for (const x of fs.readdirSync(d, { withFileTypes: true })) x.isDirectory() ? loop(path.join(d, x.name)) : lees(path.join(d, x.name)); })(path.join(wortel, m)); lees(path.join(wortel, 'index.html'));
http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), d = lees(f); r.writeHead(d ? 200 : 404, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }).listen(POORT + 1);
const lijn = require('./lijn.js')(POORT, {}), url = `http://localhost:${POORT + 1}/?lijn=ws://127.0.0.1:${POORT}/ws`, wacht = ms => new Promise(r => setTimeout(r, ms));

/* in elke pagina, ook na verversen: een lijn die stuk kan, en een speler die vanzelf speelt */
const inPagina = () => {
  const Echt = window.WebSocket; window.LIJNSTAAT = 'goed'; const alle = [];
  window.WebSocket = class extends Echt { constructor(u) { super(LIJNSTAAT === 'dicht' ? 'ws://127.0.0.1:1/' : u); alle.push(this); } send(x) { if (LIJNSTAAT === 'goed') super.send(x); } set onmessage(f) { super.onmessage = f && (e => { if (LIJNSTAAT === 'goed') f(e); }); } get onmessage() { return super.onmessage; } };
  window.zetLijn = s => { LIJNSTAAT = s; if (s === 'dicht') for (const w of alle) try { w.close(); } catch {} };
  addEventListener('load', () => { tempo = 25; if (window.ANI) ANI.inst.aan = false; try { ANI.inst.aan = Math.random() < .15; } catch {} window.TEL = { zet: 0, bod: 0, ja: 0, terug: 0 };
    setInterval(() => { if (typeof S === 'undefined' || !S || S.einde || !ONLINE.aan || ONLINE.lobby || ONLINE.tv || window.STIL) return; const over = Math.random() < .03 && document.querySelector('[data-doe=comp]'); if (over) { over.click(); return; } const w = S.pol && S.pol.wacht, ik = ONLINE.plek(); if (ik < 0) return;
      /* de weegschaal: willekeurig symbolen neerleggen, versturen, antwoorden, brieven openen; intussen speelt het gewoon door */
      if (DEALS.open()) { const l = sel => [...document.querySelectorAll(sel)], wil = x => x[Math.random() * x.length | 0], tik = e => e && e.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: e.getBoundingClientRect().x + 5, clientY: e.getBoundingClientRect().y + 5 })); TEL.weeg = (TEL.weeg || 0) + 1; const pop = l('#deal .pop [data-f],#deal .pop button');
        if (pop.length) tik(wil(pop)); else if (Math.random() < .5 && WV.D.fase === 'maak' && (WV.D.van === undefined || WV.D.anders)) WR.leg(WV.D, wil(['later', 'vriend']), wil(['mij', 'hem'])), WV.teken(); else tik(wil(l('#deal button[data-doe]:not(:disabled)'))); if (w || S.vraag && S.vraag.t === 'bond') return; }
      else if (Math.random() < .02) (document.querySelector('#dealbrieven:not([hidden]) button') || { click: () => DEALS.begin() }).click();
      if (w) { if (w.nu && w.nu.geef && w.fase === 0 && ONLINE.mens(w.nu.naar)) document.getElementById(Math.random() < .5 ? 'k-ja' : 'k-nee')?.click(); return; }
      if (S.fase === 'ronde' && Math.random() < .03) { const naar = [0, 1, 2, 3].filter(q => q !== ik)[Math.random() * 3 | 0], o = [{ k: 'vrede' }, { k: 'later' }]; const f = S.o.findIndex((x, i) => x === naar && i); BOD.doe({ van: ik, naar, geef: Math.random() < .3 ? [] : [o[Math.random() * 2 | 0]], vraag: [o[Math.random() * 2 | 0]], ...(f > 0 && Math.random() < .3 ? { straf: f, met: Math.random() < .5 ? 'oordeel' : 'aanval' } : {}) }); TEL.bod++; }
      for (const b of BOD.voor(ik)) if (Math.random() < .1) { BOD.zeg(b.id, Math.random() < .6 ? 'ja' : 'nee'); TEL.ja++; }
      if (S.vraag && ONLINE.mens(S.vraag.p)) { if (stapelTerug.length && Math.random() < .02) { terug(); TEL.terug++; return; } if (ui.praat) leeg(); zeg(bedenk(S)); TEL.zet++; } }, 90); });
};

/* DRAAI=1: een telefoon speelt zoals in het echt in een venster dat meekantelt (scherm/draai.js). Alles wat de test vraagt gaat dan naar dat venster */
const inVenster = p => new Proxy(p, { get(o, k) { const f = o[k]; if (typeof f !== 'function') return f; if (!['evaluate', 'click', 'fill', 'waitForFunction', 'waitForSelector'].includes(k)) return f.bind(o);
  return async (...a) => { const q = await (await o.waitForSelector('#draai', { state: 'attached', timeout: 20000 })).contentFrame(); if (k === 'evaluate') await q.waitForFunction(() => typeof OSCHERM !== 'undefined'); return q[k](...a); }; } });

(async () => {
  let mis = 0, om = 0;
  for (let nr = 0; nr < AANTAL; nr++) {
    const b = await chromium.launch(); let dood = false; b.on('disconnected', () => { dood = true; });
    const zaad = ZAAD + nr; let z = zaad * 7919 + 13; const R = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648, kies = l => l[R() * l.length | 0];
    const mensen = 1 + (R() * 4 | 0), tv = R() < .5, fouten = [], log = [], t0 = Date.now(), zeg = x => { log.push(`${((Date.now() - t0) / 1000).toFixed(1)} ${x}`); if (process.env.KIJK) console.log('   ', log.at(-1)); };
    Object.assign(lijn.stand, { dood: false, verlies: kies([0, .05, .15]), dubbel: kies([0, .1, .3]), traag: kies([0, 0, .1]) });
    const spelers = [], rustig = kies([1, 2, 5]);
    const maak = async (naam, soort) => { const tel = soort === 'tel', c = await b.newContext(tel ? { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, ...STIL } : { viewport: { width: 1200, height: 720 }, ...STIL }); await c.route(/fonts\./, r => r.abort()); await c.addInitScript(inPagina);
      const s = { naam, soort, c, p: null, weg: 0 }; s.open = async u => { const p = await c.newPage(); s.p = tel && process.env.DRAAI ? inVenster(p) : p; p.on('pageerror', e => fouten.push(`${naam}: ${e.stack.slice(0, 400)}`)); await p.goto(tel && process.env.DRAAI ? u.replace('?', '?draai&') : u); s.dood = false; }; spelers.push(s); return s; };
    let code = '?', klaar = false, reden = '';
    try {
      const A = await maak('Anna', kies(['tel', 'pc'])); await A.open(url); await A.p.click('[data-doe=open]'); await A.p.fill('#o-naam', 'Anna'); await A.p.click('[data-doe=nieuw]'); await A.p.waitForFunction(() => ONLINE.plek() === 0); code = await A.p.evaluate(() => ONLINE.code);
      const rest = await Promise.all(['Bram', 'Cato', 'Daan'].slice(0, mensen - 1).map(n => maak(n, kies(['tel', 'pc'])))); const link = `${url}#kamer=${code}`;
      if (tv) { const T = await maak('tv', 'tv'); T.link = `${url}#tv=${code}`; await T.open(T.link); }
      for (const s of [A, ...rest]) s.link = link;
      /* iedereen komt tegelijk binnen: ze willen dus dezelfde plek */
      await Promise.all(rest.map(async s => { await s.open(link); await s.p.fill('#o-naam', s.naam); await s.p.click('[data-doe=naam]'); }));
      const zit = async () => { const l = await Promise.all(spelers.filter(s => s.soort !== 'tv').map(s => s.p.evaluate(() => ONLINE.plek()))); return new Set(l).size === l.length && !l.includes(-1); };
      let e = Date.now() + 25000; while (!await zit()) { if (Date.now() > e) throw Error('niet iedereen heeft een eigen plek: ' + await Promise.all(spelers.map(s => s.p.evaluate(() => ONLINE.plek() + JSON.stringify(ONLINE.stoel.map(x => x.id.slice(0, 4) + x.v)))))); await wacht(200); }
      await wacht(R() * 1500); const starters = R() < .3 ? spelers.filter(s => s.soort !== 'tv') : [A]; await Promise.all(starters.map(s => s.p.evaluate(() => { const k = document.querySelector('[data-doe=start]'); if (k) k.click(); }))); zeg(`${mensen} mensen${tv ? ', tv' : ''}, verlies ${lijn.stand.verlies} dubbel ${lijn.stand.dubbel} traag ${lijn.stand.traag}, ${starters.length} keer begonnen`);
      const plekVan = {}; let onrust = true, laatsteN = -1, sinds = Date.now();
      const doeIets = async () => {
        const s = kies(spelers); if (s.bezig) return; s.bezig = true; const duur = kies([1500, 5000, 9000, 16000]);
        try { const wat = kies(['ververs', 'ververs', 'dicht', 'stil', 'slot', 'sluit', 'allen', 'tab', 'comp', 'snel', 'iedereen', 'lang', 'nieuw', 'nieuw']);
          if (wat === 'ververs') { zeg(`${s.naam} ververst`); await s.p.reload(); }
          else if (wat === 'dicht' || wat === 'stil') { zeg(`${s.naam}: lijn ${wat}, ${duur}`); await s.p.evaluate(x => zetLijn(x), wat); await wacht(duur); await s.p.evaluate(() => zetLijn('goed')); }
          else if (wat === 'slot') { zeg(`${s.naam}: scherm op slot, ${duur}`); const cdp = await s.c.newCDPSession(s.p); await cdp.send('Page.setWebLifecycleState', { state: 'frozen' }); await wacht(duur); await cdp.send('Page.setWebLifecycleState', { state: 'active' }); await cdp.detach(); await s.p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); }
          else if (wat === 'sluit') { zeg(`${s.naam} sluit de pagina, ${duur}`); s.dood = true; await s.p.close(); await wacht(duur); await s.open(s.link); }
          else if (wat === 'lang') { if (spelers.length < 2 || spelers.some(x => x.dood)) return; zeg(`${s.naam} is 35 seconden weg; de anderen mogen de computer laten spelen`); s.dood = true; await s.p.close(); await wacht(35000); await s.open(s.link); }
          else if (wat === 'nieuw') { /* iemand schuift later aan en neemt een computerspeler over */
            const mens = spelers.filter(x => x.soort !== 'tv').length; if (mens > 3 || spelers.some(x => x.komt)) return; const naam = ['Bram', 'Cato', 'Daan'][mens - 1], N = { naam, soort: kies(['tel', 'pc']), komt: true, bezig: true, link }; zeg(`${naam} schuift later aan`); const s2 = await maak(naam, N.soort); Object.assign(s2, N);
            try { await s2.open(link); await s2.p.fill('#o-naam', naam); await s2.p.click('[data-doe=naam]'); const e = Date.now() + 40000; while (await s2.p.evaluate(() => ONLINE.plek() < 0 && !(S && S.einde))) { if (Date.now() > e) throw Error(`${naam} vindt geen plek`); if (!lijn.stand.dood && !onrust) break; await s2.p.evaluate(() => { const k = document.querySelector('.as-plekken button:not(:disabled)'); if (k) k.click(); }); await wacht(600); } } finally { s2.bezig = s2.komt = false; } }
          else if (wat === 'allen') { const d = Math.min(duur, 9000); zeg(`de lijn valt bij iedereen weg, ${d}`); lijn.stand.dood = true; lijn.verbreek(); await wacht(d); lijn.stand.dood = false; }
          else if (wat === 'tab') { if (s.soort === 'tv') return; zeg(`${s.naam} opent een tweede tabblad, ${duur}`); const q = await s.c.newPage(); await q.goto(s.link); await wacht(duur); await q.close(); }
          else if (wat === 'comp') { zeg(`${s.naam}: probeert of de computer een ander mag overnemen`); await s.p.evaluate(() => { const k = document.querySelector('[data-doe=comp]'); if (k) k.click(); }); }
          else if (wat === 'snel') { zeg(`${s.naam} ververst drie keer achter elkaar`); for (let i = 0; i < 3; i++) { await s.p.reload(); await wacht(R() * 700); } }
          else if (wat === 'iedereen') { const l = spelers.filter(x => x === s || !x.bezig); zeg('iedereen ververst tegelijk'); l.forEach(x => x.bezig = true); await Promise.all(l.map(x => x.p.reload())); l.forEach(x => x.bezig = false); }
        } catch (x) { fouten.push(`storing in de test bij ${s.naam}: ${x.message.slice(0, 200)}`); } finally { s.bezig = false; } };
      const storm = (async () => { while (onrust) { await wacht((700 + R() * 3500) * rustig); if (onrust) doeIets(); } })();
      const kijk = async () => Promise.all(spelers.filter(s => !s.dood && !s.bezig).map(async s => { try { return { s, ...await s.p.evaluate(() => ({ n: ONLINE.n, rd: S && S.rd, e: !!(S && S.einde), lob: ONLINE.lobby, plek: ONLINE.plek() })) }; } catch { return null; } }));
      const tot0 = Date.now() + DUUR; let rust = 0;
      while (true) {
        await wacht(700); const l = (await kijk()).filter(Boolean), n = Math.max(-1, ...l.map(x => x.n)); if (n > laatsteN) { laatsteN = n; sinds = Date.now(); }
        if (l.length === spelers.length && l.every(x => x.e)) { klaar = true; onrust = false; }
        if (!klaar && Date.now() - sinds > 45000 && onrust) { zeg(`45 seconden geen zet (n ${n}); de storm stopt om te zien of het vanzelf goedkomt`); onrust = false; rust = Date.now(); }
        if (!klaar && rust && Date.now() - sinds > 90000) throw Error('het potje staat stil');
        if (!onrust && !klaar && n === laatsteN && Date.now() - sinds < 5000) { onrust = true; rust = 0; storm2(); }
        if (klaar) break; if (Date.now() > tot0) { onrust = false; zeg('tijd om'); break; }
      }
      function storm2() { zeg('het loopt weer'); (async () => { while (onrust) { await wacht((700 + R() * 3500) * rustig); if (onrust) doeIets(); } })(); }
      onrust = false; e = Date.now() + 45000; while (spelers.some(s => s.bezig)) { if (Date.now() > e) throw Error('een storing bleef hangen'); await wacht(200); }
      Object.assign(lijn.stand, { verlies: 0, dubbel: 0, traag: 0 }); if (!klaar) for (const s of spelers) await s.p.evaluate(() => { window.STIL = 1; });
      /* alles is weer heel: nu moet iedereen hetzelfde krijgen */
      e = Date.now() + 30000; let st; while (true) { st = await Promise.all(spelers.map(s => s.p.evaluate(() => ({ s: JSON.stringify(S), n: ONLINE.n, plek: ONLINE.plek(), lob: ONLINE.lobby, ok: ONLINE.verbonden, st: JSON.stringify(ONLINE.stoel) })))); if (new Set(st.map(x => x.s)).size === 1 && new Set(st.map(x => x.st)).size === 1) break; if (Date.now() > e) throw Error('de standen verschillen: ' + JSON.stringify(st.map(x => [x.n, x.plek, x.lob, x.ok, x.st.length]))); await wacht(500); }
      const pl = st.filter((x, i) => spelers[i].soort !== 'tv').map(x => x.plek); if (pl.includes(-1) || new Set(pl).size !== pl.length) throw Error('iemand is zijn plek kwijt: ' + pl + ' ' + st[0].st);
      /* na afloop nog een potje in dezelfde kamer: iedereen moet meegaan */
      if (klaar) { const n0 = st[0].n, m = spelers.find(s => s.soort !== 'tv'); await m.p.evaluate(() => { document.getElementById('k-nieuw')?.click(); }); await wacht(1200); await m.p.evaluate(() => { document.querySelector('[data-doe=start]')?.click(); }); e = Date.now() + 30000;
        while (!(await Promise.all(spelers.map(s => s.p.evaluate(x => ONLINE.n > x + 5 && !!S && !S.einde && !ONLINE.lobby, n0)))).every(Boolean)) { if (Date.now() > e) throw Error('niet iedereen ging mee naar het volgende potje'); await wacht(400); } }
      reden = `${klaar ? 'uitgespeeld' : 'niet uit in de tijd'}, n ${st[0].n}`;
    } catch (x) { fouten.push('MIS: ' + x.message); }
    if (dood) { om++; console.log(`browser omgevallen bij zaad ${zaad} na ${((Date.now() - t0) / 1000).toFixed(0)} s, telt niet mee. Laatst: ${log.slice(-3).join(' | ')}`); continue; }
    const goed = !fouten.length; if (!goed) mis++;
    console.log(`${goed ? 'goed' : 'FOUT'} zaad ${zaad}: ${mensen} mensen${tv ? ' en tv' : ''} (${spelers.map(s => s.soort)}), ${((Date.now() - t0) / 1000).toFixed(0)} s, ${log.length} dingen, ${reden}`);
    if (!goed) { console.log([...new Set(fouten)].slice(0, 6).map(x => '   ' + x).join('\n')); console.log('   laatste dingen:\n' + log.slice(-14).map(x => '     ' + x).join('\n'));
      if (fouten.some(f => f.startsWith('MIS'))) for (const s of spelers) try { console.log('    ', s.naam, await s.p.evaluate(() => JSON.stringify({ ok: ONLINE.verbonden, n: ONLINE.n, lob: ONLINE.lobby, plek: ONLINE.plek(), zet: ONLINE.aanZet(), mag: ONLINE.magDoen(), v: S && S.vraag, w: S && S.pol && S.pol.wacht, stoel: ONLINE.stoel.map(x => x.id.slice(0, 5) + '/' + x.naam + '/' + x.door + '/' + x.v) }).slice(0, 700))); } catch (x) { console.log('    ', s.naam, x.message.slice(0, 100)); } }
    await b.close();
  }
  console.log(`${mis ? `${mis} van ${AANTAL} potjes fout` : `Alle ${AANTAL - om} potjes goed`}${om ? `, ${om} keer viel de browser zelf om` : ''}.`); process.exit(mis ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
