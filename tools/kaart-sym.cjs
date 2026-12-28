// Maakt de speelkaarten met pictogrammen als hele beelden: assets/kaart/sym/<nummer>-<0|1>.webp (630 bij 1080).
// Bron: de map van de kaartenthread (kaarten.js met symkaart(), kaart.css, t/ en a/). Q keurde ze goed op 28-12 19:18 UTC.
// node tools/kaart-sym.cjs [bronmap]   (heeft puppeteer-core en Chrome nodig)
const pp = require('puppeteer-core'), fs = require('fs'), path = require('path');
const BRON = path.resolve(process.argv[2] || '/mnt/project-files/kaartsymbolen'), UIT = path.resolve(__dirname, '../assets/kaart/sym');
(async () => {
  fs.mkdirSync(UIT, { recursive: true });
  const b = await pp.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 700, height: 1200, deviceScaleFactor: 1 });
  fs.writeFileSync(path.join(BRON, '_sym.html'), '<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="kaart.css"><style>body{margin:0;background:#0000}#k{width:630px}</style><div id="k"></div><script src="kaarten.js"></script>');
  await p.goto('file://' + path.join(BRON, '_sym.html'));
  for (let n = 1; n <= 11; n++) for (const up of n === 10 ? [0] : [0, 1]) {
    await p.evaluate((n, up) => { document.getElementById('k').innerHTML = symkaart(1, n, up); }, n, up);
    await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.querySelectorAll('img, image')].map(i => i.decode ? i.decode().catch(() => {}) : new Promise(r => { const q = new Image(); q.onload = q.onerror = r; q.src = i.href.baseVal; }))]));
    await new Promise(r => setTimeout(r, 250));
    const el = await p.$('#k .k'); await el.screenshot({ path: path.join(UIT, `${n}-${up}.webp`), type: 'webp', quality: 88, omitBackground: true });
  }
  await b.close(); fs.unlinkSync(path.join(BRON, '_sym.html'));
  require('child_process').execFileSync('python3', [require('path').join(__dirname, 'kaart_lijn.py')], { stdio: 'inherit' }); /* de zwarte lijn hoort op elke kaart */
  console.log('klaar: 21 kaarten in assets/kaart/sym/');
})();
