s=open('page-zegels.html').read()
css=s[s.index('<link rel="styl'):s.index('</style>')]
h1=s[s.index('const T=__TILES__'):s.index(",ZN=['Kroon'")]+';\n'
h2=s[s.index('const vlag='):s.index('const licht=')]
mp=s[s.index('function map(s,k)'):s.index('const B0=')]
B0=s[s.index('const B0='):s.index('const Z=[')]
# mapfunctie: geen potscherm, wel zegel op de kaart, huizen en goud
a=mp.index('if(e.pot)');b=mp.index(' let g=hex(o);')
mp=mp[:a]+'\n'+mp[b:]
mp=mp.replace(" if(e.fl){"," if(s.ic)s.ic[1].forEach(i=>{if(e.fl?.[0]!==i)g+=`<g transform=\"translate(${T[i].x} ${T[i].y}) scale(1.6)\">${IC[s.ic[0]]}</g>`});\n if(e.zt){const t=P(e.zt[0]);g+=`<circle cx=\"${t.x}\" cy=\"${t.y}\" r=\"50\" fill=\"#fff\" opacity=\".55\"/><g transform=\"translate(${t.x} ${t.y}) scale(1.35)\">${sealg(e.zt[1],-1)}</g>`}\n if(e.fl){")
vote=s[s.index('// Keuzes: keuzes/'):s.index('}</script></body>')]
css+='''
.big{font-size:19px;padding-left:24px;margin:0 0 16px}.tri.two{grid-template-columns:repeat(2,minmax(0,1fr))}.kol{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px}.kol>div{border-top:3px solid var(--mana);padding-top:14px}.kol h3{margin:0;font-size:26px}.kol h4{margin:10px 0 4px}.kr{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:16px 28px;margin-top:28px}.kr>div{display:flex;gap:12px;align-items:center;line-height:1.3}.kr svg{width:52px;flex:none}.kr b{display:block;font-size:18px}#afpak .cap,#b1 .cap{min-height:104px}@media(max-width:900px){.kol{grid-template-columns:minmax(0,1fr)}}
@media(max-width:640px){td::before{width:110px!important}}
header .hs{grid-template-columns:repeat(4,minmax(0,1fr))}header .hs div{grid-column:auto}
.r{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(20px,3.5vw,48px);align-items:start;padding:34px 0;border-top:1px solid var(--line)}.r:first-of-type{border:0}
.r h3{font-size:30px;line-height:1.1;margin:0 0 10px}.r .rule{font-size:19px}.r ul{margin-bottom:16px}
.tri{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:4px 0 6px}.tri h4{margin:0 0 4px;font-size:15px;line-height:1.2;min-height:36px}.tri .bars{gap:3px;margin:0}.tri .bars div{font-size:13px}.tri .bars i{height:58px}
.bars .hot u{background:var(--red)}
.pn{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;min-height:62px;font-size:15px;line-height:1.25}.pn>div{display:flex;align-items:center;gap:8px}.pn svg{width:50px;flex:none}.pn b{display:block}
.four{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;text-align:center;font-size:14px;line-height:1.25;width:100%}.four>div{border-radius:9px;padding:8px 4px;color:#10282c;font-weight:700}.four svg{width:44px;display:block;margin:0 auto 4px}.four span{display:block;font-weight:500}
.st{display:flex;gap:5px;margin:3px 0}.st i{width:20px;height:20px;border-radius:50%;border:2px solid #9cc4c0}
.old{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px;margin:20px 0 8px}.old h3{margin:0 0 4px}.old .bars{margin:0}
.fix{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:18px 0 0}.fix div{background:var(--deep);color:#f2fbf8;padding:16px}.fix b{display:block;color:var(--sun);font-size:20px;line-height:1.2;margin-bottom:4px}
.sy{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 44px}.sy>div{display:grid;grid-template-columns:64px minmax(0,1fr);gap:4px 16px;padding:20px 0;border-top:1px solid var(--line);align-content:start}.sy svg{width:64px}.sy h3{margin:0 0 4px;font-size:22px}.sy p{margin-bottom:8px}.sy .small{color:var(--soft)}
.stijl{margin:30px 0 0;font-size:24px}
.ms{grid-template-columns:repeat(3,minmax(0,1fr))}
.pk{background:var(--deep);color:#f2fbf8;border-radius:16px;padding:clamp(18px,3vw,32px);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px}.pk h3{margin:0 0 8px;color:var(--sun);font-size:24px}.pk ol{padding-left:22px;margin:0}.pk .bars u{background:#45d6c4}.pk .bars .o u{background:#8fb0b0}
article .cap{min-height:104px}td .top{margin-left:0}
@media(max-width:900px){.old{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:820px){.r,.pk{grid-template-columns:minmax(0,1fr)}.fix{grid-template-columns:minmax(0,1fr)}}
@media(max-width:760px){.sy{grid-template-columns:minmax(0,1fr)}.ms{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){#zg .ms{grid-template-columns:minmax(0,1fr);gap:22px}#zg .ms>div{display:grid;grid-template-columns:128px minmax(0,1fr);gap:0 14px;align-content:start}#zg .im{grid-row:1/4}#zg .ms h3{margin-top:0}}
@media(max-width:640px){header .hs svg{max-width:64px;margin:0 auto}}
'''
body=open('/tmp/z/body2.html').read();js=open('/tmp/z/page2.js').read()
head='''<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><title>Afpakken of houden</title>
<meta name="claude:search" content="Vergelijking van drie manieren om zegels te winnen in Risk 3, een fantasy-bordspel voor 4 spelers: zegels die afpakbaar blijven met een bonus per ronde, een tussenvorm, en zegels die je voor altijd verdient. Met een naspeelbaar voorbeeld, voors en tegens, testresultaten en krachten per zegel. Tik aan wat je wilt. Ook: comeback mechanic, win condition.">
<meta name="viewport" content="width=device-width,initial-scale=1">
'''
out=head+css+'</style></head><body>\n'+body+'\n<script>{\n'+h1+h2+js.replace('/*MAP*/',"const state=(s,k)=>{const o={...s.base};for(let i=0;i<=k;i++)Object.assign(o,s.st[i].o||{});return o};\n"+mp+B0)+vote+'}</script></body></html>\n'
open('page-afpakken.html','w').write(out)
s2=open('page-afpakken.html').read().replace("'zm'","'za'").replace('begint met z- (zegel), m- (missie), i- (idee)','begint met w- (versie), b- (bonus)');open('page-afpakken.html','w').write(s2)
