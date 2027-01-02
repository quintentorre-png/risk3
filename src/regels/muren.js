/* MUREN · zelf een blijvende muur zetten, voor De Waterspuwers (Q, 1-1-2027 23:08 en 23:25).
   Alleen op een grens van je eigen land waar nog geen muur staat; aan de andere kant mag iedereen zitten, ook jijzelf. */
const muurVan=(S,p)=>van(S,p).filter(f=>muurVrij(S,f).length),muurKan=(S,p)=>van(S,p).some(f=>muurVrij(S,f).length);
/* 1 als speler p van i naar j door een muur aanvalt: dat telt als een schutterstoren */
const doorMuur=(S,p,i,j)=>+(isSpuwer(S,p)&&!!muurOp(S,i,j));
STAP.zetmuur=(S,x)=>{if(muurKan(S,x.p))vraag(S,{t:'zetmuur',...x})};
/* {van: jouw gebied, naar: het gebied aan de andere kant}. Met een kaart mag je het ook laten */
ANTW.zetmuur=(S,v,a)=>{if(a.klaar){eis(!v.vast,'je muur zetten');return}eis(S.o[a.van]===v.p&&muurVrij(S,a.van).includes(a.naar),'een muur zetten');zetMuren(S,v.p,a.van,[a.naar])};
