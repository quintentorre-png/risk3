// Snelle, herhaalbare simulator rond de echte engine.js/ai.js. SNEL=0 gebruikt de originele code (controle).
const fs=require('fs'),D=__dirname+'/';
let src=['kaart.js','engine.js','ai.js'].map(f=>fs.readFileSync(D+'../../'+f,'utf8')).join('\n');
const rep=(a,b)=>{if(src.split(a).length!==2)throw Error('patch: '+a.slice(0,60)+' '+(src.split(a).length-1));src=src.replace(a,()=>b)};
rep("Math.floor(Math.random()*S.vrijStuk.length)","Math.floor(RND()*S.vrijStuk.length)");src=src.replace(/Math\.random\(\)/g,'RND()');
if(process.env.SNEL!=='0'){
rep("const t0=JSON.stringify(S);","");rep("catch(e){const o=JSON.parse(t0);for(const k in S)delete S[k];Object.assign(S,o);throw e}","catch(e){throw e}");
rep("const k=sys+[a,v,ba,bv];","const k=(((a*32+v)*16+ba)*16+bv)*2+(sys==='klap'?1:0);");
rep("const j=CAT.indexOf(k),h=houder(S,k),i=zegel(S,k),x=i[3](p),m=Math.max(i[2],x,h>=0?i[3](h):0),w=S.stijl[p][j];","const [mi,N]=tellers(S,k),h=wie(N,mi,S.h[k]),x=N[p],m=Math.max(mi,x,h>=0?N[h]:0),w=S.stijl[p][CAT.indexOf(k)];");
rep("const houder=(S,k)=>{","const houder=(S,k)=>{const [q,N]=tellers(S,k);return wie(N,q,S.h[k])};const houderOud=(S,k)=>{");
src+=`
function wie(n,mi,h){let m=n[0];for(let i=1;i<4;i++)if(n[i]>m)m=n[i];if(m<mi)return -1;if(h>=0&&n[h]===m)return h;let a=-1;for(let i=0;i<4;i++)if(n[i]===m){if(a>=0)return -1;a=i}return a}
function telAl(S,l){const n=[0,0,0,0];for(let i=0;i<l.length;i++){const o=S.o[l[i]];if(o>=0)n[o]++}return n}
function een(o){const n=[0,0,0,0];if(o>=0)n[o]=1;return n}
function tellers(S,k){switch(k){case 'kroon':return [1,een(S.o[0])];case 'stad':{const n=[0,0,0,0];for(let f=0;f<33;f++)if(S.o[f]>=0)n[S.o[f]]+=S.c[f].length;return [REGELS.stadMin,n]}
 case 'land':{const n=[0,0,0,0];for(let f=0;f<33;f++)if(S.o[f]>=0)n[S.o[f]]++;return [REGELS.landMin,n]}
 case 'holy1':return [REGELS.deelMin,telAl(S,CON[S.z.holy[0]])];case 'holy2':return [REGELS.deelMin,telAl(S,CON[S.z.holy[1]])];
 case 'hs1':return [1,een(S.o[S.z.hs[0]])];case 'hs2':return [1,een(S.o[S.z.hs[1]])];
 case 'graan':return [REGELS.deelMin,telAl(S,BOER)];case 'ring':return [REGELS.deelMin,telAl(S,RING)]}throw Error(k)}
`}
// haken voor proeven
rep("&&S.hand[p].length&&S.mana[p]>=REGELS.negeerMana)vraag","&&(REGELS.negLos?S.hand[p].length||S.mana[p]>=REGELS.negLos:S.hand[p].length&&S.mana[p]>=REGELS.negeerMana))vraag");
rep("negeer(S,v,a){if(a.c){","negeer(S,v,a){if(a.m){S.mana[v.p]-=REGELS.negLos;S.g.kaart[v.w]=true;S.g.tel[v.w]++;S.g.raak[1-v.w]=0;S.g.genegeerd[1-v.w]=true;S.nm=(S.nm||0)+1;return}if(a.c){");
rep("case 'negeer':{","case 'negeer':{if(REGELS.negLos){const g=S.g,r=g.raak[1-v.w],ik=v.w?S.a[g.naar]:g.n,max=S.pas[p]?9:g.naar===0||S.rd>=REGELS.vanafRonde?2:1;const winst=.3*Math.min(r,ik)+(r>=ik?g.naar===0?2:1:0),t=Math.min(1,.3+.25*(REGELS.rondes-S.rd));if(g.tel[v.w]>=max+1||r<2&&r<ik)return {};const c=S.hand[p].length?laagste(S,p):0,pk=c?(S.pas[p]?0:.35+.12*NUT[c]):99,pm=S.mana[p]>=REGELS.negLos?REGELS.negLos*(S.mana[p]>REGELS.negLos+3?.13:.3)*t:99;if(winst<=Math.min(pk,pm))return {};return pm<pk?{m:1}:{c}}");
rep("S.orde=[0,1,2,3].map(i=>(S.start+S.rd-1+i)%4);","S.orde=[0,1,2,3].map(i=>(S.start+S.rd-1+i)%4);{const O=process.env.ORDE;if(O&&S.rd>=REGELS.vanafRonde){const z=[0,1,2,3].map(p=>aantalZegels(S,p)),l=[...S.orde].sort((a,b)=>z[b]-z[a]);S.orde=O==='alle'?l:[0,1,2,3].map(i=>(l[0]+i)%4)}}");
rep("const kanEffect=(S,p,c,sterk)=>{","const kanEffect=(S,p,c,sterk)=>{if((S.ban&&S.ban[p]&&S.ban[p].includes(c)||sterk&&S.banS&&S.banS[p]&&S.banS[p].includes(c)))return false;");
rep("v+=.13*Math.min(1","v+=(S.ai&&S.ai[p].mana||.13)*Math.min(1");
rep("const kan=(x,a,plan)=>{","const kan=(x,a,plan)=>{if(S.ai)x+=S.ai[p][a.k==='effect'?'c'+a.c:a.k]||0;if(S.opties)S.opties.push({x,a,plan});");
const R=new Function('RNDH',"const RND=()=>RNDH.f();"+src+"\nreturn {REGELS,KAART,CAT,T,SLOTS,CON,nieuwSpel,antwoord,bedenk,beurtplan,aantalZegels,manaPlus,legerPlus,van,boerderijen,waarde,kans,kansNu,kost,plus,houder,laagste,doelen,PN,naam,kanEffect,VARIA:[],NUT,zegel}");
const RNDH={f:Math.random};
const mk=s=>{let z=s|0;return ()=>{z=(z+0x6D2B79F5)|0;let t=Math.imul(z^z>>>15,z|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const G=R(RNDH);const NUT0=[...G.NUT];G.zaai=s=>{RNDH.f=mk(s)};
// Eén potje. opt: {zaad,soort,init(S),op(S,a)}
G.speel=(opt)=>{G.zaai(opt.zaad*31+7);const S=G.nieuwSpel({mens:[],soort:opt.soort,zaad:opt.zaad*7919+13,sterkte:opt.sterkte??1});opt.init&&opt.init(S);return G.verder(S,opt)};
G.verder=(S,opt={})=>{let n=0;while(!S.einde){if(S.nut)for(let i=1;i<12;i++)G.NUT[i]=(S.nut[S.vraag.p]||NUT0)[i];let a=G.bedenk(S);if(S.vrijStop&&S.vraag.t==='vecht'&&S.g.worp&&(a.k==='terug'||a.k==='gooi'&&G.kansNu(S,S.g)[0]<.28))a={k:'stop'};if(S.vraag.t==='negeer'&&a.c&&S.negMax!==undefined&&(S.g.neg=S.g.neg||[0,0])[S.vraag.w]++>=S.negMax)delete a.c;if(S.negMana&&S.vraag.t==='negeer'&&a.c){if(S.mana[S.vraag.p]<S.negMana)delete a.c;else S.mana[S.vraag.p]-=S.negMana}opt.op&&opt.op(S,a);G.antwoord(S,a);if(++n>8000)throw Error('lang');if(S.log.length>300)S.log.length=0}S.stappen=n;return S};
module.exports=G;
// werkers: par('bestand',taken) verdeelt over 4 processen
if(require.main===module){const c=require('crypto').createHash('md5');const N=+process.argv[2]||10;const t=Date.now();for(const s of ['dobbel','klap'])for(let i=0;i<N;i++){const S=G.speel({zaad:i,soort:s});c.update(JSON.stringify([S.o,S.a,S.c,S.mana,S.einde,S.stappen]))}console.log(c.digest('hex'),(Date.now()-t)/N/2,'ms/potje')}
