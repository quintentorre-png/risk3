// node test/vers.js: van tabblad wisselen laadt het spel nooit opnieuw, ook niet als er intussen een nieuwe versie op de site staat. Heeft playwright nodig, net als test/hand.js.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
let versie = new Date('2026-01-01').toUTCString();
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream', 'last-modified': versie }); r.end(d); }); });
web.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 810 } }), fouten = []; p.on('pageerror', e => fouten.push(e.message));
  let ladingen = 0; p.on('load', () => ladingen++); const eis = (ja, wat) => { if (!ja) throw Error(wat); };
  /* een tabblad zonder scherm is nooit echt uit beeld, dus zeggen we dat zelf; de klok gaat een halve minuut vooruit */
  const zicht = weg => p.evaluate(weg => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => weg }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => weg ? 'hidden' : 'visible' }); const nu = Date.now.bind(Date), er = (window.__er = (window.__er || 0) + 30000); if (!window.__nu) { window.__nu = nu; Date.now = () => window.__nu() + window.__er; } document.dispatchEvent(new Event('visibilitychange')); }, weg);
  const wissel = async () => { await zicht(true); await p.waitForTimeout(4000); await zicht(false); await p.waitForTimeout(1500); };
  const foto = n => process.env.FOTO && p.screenshot({ path: path.join(process.env.FOTO, n + '.png') });
  try {
    await p.goto(`http://127.0.0.1:${web.address().port}/?vers`); await p.waitForTimeout(4000); ladingen = 0;
    await wissel(); eis(!ladingen, 'de pagina laadde opnieuw zonder nieuwe versie'); eis(!await p.locator('.vers-knop').count(), 'de knop staat er zonder nieuwe versie');
    versie = new Date('2026-01-02').toUTCString();
    await wissel(); eis(!ladingen, 'de pagina laadde opnieuw op het beginscherm'); eis(await p.locator('#begin .vers-knop').isVisible(), 'geen knop op het beginscherm'); await foto('begin');
    await p.evaluate(() => { S = nieuwePol(nieuwSpel({ mens: [2], zaad: 3 })); hervat({ S, scherm: 2, tempo, logVan: 0 }); }); await p.waitForTimeout(1500); versie = new Date('2026-01-03').toUTCString();
    await wissel(); await wissel(); eis(!ladingen, 'de pagina laadde opnieuw tijdens een potje'); await foto('potje');
    await p.evaluate(() => MENUBLAD.open()); await p.waitForTimeout(1500); eis(await p.locator('#menublad .vers-knop').isVisible(), 'geen knop in het menu'); await foto('menu');
    await p.locator('#menublad .vers-knop').click(); await p.waitForTimeout(4000); eis(ladingen === 1, 'de knop laadt niet precies één keer'); eis(await p.evaluate(() => !!S && !!S.vraag), 'het potje is weg na de knop'); eis(!await p.locator('.vers-knop').count(), 'de knop blijft staan');
    eis(!fouten.length, fouten.join('\n')); console.log('Alles goed'); process.exit(0);
  } catch (e) { console.error(e.message); process.exit(1); }
});
