// node rek.js oud.json nieuw.json 127 : een net met meer kenmerken, de nieuwe tellen eerst voor niets mee
const fs=require('fs'),[,,o,n,K]=process.argv,j=JSON.parse(fs.readFileSync(o)),h=j.b1.length;while(j.w1.length<K*h)j.w1.push(0);fs.writeFileSync(n,JSON.stringify(j));
