s=open('page-zegels.html').read()
css=s[s.index('<link rel="styl'):s.index('</style>')]
h1=s[s.index('const T=__TILES__'):s.index(",ZN=['Kroon'")]+';\n'
h2=s[s.index('const vlag='):s.index('const licht=')]
vote=s[s.index('// Keuzes: keuzes/'):s.index('}</script></body>')]
css+='''
header .hs{grid-template-columns:repeat(3,minmax(0,1fr))!important}header .hs svg{max-width:92px!important;margin:0 auto 6px}
.sp{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:clamp(20px,3vw,44px);align-items:start}.board>svg{touch-action:manipulation}
.zr{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2px;padding:10px 8px 4px}.zr button{background:none;border:2px solid transparent;border-radius:12px;color:#f2fbf8;padding:6px 0;min-height:0;font-size:14px;line-height:1.2}.zr button[aria-pressed=true]{background:#1d5660;border-color:var(--sun);color:#f2fbf8}.zr svg{width:100%;max-width:62px;display:block;margin:0 auto 3px}.zr b,.zr span{display:block}.zr span{font-weight:500}
.tools{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;padding:10px 12px 14px}.tools button{padding:0 4px;font-size:15px;display:flex;align-items:center;justify-content:center;gap:6px;background:#17545d;color:#f2fbf8;border-color:#2d6b74}.tools button[aria-pressed=true]{background:#f2fbf8;color:#10282c;border-color:#f2fbf8}.tools i{width:15px;height:15px;border-radius:50%;background:var(--c);border:1.500px solid #10282c}
#kaart [data-i]{cursor:pointer}.gt{font-size:26px;font-weight:800!important;line-height:1.1}.rd{border-top:1px solid var(--line);padding-top:18px}[hidden]{display:none!important}
.kal{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;margin-top:18px}.kal>div{background:var(--deep);color:#f2fbf8;padding:10px 6px 12px;text-align:center;font-size:15px}.kal b{display:block;color:var(--sun);font-size:19px}.kal svg{width:54px;display:block;margin:4px auto}.kal .nu{outline:3px solid var(--sun);outline-offset:-3px}
@media(max-width:820px){.sp{grid-template-columns:minmax(0,1fr)}}@media(max-width:640px){.tools{grid-template-columns:repeat(3,minmax(0,1fr))}.zr button{font-size:12.500px}.kal{grid-template-columns:repeat(4,minmax(0,1fr))}#spelen{padding-left:10px;padding-right:10px}}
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
body=open('/tmp/c/body.html').read();js0=open('/tmp/c/page0.js').read();js=open('/tmp/c/page.js').read()
head='''<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><title>Zes draaiende zegels</title>
<meta name="claude:search" content="Zes zegels in categorieen voor Risk 3, een fantasy-bordspel voor 4 spelers: hoofdstad, meeste steden, missiegebieden, continent, terrein en varia. Speelbare kaart om zelf te gooien, kaartjes om te draaien en gebieden te verdelen, plus tien variakaarten zoals draak, karavaan en wonder. Ook: missions, objectives, win conditions.">
<meta name="viewport" content="width=device-width,initial-scale=1">
'''
out=head+css+'</style></head><body>\n'+body+'\n<script>{\n'+h1+h2+js0+js+vote+'}</script></body></html>\n'
open('page-zeszegels.html','w').write(out)
s2=open('page-zeszegels.html').read().replace("'zm'","'z6'").replace('begint met z- (zegel), m- (missie), i- (idee)','begint met c- (categorie), v- (variakaart), i- (wild idee)');open('page-zeszegels.html','w').write(s2)
