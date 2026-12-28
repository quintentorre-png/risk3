# bash leer.sh : beide borden een leerronde; oud net -> nieuw net
ronde(){ export BORD=$1; node data2.js $1K 5000 $4 $2 0.5 3; [ -n "$5" ] || node data2.js $1H 4000 $(($4+10000000)) $2 0.5; K=111 MX=.5 H1=48 python3 leer2.py $3 6 $2 "/tmp/d/$1K-*.bin" "/tmp/d/$1H-*.bin"; }
ronde slang s2a.json s3.json 220000000 klaar
ronde kruis d4a.json d6.json 250000000
