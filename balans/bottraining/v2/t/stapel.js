// hoe verdelen bots hun groepen bij het begin? node stapel.js '<stoel>' N
const G=require('./spel.js');const [,,s,N=60]=process.argv,u={},ms=[];for(let z=0;z<N;z++){try{G.speel({zaad:z+900,stoelen:[0,1,2,3].map(()=>JSON.parse(s)),op:S=>{if(S.rd){for(let p=0;p<4;p++){const k=G.T.map((t,f)=>S.o[f]===p?S.a[f]-2:-1).filter(x=>x>0).sort((a,b)=>b-a).join('+');u[k]=(u[k]||0)+1}throw 0}}})}catch(e){if(e)throw e}}
console.log(Object.entries(u).sort((a,b)=>b[1]-a[1]).map(x=>x.join(': ')).join('\n'));
