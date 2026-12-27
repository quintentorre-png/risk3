from sys3 import *
import sys
C=[dict(sys='verdien',kroning=1),dict(sys='check',eind=1,win=3,v=6,bonus='mana'),dict(sys='check',win=3,v=6,bonus='mana',hulp='kaart'),dict(sys='check',win=3,v=6,bonus='mana',vast=1),dict(sys='check',win=3,v=6,bonus='mana'),dict(sys='check',win=3,v=6)]
i,n=map(int,sys.argv[1:]);b2({**C[i],'stijl':1},n)
