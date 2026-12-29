# ZAAD=500000000 bash leer.sh oud.json nieuw.json : een leerronde op De slang (b8 is zo uit b7 gemaakt, vanaf zaad 340000000). Neem elke keer een nieuw zaad
export BORD=slang; Z=${ZAAD:?geef een nieuw beginzaad}; rm -f /tmp/d/slang[KH]-*.bin
node data2.js slangK 6000 $Z $1 0.5 3
node data2.js slangH 5000 $((Z+10000000)) $1 0.5
K=${K:-127} MX=.5 H1=48 python3 leer2.py $2 2 $1 '/tmp/d/slangK-*.bin' '/tmp/d/slangH-*.bin'
