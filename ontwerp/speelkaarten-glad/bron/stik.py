import numpy as np
from PIL import Image
D='/tmp/claude-tool-results/a3ab0182-b74c-5fa2-a250-035ac9942572/mcp-remote-devices-blob-17983824'
D=D[:-8]
S={'weg':['1798382466582-twbgdo-617c2bd2','1798382473946-uw7mdp-359a642c','1798382473947-xxkc8i-b6b5d4a3'],
'door':['1798382499300-h4s5jv-5299d874','1798382499301-auoelf-b8880df8','1798382499301-r3k3on-f47d433f'],
'strv':['1798382512239-0ke2hk-4dab8eed','1798382512239-aqi0n3-03e6ff27','1798382512240-b7dy10-aa3f3740'],
'stra':['1798382537355-sfp14y-c02f93dc','1798382537355-wkz8mp-df57533c','1798382537356-hina1p-a42fd141']}
import glob
for n,l in S.items():
  p=[Image.open(glob.glob('/tmp/claude-tool-results/*/mcp-remote-devices-blob-'+x+'.jpg')[0]).convert('RGB') for x in l]
  a=[np.asarray(x.convert('L')).astype(np.int16) for x in p]
  off=[0]
  for i,g in ((1,710),(2,537)):
    best=min(((np.abs(a[i-1][d:]-a[i][:908-d]).mean(),d) for d in range(g-8,g+9)))
    off.append(off[-1]+best[1]); print(n,best)
  o=Image.new('RGB',(1211,off[2]+908))
  for x,y in zip(p,off): o.paste(x,(0,y))
  o.save(f'glad/{n}.png'); print(o.size)
