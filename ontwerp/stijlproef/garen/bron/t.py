from yarn import *;from font import *;import time
t0=time.time()
d=Doek(300,300,3)
d.shape(pl(0,0,300,0,300,300,0,300),dict(w=3.4,edge=['#c81e1e','#f6b81a'],fill=['#1846c8','#1a4fd6','#163fb8']))
d.shape(star(150,130,100,70,14),dict(w=2.6,edge=['#111111','#ffd21f'],fill=['#e8361a','#f07a12']))
d.shape(ell(150,130,45),dict(w=2.6,edge=['#ffffff','#111111'],fill=['#0fa7a0']))
d.text(text('De bom',150,240,20,'c'),'#fff4d8',3.2)
d.text(text('Bouw een stad en plaats er 2 legers.',150,275,9,'c'),'#fff4d8',1.7)
d.save('t.png');print(time.time()-t0)
