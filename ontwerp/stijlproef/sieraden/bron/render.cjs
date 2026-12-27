const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text()));
await p.setContent('<canvas id=c></canvas>');
for(const f of['lib.js','bord.js','figuur.js','kaarten.js'])if(fs.existsSync(f))await p.addScriptTag({content:fs.readFileSync(f,'utf8')});
const G=JSON.parse(fs.readFileSync('geo.json')),want=process.argv.slice(2);
const J={bord:[1110,850,2.2,'g.translate(555,412);bord(G)'],koningin:[1280,1190,2,'koningin(G)'],bom:[250,360,3,'kaart.bom()'],kolonisten:[250,360,3,'kaart.kolonisten()'],opmars:[250,360,3,'kaart.opmars()'],heer:[250,360,3,'kaart.heer()'],oogst:[250,360,3,'kaart.oogst()']};
fs.mkdirSync('png',{recursive:true});
for(const k of want){const[w,h,s,code]=J[k];const u=await p.evaluate(([w,h,s,code,G,k])=>{const c=document.getElementById('c');c.width=w*s;c.height=h*s;const x=c.getContext('2d');x.scale(s,s);use(x);if(k!='bord'){x.fillStyle=BLK;x.fillRect(0,0,w,h)}(new Function('G',code))(G);return c.toDataURL('image/png')},[w,h,s,code,G,k]);fs.writeFileSync('png/'+k+'.png',Buffer.from(u.split(',')[1],'base64'))}
await b.close()})()
