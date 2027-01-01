// node test/letters.js: elke letter die je ziet komt uit het spel zelf, nooit van de computer, en staat er meteen goed. Heeft playwright nodig, net als test/hand.js.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => setTimeout(() => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }, 15)); });
const fout = new Map();
/* vraag de browser zelf welk lettertype hij per stukje tekst echt gebruikt */
const kijk = async (p, waar) => {
  const c = await p.context().newCDPSession(p); await c.send('DOM.enable'); await c.send('CSS.enable');
  await p.evaluate(() => { document.querySelectorAll('[data-lt]').forEach(e => e.removeAttribute('data-lt')); let n = 0; for (const e of document.querySelectorAll('body *')) if (!/^(SCRIPT|STYLE)$/.test(e.tagName) && (e.tagName === 'INPUT' || [...e.childNodes].some(k => k.nodeType === 3 && k.data.trim())) && e.getClientRects().length) e.dataset.lt = n++; });
  const { root } = await c.send('DOM.getDocument', { depth: 0 }), { nodeIds } = await c.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-lt]' });
  for (const nodeId of nodeIds) { const { fonts } = await c.send('CSS.getPlatformFontsForNode', { nodeId }).catch(() => ({ fonts: [] })); for (const f of fonts) if (!f.isCustomFont) { const { outerHTML } = await c.send('DOM.getOuterHTML', { nodeId }); fout.set(f.familyName + outerHTML.replace(/\d+/g, ''), `${waar}: ${f.familyName} in ${outerHTML.slice(0, 220)}`); } }
  await c.detach(); return nodeIds.length;
};
web.listen(0, async () => {
  const b = await chromium.launch(), adres = `http://127.0.0.1:${web.address().port}/`; let n = 0;
  const open = async (maat, bij = '') => { const p = await b.newPage(maat);
    await p.addInitScript(() => { const zie = () => { if (window.__eerst) return; const h = document.querySelector('#titel h1'); if (h && h.getClientRects().length) window.__eerst = [...document.fonts].map(f => f.family + f.weight + ' ' + f.status); else requestAnimationFrame(zie); }; requestAnimationFrame(zie); });
    await p.goto(adres + bij); await p.waitForTimeout(2500); return p; };
  const potje = async (maat, zaden, naam) => { const p = await open(maat), al = [];
    for (const zaad of zaden) for (let k = 0; k < 3; k++) {
      const t = await p.evaluate(({ zaad, al }) => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); const t = nieuwePol(nieuwSpel({ mens: [2], zaad })); let n = 0; while (n++ < 900 && t.vraag && !(t.rd >= 1 && t.vraag.p === 2 && !al.includes(t.vraag.t))) antwoord(t, bedenk(t)); if (!t.vraag) return ''; S = t; scherm = 2; document.getElementById('begin').hidden = true; hervat({ S: t, scherm: 2, tempo, logVan: 0 }); return t.vraag.t; }, { zaad, al });
      if (!t) break; al.push(t); await p.waitForTimeout(900); n += await kijk(p, `${naam}, vraag ${t}`);
    }
    for (const [w, f] of [['menu', () => MENUBLAD.open()], ['kaarten', () => KAARTBLAD.open()], ['terugblik', () => LOGBOEK.open()], ['regels', () => spelregels()], ['deal', () => DEALS.begin()]]) { await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await p.evaluate(`(${f})()`).catch(() => {}); await p.waitForTimeout(900); n += await kijk(p, `${naam}, ${w}`); }
    await p.close(); return al.length; };
  try {
    const breed = { viewport: { width: 1440, height: 810 } }, smal = { viewport: { width: 844, height: 390 } };
    const begin = async () => { const p = await open(breed), laat = await p.evaluate(() => (window.__eerst || ['niets gezien']).filter(x => !/ loaded$/.test(x))); if (laat.length) fout.set('laat', 'nog niet klaar toen het beginscherm in beeld kwam: ' + laat.join(', '));
      n += await kijk(p, 'beginscherm'); await p.evaluate(() => MENUBLAD.opties()); await p.waitForTimeout(800); n += await kijk(p, 'opties'); await p.evaluate(() => MENUBLAD.dicht()); await p.evaluate(() => TITEL.kies()); await p.waitForTimeout(4000); n += await kijk(p, 'wie ben jij');
      /* namen met bijzondere letters, en alle tekens die het spel gebruikt, in elke letter */
      await p.evaluate(() => { document.body.insertAdjacentHTML('beforeend', ['Kopletter', 'Kaartletter', 'Caudex'].map(f => `<div style="position:fixed;z-index:999;font-family:${f},'Alegreya Sans',serif">Łukasz Şebnem Zoë Ñuñez Čapek ő – × · … ’ “” ✓ ✕ ⇄ ⇅ → ← ★ ▶ ● − ½ €</div>`).join('')); }); await p.waitForTimeout(300); n += await kijk(p, 'bijzondere tekens'); await p.close(); };
    const vragen = await Promise.all([potje(breed, [1, 5, 9, 14], 'breed'), potje(smal, [2, 6, 11], 'klein'), begin().then(() => 0), (async () => { const p = await open(breed, '?lijn=ws://127.0.0.1:1#kamer=ABCD'); n += await kijk(p, 'kamer'); await p.close(); const t = await open(breed, '?lijn=ws://127.0.0.1:1#tv=ABCD'); n += await kijk(t, 'tv'); await t.close(); return 0; })()]);
    if (fout.size) throw Error([...fout.values()].slice(0, 25).join('\n')); console.log(`Alles goed: ${n} stukjes tekst, ${vragen[0] + vragen[1]} vragen`); process.exit(0);
  } catch (e) { console.error(e.message); process.exit(1); }
});
