'use strict';
// Janas: tutto il disegno è procedurale (Canvas 2D), nessuna immagine esterna.
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k);
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

// Quattro ore del giorno: ogni campana restituisce luce e colore
const PAL = [
  { top: '#17143a', mid: '#4b3468', low: '#b8596c', haze: '#a4566f', dark: '#1d1738', sun: '#ffb08a', cloud: '#a9657f' },
  { top: '#232a63', mid: '#8b4a80', low: '#ff8f63', haze: '#d8706a', dark: '#2b1d48', sun: '#ffd09a', cloud: '#e58a7c' },
  { top: '#24608c', mid: '#c98a86', low: '#ffc078', haze: '#eca073', dark: '#3a2a55', sun: '#ffe6b0', cloud: '#ffc59a' },
  { top: '#1c7da0', mid: '#8cc4bd', low: '#ffdf9e', haze: '#f3c088', dark: '#3b3f6b', sun: '#fff4d0', cloud: '#ffe2bd' },
  { top: '#2797c4', mid: '#b9e2d8', low: '#fff0c2', haze: '#ffdca6', dark: '#40568a', sun: '#ffffff', cloud: '#fff3dc' },
].map(p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, hex(v)])));
// La notte dei fuochi: inverno blu, poi l'alba quando la pira si accende
const PAL2 = [
  { top: '#060a1c', mid: '#142247', low: '#3d5080', haze: '#2f4470', dark: '#0a1024', sun: '#e6edff', cloud: '#3f5484' },
  { top: '#1a2350', mid: '#6a4a78', low: '#ff9c5c', haze: '#b86a68', dark: '#1d1a3c', sun: '#fff0cf', cloud: '#cf8a7e' },
].map(p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, hex(v)])));
const palZone = k => { const o = {}; for (const n in PAL2[0]) o[n] = mix(PAL2[0][n], PAL2[1][n], k); return o; };
const palAt = s => { const i = clamp(Math.floor(s), 0, 3), k = clamp(s - i, 0, 1), o = {}; for (const n in PAL[0]) o[n] = mix(PAL[i][n], PAL[i + 1][n], k); return o; };

const glowCache = {};
function glow(col) {
  return glowCache[col] ||= (() => {
    const c = mkCanvas(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64), r = hex(col);
    g.addColorStop(0, css(r, 1)); g.addColorStop(.25, css(r, .45)); g.addColorStop(.6, css(r, .1)); g.addColorStop(1, css(r, 0));
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c;
  })();
}
function drawGlow(c, x, y, r, col, a) { if (a <= 0) return; c.globalAlpha = Math.min(1, a); c.drawImage(glow(col), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }

function bellPath(p, x, y, s) {            // y = punto di sospensione, s = altezza
  p.moveTo(x - s * .1, y); p.lineTo(x + s * .1, y); p.lineTo(x + s * .1, y + s * .1);
  p.bezierCurveTo(x + s * .42, y + s * .14, x + s * .3, y + s * .62, x + s * .5, y + s * .94); p.lineTo(x + s * .5, y + s);
  p.lineTo(x - s * .5, y + s); p.lineTo(x - s * .5, y + s * .94);
  p.bezierCurveTo(x - s * .3, y + s * .62, x - s * .42, y + s * .14, x - s * .1, y + s * .1); p.closePath();
}

// ---------- sfondi in parallasse ----------
const PERIOD = 2600;
const layers = (() => {
  const mk = (seed, base, amp, rough, deco) => {
    const r = rng(seed), p = new Path2D(), holes = new Path2D(), ph = [r() * 9, r() * 9, r() * 9];
    const hAt = x => { const u = x / PERIOD * TAU; return base - amp * (.5 + .3 * Math.sin(u * 2 + ph[0]) + .22 * Math.sin(u * 5 + ph[1]) + .12 * Math.sin(u * 11 + ph[2])) ; };
    p.moveTo(0, 2400);
    for (let x = 0; x <= PERIOD; x += rough) {
      const w = x === 0 || x === PERIOD ? 0 : (hash(x, seed) - .5) * amp * .22;
      p.lineTo(x, hAt(x) + w);
    }
    p.lineTo(PERIOD, 2400); p.closePath(); deco?.(p, holes, hAt, r);
    return { p, holes };
  };
  // il castello sul colle: cortina merlata e torri
  const rocca = (p, x, y, s) => { const wall = (a, b, h) => { p.rect(x + a * s, y - h * s, (b - a) * s, h * s + 60); for (let q = a; q < b - .03; q += .14) p.rect(x + q * s, y - (h + .08) * s, .08 * s, .1 * s); }; wall(-1.5, 1.5, .4); wall(-1.62, -1.26, .72); wall(1.26, 1.62, .66); wall(-.2, .24, 1.25); };
  const pine = (p, x, y, s, lean) => {
    p.moveTo(x - s * .05, y + 8); p.quadraticCurveTo(x, y - s * .5, x + lean * s * .5, y - s); p.lineTo(x + lean * s * .5 + 3, y - s); p.quadraticCurveTo(x + s * .07, y - s * .4, x + s * .06, y + 8); p.closePath();
    const X = x + lean * s * .5; for (const [d, h, w] of [[-.3, .02, .2], [-.12, -.05, .24], [.08, -.07, .25], [.28, -.01, .21]]) { p.moveTo(X + (d + w) * s, y - s * (1 - h)); p.ellipse(X + d * s, y - s * (1 - h), w * s, s * .1, 0, 0, TAU); }
  };
  const arch = (h, p, x, y, w, ht) => {
    h.moveTo(x - w * .54, y + 260); h.lineTo(x - w * .5, y - ht * .94); h.quadraticCurveTo(x - w * .48, y - ht * 1.04, x - w * .34, y - ht * 1.04); h.quadraticCurveTo(x - w * .24, y - ht * 1.04 - w * .22, x, y - ht * 1.04 - w * .24);
    h.quadraticCurveTo(x + w * .24, y - ht * 1.04 - w * .22, x + w * .34, y - ht * 1.04); h.quadraticCurveTo(x + w * .48, y - ht * 1.04, x + w * .5, y - ht * .94); h.lineTo(x + w * .54, y + 260); h.closePath();
    h.moveTo(x - w * .36, y + 260); h.lineTo(x - w * .36, y - ht * .62); h.quadraticCurveTo(x - w * .34, y - ht * .9, x, y - ht * .92); h.quadraticCurveTo(x + w * .34, y - ht * .9, x + w * .36, y - ht * .62); h.lineTo(x + w * .36, y + 260); h.closePath();
    p.rect(x - 2, y - ht * .93, 4, ht * .16); bellPath(p, x, y - ht * .8, w * .42);
  };
  // nuraghe: torre tronco-conica di grandi pietre con una torre più piccola accanto
  const nuraghe = (p, x, y, s) => { for (const [dx, k] of [[0, 1], [-.62, .55], [.6, .48]]) { const X = x + dx * s, h = s * 1.05 * k, w = s * .46 * (.5 + k * .5); p.moveTo(X - w, y + 30); p.lineTo(X - w * .68, y - h); p.lineTo(X - w * .78, y - h - s * .07); p.lineTo(X + w * .78, y - h - s * .07); p.lineTo(X + w * .68, y - h); p.lineTo(X + w, y + 30); p.closePath(); } };
  const casa = (p, x, y, w, h) => { p.moveTo(x, y + 40); p.lineTo(x, y - h); p.lineTo(x + w * .5, y - h - w * .24); p.lineTo(x + w, y - h); p.lineTo(x + w, y + 40); p.closePath(); p.rect(x + w * .72, y - h - w * .3, w * .1, w * .28); };
  const notte = [
    { par: .05, k: .3, ...mk(51, 500, 360, 58) },
    { par: .1, k: .48, ...mk(57, 580, 260, 44, (p, h, f) => { for (const x of [360, 1420, 2200]) nuraghe(p, x, f(x) + 14, 84); }) },
    { par: .19, k: .68, ...mk(63, 690, 200, 34, (p, h, f, r) => { nuraghe(p, 760, f(760) + 20, 210); for (let i = 0; i < 9; i++) { const x = 1500 + i * 74; casa(p, x, f(x) + 14, 62 + r() * 26, 44 + r() * 46); } }) },
    { par: .34, k: .9, ...mk(71, 780, 170, 30, (p, h, f, r) => { for (let i = 0; i < 12; i++) { const x = 130 + i * 205 + r() * 60, s = 90 + r() * 80, y = f(x) + 8; p.rect(x - s * .04, y - s * .6, s * .08, s * .7); for (let q = 0; q < 5; q++) { const X = x + (q - 2) * s * .19, Y = y - s * (.68 + .16 * Math.sin(q * 2)); p.moveTo(X + s * .2, Y); p.arc(X, Y, s * .2, 0, TAU); } } }) },
  ];
  const valle = [
    { par: .05, k: .2, ...mk(3, 470, 330, 52) },
    { par: .1, k: .36, ...mk(11, 560, 270, 40, (p, h, f, r) => { for (const x of [420, 1240, 2050]) x === 1240 ? rocca(p, x, f(x) + 14, 84) : nuraghe(p, x, f(x) + 14, 92); }) },
    { par: .19, k: .54, ...mk(23, 690, 210, 34, (p, h, f, r) => { arch(h, p, 700, f(700), 250, 330); arch(h, p, 1840, f(1840), 330, 440); for (let i = 0; i < 8; i++) { const x = 1010 + i * 66; casa(p, x, f(x) + 14, 56 + r() * 20, 64 + r() * 60); } }) },
    { par: .34, k: .78, ...mk(37, 770, 190, 30, (p, h, f, r) => { for (let i = 0; i < 13; i++) { const x = 120 + i * 190 + r() * 70; pine(p, x, f(x) + 8, 110 + r() * 110, .5 + r() * .7); } }) },
  ];
  return { valle, notte };
})();
const puff = (() => {                      // una nuvola morbida, bianca: la si tinge disegnandola
  const c = mkCanvas(512, 200), x = c.getContext('2d'), r = rng(5);
  for (let i = 0; i < 46; i++) { const u = r(), px = 60 + u * 392, h = Math.sin(u * Math.PI), rad = 18 + r() * 46 * h, py = 150 - r() * 78 * h, g = x.createRadialGradient(px, py - rad * .2, 0, px, py, rad); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
  return c;
})();
let tinted = null, tintKey = '';
function cloudSprite(col) {
  const k = col.map(v => v >> 2).join(); if (k === tintKey) return tinted;
  tinted ||= mkCanvas(512, 200); const x = tinted.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(puff, 0, 0);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = css(col); x.fillRect(0, 0, 512, 200); tintKey = k; return tinted;
}
const stars = Array.from({ length: 130 }, (_, i) => [hash(i, 1), hash(i, 2) * .6, .5 + hash(i, 3) * 1.4, hash(i, 4) * 9]);

function drawSky(c, W, H, cam, P, stage, t, night) {
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, css(P.top)); g.addColorStop(.5, css(P.mid)); g.addColorStop(.86, css(P.low)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const sa = night ? 1 - stage * .12 : clamp(1.3 - stage * .7, 0, 1);
  if (sa) { c.fillStyle = '#fff'; for (const s of stars) { c.globalAlpha = sa * (.35 + .3 * Math.sin(t * 1.3 + s[3])); c.fillRect(s[0] * W, s[1] * H, s[2], s[2]); } c.globalAlpha = 1; }
  // il sole sorge a ogni campana
  const sx = W * .64 - cam.x * .012, sy = H * (.74 - stage * .135) - (cam.y - 1500) * .02, sr = H * (night ? .055 : .085);
  c.globalCompositeOperation = 'lighter'; drawGlow(c, sx, sy, H * .95, night && stage < 3 ? '#5f7fe0' : '#ff9a5c', .5 - stage * .09); drawGlow(c, sx, sy, H * .36, night && stage < 3 ? '#a9c0ff' : '#ffd9a0', .55 - stage * .08); c.globalCompositeOperation = 'source-over';
  c.fillStyle = css(P.sun); c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill();
  const cl = cloudSprite(P.cloud);
  (night ? layers.notte : layers.valle).forEach((L, i) => {
    const oy = H * .5 - 370 - (cam.y - 1500) * L.par * .55 + 60, ox = -((cam.x * L.par + i * 700) % PERIOD);
    const col = mix(P.haze, P.dark, L.k), low = mix(P.haze, P.dark, L.k * .3);
    g = c.createLinearGradient(0, 260 + i * 90, 0, 760 + i * 110); g.addColorStop(0, css(col)); g.addColorStop(1, css(low)); c.fillStyle = g;
    for (let x = ox; x < W; x += PERIOD) { c.save(); c.translate(x, oy); c.fill(L.p); c.fill(L.holes, 'evenodd'); c.restore(); }
    // banchi di nebbia tra un piano e l'altro
    for (let n = 0; n < 5; n++) {
      const w = 700 + n * 130, span = W + w * 2, x = ((n * 637 + i * 311 + t * (5 + i * 4) - cam.x * L.par * 1.15) % span + span) % span - w;
      c.globalAlpha = .34 - i * .03; c.drawImage(cl, x, oy + 480 + i * 95 + hash(n, i) * 90, w, 190);
    }
    c.globalAlpha = 1;
  });
  // raggi
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 15; i++) {          // ogni raggio è fatto di tre ventagli sovrapposti, così i bordi sfumano
    const q = Math.floor(i / 3), a = 1.75 + q * .34 + Math.sin(t * .07 + q) * .05, al = .012 + .007 * Math.sin(t * .3 + q * 2), L = H * 1.5, w = (.03 + hash(q, 4) * .05) * (1 + i % 3);
    g = c.createRadialGradient(sx, sy, sr, sx, sy, L); g.addColorStop(0, css(P.sun, al * 2.2)); g.addColorStop(1, css(P.sun, 0)); c.fillStyle = g;
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a - w) * L, sy + Math.sin(a - w) * L); c.lineTo(sx + Math.cos(a + w) * L, sy + Math.sin(a + w) * L); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
}
function drawSea(c, W, H, cam, P, t) {      // coordinate schermo
  const y = SEA - cam.y; if (y > H + 260) return;
  const cl = cloudSprite(mix(P.cloud, [255, 255, 255], .18));
  for (let r = 0; r < 3; r++) for (let n = 0; n < 7; n++) {
    const w = 520 + r * 160, span = W + w * 2, x = ((n * 331 + r * 173 + t * (9 + r * 8) - cam.x * (1 + r * .12)) % span + span) % span - w;
    c.globalAlpha = .75; c.drawImage(cl, x, y - 110 + r * 60 + Math.sin(t * .5 + n + r) * 8, w, 210 + r * 30);
  }
  c.globalAlpha = 1; const g = c.createLinearGradient(0, y, 0, y + 170); g.addColorStop(0, css(P.cloud, 0)); g.addColorStop(1, css(P.cloud, 1)); c.fillStyle = g; c.fillRect(0, y, W, Math.max(0, H - y));
}

