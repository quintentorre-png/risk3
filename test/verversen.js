// node test/verversen.js: een potje dat je ververst is daarna precies hetzelfde potje. Heeft playwright nodig, net als test/hand.js.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
web.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage(), fouten = []; p.on('pageerror', e => fouten.push(e.message));
  try {
    await p.goto(`http://127.0.0.1:${web.address().port}/`); await p.waitForTimeout(1000); const gezien = new Set();
    for (let zaad = 1; gezien.size < 9 && zaad < 60; zaad++) {
      const voor = await p.evaluate(({ zaad, al }) => { const t = nieuwePol(nieuwSpel({ mens: [2], zaad })); let n = 0; while (n++ < 900 && t.vraag && !(t.rd >= 1 && t.vraag.p === 2 && !t.pol.wacht && t.vraag.t !== 'zien' && !al.includes(t.vraag.t))) antwoord(t, bedenk(t)); if (!t.vraag) return; S = t; scherm = 2; leeg(); bewaar(); return { t: S.vraag.t, s: JSON.stringify(S) }; }, { zaad, al: [...gezien] });
      if (!voor) continue; gezien.add(voor.t); await p.reload(); await p.waitForFunction(() => typeof S !== 'undefined' && !!S && !!S.vraag); await p.waitForTimeout(500);
      const na = await p.evaluate(() => JSON.stringify(S)); if (na !== voor.s) { let i = 0; while (na[i] === voor.s[i]) i++; throw Error(`bij de vraag ${voor.t} is het potje na verversen anders: ${voor.s.slice(i - 60, i + 40)} werd ${na.slice(i - 60, i + 40)}`); }
    }
    if (fouten.length) throw Error(fouten.join('\n')); console.log('Alles goed bij:', [...gezien].join(', ')); process.exit(0);
  } catch (e) { console.error(e.message); process.exit(1); }
});
