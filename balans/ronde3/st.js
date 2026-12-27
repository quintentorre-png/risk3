const fs=require('fs'),G=require('./sim.js');
const vrij=G.T.reduce((n,t)=>n+G.SLOTS[t.t],0);console.log('bouwplekken',vrij);
for(const s of ['dobbel','klap']){const A=JSON.parse(fs.readFileSync('basis-'+s+'.json'));
console.log(s,'steden pp',[2,3,4,5,6,7,8].map(q=>{const l=A.filter(r=>r.mr[q]);return (l.reduce((a,r)=>a+r.mr[q].st.reduce((x,y)=>x+y)/4,0)/l.length).toFixed(1)}).join('/'));
console.log('legers pp',[2,3,4,5,6,7,8].map(q=>{const l=A.filter(r=>r.mr[q]);return (l.reduce((a,r)=>a+r.mr[q].leg.reduce((x,y)=>x+y)/4,0)/l.length).toFixed(0)}).join('/'));
console.log('eind steden totaal',(A.reduce((a,r)=>a+r.stad.flat().length,0)/A.length).toFixed(1),'6+ start r',[3,4,5,6].map(q=>{const l=A.filter(r=>r.mr[q]);return (100*l.filter(r=>Math.max(...r.mr[q].st)>=6).length/l.length).toFixed(0)}));
const e={};for(const r of A)for(const x of r.stad.flat())e[x]=(e[x]||0)+1;console.log(e);
let k={},n=0;for(const r of A)for(const c in r.ks){k[c]=(k[c]||0)+r.ks[c]/A.length/4};console.log(Object.entries(k).sort((a,b)=>b[1]-a[1]).map(([a,b])=>a+':'+b.toFixed(2)).join(' '));
for(const q of [4,5,6])console.log('koploper r'+q,['geb','leg','st','mana'].map(z=>{let a=0,n=0;for(const r of A){if(!r.mr[q])continue;const x=r.mr[q][z],m=Math.max(...x);if(x.filter(y=>y===m).length>1)continue;n++;a+=x[r.eind.p]===m}return z+' '+(100*a/n).toFixed(0)}).join(' '))}