// ---------- terreno: contorno della griglia, arrotondato e irregolare ----------
const solidT = (i, j) => i < 0 || i >= GW || j >= GH || j < -29 ? true : j < 0 ? LV.g[i] === 1 : LV.g[j * GW + i] === 1;
let terrain, blades, flowers, woodTrees = []; const lands = new Map();
const makeTerrain = () => {
  const next = new Map(), key = (x, y) => (y + 40) * 1000 + x, add = (a, b, c, d) => { const k = key(a, b); (next.get(k) || next.set(k, []).get(k)).push([c, d]); };
  for (let j = -30; j <= GH; j++) for (let i = -1; i <= GW; i++) {
    if (!solidT(i, j)) continue;
    if (!solidT(i, j - 1)) add(i, j, i + 1, j);
    if (!solidT(i + 1, j)) add(i + 1, j, i + 1, j + 1);
    if (!solidT(i, j + 1)) add(i + 1, j + 1, i, j + 1);
    if (!solidT(i - 1, j)) add(i, j + 1, i, j);
  }
  const path = new Path2D(), tops = new Path2D();
  // Fuori dalla griglia tutto è pieno: gli anelli delimitano il vuoto, quindi si riempie con evenodd su un rettangolo esterno.
  path.rect(-400, -30 * T - 400, GW * T + 800, (GH + 30) * T + 800);
  for (const [k, l] of next) while (l.length) {
    const loop = []; let x = k % 1000, y = Math.floor(k / 1000) - 40, px = 0, py = 0;
    for (;;) {
      const o = next.get(key(x, y)); if (!o || !o.length) break;
      let n = 0; if (o.length > 1) n = o.findIndex(e => (e[0] - x) * py - (e[1] - y) * px !== 0 && (px * (e[1] - y) - py * (e[0] - x)) > 0); if (n < 0) n = 0;
      const e = o.splice(n, 1)[0]; loop.push([x, y, e[0], e[1]]); px = e[0] - x; py = e[1] - y; x = e[0]; y = e[1];
    }
    const pts = [];
    loop.forEach(([a, b, c, d], q) => {
      const pr = loop[(q + loop.length - 1) % loop.length], nx = loop[(q + 1) % loop.length], hz = b === d, top = hz && c > a;
      const cs = pr[1] === pr[3] !== hz, ce = nx[1] === nx[3] !== hz;
      for (const u of [.14, .5, .86]) {
        if (cs && u === .5 && ce) continue;
        const X = lerp(a, c, u) * T, Y = lerp(b, d, u) * T, n = (hash(X, Y) - .5);
        pts.push(top ? [X, Y + n * 3] : hz ? [X, Y + n * 16 - 3] : [X + n * 9 + (d > b ? -2 : 2), Y]);
      }
      if (top) { tops.moveTo(a * T, b * T + 2); tops.lineTo(c * T, d * T + 2); }
    });
    if (pts.length < 3) continue;
    const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], s = m(pts[pts.length - 1], pts[0]); path.moveTo(...s);
    pts.forEach((p, i) => { const e = m(p, pts[(i + 1) % pts.length]); path.quadraticCurveTo(p[0], p[1], e[0], e[1]); }); path.closePath();
  }
  return { path, tops };
};

// erba e campanule sulle superfici
const makeGrass = () => {
 const blades = [], flowers = [];
 for (let i = 2; i < GW - 2; i++) for (let j = 1; j < GH; j++) {
  if (!solidT(i, j) || solidT(i, j - 1)) continue;
  const y = j * T, cave = !LV.n && i >= 154 && i < 196 && j > 24, x0 = i * T;
  if (LV.tower || LV.spikes.some(s => x0 >= s.x - 2 && x0 < s.x + s.w && Math.abs(y - s.y) < 5) || LV.ice.some(s => x0 >= s.x - 2 && x0 < s.x + s.w && Math.abs(y - s.y) < 5)) continue;
  for (let n = 0; n < 7; n++) { const h = hash(x0 + n, y); blades.push({ x: x0 + n * 6 + h * 5, y: y + 4, h: ((cave ? 6 : 10) + hash(n, x0) * (cave ? 8 : 17)) * (LV.k === 4 ? .55 : 1), k: Math.floor(hash(x0, n + 3) * 3) + (LV.n ? 6 + 3 * LV.k : x0 >= WX[1] * T ? 6 + 3 * WX.findLastIndex(q => x0 >= q * T) : x0 >= ZX ? 6 : cave ? 3 : 0), b: 0 }); }
  if (hash(i * 3.3, j) < (cave ? .3 : .38)) flowers.push({ x: x0 + 8 + hash(i, 8) * 24, y: y + 2, h: 20 + hash(i, 9) * 22, o: 0, on: false, c: Math.floor(hash(i, 5) * 3), s: hash(i, 6) * 9 });
}
blades.sort((a, b) => a.x - b.x); flowers.sort((a, b) => a.x - b.x); return { blades, flowers };
};
const GRASS = ['#7d2f45', '#b5483f', '#e07a45', '#2d6b70', '#3f8f86', '#6cc0a4', '#3e5078', '#7f97bf', '#d5e3f5', ...WOODS.slice(1).flatMap(w => w.grass)], PETAL = ['#fff1d6', '#ffc46b', '#9fe6de'];

