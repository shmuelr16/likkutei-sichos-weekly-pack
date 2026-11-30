"""Build the 5-text-styles gallery (versions/index.html + v1..v5.html) with live players and posters.
Run from the work dir. usage:
  python3 make_gallery.py --end 80 --times 9.5,27,60 --scenes "פתיחה:0,במאסר:10.7,המגיד:39,המשל:57.2" [--pick 2]
Needs: film.html/film.js, render.py, rangeserver.py, video/narration.wav, fonts/.
Serve with:  python3 rangeserver.py 8766 .   then open http://127.0.0.1:8766/versions/index.html
(Range support is required: without it audio/video seeking silently fails.)"""
import argparse, subprocess, os, pathlib
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument("--end", type=float, default=80); ap.add_argument("--times", default="9.5,27,60")
ap.add_argument("--scenes", default=""); ap.add_argument("--pick", type=int, default=2); a = ap.parse_args()
V = [(1, "כתוביות תיעודיות", "כמו סרט תיעודי: שורות קטנות בפינה התחתונה עם פס דק שנפתח, הרבה אוויר, בלי כותרות ענק.", "Frank 500 + Rubik 300 · לבן-שמנת · דליל"),
     (2, "אור בתוך התמונה", "הטקסט נכנס מטושטש ומתחדד כמו פוקוס של מצלמה, זז לאט עם התמונה ונצבע באור של הסצנה.", "Frank 700 + Rubik 300 · גוון הסצנה · בינוני"),
     (3, "דף של ספר", "טקסט מיושר לימין כמו עמוד בספר: גופן דוד, כותרות קטנות בכתב רש״י, והמילים ״נכתבות״ בדיו מימין לשמאל.", "David Libre + כתב רש״י · שנהב ודיו · בינוני"),
     (4, "כותרות של טריילר", "משפט אחד בכל פעם, במרכז, אותיות מרווחות שמתכנסות וברק אור שעובר עליהן.", "Bellefair דק · כסף-לבן · דליל מאוד"),
     (5, "טקסט שמסונכרן לקריין", "עמודה בצד: המשפט של הקריין, והמילים נדלקות בדיוק כשהוא אומר אותן.", "Rubik 600/700 · לבן + תכלת · צפוף")]
os.makedirs("versions", exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "video/narration.wav", "-t", str(a.end + 2), "-c:a", "aac", "-b:a", "128k", "video/narration_prev.m4a"], check=True)
times = a.times.split(",")
for n, *_ in V:
    d = pathlib.Path(f"vprev/s{n}"); d.mkdir(parents=True, exist_ok=True)
    subprocess.run(["python3", "render.py", "stills", a.times], env={**os.environ, "PAGE": f"film.html?s={n}", "PREV": str(d)}, check=True)
    ims = [Image.open(d / f"f_{t}.jpg").resize((640, 360)) for t in times]; c = Image.new("RGB", (640 * len(ims), 360))
    for j, im in enumerate(ims): c.paste(im, (j * 640, 0))
    c.save(f"vprev/sheet{n}.jpg", quality=82)
FONTS = "".join(f"@font-face{{font-family:{f};src:url(../fonts/{u});font-weight:{w}}}" for f, u, w in [
    ("Rubik", "rubik-hebrew-300-normal.woff2", 300), ("Rubik", "rubik-hebrew-400-normal.woff2", 400), ("Rubik", "rubik-hebrew-500-normal.woff2", 500), ("Rubik", "rubik-hebrew-600-normal.woff2", 600), ("Rubik", "rubik-hebrew-700-normal.woff2", 700),
    ("Frank", "frank-ruhl-libre-hebrew-500-normal.woff2", 500), ("Frank", "frank-ruhl-libre-hebrew-700-normal.woff2", 700), ("Frank", "frank-ruhl-libre-hebrew-900-normal.woff2", 900),
    ("'David Libre'", "david-libre-hebrew-400-normal.woff2", 400), ("'David Libre'", "david-libre-hebrew-700-normal.woff2", 700), ("Bellefair", "bellefair-hebrew-400-normal.woff2", 400), ("'Noto Rashi Hebrew'", "noto-rashi-hebrew-hebrew-400-normal.woff2", 400)])
