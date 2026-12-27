import json,sys
V=sys.argv[1]
DEEL={1:[6,8,23,24,27,28],2:[5,7,21,22,25,26],3:[3,13,16,17,20],4:[4,14,15,18,19],5:[1,9,12,29,32],6:[2,10,11,30,31]}
d=json.load(open(f'src/data-{V}.json')); d['deel']=[next((n for n,l in DEEL.items() if i in l),0) for i in range(33)]
html=r'''<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'''+dict(a='De Wereld, poging 1: de kelken',b='De Wereld, poging 2: de sterren')[V]+r'''</title>
<style>
@font-face{font-family:Macondo;src:url(font/macondo-latin-400-normal.woff2)}
@font-face{font-family:Goudy;src:url(font/goudy-bookletter-1911-latin-400-normal.woff2);unicode-range:U+20-2F,U+3A-FF}
:root{--been:#efe3c3;--inkt:#18121e;--nacht:#15233f;--rood:#8a1e26;--zwavel:#ecc43e;--groen:#5a7452}
*{box-sizing:border-box}html,body{margin:0;overflow-x:hidden}
body{background:#0d1424;color:var(--inkt);font-family:Goudy,Macondo,Georgia,serif;font-size:16px;line-height:1.25;min-height:100vh;padding-bottom:104px}
.tafel{display:grid;grid-template-columns:196px minmax(0,1fr);gap:12px;max-width:1500px;margin:0 auto;padding:10px 12px}
.bak{overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;scrollbar-color:var(--groen) transparent}
.bord{position:relative;width:100%;max-width:calc((100vh - 100px)*BWBH);min-width:0;margin:0 auto;aspect-ratio:BW/BH;container-type:inline-size;filter:drop-shadow(0 8px 14px #0009)}
.bord>img{position:absolute;inset:0;width:100%;height:100%;border-radius:1.2cqw;display:block}
svg.laag{position:absolute;inset:0;width:100%;height:100%}
.vak{fill:#fff;fill-opacity:0;stroke:none;cursor:pointer;outline:none}
.vak.aan{fill:#fff6cf;fill-opacity:.3;stroke:#18121e;stroke-width:9;stroke-linejoin:round;paint-order:stroke}
.rand{fill:none;stroke:var(--zwavel);stroke-width:4.5;stroke-linejoin:round;pointer-events:none}
.plek{fill:transparent;cursor:pointer;outline:none}.plek:hover,.plek:focus-visible{fill:#ecc43e88;stroke:#18121e;stroke-width:2.5}
.st{pointer-events:none}.schim{fill:#0a0814;opacity:.5}
.val{animation:val .38s cubic-bezier(.3,1.5,.6,1)}@keyframes val{from{transform:translateY(-46px);opacity:0}}
.titel{font-family:Macondo;fill:var(--inkt);text-anchor:middle;pointer-events:none}
.plaat{fill:var(--been);stroke:var(--inkt);stroke-width:3;pointer-events:none}
/* kleine arcana */
.zij{display:flex;flex-direction:column;gap:9px}
.kop{background:var(--been);border:2px solid var(--inkt);border-radius:9px;padding:5px;text-align:center;box-shadow:0 3px 0 #0008}
.kop>div{border:1.6px solid var(--inkt);border-radius:4px 6px 5px 7px;padding:5px 6px 4px;background:var(--nacht);color:var(--been);position:relative;overflow:hidden}
.kop b{font:400 27px/1.05 Macondo;display:block}
.rondes{display:flex;justify-content:center;gap:4px;margin:5px 0 3px}.rondes i{width:14px;height:14px;border-radius:50%;border:1.5px solid var(--been)}.rondes i.d{background:var(--been)}.rondes i.nu{background:var(--zwavel);border-color:var(--zwavel);box-shadow:0 0 0 2px var(--nacht),0 0 0 3.5px var(--zwavel)}
.mana{display:flex;align-items:center;justify-content:center;gap:4px;font:19px Macondo;white-space:nowrap;margin-top:5px}
.mana svg{width:18px;height:20px}
.zegels{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.zegel{background:var(--been);border:2px solid var(--inkt);border-radius:8px;padding:5px 3px 4px;text-align:center;box-shadow:0 3px 0 #0008;font:15px/1.02 Macondo;display:flex;flex-direction:column;align-items:center}
.zegel svg{width:54px;height:54px;display:block;margin-bottom:3px}.zegel span{min-height:31px;display:flex;align-items:center}.zegel em{font:14px/1.15 Goudy,Macondo;font-style:normal;display:flex;align-items:center;gap:4px}.zegel em:before{content:"";width:11px;height:11px;border-radius:50%;background:var(--k,transparent);border:1.6px solid var(--inkt)}
.zegel.leeg em{color:#5b5048}
.doel{color:var(--been);font:18px/1.15 Macondo;text-align:center}
.regel{background:var(--been);border:2px solid var(--inkt);border-radius:8px;padding:8px 9px;min-height:106px;box-shadow:0 3px 0 #0008}
.regel b{font:400 21px/1.05 Macondo;display:block;border-bottom:1.6px solid var(--inkt);padding-bottom:3px;margin-bottom:4px}
/* hand */
.hand{position:fixed;left:50%;bottom:0;transform:translateX(-50%);display:flex;justify-content:center;height:92px;z-index:9;pointer-events:none}
.kaart{pointer-events:auto;width:176px;height:314px;margin:0 -5px;padding:6px;border:2px solid var(--inkt);border-radius:11px;background:var(--been);color:var(--inkt);font:inherit;text-align:left;cursor:pointer;display:flex;flex-direction:column;box-shadow:0 0 0 1px #efe3c355,0 -3px 12px #0009;transition:transform .22s cubic-bezier(.2,.9,.3,1.15);transform:translateY(var(--y,4px)) rotate(var(--r));position:relative}
.kaart:hover,.kaart:focus-visible,.kaart.op{transform:translateY(-226px);z-index:3;outline:none}
.kaart:after{content:"";position:absolute;left:0;right:0;top:100%;height:230px}
.kader{border:1.8px solid var(--inkt);border-radius:3px 5px 4px 6px;display:flex;flex-direction:column;flex:1;overflow:hidden}
.kaart .cijfer{font:18px/24px Macondo;text-align:center;border-bottom:1.8px solid var(--inkt);position:relative;letter-spacing:.06em}
.kaart .cijfer i{position:absolute;left:3px;top:1.5px;width:21px;height:21px;border-radius:50%;background:var(--nacht);color:var(--zwavel);font:17px/21px Macondo;letter-spacing:0}
.cijfer u,.cijfer s{text-decoration:none;display:block}.cijfer u{display:none}.kaart:hover u,.kaart:focus-visible u,.kaart.op u{display:block}.kaart:hover s,.kaart:focus-visible s,.kaart.op s{display:none}
.kaart .prent{height:166px;background-size:cover;background-position:50% var(--p,20%)}
.kaart .naam{font:20px/27px Macondo;text-align:center;border:solid var(--inkt);border-width:1.8px 0;letter-spacing:.07em;text-transform:uppercase}
.kaart .uitleg{padding:5px 7px;font-size:15px;line-height:1.16;flex:1;display:flex;align-items:center;justify-content:center;text-align:center}
@media(max-width:820px){.tafel{grid-template-columns:minmax(0,1fr);padding:8px;gap:9px}.zij{display:contents}.kop{order:0}.bak{order:1}.regel{order:2;min-height:0}.zegels{order:3;grid-template-columns:repeat(3,1fr)}.doel{order:4}.bord{width:820px;max-width:none}
.hand{width:100%}.kaart{margin:0 -53px;flex:none}.kaart:hover,.kaart:focus-visible,.kaart.op{transform:translateY(-226px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style></head><body>
<div class="tafel"><div class="zij">
<div class="kop"><div><b>Ronde 5 van 8</b><div class="rondes" aria-hidden="true">RONDES</div><div class="mana">Mana 5 MANA</div></div></div>
<div class="zegels">ZEGELS</div>
<div class="doel">Je hebt 2 van de 3 zegels die je nodig hebt.</div>
<div class="regel" id="regel" aria-live="polite"><b>De Wereld</b>Wijs een vak aan.</div>
</div>
<div class="bak"><div class="bord"><img src="img/bord.webp" alt="Het speelbord: een getekend eiland dat het bord vult">
<svg class="laag" viewBox="0 0 BW BH" id="s" role="group" aria-label="Speelbord"><g id="vakken"></g><path class="rand" id="rand"/><g id="plekken"></g><g id="stukken"></g>
<path class="plaat" d="M648 -2 L645 47 Q700 51 756 46 L753 -2Z"/><text class="titel" x="700" y="37" font-size="36" letter-spacing="3">XXI</text>
<path class="plaat" d="M540 1092 L537 1041 Q700 1036 863 1042 L860 1092Z"/><text class="titel" x="700" y="1079" font-size="37" letter-spacing="5">DE WERELD</text></svg></div></div></div>
<div class="hand">HAND</div>
<script>
const D=DATA,NS='http://www.w3.org/2000/svg',$=q=>document.getElementById(q),mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};
const wie={0:'Blauw (jij)',1:'Roze',2:'Groen',3:'Oranje',b:'Barbaren'},stad={};D.st.forEach(s=>{const[i]=s.split('.');stad[s]=D.eig[i]});
const pd=p=>'M'+p.map(q=>q.join(' ')).join('L')+'Z';let gekozen=null;
function stuk(n,x,y,h,w,nieuw){return{y,f(){const g=mk('g',{class:'st'+(nieuw?' val':'')},$('stukken'));mk('ellipse',{class:'schim',cx:x+5,cy:y-2,rx:w*.46,ry:h*.13,transform:`rotate(-8 ${x} ${y})`},g);mk('image',{href:'img/'+n+'.webp',x:x-w/2,y:y-h+3,width:w,height:h},g)}}}
function teken(nieuw){$('stukken').replaceChildren();const a=[];
for(const i in D.leg)for(const[t,x,y]of D.leg[i])a.push(t=='r'?stuk('ruiter'+D.eig[i],x,y,50,48):stuk('leger'+D.eig[i],x,y,45,32));
for(const k in stad){const[i,j]=k.split('.'),[x,y]=D.sl[i][j];a.push(stuk('stad'+stad[k],x,y+16,49,46,k==nieuw))}
a.sort((p,q)=>p.y-q.y).forEach(o=>o.f())}
function toon(i){document.querySelectorAll('.vak').forEach((e,j)=>e.classList.toggle('aan',j==i));$('rand').setAttribute('d',i==null?'':pd(D.pad[i]));if(i==null)return;
const n=D.n[i]||0,o=D.sl[i].filter((_,k)=>!((i+'.'+k)in stad)).length,r=$('regel');r.replaceChildren();const b=document.createElement('b');b.textContent=D.soort[i];
r.append(b,(D.eig[i]==null?'Van niemand':wie[D.eig[i]])+', '+(n==0?'geen legers':n==1?'1 leger':n+' legers')+', '+(D.sl[i].length==0?'geen bouwplekken':o==0?'geen open plek':o==1?'1 open plek':o+' open plekken')+'.'+(D.deel[i]?' Werelddeel '+' I II III IV V VI'.split(' ')[D.deel[i]]+'.':''))}
D.pad.forEach((p,i)=>{const e=mk('path',{d:pd(p),class:'vak',tabindex:0,role:'button','aria-label':D.soort[i]},$('vakken'));e.onpointerenter=()=>toon(i);e.onclick=()=>toon(i);e.onfocus=()=>toon(i)});
for(const i in D.sl)D.sl[i].forEach(([x,y],k)=>{const id=i+'.'+k,e=mk('ellipse',{cx:x,cy:y,rx:25,ry:19,class:'plek',tabindex:0,role:'button','aria-label':'Bouwplek'},$('plekken'));
const zet=()=>{if(!(id in stad)){const w=D.eig[i];stad[id]=w==null||w=='b'?0:w;teken(id)}toon(+i)};e.onpointerenter=()=>toon(+i);e.onclick=zet;e.onkeydown=v=>{if(v.key=='Enter'||v.key==' '){v.preventDefault();zet()}}});
teken();$('s').onpointerleave=e=>{if(e.pointerType=='mouse')toon(null)};
const K=[...document.querySelectorAll('.kaart')];K.forEach(k=>k.onclick=()=>{const w=k.classList.contains('op');K.forEach(q=>q.classList.remove('op'));if(!w)k.classList.add('op');else k.blur()});
document.addEventListener('click',e=>{if(!e.target.closest('.kaart'))K.forEach(q=>q.classList.remove('op'))});
const bak=document.querySelector('.bak');bak.scrollLeft=(bak.scrollWidth-bak.clientWidth)/2;
</script></body></html>'''
BW,BH=d['bw'],d['bh']
kl={'Blauw':'#26588c','Oranje':'#d67816','Groen':'#3a7634'}
import math
def ster(cx,cy,r,q=.4,n=5,f='none'): return '<path d="M'+'L'.join(f'{cx+(r if k%2==0 else r*q)*math.sin(k*math.pi/n):.1f} {cy-(r if k%2==0 else r*q)*math.cos(k*math.pi/n):.1f}' for k in range(2*n))+f'Z" fill="{f}"/>'
I=dict(
 Hoofdstad='<path fill="#8a1e26" d="M15 24l3 4 5-7 5 7 3-4 2 9H13z"/><path fill="#c9c2b0" d="M17 33h12v14H17z"/><path fill="#18121e" d="M21 47v-6q2-3 4 0v6z"/><circle cx="23" cy="37" r="1.4" fill="#18121e"/><path d="M12 47h22" /><path fill="none" d="M10 19l3 2M23 11v4M36 19l-3 2"/>',
 Steden='<path fill="#c9c2b0" d="M9 40V27h3v-3h3v3h3v-3h3v3h2v13zM26 40V21h3v-3h3v3h3v-3h2v22z"/><path fill="#8a1e26" d="M17 24l5-9 5 9v16H17z"/><path fill="#ecc43e" d="M20.500 40v-7q1.500-2 3 0v7z"/><path d="M8 40h31"/>',
 meeste='<path fill="#5a7452" d="M23 9q-13 4-12 15t12 14q12-3 12-14T23 9z"/><path fill="#ecc43e" d="M13 19l9 2 2-11q-9 3-11 9z"/><path fill="#5c6896" d="M24 22l10 2q0 9-10 13z"/><path d="M22 21l2 1 0 15M13 19l9 2 2-11M24 22l10 2"/>',
 Holy='<path fill="#ded6c0" d="M12 40l-1-16q3-12 12-12t12 11l-1 17z"/><path d="M9 40h28M23 20v12M19 20h8M19 32h8" stroke-width="2.200"/><path d="M31 18l1 20" /><path fill="none" d="M23 4v4M12 8l2 3M34 8l-2 3"/>',
 Boer='<path fill="#ecc43e" d="M14 41l4-13-7-14 6 3 1-6 5 6 5-6 1 6 6-3-7 14 4 13z"/><path d="M18 40l3-12-4-11M28 40l-3-12 4-11M23 41V17"/><path stroke="#8a1e26" stroke-width="3.500" d="M17 28h12"/>',
 rond='<circle cx="23" cy="25" r="14" fill="none" stroke="#5a7452" stroke-width="5"/><circle cx="23" cy="25" r="16.500" fill="none"/><circle cx="23" cy="25" r="11.500" fill="none"/><path fill="#8a1e26" d="M18 30V21l2 2 3-5 3 5 2-2v9z"/><path d="M8 20l5 2M38 20l-5 2M10 34l4-3M36 34l-4-3M23 7v5M23 38v5"/>')