const trees = [[7, 40, 230, 1], [35.2, 36, 170, -1], [47, 36, 120, 1], [66.5, 34, 150, -1], [79, 22, 210, 1], [119, 20, 190, 1], [143, 10, 200, 1], [151.6, 10, 130, 1], [205.5, 28, 150, -1], [231.6, 28, 170, 1], [242.4, 19, 100, 1], [268, 28, 170, -1], [304.6, 6, 150, 1], [319, 6, 200, -1], [333, 30, 180, 1], [353.5, 30, 150, -1], [383, 30, 130, 1], [410, 30, 190, -1], [426, 30, 150, 1], [445, 30, 190, -1]];
const lanterns = [[13.6, 40], [32, 36], [44, 36], [76.5, 22], [100, 21], [117, 20], [145, 10], [158, 30], [182, 30], [196.6, 28], [227.4, 28], [239, 19], [266.6, 28], [277, 28], [306.4, 6], [317, 6]];
function drawTree(x, X, Y, s, dir) {
  const r = rng(X | 0); x.save(); x.translate(X, Y); x.scale(dir, 1); x.lineCap = 'round'; x.strokeStyle = land ? WOODS[land].bark[0] : '#2a1a33';
  const leaf = [];
  const br = (a, b, ang, len, w, d) => {
    const mx = a + Math.cos(ang + .25) * len * .5, my = b + Math.sin(ang + .25) * len * .5, ex = a + Math.cos(ang) * len, ey = b + Math.sin(ang) * len;
    x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(mx, my, ex, ey); x.stroke();
    if (d < 1) { leaf.push([ex, ey]); return; }
    br(ex, ey, ang + .3 + r() * .35, len * .74, w * .62, d - 1); br(ex, ey, ang - .35 - r() * .35, len * .7, w * .6, d - 1); if (r() < .4) leaf.push([ex, ey]);
  };
  br(0, 6, -1.32, s * .36, s * .075, 3);
  for (const [a, b] of leaf) for (let i = 0; i < 26; i++) { const u = r() * TAU, q = Math.sqrt(r()) * s * .15, px = a + Math.cos(u) * q * 1.5, py = b + Math.sin(u) * q * .75; x.fillStyle = (land ? WOODS[land].leaf : X >= ZX ? ['#33456b', '#5b7397', '#9fb6d2', '#e9f1fa'] : ['#34405a', '#5a7560', '#97a25e', '#ecc672'])[Math.min(3, Math.floor(r() * 2.6 + (py < b - q * .2 ? 1 : 0)))]; x.beginPath(); x.ellipse(px, py, 3 + r() * 5, 2 + r() * 3, r() * 3, 0, TAU); x.fill(); }
  x.restore();
}
function villa(x, X, Y, h) {                 // una casa di Mamoiada al posto di un albero
  const V = WOODS[4], r = rng(X | 0), l = [], q = Math.min(150, h * .8); x.save(); x.translate(0, 0); casa(x, r, X, Y + 6, q * 1.05, q * .72, { wall: mix(hex(V.bark[1]), hex(V.soil[0]), .4), dark: hex(V.bark[0]), snow: hex(V.moss[2]) }, l); x.globalCompositeOperation = 'lighter'; for (const [, b, z] of l.map((o, i) => [0, o[1], o[2]])) drawGlow(x, X, b, z * 7, '#ff9a4a', .16); x.restore();
}
function drawFrame(x, b) {                 // il campanile a vela che regge una campana: conci di trachite e tegole
  const s = b.size, w = 92 * s, h = 214 * s, X = b.x, Y = b.y, q = 19 * s, R = rng(X | 0), body = new Path2D();
  body.moveTo(X - w - q * 1.25, Y + 6); body.lineTo(X - w - q, Y - h); body.quadraticCurveTo(X - w * .98, Y - h - 30 * s, X - w * .66, Y - h - 30 * s); body.quadraticCurveTo(X - w * .5, Y - h - 88 * s, X, Y - h - 92 * s); body.quadraticCurveTo(X + w * .5, Y - h - 88 * s, X + w * .66, Y - h - 30 * s); body.quadraticCurveTo(X + w * .98, Y - h - 30 * s, X + w + q, Y - h); body.lineTo(X + w + q * 1.25, Y + 6);
  body.lineTo(X + w - q, Y + 6); body.lineTo(X + w - q, Y - h * .84); body.quadraticCurveTo(X + w * .66, Y - h - 14 * s, X, Y - h - 16 * s); body.quadraticCurveTo(X - w * .66, Y - h - 14 * s, X - w + q, Y - h * .84); body.lineTo(X - w + q, Y + 6); body.closePath();
  const g = x.createLinearGradient(X - w - q, 0, X + w + q, 0); g.addColorStop(0, '#8a4a4c'); g.addColorStop(.4, '#c98672'); g.addColorStop(1, '#4f2c46'); x.fillStyle = g; x.fill(body); x.save(); x.clip(body);
  for (let y = Y - h - 100 * s, n = 0; y < Y + 6; y += 17 * s, n++) for (let a = X - w - q * 1.4 + (n % 2) * 13 * s; a < X + w + q * 1.4; a += (24 + R() * 14) * s) { x.fillStyle = R() < .5 ? 'rgba(60,26,54,.2)' : 'rgba(255,214,180,.16)'; x.fillRect(a, y, (20 + R() * 10) * s, 14 * s); } x.restore(); x.strokeStyle = 'rgba(48,22,48,.65)'; x.lineWidth = 2.5; x.stroke(body);
  x.fillStyle = '#c65f45'; for (const d of [-1, 1]) { x.fillRect(X + d * w - q * 1.5, Y - h * .86, q * 3, 9 * s); x.fillRect(X + d * (w + 1) - q * 1.6, Y - 9 * s, q * 3.2, 14 * s); } x.fillStyle = '#4a2340'; x.fillRect(X - w, Y - h * .9, w * 2, 11 * s); x.fillStyle = '#c65f45'; x.fillRect(X - 2.5 * s, Y - h - 120 * s, 5 * s, 30 * s); x.fillRect(X - 10 * s, Y - h - 112 * s, 20 * s, 5 * s);
}
function drawLantern(x, X, Y) {            // edicola di pietra col lume, sotto un tettuccio di coppi
  x.fillStyle = '#6a3f4a'; x.fillRect(X - 7, Y - 34, 14, 38); x.fillRect(X - 13, Y - 6, 26, 10); x.fillRect(X - 14, Y - 56, 28, 23); x.fillStyle = '#c65f45'; x.beginPath(); x.moveTo(X - 21, Y - 54); x.lineTo(X, Y - 70); x.lineTo(X + 21, Y - 54); x.fill();
  x.fillStyle = '#ffd38a'; x.beginPath(); x.moveTo(X - 8, Y - 35); x.lineTo(X - 8, Y - 45); x.arc(X, Y - 45, 8, Math.PI, 0); x.lineTo(X + 8, Y - 35); x.fill();
}

