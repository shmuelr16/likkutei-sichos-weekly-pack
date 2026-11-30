const BASE = new URL('./', import.meta.url);
// 2D cinematic film: portraits, gold light, kinetic Hebrew typography. renderAt(T) deterministic.
const W = 1920, H = 1080;
const cv = document.getElementById('c'), X = cv.getContext('2d');
const TL = await (await fetch(new URL('video/timeline_el.json', BASE))).json();
const SC = await (await fetch(new URL('video/script_el.json', BASE))).json();
await Promise.all(['900 80px Frank', '700 40px Rubik', '500 40px Rubik'].map(f => document.fonts.load(f, 'אבג')));
const loadImg = s => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = s; });
const IM = {}; for (const n of ['rebbe_a', 'rebbe_b', 'alter_a', 'alter_b', 'tanya', 's_cell', 's_crown', 's_gem', 's_drop', 's_seaset', 's_mt', 's_candle', 's_books', 's_stream', 's_rays', 's_river', 's_ms', 's_gemara', 's_shas']) IM[n] = await loadImg(new URL(`img/${n}.jpg`, BASE).href);

// ---------- math ----------
let seed = 1219; const rnd = () => (seed = (seed * 16807) % 2147483647, (seed - 1) / 2147483646);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const back = t => { t = clamp(t); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const GOLD = '#f0c75e', GOLD2 = '#f8e3a6', CREAM = '#f3ead7', RED = '#ff8a72', BLUE = '#9fd4ff';

// ---------- assets ----------
function mk(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); return c; }
const sprite = (r, g, b) => mk(128, 128, x => { const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(.22, `rgba(${r},${g},${b},.55)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); });
const SPG = sprite(255, 205, 120), SPB = sprite(140, 200, 255), SPW = sprite(255, 250, 235);
const BOK = Array.from({ length: 70 }, () => ({ x: rnd() * W, y: rnd() * H, r: 6 + rnd() * rnd() * 48, vx: (rnd() - .5) * 16, vy: -4 - rnd() * 12, f: .5 + rnd() * 1.5, ph: rnd() * 7, a: .14 + rnd() * .34 }));
const GR = [0, 1, 2, 3].map(() => mk(960, 540, (x, w, h) => { const d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = rnd() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }));
const VIG = mk(W, H, x => { x.save(); x.translate(W / 2, H / 2); x.scale(1, H / W); const g = x.createRadialGradient(0, 0, W * .25, 0, 0, W * .62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.62)'); x.fillStyle = g; x.fillRect(-W, -W, 2 * W, 2 * W); x.restore(); });
const BRICK = mk(W, H, x => { x.fillStyle = '#0b0d13'; x.fillRect(0, 0, W, H); for (let r = 0; r < 28; r++) for (let k = -1; k < 22; k++) { const s = 18 + rnd() * 16; x.fillStyle = `rgb(${s},${s + 2},${s + 8})`; x.fillRect(k * 96 + (r % 2) * 48 + 3, r * 40 + 3, 90, 34); } });
const PAGE = mk(380, 480, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#efe2bf'); g.addColorStop(1, '#cdb88a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(90,60,25,.55)'; for (let y = 50; y < h - 40; y += 22) { const lw = 200 + rnd() * 110; x.fillRect(w - 34 - lw, y, lw, 6); } x.strokeStyle = 'rgba(110,80,40,.5)'; x.lineWidth = 3; x.strokeRect(14, 14, w - 28, h - 28); });
const grade = (img, f) => mk(img.width, img.height, x => { x.filter = f; x.drawImage(img, 0, 0); x.filter = 'none'; });
const feather = (cv, inner = .5) => mk(cv.width, cv.height, (x, w, h) => { x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'destination-in'; x.translate(w / 2, h / 2); x.scale(1, h / w); const g = x.createRadialGradient(0, 0, 0, 0, 0, w / 2); g.addColorStop(0, '#000'); g.addColorStop(inner, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(-w, -w * 2, 2 * w, 4 * w); });
const SEP = 'grayscale(1) contrast(1.45) brightness(.86) sepia(.5)';
const P = {
  rebbeA: feather(grade(IM.rebbe_a, SEP), .45), rebbeO: grade(IM.rebbe_a, SEP),
  rebbeB: feather(grade(IM.rebbe_b, 'sepia(.2) contrast(1.08) saturate(.95)'), .45),
  alterCold: feather(grade(IM.alter_a, 'grayscale(1) sepia(.4) hue-rotate(180deg) saturate(1.6) brightness(.92) contrast(1.15)'), .45),
  alterO: grade(IM.alter_a, SEP), alterB: IM.alter_b, tanya: IM.tanya,
};
// dignified silhouettes (no faces): 0 = shtreimel + tallis on shoulders, 1 = tallis over head
function silhouette(v) {
  const Wc = 440, Hc = 480, S = 400;
  const base = mk(Wc, Hc, (x) => {
    x.translate(Wc / 2, 30); x.scale(S, S); x.fillStyle = '#000';
    x.beginPath(); x.moveTo(.15, .42); x.bezierCurveTo(.2, .33, .2, .22, .14, .17); x.lineTo(-.12, .17);
    x.bezierCurveTo(-.14, .21, -.14, .24, -.15, .27); x.lineTo(-.2, .335); x.lineTo(-.155, .355);
    x.bezierCurveTo(-.19, .42, -.22, .55, -.18, .68); x.bezierCurveTo(-.15, .76, -.1, .8, -.08, .83);
    x.bezierCurveTo(-.16, .81, -.26, .83, -.3, .9); x.lineTo(-.34, 1.1); x.lineTo(.48, 1.1);
    x.bezierCurveTo(.47, .8, .44, .62, .36, .56); x.bezierCurveTo(.28, .51, .2, .48, .15, .42); x.closePath(); x.fill();
    if (v === 0) { x.beginPath(); x.ellipse(.01, .165, .25, .055, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(.02, .1, .17, .1, 0, 0, 7); x.fill(); }
    else { x.beginPath(); x.moveTo(-.15, .2); x.bezierCurveTo(-.15, .04, .12, -.02, .21, .12); x.bezierCurveTo(.28, .26, .3, .42, .42, .58); x.bezierCurveTo(.5, .68, .54, .8, .55, 1.1); x.lineTo(.1, 1.1); x.lineTo(.12, .4); x.lineTo(-.1, .2); x.closePath(); x.fill(); }
  });
  return mk(Wc, Hc, (x, w, h) => {
    x.shadowColor = 'rgba(255,205,120,.95)'; x.shadowBlur = 34; x.drawImage(base, 0, 0); x.drawImage(base, 0, 0); x.shadowBlur = 0; x.shadowColor = 'transparent';
    const inner = mk(w, h, (y) => { y.drawImage(base, 0, 0); y.globalCompositeOperation = 'source-in'; const g = y.createRadialGradient(w / 2 - 60, 150, 10, w / 2, 220, 330); g.addColorStop(0, '#3d3020'); g.addColorStop(1, '#0a0806'); y.fillStyle = g; y.fillRect(0, 0, w, h);
      y.globalCompositeOperation = 'source-atop'; y.fillStyle = 'rgba(240,199,94,.45)';  });
    x.globalCompositeOperation = 'source-over'; x.drawImage(inner, 0, 0);
    x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, h * .72, 0, h); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
}
const SIL = [silhouette(0), silhouette(1)].map(cv => mk(cv.width, cv.height, x => { x.filter = 'blur(1.3px)'; x.drawImage(cv, 0, 0); }));
function figure(c, k, x, y, h, a, T) { if (a <= 0) return; glowAt(c, x, y + h * .45, h * 1.1, a * .55); const w = h * 440 / 480; c.save(); c.globalAlpha *= a; c.drawImage(SIL[k], x - w / 2, y + Math.sin(T * .8 + k) * 4, w, h); c.restore(); }
const SHOW = SC.map(s => s.s.map(x => x.show.replace('יוד טית כסלו', 'י״ט כסלו').replace('לעשות לשם', 'לעשות לה׳').replaceAll('את השם', 'את ה׳')));

// ---------- drawing helpers ----------
const goldH = (c, y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#fff3c4'); g.addColorStop(.45, '#f0c75e'); g.addColorStop(1, '#b07a1e'); return g; };
function rich(c, str, x, y, o = {}) {
  const fam = o.font === 'F' ? 'Frank' : 'Rubik', size = o.size || 40;
  c.font = `${o.weight || (o.font === 'F' ? 700 : 500)} ${size}px ${fam}`;
  c.textAlign = 'right'; c.textBaseline = 'middle'; c.direction = 'rtl';
  const toks = [], segs = str.split('*');
  segs.forEach((seg, i) => seg.split(' ').forEach((w, j) => { if (!w) return; const pt = { w, hi: i % 2 === 1 }; if (j === 0 && i > 0 && toks.length && !segs[i - 1].endsWith(' ')) toks.at(-1).parts.push(pt); else toks.push({ parts: [pt] }); }));
  const sp = c.measureText(' ').width; toks.forEach(k => { k.parts.forEach(p => p.wd = c.measureText(p.w).width); k.wd = k.parts.reduce((a, p) => a + p.wd, 0); });
  const lines = [[]]; let lw = 0; const maxW = o.maxW || 1e9;
  for (const k of toks) { if (lines.at(-1).length && lw + sp + k.wd > maxW) { lines.push([]); lw = 0; } lw += (lines.at(-1).length ? sp : 0) + k.wd; lines.at(-1).push(k); }
  const lh = o.lh || size * 1.3, base = c.globalAlpha, al = o.alpha ?? 1;
  if (al <= 0) return lines.length * lh;
  let idx = 0; const y0 = y - (lines.length - 1) * lh / 2, st = o.st || .07;
  if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = o.gb || 28; }
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, k) => a + k.wd, 0) + sp * (ln.length - 1);
    let xr = o.align === 'right' ? x : o.align === 'left' ? x + tw : x + tw / 2;
    for (const k of ln) {
      const a = o.t === undefined ? 1 : sm(idx * st, idx * st + .45, o.t);
      if (a > 0) { c.globalAlpha = base * al * a; let xp = xr; for (const p of k.parts) { c.fillStyle = p.hi ? (o.hi || GOLD) : (o.color || CREAM); c.fillText(p.w, xp, y0 + li * lh + (1 - a) * size * .4); xp -= p.wd; } }
      xr -= k.wd + sp; idx++;
    }
  });
  c.shadowBlur = 0; c.shadowColor = 'transparent'; c.globalAlpha = base;
  return lines.length * lh;
}
function tw(c, s, size, weight = 500, fam = 'Rubik') { c.font = `${weight} ${size}px ${fam}`; return c.measureText(s).width; }
function bg(c, top, bot, glow, gx, gy, gr = 900, ga = 1) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (glow) { const r = c.createRadialGradient(gx, gy, 0, gx, gy, gr); r.addColorStop(0, glow); r.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = ga; c.fillStyle = r; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
}
function bokeh(c, T, a = 1, col = 'g') {
  c.save(); c.globalCompositeOperation = 'lighter'; const S = col === 'b' ? SPB : SPG;
  for (const p of BOK) { const x = ((p.x + p.vx * T) % (W + 300) + W + 300) % (W + 300) - 150, y = ((p.y + p.vy * T) % (H + 300) + H + 300) % (H + 300) - 150; c.globalAlpha = a * p.a * (.55 + .45 * Math.sin(T * p.f + p.ph)); c.drawImage(S, x - p.r, y - p.r, 2 * p.r, 2 * p.r); }
  c.restore();
}
function card(c, x, y, w, h, a = 1, o = {}) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 34; c.shadowOffsetY = 12;
  c.fillStyle = o.fill || 'rgba(10,14,26,.8)'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, o.r || 26); c.fill();
  c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; c.lineWidth = o.lw || 2; c.strokeStyle = o.stroke || 'rgba(240,199,94,.55)'; c.stroke();
  if (o.bar) { c.fillStyle = o.bar; c.beginPath(); c.roundRect(x + w / 2 - 12, y - h / 2 + 14, 6, h - 28, 3); c.fill(); }
  c.restore();
}
function chip(c, s, x, y, a, o = {}) {
  if (a <= 0) return; const size = o.size || 30, w = tw(c, s, size, 700) + 56; c.save(); c.globalAlpha *= a;
  c.fillStyle = o.fill || 'rgba(20,16,8,.75)'; c.strokeStyle = o.stroke || 'rgba(240,199,94,.8)'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - w / 2, y - size * .9, w, size * 1.8, size * .9); c.fill(); c.stroke();
  rich(c, s, x, y + 1, { size, weight: 700, color: o.color || GOLD }); c.restore();
}
function hline(c, x, y, w, a = 1) { if (w <= 1 || a <= 0) return; c.save(); c.globalAlpha *= a; const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, 'rgba(240,199,94,0)'); g.addColorStop(.5, 'rgba(255,225,150,1)'); g.addColorStop(1, 'rgba(240,199,94,0)'); c.fillStyle = g; c.shadowColor = 'rgba(255,200,90,.8)'; c.shadowBlur = 16; c.fillRect(x - w / 2, y - 2, w, 4); c.restore(); }
function soft(c, P, cx, cy, h, a, z = 1, px = 0, py = 0) { if (a <= 0) return; const w = h * P.width / P.height; c.save(); c.globalAlpha *= a; c.drawImage(P, cx - w * z / 2 + px, cy - h * z / 2 + py, w * z, h * z); c.restore(); }
function oval(c, img, cx, cy, fw, fh, a, z = 1, px = 0, py = 0, rect = false) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a;
  const path = (d) => { c.beginPath(); if (rect) c.roundRect(cx - fw / 2 - d, cy - fh / 2 - d, fw + 2 * d, fh + 2 * d, 18 + d); else c.ellipse(cx, cy, fw / 2 + d, fh / 2 + d, 0, 0, 7); };
  c.shadowColor = 'rgba(255,200,100,.5)'; c.shadowBlur = 60; c.fillStyle = '#000'; path(0); c.fill(); c.shadowBlur = 0; c.shadowColor = 'transparent';
  c.save(); path(0); c.clip(); const s = Math.max(fw / img.width, fh / img.height) * z, iw = img.width * s, ih = img.height * s; c.drawImage(img, cx - iw / 2 + px, cy - ih / 2 + py, iw, ih); c.restore();
  c.lineWidth = 10; c.strokeStyle = goldH(c, cy - fh / 2, cy + fh / 2); path(0); c.stroke();
  c.lineWidth = 2; c.strokeStyle = 'rgba(255,236,180,.75)'; path(14); c.stroke();
  c.restore();
}
function rays(c, x, y, T, a, rgb, ang0 = Math.PI / 2, spread = 1.1, len = 1500, n = 9) {
  if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y);
  for (let k = 0; k < n; k++) { const an = ang0 + (k / (n - 1) - .5) * spread + Math.sin(T * .3 + k) * .03, w = .02 + .025 * Math.sin(k * 3.1 + T * .5) ** 2; const g = c.createRadialGradient(0, 0, 0, 0, 0, len); g.addColorStop(0, `rgba(${rgb},${.24 * a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, len, an - w, an + w); c.closePath(); c.fill(); }
  c.restore();
}
function orb(c, x, y, r, a, T) {
  if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a;
  c.drawImage(SPG, x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); c.drawImage(SPW, x - r * .8, y - r * .8, r * 1.6, r * 1.6);
  c.translate(x, y); c.rotate(T * .15);
  for (let k = 0; k < 12; k++) { c.rotate(Math.PI / 6); const L = r * (2.2 + .5 * Math.sin(T * 1.3 + k)); const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(255,220,150,.4)'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -5); c.lineTo(L, 0); c.lineTo(0, 5); c.fill(); }
  c.restore();
}
function glowAt(c, x, y, r, a, S = SPG) { if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; c.drawImage(S, x - r, y - r, 2 * r, 2 * r); c.restore(); }
function bars(c, x0, x1, y0, y1, n, a, glow = 0, open = 0) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; const mid = (x0 + x1) / 2;
  const m = `rgb(${lerp(138, 255, glow) | 0},${lerp(143, 214, glow) | 0},${lerp(156, 140, glow) | 0})`;
  c.shadowColor = glow > .1 ? 'rgba(255,200,90,.8)' : 'rgba(0,0,0,.7)'; c.shadowBlur = 20;
  for (let k = 0; k < n; k++) {
    let x = lerp(x0, x1, k / (n - 1)); x += Math.sign(x - mid || 1) * open * 1100 * (.5 + Math.abs(x - mid) / (x1 - x0));
    const g = c.createLinearGradient(x - 13, 0, x + 13, 0); g.addColorStop(0, '#15171c'); g.addColorStop(.45, m); g.addColorStop(1, '#1b1d24'); c.fillStyle = g; c.fillRect(x - 13, y0, 26, y1 - y0);
  }
  const ca = 1 - sm(0, .15, open); if (ca > 0) { c.globalAlpha *= ca; const g = c.createLinearGradient(0, y0 + 30, 0, y0 + 56); g.addColorStop(0, '#1b1d24'); g.addColorStop(.5, m); g.addColorStop(1, '#15171c'); c.fillStyle = g; c.fillRect(x0 - 30, y0 + 30, x1 - x0 + 60, 26); c.fillRect(x0 - 30, y1 - 70, x1 - x0 + 60, 26); }
  c.restore();
}
function drop(c, x, y, r, a = 1) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; glowAt(c, x, y - r * .5, r * 4, .7, SPB);
  c.beginPath(); c.moveTo(x, y - r * 2.1); c.bezierCurveTo(x + r * .25, y - r * 1.25, x + r, y - r * .65, x + r, y); c.arc(x, y, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * .65, x - r * .25, y - r * 1.25, x, y - r * 2.1);
  const g = c.createRadialGradient(x - r * .35, y - r * .3, r * .1, x, y, r * 1.6); g.addColorStop(0, '#f2fbff'); g.addColorStop(.35, '#8fd6ff'); g.addColorStop(1, '#1d6fc0'); c.fillStyle = g; c.fill();
  c.restore();
}
function ripple(c, x, y, t, a = 1, sc = 1, col = '170,225,255') {
  if (t < 0 || a <= 0) return; c.save(); c.lineWidth = 3;
  for (let k = 0; k < 4; k++) { const tt = t - k * .28; if (tt <= 0 || tt > 1.8) continue; const R = tt * 240 * sc; c.strokeStyle = `rgba(${col},${a * (1 - tt / 1.8) * .9})`; c.beginPath(); c.ellipse(x, y, R, R * .26, 0, 0, 7); c.stroke(); }
  c.restore();
}
function water(c, level, T, amp = 14, a = 1, top = 'rgba(46,130,210,.9)', bot = 'rgba(4,18,42,.97)') {
  if (level > H + 40 || a <= 0) return; c.save(); c.globalAlpha *= a;
  const yv = x => level + Math.sin(x * .006 + T * 1.3) * amp + Math.sin(x * .017 - T * 2.1) * amp * .45;
  c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 24) c.lineTo(x, yv(x)); c.lineTo(W, H); c.closePath();
  const g = c.createLinearGradient(0, level - amp, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fill();
  c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(170,225,255,.55)'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= W; x += 24) x ? c.lineTo(x, yv(x)) : c.moveTo(x, yv(x)); c.stroke();
  for (let k = 0; k < 40; k++) { const sx = (k * 197.3 + T * 30 * ((k % 3) - 1)) % W; const sy = level + 30 + ((k * 71.7) % (H - level)); const tw = .5 + .5 * Math.sin(T * 3 + k); c.globalAlpha = a * .5 * tw; c.drawImage(SPB, (sx + W) % W - 10, sy - 3, 20, 6); }
  c.restore();
}
function crown(c, x, y, s, a, gem = 1) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  const g = c.createLinearGradient(0, -170, 0, 100); g.addColorStop(0, '#fff2c0'); g.addColorStop(.35, '#ecbd4c'); g.addColorStop(.7, '#a8741c'); g.addColorStop(1, '#6e4a10');
  c.fillStyle = g; c.shadowColor = 'rgba(255,200,90,.55)'; c.shadowBlur = 50;
  const pts = [[-210, 70], [-240, -85], [-180, -5], [-120, -120], [-60, -20], [0, -160], [60, -20], [120, -120], [180, -5], [240, -85], [210, 70]];
  c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath(); c.fill(); c.shadowBlur = 0;
  const b = c.createLinearGradient(0, 40, 0, 100); b.addColorStop(0, '#f6d27a'); b.addColorStop(1, '#7a5212'); c.fillStyle = b; c.beginPath(); c.roundRect(-222, 38, 444, 60, 14); c.fill();
  c.fillStyle = '#fff1c2'; [[-240, -85], [-120, -120], [0, -160], [120, -120], [240, -85]].forEach(([px, py]) => { c.beginPath(); c.arc(px, py, 15, 0, 7); c.fill(); });
  [[-150, '#d8473a'], [-75, '#3bb36a'], [75, '#3bb36a'], [150, '#d8473a']].forEach(([px, col]) => { c.fillStyle = col; c.beginPath(); c.arc(px, 68, 13, 0, 7); c.fill(); });
  if (gem > 0) gemShape(c, 0, 0, 1, gem);
  c.restore();
}
function gemShape(c, x, y, s, a) {
  c.save(); c.globalAlpha *= a; glowAt(c, x, y, 120 * s, .9, SPB);
  c.translate(x, y); c.scale(s, s); const g = c.createLinearGradient(-40, -55, 40, 55); g.addColorStop(0, '#e6f7ff'); g.addColorStop(.4, '#5fc0ff'); g.addColorStop(1, '#1647a8');
  c.fillStyle = g; c.beginPath(); c.moveTo(0, -58); c.lineTo(40, -14); c.lineTo(0, 58); c.lineTo(-40, -14); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-40, -14); c.lineTo(40, -14); c.moveTo(-14, -14); c.lineTo(0, 58); c.lineTo(14, -14); c.stroke();
  c.restore();
}
function bowl(c, x, y, s, a, glow) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  const g = c.createLinearGradient(0, -20, 0, 120); g.addColorStop(0, '#f6d27a'); g.addColorStop(1, '#6e4a10'); c.fillStyle = g;
  c.beginPath(); c.ellipse(0, 0, 150, 34, 0, 0, Math.PI); c.bezierCurveTo(-150, 70, -80, 120, 0, 120); c.bezierCurveTo(80, 120, 150, 70, 150, 0); c.fill();
  c.fillStyle = `rgba(${lerp(40, 120, glow) | 0},${lerp(60, 210, glow) | 0},${lerp(90, 255, glow) | 0},1)`; c.beginPath(); c.ellipse(0, 0, 140, 28, 0, 0, 7); c.fill();
  c.strokeStyle = '#ffe9a8'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 150, 34, 0, 0, 7); c.stroke();
  c.fillStyle = g; c.fillRect(-26, 118, 52, 50); c.beginPath(); c.ellipse(0, 172, 80, 16, 0, 0, 7); c.fill();
  c.restore(); glowAt(c, x, y, 220 * s, glow * .8, SPB);
}
function stamp(c, x, y, s, a, txt) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(-.1); c.scale(s, s);
  c.strokeStyle = '#ff5a40'; c.shadowColor = 'rgba(255,60,30,.6)'; c.shadowBlur = 24; c.lineWidth = 9; c.beginPath(); c.roundRect(-230, -84, 460, 168, 20); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.roundRect(-214, -68, 428, 136, 12); c.stroke(); c.shadowBlur = 0;
  rich(c, txt, 0, 6, { size: 104, font: 'F', color: '#ff5a40' }); c.restore();
}
function lifebuoy(c, x, y, r, a) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; c.lineWidth = r * .42;
  for (let k = 0; k < 8; k++) { c.strokeStyle = k % 2 ? '#f3ead7' : '#e8553e'; c.beginPath(); c.arc(x, y, r, k * Math.PI / 4, (k + 1) * Math.PI / 4); c.stroke(); }
  c.restore();
}
function sunrise(c, x, y, r, a, T) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; rays(c, x, y, T, 1, '255,210,130', -Math.PI / 2, 2.6, r * 2.4, 11);
  const g = c.createLinearGradient(0, y - r, 0, y); g.addColorStop(0, '#fff1b8'); g.addColorStop(1, '#f2a33a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fill();
  c.fillStyle = 'rgba(240,199,94,.9)'; c.fillRect(x - r * 1.6, y + 6, r * 3.2, 5); c.restore();
}
function badge(c, x, y, n, a) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = goldH(c, y - 40, y + 40); c.shadowColor = 'rgba(255,200,90,.7)'; c.shadowBlur = 24; c.beginPath(); c.arc(x, y, 40, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = '#2a1a04'; c.font = '700 50px Rubik'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), x, y + 3); c.restore(); }
const FOUNT = Array.from({ length: 520 }, () => ({ x: rnd() * W, v: 520 + rnd() * 560, sp: (rnd() - .5) * 260, ph: rnd(), s: 2 + rnd() * 5, b: rnd() < .4 }));
function fountains(c, T, a) {
  if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
  for (const p of FOUNT) { const t = (T * .45 + p.ph) % 1, tt = t * 2.2; const x = p.x + p.sp * tt, y = H + 20 - p.v * tt + 430 * tt * tt; if (y > H + 30) continue; c.globalAlpha = a * (1 - t) * .9; const r = p.s * 2.4; c.drawImage(p.b ? SPB : SPG, x - r, y - r, 2 * r, 2 * r); }
  c.restore();
}
const FIELD = Array.from({ length: 260 }, () => ({ x: (rnd() - .5) * 640, y: (rnd() - .5) * 110, d: rnd(), s: 3 + rnd() * 6 }));

