# haalt de regels en bots uit de repo naar deze werkmap
R=${R:-/home/claude/risk3/src}; cd ~/bot5; cp $R/regels/{kaart,kaart-slang,kaart-tweesprong,engine}.js .; cp $R/bots/politiek.js .
(sed "/^const NET=maakNet/d" $R/bots/ai.js; cat $R/bots/stijl.js) > nieuw.js
sed 's/ms:350/ms:1e9/' $R/bots/vooruit.js > zoek.js; echo 'const zoek=denkVooruit,ZOEK=VOORUIT;' >> zoek.js