function drawNuraghe(x, X, Y, h) {        // filari di blocchi di basalto con la neve sulle sporgenze
  const rows = Math.round(h / 24), R = rng(X | 0);
  for (let i = 0; i < rows; i++) { const w = h * (.44 - .15 * i / rows) + (i > rows - 3 ? 12 : 0), y = Y + 8 - (i + 1) * 24; let a = -w; while (a < w) { const q = Math.min(26 + R() * 34, w - a), l = 1 - Math.abs(a + q / 2) / w * .7, v = .75 + R() * .3; x.fillStyle = css([46 * l * v + 12, 58 * l * v + 16, 92 * l * v + 24]); x.fillRect(X + a, y, q - 2, 22.5); if (R() < .16 || i > rows - 2) { x.fillStyle = 'rgba(225,238,255,.8)'; x.fillRect(X + a, y - 1, q - 2, 4); } a += q; } }
  x.fillStyle = '#060a18'; x.beginPath(); x.moveTo(X - 24, Y + 6); x.lineTo(X - 19, Y - 56); x.lineTo(X + 19, Y - 56); x.lineTo(X + 24, Y + 6); x.fill(); x.fillStyle = '#4a5a86'; x.fillRect(X - 32, Y - 68, 64, 14); x.fillStyle = '#060a18'; x.fillRect(X - 8, Y - h * .62, 16, 24);
}
const CH = 760, chunks = new Map(); let land = 0;   // 0 valle e notte, 1-3 boschi
let landOf = null;
function setLand(k) {                      // prepara la terra del livello caricato in LV
  if (landOf === LV && land === k) return; landOf = LV; land = k; chunks.clear(); setMood(k, LV.mood || 0); if (k) freeWoods(k);
  let q = lands.get(LV); if (!q) { q = { terrain: makeTerrain(), ...makeGrass(), woodTrees: LV.n ? levelTrees() : [] }; for (const o of lands.keys()) if (o !== MAIN) lands.delete(o); lands.set(LV, q); }
  ({ terrain, blades, flowers, woodTrees } = q);
}
let chunkScale = 1;
function bakeChunk(cx, cy) {
  const cv = mkCanvas(CH * chunkScale, CH * chunkScale), x = cv.getContext('2d'), X0 = cx * CH, Y0 = cy * CH;
  x.scale(chunkScale, chunkScale); x.translate(-X0, -Y0); const near = (a, b, m = 620) => a > X0 - m && a < X0 + CH + m && b > Y0 - m && b < Y0 + CH + m;
  // parete di fondo della gola
  if (!land) { const wx = 153 * T, ww = 43 * T, wy = 20 * T + 80, wh = 36 * T;
  if (X0 < wx + ww && X0 + CH > wx && Y0 < wy + wh && Y0 + CH > wy) {
    const g = x.createLinearGradient(wx, 0, wx + ww, 0); g.addColorStop(0, 'rgba(38,24,56,0)'); g.addColorStop(.16, 'rgba(34,22,54,.96)'); g.addColorStop(.88, 'rgba(34,22,54,.96)'); g.addColorStop(1, 'rgba(38,24,56,0)'); x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
    for (let i = 0; i < 60; i++) { const px = wx + 300 + hash(i, 1) * (ww - 520), py = wy + hash(i, 2) * 12 * T; x.fillStyle = `rgba(${hash(i, 4) < .5 ? '92,60,110' : '14,10,30'},.28)`; x.beginPath(); x.ellipse(px, py, 40 + hash(i, 3) * 90, 14 + hash(i, 5) * 40, hash(i, 6) - .5, 0, TAU); x.fill(); }
  } }
  if (!land && X0 + CH > ZX) for (const [a, b, h] of [[343, 30, 300], [440.5, 30, 380]]) if (near(a * T, (b + OY) * T, 900)) drawNuraghe(x, a * T, (b + OY) * T, h);
  if (LV.n) { for (const [a, b, h, d] of woodTrees) if (near(a, b)) land === 4 && hash(a, 6) < .42 && h > 130 ? villa(x, a, b, h) : land === 5 ? hash(a, 6) < .4 && h > 120 ? casaBosa(x, a, b, h) : pino(x, rng(a | 0), a, b, h * .92, 13 + h * .035, H3(WOODS[5].bark), H3(WOODS[5].leaf), d * (.05 + hash(a, 4) * .16), 170) : !land && a < ZX && hash(a, 6) < .55 ? pino(x, rng(a | 0), a, b, h * .92, 13 + h * .035, H3(WOODS[5].bark), H3(['#26384f', '#466a5e', '#8b9d5c', '#f2cd7c']), d * (.05 + hash(a, 4) * .16), 170) : drawTree(x, a, b, h, d); for (const v of LV.vines) if (near(v.x, v.y)) vineAnchor(x, v.x, v.y); for (const h of LV.hollows) if (h.x + h.w + TM > X0 && h.x - TM < X0 + CH && h.y - TM < Y0 + CH && h.y + h.h + 60 > Y0) treeBack(x, h); for (const p of LV.wood) if (p.x + p.w + 20 > X0 && p.x - 20 < X0 + CH && near(X0, p.y)) plank(x, p); }
  else if (land) { const h = LV.worlds[land].heart; if (near(h.x, h.y, 1100)) heartTree(x, land, h.x, h.y); for (const [k, a, b, h, d] of WTREES) if (k === land && near((WX[k] + a) * T, (b + OY) * T)) drawTree(x, (WX[k] + a) * T, (b + OY) * T, h, d); }
  else for (const t of trees) if (near(t[0] * T, (t[1] + OY) * T)) drawTree(x, t[0] * T, (t[1] + OY) * T, t[2], t[3]);
  for (const b of LV.bells) if (near(b.x, b.y, 900)) drawFrame(x, b);
  if (!land) for (const l of lanterns) if (near(l[0] * T, (l[1] + OY) * T, 100)) drawLantern(x, l[0] * T, (l[1] + OY) * T);
  x.save(); x.clip(terrain.path, 'evenodd');
  const r = rng(cx * 91 + cy * 17 + 5); let g = x.createLinearGradient(0, Y0, 0, Y0 + CH);
  const wd = land && WOODS[land], snow = !wd && X0 + CH > ZX + 200, at = y => mix(hex(wd ? wd.soil[0] : snow ? '#2c3a60' : '#4a2c50'), hex(wd ? wd.soil[1] : snow ? '#0d1329' : '#1b1330'), clamp((y - 300) / 2100, 0, 1)); g.addColorStop(0, css(at(Y0))); g.addColorStop(1, css(at(Y0 + CH))); x.fillStyle = g; x.fillRect(X0, Y0, CH, CH);
  // strati e massi, continui tra un riquadro e l'altro
  for (let i = Math.floor((X0 - 200) / 90); i < (X0 + CH + 200) / 90; i++) for (let j = Math.floor((Y0 - 150) / 58); j < (Y0 + CH + 150) / 58; j++) {
    const a = hash(i, j), b = hash(j, i + 7), px = i * 90 + a * 80, py = j * 58 + b * 46; x.fillStyle = a < .5 ? `rgba(${wd ? hex(wd.moss[1]) : snow ? '130,165,215' : '170,96,120'},${.05 + b * .08})` : `rgba(8,5,24,${.08 + b * .14})`;
    x.beginPath(); x.moveTo(px - 40 - b * 46, py + 6); x.lineTo(px - 18, py - 12 - a * 16); x.lineTo(px + 34 + a * 30, py - 9); x.lineTo(px + 50 + b * 38, py + 9); x.lineTo(px + 6, py + 20 + b * 14); x.closePath(); x.fill();
    if (a > .955) { x.strokeStyle = 'rgba(255,176,120,.2)'; x.lineWidth = 2.5; for (const q of [7, 15, 24]) { x.beginPath(); x.arc(px, py, q, -.9 + b * 5, 3 + b * 5); x.stroke(); } }
  }
  x.lineJoin = 'round'; x.strokeStyle = 'rgba(10,6,26,.4)'; x.lineWidth = 34; x.stroke(terrain.path); x.strokeStyle = wd ? css(hex(wd.moss[1]), .45) : snow ? 'rgba(150,185,235,.3)' : 'rgba(232,130,110,.32)'; x.lineWidth = 7; x.stroke(terrain.path);
  for (const [w, a] of [[52, .16], [30, .28], [14, .7]]) { x.strokeStyle = wd ? css(hex(wd.moss[w === 14 ? 1 : 0]), w === 14 ? .9 : a * 1.7) : snow ? `rgba(${w === 14 ? '225,238,255' : '140,170,220'},${a})` : w === 14 ? `rgba(140,50,66,${a})` : `rgba(196,84,72,${a})`; x.lineWidth = w; x.stroke(terrain.tops); }
  x.strokeStyle = wd ? wd.moss[2] : snow ? 'rgba(255,255,255,.95)' : 'rgba(255,188,122,.75)'; x.lineWidth = snow ? 5 : 3; x.stroke(terrain.tops); x.restore();
  // radici e nastri che pendono
  for (let i = Math.floor(X0 / T) - 1; i <= (X0 + CH) / T; i++) for (let j = Math.max(0, Math.floor(Y0 / T) - 4); j <= (Y0 + CH) / T; j++) {
    if (i < 1 || !solidT(i, j) || solidT(i, j + 1)) continue;
    if (land === 4) { for (let n = 0; n < 4; n++) { const h = hash(i * 7 + n, j); if (h > .3) shard(x, (i + .12 + n * .26) * T, (j + 1) * T - 9, 3 + h * 4, 10 + h * h * 46, n % 2 ? '#a9d8f6' : '#86bce8'); } continue; }
    for (let n = 0; n < 3; n++) { const h = hash(i * 7 + n, j); if (h < .4) continue; const px = (i + .2 + n * .3) * T, py = (j + 1) * T - 8, L = h * 74; x.strokeStyle = wd ? wd.leaf[h > .8 ? 2 : 0] : h > .8 ? '#8c3b48' : '#31203f'; x.lineWidth = h > .8 ? 2.5 : 2; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 7 * (n - 1), py + L * .5, px + 3, py + L); x.stroke(); if (wd) { for (let u = .2; u < 1; u += .2) { x.fillStyle = wd.leaf[1 + (n + i) % 2]; x.beginPath(); x.ellipse(px + 3, py + L * u, 4.5, 2.6, u * 9, 0, TAU); x.fill(); } } else if (h > .8) { x.fillStyle = '#d98b4e'; x.beginPath(); x.moveTo(px, py + L); x.lineTo(px + 6, py + L); x.lineTo(px + 8, py + L + 10); x.lineTo(px - 2, py + L + 10); x.fill(); } }
  }
  for (const s of LV.spikes) if (near(clamp(X0, s.x, s.x + s.w), s.y)) for (let i = 0; i < s.w / 13; i++) {
    const px = s.x + 6 + i * 13; if (px < X0 - 20 || px > X0 + CH + 20) continue; const h = 20 + hash(i, s.x) * 22, l = (hash(i, 3) - .5) * 16; const q = x.createLinearGradient(0, s.y - h, 0, s.y + 6); q.addColorStop(0, '#ffe9f2'); q.addColorStop(.35, '#d85a8a'); q.addColorStop(1, '#3a1640'); x.fillStyle = q;
    x.beginPath(); x.moveTo(px - 8, s.y + 6); x.lineTo(px + l, s.y - h); x.lineTo(px + 8, s.y + 6); x.fill();
  }
  return cv;
}
let bakes = 0;
function drawTerrain(c, cam, W, H) {
  const a = Math.floor(cam.x / CH), b = Math.floor((cam.x + W) / CH), d = Math.floor(cam.y / CH), e = Math.floor((cam.y + H) / CH); let spare = 1;
  const get = (i, j, must) => { const k = i + '_' + j; let v = chunks.get(k); if (!v) { if (!must && !spare) return; if (!must) spare--; v = bakeChunk(i, j); bakes++; } else chunks.delete(k); chunks.set(k, v); return v; };
  for (let j = d; j <= e; j++) for (let i = a; i <= b; i++) c.drawImage(get(i, j, true), i * CH, j * CH, CH + .5, CH + .5);
  for (let j = d; j <= e; j++) { get(b + 1, j); if (a > 0) get(a - 1, j); }
  while (chunks.size > (b - a + 3) * (e - d + 2) + 2) chunks.delete(chunks.keys().next().value);
}

function drawBell(c, X, Y, s, swing, lit, t) { // Y = sospensione
  c.save(); c.translate(X, Y); c.rotate(swing); const p = new Path2D(); bellPath(p, 0, 0, s);
  c.strokeStyle = '#2b1a33'; c.lineWidth = s * .05; c.beginPath(); c.moveTo(0, -s * .3); c.lineTo(0, 4); c.stroke();
  c.fillStyle = '#2a1830'; c.beginPath(); c.arc(-Math.sin(swing) * s * 1.1, s * 1.02, s * .085, 0, TAU); c.fill();
  const g = c.createLinearGradient(-s * .5, 0, s * .5, 0), k = (a, b) => css(mix(hex(a), hex(b), lit));
  g.addColorStop(0, k('#2e2a40', '#8a4326')); g.addColorStop(.3, k('#6d6a7c', '#ffc873')); g.addColorStop(.42, k('#8c8a99', '#fff0c0')); g.addColorStop(.62, k('#55516a', '#d98a3d')); g.addColorStop(1, k('#28243a', '#6b2f2a')); c.fillStyle = g; c.fill(p);
  c.save(); c.clip(p); c.strokeStyle = k('#3c384f', '#8f4a26'); c.lineWidth = s * .022; for (const y of [.2, .25, .6, .84, .89]) { c.beginPath(); c.moveTo(-s, s * y); c.quadraticCurveTo(0, s * (y + .05), s, s * y); c.stroke(); }
  c.lineWidth = s * .018; for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(i * s * .15, s * .43, s * .05, 0, TAU); c.stroke(); c.beginPath(); c.arc(i * s * .15, s * .43, s * .02, 0, TAU); c.stroke(); }
  c.restore(); c.restore();
}

