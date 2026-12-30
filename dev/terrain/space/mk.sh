# bash mk.sh REPO WORK : builds the page in WORK/out
set -e; here=$(cd "$(dirname "$0")" && pwd); cd $1; [ -n "$SKIP" ] || npx vite build --outDir $2/dist --emptyOutDir >$2/build.log 2>&1; cd $here
python3 level.py $2/level.json; python3 $1/dev/terrain-all/mksite.py $2/dist $2/level.json screen.html $2/out "Outer space terrain"; [ -f start.jpg ] && cp start.jpg $2/out/ || true
python3 - $2/out/index.html <<'P'
import sys;p=sys.argv[1];s=open(p).read();t='<title>Outer space terrain</title>';assert t in s
open(p,'w').write(s.replace(t,t+'<meta name="claude:search" content="A playable 3D platformer level that compares five designs of outer space ground: a cratered moon, a red planet, an asteroid, a strange turquoise planet and a striped giant. The player walks a small cartoon hero between five islands around a meadow. Also called a terrain gallery or planet level.">'))
P
