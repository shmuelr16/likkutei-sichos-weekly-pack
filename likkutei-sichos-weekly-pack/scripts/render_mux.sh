#!/bin/bash
# Render the film in 3 parallel workers, join, and mix narration + niggun (ducked under the voice).
# Run from the work dir (where film.html, render.py, rangeserver.py, video/ live).
# env: STYLE (1-5, default 2)  MUSIC (niggun mp3)  MUSIC_TRIM (sec of silence to cut from its start, default 0)
#      OUT (output mp4, default out/film.mp4)
set -e
STYLE=${STYLE:-2}; MUSIC_TRIM=${MUSIC_TRIM:-0}; OUT=${OUT:-out/film.mp4}
TOTAL=$(python3 -c "import json;print(json.load(open('video/timeline.json'))['total'])")
N=$(python3 -c "import math;print(math.ceil($TOTAL*30))"); A=$((N/3)); B=$((2*N/3))
FADE=$(python3 -c "print(max(0,$TOTAL-6))"); VF=$(python3 -c "print($TOTAL-1.4)")
mkdir -p seg out; rm -f seg/s*.mp4 seg/s*.log
PAGE="film.html?s=$STYLE" python3 render.py range 0 $A seg/s0.mp4 > seg/s0.log 2>&1 &
PAGE="film.html?s=$STYLE" python3 render.py range $A $B seg/s1.mp4 > seg/s1.log 2>&1 &
PAGE="film.html?s=$STYLE" python3 render.py range $B $N seg/s2.mp4 > seg/s2.log 2>&1 &
wait
for k in 0 1 2; do grep -q "^done" seg/s$k.log || { echo "worker $k failed"; tail -5 seg/s$k.log; exit 1; }; done
printf "file 's0.mp4'\nfile 's1.mp4'\nfile 's2.mp4'\n" > seg/list.txt   # paths are relative to the list file
ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy seg/video.mp4
if [ -n "$MUSIC" ]; then
  FC="[1:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11,asplit=2[voc][sc];[2:a]atrim=start=${MUSIC_TRIM},asetpts=PTS-STARTPTS,aresample=48000,loudnorm=I=-25:TP=-4:LRA=9,afade=t=in:st=0:d=1.5,afade=t=out:st=${FADE}:d=5.5,apad=whole_dur=${TOTAL}[mus];[mus][sc]sidechaincompress=threshold=0.035:ratio=6:attack=25:release=500:makeup=1[duck];[voc][duck]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95,afade=t=out:st=${VF}:d=1.4[a]"
  ffmpeg -v error -y -i seg/video.mp4 -i video/narration.wav -i "$MUSIC" -filter_complex "$FC" -map 0:v -map "[a]" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$OUT"
else
  ffmpeg -v error -y -i seg/video.mp4 -i video/narration.wav -filter_complex "[1:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=out:st=${VF}:d=1.4[a]" -map 0:v -map "[a]" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$OUT"
fi
ffprobe -v error -show_entries format=duration,size -of compact "$OUT"
echo FINAL_OK
