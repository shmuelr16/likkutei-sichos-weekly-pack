"""Live render timer page (Hebrew). usage: python3 timer_server.py [port] [work_dir]
Reads seg/s0-2.log written by render_mux.sh; shows countdown, progress and estimated finish time.
Finished when out/*.mp4 is newer than the logs and all workers printed 'done'."""
import http.server, json, re, time, pathlib, sys, math
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765; W = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else ".").resolve()
ENC_EST = 150.0; state = {"enc": None}
def progress():
    tot = json.load(open(W / "video/timeline.json"))["total"]; N = math.ceil(tot * 30); R = [(0, N // 3), (N // 3, 2 * N // 3), (2 * N // 3, N)]
    now = time.time(); ws = []; rem = 0; done = True
    for k, (f0, f1) in enumerate(R):
        log = W / f"seg/s{k}.log"; n = f1 - f0; d = 0; fps = 8.0; fin = False
        if log.exists():
            t = log.read_text(); m = re.findall(r"s\d\.mp4 (\d+) ([\d.]+) fps", t); fin = "done" in t
            if m: f, fps = int(m[-1][0]), float(m[-1][1]); d = min(n, f - f0 + 1 + fps * (now - log.stat().st_mtime))
            if fin: d = n
        done &= fin; ws.append({"p": d / n}); rem = max(rem, (n - d) / max(fps, .1))
    outs = list((W / "out").glob("*.mp4")) if (W / "out").exists() else []
    logs = [p.stat().st_mtime for p in (W / "seg").glob("s*.log")] if (W / "seg").exists() else [0]
    if done and outs and max(o.stat().st_mtime for o in outs) > max(logs) + 5 and state["enc"] and now - state["enc"] > 20: return {"stage": "done", "workers": ws, "eta": 0}
    if done:
        state["enc"] = state["enc"] or now; return {"stage": "encode", "workers": ws, "eta": max(5, ENC_EST - (now - state["enc"]))}
    return {"stage": "render", "workers": ws, "eta": rem + ENC_EST}
PAGE = """<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>טיימר סרטון</title>
<style>body{margin:0;background:#0b0d14;color:#f3ead7;font-family:system-ui,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center}.w{width:min(720px,92vw);text-align:center}
#t{font-size:min(22vw,150px);font-weight:800;color:#f0c75e;direction:ltr;font-variant-numeric:tabular-nums}.bar{height:14px;background:#1c2030;border-radius:8px;overflow:hidden;margin:14px 0}.bar i{display:block;height:100%;background:linear-gradient(90deg,#b07a1e,#f0c75e)}#s,#e{color:#9a958a}</style></head>
<body><div class="w"><div>סרטון · זמן שנותר</div><div id="t">--:--</div><div id="s"></div><div class="bar"><i id="b" style="width:0"></i></div><div id="e"></div></div><script>
let L=null,B=0;const f=s=>{s=Math.max(0,Math.round(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
async function p(){try{L=await (await fetch('/p')).json();B=performance.now()}catch(e){}}function r(){if(!L)return;const eta=Math.max(0,L.eta-(performance.now()-B)/1000);
document.getElementById('t').textContent=L.stage==='done'?'00:00':f(eta);const a=L.workers.reduce((x,w)=>x+w.p,0)/3,tot=L.stage==='done'?1:L.stage==='encode'?.95:a*.9;
document.getElementById('b').style.width=(tot*100)+'%';document.getElementById('s').textContent=L.stage==='done'?'✓ הסרטון מוכן':L.stage==='encode'?'מוסיף קריינות וניגון':'מרנדר פריימים · '+Math.floor(tot*100)+'%';
document.getElementById('e').textContent=L.stage==='done'?'':'סיום משוער: '+new Date(Date.now()+eta*1000).toLocaleTimeString('he-IL')}p();setInterval(p,2000);setInterval(r,250)</script></body></html>"""
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        b, ct = (json.dumps(progress()).encode(), "application/json") if self.path.startswith("/p") else (PAGE.encode(), "text/html; charset=utf-8")
        self.send_response(200); self.send_header("Content-Type", ct); self.send_header("Cache-Control", "no-store"); self.end_headers(); self.wfile.write(b)
http.server.ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
