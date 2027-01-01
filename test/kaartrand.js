// node test/kaartrand.js: het speelscherm als tarotkaart op een laptop, een telefoon op zijn kant en een telefoon rechtop.
// Kijkt of geen leger, bouwplek of gebied onder een kaart of zegel verdwijnt, of alles binnen beeld valt, en of een kaart kiezen, passen en kantelen werkt.
// BEELD=map bewaart foto's. Eén maat: node test/kaartrand.js telefoon (of laptop, klein, hoog, rechtop); zo kunnen ze ook naast elkaar draaien.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const wortel = path.join(__dirname, '..'), beeld = process.env.BEELD, SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const eis = (x, t) => { if (!x) { console.log('  MIS:', t); process.exitCode = 1; } else console.log('  goed:', t); };
const kijk = async (b, naam, w, h, tel) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: tel, isMobile: tel }), pag = await c.newPage(), fout = []; pag.on('pageerror', e => fout.push(e.stack.slice(0, 300)));
  await pag.goto(`http://localhost:${web.address().port}/`); await pag.waitForTimeout(1200);
  const p = tel ? await (await pag.waitForSelector('#draai')).contentFrame() : pag; await p.waitForFunction(() => typeof OSCHERM !== 'undefined');
  await p.evaluate(() => { ANI.inst.aan = false; keuze.mens = [0]; toonBegin(); $('start').click(); clearTimeout(klok); aniNr++; let n = 0; while (!(S.vraag.t === 'beurt' && S.vraag.p === 0 && S.rd >= 2) && n++ < 3000) antwoord(S, bedenk(S)); verder(); });
  for (let i = 0; i < 9; i++) { await pag.waitForTimeout(120); await p.evaluate(() => document.getElementById('zo-ok')?.click()); }
  /* wachten tot de kaarten op hun plek liggen; op een drukke computer duurt dat langer dan een vaste tijd */
  const stil = async () => { await pag.waitForTimeout(400); await p.waitForFunction(() => new Promise(k => requestAnimationFrame(() => requestAnimationFrame(() => k(!document.getElementById('hand').getAnimations({ subtree: true }).some(a => a instanceof CSSTransition && a.playState === 'running')))))); await pag.waitForTimeout(300); };
  /* vijf kaarten en vijf minor arcana, overal legers en zegels in elke hoek: de volste stand */
  await p.evaluate(() => { S.hand[0] = [1, 2, 4, 5, 6]; T.forEach((_, i) => { if (!S.a[i]) { S.a[i] = 1; S.o[i] = -1; } }); S.hand[0] = S.hand[0].slice(0, 5); S.klein[0] = S.kstapel.slice(0, 5); S.open = Math.min(6, S.zs.length); S.zs.slice(0, 3).forEach((z, i) => { S.gehaald[i].push(z); S.gehaald[3].push(z); });
    /* is een ander aan de beurt, dan ligt de hand in rust en moet elk gebied vrij zijn; in je eigen beurt ligt hij als waaier in het midden (handplek.js) */
    S.vraag.p = 1; teken(); clearTimeout(klok); }); await stil();
  console.log(`${naam} (${w} x ${h})`); const uit = await p.evaluate(() => {
    const s = TAFEL.schaal(), door = (x, y) => { const e = document.elementsFromPoint(x, y).find(e => e.closest('#tafel') && !['kr-lijst', 'tafel'].includes(e.id) && getComputedStyle(e).pointerEvents !== 'none'); return e && (e.closest('[id]').id + ' ' + (e.dataset.p || e.dataset.c || e.dataset.i || '')); }, l = [];
    T.forEach((t, i) => { [['leger', PL[i].leg, -22], ...(WERELD_VELD[i].sl || []).slice(0, 3).map((q, j) => ['bouwplek ' + j, q, 0])].forEach(([wat, q, op]) => { const a = BORD.scherm([q[0], q[1] + op]), e = door(a.x, a.y); if (a.x < 14 * s || a.y < 14 * s || a.x > innerWidth - 14 * s || a.y > innerHeight - 14 * s) l.push(`${wat} van ${naam(i)} (${i}) valt buiten beeld`); else if (e) l.push(`${wat} van ${naam(i)} (${i}) ligt onder ${e}`); }); });
    const rand = [...document.querySelectorAll('#tafel button')].filter(b => b.getClientRects().length && !b.closest('#hand')).filter(b => { const r = b.getBoundingClientRect(); return r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map(b => b.id || b.className);
    return { l, rand, breed: innerWidth > innerHeight, smal: KAARTRAND.smal() }; });
  eis(!uit.l.length, 'alles op het bord is te zien ' + uit.l.join('; ')); eis(!uit.rand.length, 'elke knop valt binnen beeld ' + uit.rand); eis(uit.breed, 'het potje ligt breed'); if (beeld) await pag.screenshot({ path: `${beeld}/rand-${naam}.jpg`, type: 'jpeg', quality: 85 });
  await p.evaluate(() => { S.vraag.p = 0; teken(); }); await stil(); if (beeld) await pag.screenshot({ path: `${beeld}/rand-${naam}-beurt.jpg`, type: 'jpeg', quality: 85 });
  /* een kaart kiezen met een echte klik of tik, en weer wegleggen */
  let midden; const zoek = async () => { midden = await p.evaluate(() => { const r = document.querySelectorAll('#hand button[data-c]')[2].getBoundingClientRect(); return [r.left + r.width * .2, r.top + 60 * TAFEL.schaal()]; }); }; await zoek(); const om = tel && h > w, klik = async ([x, y]) => { const q = om ? [w - y, x] : [x, y]; tel ? await pag.touchscreen.tap(...q) : await pag.mouse.click(...q); await pag.waitForTimeout(350); };
  await klik(midden); eis(await p.evaluate(() => ui.kaart > 0 && document.getElementById('k-speel') && document.getElementById('k-speel').getBoundingClientRect().right <= innerWidth), 'een kaart aantikken geeft de drie keuzes'); if (beeld) await pag.screenshot({ path: `${beeld}/rand-${naam}-kaart.jpg`, type: 'jpeg', quality: 85 });
  await klik(await p.evaluate(() => { const a = BORD.scherm(PL[6].leg); return [a.x, a.y]; })); eis(await p.evaluate(() => !ui.kaart), 'naast de kaart tikken legt hem terug');
  /* met de muis een kaart slepen: er hangt één kaart onder je muis, op kaartmaat, en loslaten naast de plekken doet niets */
  if (!tel) {
    await pag.mouse.move(w / 2, h * .8); await pag.waitForTimeout(900); await zoek(); await pag.mouse.move(...midden); await pag.waitForTimeout(400); await pag.mouse.down(); await pag.mouse.move(w / 2, h * .82, { steps: 6 });
    eis(await p.evaluate(() => { const g = document.getElementById('t-sleep'), r = g && g.getBoundingClientRect(); return r && r.width > 80 * TAFEL.schaal() && r.height < 420 * TAFEL.schaal(); }), 'een gesleepte kaart blijft kaartmaat');
    await pag.mouse.up(); eis(await p.evaluate(() => !document.getElementById('t-sleep') && !ui.kaart && S.vraag.p === 0), 'en ernaast loslaten legt hem terug'); await pag.waitForTimeout(450);
  }
  const pas = await p.evaluate(() => { const r = document.getElementById('kr-pas').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await klik(pas); eis(await p.evaluate(() => S.vraag.p === 0 && ui.pas === 1), 'Pas vraagt één keer of je het zeker weet'); await klik(pas); eis(await p.evaluate(() => S.pas[0]), 'en dan heb je gepast');
  eis(!fout.length, 'geen fouten ' + fout.join('\n')); await c.close();
};
(async () => { const b = await chromium.launch(); for (const x of [['laptop', 1600, 900, false], ['klein', 1280, 720, false], ['hoog', 1440, 900, false], ['telefoon', 844, 390, true], ['rechtop', 390, 844, true]].filter(x => !process.argv[2] || process.argv[2] === x[0])) await kijk(b, ...x).catch(e => { console.log('  MIS:', x[0], e.message); process.exitCode = 1; }); await b.close(); web.close(); })();
