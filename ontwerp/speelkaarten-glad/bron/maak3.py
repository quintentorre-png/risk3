s=open('k/kaart2.html').read()
css='''
/* opmars, volledige prent */
.opm{font-family:Goudy;color:#f8edd2;background:#10111f}
.opm>img{height:135.2mm!important;top:-1.5mm!important;max-width:none}.opm.om>img{height:128mm!important;top:-3mm!important}
.opm h1{top:6mm;font:400 9.4mm/1.1 Macondo;color:#220d16}.opm.om h1{top:19.6mm;color:#e2fbf9}
.opm .nr{left:7.4mm;right:auto;top:6.6mm;font:400 5.4mm/1 Macondo;color:#fff3d8;-webkit-text-stroke:.7mm #3a0f18;paint-order:stroke fill}.opm.om .nr{-webkit-text-stroke:0;color:#8feef0}
.opm .t{bottom:7.4mm;left:9mm;right:9mm;font-size:3.75mm;line-height:1.2}.opm b{font-weight:400;color:#ffd65c}.opm.om b{color:#8feef0}
.opm.om .t{font-size:3.35mm;line-height:1.16;bottom:6.4mm}
'''
s=s.replace('p{text-wrap:balance}',css+'p{text-wrap:balance}',1)
js='''
const gras=()=>{let r=11;const w=()=>{r=(r*16807)%2147483647;return r/2147483647};let q='';for(const [y,h,c,n] of [[107,11,'#1a2036',70],[109.5,10,'#141829',80],[112,9,'#0f1120',90]]){let d='';for(let i=0;i<n;i++){const x=i*80/n-2+w()*1.4,H=h*(.45+.55*w()),b=(w()-.35)*5,W=.5+w()*.5;d+=`M${(x-W).toFixed(2)} ${y+3}Q${(x-W*.4+b*.2).toFixed(2)} ${(y-H*.5).toFixed(2)} ${(x+b).toFixed(2)} ${(y-H).toFixed(2)}Q${(x+W*.6+b*.35).toFixed(2)} ${(y-H*.45).toFixed(2)} ${(x+W).toFixed(2)} ${y+3}Z`}q+=`<path d="${d}" fill="${c}"/><rect y=${y} width=76 height=30 fill="${c}"/>`}return `<svg viewBox="0 0 76 126"><defs><linearGradient id=n x2=0 y2=1><stop stop-color="#0f1120" stop-opacity=0 /><stop offset=1 stop-color="#0f1120"/></linearGradient></defs>${q}<rect y=100 width=76 height=12.1 fill="url(#n)"/></svg>`};
const nacht='<svg viewBox="0 0 76 126"><defs><linearGradient id=n x2=0 y2=1><stop stop-color="#070b1d" stop-opacity=0 /><stop offset=.42 stop-color="#070b1d" stop-opacity=.9 /><stop offset=1 stop-color="#070b1d"/></linearGradient></defs><rect y=93 width=76 height=33 fill="url(#n)"/></svg>';
const OV=['Plaats <b>3 legers</b> en verplaats met <b>10&nbsp;beweging</b>.','In een gevecht afgelegd: 10&nbsp;beweging in plaats van&nbsp;6.'];
const opm=o=>`<div class="k opm ${o?'om':''}">${im('opm',o)}${o?nacht:gras()}<div class=nr>V</div>${N}${t(o?A:OV)}</div>`;
'''
s=s.replace("const [s,o]=location",js+"const [s,o]=location").replace('{krt,gld,str}','{krt,gld,str,opm}')
open('k/kaart3.html','w').write(s)
