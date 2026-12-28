// Snelle, herhaalbare simulator rond de echte engine.js/ai.js. SNEL=0 gebruikt de originele code (controle).
const fs=require('fs'),D=__dirname+'/';
const lees=f=>fs.readFileSync(D+'../'+f,'utf8').replace(/Math\.random\(\)/g,'RND()');
let src=['kaart.js','engine.js'].map(f=>fs.readFileSync(D+'../'+f,'utf8')).join('\n');
const rep=(a,b)=>{if(src.split(a).length!==2)throw Error('patch: '+a.slice(0,60)+' '+(src.split(a).length-1));src=src.replace(a,()=>b)};
if(process.env.SNEL!=='0'){
rep("const t0=JSON.stringify(S);","");rep("catch(e){const o=JSON.parse(t0);for(const k in S)delete S[k];Object.assign(S,o);throw e}","catch(e){throw e}");
rep("const k=sys+[a,v,ba,bv];","const k=(((a*32+v)*16+ba)*16+bv)*2+(sys==='klap'?1:0);");
rep("const houder=(S,k)=>{","const houder=(S,k)=>{const [q,N]=tellers(S,k);return wie(N,q,S.h[k])};const houderOud=(S,k)=>{");
src+=`
function wie(n,mi,h){let m=n[0];for(let i=1;i<4;i++)if(n[i]>m)m=n[i];if(m<mi)return -1;if(h>=0&&n[h]===m)return h;let a=-1;for(let i=0;i<4;i++)if(n[i]===m){if(a>=0)return -1;a=i}return a}
function telAl(S,l){const n=[0,0,0,0];for(let i=0;i<l.length;i++){const o=S.o[l[i]];if(o>=0)n[o]++}return n}
function een(o){const n=[0,0,0,0];if(o>=0)n[o]=1;return n}
function tellers(S,k){switch(k){case 'kroon':return BORDDATA.hoofdsteden>1?[BORDDATA.hoofdsteden,telAl(S,STEDEN)]:[1,een(S.o[0])];case 'stad':{const n=[0,0,0,0];for(let f=0;f<NV;f++)if(S.o[f]>=0)n[S.o[f]]+=S.c[f].length;return [REGELS.stadMin,n]}
 case 'land':{const n=[0,0,0,0];for(let f=0;f<NV;f++)if(S.o[f]>=0)n[S.o[f]]++;return [REGELS.landMin,n]}
 case 'holy1':return [REGELS.deelMin,telAl(S,CON[S.z.holy[0]])];case 'holy2':return [REGELS.deelMin,telAl(S,CON[S.z.holy[1]])];
 case 'hs1':return [1,een(S.o[S.z.hs[0]])];case 'hs2':return [1,een(S.o[S.z.hs[1]])];
 case 'graan':return [REGELS.deelMin,telAl(S,BOER)];case 'arend':return [1,een(S.o[S.z.arend])];case 'mana':return [REGELS.manaMin,telAl(S,DRIE)];case 'heide':return [REGELS.heideMin,telAl(S,HEIDE)];case 'ring':return [REGELS.ringMin,telAl(S,RING)]}throw Error(k)}
`}

rep("const kanEffect=(S,p,c,sterk)=>{","const kanEffect=(S,p,c,sterk)=>{if(S.ban&&S.ban[p]&&S.ban[p].includes(c))return false;");
let NIEUW=lees('nieuw.js');const repN=(a,b)=>{if(NIEUW.split(a).length!==2)throw Error('patchN '+a.slice(0,50));NIEUW=NIEUW.replace(a,()=>b)};
let OUD=lees('ai-oud.js');{const a="const j=CAT.indexOf(k),h=houder(S,k),i=zegel(S,k),x=i[3](p),m=Math.max(i[2],x,h>=0?i[3](h):0),w=S.stijl[p][j];";if(!OUD.includes(a))throw Error('oud');OUD=OUD.replace(a,"const [mi,N]=tellers(S,k),h=wie(N,mi,S.h[k]),x=N[p],m=Math.max(mi,x,h>=0?N[h]:0),w=S.stijl[p][CAT.indexOf(k)];")}
const netf=process.env.NET||D+'net.json';
const NETJ=fs.existsSync(netf)?fs.readFileSync(netf,'utf8'):'null';
const R=new Function('RNDH',"const RND=()=>RNDH.f();"+src+"\nconst OUD=(()=>{"+OUD+"\nreturn {bedenk,beurtplan}})();\nconst snel=(S,a)=>{const v=S.vraag;S.vraag=null;S.knal=null;ANTW[v.t](S,v,a);hertel(S);loop(S)};\nconst NW=(()=>{const NET0="+NETJ+";let NET=null;"+NIEUW+lees('politiek.js')+"\nif(NET0)NET=maakNet(NET0);return {bedenk,beurtplan,kenmerken,AANTAL,waarde,maakNet,licht,nieuwePol,politiek,oordeel,eigen,verwerk,polNa,bedenk2,alarm}})();\nreturn {REGELS,KAART,CAT,T,nieuwSpel,antwoord,snel,aantalZegels,van,PN,naam,winnaar,openZ,weerKeuze,OUD,NW}");
const RNDH={f:Math.random};
const mk=s=>{let z=s|0;return ()=>{z=(z+0x6D2B79F5)|0;let t=Math.imul(z^z>>>15,z|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const G=R(RNDH);G.kies=n=>Math.floor(RNDH.f()*n);G.zaai=s=>{RNDH.f=mk(s)};
// bots: 4 namen, 'o' oud, 'n' nieuw, 'z' nieuw met zoeken
G.speel=({zaad,soort='dobbel',bots='oooo',op,ruis,nets})=>{G.zaai(zaad*31+7);const S=G.nieuwSpel({mens:[],soort,zaad:zaad*7919+13});if(ruis)S.ruis=ruis;if(nets)S.net=nets;let n=0;
 while(!S.einde){const b=bots[S.vraag.p],a=b==='o'?(S.vraag.t==='weer'?G.weerKeuze(S):G.OUD.bedenk(S)):b==='z'?G.NW.zoekB(S):G.NW.bedenk(S);op&&op(S,a);G.snel(S,a);if(++n>8000)throw Error('lang');if(S.log.length>300)S.log.length=0}S.stappen=n;return S};
module.exports=G;
