(WEG=1 V=a python3 bord.py > /tmp/m.log 2>&1 & WEG=0 V=a python3 bord.py > /tmp/z.log 2>&1; wait); cat /tmp/z.log; tail -4 /tmp/m.log
python3 -c "
from PIL import Image
for n in ('zonder','met'):
  im=Image.open(f'src/{n}.png').convert('RGB'); w,h=im.size
  for r in range(2):
    for c in range(3): im.crop((c*w//3,r*h//2,(c+1)*w//3,(r+1)*h//2)).save(f'/tmp/{n}{r}{c}.jpg',quality=88)"