def zegel(i): return f'<svg viewBox="0 0 46 50" aria-hidden="true"><path d="M23 1.500Q37 1 43 14T40 39 23 48.500 5 39 3 14 23 1.500z" fill="#d9c48f" stroke="#18121e" stroke-width="1.800"/><g stroke="#18121e" stroke-width="1.300" stroke-linejoin="round" stroke-linecap="round" fill="none">{I[i]}</g></svg>'
Z=''.join(f'<div class="zegel{"" if h in kl else " leeg"}" style="--k:{kl.get(h,"transparent")}">{zegel(i)}<span>{n}</span><em>{h}</em></div>' for i,n,h in (('Hoofdstad','Hoofdstad','niemand'),('Steden','Steden','niemand'),('meeste','Meeste gebieden','Blauw'),('Holy','Holy Land','Oranje'),('Boer','Boerderijen','Groen'),('rond','Rond de hoofdstad','Blauw')))
C=''.join(f'<button class="kaart" style="--r:{r}deg;--y:{y}px;--p:{p}%"><span class="kader"><span class="cijfer"><i title="Mana">{m}</i><u>{c}</u><s>{n}</s></span><span class="prent" style="background-image:url(img/k-{b}.webp)"></span><span class="naam">{n}</span><span class="uitleg">{t}</span></span></button>' for b,n,m,c,t,r,y,p in (
 ('bom','De bom',0,'XVI','Na jouw volgende beurt gaat hier alles kapot.',-2.4,8,12),('kolonisten','Kolonisten',1,'VI','Bouw een stad en zet er 2 legers bij.',-1.2,3,12),('opmars','Opmars',0,'VII','Zet 3 legers neer en loop daarna 10 stappen.',0,1,30),('heer','De Heer',1,'IV','Eén aanval met bonus, of twee gewone.',1.2,3,22),('oogst','Oogst',0,'XIII','Zet 1 leger op elke boerderij die je hebt.',2.4,8,14)))
mana=''.join(f'<svg viewBox="0 0 20 20"><path d="M10 0l2.300 6.300L17 3l-3.300 4.700L20 10l-6.300 2.300L17 17l-4.700-3.300L10 20l-2.300-6.300L3 17l3.300-4.700L0 10l6.300-2.300L3 3l4.700 3.300z" fill="#d6f6f2"/></svg>' for _ in range(5))
for a,b in (('BWBH',f'{BW/BH:.4f}'),('BW',str(BW)),('BH',str(BH)),('RONDES',''.join(f'<i class="{"nu" if k==4 else "d" if k<4 else ""}"></i>' for k in range(8))),(' MANA',mana),('ZEGELS',Z),('HAND',C),('DATA',json.dumps(d,separators=(',',':')))): html=html.replace(a,b)
open(f'uit-{V}/index.html','w').write(html)