// ---------- i personaggi ----------
const earA = [.4, 1.75]; let earInit = false;
// Ogni figura è disegnata rivolta a destra con i piedi in (0,0); «a» è l'angolo delle parti che svolazzano
function drawJana(c, { S, t, ph, u, a, shut }) {
  const air = !S.ground, w = Math.sin(t * 2.6) * 1.6, bx = -Math.sin(a) * 27, by = -46 + 25 * (S.gliding ? -.25 : 1 - clamp(a - .9, 0, 1.2) * .62);
  // velo chiaro bordato d'oro
  let g = c.createLinearGradient(0, -52, bx, by); g.addColorStop(0, '#fff6e2'); g.addColorStop(1, '#e8b98a'); c.fillStyle = g; c.beginPath(); c.moveTo(4, -56); c.bezierCurveTo(-12, -58, -16, -46, bx - 5, by - 5 + w); c.lineTo(bx + 3, by + 9 - w); c.quadraticCurveTo(-7, -30, -3, -31); c.closePath(); c.fill();
  c.strokeStyle = '#ffc24d'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - 5, by - 5 + w); c.lineTo(bx + 3, by + 9 - w); c.stroke();
  // gambe
  c.lineCap = 'round'; for (const o of [Math.PI, 0]) { const s = Math.sin(ph + o) * 8 * u + (air ? (o ? -6 : 5) : 0), l = Math.max(0, Math.cos(ph + o)) * 6 * u + (air && !o && S.vy < 0 ? 5 : 0); c.strokeStyle = o ? '#b98a78' : '#f0c3a4'; c.lineWidth = 4; c.beginPath(); c.moveTo(o ? -2 : 2, -11); c.lineTo((o ? -3 : 3) + s, -3 - l); c.stroke(); c.strokeStyle = '#3a1826'; c.lineWidth = 4.4; c.beginPath(); c.moveTo((o ? -3 : 3) + s, -2.4 - l); c.lineTo((o ? 0 : 6) + s, -2.4 - l); c.stroke(); }
  // gonna rossa a pieghe
  const k = S.gliding ? 5 : air ? (S.vy > 0 ? 3 : -1) : u * 1.5, dx = -u * 3; g = c.createLinearGradient(-12, 0, 12, 0); g.addColorStop(0, '#8f1f33'); g.addColorStop(.6, '#d8393c'); g.addColorStop(1, '#f0624a'); c.fillStyle = g; c.beginPath(); c.moveTo(-4.5, -26); c.quadraticCurveTo(-9 + dx, -17, -12 - k + dx, -8 - k * .5); c.quadraticCurveTo(dx, -4 + w * .5, 12 + k + dx * .3, -8 - k * .5); c.quadraticCurveTo(8, -17, 4.5, -26); c.closePath(); c.fill();
  c.strokeStyle = '#ffc24d'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-11 - k + dx, -10 - k * .5); c.quadraticCurveTo(dx, -6 + w * .5, 11 + k + dx * .3, -10 - k * .5); c.stroke(); c.strokeStyle = 'rgba(90,12,32,.5)'; c.lineWidth = 1.2; for (const q of [-.5, 0, .5]) { c.beginPath(); c.moveTo(q * 6, -24); c.lineTo(q * 17 + dx, -10); c.stroke(); }
  // camicia, corpetto e braccia
  c.fillStyle = '#fff3e2'; c.beginPath(); c.ellipse(0, -30, 5.4, 5.6, 0, 0, TAU); c.fill(); c.fillStyle = '#2a1638'; c.beginPath(); c.moveTo(-5, -31); c.lineTo(5, -31); c.lineTo(4.4, -25); c.lineTo(-4.4, -25); c.closePath(); c.fill(); c.fillStyle = '#ffc24d'; c.beginPath(); c.arc(3, -31.5, 1.7, 0, TAU); c.fill();
  const h = S.gliding ? [13, -42] : air ? [11, S.vy < 0 ? -37 : -30] : [4 - Math.sin(ph) * 8 * u, -20]; c.strokeStyle = '#fff3e2'; c.lineWidth = 4.6; c.beginPath(); c.moveTo(2, -32); c.quadraticCurveTo(8, -27, ...h); c.stroke(); c.fillStyle = '#f0c3a4'; c.beginPath(); c.arc(...h, 2.2, 0, TAU); c.fill();
  // testa e capelli scuri
  c.fillStyle = '#2b1520'; c.beginPath(); c.arc(-.5, -45.5, 11, 0, TAU); c.fill(); g = c.createRadialGradient(4, -46, 1, 2, -43, 11); g.addColorStop(0, '#ffe3c8'); g.addColorStop(1, '#e8aa8c'); c.fillStyle = g; c.beginPath(); c.ellipse(2.6, -43, 8, 8.3, 0, 0, TAU); c.fill();
  c.fillStyle = '#2b1520'; c.beginPath(); c.moveTo(-8, -43); c.bezierCurveTo(-9, -57, 9, -58, 11, -46); c.quadraticCurveTo(5, -47, 3, -51); c.quadraticCurveTo(-1, -45, -5, -44); c.closePath(); c.fill();
  c.fillStyle = '#fff6e2'; c.beginPath(); c.moveTo(6, -56.5); c.bezierCurveTo(-8, -62, -15, -50, -10, -39); c.quadraticCurveTo(-8, -52, 6, -56.5); c.fill(); c.strokeStyle = '#ffc24d'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(6, -56.5); c.quadraticCurveTo(-8, -52, -10, -39); c.stroke();
  c.fillStyle = '#2a1638'; c.beginPath(); c.ellipse(6.6, -42.5, 1.7, shut ? .4 : 2.8, 0, 0, TAU); c.fill(); if (!shut) { c.fillStyle = '#fff'; c.beginPath(); c.arc(7.2, -43.7, .75, 0, TAU); c.fill(); } c.fillStyle = 'rgba(226,84,70,.45)'; c.beginPath(); c.ellipse(4, -38.6, 2.3, 1.3, 0, 0, TAU); c.fill(); c.fillStyle = '#ffc24d'; c.beginPath(); c.arc(-3.4, -38.6, 1.7, 0, TAU); c.fill();
}
// Il muflone: mantello rossiccio, sella e calze chiare, corna a spirale.
// Una posa è: [beccheggio, testa x, y, inclinazione, zoccoli (anteriore vicino, lontano, posteriore vicino, lontano) x, y]
const POSE = {
  up: [-.36, 0, -1, -.06, 15, -11, 11, -7, -13, -1, -17, -4], down: [.17, 0, 0, .1, 11, -1, 15, -5, -8, -8, -12, -5],
  dash: [.08, 2, 6, .74, 17, -5, 20, -10, -22, -7, -25, -11], glide: [.02, 0, -1, -.1, 18, -9, 14, -13, -16, -9, -20, -13],
  hang: [-1, -1, -2, .6, 12, -33, 9, -39, -6, -2, -1, -5],
};
function drawHorn(c, X, Y, R, w, far) {    // parte dalla fronte, gira all'indietro e torna avanti sotto l'orecchio
  const N = 28, at = i => { const u = i / N, a = -.75 - u * 5.1, q = R * (1 + .08 * Math.sin(u * 3) + u ** 3 * .22), z = w * Math.pow(1 - u, .55) + .45; return [Math.cos(a), Math.sin(a), q, z]; }, L = [], I = [];
  for (let i = 0; i <= N; i++) { const [k, n, q, z] = at(i); L.push([X + k * (q + z), Y + n * (q + z)]); I.unshift([X + k * (q - z), Y + n * (q - z)]); }
  const g = c.createLinearGradient(X - R, Y - R - w, X + R * .4, Y + R + w); if (far) { g.addColorStop(0, '#c98d52'); g.addColorStop(1, '#8a5236'); } else { g.addColorStop(0, '#fff6d8'); g.addColorStop(.5, '#f7d596'); g.addColorStop(1, '#eebd78'); }
  c.fillStyle = g; c.beginPath(); [...L, ...I].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.strokeStyle = far ? 'rgba(66,26,30,.5)' : 'rgba(84,32,30,.75)'; c.lineWidth = 1.7; c.stroke(); c.fill();
  c.strokeStyle = far ? 'rgba(70,32,28,.45)' : 'rgba(128,66,36,.6)'; c.lineWidth = 1.1; for (let i = 2; i < N - 3; i += 2) { const [k, n, q, z] = at(i); c.beginPath(); c.moveTo(X + k * (q - z * .7), Y + n * (q - z * .7)); c.lineTo(X + k * (q + z * .92), Y + n * (q + z * .92)); c.stroke(); }
}
function drawMuflone(c, { S, A, dt, t, ph, u, a, shut }) {
  const air = !S.ground, hang = S.vn >= 0 || S.rp >= 0 || S.gf >= 0, wall = air && !hang && S.wall && Math.sign(S.wall) === S.face && !(S.dash > 0), W = A.mw ||= {};
  const to = (n, v, q) => W[n] = W[n] === undefined ? +v : W[n] + (v - W[n]) * (1 - Math.exp(-q * dt)), wAir = to('air', air, 20), wDown = to('down', S.vy > 0, 11), wDash = to('dash', S.dash > 0, 34), wGl = to('gl', S.gliding, 13), wHang = to('hang', hang, 18), wWall = to('wall', wall && (S.vy > 0 || W.wall > .3), 20);
  // al passo le zampe si muovono in diagonale, al galoppo a coppie
  const gal = u * u, leg = (x0, o) => [x0 + Math.sin(ph + o) * 11 * u, -Math.max(0, Math.cos(ph + o)) * 8.5 * u], rock = Math.sin(ph + .7) * .13 * gal, br = Math.sin(t * 2.4) * (1 - u), P = [rock, u * 1.5, br * .5 - Math.abs(Math.cos(ph)) * 1.5 * u, u * .08 - rock * .7, ...leg(8.5, 0), ...leg(12, Math.PI - gal * 2.5), ...leg(-7.5, Math.PI + gal * .1), ...leg(-11.5, gal * 3.7)];
  const mix2 = (Q, w) => { if (w > .002) for (let i = 0; i < 12; i++) P[i] += (Q[i] - P[i]) * w; };
  mix2(POSE.up, wAir * (1 - wDown) / Math.max(.001, 1 - wAir * wDown)); mix2(POSE.down, wAir * wDown); mix2(POSE.glide, wGl); mix2(POSE.dash, wDash); mix2(POSE.hang, wHang);
  if (S.vn >= 0) c.translate(-9 * wHang, 0); if (wHang > .01) { const k = clamp(S.vx / 500, -1, 1) * S.face * 9 * wHang; P[8] -= k; P[10] -= k * .8; P[9] += Math.sin(t * 5) * wHang; }
  if (wWall > .002) {                      // in parete: ci sta dritto sopra, con gli zoccoli sulla roccia
    const q = Math.sin(t * 9) * 1.2; mix2([0, 1, 0, .3, 9, q, 14, -2 - q, -7, -q, -13, q], wWall); c.translate(14.5 * wWall, -21 * wWall); c.rotate(-1.42 * wWall);
  }
  const pit = P[0], bob = P[2] * .7 + br * .4, rot = (X, Y) => { const k = Math.cos(pit), n = Math.sin(pit), y = Y + 23; return [X * k - y * n, X * n + y * k - 23 + bob]; }, wag = Math.sin(t * 7) * .12 * u + Math.sin(t * 2.2) * .05;
  c.lineCap = c.lineJoin = 'round';
  const limb = (X, Y, hx, hy, bend, far) => {   // coscia, stinco con la calza chiara, zoccolo
    const [x0, y0] = rot(X, Y), dx = hx - x0, dy = hy - 1.6 - y0, d = Math.hypot(dx, dy) || 1, l = 9.7, h = Math.sqrt(Math.max(0, l * l - d * d / 4)) * bend, kx = x0 + dx / 2 + dy / d * h, ky = y0 + dy / 2 - dx / d * h, ex = x0 + dx, ey = y0 + dy;
    c.strokeStyle = far ? '#7c3b2b' : '#c0662f'; c.lineWidth = 7; c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, kx, .75), lerp(y0, ky, .75)); c.stroke(); c.lineWidth = 4.6; c.beginPath(); c.moveTo(lerp(x0, kx, .5), lerp(y0, ky, .5)); c.lineTo(kx, ky); c.stroke();
    c.strokeStyle = far ? '#cfa798' : '#fff0dc'; c.lineWidth = 3.9; c.beginPath(); c.moveTo(kx, ky); c.lineTo(ex, ey); c.stroke();
    c.strokeStyle = '#2a1420'; c.lineWidth = 4.2; c.beginPath(); c.moveTo(ex + .2, ey + .2); c.lineTo(ex + 1.8, ey + .2); c.stroke();
  };
  limb(6, -20, P[6], P[7], 1, true); limb(-9, -20, P[10], P[11], -1, true);
  c.save(); c.translate(0, -23 + bob); c.rotate(pit); c.translate(0, 23);
  // coda corta
  c.fillStyle = '#5b2620'; c.save(); c.translate(-15, -29); c.rotate(.5 - a * .5 + wag * 2); c.beginPath(); c.ellipse(-3.4, 0, 4.6, 2.3, 0, 0, TAU); c.fill(); c.restore();
  // planando la lana della sella si gonfia come una nuvola
  if (wGl > .03) { c.fillStyle = '#f1d3b8'; c.beginPath(); for (let i = 0; i < 9; i++) { const q = Math.PI * (1.08 - i / 8 * 1.12), z = (5.2 + (i % 2) * 1.5) * wGl, X = -2 + Math.cos(q) * 16 * (.7 + .3 * wGl), Y = -29 - Math.sin(q) * 12 * wGl + Math.sin(t * 6 + i) * .7; c.moveTo(X + z, Y); c.arc(X, Y, z, 0, TAU); } c.fill(); c.fillStyle = '#fff4e2'; c.beginPath(); c.ellipse(-2, -32 - 5 * wGl, 15, 9.5 * wGl, 0, 0, TAU); c.fill(); }
  let g = c.createLinearGradient(0, -37, 0, -12); g.addColorStop(0, '#eda45c'); g.addColorStop(.55, '#c46a33'); g.addColorStop(1, '#8f4329'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-16, -25); c.bezierCurveTo(-17, -35, -10, -36, -3, -35); c.bezierCurveTo(3, -34.4, 8, -37, 12, -33); c.bezierCurveTo(16, -28, 14, -17, 8, -14); c.bezierCurveTo(2, -12.5, -6, -14.5, -10, -13.5); c.bezierCurveTo(-15, -14, -16.5, -19, -16, -25); c.fill();
  c.save(); c.clip(); c.fillStyle = '#ffeed6'; c.beginPath(); c.ellipse(-1, -12.5, 14, 4.6, 0, 0, TAU); c.ellipse(-19, -24, 5, 6.5, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-8, -36); c.quadraticCurveTo(-10, -24, -4, -22); c.quadraticCurveTo(3, -23, 3.5, -36); c.closePath(); c.fill(); c.restore();
  c.restore();
  limb(-8, -20, P[8], P[9], -1); limb(7, -19, P[4], P[5], 1);
  // criniera scura sul petto, collare col sonaglio, testa
  const [nx, ny] = rot(8, -31), Hx = nx + P[1], Hy = ny + P[2] * .3 + Math.max(0, P[2]) * .7, fl = clamp(a - .6, 0, 1.4);
  c.fillStyle = '#5b2620'; c.beginPath(); c.moveTo(nx - 7, ny - 5); c.quadraticCurveTo(nx - 7 - fl * 2, ny + 5, nx - 1 - fl * 2.5, ny + 9 + Math.sin(t * 6) * .5); c.lineTo(nx + 1, ny + 7); c.lineTo(nx + 3 - fl * 2, ny + 13 + Math.sin(t * 6 + 1) * .6); c.lineTo(nx + 5, ny + 7.5); c.lineTo(nx + 8 - fl, ny + 9); c.quadraticCurveTo(Hx + 10, Hy + 1, Hx + 7, Hy - 5); c.closePath(); c.fill();
  c.save(); c.translate(Hx, Hy); c.rotate(P[3]); c.translate(-8, 31);
  c.strokeStyle = '#d9482f'; c.lineWidth = 3; c.beginPath(); c.moveTo(3.4, -31.5); c.quadraticCurveTo(9, -27.4, 15, -29.6); c.stroke(); c.fillStyle = '#ffc24d'; c.beginPath(); c.arc(11.5, -25.6, 3.1, 0, TAU); c.fill(); c.fillStyle = '#7a3a1c'; c.fillRect(10.5, -24.8, 2.1, 1);
  drawHorn(c, 9, -44, 7.8, 3, true);
  g = c.createLinearGradient(4, -50, 16, -31); g.addColorStop(0, '#f2ac64'); g.addColorStop(1, '#b45c30'); c.fillStyle = g; c.beginPath(); c.moveTo(3, -40); c.bezierCurveTo(3, -51, 14, -52, 17.5, -45); c.quadraticCurveTo(19.5, -41, 22.6, -38.6); c.bezierCurveTo(25, -36, 23, -31.6, 19, -31.2); c.bezierCurveTo(11, -29, 3, -31, 3, -40); c.fill();
  c.save(); c.clip(); c.fillStyle = '#fff3e2'; c.beginPath(); c.ellipse(22, -33.6, 6.2, 5.2, -.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(12, -29.6, 7, 3, 0, 0, TAU); c.fill(); c.restore();
  c.fillStyle = '#3a1826'; c.beginPath(); c.ellipse(22.6, -37.2, 1.7, 1.25, .5, 0, TAU); c.fill(); c.strokeStyle = '#8a4a3a'; c.lineWidth = 1; c.beginPath(); c.moveTo(22.4, -33.6); c.quadraticCurveTo(20.4, -32.6, 18.8, -33.6); c.stroke();
  c.fillStyle = '#ffe9cf'; c.beginPath(); c.ellipse(15.2, -40.4, 3.7, shut ? 2.4 : 4.6, .1, 0, TAU); c.fill(); c.fillStyle = '#2a1638'; c.beginPath(); c.ellipse(15.6, -40.2, 2.4, shut ? .45 : 3.6, .08, 0, TAU); c.fill(); if (!shut) { c.fillStyle = '#fff'; c.beginPath(); c.arc(16.5, -41.7, 1, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(238,111,76,.5)'; c.beginPath(); c.ellipse(13.6, -34.4, 2.5, 1.4, 0, 0, TAU); c.fill();
  drawHorn(c, 4.2, -42, 8.7, 3.5);
  c.fillStyle = '#d98343'; c.beginPath(); c.moveTo(7, -46); c.quadraticCurveTo(7.4, -52.4, 12, -52); c.quadraticCurveTo(16.4, -50.6, 17, -45.6); c.quadraticCurveTo(14.4, -48, 13, -45.4); c.quadraticCurveTo(11.4, -48, 9.8, -45); c.closePath(); c.fill();   // ciuffo sulla fronte
  const flick = Math.sin(t * 1.3) > .96 ? Math.sin(t * 30) * .25 : 0; c.save(); c.translate(6.4, -41); c.rotate(-.35 - fl * .25 + flick); c.fillStyle = '#b45c30'; c.beginPath(); c.moveTo(1.4, -1.6); c.bezierCurveTo(-3, -4.4, -7.4, -2.6, -8.8, .6); c.bezierCurveTo(-5.4, 3.6, -1, 3.2, 1.4, 1.6); c.closePath(); c.fill(); c.fillStyle = '#ffd9b8'; c.beginPath(); c.ellipse(-3.8, 0, 2.7, 1.1, 0, 0, TAU); c.fill(); c.restore();
  c.restore();
}
// Issohadore: berretta nera, maschera bianca, giubba rossa, scialle ricamato ai fianchi, calzoni bianchi, fune arrotolata
function drawIsso(c, { S, t, ph, u, a }) {
  const air = !S.ground, w = Math.sin(t * 2.6) * 1.5, hang = S.hk >= 0;
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const o of [Math.PI, 0]) { const s = Math.sin(ph + o) * 9 * u + (air ? (o ? -7 : 5) : 0), l = Math.max(0, Math.cos(ph + o)) * 7 * u + (air && !o && S.vy < 0 ? 6 : 0), x0 = o ? -2.6 : 2.6; c.strokeStyle = o ? '#cfc4cc' : '#fff8ea'; c.lineWidth = 6.4; c.beginPath(); c.moveTo(x0, -21); c.quadraticCurveTo(x0 + s * .4 + 2, -14 - l * .4, x0 + s * .9, -9 - l); c.stroke(); c.strokeStyle = o ? '#1b1018' : '#2a1822'; c.lineWidth = 5.2; c.beginPath(); c.moveTo(x0 + s * .9, -8 - l); c.lineTo(x0 + s, -3 - l); c.lineTo(x0 + s + 3.6, -2.6 - l); c.stroke(); }
  // scialle ai fianchi, con la punta che svolazza
  c.fillStyle = '#2a1430'; c.beginPath(); c.moveTo(-6.5, -25); c.lineTo(6.5, -25); c.lineTo(6, -19); c.quadraticCurveTo(0, -15, -5, -18); c.lineTo(-10 - a * 5, -13 - a * 3 + w); c.closePath(); c.fill(); c.strokeStyle = '#ffc24d'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(6, -19); c.quadraticCurveTo(0, -15, -5, -18); c.lineTo(-10 - a * 5, -13 - a * 3 + w); c.stroke(); for (const [X, Y, q] of [[-3, -21, '#ee5a4c'], [1, -20, '#ffc24d'], [4, -22, '#ee5a4c']]) { c.fillStyle = q; c.beginPath(); c.arc(X, Y, 1.2, 0, TAU); c.fill(); }
  // giubba rossa, tracolla
  let g = c.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, '#94182c'); g.addColorStop(1, '#ec4038'); c.fillStyle = g; c.beginPath(); c.moveTo(-6.5, -24.5); c.lineTo(-7, -35); c.quadraticCurveTo(0, -40, 7, -35); c.lineTo(6.5, -24.5); c.closePath(); c.fill(); c.fillStyle = '#fff8ea'; c.beginPath(); c.moveTo(1, -37.5); c.lineTo(6, -35.5); c.lineTo(3.4, -30); c.closePath(); c.fill(); c.strokeStyle = '#4a2418'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-6, -35); c.lineTo(5.5, -26); c.stroke(); c.fillStyle = '#ffc24d'; for (const q of [.2, .5, .8]) { c.beginPath(); c.arc(-6 + 11.5 * q, -35 + 9 * q, 1.5, 0, TAU); c.fill(); }
  // fune arrotolata alla spalla (manca quando è lanciata)
  if (!hang && !S.pull) { c.strokeStyle = '#e2bd74'; c.lineWidth = 1.8; for (const q of [0, 1.8, 3.6]) { c.beginPath(); c.ellipse(-6.5, -27, 3.4 + q * .7, 6 + q * .6, .2, 0, TAU); c.stroke(); } }
  // braccio
  const h = hang ? [5, -56] : S.pull ? [13, -33] : S.gliding ? [13, -42] : air ? [11, S.vy < 0 ? -38 : -31] : [4 - Math.sin(ph) * 9 * u, -21]; c.strokeStyle = '#d8323a'; c.lineWidth = 4.8; c.beginPath(); c.moveTo(1, -34); c.quadraticCurveTo(hang ? 8 : 8, hang ? -44 : -29, ...h); c.stroke(); c.fillStyle = '#e8aa8c'; c.beginPath(); c.arc(...h, 2.4, 0, TAU); c.fill();
  // testa: maschera bianca impassibile, fazzoletto e berretta
  c.fillStyle = '#2a1822'; c.beginPath(); c.arc(0, -45, 8.6, 0, TAU); c.fill(); g = c.createLinearGradient(-2, 0, 11, 0); g.addColorStop(0, '#d9cfd6'); g.addColorStop(.5, '#fffdf6'); c.fillStyle = g; c.beginPath(); c.moveTo(-3, -50); c.quadraticCurveTo(9, -53, 9.6, -46); c.lineTo(11.4, -43.4); c.lineTo(9.4, -42); c.quadraticCurveTo(9, -36.5, 3, -36.8); c.quadraticCurveTo(-4, -40, -3, -50); c.fill();
  c.strokeStyle = '#3a1826'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(3.2, -45.2); c.lineTo(6.8, -45); c.moveTo(5, -39.4); c.lineTo(8, -39.6); c.stroke(); c.strokeStyle = '#8a7480'; c.lineWidth = 1; c.beginPath(); c.moveTo(2.6, -48); c.quadraticCurveTo(5, -49, 7.4, -47.8); c.stroke();
  c.fillStyle = '#17101c'; c.beginPath(); c.moveTo(-9, -48); c.bezierCurveTo(-10, -60, 7, -61, 9.5, -50.5); c.quadraticCurveTo(0, -53, -9, -48); c.fill(); c.beginPath(); c.moveTo(-4, -57); c.quadraticCurveTo(-13 - a * 3, -58 + w, -14 - a * 3, -48 - a * 2 + w); c.quadraticCurveTo(-9, -47, -7, -50); c.closePath(); c.fill(); c.strokeStyle = '#ee6f4c'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-9, -48); c.quadraticCurveTo(0, -53, 9.5, -50.5); c.stroke();
}
function drawRope(c, x0, y0, x1, y1, sag, loop) {
  for (const [w, col] of [[4.4, 'rgba(60,28,20,.6)'], [2.6, '#efcc84']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); c.stroke(); if (loop) { c.beginPath(); c.ellipse(x1, y1, loop, loop * .45, 0, 0, TAU); c.stroke(); } }
}
function drawHook(c, h, t, hot) {          // anello di ferro battuto sospeso a una pietra
  const y = h.y + Math.sin(t * 1.3 + h.x) * 3; c.save(); c.translate(h.x, y); c.globalCompositeOperation = 'lighter'; drawGlow(c, 0, 0, hot ? 120 : 70, '#ffc46a', hot ? .6 : .25); c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#3b2b4c'; c.beginPath(); c.moveTo(-17, -20); c.lineTo(-11, -36); c.lineTo(5, -41); c.lineTo(17, -31); c.lineTo(14, -18); c.lineTo(0, -12); c.closePath(); c.fill(); c.fillStyle = '#5d4a6e'; c.beginPath(); c.moveTo(-11, -36); c.lineTo(5, -41); c.lineTo(17, -31); c.lineTo(0, -28); c.closePath(); c.fill();
  c.strokeStyle = hot ? '#ffe2a0' : '#c98f4a'; c.lineWidth = hot ? 5 : 4; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.stroke(); c.restore();
}
let heroKind = 0;                           // 0 muflone, 1 Jana, 2 giovane Mamuthone, 3 Issohadore
const HERO = .72;                          // grandezza dei personaggi a schermo; il corpo fisico non cambia
function drawHero(c, S, x, y, A, dt, t, day) {
  c.save(); c.translate(x + (S.wall && !S.ground ? Math.sign(S.wall) * 3 : 0), y); c.scale(HERO, HERO); c.translate(-x, -y);
  const run = Math.abs(S.vx) / K.run, f = A.face = lerp(A.face ?? 1, S.face, 1 - Math.exp(-22 * dt)), sq = A.sq || 0, ph = A.phase, dash = S.dash > 0;
  const lean = clamp(S.vx / K.run, -1, 1) * (S.ground ? .14 : .1), wall = S.wall && !S.ground && S.vy > 0, bob = S.ground ? Math.abs(Math.sin(ph)) * -3 * Math.min(1, run) + Math.sin(t * 2.4) * .8 * (1 - Math.min(1, run)) : 0;
  const stretch = clamp(Math.abs(S.vy) / 1900, 0, .22) * (S.ground ? 0 : 1), sx = 1 + sq * .32 - stretch * .7 + (dash ? .4 : 0), sy = 1 - sq * .32 + stretch - (dash ? .22 : 0);
  // Pose guidate: due angoli (radice e punta) misurati dalla verticale verso la nuca, per veli, orecchie e criniera.
  // Inseguono la posa giusta senza oscillare, quindi niente può arrotolarsi.
  const r1 = Math.min(1, run), pose = dash ? [1.45, 1.6] : S.gliding ? [.95, 1.35] : wall ? [.35, .8] : S.ground ? [lerp(.4, .95, r1), lerp(1.75, 1.65, r1)]
    : [lerp(.55, S.vy < 0 ? 1.15 : .3, clamp(Math.abs(S.vy) / 500, 0, 1)), lerp(1.5, S.vy < 0 ? 2.3 : .55, clamp(Math.abs(S.vy) / 500, 0, 1))];
  if (!earInit) { earA[0] = pose[0]; earA[1] = pose[1]; earInit = true; }
  earA[0] += (pose[0] - earA[0]) * (1 - Math.exp(-13 * dt)); earA[1] += (pose[1] - earA[1]) * (1 - Math.exp(-7 * dt));
  const blink = S.inv > 0 && Math.sin(t * 34) > .3 ? .4 : 1;
  if (!A.plain) {
  drawGlow(c, x, y - 28, 84, '#4a1f52', day * .75);     // di giorno un alone scuro lo stacca dal cielo
  c.save(); c.globalCompositeOperation = 'lighter'; drawGlow(c, x, y - 26, 150, '#ffcf9a', .34 * (1 - day)); drawGlow(c, x, y - 28, 62, '#fff2dc', .5 * (1 - day * .8)); c.restore();
  }
  if (heroKind === 2) {                    // il giovane Mamuthone: stessa figura del grande, più piccola
    A.mam ||= { phase: 0, sq: 0 }; A.mam.phase = A.phase; A.mam.sq = sq; c.globalAlpha = blink; c.translate(x, y); c.rotate(S.gliding ? f * .14 : 0); c.scale(.86, .86); drawMam(c, 0, 0, S, A.mam, t, { ring: A.ring || 0, k: 1 - Math.exp(-22 * dt), plain: true }); c.globalAlpha = 1; c.restore(); return;
  }
  if (heroKind) {
    c.globalAlpha = blink; c.translate(x, y + bob); c.rotate(lean + (S.gliding ? f * .12 : 0)); c.scale(f * sx, sy);
    [, drawJana, null, drawIsso][heroKind](c, { S, t, ph, u: S.ground ? Math.min(1, run) : 0, a: earA[1], shut: (t % 3.7) < .12 || S.hold > 0 }); c.globalAlpha = 1; c.restore(); return;
  }
  c.globalAlpha = blink; c.translate(x, y); c.scale(f * (dash ? 1.1 : sx), dash ? .96 : sy); drawMuflone(c, { S, A, dt, t, ph, u: S.ground ? Math.min(1, run) : 0, a: earA[1], shut: (t % 3.7) < .12 || S.hold > 0 }); c.globalAlpha = 1; c.restore();
}

