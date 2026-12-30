const {chromium}=require('playwright'),fs=require('fs'),L='/home/claude/risk3/lib/letters/',H='/home/claude/risk3/assets/kaart/';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:630,height:1080}});
for(const d of ['heel','sym'])for(const k of [0,1]){
 const sym=d==='sym',top=sym?676:684,neg=k?'filter:invert(1)':'',tegel=(x,g='')=>`<span class="t ${g}">${x}</span>`,m='<span class="t"><img src="picto.png"></span>',vb=(n,...r)=>`<div class="g">${tegel(n,'n')}${r.join('')}</div>`;
 const onder=sym?`<div class="s ${k?'klein':''}">${vb(3,m)}${k?vb(1,m,tegel('∞','n')):''}</div>`:`<div class="x"><p>Zet 3 muren om een gebied naar keuze.</p><p>Deze ronde kan niemand erdoor.</p>${k?'<p>1 van de 3 blijft altijd staan.</p>':''}</div>`;
 fs.writeFileSync('k.html',`<!doctype html><meta charset=utf-8><link rel=stylesheet href="${L}letters.css"><style>@font-face{font-family:Fell;src:url(fell.ttf)}@font-face{font-family:Fell;src:url(cr.ttf);unicode-range:U+30-39}*{margin:0;box-sizing:border-box}
 body{width:630px;height:1080px;position:relative;background:url(${H}${d}/8-0.webp) 0 0/630px;overflow:hidden}.neg{position:absolute;inset:0;${neg}}.neg>.kaart{position:absolute;inset:0;background:url(${H}${d}/8-0.webp) 0 0/630px}
 .prent{position:absolute;left:38px;top:39px;width:555px;height:${top-39-8}px;background:url(prent.png) 50% 60%/cover}
 .lijn{position:absolute;left:34px;width:563px;height:9px;background:#17111c}
 .nr{position:absolute;top:46px;width:630px;text-align:center;font:700 50px/1 Kopletter;color:#fff8e4;-webkit-text-stroke:9px #17111c;paint-order:stroke}
 .naam{position:absolute;left:42px;width:546px;top:${top+8}px;height:${sym?64:58}px;display:grid;place-items:center;font:62px/1 Kaartletter;color:#17111c;background:#f4e9cc}
 .vak{position:absolute;left:46px;width:538px;top:${top+92}px;height:${1012-top-92}px;background:#f4e9cc}
 .x,.s{position:absolute;left:46px;width:538px;top:${top+88}px;height:${1012-top-88}px;display:flex;align-items:center;justify-content:center}.x{flex-direction:column;gap:8px;text-align:center;font:${k?35:42}px/1.18 Fell;color:#17111c}.x p{text-wrap:balance;max-width:500px}
 .s{gap:34px}.g{display:flex}.t{width:194px;height:194px;border:3px solid #17111c;display:grid;place-items:center;overflow:hidden}.t+.t{margin-left:-3px}.klein{gap:22px}.klein .t{width:98px;height:98px}.t img{width:100%;display:block}.n{background:#e2ad4a;font:600 120px/1 Fell;color:#17111c}.klein .n{font-size:66px}</style>
 <div class=neg><div class=kaart></div><div class=prent></div><div class=lijn style="top:${top-9}px"></div><div class=lijn style="top:32px"></div><div class=nr>XIII</div><div class=naam><span>DE MUUR.</span></div><div class=vak></div>${sym?'':onder}</div>${sym?onder:''}`);
 await p.goto('file://'+process.cwd()+'/k.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:`uit-${d}-${k}.png`})}
await b.close();fs.unlinkSync('k.html')})()
