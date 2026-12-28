// node test/uitleg.js: kijkt in een echte browser of de uitleg bij een gebied, zegel en speler op tijd weggaat, met de muis en met een vinger.
// Heeft playwright nodig, net als test/online.js. Met BEELD=map komen er schermbeelden in die map.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW || 'playwright');
const wortel = path.join(__dirname, '..'), beeld = process.env.BEELD, poort = +process.env.POORT || 8137, SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const web = http.createServer((q, r) => { const f = path.join(wortel, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(poort);
const eis = (x, t) => { if (!x) throw Error('Mislukt: ' + t); console.log('  goed:', t); }, wacht = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(), fouten = [];
  const open = async (w, h, tel, bord = '') => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!tel, isMobile: !!tel }), p = await c.newPage(); let k = p; p.setDefaultTimeout(6000); p.on('pageerror', e => fouten.push(e.message));
    await p.goto(`http://localhost:${poort}/${bord}`); /* met de kaartrand speelt een telefoon in een eigen vak (draai.js) */
    if (tel && !bord) { k = await (await p.waitForSelector('#draai')).contentFrame(); k.touchscreen = p.touchscreen; k.screenshot = o => p.screenshot(o); }
    await k.waitForSelector('#start', { state: 'attached' });
    /* de computers spelen tot jij in ronde 3 aan de beurt bent */
    await k.evaluate(() => { ANI.inst.aan = false; for (let z = 1, klaar = false; !klaar; z++) { S = nieuwePol(nieuwSpel({ mens: [], soort: 'dobbel', sterkte: 1, zaad: z })); let n = 0; while (!S.einde && n++ < 5000 && !(klaar = S.rd === 3 && S.vraag.t === 'beurt' && S.vraag.p === 0)) zet2(S, bedenk(S)); } S.mens = [0]; scherm = 0; leeg(); verder(); });
    await wacht(500); return k;
  };
  const info = p => p.evaluate(() => { const i = document.getElementById('info'), r = i.getBoundingClientRect(); return i.hidden || !r.width ? '' : i.textContent; }), donker = p => p.evaluate(() => !!document.querySelector('#w-uitleg g[opacity]'));
  const heet = async (p, f) => (await info(p)).trim().toLowerCase().startsWith((await p.evaluate(f => naam(f), f)).toLowerCase());
  const veld = (p, f) => p.evaluate(f => { const q = WERELD_VELD[f].c, m = document.getElementById('kaart').getScreenCTM(), d = new DOMPoint(q[0], q[1]).matrixTransform(m); return [d.x, d.y]; }, f), zeg = (p, i) => p.evaluate(i => { const r = document.getElementById('w-zegel-' + i).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i);
  const foto = async (p, n) => { if (beeld) await p.screenshot({ path: `${beeld}/${n}.jpg`, type: 'jpeg', quality: 85 }); };

  console.log('muis'); let p = await open(1440, 810);
  /* een gebied: alleen na een klik (Q 28-12), en weg zodra de muis van het gebied en van het kaartje af is */
  const kaartje = p => p.evaluate(() => { const r = document.getElementById('info').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await p.mouse.move(720, 200); await wacht(400); /* eerst naar het bord: dan zakt de waaier (handplek.js) */
  await p.mouse.move(...await veld(p, 19)); await wacht(700); eis(!await info(p) && !await p.evaluate(() => !!document.getElementById('w-uitleg')), 'een gebied aanwijzen doet niets');
  await p.mouse.click(...await veld(p, 19)); await wacht(150); eis(await heet(p, 19), 'een klik toont het gebied'); await foto(p, 'gebied');
  await wacht(1500); eis(await heet(p, 19), 'en het blijft zolang de muis erop staat');
  await p.mouse.move(...await kaartje(p), { steps: 25 }); await wacht(900); eis(await heet(p, 19), 'van het gebied naar het kaartje bewegen sluit het niet');
  await p.mouse.move(5, 400); await wacht(600); eis(!await info(p) && !await p.evaluate(() => !!document.getElementById('w-uitleg')), 'muis van gebied en kaartje af is uitleg weg');
  await p.mouse.click(...await veld(p, 19)); await wacht(100); await p.mouse.move(...await veld(p, 27)); await wacht(700); eis(!await info(p), 'op een ander gebied gaan staan sluit het, zonder een nieuw te openen');
  await p.mouse.click(...await veld(p, 27)); await wacht(150); eis(await heet(p, 27), 'en daar klikken toont dat gebied'); await p.mouse.move(5, 400); await wacht(600);
  await p.mouse.move(...await zeg(p, 1)); await wacht(600); eis(await info(p) && await donker(p), 'een zegel aanwijzen licht het bord op');
  await p.mouse.move(5, 400); await wacht(60); eis(!await info(p) && !await donker(p), 'muis weg en alles is weer gewoon');
  await p.mouse.click(...await zeg(p, 1)); await p.mouse.move(400, 400); await wacht(500); eis(/Terug naar het spel/.test(await info(p)) && await donker(p), 'een aangeklikt zegel blijft staan, met een knop terug'); await foto(p, 'zegel');
  const voor = await p.evaluate(() => JSON.stringify([S, ui])); await p.mouse.click(...await veld(p, 14)); await wacht(60); eis(!await info(p) && !await donker(p), 'een klik op het bord sluit hem'); eis(voor === await p.evaluate(() => JSON.stringify([S, ui])), 'en doet verder niets');
  await p.mouse.click(...await zeg(p, 2)); await wacht(100); await p.keyboard.press('Escape'); await wacht(60); eis(!await info(p) && !await donker(p), 'Esc sluit hem');
  await p.mouse.move(5, 400); await p.mouse.click(...await zeg(p, 2)); await wacht(100); await p.click('#u-terug'); await wacht(60); eis(!await info(p) && !await donker(p), 'de knop sluit hem');
  await wacht(800); await p.mouse.click(...await zeg(p, 2)); await wacht(100); await p.mouse.click(...await zeg(p, 2)); await wacht(700); eis(!await info(p) && !await donker(p), 'nog eens op het zegel klikken sluit hem ook');
  await p.mouse.move(5, 400); await wacht(100); await p.evaluate(() => { S.vraag = { t: 'plaats', p: 0, over: 3, n: 3, gezet: {} }; teken(); }); const mijn = await p.evaluate(() => /* een eigen gebied waar niets overheen ligt */ van(S, 0).find(f => { const q = WERELD_VELD[f].c, d = new DOMPoint(q[0], q[1]).matrixTransform(document.getElementById('kaart').getScreenCTM()), e = document.elementFromPoint(d.x, d.y); return e && e.closest('#kaart'); })), n = await p.evaluate(f => S.a[f], mijn);
  await p.mouse.move(...await veld(p, mijn)); await wacht(600); eis(!await info(p), 'tijdens een keuze komt er geen uitleg tussen'); await p.mouse.click(...await veld(p, mijn)); await wacht(200); eis(await p.evaluate(f => S.a[f], mijn) === n + 1, 'en een gebied kiezen werkt gewoon');

  console.log('telefoon op zijn kant, met de kaartrand'); p = await open(844, 390, true); const nog = await p.evaluate(() => T.findIndex((_, f) => T[f].t === 'F' && S.o[f] !== 0));
  await p.touchscreen.tap(...await veld(p, nog)); await wacht(250); eis(await heet(p, nog), 'tikken toont het gebied'); await foto(p, 'rand gebied');
  await wacht(900); await p.touchscreen.tap(...await veld(p, 0)); await wacht(250); eis(!await heet(p, nog), 'ernaast tikken haalt het weg');

  /* het oude bord heeft op de telefoon nog bord en kaarten boven elkaar */
  for (const [naam, w, h] of [['telefoon rechtop', 390, 844], ['telefoon op zijn kant', 844, 390]]) {
    console.log(naam); p = await open(w, h, true, '?bord=kruisvuur'); eis(await p.evaluate(() => document.body.classList.contains('half')), 'bord en kaarten op één scherm');
    await p.touchscreen.tap(...await veld(p, 19)); await wacht(250); eis((await heet(p, 19)), 'tikken toont het gebied'); await foto(p, naam + ' gebied');
    await p.touchscreen.tap(...await veld(p, 19)); await wacht(250); eis(!await info(p), 'nog een tik haalt het weg'); await wacht(700);
    await p.touchscreen.tap(...await zeg(p, 1)); await wacht(250); eis(await info(p) && await donker(p), 'een zegel licht het bord op'); await foto(p, naam + ' zegel');
    eis(await p.evaluate(() => { const r = document.getElementById('info').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; }), 'de uitleg past op het scherm');
    await p.touchscreen.tap(...await veld(p, 14)); await wacht(250); eis(!await info(p) && !await donker(p), 'een tik op het bord brengt je terug');
    await p.touchscreen.tap(...await zeg(p, 2)); await wacht(250); await p.tap('#u-terug'); await wacht(100); eis(!await info(p) && !await donker(p), 'de knop ook');
  }
  await b.close(); web.close(); if (fouten.length) throw Error(fouten.join('\n')); console.log('Alles goed.');
})().catch(e => { console.error(e); process.exit(1); });
