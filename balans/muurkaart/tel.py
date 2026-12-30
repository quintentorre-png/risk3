# telt de uitslagen van reeks-frust.sh op:  python3 tel.py map
import json,glob,sys,math
for v in ('geen','drie','vast','gebouw','bouwmeester'):
    D=[json.load(open(f)) for f in sorted(glob.glob(f'{sys.argv[1]}/{v}.*'))];s=lambda k:sum(d.get(k,0) for d in D);P=s('potjes')
    pr=[d.get('rondes',0)/d['potjes'] for d in D]
    print(f"{v:12} potjes {P} vast {s('vastgelopen')} | rondes {s('rondes')/P:.2f} {[round(x,1) for x in pr]} | ronde7 {100*s('tot7')/P:.0f}% | aanval op speler per ronde {s('aanvalSpeler')/s('rondes'):.2f} {[round(d.get('aanvalSpeler',0)/d['rondes'],1) for d in D]} | beurten {s('beurten')} | geen speler bereikbaar {100*s('geenSpeler')/s('beurten'):.2f}% door muur {100*s('doorMuur')/s('beurten'):.2f}% | niets {s('niets')} | beste kans weg {100*s('kansWeg')/s('beurten'):.2f}% | blijvend eind {s('eind')/P:.2f} max {max(d.get('max',0) for d in D)} na ronde {[round(s('vastNa%d'%r)/max(1,s('n%d'%r)),1) for r in range(1,7)]} | gesloopt {s('gesloopt')/P:.2f} | dicht {s('dicht')/P:.2f} | gespeeld {s('gespeeld')/P:.2f} stappen {s('stappen')/P:.0f}")
