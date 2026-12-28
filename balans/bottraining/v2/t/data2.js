// potjes maken om van te leren. Per stand vier rijen: kenmerken, uitslag (0/1), en een rustiger doel: uitslag gemengd met latere schattingen (lambda)
// node data2.js naam N start net praatkans [rondes]
const fs=require('fs'),G=require('./spel.js');const KAR=['eed','koop','slang','beer'];
exports.doe=t=>{const B=G.laad(t.net),K=B.AANTAL,uit=[],x=new Float64Array(K),L=.96;let w=[0,0,0,0];
 for(let i=0;i<t.n;i++){const z=t.van+i;let r=Math.imul(z,2654435761)>>>0;const ra=()=>{r=(Math.imul(r,1103515245)+12345)>>>0;return (r>>>8)/16777216};const praat=ra()<t.praat;const rij=[[],[],[],[]];
  const stoelen=[0,1,2,3].map(()=>({net:t.net,ruis:.012,praat:praat&&ra()<.8,kar:KAR[Math.floor(ra()*4)]}));
  const start=S=>{if(z%2)for(let p=0;p<4;p++){let k=Math.floor(ra()*4);while(k--){const c=1+Math.floor(ra()*12);if(c!==2&&!S.up[p].includes(c))S.up[p].push(c)}S.mana[p]+=Math.floor(ra()*5)}if(t.rondes){S.rd=7-t.rondes;while(S.open<Math.min(6,3+(7-t.rondes>3?1:0)))G.openZegel(S)}};
  const S=G.speel({zaad:z,stoelen,start,op:(S,a)=>{const v=S.vraag;if(!a||v.t!=='beurt')return;const rz=S.ruis;S.ruis=null;for(let p=0;p<4;p++){rij[p].push([Float32Array.from(B.kenmerken(S,p,x)),B.waarde(S,p),ra()<.4])}S.ruis=rz}});w[S.einde.p]++;
  for(let p=0;p<4;p++){const y=+(S.einde.p===p);let g=y;for(let j=rij[p].length-1;j>=0;j--){const [f,v,neem]=rij[p][j];if(neem)uit.push([f,y,g]);g=L*g+(1-L)*v}}}
 const o=new Float32Array(uit.length*(K+2));uit.forEach(([f,y,g],i)=>{o.set(f,i*(K+2));o[i*(K+2)+K]=y;o[i*(K+2)+K+1]=g});fs.writeFileSync(t.uit,Buffer.from(o.buffer));return [uit.length,w]};
if(require.main===module){const [,,naam,N,start,net,praat='0',rondes]=process.argv,T=[],per=20;fs.mkdirSync('/tmp/d',{recursive:true});for(let i=0;i<N/per;i++)T.push({van:+start+i*per,n:per,net,praat:+praat,rondes:+rondes||0,uit:`/tmp/d/${naam}-${i}.bin`});const t=Date.now();require('./pool.js')(__filename,T).then(r=>console.log(naam,r.reduce((a,x)=>a+x[0],0),'rijen',((Date.now()-t)/1000).toFixed(0),'s',r.reduce((a,x)=>a.map((y,i)=>y+x[1][i]),[0,0,0,0])))}
