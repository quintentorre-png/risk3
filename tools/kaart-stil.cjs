/* KAART-STIL · maakt de stilstaande speelkaarten in assets/kaart/heel/ (tekst) en assets/kaart/sym/ (pictogrammen) opnieuw uit de dozen van
   src/ani/speelkaarten.js en speelkaarten-zes.js. De lijst, de naam en het tekstvak blijven zoals ze in die mappen liggen; alleen de prent wordt vervangen.
   Gebruik: python3 -m http.server 8000 in de hoofdmap, en dan: node tools/kaart-stil.cjs 1 2 12   (kaartnummers; andere poort: SITE=http://localhost:8123)
   PRENT=map bewaart ook elke prent los, zonder nummer en lijst, 1496 breed (voor drukwerk). */
const { chromium } = require('playwright'), fs = require('fs'), pad = require('path');
/* het mooiste moment van een kaart, in tellen (bij De Toren: net als de bliksem inslaat) */
const TEL = { 1: 5.1, 2: .5, 3: 2.2, 10: 5.1, 12: .2 };
(async () => {
  const nrs = process.argv.slice(2).map(Number).filter(Boolean), site = process.env.SITE || 'http://localhost:8000'; if (!nrs.length) return console.log('Welke kaarten? Bijvoorbeeld: node tools/kaart-stil.cjs 1 2 12');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 700, height: 1100 } }), klaar = [];
  p.on('pageerror', e => console.log('FOUT', e.message)); await p.goto(site); await p.waitForFunction(() => typeof KAARTLEEF !== 'undefined');
  await p.evaluate(() => { document.body.innerHTML = '<div id="vel" style="position:fixed;inset:0 auto auto 0;width:630px;height:1080px;z-index:9999"></div>'; });
  for (const nr of nrs) for (const map of ['heel', 'sym']) for (const kant of nr === 12 ? [0] : [0, 1]) {
    const uit = pad.join(__dirname, `../assets/kaart/${map}/${nr}-${kant}.webp`), bytes = fs.readFileSync(uit).toString('base64');
    const [url, los] = await p.evaluate(async ([nr, kant, bytes, tekst, t, prent]) => {
      const c = NR.indexOf(nr), v = document.getElementById('vel'), foto = src => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = src; }), W = 630, H = 1080;
      const teken = async d => { for (let n = 0; n < 200; n++) { KIJKDOOS.teken(d, t); if (d.width !== 300 && d.getContext('2d').getImageData(d.width / 2, d.height / 2, 1, 1).data[3]) return; await new Promise(r => setTimeout(r, 60)); } throw Error('kaart ' + nr + ' laadt niet'); };
      v.innerHTML = KAARTLEEF.laag(c, kant, false, tekst); const d = document.createElement('canvas'); d.width = W; d.height = H;
      const x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(await foto('data:image/webp;base64,' + bytes), 0, 0, W, H);
      for (const l of v.querySelectorAll('canvas')) {
        l.style.transition = 'none'; l.dataset.rand = l.className; if (l.className === 'rand') { KIJKDOOS.teken(l, t); } else await teken(l);
        const r = l.getBoundingClientRect(), raam = l.closest('.raam,.raam-t'), q = raam && raam.getBoundingClientRect(); x.save(); if (q) { x.beginPath(); x.rect(q.left, q.top, q.width, q.height); x.clip(); } x.drawImage(l, r.left, r.top, r.width, r.height); x.restore();
      }
      const s = v.querySelector('.nr svg'), r = s.getBoundingClientRect(), k = s.cloneNode(true), kl = getComputedStyle(s);
      k.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); k.setAttribute('width', r.width * 2); k.setAttribute('height', r.height * 2);
      k.setAttribute('style', `color:${kl.color};fill:${kl.color};stroke:${kl.stroke};stroke-width:.17;stroke-linejoin:round;paint-order:stroke;overflow:visible`);
      x.drawImage(await foto('data:image/svg+xml,' + encodeURIComponent(k.outerHTML)), r.left, r.top, r.width, r.height);
      let los = null; if (prent && tekst) { const g = document.createElement('canvas'); g.dataset.doos = 'kaart-' + nr; if (kant) g.dataset.neg = 1; g.style.cssText = `position:fixed;left:0;top:0;width:748px;height:${KAARTDOOS.hoog[nr] * 2}px`; const m = window.devicePixelRatio; Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true }); v.append(g); await teken(g); los = g.toDataURL('image/png'); Object.defineProperty(window, 'devicePixelRatio', { value: m, configurable: true }); }
      return [d.toDataURL('image/webp', .92), los];
    }, [nr, kant, bytes, map === 'heel', TEL[nr] ?? 2, !!process.env.PRENT]);
    const vol = u => Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(uit, vol(url)); if (los) fs.writeFileSync(pad.join(process.env.PRENT, `${nr}-${kant}.png`), vol(los)); klaar.push(`${map}/${nr}-${kant}`); console.log(`${map}/${nr}-${kant}`);
  }
  await b.close();
  require('child_process').execFileSync('python3', [pad.join(__dirname, 'kaart_lijn.py'), ...klaar], { stdio: 'inherit' }); /* de zwarte lijn hoort op elke kaart */
})();
