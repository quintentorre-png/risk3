/* node test/nieuw.js [potjes] [zaad] [bord]: speelt potjes van de testversie in nieuw/ met alleen computers en controleert na elke zet de stand */
const fs = require('fs'), vm = require('vm'), map = __dirname + '/../nieuw/';
const code = ['borden/' + (process.argv[4] || 'twee-poorten') + '/bord.js', 'src/kaarten.js', 'src/kaart.js', 'src/missies.js', 'src/regels.js', 'src/gevecht.js', 'src/bot.js'].map(f => fs.readFileSync(map + f, 'utf8')).join('\n');
const N = +process.argv[2] || 12, zaad = +process.argv[3] || 1;
vm.runInNewContext('var window=this;' + code + `;
const tel={},stad={},win=[0,0,0,0],hoe={},rd={},kaart={},mis={},rij=[0,0,0,0];let zetten=0,fout=0;
for(let i=0;i<N;i++){const S=nieuwSpel({mens:[],zaad:zaad*1000+i});let n=0;
 while(!S.einde){if(n++>6000)throw Error('potje loopt vast '+i+' '+JSON.stringify(S.vraag));const v=S.vraag;if(!v)throw Error('geen vraag');tel[v.t]=(tel[v.t]||0)+1;let a;
  try{a=bedenk(S);if(a.c!==undefined){const k=a.c+':'+(a.hoe||a.k||v.t);kaart[k]=(kaart[k]||0)+1}if(v.t==='steden')stad[a.k]=(stad[a.k]||0)+1;const na0=v.t==='steden'?S.a[v.f]:0,rd0=S.rd;antwoord(S,a);if(v.t==='steden'&&S.rd===rd0&&(a.k==='sloop'?S.a[v.f]!==na0+v.n||S.st[v.f].boer+S.st[v.f].vest+S.st[v.f].toren:S.a[v.f]!==na0||S.st[v.f].boer+S.st[v.f].vest+S.st[v.f].toren!==v.n))throw Error('steden na verovering')}catch(e){fout++;if(fout<6)log(i,JSON.stringify(v),JSON.stringify(a),e.stack.split('\\n').slice(0,4).join(' | '));antwoord(S,nood(S))}
  zetten++;
  for(let f=0;f<NV;f++){if(!(S.a[f]>=0)||S.o[f]>=0&&S.a[f]===0&&!(S.g&&(S.g.van===f||S.g.naar===f))&&!(S.vraag&&(S.vraag.t==='over'||S.vraag.t==='steden')))throw Error('land '+f+' klopt niet: '+S.a[f]+' van '+S.o[f]+' na '+JSON.stringify(v)+JSON.stringify(a)+JSON.stringify(S.g));if(S.st[f].vest>2||S.st[f].toren>2)throw Error('te veel steden')}
  const kl=S.klein.flat().length+S.kstapel.length+S.kaf.length;if(kl!==KLEINSTAPEL.length)throw Error('kleine kaarten: '+kl);for(let p=0;p<4;p++){const k=S.hand[p].length+S.stapel[p].length+S.af[p].length;if(k!==10)throw Error('deck '+k);if(S.klein[p].length>5)throw Error('meer dan 5 klein')}
 }
 win[S.einde.p]++;rij[S.volg.indexOf(S.einde.p)]++;hoe[S.einde.hoe]=(hoe[S.einde.hoe]||0)+1;rd[S.rd]=(rd[S.rd]||0)+1;S.gehaald.flat().forEach(k=>mis[k]=(mis[k]||0)+1)}
log('potjes',N,'zetten per potje',Math.round(zetten/N),'fouten',fout);log('gewonnen door',win,'einde',hoe,'na ronde',rd);log('missies',mis);log('vragen',tel);log('veroverde steden',stad);log('kaarten',kaart);if(fout)fouten()
`, { N, zaad, log: (...a) => console.log(...a), fouten: () => { process.exitCode = 1; } });