CSS = ":root{--bg:#0b0c10;--fg:#efe9dc;--mut:#9a958a;--acc:#e2c27a;--card:#15171e}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font-family:Rubik,system-ui,Arial,sans-serif}a{color:var(--acc)}.wrap{max-width:1240px;margin:0 auto;padding:16px}"
btns = "".join(f'<button data-t="{t}">{nm}</button>' for nm, t in (s.split(":") for s in a.scenes.split(",") if s))
for n, name, concept, meta in V:
    open(f"versions/v{n}.html", "w").write(f"""<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>גרסה {n} · {name}</title>
<style>{FONTS}{CSS}h1{{font-size:24px;margin:6px 0}}p{{color:var(--mut);margin:4px 0 12px}}canvas{{width:100%;height:auto;display:block;border-radius:10px;background:#000}}.bar{{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}}
button{{font:inherit;font-size:15px;background:var(--card);color:var(--fg);border:1px solid #2a2d38;border-radius:999px;padding:8px 14px;cursor:pointer}}button.main{{background:var(--acc);color:#1a1405;font-weight:700}}#tm{{color:var(--mut);margin-inline-start:auto}}</style></head><body><div class="wrap">
<a href="index.html">← כל הגרסאות</a><h1>גרסה {n}: {name}</h1><p>{concept}</p><canvas id="c" width="1920" height="1080"></canvas>
<div class="bar"><button id="pp" class="main">▶ נגן</button>{btns}<span id="tm" dir="ltr">טוען…</span></div></div><audio id="au" preload="auto"></audio>
<script>window.STYLE={n};</script><script type="module" src="../film.js"></script>
<script>fetch('../video/narration_prev.m4a').then(r=>r.blob()).then(b=>{{au.src=URL.createObjectURL(b)}});
const END={a.end},au=document.getElementById('au'),pp=document.getElementById('pp'),tm=document.getElementById('tm');let last=-1,busy=false;
pp.onclick=()=>{{if(au.paused){{if(au.currentTime>=END-.05)au.currentTime=0;au.play()}}else au.pause()}};au.onplay=()=>pp.textContent='❚❚ עצור';au.onpause=()=>pp.textContent='▶ נגן';
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{{au.currentTime=+b.dataset.t;if(au.paused)au.play()}});const f=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
(async function loop(){{if(window.READY&&!busy){{let T=au.currentTime;if(T>=END){{au.pause();T=END}}if(T!==last){{busy=true;await renderAt(T);busy=false;last=T}}tm.textContent=f(T)+' / '+f(END)}}requestAnimationFrame(loop)}})();</script></body></html>""")
cards = "".join(f'<article class="card{" pick" if n == a.pick else ""}">{"<span class=badge>מומלץ</span>" if n == a.pick else ""}<a href="v{n}.html"><img src="../vprev/sheet{n}.jpg" alt="גרסה {n}"></a><h2>{n}. {name}</h2><p>{concept}</p><p class="meta">{meta}</p><a class="open" href="v{n}.html">פתח וצפה עם קריינות ←</a></article>' for n, name, concept, meta in V)
open("versions/index.html", "w").write(f"""<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>עיצוב טקסט · 5 גרסאות</title>
<style>{FONTS}{CSS}h1{{font-size:26px}}.lead{{color:var(--mut)}}.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,560px),1fr));gap:18px}}.card{{background:var(--card);border:1px solid #23262f;border-radius:14px;padding:14px;position:relative}}.card.pick{{border-color:var(--acc)}}
.card img{{width:100%;display:block;border-radius:8px}}.card h2{{font-size:20px;margin:12px 0 4px}}.card p{{margin:4px 0;color:#cfc8b8}}.meta{{color:var(--mut);font-size:14px}}.open{{font-weight:700}}.badge{{position:absolute;top:-10px;left:14px;background:var(--acc);color:#1a1405;font-weight:700;font-size:13px;padding:3px 10px;border-radius:999px}}</style></head>
<body><div class="wrap"><h1>עיצוב הטקסט בסרטון · 5 גרסאות</h1><p class="lead">אותן תמונות ואותה קריינות, רק הטקסט והאנימציה שלו שונים. לחיצה על כרטיס פותחת נגן חי.</p><div class="grid">{cards}</div></div></body></html>""")
print("versions/index.html ready")
