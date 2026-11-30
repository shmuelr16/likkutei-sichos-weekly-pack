"""Compare niggun recordings for background noise. usage: python3 niggun_noise.py a.webm b.m4a ...
Lower floor(p3) and lower hf_quiet (hiss in the quiet parts) = cleaner recording."""
import numpy as np, subprocess, sys, wave, tempfile, os
for f in sys.argv[1:]:
    tmp = tempfile.mktemp(suffix=".wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-ac", "1", "-ar", "22050", tmp], check=True)
    w = wave.open(tmp); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768; os.remove(tmp)
    hop = int(sr * .05); fr = x[:len(x) // hop * hop].reshape(-1, hop); rms = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
    q = np.argsort(rms)[len(rms) // 20:len(rms) // 5][:200]; fq = np.fft.rfftfreq(hop, 1 / sr); hf = []
    for i in q: sp = np.abs(np.fft.rfft(fr[i] * np.hanning(hop))) ** 2; hf.append(10 * np.log10(sp[fq > 6000].sum() / (sp.sum() + 1e-12) + 1e-12))
    lead = np.argmax(rms > -45) * .05
    print(f"{os.path.basename(f):28s} dur={len(x)/sr:6.1f}s floor(p3)={np.percentile(rms,3):6.1f}dB hf_quiet={np.median(hf):6.1f}dB lead_silence={lead:.1f}s")
