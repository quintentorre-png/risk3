// verzamelt standen: node via pool; taak {van,n,bots,ruis,soort} -> Float32 bestand
const fs=require('fs'),G=require('./sim2.js'),K=G.NW.AANTAL;
exports.doe=t=>{const rij=[],y=[],w=[0,0,0,0];const x=new Float64Array(K);
 for(let i=0;i<t.n;i++){const z=t.van+i;let r=z*2654435761>>>0;const buf=[];const S=G.speel({zaad:z,soort:t.soort,bots:t.bots,ruis:t.ruis,op:S=>{const v=S.vraag;if(v.t==='beurt'||v.t==='opzet'&&v.groepen.length===4){r=(Math.imul(r,1103515245)+12345)>>>0;if((r>>>16)%t.elk)return;for(let p=0;p<4;p++)buf.push([p,Float32Array.from(G.NW.kenmerken(S,p,x))])}}});
  w[S.einde.p]++;const z4=[0,1,2,3].map(p=>G.aantalZegels(S,p));for(const [p,f] of buf){rij.push(f);y.push(S.einde.p===p?1:0)}}
 const o=new Float32Array(rij.length*(K+1));rij.forEach((f,i)=>{o.set(f,i*(K+1));o[i*(K+1)+K]=y[i]});fs.writeFileSync(t.uit,Buffer.from(o.buffer));return [rij.length,w]};
if(require.main===module){const [,,naam,N,bots,elk,start,ruis]=process.argv;const T=[];const per=25;for(let i=0;i<N/per;i++)T.push({van:+start+i*per,n:per,bots,elk:+elk,ruis:+ruis?[+ruis,+ruis,+ruis,+ruis]:null,soort:i%4===3?'klap':'dobbel',uit:`/tmp/d/${naam}-${i}.bin`});fs.mkdirSync('/tmp/d',{recursive:true});const t=Date.now();require('./pool.js')(__filename,T).then(r=>console.log(r.reduce((a,x)=>a+x[0],0),'rijen',((Date.now()-t)/1000).toFixed(0),'s',r.reduce((a,x)=>a.map((y,i)=>y+x[1][i]),[0,0,0,0])))}