// La scia: un nastro di luce che si assottiglia lungo il percorso degli ultimi istanti
function drawTrail(c, pts, day, ready) {
  if (pts.length < 3) return;
  const band = (k, col, a, off) => {
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[Math.max(0, i - 1)], r = pts[Math.min(pts.length - 1, i + 1)], dx = r.x - q.x, dy = r.y - q.y, d = Math.hypot(dx, dy); if (d < .5) continue;
      const u = p.life / TRAIL, w = p.w * u * k, o = off * (1 - u) * Math.sin(p.s * .03) * 11, nx = -dy / d, ny = dx / d;
      L.push([p.x + nx * (o + w), p.y + ny * (o + w)]); R.unshift([p.x + nx * (o - w), p.y + ny * (o - w)]);
    }
    if (L.length < 2) return; c.globalAlpha = a; c.fillStyle = col; c.beginPath(); [...L, ...R].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill();
  };
  c.save(); if (day < .5) c.globalCompositeOperation = 'lighter';
  band(2.1, day < .5 ? '#ff7a45' : '#f0603c', .2, 0); band(1.15, day < .5 ? '#ff9a5c' : '#ee6f4c', .42, 0); band(.45, '#ffe6bd', .6, 0); const th = ready ? (day < .5 ? '#7fe9d8' : '#1f8f90') : '#ffd38a'; band(ready ? .34 : .24, th, .9, 1); band(ready ? .34 : .24, th, .9, -1); // turchese = ponte pronto
  c.restore();
}
const TRAIL = .62;