// ---------- scenes (documentary style: real photos, grading, clean type) ----------
await document.fonts.load('700 80px Frank', 'אבג');
const COVER = (img, f, tint, mode) => { const w = Math.round(W * 1.15), h = Math.round(H * 1.15); return mk(w, h, x => { const s = Math.max(w / img.width, h / img.height); x.filter = f || 'none'; x.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s); x.filter = 'none'; if (tint) { x.globalCompositeOperation = mode || 'soft-light'; x.fillStyle = tint; x.fillRect(0, 0, w, h); } }); };
const PH = {
  cellC: COVER(IM.s_cell, 'saturate(.3) brightness(.5) contrast(1.25)', 'rgba(40,80,170,.6)', 'soft-light'),
  cellW: COVER(IM.s_cell, 'sepia(.7) saturate(1.4) brightness(.8) contrast(1.15)', 'rgba(255,170,60,.45)', 'soft-light'),
  crown: COVER(IM.s_crown, 'brightness(.72) contrast(1.18) saturate(1.05)'),
  gem: COVER(IM.s_gem, 'brightness(.95) contrast(1.12)'),
  drop: COVER(IM.s_drop, 'brightness(.72) contrast(1.15) saturate(.85)'),
  seaset: COVER(IM.s_seaset, 'brightness(.92) contrast(1.08) saturate(1.1)'),
  mt: COVER(IM.s_mt, 'brightness(.62) contrast(1.15) sepia(.2)'),
  candle: COVER(IM.s_candle, 'brightness(.82) contrast(1.18)'),
  candleD: COVER(IM.s_candle, 'brightness(.42) contrast(1.2) blur(7px)'),
  books: COVER(IM.s_gemara, 'brightness(.55) contrast(1.15) sepia(.15)'),
  booksD: COVER(IM.s_shas, 'brightness(.6) contrast(1.1) blur(3px)'),
  stream: COVER(IM.s_stream, 'brightness(.62) contrast(1.12) saturate(.85)'),
  rays: COVER(IM.s_rays, 'brightness(.85) contrast(1.18) sepia(.25) saturate(1.15)'),
  raysD: COVER(IM.s_rays, 'brightness(.32) contrast(1.2) saturate(.6) blur(3px)'),
  river: COVER(IM.s_river, 'brightness(.72) contrast(1.12) saturate(.85)'),
  ms: COVER(IM.s_ms, 'grayscale(1) sepia(.75) brightness(.5) contrast(1.3)'),
};
P.alterBsoft = feather(grade(IM.alter_b, 'contrast(1.05) saturate(.9)'), .42);
P.alterOsoft = feather(grade(IM.alter_a, SEP), .45);
const FW = 'rgba(0,0,0,.85)';
const LUM = [0, 1].map(v => { const b = SIL[v]; return mk(b.width, b.height, (x, w, h) => {
  const m = mk(w, h, y => { y.drawImage(b, 0, 0); y.globalCompositeOperation = 'source-in'; const g = y.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,240,205,1)'); g.addColorStop(.55, 'rgba(255,214,150,.9)'); g.addColorStop(1, 'rgba(255,190,110,0)'); y.fillStyle = g; y.fillRect(0, 0, w, h); });
  x.filter = 'blur(9px)'; x.drawImage(m, 0, 0); x.filter = 'blur(1.2px)'; x.globalAlpha = .75; x.drawImage(m, 0, 0); x.filter = 'none'; }); });
function lumFig(c, k, x, y, h, a, T) { if (a <= 0) return; const w = h * 440 / 480; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; const yy = y + Math.sin(T * .7 + k) * 5; c.drawImage(LUM[k], x - w / 2, yy, w, h); c.globalAlpha *= .5; c.drawImage(LUM[k], x - w / 2 - 6, yy - 6, w + 12, h + 12); c.restore(); glowAt(c, x, y + h * .4, h * .9, a * .35); }
const CLIPN = ['rays', 'dust', 'drop', 'candle', 'searays', 'sunrise', 'river', 'stream', 'dawn'];
const VEL = {};
for (const k of CLIPN) for (const p of [0, 1]) { const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.playsInline = true; v.src = new URL(`clips/${k}.mp4`, BASE).href; VEL[k + p] = v; }
await Promise.all(Object.values(VEL).map(v => new Promise(r => { if (v.readyState >= 2) r(); else { v.addEventListener('loadeddata', r, { once: true }); v.load(); } })));
const VE = (S, k) => VEL[k + (S.i % 2)]; 
function kbv(c, S, k, a, z, fx = .5, fy = .5, filt) { if (a <= 0) return; const v = VE(S, k), w = W * z, h = H * z; c.save(); c.globalAlpha *= a; if (filt) c.filter = filt; c.drawImage(v, (W - w) * fx, (H - h) * fy, w, h); c.restore(); }
function vscreen(c, S, k, a) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'screen'; c.drawImage(VE(S, k), 0, 0, W, H); c.restore(); }
const GL = Array.from({ length: 46 }, () => ({ x: .22 + rnd() * .56, y: .12 + rnd() * .7, ph: rnd() * 6, f: .5 + rnd() * 1.1, s: 12 + rnd() * 30 }));
function glints(c, T, a, z = 1, fx = .5, fy = .5) { if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; for (const g of GL) { const k = Math.max(0, Math.sin(T * g.f * 2 + g.ph)) ** 10; if (k < .02) continue; const [x, y] = kbPt(z, fx, fy, g.x, g.y), r = g.s * k; c.globalAlpha = a * k; c.drawImage(SPW, x - r, y - r, 2 * r, 2 * r); c.fillStyle = `rgba(255,255,255,${a * k * .85})`; c.fillRect(x - r * 1.8, y - .8, r * 3.6, 1.6); c.fillRect(x - .8, y - r * 1.8, 1.6, r * 3.6); } c.restore(); }
function kb(c, Pc, a, z, fx = .5, fy = .5) { if (a <= 0) return; const w = W * z, h = H * z; c.save(); c.globalAlpha *= a; c.drawImage(Pc, (W - w) * fx, (H - h) * fy, w, h); c.restore(); }
function kbPt(z, fx, fy, ix, iy) { return [(W - W * z) * fx + ix * W * z, (H - H * z) * fy + iy * H * z]; }
function shade(c, dir, a, amt = .75) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a;
  if (dir === 'all') { c.fillStyle = `rgba(0,0,0,${amt})`; c.fillRect(0, 0, W, H); c.restore(); return; }
  const g = dir === 'r' ? c.createLinearGradient(W, 0, W * .25, 0) : dir === 'l' ? c.createLinearGradient(0, 0, W * .75, 0) : dir === 'b' ? c.createLinearGradient(0, H, 0, H * .3) : c.createLinearGradient(0, 0, 0, H * .65);
  g.addColorStop(0, `rgba(0,0,0,${amt})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}
function tintAll(c, col, a, mode = 'soft-light') { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.globalCompositeOperation = mode; c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); }
function label(c, txt, x, y, a, col = GOLD, size = 26) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; c.letterSpacing = '2px'; const w = tw(c, txt, size, 700);
  rich(c, txt, x, y, { size, weight: 700, color: col, glow: FW, gb: 12 }); c.letterSpacing = '0px';
  c.fillStyle = col; c.globalAlpha *= .75; c.fillRect(x + w / 2 + 20, y - 1, 64, 2); c.fillRect(x - w / 2 - 84, y - 1, 64, 2); c.restore();
}
function rule(c, x, y, w, a) { hline(c, x, y, w, a * .8); }
function panel(c, Pc, x0, y0, w, h, rv, a, z = 1.05, fx = .5, fy = .5, fromLeft = false) {
  if (a <= 0 || rv <= 0) return; c.save(); c.globalAlpha *= a; c.beginPath(); const ww = w * ease(rv); c.rect(fromLeft ? x0 : x0 + w - ww, y0, ww, h); c.clip();
  const pw = Pc.videoWidth || Pc.width, ph = Pc.videoHeight || Pc.height, s = Math.max(w / pw, h / ph) * z, iw = pw * s, ih = ph * s; c.drawImage(Pc, x0 + (w - iw) * fx, y0 + (h - ih) * fy, iw, ih);
  const g = c.createLinearGradient(0, y0 + h * .3, 0, y0 + h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.82)'); c.fillStyle = g; c.fillRect(x0, y0, w, h);
  c.restore(); if (rv > .98) { c.save(); c.globalAlpha *= a * .7; c.strokeStyle = 'rgba(240,199,94,.7)'; c.lineWidth = 1.5; c.strokeRect(x0 + .5, y0 + .5, w - 1, h - 1); c.restore(); }
}

function sTitle(c, T, S) {
  const { lt, A, E } = S;
  kbv(c, S, 'rays', 1, 1.04 + lt * .004, .5, .55); shade(c, 'all', 1, .3); shade(c, 'l', 1, .75);
  soft(c, P.rebbeA, 1390, 560 - lt * 3, 1100, sm(.2, 2.4, lt), 1.03 + lt * .006);
  bokeh(c, T, .3);
  rich(c, 'כ״ק אדמו״ר מלך המשיח שליט״א', 1390, 1000, { size: 30, weight: 700, color: GOLD2, alpha: sm(2, 3.2, lt) * .9, glow: FW });
  const x = 610;
  label(c, 'ליקוטי שיחות · חלק ל׳', x, 245, sm(.3, 1.2, lt));
  const k = ease(sm(.5, 1.9, lt)); c.save(); c.translate(x, 405); const s = 1.18 - .18 * k; c.scale(s, s);
  rich(c, 'י״ט כסלו', 0, 0, { size: 176, font: 'F', weight: 900, color: goldH(c, -90, 90), glow: 'rgba(255,190,80,.45)', gb: 40, alpha: k }); c.restore();
  rich(c, 'חג הגאולה של אדמו״ר הזקן', x, 540, { size: 50, weight: 500, t: E(0, 1) });
  rule(c, x, 618, 520 * ease(A(1, 0, 1)), 1);
  rich(c, '״לכשתצא – *תאמר יותר*״', x, 700, { size: 82, font: 'F', t: E(1, .3), st: .14, glow: FW });
  rich(c, 'משיחות מוצש״ק מקץ ומוצאי זאת חנוכה תשמ״ו', x, 800, { size: 27, color: 'rgba(243,234,215,.62)', alpha: A(1, 1.6, 1) });
}
function sPrison(c, T, S) {
  const { lt, A, E } = S;
  const burst = A(5, 2.2, 1.6), warm = A(1, 0, 2.5) * .5, z = 1.04 + lt * .004;
  kb(c, PH.cellC, 1, z, .53, .25); kb(c, PH.cellW, clamp(warm * .5 + burst), z, .53, .25); vscreen(c, S, 'dust', .5 + burst * .3);
  const [wx, wy] = kbPt(z, .53, .25, .53, .2);
  glowAt(c, wx, wy, 300 + burst * 500, .45 + warm * .5 + burst * .9);
  rays(c, wx, wy, T, .45 + warm + burst * 1.4, burst > .15 || warm > .25 ? '255,214,150' : '170,195,255', Math.PI / 2 + .2, 1.0, 1400, 11);
  shade(c, 'b', 1, .55);
  soft(c, P.alterCold, 455, 520, 880, sm(.2, 1.8, lt) * .96, 1.02 + lt * .003);
  glowAt(c, 455, 430, 650, burst * .55);
  bokeh(c, T, .25 + burst * .5);
  rich(c, 'אדמו״ר הזקן *במאסר*', 1360, 110, { size: 66, font: 'F', t: E(0, .1), glow: FW, alpha: 1 - A(2, 0, .6) });
  const va = A(1, .4, 2.4);
  glowAt(c, 1150, 380, 420, va * .7); glowAt(c, 1450, 380, 420, va * .6); figure(c, 0, 1150, 190, 450, va * .93, T); figure(c, 1, 1450, 190, 450, va * .93, T);
  rich(c, 'הבעש״ט', 1150, 655, { size: 36, weight: 700, color: GOLD2, alpha: A(1, 1.8) * (1 - .4 * A(2)), glow: FW });
  rich(c, 'המגיד', 1450, 655, { size: 36, weight: 700, color: GOLD2, alpha: A(1, 2.1) * (1 - .4 * A(2)), glow: FW });
  label(c, 'באו לבקר – מעולם האמת', 1368, 700, A(1, 3) * (1 - A(2, 0, .5)), GOLD2, 24);
  const QQ = [[2, 'אדמו״ר הזקן', '״למה אני במאסר?״'], [3, 'הבעש״ט והמגיד', '״יש עליך *קטרוג למעלה*״'], [4, 'אדמו״ר הזקן', '״כשאצא – האם להפסיק?״'], [5, 'הבעש״ט והמגיד', '״*אדרבה! לכשתצא – תאמר יותר*״']];
  QQ.forEach(([j, who, q], k) => {
    const a = A(j, 0, .5) * (k < 3 ? 1 - A(j + 1, -.25, .4) : 1); if (a <= 0) return;
    label(c, who, 1368, 745, a, k % 2 ? GOLD2 : BLUE, 24);
    rich(c, q, 1368, 830, { size: k === 3 ? 58 : 54, font: 'F', alpha: a, glow: FW, gb: 22, hi: '#ffe39a', maxW: 1000 });
  });
}
function sMaggid(c, T, S) {
  const { lt, A, E } = S;
  const sw = A(3, 0, 1.3);
  kb(c, PH.ms, 1, 1.04 + lt * .007, .35, .5); shade(c, 'all', 1, .3); vscreen(c, S, 'dust', .32); kb(c, PH.booksD, sw, 1.05, .5, .5);
  bokeh(c, T, .22);
  const k = ease(A(0, -.3, .7)), up = ease(A(1, 0, .9));
  c.save(); c.globalAlpha *= 1 - sw; c.translate(960, lerp(450, 150, up)); const s = lerp(1.25, 1, k) * lerp(1, .62, up); c.scale(s, s);
  rich(c, 'אבל רגע...', 0, 0, { size: 132, font: 'F', alpha: k, glow: FW, gb: 30 }); c.restore();
  rich(c, 'קטרוג כזה – *כבר היה פעם*', 960, 580, { size: 50, weight: 500, t: E(0, 1.1), alpha: 1 - A(1, 0, .6), glow: FW });
  label(c, 'בזמן המגיד', 960, 330, A(1, 0, .6) * (1 - sw));
  rich(c, 'כתב של חסידות *התגלגל למקום לא ראוי*', 960, 420, { size: 54, font: 'F', t: E(1, .3), alpha: 1 - sw, maxW: 1400, glow: FW });
  label(c, 'קטרוג', 960, 570, A(2, 0, .5) * (1 - sw), '#ff9b85');
  rich(c, '״המגיד מפרסם סודות״', 960, 655, { size: 76, font: 'F', color: '#ffc2b4', t: E(2, .3), alpha: 1 - sw, glow: 'rgba(90,0,0,.8)', gb: 30 });
  soft(c, P.alterBsoft, 1400, 540, 1020, sw, 1.02 + E(3) * .006);
  shade(c, 'l', sw, .55);
  label(c, 'אדמו״ר הזקן', 600, 400, A(3, .5, .7));
  rich(c, 'ביטל את הקטרוג', 600, 500, { size: 76, font: 'F', t: E(3, .8), glow: FW });
  rich(c, '*במשל*', 600, 600, { size: 76, font: 'F', t: E(3, 1.8), glow: FW });
}
function sMashal(c, T, S) {
  const { lt, A, E } = S;
  const g1 = A(1, 0, 1.4), g2 = A(2, 0, 1.3), g3 = A(3, 0, 1);
  const zc = 1.03 + lt * .012; kb(c, PH.crown, 1, zc, .5, .38); glints(c, T, 1 - g1, zc, .5, .38);
  const zg = 1.0 + Math.max(0, E(1)) * .014; kb(c, PH.gem, g1, zg, .5, .5); glints(c, T + 3, g1 * (1 - g2) * .8, zg, .5, .5);
  kbv(c, S, 'drop', g2, 1.02 + Math.max(0, E(2)) * .01, .5, .5);
  shade(c, 'b', 1, .7); shade(c, 'all', g3, .6);
  label(c, 'המשל', 960, 90, A(0, -.3, .6));
  const o0 = 1 - A(1, 0, .6);
  rich(c, 'בן המלך חלה מאוד', 960, 740, { size: 70, font: 'F', t: E(0, .2), alpha: o0, glow: FW });
  rich(c, 'הייתה רק *תרופה אחת*', 960, 835, { size: 46, weight: 500, t: E(0, 1.8), alpha: o0, glow: FW });
  const o1 = 1 - A(2, 0, .6);
  [['שוחקים את האבן', 1450], ['מערבבים במים', 960], ['שופכים לפיו', 470]].forEach(([t, x], k) => {
    const a = A(1, .5 + k * 2.1, .6) * o1; if (a <= 0) return;
    rich(c, String(k + 1), x, 730, { size: 40, font: 'F', color: GOLD, alpha: a, glow: FW }); rule(c, x, 765, 120, a);
    rich(c, t, x, 830, { size: 52, font: 'F', alpha: a, glow: FW });
  });
  const o2 = 1 - A(3, 0, .6);
  rich(c, 'אולי *טיפה אחת*', 960, 740, { size: 88, font: 'F', t: E(2, .3), alpha: o2, glow: FW, hi: '#dff3ff' });
  rich(c, 'תציל את חייו', 960, 845, { size: 48, weight: 500, t: E(2, 1.6), alpha: o2, glow: FW });
  c.save(); c.globalAlpha = A(3, .2, .6) * .7; c.fillStyle = 'rgba(240,199,94,.7)'; c.fillRect(959, 360, 2, 320); c.restore();
  label(c, 'האבן היקרה', 1390, 400, A(3, .2, .6), BLUE);
  rich(c, 'פנימיות התורה', 1390, 490, { size: 72, font: 'F', t: E(3, .5), glow: FW });
  rich(c, '– *החסידות*', 1390, 585, { size: 64, font: 'F', t: E(3, 1.4), glow: FW });
  label(c, 'בן המלך', 530, 400, A(3, 2.4, .6), GOLD2);
  rich(c, 'עם ישראל', 530, 520, { size: 84, font: 'F', t: E(3, 2.7), glow: FW });
}
function sQuestion(c, T, S) {
  const { lt, A, E } = S;
  kbv(c, S, 'candle', 1, 1.1 + lt * .006, .5, .4, 'blur(6px) brightness(.6)'); shade(c, 'all', 1, .2); bokeh(c, T, .25);
  const up = ease(A(1, 0, .9));
  c.save(); c.translate(960, lerp(470, 150, up)); const s = lerp(1, .55, up) * lerp(1.15, 1, ease(A(0, -.3, .8))); c.scale(s, s);
  rich(c, 'ועכשיו – *השאלה*', 0, 0, { size: 120, font: 'F', alpha: A(0, -.3, .6), glow: FW, gb: 30 }); c.restore();
  const o1 = 1 - A(2, 0, .6);
  rich(c, 'בזמן המגיד – כבר *הצלת נפש*', 960, 360, { size: 56, font: 'F', t: E(1, .4), alpha: o1, glow: FW });
  rich(c, 'ומאז – הדורות *רק ירדו*', 960, 460, { size: 56, font: 'F', t: E(1, 2.2), alpha: o1, glow: FW, hi: '#ff9b85' });
  rule(c, 960, 535, 420 * A(1, 3.5, .8), o1);
  rich(c, 'ברור שצריך *להפיץ חסידות*', 960, 610, { size: 56, font: 'F', t: E(1, 3.9), alpha: o1, glow: FW });
  rich(c, 'אז למה *שוב* היה קטרוג?', 960, 410, { size: 76, font: 'F', t: E(2, .2), glow: FW, hi: '#ff9b85' });
  rich(c, 'ולמה אדמו״ר הזקן *התלבט*?', 960, 540, { size: 76, font: 'F', t: E(2, 2.4), glow: FW, hi: '#ff9b85' });
}
function sBasis(c, T, S) {
  const { lt, A, E } = S;
  kb(c, PH.books, 1, 1.04 + lt * .006, .5, .5); shade(c, 'all', 1, .35); vscreen(c, S, 'dust', .3); bokeh(c, T, .2);
  const up = ease(A(1, 0, .9));
  c.save(); c.translate(960, lerp(440, 110, up)); const s = lerp(1, .5, up) * lerp(1.2, 1, ease(A(0, -.2, .8))); c.scale(s, s);
  rich(c, 'היסוד', 0, 0, { size: 150, font: 'F', weight: 900, color: goldH(c, -75, 75), glow: FW, gb: 30, alpha: A(0, -.2, .5) }); c.restore();
  rich(c, 'כדי להבין – נתחיל מיסוד', 960, 590, { size: 46, weight: 500, t: E(0, .4), alpha: 1 - A(1, 0, .5), glow: FW });
  const o = 1 - A(3, 0, .7);
  c.save(); c.globalAlpha = A(1, 0, .6) * o * .7; c.fillStyle = 'rgba(240,199,94,.7)'; c.fillRect(959, 280, 2, 330); c.restore();
  label(c, 'האריז״ל', 1400, 300, A(1, .2, .6) * o);
  rich(c, 'דווקא בדורות האחרונים – *מותר ומצוה* לגלות את החכמה הזאת', 1400, 430, { size: 50, font: 'F', t: E(1, .5), alpha: o, maxW: 760, glow: FW });
  label(c, 'חכמינו', 520, 300, A(2, .2, .6) * o, BLUE);
  rich(c, 'הסודות – צריכים להיות *מכוסים*', 520, 430, { size: 54, font: 'F', t: E(2, .5), alpha: o, maxW: 720, glow: FW, hi: BLUE });
  rich(c, 'אז איך מותר?', 960, 660, { size: 50, weight: 700, color: '#ff9b85', alpha: A(2, 2.6, .5) * o, glow: FW });
  const o4 = 1 - .55 * A(4, 0, .6);
  rich(c, 'ההגבלות – *לא* בגלל התורה', 960, 390, { size: 74, font: 'F', t: E(3, .2), alpha: o4, glow: FW, hi: '#ff9b85' });
  rich(c, 'אלא בגלל *האדם*', 960, 500, { size: 74, font: 'F', t: E(3, 2.4), alpha: o4, glow: FW });
  rich(c, 'רוב האנשים לא מוכנים', 960, 595, { size: 42, weight: 500, t: E(3, 3.6), alpha: o4, glow: FW });
  const b = A(4, 0, .8);
  rule(c, 960, 715, 900 * ease(b), b); rule(c, 960, 865, 900 * ease(b), b);
  rich(c, 'מצד התורה – זה שייך *לכל יהודי*', 960, 790, { size: 72, font: 'F', alpha: b, glow: FW, gb: 26, hi: '#ffe39a' });
}
function sRambam(c, T, S) {
  const { lt, A, E } = S;
  const g1 = A(1, 0, 1.6), z2 = 1.02 + Math.max(0, E(1)) * .008;
  kb(c, PH.mt, 1, 1.04 + lt * .01, .5, .4); shade(c, 'all', 1, .42); vscreen(c, S, 'dust', .3 * (1 - g1));
  kbv(c, S, 'searays', g1, z2, .5, .5);
  shade(c, 't', g1, .55);
  const o = 1 - g1;
  label(c, 'הרמב״ם', 960, 190, A(0, -.3, .6) * o);
  rich(c, 'בימות המשיח', 960, 300, { size: 60, font: 'F', color: GOLD, t: E(0, .9), alpha: o, glow: FW });
  rich(c, 'לא יהיה עסק כל העולם', 960, 410, { size: 82, font: 'F', t: E(0, 2.3), alpha: o, glow: FW });
  rich(c, 'אלא *לדעת את ה׳ בלבד*', 960, 520, { size: 82, font: 'F', t: E(0, 4.2), alpha: o, glow: FW, hi: '#ffe39a' });
  rich(c, 'כי מלאה הארץ דעה את ה׳', 960, 250, { size: 62, font: 'F', t: E(1, 1), glow: FW });
  rich(c, '*כמים לים מכסים*', 960, 370, { size: 104, font: 'F', t: E(1, 3), glow: FW, gb: 30, hi: '#e8f6ff' });
  rich(c, 'אז כולם מוכנים – *ואין הגבלות*', 960, 820, { size: 50, weight: 700, t: E(2, .3), glow: FW });
}
function sReasons(c, T, S) {
  const { lt, A, E } = S;
  kb(c, PH.booksD, 1, 1.05, .5, .5); shade(c, 'all', 1, .35);
  rich(c, 'למה לגלות *כבר עכשיו*?', 960, 120, { size: 74, font: 'F', t: E(0, 0), glow: FW });
  label(c, 'שתי סיבות', 960, 210, A(0, 2, .6));
  const R = [[980, VE(S, 'candle'), .5, .3, 'סיבה ראשונה', 'עת לעשות לה׳', 'הדורות ירדו – והחושך התגבר', 'פנימיות התורה מעוררת את כוחות הנשמה, *ומצילה*', 1.2, 3.4], [40, VE(S, 'sunrise'), .5, .5, 'סיבה שנייה', 'להכין את הלב', 'לימות המשיח', 'כדי שנהיה מוכנים *לדעת את ה׳*', 1.2, 2.2]];
  R.forEach(([x0, ph, fx, fy, lab, ti, l1, l2, d1, d2], i) => {
    const rv = A(i + 1, 0, 1.1), a = A(i + 1, 0, .4), cx = x0 + 450; if (a <= 0) return;
    panel(c, ph, x0, 270, 900, 620, rv, 1, 1.05 + Math.max(0, E(i + 1)) * .01, fx, fy, i === 1);
    label(c, lab, cx, 560, A(i + 1, .5, .6), i ? GOLD2 : GOLD, 24);
    rich(c, ti, cx, 640, { size: 66, font: 'F', alpha: A(i + 1, .7, .6), glow: FW });
    rich(c, l1, cx, 730, { size: 38, weight: 700, t: E(i + 1, d1), glow: FW });
    rich(c, l2, cx, 810, { size: 36, weight: 500, t: E(i + 1, d2), maxW: 820, glow: FW, hi: '#ffe39a' });
  });
}
function sWays(c, T, S) {
  const { lt, A, E } = S;
  kb(c, PH.raysD, 1, 1.05, .5, .5); shade(c, 'all', 1, .3);
  rich(c, 'ויש *שתי דרכים* לגלות', 960, 120, { size: 74, font: 'F', t: E(0, 0), glow: FW });
  const ex = ease(A(3, 0, 1.2)), fadeR = 1 - ex;
  panel(c, VE(S, 'drop'), 980, 230, 900, 660, A(1, 0, 1.1), fadeR, 1.05 + Math.max(0, E(1)) * .01, .52, .5);
  c.save(); c.globalAlpha = fadeR;
  label(c, 'דרך אחת', 1430, 560, A(1, .4, .6), BLUE, 24);
  rich(c, 'נקודה קצרה – *כמו משנה*', 1430, 640, { size: 58, font: 'F', alpha: A(1, .6, .6), glow: FW, hi: '#dff3ff' });
  rich(c, 'להציל – מספיק *טיפה אחת*', 1430, 760, { size: 40, weight: 700, t: E(1, 2.8), glow: FW, hi: '#dff3ff' });
  c.restore();
  const lw = lerp(900, 1840, ex), lcx = 40 + lw / 2;
  panel(c, VE(S, 'river'), 40, 230, lw, 660, A(2, 0, 1.1), 1, 1.05 + Math.max(0, E(2)) * .008, .5, .5, true);
  label(c, 'דרך שנייה', lcx, 560 - ex * 140, A(2, .4, .6), GOLD, 24);
  rich(c, 'בהרחבה, בהבנה ובהשגה – *כמו גמרא*', lcx, 640 - ex * 140, { size: 54, font: 'F', alpha: A(2, .6, .6), glow: FW, maxW: 840 + ex * 600 });
  rich(c, 'זה *מזון לנשמה*', lcx, 760 - ex * 140, { size: 44, weight: 700, t: E(2, 3.2), glow: FW });
  rule(c, lcx, 715, 700 * ex, ex);
  rich(c, 'לימות המשיח – צריך *דווקא את זה*', lcx, 800, { size: 66, font: 'F', alpha: A(3, .6, .7), glow: FW, gb: 26, hi: '#ffe39a' });
}
function sAnswer(c, T, S) {
  const { lt, A, E } = S;
  const b1 = A(1, 0, 1.2), b2 = A(2, 0, 1.2), b4 = A(4, 0, 1.2), fin = A(4, 3.1, 1.4), rq = A(3, 0, .6) * (1 - A(4, 0, .6));
  kb(c, PH.raysD, 1, 1.05 + lt * .003, .5, .5);
  kbv(c, S, 'drop', b1 * (1 - b2), 1.12 + Math.max(0, E(1)) * .006, .85, .5);
  kb(c, PH.booksD, b2 * (1 - b4), 1.05, .5, .5);
  const z = 1.04 + Math.max(0, E(4)) * .006;
  kb(c, PH.cellC, b4, z, .53, .25); kb(c, PH.cellW, b4 * fin, z, .53, .25); vscreen(c, S, 'dust', b4 * (.5 + fin * .3));
  shade(c, 'all', 1, .2);
  rich(c, 'ועכשיו – *הכל מתחבר*', 960, 480, { size: 104, font: 'F', alpha: A(0, -.3, .6) * (1 - b1), glow: FW, gb: 30 });
  // 1: BST & Maggid = drop
  shade(c, 'r', b1 * (1 - b2), .7);
  c.save(); c.globalAlpha = 1 - b2;
  label(c, 'הבעש״ט והמגיד', 1390, 300, A(1, .3, .6));
  rich(c, 'גילו חסידות *כנקודה*', 1390, 400, { size: 72, font: 'F', t: E(1, .6), glow: FW, hi: '#dff3ff' });
  rich(c, 'טיפה אחת', 1390, 500, { size: 64, font: 'F', t: E(1, 2), glow: FW });
  rich(c, 'העמיד יראי שמים לאלפים ולרבבות', 1390, 610, { size: 40, weight: 700, t: E(1, 3.9), glow: FW, color: GOLD2 });
  label(c, 'הקטרוג בטל', 1390, 700, A(1, 6.8, .5), '#a8f0b4');
  c.restore();
  // 2: Alter Rebbe + Tanya
  c.save(); c.globalAlpha = 1 - b4;
  soft(c, P.alterBsoft, 1440, 540, 1000, b2, 1.02 + Math.max(0, E(2)) * .005);
  if (b2 > 0) { c.save(); c.translate(960, 470); c.rotate(-.05); c.globalAlpha *= A(2, 1.6, .9); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 50; c.shadowOffsetY = 20; const th = 460, twd = th * P.tanya.width / P.tanya.height; c.drawImage(P.tanya, -twd / 2, -th / 2, twd, th); c.restore(); }
  tintAll(c, 'rgba(255,40,20,1)', rq * .45);
  const o2 = 1 - .7 * rq;
  label(c, 'אדמו״ר הזקן', 470, 300, A(2, .3, .6) * o2);
  rich(c, 'חסידות חב״ד', 470, 400, { size: 76, font: 'F', t: E(2, .6), alpha: o2, glow: FW });
  rich(c, '*בהרחבה*', 470, 500, { size: 76, font: 'F', t: E(2, 1.4), alpha: o2, glow: FW });
  rich(c, 'החל מספר התניא', 470, 600, { size: 44, weight: 700, t: E(2, 3.2), alpha: o2, glow: FW });
  rich(c, 'לכאורה – לא צריך בשביל להציל', 960, 770, { size: 54, font: 'F', alpha: rq, glow: FW, color: '#ffc2b4' });
  rich(c, '← *קטרוג חדש* · התלבטות', 960, 860, { size: 44, weight: 700, alpha: rq, glow: FW, hi: '#ff9b85' });
  c.restore();
  // 4: prison, mesirus nefesh, burst
  const [wx, wy] = kbPt(z, .53, .25, .53, .2);
  glowAt(c, wx, wy, 300 + fin * 700, b4 * (.45 + fin));
  rays(c, wx, wy, T, b4 * (.4 + fin * 1.8), fin > .1 ? '255,214,150' : '170,195,255', Math.PI / 2 + .2, 1.1 + fin * 1.5, 1600, 13);
  soft(c, P.alterCold, 455, 520, 880, b4 * .95, 1.02 + Math.max(0, E(4)) * .004);
  glowAt(c, 455, 430, 700, fin * .55);
  label(c, 'במסירות נפש · במאסר', 1370, 330, A(4, .4, .6) * (1 - fin * .6));
  shade(c, 'r', b4 * fin, .45);
  rich(c, 'אדרבה!', 1370, 440, { size: 96, font: 'F', alpha: fin, glow: FW, gb: 30, color: '#ffe39a' });
  rich(c, 'לכשתצא – תאמר יותר', 1370, 560, { size: 80, font: 'F', alpha: A(4, 3.6, 1), glow: FW, gb: 26 });
  rich(c, 'כדי להכין את עם ישראל *לגאולה*', 1370, 700, { size: 52, font: 'F', t: E(4, 6.3), glow: FW, maxW: 860, hi: '#ffe39a' });
  bokeh(c, T, .2 + fin * .6);
}
function sPractical(c, T, S) {
  const { lt, A, E } = S;
  const s3 = A(3, 0, 1.4);
  kb(c, PH.booksD, 1, 1.05, .5, .5); kbv(c, S, 'stream', s3, 1.03 + Math.max(0, E(3)) * .006, .5, .5);
  shade(c, 'r', 1, .6);
  soft(c, P.rebbeB, 500, 540, 1020, sm(0, 1.4, lt), 1.03 + lt * .004);
  rich(c, 'כ״ק אדמו״ר מלך המשיח שליט״א', 500, 870, { size: 30, weight: 700, color: GOLD2, alpha: sm(1, 2.2, lt) * .95, glow: FW });
  bokeh(c, T, .25 + s3 * .4);
  const x = 1320, o = 1 - A(3, 0, .7);
  rich(c, 'ומה זה *אומר לנו*?', x, 140, { size: 74, font: 'F', t: E(0, -.1), glow: FW });
  label(c, 'כל יהודי', x, 270, A(1, 0, .6) * o);
  rich(c, 'צריך להתכונן לימות המשיח', x, 350, { size: 54, font: 'F', t: E(1, .3), alpha: o, glow: FW });
  rich(c, 'ללמוד חסידות *בהבנה ובהשגה*', x, 440, { size: 54, font: 'F', t: E(1, 2), alpha: o, glow: FW });
  label(c, '״אני לא צריך?״', x, 570, A(2, 0, .6) * o, BLUE);
  rich(c, 'לפי ההלכה – חייב ללמוד *את כל התורה*', x, 650, { size: 48, font: 'F', t: E(2, 1.5), alpha: o, glow: FW, maxW: 1000 });
  rich(c, 'גם את הסודות', x, 735, { size: 48, font: 'F', t: E(2, 3.4), alpha: o, glow: FW });
  rich(c, 'יפוצו מעינותיך חוצה', x, 430, { size: 92, font: 'F', alpha: A(3, .3, .9), glow: FW, gb: 30, color: '#ffe39a' });
  rule(c, x, 520, 520 * A(3, 1, .8), A(3, 1, .8));
  rich(c, 'ועל ידי זה – *קאתי מר*', x, 600, { size: 60, font: 'F', t: E(3, 1.8), glow: FW });
}
function sFinale(c, T, S) {
  const { lt, A, E, dur } = S;
  const z = 1.04 + lt * .008;
  kbv(c, S, 'dawn', 1, z, .5, .6);
  shade(c, 't', 1, .7); shade(c, 'all', 1, .12);
  const pa = A(0, .4, 1.6) * .85;
  soft(c, P.alterOsoft, 250, 420, 760, pa, 1.02 + lt * .004); soft(c, P.rebbeA, 1680, 420, 780, pa, 1.02 + lt * .004);
  rich(c, 'אדמו״ר הזקן', 250, 770, { size: 28, weight: 700, color: GOLD2, alpha: pa, glow: FW }); rich(c, 'כ״ק אדמו״ר מלך המשיח שליט״א', 1660, 770, { size: 26, weight: 700, color: GOLD2, alpha: pa, glow: FW });
  bokeh(c, T, .3);
  label(c, 'בשורה אחת', 960, 110, A(0, -.4, .6));
  rich(c, 'טיפה של חסידות – *מצילה*', 960, 210, { size: 82, font: 'F', t: E(0, .4), glow: FW, gb: 26 });
  rich(c, 'כדי להתכונן לגאולה – לומדים *בהבנה ובהרחבה*', 960, 315, { size: 46, weight: 700, t: E(1, 0), maxW: 1100, glow: FW });
  rich(c, '״לכשתצא – תאמר יותר״', 960, 415, { size: 72, font: 'F', color: goldH(c, 380, 450), alpha: A(1, 4, .8), glow: FW, gb: 26 });
  rich(c, 'כי מלאה הארץ דעה את ה׳', 960, 560, { size: 54, font: 'F', t: E(2, .3), glow: FW, gb: 30 });
  rich(c, '*כמים לים מכסים*', 960, 660, { size: 84, font: 'F', t: E(2, 2.2), glow: FW, gb: 30, hi: '#fff3d6' });
  const cr = sm(dur - 4.5, dur - 3.5, lt);
  if (window.CREDIT) rich(c, window.CREDIT, 960, 1005, { size: 30, weight: 700, color: GOLD2, alpha: cr, glow: FW });
  rich(c, 'תמונות: ויקישיתוף (CC BY / CC BY-SA / נחלת הכלל)', 960, 1048, { size: 20, color: 'rgba(243,234,215,.65)', alpha: cr });
}
const FN = [sTitle, sPrison, sMaggid, sMashal, sQuestion, sBasis, sRambam, sReasons, sWays, sAnswer, sPractical, sFinale];

// ---------- text: style V2 "light inside the picture" (rack focus + drift), all scenes ----------
const STYLE = +(new URLSearchParams(location.search).get('s') || window.STYLE || 2);
let FORCE = false, CUR = -1;
const supp = () => !FORCE && CUR >= 0;
const _rich = rich, _label = label, _hline = hline;
rich = (...a) => supp() ? 0 : _rich(...a);
label = (...a) => { if (!supp()) _label(...a); };
hline = (...a) => { if (!supp()) _hline(...a); };
await Promise.all(['300 40px Rubik', '400 40px Rubik', '700 40px Frank'].map(f => document.fonts.load(f, 'אבג')));

function beats(i, S) {
  const s = S.st, e = S.dur;
  switch (TL.scenes[i].id) {
    case 'title': return { zone: { side: 'l', x: 600, y: 520 }, tint: '#f6e7c8', list: [
      { k: 'kicker', t: 'ליקוטי שיחות · חלק ל׳', a: .3, b: e },
      { k: 'title', t: 'י״ט כסלו', a: .6, b: e, big: 1 },
      { k: 'sub', t: 'חג הגאולה של אדמו״ר הזקן', a: s[0] + 1, b: e },
      { k: 'quote', t: '״לכשתצא – תאמר יותר״', a: s[1] + .3, b: e },
      { k: 'note', t: 'משיחות מוצש״ק מקץ ומוצאי זאת חנוכה תשמ״ו', a: s[1] + 1.6, b: e },
      { k: 'photo', t: 'כ״ק אדמו״ר מלך המשיח שליט״א', a: 2, b: e, x: 1390, y: 1000 }] };
    case 'prison': return { zone: { side: 'r', x: 1368, y: 820 }, tint: '#e3ebf6', list: [
      { k: 'title', t: 'אדמו״ר הזקן במאסר', a: s[0] + .1, b: s[2], top: 1 },
      { k: 'name', t: 'הבעש״ט', a: s[1] + 1.8, b: e, x: 1150, y: 655 },
      { k: 'name', t: 'המגיד', a: s[1] + 2.1, b: e, x: 1450, y: 655 },
      { k: 'sub', t: 'באו לבקר – מעולם האמת', a: s[1] + 3, b: s[2] },
      { k: 'speech', who: 'אדמו״ר הזקן', t: '״למה אני במאסר?״', a: s[2], b: s[3] },
      { k: 'speech', who: 'הבעש״ט והמגיד', t: '״יש עליך קטרוג למעלה״', a: s[3], b: s[4] },
      { k: 'speech', who: 'אדמו״ר הזקן', t: '״כשאצא – האם להפסיק?״', a: s[4], b: s[5] },
      { k: 'speech', who: 'הבעש״ט והמגיד', t: '״אדרבה! לכשתצא – תאמר יותר״', a: s[5], b: e, em: 1 }] };
    case 'maggid': return { zone: { side: 'c', x: 960, y: 470 }, tint: '#f3e2c4', list: [
      { k: 'title', t: 'אבל רגע...', a: s[0] - .2, b: s[1] },
      { k: 'sub', t: 'קטרוג כזה – כבר היה פעם', a: s[0] + 1.1, b: s[1] },
      { k: 'kicker', t: 'בזמן המגיד', a: s[1], b: s[3] },
      { k: 'line', t: 'כתב של חסידות התגלגל למקום לא ראוי', a: s[1] + .3, b: s[2] },
      { k: 'quote', t: '״המגיד מפרסם סודות״', a: s[2] + .3, b: s[3] },
      { k: 'kicker', t: 'אדמו״ר הזקן', a: s[3] + .5, b: e, side: 'l', x: 600 },
      { k: 'title', t: 'ביטל את הקטרוג – במשל', a: s[3] + .8, b: e, side: 'l', x: 600 }] };
    case 'mashal': return { zone: { side: 'c', x: 960, y: 800 }, tint: '#f4ecdc', list: [
      { k: 'kicker', t: 'המשל', a: s[0] - .3, b: s[3], top: 1 },
      { k: 'title', t: 'בן המלך חלה מאוד', a: s[0] + .2, b: s[1] },
      { k: 'sub', t: 'הייתה רק תרופה אחת', a: s[0] + 1.8, b: s[1] },
      { k: 'step', t: 'שוחקים את האבן', a: s[1] + .5, b: s[1] + 2.6, ge: s[2] },
      { k: 'step', t: 'מערבבים במים', a: s[1] + 2.6, b: s[1] + 4.7, ge: s[2] },
      { k: 'step', t: 'שופכים לפיו', a: s[1] + 4.7, b: s[2], ge: s[2] },
      { k: 'title', t: 'אולי טיפה אחת', a: s[2] + .3, b: s[3] },
      { k: 'sub', t: 'תציל את חייו', a: s[2] + 1.6, b: s[3] },
      { k: 'pair', t: 'פנימיות התורה – החסידות', lab: 'האבן היקרה', a: s[3] + .4, b: e, side: 'r', x: 1390, y: 500 },
      { k: 'pair', t: 'עם ישראל', lab: 'בן המלך', a: s[3] + 2.5, b: e, side: 'l', x: 530, y: 500 }] };
    case 'question': return { zone: { side: 'c', x: 960, y: 480 }, tint: '#f6e3c6', list: [
      { k: 'title', t: 'ועכשיו – השאלה', a: s[0] - .3, b: s[1] },
      { k: 'line', t: 'בזמן המגיד – כבר הצלת נפש', a: s[1] + .4, b: s[2] },
      { k: 'line', t: 'ומאז – הדורות רק ירדו', a: s[1] + 2.2, b: s[2] },
      { k: 'line', t: 'ברור שצריך להפיץ חסידות', a: s[1] + 3.9, b: s[2] },
      { k: 'quote', t: 'אז למה שוב היה קטרוג?', a: s[2] + .2, b: e },
      { k: 'quote', t: 'ולמה אדמו״ר הזקן התלבט?', a: s[2] + 2.4, b: e }] };
    case 'basis': return { zone: { side: 'c', x: 960, y: 470 }, tint: '#f5e6cc', list: [
      { k: 'title', t: 'היסוד', a: s[0] - .2, b: s[1], big: 1 },
      { k: 'sub', t: 'כדי להבין – נתחיל מיסוד', a: s[0] + .4, b: s[1] },
      { k: 'kicker', t: 'האריז״ל', a: s[1] + .2, b: s[3], side: 'r', x: 1400, y: 420 },
      { k: 'line', t: 'דווקא בדורות האחרונים – מותר ומצוה לגלות את החכמה הזאת', a: s[1] + .5, b: s[3], side: 'r', x: 1400, y: 420 },
      { k: 'kicker', t: 'חכמינו', a: s[2] + .2, b: s[3], side: 'l', x: 520, y: 420 },
      { k: 'line', t: 'הסודות – צריכים להיות מכוסים', a: s[2] + .5, b: s[3], side: 'l', x: 520, y: 420 },
      { k: 'sub', t: 'אז איך מותר?', a: s[2] + 2.6, b: s[3], y: 700 },
      { k: 'title', t: 'ההגבלות – לא בגלל התורה', a: s[3] + .2, b: e },
      { k: 'title', t: 'אלא בגלל האדם', a: s[3] + 2.4, b: e },
      { k: 'sub', t: 'רוב האנשים לא מוכנים', a: s[3] + 3.6, b: s[4] },
      { k: 'quote', t: 'מצד התורה – זה שייך לכל יהודי', a: s[4], b: e, y: 800, em: 1 }] };
    case 'rambam': return { zone: { side: 'c', x: 960, y: 400 }, tint: '#f3ead8', list: [
      { k: 'kicker', t: 'הרמב״ם', a: s[0] - .3, b: s[1] },
      { k: 'sub', t: 'בימות המשיח', a: s[0] + .9, b: s[1] },
      { k: 'line', t: 'לא יהיה עסק כל העולם', a: s[0] + 2.3, b: s[1] },
      { k: 'line', t: 'אלא לדעת את ה׳ בלבד', a: s[0] + 4.2, b: s[1] },
      { k: 'line', t: 'כי מלאה הארץ דעה את ה׳', a: s[1] + 1, b: e },
      { k: 'title', t: 'כמים לים מכסים', a: s[1] + 3, b: e },
      { k: 'sub', t: 'אז כולם מוכנים – ואין הגבלות', a: s[2] + .3, b: e, y: 800 }] };
    case 'reasons': return { zone: { side: 'c', x: 960, y: 470 }, tint: '#f6e7cc', list: [
      { k: 'title', t: 'למה לגלות כבר עכשיו?', a: s[0], b: e, top: 1 },
      { k: 'kicker', t: 'שתי סיבות', a: s[0] + 2, b: s[1] + .5, y: 230 },
      { k: 'kicker', t: 'סיבה ראשונה', a: s[1] + .5, b: e, side: 'r', x: 1430, y: 680 },
      { k: 'title', t: 'עת לעשות לה׳', a: s[1] + .7, b: e, side: 'r', x: 1430, y: 680 },
      { k: 'sub', t: 'הדורות ירדו – והחושך התגבר', a: s[1] + 1.2, b: e, side: 'r', x: 1430, y: 680 },
      { k: 'sub', t: 'פנימיות התורה מעוררת את כוחות הנשמה, ומצילה', a: s[1] + 3.4, b: e, side: 'r', x: 1430, y: 680 },
      { k: 'kicker', t: 'סיבה שנייה', a: s[2] + .5, b: e, side: 'l', x: 490, y: 680 },
      { k: 'title', t: 'להכין את הלב', a: s[2] + .7, b: e, side: 'l', x: 490, y: 680 },
      { k: 'sub', t: 'לימות המשיח', a: s[2] + 1.2, b: e, side: 'l', x: 490, y: 680 },
      { k: 'sub', t: 'כדי שנהיה מוכנים לדעת את ה׳', a: s[2] + 2.2, b: e, side: 'l', x: 490, y: 680 }] };
    case 'ways': return { zone: { side: 'c', x: 960, y: 470 }, tint: '#e8f0f8', list: [
      { k: 'title', t: 'ויש שתי דרכים לגלות', a: s[0], b: e, top: 1 },
      { k: 'kicker', t: 'דרך אחת', a: s[1] + .4, b: s[3], side: 'r', x: 1430, y: 680 },
      { k: 'line', t: 'נקודה קצרה – כמו משנה', a: s[1] + .6, b: s[3], side: 'r', x: 1430, y: 680 },
      { k: 'sub', t: 'להציל – מספיק טיפה אחת', a: s[1] + 2.8, b: s[3], side: 'r', x: 1430, y: 680 },
      { k: 'kicker', t: 'דרך שנייה', a: s[2] + .4, b: s[3] + .3, side: 'l', x: 490, y: 680 },
      { k: 'line', t: 'בהרחבה, בהבנה ובהשגה – כמו גמרא', a: s[2] + .6, b: s[3] + .3, side: 'l', x: 490, y: 680 },
      { k: 'sub', t: 'זה מזון לנשמה', a: s[2] + 3.2, b: s[3] + .3, side: 'l', x: 490, y: 680 },
      { k: 'quote', t: 'לימות המשיח – צריך דווקא את זה', a: s[3] + .6, b: e, y: 600, em: 1 }] };
    case 'answer': return { zone: { side: 'c', x: 960, y: 480 }, tint: '#f6e7c8', list: [
      { k: 'title', t: 'ועכשיו – הכל מתחבר', a: s[0] - .3, b: s[1] },
      { k: 'kicker', t: 'הבעש״ט והמגיד', a: s[1] + .3, b: s[2], side: 'r', x: 1390, y: 470 },
      { k: 'title', t: 'גילו חסידות כנקודה', a: s[1] + .6, b: s[2], side: 'r', x: 1390, y: 470 },
      { k: 'line', t: 'טיפה אחת', a: s[1] + 2, b: s[2], side: 'r', x: 1390, y: 470 },
      { k: 'sub', t: 'העמיד יראי שמים לאלפים ולרבבות', a: s[1] + 3.9, b: s[2], side: 'r', x: 1390, y: 470 },
      { k: 'kicker', t: 'הקטרוג בטל', a: s[1] + 6.8, b: s[2], side: 'r', x: 1390, y: 470 },
      { k: 'kicker', t: 'אדמו״ר הזקן', a: s[2] + .3, b: s[4], side: 'l', x: 470, y: 450 },
      { k: 'title', t: 'חסידות חב״ד', a: s[2] + .6, b: s[4], side: 'l', x: 470, y: 450 },
      { k: 'title', t: 'בהרחבה', a: s[2] + 1.4, b: s[4], side: 'l', x: 470, y: 450 },
      { k: 'sub', t: 'החל מספר התניא', a: s[2] + 3.2, b: s[4], side: 'l', x: 470, y: 450 },
      { k: 'line', t: 'לכאורה – לא צריך בשביל להציל', a: s[3], b: s[4], y: 800 },
      { k: 'sub', t: 'קטרוג חדש · התלבטות', a: s[3] + 1.5, b: s[4], y: 800 },
      { k: 'kicker', t: 'במסירות נפש · במאסר', a: s[4] + .4, b: s[4] + 3.2, side: 'r', x: 1370, y: 520 },
      { k: 'title', t: 'אדרבה!', a: s[4] + 3.1, b: e, side: 'r', x: 1370, y: 520, big: 1 },
      { k: 'quote', t: 'לכשתצא – תאמר יותר', a: s[4] + 3.6, b: e, side: 'r', x: 1370, y: 520 },
      { k: 'sub', t: 'כדי להכין את עם ישראל לגאולה', a: s[4] + 6.3, b: e, side: 'r', x: 1370, y: 520 }] };
    case 'practical': return { zone: { side: 'r', x: 1320, y: 470 }, tint: '#f6ead6', list: [
      { k: 'title', t: 'ומה זה אומר לנו?', a: s[0] - .1, b: e, top: 1 },
      { k: 'kicker', t: 'כל יהודי', a: s[1], b: s[3] },
      { k: 'line', t: 'צריך להתכונן לימות המשיח', a: s[1] + .3, b: s[3] },
      { k: 'line', t: 'ללמוד חסידות בהבנה ובהשגה', a: s[1] + 2, b: s[3] },
      { k: 'kicker', t: '״אני לא צריך?״', a: s[2], b: s[3] },
      { k: 'line', t: 'לפי ההלכה – חייב ללמוד את כל התורה', a: s[2] + 1.5, b: s[3] },
      { k: 'line', t: 'גם את הסודות', a: s[2] + 3.4, b: s[3] },
      { k: 'title', t: 'יפוצו מעינותיך חוצה', a: s[3] + .3, b: e, y: 470 },
      { k: 'sub', t: 'ועל ידי זה – קאתי מר', a: s[3] + 1.8, b: e, y: 470 },
      { k: 'photo', t: 'כ״ק אדמו״ר מלך המשיח שליט״א', a: 1, b: e, x: 500, y: 870 }] };
    case 'finale': return { zone: { side: 'c', x: 960, y: 360 }, tint: '#fff3dc', list: [
      { k: 'kicker', t: 'בשורה אחת', a: s[0] - .4, b: e },
      { k: 'title', t: 'טיפה של חסידות – מצילה', a: s[0] + .4, b: e },
      { k: 'sub', t: 'כדי להתכונן לגאולה – לומדים בהבנה ובהרחבה', a: s[1], b: e },
      { k: 'quote', t: '״לכשתצא – תאמר יותר״', a: s[1] + 4, b: e },
      { k: 'line', t: 'כי מלאה הארץ דעה את ה׳', a: s[2] + .3, b: e },
      { k: 'title', t: 'כמים לים מכסים', a: s[2] + 2.2, b: e },
      { k: 'photo', t: 'אדמו״ר הזקן', a: s[0] + 1.5, b: e, x: 250, y: 770 },
      { k: 'photo', t: 'כ״ק אדמו״ר מלך המשיח שליט״א', a: s[0] + 1.5, b: e, x: 1660, y: 770 },
      ...(window.CREDIT ? [{ k: 'credit', t: window.CREDIT, a: e - 4.5, b: e + 2, x: 960, y: 1005, size: 30 }] : []),
      { k: 'credit', t: 'תמונות וסרטונים: ויקישיתוף ויוטיוב (Creative Commons) · ניגון: נתנאל לייפר', a: e - 4.5, b: e + 2, x: 960, y: 1048, size: 20 }] };
  }
  return null;
}
const env = (lt, a, b, fi = .6, fo = .5) => sm(a, a + fi, lt) * (1 - sm(b - fo * .3, b + fo * .7, lt));
function tx(c, s, x, y, o) {
  const al = o.alpha ?? 1; if (al <= .003) return; c.save(); c.globalAlpha *= al;
  c.font = `${o.w || 400} ${o.size}px ${o.f || 'Frank'}`; c.letterSpacing = (o.ls || 0) + 'px'; c.direction = 'rtl'; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  if (o.blur > .3) c.filter = `blur(${o.blur.toFixed(1)}px)`;
  if (o.sh) { c.shadowColor = o.sh; c.shadowBlur = o.sb || 20; c.shadowOffsetY = o.sy || 0; }
  if (o.op) c.globalCompositeOperation = o.op;
  c.fillStyle = o.color || '#f3ead7'; c.translate(x, y); if (o.scale && o.scale !== 1) c.scale(o.scale, o.scale); c.fillText(s, 0, 0); c.restore();
}
function mw(c, s, o) { c.save(); c.font = `${o.w || 400} ${o.size}px ${o.f || 'Frank'}`; c.letterSpacing = (o.ls || 0) + 'px'; c.direction = 'rtl'; const w = c.measureText(s).width; c.restore(); return w; }
function wrapT(c, s, o, maxW) { const ws = s.split(' '); const L = [[]]; for (const w of ws) { const t = [...L.at(-1), w].join(' '); if (L.at(-1).length && mw(c, t, o) > maxW) L.push([w]); else L.at(-1).push(w); } return L.map(l => l.join(' ')); }
const SZ = k => ({ kicker: { f: 'Rubik', w: 400, size: 24, ls: 6, h: 46, a: .8 }, big: { f: 'Frank', w: 700, size: 150, h: 160 }, title: { f: 'Frank', w: 700, size: 92, h: 108 }, quote: { f: 'Frank', w: 700, size: 76, h: 94 }, quoteEm: { f: 'Frank', w: 700, size: 82, h: 98 }, speech: { f: 'Frank', w: 700, size: 68, h: 86 }, line: { f: 'Frank', w: 700, size: 60, h: 78 }, sub: { f: 'Rubik', w: 300, size: 40, h: 58, a: .93 }, note: { f: 'Rubik', w: 300, size: 24, h: 40, a: .7 }, step: { f: 'Frank', w: 700, size: 60, h: 78 }, pair: { f: 'Frank', w: 700, size: 66, h: 84 } }[k]);
function groups(c, B, envf) {
  const out = {};
  for (const b of B.list) {
    if (b.k === 'name' || b.k === 'photo' || b.k === 'credit') continue; const e = envf(b); if (e <= 0) continue;
    const side = b.side || B.zone.side, x = b.x ?? (b.side ? (side === 'l' ? 600 : side === 'r' ? 1368 : 960) : B.zone.x), y = b.top ? 150 : (b.y ?? B.zone.y);
    const key = side + '|' + x + '|' + y; const G = (out[key] = out[key] || { side, x, y, lines: [] }); const maxW = side === 'c' ? 1500 : 820;
    const push = (s, k) => { const st = SZ(k); for (const ln of wrapT(c, s, st, maxW)) G.lines.push({ s: ln, k, st, e, b }); };
    if (b.k === 'speech') { push(b.who, 'kicker'); push(b.t, b.em ? 'quoteEm' : 'speech'); }
    else if (b.k === 'pair') { push(b.lab, 'kicker'); push(b.t, 'pair'); }
    else push(b.t, b.big ? 'big' : b.em && b.k === 'quote' ? 'quoteEm' : b.k);
  }
  return Object.values(out);
}
function drawCredits(c, B, lt) { for (const b of B.list) if (b.k === 'credit') { const e = env(lt, b.a, b.b, 1, .6); tx(c, b.t, b.x, b.y, { f: 'Rubik', w: b.size > 24 ? 400 : 300, size: b.size, ls: b.size > 24 ? 3 : 1, color: b.size > 24 ? '#f8e3a6' : 'rgba(243,234,215,.7)', alpha: e, sh: 'rgba(0,0,0,.95)', sb: 14 }); } }
const STY = {};
STY[2] = {
  draw(c, B, S, T, i) {
    const lt = S.lt, tint = B.tint;
    for (const b of B.list) {
      if (b.k === 'name' || b.k === 'photo') { const e = env(lt, b.a, b.b, 1, .6); tx(c, b.t, b.x, b.y, { f: 'Rubik', w: 300, size: b.k === 'photo' ? 26 : 30, ls: 3, color: tint, alpha: e, blur: (1 - e) * 8, sh: 'rgba(0,0,0,.95)', sb: 18 }); }
      if (b.k === 'credit') { const e = env(lt, b.a, b.b, 1, .6); tx(c, b.t, b.x, b.y, { f: 'Rubik', w: b.size > 24 ? 400 : 300, size: b.size, ls: b.size > 24 ? 3 : 1, color: b.size > 24 ? '#f8e3a6' : 'rgba(243,234,215,.7)', alpha: e, blur: (1 - e) * 6, sh: 'rgba(0,0,0,.95)', sb: 14 }); }
    }
    const envf = b => { const ge = b.k === 'step' ? b.ge : b.b; return sm(b.a, b.a + 1.1, lt) * (1 - sm(ge - .2, ge + .6, lt)); };
    for (const G of groups(c, B, envf)) {
      const H = G.lines.reduce((a, l) => a + l.st.h * Math.min(1, l.e * 1.6), 0); let y = G.y - H / 2;
      for (const l of G.lines) {
        const h = l.st.h * Math.min(1, l.e * 1.6); y += h; const b = l.b, ein = sm(b.a, b.a + 1.1, lt), eout = 1 - l.e / Math.max(ein, .001);
        const dx = -(lt - b.a) * 5, dy = -(lt - b.a) * 1, sc = 1 + (1 - ease(ein)) * .07, bl = (1 - ein) * 18 + Math.max(0, eout) * 10;
        const o = { ...l.st, color: tint, alpha: l.e * (l.st.a || 1), blur: bl, scale: sc };
        tx(c, l.s, G.x + dx, y - h / 2 + dy, { ...o, sh: 'rgba(0,0,0,.8)', sb: 34 });
        tx(c, l.s, G.x + dx, y - h / 2 + dy, { ...o, alpha: o.alpha * .2, blur: bl + 14, op: 'lighter' });
      }
    }
  },
  cap(c, T) { for (const k of CAP) { if (T < k.st - .1 || T > k.en + .3) continue; const a = sm(k.st - .1, k.st + .2, T) * (1 - sm(k.en + .05, k.en + .3, T)); const L = wrapT(c, k.t.replace(/\*/g, ''), { f: 'Rubik', w: 300, size: 34 }, 1500); L.forEach((s, j) => tx(c, s, 960, 1020 - (L.length - 1 - j) * 46, { f: 'Rubik', w: 300, size: 34, color: 'rgba(255,255,255,.95)', alpha: a, sh: 'rgba(0,0,0,.95)', sb: 14 })); } }
};
const OFF = mk(1920, 360, () => { }), XO = OFF.getContext('2d');
function zoneX(B, b) { return b.x ?? (b.side === 'l' ? 600 : b.side === 'r' ? 1368 : B.zone.x); }
function zoneSide(B, b) { return b.side || B.zone.side; }
function lineList(B, lt, sty, envf) {
  const out = {}; for (const b of B.list) {
    if (b.k === 'name' || b.k === 'photo' || b.k === 'credit') continue; const e = envf(b); if (e <= 0) continue; const sd = zoneSide(B, b) + '|' + zoneX(B, b); (out[sd] = out[sd] || { side: zoneSide(B, b), x: zoneX(B, b), lines: [] });
    const L = out[sd].lines;
    if (b.k === 'speech') { L.push({ s: b.who, k: 'kicker', e, b }); L.push({ s: b.t, k: b.em ? 'quoteEm' : 'speech', e, b }); }
    else if (b.k === 'pair') { L.push({ s: b.lab, k: 'kicker', e, b }); L.push({ s: b.t, k: 'pair', e, b }); }
    else L.push({ s: b.t, k: b.big ? 'big' : b.k, e, b });
  }
  return Object.values(out);
}
// ---- V1: documentary lower thirds ----
STY[1] = {
  name: 'כתוביות תיעודיות', S: k => ({ kicker: { f: 'Rubik', w: 400, size: 24, ls: 3, color: 'rgba(255,255,255,.75)', h: 42 }, big: { f: 'Frank', w: 500, size: 112, h: 124 }, title: { f: 'Frank', w: 500, size: 70, h: 88 }, quote: { f: 'Frank', w: 500, size: 56, h: 74 }, quoteEm: { f: 'Frank', w: 500, size: 62, h: 80 }, speech: { f: 'Frank', w: 500, size: 56, h: 74 }, line: { f: 'Frank', w: 500, size: 48, h: 66 }, sub: { f: 'Rubik', w: 300, size: 34, h: 52, color: 'rgba(255,255,255,.86)' }, note: { f: 'Rubik', w: 300, size: 23, h: 38, color: 'rgba(255,255,255,.6)' }, step: { f: 'Frank', w: 500, size: 54, h: 72 }, pair: { f: 'Frank', w: 500, size: 56, h: 74 } }[k]),
  draw(c, B, S, T, i) {
    const lt = S.lt; drawCredits(c, B, lt);
    for (const b of B.list) if (b.k === 'name' || b.k === 'photo') { const e = env(lt, b.a, b.b, .6, .5); tx(c, b.t, b.x, b.y, { f: 'Rubik', w: 400, size: b.k === 'photo' ? 24 : 28, ls: 1, color: 'rgba(255,255,255,.9)', alpha: e, sh: 'rgba(0,0,0,.95)', sb: 16 }); }
    for (const G of lineList(B, lt, this.S, b => env(lt, b.a, b.b, .8, .5))) {
      const R = G.side !== 'l', top = G.lines.some(l => l.b.top);
      const xe = R ? 1800 : 120, base = top ? 150 : 900;
      const items = G.lines.map(l => ({ ...l, st: this.S(l.k) })); const H = items.reduce((a, l) => a + l.st.h * ease(l.e), 0);
      const mx = Math.max(...items.map(l => l.e));
      c.save(); const g = R ? c.createLinearGradient(W, 0, W * .45, 0) : c.createLinearGradient(0, 0, W * .55, 0); g.addColorStop(0, `rgba(0,0,0,${.55 * mx})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, top ? 0 : base - H - 60, W, H + 140); c.restore();
      let y = top ? base - H / 2 : base - H;
      c.save(); c.globalAlpha = mx; c.fillStyle = 'rgba(255,248,235,.9)'; c.fillRect(R ? xe + 22 : xe - 25, y + 6, 3, (H - 12) * ease(mx)); c.restore();
      for (const l of items) {
        const h = l.st.h * ease(l.e), rv = ease(sm(0, 1, l.e)); y += h; if (l.e <= 0) continue;
        c.save(); c.beginPath(); const ww = 1300 * rv; if (R) c.rect(xe - ww, y - h - 10, ww + 30, h + 20); else c.rect(xe - 30, y - h - 10, ww + 30, h + 20); c.clip();
        tx(c, l.s, xe + (R ? 1 : -1) * (1 - rv) * 40, y - h / 2, { ...l.st, align: R ? 'right' : 'left', alpha: l.e, sh: 'rgba(0,0,0,.85)', sb: 14 }); c.restore();
      }
    }
  },
  cap(c, T) { for (const k of CAP) { if (T < k.st - .1 || T > k.en + .3) continue; const a = sm(k.st - .1, k.st + .15, T) * (1 - sm(k.en + .05, k.en + .3, T)); const L = wrapT(c, k.t.replace(/\*/g, ''), { f: 'Rubik', w: 400, size: 32 }, 1500); L.forEach((s, j) => tx(c, s, 960, 1022 - (L.length - 1 - j) * 44, { f: 'Rubik', w: 400, size: 32, color: '#fff', alpha: a, sh: 'rgba(0,0,0,.95)', sb: 10, sy: 2 })); } }
};
// ---- V3: sacred-book column, ink write-on ----
const INK = '#efe3c8', GILT = '#d7a86e';
function inkLine(c, s, xr, y, o, p, alpha) {
  if (alpha <= 0 || p <= 0) return; const w = mw(c, s, o), hh = o.size * 1.6;
  XO.clearRect(0, 0, 1920, 360); XO.save(); XO.font = `${o.w || 400} ${o.size}px ${o.f}`; XO.letterSpacing = (o.ls || 0) + 'px'; XO.direction = 'rtl'; XO.textAlign = 'right'; XO.textBaseline = 'middle';
  XO.shadowColor = 'rgba(25,12,4,.9)'; XO.shadowBlur = 16; XO.shadowOffsetY = 2; XO.fillStyle = o.color || INK; XO.fillText(s, 1900, 180); XO.restore();
  const edge = 1900 - (w + 80) * p; XO.save(); XO.globalCompositeOperation = 'destination-in'; const g = XO.createLinearGradient(edge - 70, 0, edge, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); XO.fillStyle = g; XO.fillRect(0, 0, 1920, 360); XO.restore();
  c.save(); c.globalAlpha *= alpha; c.drawImage(OFF, 0, 0, 1920, 360, xr - 1900, y - 180, 1920, 360); c.restore();
}
STY[3] = {
  S: k => ({ kicker: { f: 'Noto Rashi Hebrew', w: 400, size: 30, h: 50, color: GILT }, big: { f: 'David Libre', w: 700, size: 136, h: 150 }, title: { f: 'David Libre', w: 700, size: 84, h: 104 }, quote: { f: 'David Libre', w: 700, size: 70, h: 90 }, quoteEm: { f: 'David Libre', w: 700, size: 74, h: 94, color: '#f6dca4' }, speech: { f: 'David Libre', w: 700, size: 64, h: 84 }, line: { f: 'David Libre', w: 700, size: 56, h: 76 }, sub: { f: 'David Libre', w: 400, size: 42, h: 62 }, note: { f: 'Noto Rashi Hebrew', w: 400, size: 24, h: 42, color: 'rgba(239,227,200,.7)' }, step: { f: 'David Libre', w: 700, size: 54, h: 74 }, pair: { f: 'David Libre', w: 700, size: 64, h: 84 } }[k]),
  draw(c, B, S, T, i) {
    const lt = S.lt; drawCredits(c, B, lt);
    for (const b of B.list) if (b.k === 'name' || b.k === 'photo') { const e = env(lt, b.a, b.b, .8, .5); tx(c, b.t, b.x, b.y, { f: 'Noto Rashi Hebrew', size: b.k === 'photo' ? 24 : 30, color: GILT, alpha: e, sh: 'rgba(0,0,0,.95)', sb: 16 }); }
    const envf = b => { const ge = b.k === 'step' ? b.ge : b.b; return lt >= b.a ? 1 - sm(ge - .15, ge + .55, lt) : 0; };
    for (const G of lineList(B, lt, this.S, envf)) {
      const R = G.side === 'r', L = G.side === 'l', top = G.lines.some(l => l.b.top);
      const xr = R ? 1810 : L ? (G.x === 530 ? 900 : 1010) : null;
      let items = G.lines.map(l => ({ ...l, st: this.S(l.k) }));
      if (items.some(l => l.k === 'step')) { let n = 0; items = items.map(l => l.k === 'step' ? { ...l, s: 'אבג'[n++] + '. ' + l.s } : l); }
      const H = items.reduce((a, l) => a + l.st.h, 0); let y = (top ? 150 : G.side === 'c' ? B.zone.y : B.zone.y - 60) - H / 2;
      for (const l of items) {
        y += l.st.h; const b = l.b, p = sm(b.a, b.a + .4 + l.s.length * .045, lt);
        const yy = y - l.st.h / 2 - (1 - l.e) * 8;
        if (xr !== null) inkLine(c, l.s, xr, yy, l.st, p, l.e);
        else { const w = mw(c, l.s, l.st); inkLine(c, l.s, 960 + w / 2, yy, l.st, p, l.e); }
        if (l.k === 'big' || l.k === 'title') { const xx = xr ?? 960 + mw(c, l.s, l.st) / 2, fl = sm(b.a + .6, b.a + 1.8, lt) * l.e; if (fl > 0) { c.save(); c.globalAlpha *= l.e; c.strokeStyle = GILT; c.lineCap = 'round'; c.lineWidth = 2.2; c.beginPath(); const len = 220 * fl; c.moveTo(xx, yy + l.st.size * .62); c.quadraticCurveTo(xx - len * .5, yy + l.st.size * .62 + 10, xx - len, yy + l.st.size * .62); c.stroke(); c.restore(); } }
      }
    }
  },
  cap(c, T) { for (const k of CAP) { if (T < k.st - .1 || T > k.en + .3) continue; const a = sm(k.st - .1, k.st + .15, T) * (1 - sm(k.en + .05, k.en + .3, T)); const L = wrapT(c, k.t.replace(/\*/g, ''), { f: 'David Libre', w: 400, size: 36 }, 1500); L.forEach((s, j) => tx(c, s, 960, 1020 - (L.length - 1 - j) * 46, { f: 'David Libre', w: 400, size: 36, color: INK, alpha: a, sh: 'rgba(0,0,0,.95)', sb: 12, sy: 2 })); } }
};
// ---- V4: film-trailer titles (one phrase at a time, tracking + glint) ----
function glintText(c, s, x, y, o, g, alpha) {
  if (alpha <= 0) return; const w = mw(c, s, o);
  XO.clearRect(0, 0, 1920, 360); XO.save(); XO.font = `${o.w || 400} ${o.size}px ${o.f}`; XO.letterSpacing = (o.ls || 0) + 'px'; XO.direction = 'rtl'; XO.textAlign = 'center'; XO.textBaseline = 'middle';
  const gr = XO.createLinearGradient(0, 180 - o.size / 2, 0, 180 + o.size / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#c9d1dc'); XO.fillStyle = gr; XO.fillText(s, 960, 180);
  if (g > 0 && g < 1) { XO.globalCompositeOperation = 'source-atop'; const cx = lerp(960 + w / 2 + 160, 960 - w / 2 - 160, g); const gg = XO.createLinearGradient(cx - 120, 0, cx + 120, 0); gg.addColorStop(0, 'rgba(255,236,190,0)'); gg.addColorStop(.5, 'rgba(255,236,190,1)'); gg.addColorStop(1, 'rgba(255,236,190,0)'); XO.fillStyle = gg; XO.fillRect(0, 0, 1920, 360); }
  XO.restore();
  c.save(); c.globalAlpha *= alpha; if (o.blur > .3) c.filter = `blur(${o.blur.toFixed(1)}px)`; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 30; c.translate(x, y); c.scale(o.scale || 1, o.scale || 1); c.drawImage(OFF, -960, -180); c.restore();
}
STY[4] = {
  draw(c, B, S, T, i) {
    const lt = S.lt; drawCredits(c, B, lt);
    for (const b of B.list) if (b.k === 'name' || b.k === 'photo') { const e = env(lt, b.a, b.b, .8, .5); tx(c, b.t, b.x, b.y, { f: 'Rubik', w: 300, size: b.k === 'photo' ? 20 : 24, ls: 6, color: 'rgba(255,255,255,.85)', alpha: e, sh: 'rgba(0,0,0,.95)', sb: 14 }); }
    const MAIN = new Set(['title', 'quote', 'speech', 'line', 'step', 'pair']);
    const mains = B.list.filter(b => MAIN.has(b.k));
    for (const b0 of mains) {
      const nx = mains.find(m => m.a > b0.a && zoneX(B, m) === zoneX(B, b0) && !m.top === !b0.top && m.k !== 'pair'); const b = nx && b0.k !== 'pair' ? { ...b0, b: Math.min(b0.b, nx.a) } : b0;
      const x = zoneX(B, b), y = b.top ? 170 : b.k === 'pair' ? 520 : zoneSide(B, b) === 'l' ? 480 : B.zone.y;
      const ws = b.t.split(' '), n = ws.length > 3 ? Math.ceil(ws.length / 3) : 1, per = Math.ceil(ws.length / n), dur = (b.b - b.a) / n;
      for (let k = 0; k < n; k++) {
        const ca = b.a + k * dur, cb = k === n - 1 ? b.b : ca + dur, s = ws.slice(k * per, (k + 1) * per).join(' ');
        const e = env(lt, ca, cb, .5, .45); if (e <= 0) continue;
        const sz = b.big ? 170 : b.top ? 64 : b.k === 'pair' ? 76 : b.em ? 104 : 92;
        const o = { f: 'Bellefair', w: 400, size: sz, ls: lerp(36, b.big ? 16 : 8, ease(sm(ca, ca + 1.4, lt))), scale: 1 + (lt - ca) * .012, blur: sm(cb - .2, cb + .3, lt) * 8 };
        glintText(c, s, x, y, o, sm(ca + .25, ca + 1.35, lt), e);
        if (k === 0) { const kk = b.k === 'speech' ? b.who : b.k === 'pair' ? b.lab : null; if (kk) tx(c, kk, x, y - sz * .9, { f: 'Rubik', w: 300, size: 22, ls: 8, color: 'rgba(255,255,255,.75)', alpha: env(lt, b.a, b.b, .8, .4), sh: 'rgba(0,0,0,.9)', sb: 12 }); }
      }
    }
    for (const b of B.list) {
      if (b.k !== 'kicker' && b.k !== 'sub' && b.k !== 'note') continue; const e = env(lt, b.a, b.b, .9, .5); const x = zoneX(B, b), base = zoneSide(B, b) === 'l' ? 480 : B.zone.y;
      const bigOn = B.list.some(m => m.big && lt > m.a), off = b.k === 'kicker' ? -(bigOn ? 150 : 105) : b.k === 'sub' ? (bigOn ? 130 : 95) : 250;
      tx(c, b.t, x, (b.k === 'note' && B.zone.side === 'l' ? 520 : base) + off, { f: b.k === 'sub' ? 'Bellefair' : 'Rubik', w: b.k === 'sub' ? 400 : 300, size: b.k === 'sub' ? 46 : b.k === 'note' ? 20 : 22, ls: b.k === 'sub' ? 3 : 8, color: 'rgba(255,255,255,.82)', alpha: e, sh: 'rgba(0,0,0,.9)', sb: 14 });
    }
  },
  cap(c, T) { for (const k of CAP) { if (T < k.st - .1 || T > k.en + .3) continue; const a = sm(k.st - .1, k.st + .15, T) * (1 - sm(k.en + .05, k.en + .3, T)); const L = wrapT(c, k.t.replace(/\*/g, ''), { f: 'Rubik', w: 300, size: 28 }, 1400); L.forEach((s, j) => tx(c, s, 960, 1028 - (L.length - 1 - j) * 38, { f: 'Rubik', w: 300, size: 28, color: 'rgba(255,255,255,.88)', alpha: a, sh: 'rgba(0,0,0,.95)', sb: 10 })); } }
};
// ---- V5: narration-synced text column (karaoke) ----
const ACC = '#a9d3ef';
function wordTimes(s, a, b) { const ws = s.split(' '); const wt = ws.map(w => w.length + 1 + (/[,.?:!׳״]$/.test(w) ? 3 : 0)); const tot = wt.reduce((x, y) => x + y, 0); let acc = 0; return ws.map((w, k) => { const t0 = a + (b - a) * acc / tot; acc += wt[k]; return { w, t0, t1: a + (b - a) * acc / tot }; }); }
STY[5] = {
  draw(c, B, S, T, i) {
    const lt = S.lt, sc = TL.scenes[i]; drawCredits(c, B, lt);
    for (const b of B.list) if (b.k === 'name' || b.k === 'photo') { const e = env(lt, b.a, b.b, .6, .5); tx(c, b.t, b.x, b.y, { f: 'Rubik', w: 500, size: b.k === 'photo' ? 24 : 28, color: '#fff', alpha: e, sh: 'rgba(0,0,0,.95)', sb: 16 }); }
    const side = B.zone.side;
    const colW = side === 'c' ? 1500 : 780, xr = side === 'r' ? 1820 : side === 'l' ? 900 : 960 + colW / 2, y0 = side === 'c' ? 700 : 560;
    let j = -1; sc.sents.forEach((x, k) => { if (T >= x.start - .35) j = k; });
    const hdrs = B.list.filter(b => (b.k === 'title' || b.k === 'kicker') && lt >= b.a && lt <= b.b + .3); const hd = hdrs.at(-1);
    c.save(); const g = side === 'r' ? c.createLinearGradient(W, 0, W * .45, 0) : side === 'l' ? c.createLinearGradient(0, 0, W * .55, 0) : c.createLinearGradient(0, H, 0, H * .45); g.addColorStop(0, 'rgba(0,0,0,.66)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    if (hd) { const e = env(lt, hd.a, hd.b, .5, .4); c.save(); c.globalAlpha = e; c.fillStyle = ACC; c.fillRect(xr - 46, y0 - 104, 46, 3); c.restore(); tx(c, hd.t, xr - 62, y0 - 102, { f: 'Rubik', w: 700, size: 28, ls: 2, color: ACC, align: 'right', alpha: e, sh: 'rgba(0,0,0,.8)', sb: 12 }); }
    if (j < 0) return; const st = sc.sents[j], txt = SHOW[i][j].replace(/\*/g, ''), WT = wordTimes(txt, st.start, st.end);
    const a = sm(st.start - .35, st.start, T) * (1 - sm(st.end + .25, st.end + .6, T)) * (j < sc.sents.length - 1 ? 1 : 1); if (a <= 0) return;
    const o = { f: 'Rubik', w: 600, size: 50 }, sp = mw(c, ' ', o), lh = 70; const lines = [[]]; let lw = 0;
    for (const w of WT) { const ww = mw(c, w.w, o); if (lines.at(-1).length && lw + sp + ww > colW) { lines.push([]); lw = 0; } lw += (lines.at(-1).length ? sp : 0) + ww; lines.at(-1).push({ ...w, ww }); }
    lines.forEach((ln, li) => { let x = side === 'c' ? 960 + (ln.reduce((s, w) => s + w.ww, 0) + sp * (ln.length - 1)) / 2 : xr; const y = y0 + li * lh; for (const w of ln) { const on = sm(w.t0 - .05, w.t0 + .12, T), cur = on * (1 - sm(w.t1, w.t1 + .25, T)); tx(c, w.w, x, y - cur * 3, { ...o, align: 'right', color: `rgba(255,255,255,${.34 + .66 * on})`, alpha: a, sh: 'rgba(0,0,0,.85)', sb: 14 }); if (cur > .02) { c.save(); c.globalAlpha = a * cur; c.fillStyle = ACC; c.fillRect(x - w.ww, y + 32, w.ww, 3); c.restore(); } x -= w.ww + sp; } });
  },
  cap(c, T) { /* narration text is on screen in the column */ }
};

const USE = {
  title: [{ c: 'rays', off: 1, rate: .9, at: 0 }],
  prison: [{ c: 'dust', off: 0, rate: .7, at: 0 }],
  maggid: [{ c: 'dust', off: 6, rate: .6, at: 0 }],
  mashal: [{ c: 'drop', off: 1.5, rate: .75, at: S => S.st[2] - 1.5 }],
  question: [{ c: 'candle', off: 2, rate: 1, at: 0 }],
  basis: [{ c: 'dust', off: 3, rate: .6, at: 0 }],
  rambam: [{ c: 'dust', off: 12, rate: .6, at: 0 }, { c: 'searays', off: .3, rate: .85, at: S => S.st[1] - 1.6 }],
  reasons: [{ c: 'candle', off: 30, rate: 1, at: S => S.st[1] - .5 }, { c: 'sunrise', off: 4, rate: 1.1, at: S => S.st[2] - .5 }],
  ways: [{ c: 'drop', off: 9, rate: .7, at: S => S.st[1] - .5 }, { c: 'river', off: 0, rate: .75, at: S => S.st[2] - .5 }],
  answer: [{ c: 'drop', off: 20, rate: .6, at: S => S.st[1] - 1 }, { c: 'dust', off: 16, rate: .7, at: S => S.st[4] - 1 }],
  practical: [{ c: 'stream', off: 0, rate: .8, at: S => S.st[3] - 1.5 }],
  finale: [{ c: 'dawn', off: 1, rate: 1.15, at: 0 }],
};
function vtime(u, S, v) { const at = typeof u.at === 'function' ? u.at(S) : u.at; let t = u.off + Math.max(0, S.lt - at) * u.rate; const D = (v.duration || 10) - .06; if (t > D) { const m = t % (2 * D); t = m > D ? 2 * D - m : m; } return Math.max(0, Math.floor(t * 30) / 30 + 1 / 60); }
function seekTo(v, t) { return new Promise(r => { if (Math.abs(v.currentTime - t) < .004 && v.readyState >= 2) return r(); const done = () => { v.removeEventListener('seeked', done); r(); }; v.addEventListener('seeked', done); v.currentTime = t; }); }
// ---------- frame ----------
const L = mk(W, H, () => { }), XL = L.getContext('2d');
function S_of(i, T) {
  const s = TL.scenes[i], lt = T - s.start, st = s.sents.map(x => x.start - s.start);
  return { i, lt, st, dur: s.end - s.start, A: (j, o = 0, d = .6) => sm(st[j] + o, st[j] + o + d, lt), E: (j, o = 0) => lt - st[j] - o };
}
function drawScene(c, i, T) { c.save(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.shadowBlur = 0; c.direction = 'rtl'; c.textBaseline = 'middle'; CUR = i; const S = S_of(i, T); FN[i](c, T, S); const B = beats(i, S); if (B) { FORCE = true; c.save(); STY[STYLE].draw(c, B, S, T, i); c.restore(); FORCE = false; } CUR = -1; c.restore(); }
function seeksFor(k, T) { const S = S_of(k, T); return (USE[TL.scenes[k].id] || []).map(u => { const v = VEL[u.c + (k % 2)]; return seekTo(v, vtime(u, S, v)); }); }
const CAP = []; TL.scenes.forEach((s, i) => { if (s.id === 'title' || s.id === 'finale') return; s.sents.forEach((x, j) => CAP.push({ st: x.start, en: x.end, t: SHOW[i][j] })); });
function captions(c, T) {
  for (const k of CAP) {
    if (T < k.st - .1 || T > k.en + .3) continue; const a = sm(k.st - .1, k.st + .15, T) * (1 - sm(k.en + .05, k.en + .3, T));
    c.save(); c.globalAlpha = a; const g = c.createLinearGradient(0, 905, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.4, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,.75)'); c.fillStyle = g; c.fillRect(0, 905, W, H - 905);
    rich(c, k.t, 960, 1002, { size: 36, weight: 500, color: '#ffffff', maxW: 1640, lh: 48 }); c.restore();
  }
}
const XF = .5;
window.renderAt = async T => {
  const N = TL.scenes.length; let i = TL.scenes.findIndex(s => T < s.end); if (i < 0) i = N - 1;
  const s = TL.scenes[i];
  const need = [i]; if (i + 1 < N && T > s.end - XF) need.push(i + 1); if (i > 0 && T < s.start + XF) need.push(i - 1);
  await Promise.all(need.flatMap(k => seeksFor(k, T)));
  drawScene(X, i, T);
  if (i + 1 < N && T > s.end - XF) { drawScene(XL, i + 1, T); X.globalAlpha = sm(s.end - XF, s.end + XF, T); X.drawImage(L, 0, 0); X.globalAlpha = 1; }
  if (i > 0 && T < s.start + XF) { drawScene(XL, i - 1, T); X.globalAlpha = 1 - sm(s.start - XF, s.start + XF, T); X.drawImage(L, 0, 0); X.globalAlpha = 1; }
  STY[STYLE].cap(X, T);
  for (let k = 0; k < N - 1; k++) {
    const d = (T - TL.scenes[k].end) / .45, a = Math.exp(-d * d) * .34; if (a < .01) continue;
    X.save(); X.globalCompositeOperation = 'lighter'; const x = lerp(-300, W + 300, sm(-2, 2, d)); const g = X.createRadialGradient(x, H * .4, 0, x, H * .4, 1000); g.addColorStop(0, `rgba(255,200,120,${a})`); g.addColorStop(1, 'rgba(255,120,40,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore();
  }
  X.drawImage(VIG, 0, 0);
  X.save(); X.globalAlpha = .08; X.globalCompositeOperation = 'overlay'; X.drawImage(GR[Math.floor(T * 24) % 4], 0, 0, W, H); X.restore();
  const f = sm(0, .8, T) * (1 - sm(TL.total - 1.4, TL.total, T)); if (f < 1) { X.fillStyle = `rgba(0,0,0,${1 - f})`; X.fillRect(0, 0, W, H); }
};
window.grab = q => cv.toDataURL('image/jpeg', q);
window.TOTAL = TL.total;
await renderAt(0); window.READY = true;
