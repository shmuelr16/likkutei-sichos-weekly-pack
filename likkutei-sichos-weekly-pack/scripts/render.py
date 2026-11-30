"""render.py stills t1,t2,...  |  render.py range f0 f1 out.mp4"""
import os, sys, base64, subprocess, threading, functools, http.server, socketserver, pathlib, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).parent.resolve(); FPS = 30
from rangeserver import RangeHandler as Q
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(ROOT)))
port = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1920, "height": 1080})
    errs = []; pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(f"http://127.0.0.1:{port}/{os.environ.get('PAGE','film.html')}")
    try: pg.wait_for_function("window.READY===true", timeout=60000)
    except Exception: print("ERR", errs); raise
    if sys.argv[1] == "stills":
        for t in sys.argv[2].split(","):
            pg.evaluate(f"renderAt({float(t)})")
            open(ROOT / os.environ.get("PREV","prev") / f"f_{t}.jpg", "wb").write(base64.b64decode(pg.evaluate("grab(.9)").split(",", 1)[1]))
        print("stills ok", errs[:3])
    else:
        f0, f1, out = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
        t0 = time.time()
        for f in range(f0, f1):
            pg.evaluate(f"renderAt({f / FPS})")
            ff.stdin.write(base64.b64decode(pg.evaluate("grab(.93)").split(",", 1)[1]))
            if (f - f0) % 300 == 0: print(out, f, "%.1f fps" % ((f - f0 + 1) / (time.time() - t0)), flush=True)
        ff.stdin.close(); ff.wait(); print("done", out, errs[:3])
    b.close()
