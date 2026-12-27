// pool(bestand, taken) -> resultaten op volgorde; bestand exporteert doe(taak)
const {fork}=require('child_process');
if(process.argv[2]==='werk'){const m=require(process.argv[3]);process.on('message',([i,t])=>process.send([i,m.doe(t)]))}
module.exports=(f,taken,n=4)=>new Promise(ok=>{const uit=[];let i=0,k=0;for(let w=0;w<n;w++){const c=fork(__filename,['werk',f]);const g=()=>{if(i<taken.length){c.send([i,taken[i]]);i++}else c.disconnect()};c.on('message',([j,r])=>{uit[j]=r;if(++k===taken.length)ok(uit);g()});c.on('exit',x=>{if(x)throw Error('werker '+x)});g()}});
