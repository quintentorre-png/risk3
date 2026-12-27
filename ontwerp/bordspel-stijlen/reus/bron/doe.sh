python3 klad.py && NODE_PATH=$(npm root -g) node svg.cjs /tmp/b.svg /tmp/b.png 2 && python3 druk.py; ls -la uit/img/bord.webp; python3 -c "
from PIL import Image
im=Image.open('uit/img/bord.webp').convert('RGB');im.reduce(2).save('/tmp/b1.jpg',quality=90);im.crop((0,900,1200,1800)).save('/tmp/b2.jpg');im.crop((1360,900,2560,1800)).save('/tmp/b3.jpg')"
