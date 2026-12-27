from PIL import Image
W=Image.new('RGB',(1890,1980),(70,74,84))
for j,s in enumerate(('neg','ink','reis')):
    for i,o in enumerate('va'):
        im=Image.open(f'{s}-{o}.png').convert('RGB');w,h=im.size;m=w*3/76;im=im.crop((int(m),int(m),int(w-m),int(h-m)));W.paste(im.resize((560,960)),(j*630+30,i*990+10))
W.save('/tmp/v.png')
