python3 zet_om.py
(V=a python3 bord.py > /tmp/a.log 2>&1 & V=b python3 bord.py > /tmp/b.log 2>&1; wait); grep -hE "Error|krap" /tmp/a.log /tmp/b.log
python3 -c "
from PIL import Image
for v in 'ab': Image.open(f'src/klein-{v}.png').convert('RGB').save(f'/tmp/k{v}.jpg',quality=88)"
python3 pagina.py a; python3 pagina.py b
