/* KAART-STIL · maakt de stilstaande speelkaarten in assets/kaart/heel/ opnieuw uit de dozen van src/ani/speelkaarten.js.
   De lijst en de tekst komen uit de kaarten die er al liggen; alleen het venster met de tekening wordt vervangen.
   Gebruik: python3 -m http.server 8000 in de hoofdmap, en dan: node tools/kaart-stil.cjs http://localhost:8000 [map met kaarten met tekst] */
const { chromium } = require('playwright'), fs = require('fs'), pad = require('path');
(async () => {
  const [, , site = 'http://localhost:8000', bron = pad.join(__dirname, '../assets/kaart/heel')] = process.argv, uit = pad.join(__dirname, '../assets/kaart/heel');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 700, height: 1100 } });
  await p.goto(site); await p.waitForFunction(() => typeof KAARTLEEF !== 'undefined');
  await p.evaluate(() => { document.body.innerHTML = '<div id="vel" style="position:fixed;inset:0 auto auto 0;width:630px;height:1080px;z-index:9999"></div>'; });
  for (const f of fs.readdirSync(bron).filter(f => f.endsWith('.webp'))) {
    const [nr, kant] = f.split(/[-.]/).map(Number), bytes = fs.readFileSync(pad.join(bron, f)).toString('base64');
    const url = await p.evaluate(async ([nr, kant, bytes]) => {
      const c = NR.indexOf(nr), v = document.getElementById('vel'), foto = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
      const oud = await foto('data:image/webp;base64,' + bytes), W = 630, H = 1080;
      v.innerHTML = KAARTLEEF.laag(c, kant); const doek = v.querySelector('canvas:not(.rand)');
      const vol = () => doek.dataset.gezien && doek.getContext('2d').getImageData(doek.width / 2, doek.height / 2, 1, 1).data[3];
      while (!vol()) { KIJKDOOS.wek(); await new Promise(r => setTimeout(r, 60)); }
      const d = document.createElement('canvas'); d.width = W; d.height = H;
      const x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(oud, 0, 0, W, H);
      const mana = nr === 3 && !kant ? x.getImageData(W * .81, H * .027, W * .14, H * .081) : null;
      for (const l of v.querySelectorAll('canvas')) { const r = l.getBoundingClientRect(); x.drawImage(l, r.left, r.top, r.width, r.height); }
      if (mana) x.putImageData(mana, W * .81, H * .027);
      const s = v.querySelector('.nr svg'), r = s.getBoundingClientRect(), k = s.cloneNode(true), kl = getComputedStyle(s);
      k.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); k.setAttribute('width', r.width * 2); k.setAttribute('height', r.height * 2);
      k.setAttribute('style', `color:${kl.color};fill:${kl.color};stroke:${kl.stroke};stroke-width:.17;stroke-linejoin:round;paint-order:stroke;overflow:visible`);
      x.drawImage(await foto('data:image/svg+xml,' + encodeURIComponent(k.outerHTML)), r.left, r.top, r.width, r.height);
      return d.toDataURL('image/webp', .86);
    }, [nr, kant, bytes]);
    fs.writeFileSync(pad.join(uit, f), Buffer.from(url.split(',')[1], 'base64')); console.log(f);
  }
  await b.close();
  require('child_process').execFileSync('python3', [require('path').join(__dirname, 'kaart_lijn.py')], { stdio: 'inherit' }); /* de zwarte lijn hoort op elke kaart */
})();
