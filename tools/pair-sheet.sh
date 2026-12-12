#!/bin/sh
# usage: pair-sheet.sh <theirDir> <ourDir> <out.jpg> [offsets...] -> rows of theirs|ours at same scroll offset
T=$1; O=$2; OUT=$3; shift 3; args=""
for y in "$@"; do f=$(printf "%06d.jpg" $y); args="$args $T/$f $O/$f"; done
magick montage $args -tile 2x -geometry 600x276+3+3 -background "#333" "$OUT"
