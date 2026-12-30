# reeks naam modus potjes-per-deel opties : vier delen tegelijk
cd /tmp/w; for z in ${Z:-1 2 3 4}; do node solo.js $2 $3 $z "$4" > r/$1.$z & done; wait
node -e "const fs=require('fs');const R={};for(const z of (process.env.Z||String([1,2,3,4])).match(/[0-9]+/g)){const x=JSON.parse(fs.readFileSync('r/$1.'+z));for(const k in x)R[k]=(R[k]||0)+x[k]}const p=R.win/R.n;console.log('$1','win',(100*p).toFixed(1)+'% +-'+(100*Math.sqrt(p*(1-p)/R.n)).toFixed(1),JSON.stringify(R))"