// Il ponte: la scia tesa come le corde di uno strumento
function drawBridge(c, S, t, day) {
  if (!(S.brT > 0)) return; const p = S.br, age = HK[S.kind].bridge - S.brT, end = S.brT < .8 ? .6 + .4 * Math.sin(t * 15) : 1, n = Math.min(p.length, 2 + Math.floor(age * 220));
  const line = off => { c.beginPath(); for (let i = 0; i < n; i++) { const u = i / (p.length - 1), v = off ? off * 5 + Math.sin(u * 9 + t * (7 + off) + off) * 2.2 * Math.sin(u * Math.PI) : 0; i ? c.lineTo(p[i][0], p[i][1] + v) : c.moveTo(p[i][0], p[i][1] + v); } c.stroke(); };
  c.save(); c.lineCap = c.lineJoin = 'round'; c.globalAlpha = end * (.25 + day * .4); c.strokeStyle = day > .5 ? '#17606c' : '#49d6c4'; c.lineWidth = 24; c.translate(0, 9); line(0); c.translate(0, -9);
  c.globalAlpha = end; c.strokeStyle = '#7fe9d8'; c.lineWidth = 7; c.translate(0, 3); line(0); c.translate(0, -3); c.strokeStyle = '#ffe2a0'; c.lineWidth = 2; line(2); line(3); c.strokeStyle = '#ffffff'; c.lineWidth = 2.6; line(0); c.restore();
}
function drawHarp(c, X, Y, t, taken) {     // l'arpa che dona la scia-ponte
  c.save(); c.translate(X, Y); c.globalCompositeOperation = 'lighter'; drawGlow(c, 0, -90, 170, '#7fe9d8', taken ? .5 : .32 + .1 * Math.sin(t * 2)); c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 8; i++) { const x = -34 + i * 11, top = -150 + i * 9 + Math.sin(i * .7) * 10, vib = taken ? Math.sin(t * 26 + i) * 1.6 * (.4 + .6 * Math.sin(t * 1.5 + i)) : 0; c.strokeStyle = taken ? '#c9fff4' : '#ffe2a0'; c.globalAlpha = .9; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo(x + vib * 3, (top - 14) / 2, x + 2, -16 - i * 3); c.stroke(); }
  c.globalAlpha = 1; c.lineCap = 'round'; const g = c.createLinearGradient(-50, -160, 50, 0); g.addColorStop(0, '#ffcf85'); g.addColorStop(.5, '#b5573f'); g.addColorStop(1, '#4a2340'); c.strokeStyle = g;
  c.lineWidth = 11; c.beginPath(); c.moveTo(-42, 2); c.bezierCurveTo(-56, -60, -60, -120, -44, -158); c.bezierCurveTo(-20, -176, 6, -118, 52, -100); c.stroke(); c.lineWidth = 13; c.beginPath(); c.moveTo(52, -100); c.bezierCurveTo(48, -50, 20, -14, -42, 0); c.stroke();
  c.fillStyle = '#ffcf85'; c.beginPath(); c.arc(-46, -162, 9, 0, TAU); c.arc(54, -101, 7, 0, TAU); c.fill(); c.restore();
}

