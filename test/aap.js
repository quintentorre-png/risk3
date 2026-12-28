// AAP: speelt hele potjes door in een echte browser willekeurig op alles te klikken wat je kunt aanklikken, met de echte muis (of tikken).
// node test/aap.js [seconden] [zaad] [telefoon|laptop]   Heeft playwright nodig. Met RUSTIG=1 beweegt het scherm niet, dan past er meer spel in dezelfde tijd.
// Fout is: een fout in de pagina, of een spel dat stil blijft staan terwijl er van alles is aangeklikt.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const DUUR = (+process.argv[2] || 120) * 1000, ZAAD = +process.argv[3] || 1, TEL = process.argv[4] === 'telefoon', STILTE = 60000;
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
let z = ZAAD * 7919 + 13; const R = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648;
web.listen(0, async () => {
  const b = await chromium.launch(), c = await b.newContext({ ...(TEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 768 } }), ...(process.env.RUSTIG ? { reducedMotion: 'reduce' } : {}) });
  const p = await c.newPage(), fouten = []; p.on('pageerror', e => fouten.push(e.stack.slice(0, 500))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) fouten.push('console: ' + m.text().slice(0, 400)); });
  await p.goto(`http://127.0.0.1:${web.address().port}/`); await p.waitForTimeout(3000);
  let q = p; if (TEL) q = await (await p.waitForSelector('#draai')).contentFrame(); await q.waitForFunction(() => typeof nieuwePol === 'function' && typeof OSCHERM !== 'undefined');
  const begin = n => q.evaluate(n => { tempo = 60; S = nieuwePol(nieuwSpel({ mens: [0], zaad: n })); scherm = 0; stapelTerug = []; leeg(); TITEL.weg(); document.getElementById('begin').hidden = true; document.getElementById('spel').hidden = false; verder(); }, n);
  await begin(ZAAD); const t0 = Date.now(), gedaan = {}; let stand = '', sinds = Date.now(), uit = 0, klikken = 0, fout = 0, laatst = [], tel = 0;
  while (Date.now() - t0 < DUUR && !fout) {
    const s = await q.evaluate(() => { if (!S) return { weg: 1 }; if (S.einde) return { einde: 1 };
      /* alles wat je kunt aanklikken en wat ook echt bovenop ligt */
      const l = [...document.querySelectorAll('button:not(:disabled),[role=button],#kaart .kan,[data-t]')].map(e => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return; for (const [fx, fy] of [[.5, .5], [.3, .4], [.7, .6]]) { const x = r.left + r.width * fx, y = r.top + r.height * fy, o = document.elementFromPoint(x, y); if (o && (o === e || e.contains(o))) return { x, y, n: e.id || e.dataset.doe || e.dataset.k || e.dataset.c && 'kaart' || e.className && String(e.className.baseVal ?? e.className).split(' ')[0] || e.textContent.slice(0, 12), t: e.textContent.trim().slice(0, 30) }; } }).filter(Boolean)
        .filter(x => !/menu|z-naam|w-zegel|opnieuw|stoppen|begin|kamer|online|volledig|beeld|geluid|nieuw potje|terugblik/i.test(x.n + ' ' + x.t));
      const v = S.vraag; return { k: JSON.stringify([S.o, S.a, S.c, S.hand, S.log.length, v && v.t, v && v.p, S.beurt, S.g && S.g.worp]), mijn: !!v && mens(v.p) || !!S.pol.wacht, v: v && v.t + v.p, l, dealt: DEALS.open() }; });
    if (s.weg) { await begin(ZAAD + 1000 + tel++); continue; }
    if (s.einde) { uit++; console.log(`  potje uitgespeeld, ${klikken} klikken`); await p.waitForTimeout(2500); await begin(ZAAD + 100 * ++tel); continue; }
    if (s.k !== stand) { stand = s.k; sinds = Date.now(); }
    if (Date.now() - sinds > STILTE) { fout++; console.log('STIL:', s.v, 'deal open', s.dealt, 'te klikken:', s.l.map(x => x.n + '/' + x.t).join(', ').slice(0, 900), '\n laatst:', laatst.slice(-25).join(' ')); if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO }); break; }
    const wijs = s.l.filter(x => /ok|verder|klaar|sluit|niet|over/i.test(x.n + x.t)), rij = R() < .35 && wijs.length ? wijs : s.l; if (!rij.length) { await p.waitForTimeout(150); continue; }
    const x = (R() < .7 && rij.filter(x => !/^(tok|kijk|kr-deal|dicht)/.test(x.n)).length ? rij.filter(x => !/^(tok|kijk|kr-deal|dicht)/.test(x.n)) : rij).sort(() => R() - .5)[0]; klikken++; gedaan[x.n] = (gedaan[x.n] || 0) + 1; laatst.push(x.n);
    if (TEL) await q.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y); e && e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y, view: window })); }, x); else await p.mouse.click(x.x, x.y);
    await p.waitForTimeout(process.env.RUSTIG ? 40 : 120);
    if (fouten.length) { fout++; console.log('na:', laatst.slice(-8).join(' ')); }
  }
  if (fouten.length) console.log([...new Set(fouten)].slice(0, 5).join('\n'));
  console.log(`${uit} potjes uit, ronde ${await q.evaluate(() => S && S.rd)}, ${klikken} klikken:`, Object.entries(gedaan).sort((a, b) => b[1] - a[1]).slice(0, 40).map(x => x.join(' ')).join(', '));
  console.log(fout ? 'Er ging iets mis.' : 'Alles goed.'); process.exit(fout ? 1 : 0);
});
