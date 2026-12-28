"""De kale kartonnen achterkant van elk groot poppetje (assets/gevecht/rug0..3.webp), voor als hij zich in een deal omdraait.
Wordt gemaakt uit het silhouet van de voorkant (leger0..3.webp), gespiegeld, want je ziet hem van achteren. Draaien: python3 tools/poprug.py"""
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
MAP = Path(__file__).resolve().parent.parent / 'assets/gevecht'
for i in range(4):
    m=Image.open(MAP / f'leger{i}.webp').convert('RGBA'); w,h=m.size; a=m.getchannel('A').point(lambda v:255 if v>120 else 0)
    voet=int(h*.853); o=Image.new('RGBA',(w,h)); k=Image.new('RGBA',(w,h),(205,183,142,255)); d=ImageDraw.Draw(k)
    for y in range(-w,h,13): d.line([(0,y+w*.32),(w,y)],fill=(150,122,84,255),width=2)      # arcering, zoals de rest
    bin_=a.filter(ImageFilter.MinFilter(9)); o.paste((24,18,30,255),mask=a); o.paste(k,mask=bin_)
    # de steun van karton in het midden
    b=a.getbbox(); cx=(b[0]+b[2])//2; q=ImageDraw.Draw(o); q.polygon([(cx-6,int(h*.42)),(cx+44,voet),(cx-44,voet)],fill=(178,152,108,255),outline=(24,18,30,255),width=5)
    o=o.transpose(Image.FLIP_LEFT_RIGHT); v=m.crop((0,voet,w,h)); o.paste(Image.new('RGBA',(w,h-voet)),(0,voet)); o.paste(v,(0,voet),v)
    o.save(MAP / f'rug{i}.webp',quality=88)
