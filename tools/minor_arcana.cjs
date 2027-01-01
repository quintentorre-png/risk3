/* hoort bij minor_arcana.py: zet prent en naam in de blauwe lijst */
const {chromium}=require('playwright'),fs=require('fs'),K=require('/tmp/w/r.json');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:504,height:920}}),css=`@font-face{font-family:Kaartletter;src:url(data:font/woff2;base64,${fs.readFileSync(__dirname+'/../lib/letters/kaartletter.woff2','base64')})}`;
await p.setContent(`<style>${css}
*{margin:0;box-sizing:border-box}body{background:none;color:#0c1a3e}#k{position:absolute;inset:0;background:#dcecf6;border:7px solid #0c1a3e;border-radius:30px}#i{position:absolute;inset:24px;border:5px solid #0c1a3e;overflow:hidden;background:#dcecf6}#i>img{width:100%;height:799px;object-fit:cover;object-position:50% 40%;display:block}
#o{position:absolute;left:0;right:0;bottom:0;background:#dcecf6;border-top:5px solid #0c1a3e;text-align:center}#n{height:58px;font:40px/1 Kaartletter;padding-top:13px;white-space:nowrap}
</style><div id=w></div>`);
const z=async(h,f)=>{await p.evaluate(async h=>{document.getElementById('w').innerHTML=h;await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));const n=document.getElementById('n');if(n){let s=40;const r=document.createRange();r.selectNodeContents(n);while(r.getBoundingClientRect().width>420&&s>20)n.style.fontSize=--s+'px'}},h);await p.waitForTimeout(30);await p.screenshot({path:`/tmp/w/${f}.png`,omitBackground:true})};
for(const[i,a,n]of K)await z(`<div id=k></div><div id=i><img src="${a}"><div id=o><div id=n>${n}.</div></div></div>`,'rk-'+i);
await b.close()})()
