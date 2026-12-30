# reeks-frust.sh map potjes-per-deel : vijf varianten, elk vier delen, vier tegelijk
mkdir -p $1; for v in geen drie vast gebouw bouwmeester; do for z in 1 2 3 4; do echo "$v $z"; done; done | xargs -P 4 -L 1 sh -c 'node frust.js $1 '$2' $2 > '$1'/$1.$2' x
