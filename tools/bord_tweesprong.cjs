// node tools/bord_tweesprong.cjs: maakt src/regels/kaart-tweesprong.js uit kaart-slang.js. Draai dit opnieuw als De slang verandert.
// De tweesprong is het losse stuk voor 3 spelers (Q, 30-12): het dekt acht landen van De slang af en legt er drie voor in de plaats.
const fs=require('fs'),d=__dirname+'/../src/regels/',lees=f=>fs.readFileSync(d+f,'utf8');
const [T,B,naam]=new Function(lees('kaart-slang.js')+lees('engine.js')+';return [T,BORDDATA,VELDNAAM]')();
const WEG=[8,11,12,13,14,15,17,20],blijf=T.map((_,i)=>i).filter(i=>!WEG.includes(i)),nr={};blijf.forEach((i,k)=>nr[i]=k);
// het stuk: de mijn tegen de middelste hoofdstad, daarachter twee boerderijen. n = buren op De slang
const STUK3=[{t:'W',naam:'de mijn van De tweesprong',n:[0,7,9,10,16],s:1,b:0,x:200,y:-20},{t:'F',naam:'de bovenste boerderij van De tweesprong',n:[9],s:1,b:1,x:390,y:-120},{t:'F',naam:'de onderste boerderij van De tweesprong',n:[16,18],s:1,b:1,x:390,y:110}];
const M=blijf.length,[MIJN,NOORD,ZUID]=[M,M+1,M+2];
const N=blijf.map(i=>({t:T[i].t,naam:naam[i],x:T[i].x,y:T[i].y,n:T[i].n.filter(b=>b in nr).map(b=>nr[b]),s:T[i].s,b:T[i].b,m:T[i].m}));
STUK3.forEach(s=>N.push({...s,n:s.n.map(b=>nr[b]),m:0}));
const buren=(a,b)=>{if(!N[a].n.includes(b))N[a].n.push(b);if(!N[b].n.includes(a))N[b].n.push(a)};
N.forEach((t,i)=>[...t.n].forEach(b=>buren(i,b)));buren(MIJN,NOORD);buren(MIJN,ZUID);buren(NOORD,ZUID);
const W=N.flatMap((t,i)=>t.t==='W'&&i!==undefined?[i]:[]).filter(i=>i===MIJN||B.loting.mijnen.includes(blijf[i]));W.forEach(a=>W.forEach(b=>a!==b&&buren(a,b)));
N.forEach(t=>t.n.sort((a,b)=>a-b));
const barbaren={};for(const f in B.barbaren)if(f in nr)barbaren[nr[f]]=B.barbaren[f];
const C=[3,9,18,24].map(i=>nr[i]);
const D={naam:'tweesprong',spelers:3,
 thuis:[[4,7],[19,22],[26,28]].map(l=>l.map(i=>nr[i])),stuk:[[],[],[]], // boven, onder, links
 loting:{boerderijen:[[nr[23],nr[2],NOORD]],mijnen:W}, // de losse boerderij ligt vast, de drie mijnen worden geloot
 con:[0,2,3].map(c=>B.con[c].filter(f=>f in nr).map(f=>nr[f])),cn:[0,2,3].map(c=>B.cn[c]), // Heilige Grond: Noord, Zuid of West van De slang; Oost ligt niet op dit bord (Q, 30-12, Zegellab)
 barbaren,hoofdsteden:3,zegels:['kroon','stad','holy1','graan','ring','nest','berg','kluis','thuis'],veelGroepen:true,
 regels:{zegels:5}}; // voorstel van Claude: vijf zegels per potje. Meeste gebieden is uit het spel (Q, 30-12 11:06)
fs.writeFileSync(d+'kaart-tweesprong.js',`/* De tweesprong (Q, 30-12-2026): De slang met het losse stuk voor 3 spelers, ${N.length} landen. Gemaakt door tools/bord_tweesprong.cjs, niet met de hand bewerken.
   Alleen voor testpotjes en metingen: er staan geen vormen in, dus het speelscherm kan dit bord nog niet tekenen. */
const T=${JSON.stringify(N)};
const BORDDATA=${JSON.stringify(D)};
`);
console.log(N.length,'landen, legers per ronde',N.reduce((a,t)=>a+t.b,0),'mana',N.reduce((a,t)=>a+t.m,0),'bouwplekken',N.reduce((a,t)=>a+t.s,0));
