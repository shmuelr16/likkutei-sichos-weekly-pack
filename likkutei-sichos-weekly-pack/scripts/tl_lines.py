"""Build narration.wav + timeline.json from one audio file per sentence.

usage: python3 tl_lines.py script.json lines_dir out_dir
  script.json : [{"id": "...", "s": [{"say": "...", "show": "..."}, ...]}, ...]
  lines_dir   : l00.mp3, l01.mp3, ... in script order (one file per sentence)
Writes out_dir/narration.wav and out_dir/timeline.json
({"total": sec, "scenes": [{"id", "start", "end", "sents": [{"start", "end"}]}]}).
"""
import json, subprocess, pathlib, sys
sc = json.load(open(sys.argv[1])); A = pathlib.Path(sys.argv[2]); O = pathlib.Path(sys.argv[3]); O.mkdir(parents=True, exist_ok=True)
LEAD, GAP, TAIL = 0.8, 0.45, 1.0   # silence before a scene, between sentences, after a scene
def dur(f): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]))
def sil(d):
    f = A / f"sil_{int(d * 1000)}.wav"
    if not f.exists(): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", str(d), str(f)], check=True)
    return f
t = 0; parts = []; tl = []; k = 0
for s in sc:
    st = t; parts.append(sil(LEAD)); t += LEAD; ss = []
    for j, _ in enumerate(s["s"]):
        w = A / f"l{k:02d}.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(A / f"l{k:02d}.mp3"), "-ar", "48000", "-ac", "1", str(w)], check=True); k += 1
        d = dur(w); ss.append({"start": round(t, 3), "end": round(t + d, 3)}); parts.append(w); t += d
        if j < len(s["s"]) - 1: parts.append(sil(GAP)); t += GAP
    parts.append(sil(TAIL)); t += TAIL
    tl.append({"id": s["id"], "start": round(st, 3), "end": round(t, 3), "sents": ss})
lst = O / "list_lines.txt"; lst.write_text("".join(f"file '{p.resolve()}'\n" for p in parts))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c:a", "pcm_s16le", str(O / "narration.wav")], check=True)
json.dump({"total": round(t, 3), "scenes": tl}, open(O / "timeline.json", "w"), indent=1)
print("total %.1fs" % t, [(x["id"], round(x["end"] - x["start"], 1)) for x in tl])
