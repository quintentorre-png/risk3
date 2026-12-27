from PIL import Image
import glob
v=Image.new('RGB',(1800,1700),(70,60,110))
for i,n in enumerate('bom kolonisten opmars heer oogst'.split()):
    a=Image.open(f'uit/k-{n}.webp');v.paste(a,((i%3)*600,(i//3)*845),a)
v.save('/tmp/k.png')
v=Image.new('RGB',(1500,760),(30,24,90))
for i,f in enumerate(sorted(glob.glob('uit/z-*'))):
    a=Image.open(f);v.paste(a,((i%3)*340,(i//3)*250),a)
for i in range(4): a=Image.open(f'uit/stad{i}.webp');v.paste(a,(1040+(i%2)*210,(i//2)*210),a)
for i,f in enumerate(('ronde','mana')): a=Image.open(f'uit/{f}.webp');v.paste(a,(i*700,530),a)
v.save('/tmp/u.png')