// Il Mamuthone: pelli scure, maschera nera, grappolo di campanacci sulla schiena
function drawMam(c, x, y, b, A, t, o = {}) {
  const st = o.stone, run = Math.min(1, Math.abs(b.vx) / K.mam.run), ph = A.phase, f = A.face = lerp(A.face ?? b.face, b.face, o.k ?? .25), ring = o.ring || 0, ch = b.dash > 0, bob = b.ground ? -Math.abs(Math.sin(ph)) * 4 * run + Math.sin(t * 1.8) * .7 : 0, sq = A.sq || 0;
  const C = st ? ['#4d5c80', '#64759c', '#7f90b6', '#3a4768', '#8fa0c4'] : ['#1d1418', '#33242a', '#54393a', '#0f0a0d', '#d79a4a'];
  c.save(); if (!st && !o.plain) { c.globalCompositeOperation = 'lighter'; drawGlow(c, x, y - 34, 130, '#ff8a3c', .2 + ring * .4); c.globalCompositeOperation = 'source-over'; }
  c.translate(x + (ring ? Math.sin(t * 60) * 2.5 * ring : 0), y + bob); c.rotate((ch ? .3 : run * .07) * b.face); c.scale((f || .01) * (1 + sq * .22), 1 - sq * .22); c.lineCap = 'round';
  for (const o2 of [Math.PI, 0]) { const s = Math.sin(ph + o2) * run, lift = Math.max(0, Math.cos(ph + o2)) * 7 * run; c.strokeStyle = C[o2 ? 3 : 1]; c.lineWidth = 11; c.beginPath(); c.moveTo(o2 ? -6 : 6, -20); c.lineTo((o2 ? -7 : 7) + s * 9, -6 - lift); c.stroke(); c.fillStyle = C[3]; c.beginPath(); c.ellipse((o2 ? -5 : 10) + s * 9, -3.5 - lift, 9, 4.5, 0, 0, TAU); c.fill(); }
  // campanacci
  for (let i = 0; i < 9; i++) { const X = -21 - (i % 3) * 5 + (i / 3 | 0) * 2, Y = -47 + (i / 3 | 0) * 11, sw = Math.sin(t * (ring ? 40 : 6) + i * 1.7) * (.08 + run * .22 + ring * .6), h = 12 + (i * 7 % 5); c.save(); c.translate(X, Y); c.rotate(sw); c.fillStyle = st ? C[2] : i % 2 ? '#a8662c' : C[4]; c.beginPath(); c.moveTo(-3, 0); c.lineTo(3, 0); c.lineTo(6, h); c.lineTo(-6, h); c.closePath(); c.fill(); c.fillStyle = C[3]; c.fillRect(-6, h - 1, 12, 2); if (!st) { c.fillStyle = '#ffe2a0'; c.fillRect(-1.5, 2, 1.6, h - 5); } c.restore(); }
  // pelle di pecora a ciocche
  for (let q = 0; q < 3; q++) { c.fillStyle = C[[1, 0, 2][q]]; const w = [23, 20, 13][q], y0 = [-56, -55, -53][q]; c.beginPath(); c.moveTo(-w * .7, y0); c.quadraticCurveTo(0, y0 - 7, w * .7, y0); for (let i = 0; i <= 9; i++) { const u = i / 9, X = w * (1 - 2 * u), Y = -14 + q * -7 + (i % 2 ? 7 : 0) + Math.sin(t * 3 + i) * run * 2; c.lineTo(X * (i === 0 || i === 9 ? 1.05 : 1), Y); } c.closePath(); c.fill(); }
  c.strokeStyle = C[2]; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const X = -12 + i * 4.2, Y = -44 + (i * 11 % 17); c.beginPath(); c.moveTo(X, Y); c.lineTo(X - 2, Y + 7); c.stroke(); }
  c.strokeStyle = st ? C[2] : '#8a4a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, -50); c.lineTo(13, -24); c.moveTo(12, -50); c.lineTo(-14, -26); c.stroke();
  c.strokeStyle = C[1]; c.lineWidth = 9; c.beginPath(); c.moveTo(11, -46); c.quadraticCurveTo(20, -36, ch ? 26 : 15 - Math.sin(ph) * 6 * run, ch ? -36 : -25); c.stroke(); c.fillStyle = st ? C[2] : '#7a4a35'; c.beginPath(); c.arc(ch ? 27 : 15 - Math.sin(ph) * 6 * run, ch ? -36 : -23, 4.4, 0, TAU); c.fill();
  // fazzoletto e maschera
  c.fillStyle = st ? C[1] : '#5a2a22'; c.beginPath(); c.moveTo(-13, -54); c.bezierCurveTo(-17, -80, 13, -82, 15, -66); c.lineTo(12, -52); c.closePath(); c.fill(); c.fillStyle = st ? C[2] : '#0b0709'; c.beginPath(); c.moveTo(-3, -73); c.bezierCurveTo(8, -78, 17, -72, 16, -64); c.lineTo(20, -60); c.lineTo(16, -57); c.quadraticCurveTo(15, -49, 6, -49); c.quadraticCurveTo(-4, -53, -3, -73); c.fill();
  c.strokeStyle = st ? C[4] : '#4a3432'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(1, -69); c.quadraticCurveTo(8, -72, 14, -68); c.moveTo(1, -56); c.quadraticCurveTo(3, -61, 7, -61); c.stroke(); if (st) { c.strokeStyle = C[3]; c.lineWidth = 2; c.beginPath(); c.moveTo(7, -65); c.lineTo(12, -64.5); c.stroke(); } else { c.fillStyle = '#ffd9a0'; c.beginPath(); c.ellipse(9.5, -65, 2.6, 1.9 * ((t % 4.3) < .12 ? .15 : 1), .1, 0, TAU); c.fill(); } c.strokeStyle = st ? C[3] : '#6b3a34'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(8, -54); c.lineTo(14, -55); c.stroke();
  c.restore();
}
function drawFire(c, x, y, s, t, on) {     // un falò, spento o acceso
  c.save(); c.translate(x, y); c.lineCap = 'round'; for (let i = 0; i < 5; i++) { c.strokeStyle = i % 2 ? '#3a2430' : '#573640'; c.lineWidth = 7 * s; const a = -1 + i * .5; c.beginPath(); c.moveTo(-a * 22 * s, 1); c.lineTo(a * 9 * s, -26 * s); c.stroke(); }
  if (on > .02) { c.globalCompositeOperation = 'lighter'; drawGlow(c, 0, -30 * s, (170 + Math.sin(t * 9) * 8) * Math.sqrt(s) * (.4 + on * .6), '#ff8a36', .75 * on); for (const [col, w, h, n] of [['#ff5a24', 17, 62, 0], ['#ff9a35', 11, 46, 1], ['#ffe39a', 6, 28, 2]]) for (let i = -1; i <= 1; i++) { const H = h * s * on * (1 - Math.abs(i) * .34) * (1 + .16 * Math.sin(t * (9 + n * 2) + i * 2)), X = i * 11 * s, W = w * s * (1 - Math.abs(i) * .25), k = Math.sin(t * 6 + i * 3 + n) * 7 * s; c.globalAlpha = .75; c.fillStyle = col; c.beginPath(); c.moveTo(X - W, -5 * s); c.quadraticCurveTo(X - W, -H * .5, X + k, -H - 5 * s); c.quadraticCurveTo(X + W, -H * .5, X + W, -5 * s); c.quadraticCurveTo(X, 3 * s, X - W, -5 * s); c.fill(); } }
  c.restore();
}

function drawFoe(c, x, y, t, i) {          // un Silenzio: fuliggine e una maschera muta
  c.save(); c.translate(x, y - 24); drawGlow(c, 0, 0, 78, '#1a0f33', .85); c.fillStyle = '#120a24';
  for (let n = 0; n < 11; n++) { const a = n / 11 * TAU + t * .5, w = 21 + Math.sin(t * 4 + n * 2.1 + i) * 6; c.beginPath(); c.moveTo(Math.cos(a - .34) * 15, Math.sin(a - .34) * 15); c.quadraticCurveTo(Math.cos(a) * w, Math.sin(a) * w, Math.cos(a + .5) * (w + 9), Math.sin(a + .5) * (w + 9)); c.quadraticCurveTo(Math.cos(a + .3) * 16, Math.sin(a + .3) * 16, Math.cos(a + .34) * 15, Math.sin(a + .34) * 15); c.fill(); }
  c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.fill(); const d = Math.cos(t * LV.foes[i].w) * 3; c.fillStyle = '#e9dcea'; c.beginPath(); c.ellipse(d, 0, 10.5, 12.5, 0, 0, TAU); c.fill();
  c.fillStyle = '#1a0f2e'; c.beginPath(); c.ellipse(d - 4, -2, 2, 3.6, .25, 0, TAU); c.ellipse(d + 4, -2, 2, 3.6, -.25, 0, TAU); c.fill(); c.strokeStyle = '#b0324e'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(d - 4.5, 6); c.lineTo(d + 4.5, 6); for (const q of [-3, 0, 3]) { c.moveTo(d + q, 4.2); c.lineTo(d + q, 7.8); } c.stroke(); c.restore();
}
