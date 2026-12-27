const fs=require('fs');const G=require('./sim.js');
for(const s of ['dobbel','klap']){if(!fs.existsSync('basis-'+s+'.json'))continue;const L=JSON.parse(fs.readFileSync('basis-'+s+'.json'));const N=L.length,pc=(x,n=N)=>(100*x/n).toFixed(1);
 const tel=f=>{const m={};for(const r of L){const k=f(r);m[k]=(m[k]||0)+1}return Object.fromEntries(Object.entries(m).sort().map(([k,v])=>[k,+pc(v)]))};
 console.log('\n==',s,N);console.log('einde',tel(r=>r.eind.hoe+r.rd));
 console.log('kleur',tel(r=>r.eind.p),'plek vanaf eerste starter',tel(r=>(r.eind.p-r.start+4)%4));
 for(const rd of [6,7,8])for(const h of ['zegels','telling']){const l=L.filter(r=>r.rd===rd&&r.eind.hoe===h);if(l.length)console.log(' plek in slotronde',rd,h,l.length,[0,1,2,3].map(i=>pc(l.filter(r=>r.orde.indexOf(r.eind.p)===i).length,l.length)))}
 const tb=L.filter(r=>r.eind.hoe==='telling');console.log('telling: gelijk op zegels',pc(tb.filter(r=>{const m=Math.max(...r.az);return r.az.filter(x=>x===m).length>1}).length,tb.length),'zegels winnaar',[1,2,3,4,5].map(k=>pc(tb.filter(r=>r.az[r.eind.p]===k).length,tb.length)));
 console.log('zegel in bezit van winnaar einde',G.CAT.map((k,j)=>k+' '+pc(L.filter(r=>r.zw[j]===r.eind.p).length)));
 console.log('zegel van niemand per rondestart',G.CAT.map((k,j)=>{let a=0,n=0;for(const r of L)for(let q=2;q<=r.rd;q++){n++;a+=r.mr[q].zeg[j]<0}return k+' '+pc(a,n)}));
 console.log('zelfde houder volgende rondestart',G.CAT.map((k,j)=>{let a=0,n=0;for(const r of L)for(let q=2;q<r.rd;q++){if(r.mr[q].zeg[j]<0)continue;n++;a+=r.mr[q+1].zeg[j]===r.mr[q].zeg[j]}return k+' '+pc(a,n)}));
 console.log('winkans voor houder bij start ronde',[2,3,4,5,6].map(q=>'r'+q+': '+G.CAT.map((k,j)=>{const l=L.filter(r=>r.mr[q]&&r.mr[q].zeg[j]>=0);return k+' '+pc(l.filter(r=>r.mr[q].zeg[j]===r.eind.p).length,l.length)}).join(' ')));
 // varia
 for(const v of G.VARIA){const l=L.filter(r=>r.z.varia===v);console.log(' varia eind',v,l.length,'winnaar heeft',pc(l.filter(r=>r.zw[5]===r.eind.p).length,l.length),'niemand',pc(l.filter(r=>r.zw[5]<0).length,l.length))}
 // koploper per maat
 for(const q of [3,4,5,6])console.log(' koploper start r'+q,['geb','leg','mp','lp','st','mana'].map(k=>{let a=0,n=0;for(const r of L){if(!r.mr[q])continue;const x=r.mr[q][k],m=Math.max(...x);if(x.filter(y=>y===m).length>1)continue;n++;a+=x[r.eind.p]===m}return k+' '+pc(a,n)}).join('  '));
 console.log('gem per ronde: mana-inkomen, legerinkomen, mana op zak, gebieden, legers, steden',[1,2,3,4,5,6,7,8].map(q=>{const l=L.filter(r=>r.mr[q]);return 'r'+q+' '+['mp','lp','mana','geb','leg','st'].map(k=>(l.reduce((n,r)=>n+r.mr[q][k].reduce((a,b)=>a+b),0)/l.length/4).toFixed(1)).join('/')}));
 console.log('mana over eind gem',(L.reduce((n,r)=>n+r.mana.reduce((a,b)=>a+b),0)/N/4).toFixed(1));
 const ks={};let T=0;for(const r of L)for(const k in r.ks){ks[k]=(ks[k]||0)+r.ks[k];T+=r.ks[k]}console.log('kaartgebruik % van beurten',Object.entries(ks).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+pc(v,T)).join(', '));
 console.log('effect gespeeld per keer in hand (per potje per speler)',[1,2,3,4,5,6,7,8,9,10,11].map(c=>{let g=0;for(const r of L)for(const k in r.ks)if(parseInt(k)===c)g+=r.ks[k];return G.KAART[c][0]+' '+(g/N/4).toFixed(2)}).join(', '));
 const gv=L.flatMap(r=>r.gev);for(const t of ['barb','sp']){const l=gv.filter(x=>x.t===t);console.log(t,'gevechten/potje',(l.length/N).toFixed(1),'winst',pc(l.filter(x=>x.eind==='w').length,l.length),'worpen',(l.reduce((a,x)=>a+x.w,0)/l.length).toFixed(2),'>=6 worpen',pc(l.filter(x=>x.w>5).length,l.length),'legers a/v',(l.reduce((a,x)=>a+x.n,0)/l.length).toFixed(1),(l.reduce((a,x)=>a+x.d,0)/l.length).toFixed(1))}
 console.log('negeer/potje',(L.reduce((n,r)=>n+(r.neg||0),0)/N).toFixed(1),'versterk',(L.reduce((n,r)=>n+(r.vers||0),0)/N).toFixed(1));
 console.log('hoofdstad genomen voor eind ronde1,2,3',[2,3,4].map(q=>pc(L.filter(r=>r.mr[q].zeg[0]>=0).length)),'kwijt speler (0 gebieden) keer',pc(L.filter(r=>r.mr.some(m=>m&&m.geb.includes(0))).length));
 console.log('3+ zegels bij rondestart 4,5',[4,5].map(q=>pc(L.filter(r=>[0,1,2,3].some(p=>r.mr[q].zeg.filter(x=>x===p).length>=3)).length)));
}
