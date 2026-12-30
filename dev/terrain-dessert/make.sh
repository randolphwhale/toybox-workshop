#!/bin/bash
# bash make.sh OUT : builds the game (DIST, default /tmp/dist) and the page to walk through
here=$(cd "$(dirname "$0")" && pwd); cd "$here/../.." && D=${DIST:-/tmp/dist}; [ -n "$SKIP" ] || npx vite build --outDir $D --emptyOutDir > /tmp/build.log 2>&1 || exit 1
python3 $here/level.py /tmp/dessert.json && python3 $here/mksite.py $D /tmp/dessert.json $here/screen.html "$1" "Dessert terrain"
