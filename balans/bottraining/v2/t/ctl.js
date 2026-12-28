// klopt de snelle zegeltelling met de echte regels?
const G=require('./spel.js');let b=0,n=0;const r=[];for(let z=0;z<8;z++){const S=G.speel({zaad:z+30,stoelen:[0,1,2,3].map(()=>({net:'b7.json',praat:1})),op:S=>{if(n++%7===0)for(const k of G.openZ(S))if(G.houder(S,k)!==G.houderOud(S,k))b++}});r.push(S.rd)}console.log(G.NV,'landen, fout',b,'rondes',r.join())
