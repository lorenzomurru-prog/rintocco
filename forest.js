'use strict';
// Janas: i boschi fatati. I piani lontani sono dipinti una volta sola su tele fuori schermo, poi scorrono in parallasse.
const FP = 2600, FH = 1300;                // periodo e altezza di un piano, in unità di gioco
const H3 = a => a.map(hex);
const WOODS = [null,
  { name: 'Il bosco delle janas', top: '#050f24', mid: '#0d3a50', low: '#3f9c92', fog: '#58b9ab', dark: '#04121f', leaf: ['#0b3b45', '#13605e', '#23897a', '#6fd3b4'], bark: ['#071a29', '#1c4a57', '#0a2233'], sun: '#e8fff4', halo: '#7fe6d2', at: [.6, .44, .085], stars: 1, ray: '#9ff5df',
    win: { top: '#16355c', mid: '#2f8f8c', low: '#ffe3a1' }, soil: ['#16404a', '#061420'], moss: ['#0f4a4c', '#1f8a78', '#8ff0cd'], grass: ['#125253', '#22897a', '#7fe3bf'], mote: ['#c8ff9a', '#7ff5e0', '#ffe9a0'] },
  { name: 'La sughereta d’oro', top: '#4d9a9d', mid: '#e3c983', low: '#fff2c4', fog: '#ffe7ac', dark: '#3b3a22', leaf: ['#3f5227', '#6c7a2c', '#b09a38', '#f2d36b'], bark: ['#4a2016', '#b9552c', '#5d2a1b'], sun: '#fffbe6', halo: '#ffd98a', at: [.66, .42, .075], stars: 0, ray: '#fff0b8',
    win: { top: '#3fa3c4', mid: '#ffe29a', low: '#fffbe0' }, soil: ['#6a4630', '#2a1b1c'], moss: ['#59652a', '#93a03a', '#f4e08a'], grass: ['#5d6a2a', '#94a03b', '#e3cc62'], water: ['#b5e3cf', '#3c8b8c', '#17404c'], mote: ['#ffd873', '#e8963f', '#fff3c0'] },
  { name: 'Il lago della luna', top: '#120b34', mid: '#5b2f7c', low: '#e58bb4', fog: '#d487bd', dark: '#1a0f38', leaf: ['#5b2a72', '#9a438f', '#d873ae', '#ffc4dc'], bark: ['#1c1035', '#4b2d63', '#23133f'], sun: '#fff3fb', halo: '#e9a6f2', at: [.58, .43, .15], stars: 1, ray: '#ffd3f0',
    win: { top: '#3a2a78', mid: '#c76aa8', low: '#ffd9b8' }, soil: ['#4a2c66', '#170d30'], moss: ['#6d3a84', '#b75fa9', '#ffc9e6'], grass: ['#6a3a86', '#a855a0', '#f3a9d2'], mote: ['#ffc1de', '#ffffff', '#c9b0ff'], water: ['#ffd9f0', '#8a4fa8', '#2e1a58'] },
];

// chioma: masse scure sotto, poi pennellate sempre più chiare verso la luce
function crown(x, r, cx, cy, w, h, cols, n) {
  x.fillStyle = css(cols[0]); for (let i = 0; i < 16; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .72; x.beginPath(); x.ellipse(cx + Math.cos(a) * q * w, cy + Math.sin(a) * q * h, w * (.24 + r() * .2), h * (.26 + r() * .22), 0, 0, TAU); x.fill(); }
  for (let i = 0; i < n; i++) { const a = r() * TAU, q = Math.sqrt(r()), px = Math.cos(a) * q, py = Math.sin(a) * q, l = i / n * 2.1 + (-py * .75 + px * .3) + r() * .7 - .2, s = 3 + r() * 6; x.fillStyle = css(cols[clamp(Math.floor(l), 0, 3)], .85); x.beginPath(); x.ellipse(cx + px * w, cy + py * h, s * 1.35, s * .72, r() * 3, 0, TAU); x.fill(); }
}
// tronco con radici, venature e rami; ritorna le punte dei rami
function trunk(x, r, X, Y, h, w, cols, lean, k, cork) {
  const tx = X + lean * h, g = x.createLinearGradient(X - w, 0, X + w, 0); g.addColorStop(0, css(cols[0])); g.addColorStop(.62, css(cols[1])); g.addColorStop(1, css(cols[2])); x.fillStyle = g;
  x.beginPath(); x.moveTo(X - w * 1.9, Y + 30); x.quadraticCurveTo(X - w * .72, Y - 6, X - w * .6, Y - h * .16); x.bezierCurveTo(X - w * .42, Y - h * .45, tx - w * .5, Y - h * .7, tx - w * .3, Y - h); x.lineTo(tx + w * .3, Y - h); x.bezierCurveTo(tx + w * .42, Y - h * .7, X + w * .5, Y - h * .45, X + w * .62, Y - h * .16); x.quadraticCurveTo(X + w * .8, Y - 6, X + w * 2.1, Y + 30); x.closePath(); x.fill();
  if (cork && w > 16) {                    // la sughera scorzata: sotto è rossa, sopra resta la corteccia grigia
    x.save(); x.clip(); const cy = Y - h * .46; x.fillStyle = css(cork, .93); x.beginPath(); x.moveTo(X - w * 3, cy - h); x.lineTo(X + w * 3 + lean * h, cy - h); x.lineTo(X + w * 3, cy + 8); for (let i = 0; i <= 8; i++) x.lineTo(X + w * (1 - i / 4) + lean * h * .46, cy + (i % 2 ? 10 : -4)); x.closePath(); x.fill(); x.restore();
  }
  x.lineCap = 'round'; for (let i = 0; i < w / 5; i++) { const u = (r() - .5) * .9, a = Y - r() * h * .2, b = a - h * (.1 + r() * .3); x.strokeStyle = css(r() < .5 ? cols[0] : mix(cols[1], [255, 255, 255], .14), .4); x.lineWidth = 1 + w * .025; x.beginPath(); x.moveTo(X + u * w + lean * (Y - a), a); x.quadraticCurveTo(X + u * w * 1.1 + lean * (Y - a) * 1.2, (a + b) / 2, X + u * w * .8 + lean * (Y - b), b); x.stroke(); }
  const tips = []; const br = (a, b, ang, L, W, d) => { const ex = a + Math.cos(ang) * L, ey = b + Math.sin(ang) * L; x.strokeStyle = css(cork ? mix(cork, cols[0], .3) : cols[1]); x.lineWidth = W; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(ang + .4) * L * .5, b + Math.sin(ang + .4) * L * .5, ex, ey); x.stroke(); if (!d) tips.push([ex, ey]); else { br(ex, ey, ang - .3 - r() * .4, L * .72, W * .6, d - 1); br(ex, ey, ang + .3 + r() * .4, L * .7, W * .6, d - 1); } };
  for (let i = 0; i < k; i++) { const u = .58 + i / k * .42, s = i % 2 ? 1 : -1; br(X + lean * h * u, Y - h * u, -Math.PI / 2 + s * (.5 + r() * .5), h * .2, w * .3, 1); }
  return tips.concat([[tx, Y - h]]);
}
function toad(x, X, Y, s, col, lit) {      // fungo luminoso
  x.strokeStyle = css(mix(hex(lit), [255, 255, 255], .4), .9); x.lineWidth = s * .22; x.lineCap = 'round'; x.beginPath(); x.moveTo(X, Y + 4); x.quadraticCurveTo(X + s * .1, Y - s * .4, X, Y - s * .8); x.stroke();
  const g = x.createLinearGradient(0, Y - s * 1.5, 0, Y - s * .7); g.addColorStop(0, col); g.addColorStop(1, lit); x.fillStyle = g; x.beginPath(); x.moveTo(X - s * .8, Y - s * .7); x.quadraticCurveTo(X - s * .6, Y - s * 1.55, X, Y - s * 1.55); x.quadraticCurveTo(X + s * .6, Y - s * 1.55, X + s * .8, Y - s * .7); x.quadraticCurveTo(X, Y - s * .5, X - s * .8, Y - s * .7); x.fill();
  x.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, b, c] of [[-.3, -1.05, .11], [.15, -1.25, .13], [.42, -.95, .08]]) { x.beginPath(); x.ellipse(X + a * s, Y + b * s, c * s, c * s * .7, 0, 0, TAU); x.fill(); }
}
function fern(x, r, X, Y, s, col) { x.strokeStyle = col; x.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .34 + r() * .1, L = s * (.75 + r() * .35), ex = X + Math.cos(a) * L, ey = Y + Math.sin(a) * L * .85 + Math.abs(i - 3) * s * .07; x.lineWidth = Math.max(1, s * .02); const mx = X + Math.cos(a) * L * .5, my = Y + Math.sin(a) * L * .75; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(mx, my, ex, ey); x.stroke(); for (let q = 2; q < 12; q++) { const u = q / 12, px = (1 - u) ** 2 * X + 2 * u * (1 - u) * mx + u * u * ex, py = (1 - u) ** 2 * Y + 2 * u * (1 - u) * my + u * u * ey, l = s * .17 * (1 - u * .8); x.lineWidth = Math.max(1.2, s * .03 * (1 - u * .5)); for (const d of [-1, 1]) { x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a + d * 1.05) * l, py + Math.sin(a + d * 1.05) * l); x.stroke(); } } } }
// domus de janas: porticina scavata nella roccia, con la luce accesa
function domus(x, X, Y, s, rock, warm = '#ffc46a') {
  const r = rng(X | 0); x.fillStyle = css(rock); x.beginPath(); x.moveTo(X - s * 1.3, Y + 8); x.quadraticCurveTo(X - s * 1.25, Y - s * .9, X - s * .6, Y - s * 1.35); x.quadraticCurveTo(X, Y - s * 1.75, X + s * .7, Y - s * 1.3); x.quadraticCurveTo(X + s * 1.35, Y - s * .8, X + s * 1.4, Y + 8); x.fill();
  x.fillStyle = css(mix(rock, [255, 255, 255], .14)); x.beginPath(); x.moveTo(X - s * .6, Y - s * 1.35); x.quadraticCurveTo(X, Y - s * 1.75, X + s * .7, Y - s * 1.3); x.quadraticCurveTo(X, Y - s * 1.45, X - s * .6, Y - s * 1.35); x.fill();
  for (const [q, c] of [[1, mix(rock, [0, 0, 0], .45)], [.8, mix(rock, [0, 0, 0], .15)]]) { x.fillStyle = css(c); x.fillRect(X - s * .42 * q, Y - s * .95 * q, s * .84 * q, s * .95 * q + 3); }
  const g = x.createLinearGradient(0, Y - s * .7, 0, Y); g.addColorStop(0, '#fff3c4'); g.addColorStop(1, warm); x.fillStyle = g; x.fillRect(X - s * .22, Y - s * .62, s * .44, s * .62 + 3); x.strokeStyle = css(mix(rock, [0, 0, 0], .3)); x.lineWidth = s * .035; x.beginPath(); for (const d of [-1, 1]) { x.moveTo(X, Y - s * 1.02); x.quadraticCurveTo(X + d * s * .3, Y - s * 1.35, X + d * s * .42, Y - s * 1.12); } x.stroke();
}

const woodCache = new Map(); let woodMood = 0;
function bakeWood(k, i, sc) {              // i = 0 (lontano) … 3 (vicino), 4 = primo piano
  const id = k + '_' + woodMood + '_' + i + '_' + sc; if (woodCache.has(id)) return woodCache.get(id);
  const V = WOODS[k], ss = i === 4 ? .13 : sc; let cv = mkCanvas(FP * ss, FH * ss); const x = cv.getContext('2d'), fog = hex(V.fog), dark = hex(V.dark), dep = [.16, .36, .62, .88, 1][i], LF = H3(V.leaf), BK = H3(V.bark), leaf = LF.map(c => mix(fog, c, Math.min(1, dep * 1.12))), bark = BK.map(c => mix(fog, c, Math.min(1, dep * 1.08))); x.scale(ss, ss);
  const ph = [hash(k, i) * 9, hash(i, k + 3) * 9], base = [830, 880, 925, 985][i], amp = [90, 70, 46, 30][i], gy = X => { const u = X / FP * TAU; return base - amp * (.5 * Math.sin(u * 2 + ph[0]) + .35 * Math.sin(u * 5 + ph[1])); };
  // ogni elemento vicino al bordo è ripetuto dall'altra parte, così la tela si ripete senza giunture
  const put = (X, m, fn) => { X = (X % FP + FP) % FP; for (const o of [0, X < m ? FP : -FP]) if (!o || X < m || X > FP - m) { x.save(); x.translate(X + o, 0); fn(rng((X * 7 + i * 131 + k * 977) | 0), X); x.restore(); } };
  if (i < 4) {
    const ground = () => { const g = x.createLinearGradient(0, base - amp, 0, base + 260); g.addColorStop(0, css(mix(fog, mix(dark, LF[1], .45), dep))); g.addColorStop(1, css(mix(fog, dark, dep * .7))); x.fillStyle = g; x.beginPath(); x.moveTo(0, FH); for (let X = 0; X <= FP; X += 20) x.lineTo(X, gy(X)); x.lineTo(FP, FH); x.fill(); };
    if (i === 0) {                         // colline e chiome tonde lontane, un nuraghe che spunta
      const NX = [0, 1320, 1740, 1760][k]; ground(); for (let n = 0; n < 40; n++) put(n * 65 + hash(n, k) * 40, 140, (r, X) => { if (Math.abs(X - NX) > 210) crown(x, r, 0, gy(X) - 18, 46 + r() * 50, 44 + r() * 56, leaf, 70); });
      put(NX, 420, () => { const Y = gy(NX) - 26, C = mix(fog, dark, .42), D = mix(fog, dark, .3); x.fillStyle = css(D); x.beginPath(); x.moveTo(-400, Y + 130); x.quadraticCurveTo(-190, Y - 6, 0, Y - 10); x.quadraticCurveTo(190, Y - 6, 400, Y + 130); x.fill();
        for (const [d, h, w] of [[-96, 104, 50], [92, 88, 46], [0, 190, 72]]) { x.fillStyle = css(C); x.beginPath(); x.moveTo(d - w, Y + 6); x.quadraticCurveTo(d - w * .8, Y - h * .6, d - w * .66, Y - h); x.lineTo(d - w * .78, Y - h - 14); x.lineTo(d + w * .78, Y - h - 14); x.lineTo(d + w * .66, Y - h); x.quadraticCurveTo(d + w * .8, Y - h * .6, d + w, Y + 6); x.fill(); x.strokeStyle = css(D, .7); x.lineWidth = 2; for (let q = 14; q < h; q += 15) { x.beginPath(); x.moveTo(d - w * .85 + q * .1, Y - q); x.lineTo(d + w * .85 - q * .1, Y - q); x.stroke(); } }
        x.fillStyle = '#ffe2a0'; for (const [d, h, b] of [[0, 0, 13], [0, 112, 7]]) { x.beginPath(); x.moveTo(d - b, Y - h); x.lineTo(d - b * .5, Y - h - b * 2.4); x.lineTo(d + b * .5, Y - h - b * 2.4); x.lineTo(d + b, Y - h); x.fill(); } });
    } else {
      const N = [0, 11, 8, 5][i], hh = [0, 430, 660, 1000][i], ww = [0, 17, 33, 62][i];
      for (let n = 0; n < N; n++) put((n + .5 + (hash(n, k * 3 + i) - .5) * .7) * FP / N, 620, (r, X) => {
        const h = hh * (.82 + r() * .3), w = ww * (.8 + r() * .5), Y = gy(X) + 14, lean = (r() - .5) * .16, tips = trunk(x, r, 0, Y, h, w, bark, lean, i === 3 ? 3 : 4, k === 2 && mix(fog, hex('#8d8570'), dep));
        for (const [a, b] of tips) crown(x, r, a, b - 10, h * .17 + 30, h * .115 + 22, leaf, [0, 150, 260, 420][i]);
        if (k === 3) for (const [a, b] of tips) for (let q = 0; q < 7; q++) { const L = 40 + r() * h * .13, px = a + (r() - .5) * h * .34; for (let u = 0; u < L; u += 6) { x.fillStyle = css(leaf[1 + (r() * 3 | 0)], .85); x.beginPath(); x.ellipse(px + Math.sin(u * .05) * 4, b + 20 + u, 5 * (1 - u / L) + 1.5, 4, 0, 0, TAU); x.fill(); } }   // glicini
        if (i > 1 && k === 1) for (let q = 0; q < 5; q++) { const Q = Y - h * (.08 + q * .06), d = q % 2 ? 1 : -1; x.save(); x.translate(lean * (Y - Q) + d * w * .42, Q); x.fillStyle = css(mix(fog, hex('#ffb870'), dep)); x.beginPath(); x.ellipse(d * 7, 0, 15, 5, d * -.1, 0, TAU); x.fill(); x.restore(); }
        if (i === 3) for (let q = 0; q < 6; q++) { const px = (r() - .5) * 460, L = 120 + r() * 330; x.strokeStyle = css(leaf[0], .8); x.lineWidth = 2.4; x.beginPath(); x.moveTo(px, Y - h); x.quadraticCurveTo(px + 18, Y - h + L * .6, px + (r() - .5) * 30, Y - h + L); x.stroke(); for (let u = .1; u < 1; u += .09) { x.fillStyle = css(leaf[1 + (r() * 2 | 0)]); x.beginPath(); x.ellipse(px + 12 * Math.sin(u * 3), Y - h + L * u, 6, 3.4, r() * 3, 0, TAU); x.fill(); } }
      });
      ground();
      for (let n = 0; n < 26; n++) put(n * 100 + hash(n, i) * 90, 160, (r, X) => { if (r() < .55) fern(x, r, 0, gy(X) + 8, [0, 34, 56, 84][i] * (.7 + r() * .6), css(leaf[r() < .5 ? 1 : 2])); else crown(x, r, 0, gy(X) + 2, [0, 40, 62, 90][i], [0, 20, 30, 40][i], leaf, 60); });
      if (k !== 2) for (let n = 0; n < 9; n++) put(n * 290 + hash(n, i + 5) * 200, 120, (r, X) => { for (let q = 0; q < 3; q++) toad(x, (q - 1) * 24 * i * .5, gy(X) + 10, (9 + r() * 14) * (.5 + i * .3), k === 1 ? '#ff8fb4' : '#8f7bff', k === 1 ? '#ffe6c4' : '#e6dcff'); });
      if (i === 2) for (const X of [430, 1500, 2230]) put(X, 200, () => domus(x, 0, gy(X) + 14, 66, mix(fog, mix(dark, BK[1], .5), .72)));
      if (i === 3) { x.globalCompositeOperation = 'destination-over'; const g = x.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, css(leaf[0], .85)); g.addColorStop(1, css(leaf[0], 0)); x.fillStyle = g; x.fillRect(0, 0, FP, 240); x.globalCompositeOperation = 'source-over'; }
    }
    x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, 380, 0, base + 60); g.addColorStop(0, css(fog, 0)); g.addColorStop(1, css(fog, [.55, .5, .36, .2][i])); x.fillStyle = g; x.fillRect(0, 0, FP, FH);
  } else {                                 // primo piano: sagome sfocate di felci, rami e foglie
    const ink = mix(dark, [0, 0, 0], .25);
    for (let n = 0; n < 9; n++) put(n * 290 + hash(n, 77) * 150, 340, r => { if (r() < .6) fern(x, r, 0, 1130, 210 + r() * 110, css(ink)); else crown(x, r, 0, 1130, 170, 80, [ink, ink, mix(ink, LF[1], .3), mix(ink, LF[1], .5)], 60); });
    for (let n = 0; n < 5; n++) put(n * 520 + hash(n, 78) * 260, 420, r => { crown(x, r, 0, 150, 250, 74, [ink, ink, mix(ink, LF[1], .35), mix(ink, LF[2], .5)], 120); for (let q = 0; q < 4; q++) { const px = (r() - .5) * 420, L = 90 + r() * 150; x.strokeStyle = css(ink); x.lineWidth = 4; x.beginPath(); x.moveTo(px, 170); x.quadraticCurveTo(px + 20, 170 + L * .6, px, 170 + L); x.stroke(); } });
  }
  if (i === 4) for (const z of [.26, .5]) { const v = mkCanvas(FP * z, FH * z), q = v.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(cv, 0, 0, v.width, v.height); cv = v; }   // sfocatura senza filtri (Safari non li ha)
  woodCache.set(id, cv); return cv;
}
const freeWoods = k => { for (const id of [...woodCache.keys()]) if (!id.startsWith(k + '_' + woodMood + '_')) woodCache.delete(id); };

function drawPlane(c, W, H, cam, k, i, sc, par) {
  const cv = bakeWood(k, i, sc), oy = H * .5 - 705 - (cam.y - 800) * par * .55, ox = -((cam.x * par + i * 830) % FP + FP) % FP;
  for (let x = ox; x < W; x += FP) c.drawImage(cv, x, oy, FP + .5, FH); return oy;
}
// lo sfondo è composto alla risoluzione a cui sono dipinti i piani, poi ingrandito una volta sola
let backCv = null;
function forestBack(c, W, H, cam, k, dawn, t, view) {
  const z = Math.min(view, .8), w = Math.ceil(W * z), h = Math.ceil(H * z); backCv ||= mkCanvas(w, h); if (backCv.width !== w || backCv.height !== h) { backCv.width = w; backCv.height = h; }
  const x = backCv.getContext('2d', { alpha: false }); x.setTransform(z, 0, 0, z, 0, 0); drawForest(x, W, H, cam, k, dawn, t); c.drawImage(backCv, 0, 0, w / z, h / z);
}
function drawForest(c, W, H, cam, k, dawn, t, sc = .72) {
  const V = WOODS[k], m = n => mix(hex(V[n]), hex(V.win[n]), dawn), fog = mix(hex(V.fog), m('low'), dawn * .5);
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, css(m('top'))); g.addColorStop(.48, css(m('mid'))); g.addColorStop(.82, css(m('low'))); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (V.stars) { c.fillStyle = '#fff'; for (const s of stars) { c.globalAlpha = (1 - dawn * .7) * (.35 + .35 * Math.sin(t * 1.3 + s[3])); c.fillRect(s[0] * W, s[1] * H, s[2], s[2]); } c.globalAlpha = 1; }
  const sx = W * V.at[0] - (cam.x - (LV.n ? 0 : WX[k] * T)) * .014, sy = H * V.at[1] - (cam.y - 800) * .03, sr = H * V.at[2];
  c.globalCompositeOperation = 'lighter'; drawGlow(c, sx, sy, H * 1.05, V.halo, .55 + dawn * .2); drawGlow(c, sx, sy, sr * 3.4, V.sun, .55); c.globalCompositeOperation = 'source-over';
  c.fillStyle = V.sun; c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill(); if (k === 3) { c.save(); c.clip(); c.fillStyle = 'rgba(214,150,214,.3)'; for (const [a, b, q] of [[-.35, -.2, .26], [.25, .3, .32], [.3, -.42, .16], [-.2, .5, .18]]) { c.beginPath(); c.arc(sx + a * sr, sy + b * sr, q * sr, 0, TAU); c.fill(); } c.restore(); }
  const cl = cloudSprite(fog), PAR = [.05, .12, .22, .4];
  const mist = (i, y, a) => { for (let n = 0; n < 4; n++) { const w = 820 + n * 150, sp = W + w * 2, x = ((n * 737 + i * 311 + t * (5 + i * 4) - cam.x * PAR[i] * 1.1) % sp + sp) % sp - w; c.globalAlpha = a; c.drawImage(cl, x, y + hash(n, i) * 60, w, 210); } c.globalAlpha = 1; };
  for (let i = 0; i < 4; i++) {
    const oy = drawPlane(c, W, H, cam, k, i, sc, PAR[i]);
    if (k === 2 && i === 1) for (const [X, h, w] of [[620, 300, 46], [1950, 380, 60]]) {   // cascate
      for (let x = ((X - cam.x * .17) % 2200 + 2200) % 2200 - 200; x < W + 100; x += 2200) { const y = oy + 470, q = c.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,.62)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(x, y, w, h); c.strokeStyle = '#fff'; c.lineWidth = 2; for (let n = 0; n < 9; n++) { const u = (hash(n, X) + t * .55) % 1; c.globalAlpha = .6 * Math.sin(u * Math.PI); c.beginPath(); c.moveTo(x + w * (.15 + n * .08), y + h * u * .85); c.lineTo(x + w * (.15 + n * .08), y + h * (u * .85 + .15)); c.stroke(); } c.globalAlpha = 1; drawGlow(c, x + w / 2, y + h, 110, '#ffffff', .5); }
    }
    if (k === 3 && i === 1) {              // il lago: riflette tutto ciò che è già dipinto
      const y = oy + 872, h = Math.max(0, H - y); if (h > 4 && y > 40) { const cvs = c.canvas, z = cvs.height / H, q = Math.min(h, y); c.save(); c.translate(0, y); c.scale(1, -1); c.globalAlpha = .82; c.drawImage(cvs, 0, (y - q) * z, cvs.width, q * z, 0, -q, W, q); c.restore(); g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, css(fog, .5)); g.addColorStop(.25, css(m('mid'), .3)); g.addColorStop(1, css(m('top'), .75)); c.fillStyle = g; c.fillRect(0, y, W, h);
        c.globalCompositeOperation = 'lighter'; c.strokeStyle = V.sun; c.lineCap = 'round'; for (let n = 0; n < 46; n++) { const u = hash(n, 5), Y = y + 5 + u * u * h, s = 10 + u * 60, X = sx + (hash(n, 6) - .5) * (60 + u * 330) + Math.sin(t * .8 + n) * 9; c.globalAlpha = .16 + .3 * Math.max(0, Math.sin(t * 1.6 + n * 1.7)); c.lineWidth = 1.2 + u * 2.4; c.beginPath(); c.moveTo(X - s, Y); c.lineTo(X + s, Y); c.stroke(); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    }
    mist(i, oy + [760, 800, 850, 930][i], [.5, .42, .34, .22][i]);
    if (i === 2) {                         // lame di luce tra i tronchi
      c.globalCompositeOperation = 'lighter'; for (let n = 0; n < 8; n++) { const X = ((n * 263 + hash(n, 9) * 150 - cam.x * .16) % (W + 700) + W + 700) % (W + 700) - 250, w = 26 + hash(n, 3) * 74, a = (.1 + .07 * Math.sin(t * .35 + n * 2)) * (1 + dawn * .8), D = (X - sx) * .32; for (const e of [1, .55]) { g = c.createLinearGradient(0, 0, 0, H * .95); g.addColorStop(0, css(hex(V.ray), a)); g.addColorStop(1, css(hex(V.ray), 0)); c.fillStyle = g; c.beginPath(); c.moveTo(X - w * e * .5, -10); c.lineTo(X + w * e * .5, -10); c.lineTo(X + D + w * e * 1.5, H); c.lineTo(X + D - w * e * 1.5, H); c.fill(); } } c.globalCompositeOperation = 'source-over';
    }
  }
}
// ---------- cose vive del bosco ----------
function motes(c, W, H, cam, k, t, dawn) { // lucciole, foglie d'oro, petali
  const M = WOODS[k].mote; if (k === 1) c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 54; i++) { const d = .45 + hash(i, 1) * 1.1, wx = k === 1 ? Math.sin(t * .5 + i * 2) * 40 : t * (18 + 26 * hash(i, 5)), wy = k === 1 ? Math.sin(t * .7 + i) * 34 : t * (20 + 22 * hash(i, 7)), X = ((hash(i, 2) * W * 1.5 + wx - cam.x * d) % (W + 60) + W + 60) % (W + 60) - 30, Y = ((hash(i, 3) * H + wy - cam.y * d) % (H + 60) + H + 60) % (H + 60) - 30;
    if (k === 1) { const b = Math.max(0, Math.sin(t * (1 + hash(i, 8)) + i * 3)); drawGlow(c, X, Y, 9 + d * 9, M[i % 3], b * .85); drawGlow(c, X, Y, 3 + d * 2, '#ffffff', b); }
    else { c.save(); c.translate(X, Y); c.rotate(t * (.6 + hash(i, 4)) + i); c.scale(1, .35 + .65 * Math.abs(Math.sin(t * 1.4 + i))); c.globalAlpha = .55 + d * .25; c.fillStyle = M[i % 3]; c.beginPath(); c.ellipse(0, 0, 3 + d * 3.2, 1.6 + d * 1.9, 0, 0, TAU); c.fill(); c.restore(); } }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
function drawShroom(c, m, sq, t, k) {
  const V = k === 1 ? ['#ff5f93', '#ffd2b0'] : ['#8f6bff', '#e9dcff']; c.save(); c.translate(m.x, m.y); c.scale(1 + sq * .3, 1 - sq * .45 + Math.sin(t * 2 + m.x) * .015); c.globalCompositeOperation = 'lighter'; drawGlow(c, 0, -22, 105, V[0], .55 + Math.abs(sq) * .4); c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#ffeede'; c.beginPath(); c.moveTo(-11, 4); c.quadraticCurveTo(-7, -12, -9, -20); c.lineTo(9, -20); c.quadraticCurveTo(7, -12, 12, 4); c.fill(); let g = c.createLinearGradient(0, -48, 0, -14); g.addColorStop(0, V[0]); g.addColorStop(1, V[1]); c.fillStyle = g; c.beginPath(); c.moveTo(-40, -17); c.bezierCurveTo(-36, -42, -16, -47, 0, -47); c.bezierCurveTo(16, -47, 36, -42, 40, -17); c.quadraticCurveTo(0, -7, -40, -17); c.fill();
  c.strokeStyle = 'rgba(120,40,70,.35)'; c.lineWidth = 1.3; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 5, -13); c.lineTo(i * 10, -16); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.85)'; for (const [a, b, r] of [[-20, -30, 4.5], [-3, -38, 5.5], [16, -32, 4], [28, -23, 2.6], [-31, -22, 2.4]]) { c.beginPath(); c.ellipse(a, b, r * 1.2, r * .75, 0, 0, TAU); c.fill(); } c.restore();
}
function drawLeaf(c, e, a, t, k) {         // a = secondi da quando la si è toccata
  const on = a < .75, gone = a >= .75 && a < 3, V = k === 3 ? ['#ffd0e6', '#c0569c', '#7a2f74'] : k === 2 ? ['#ffe99c', '#e09a2e', '#7d4318'] : ['#f7de82', '#8d9a34', '#4f5d22']; if (gone && a > 1.4) { c.globalAlpha = .18; } c.save(); c.translate(e.x + e.w / 2 + (on ? Math.sin(t * 50) * 2.5 : 0), e.y + (gone ? Math.min(1, a - .75) ** 2 * 260 : Math.sin(t * 1.5 + e.x) * 1.5)); if (gone) { c.globalAlpha = clamp(1.35 - a, 0, 1); c.rotate((a - .75) * .7); } const w = e.w / 2 + 8;
  c.fillStyle = V[2]; c.beginPath(); c.moveTo(-w, 2); c.quadraticCurveTo(-w * .3, 30, w, 3); c.quadraticCurveTo(0, 10, -w, 2); c.fill(); const g = c.createLinearGradient(0, -8, 0, 14); g.addColorStop(0, V[0]); g.addColorStop(1, V[1]); c.fillStyle = g; c.beginPath(); c.moveTo(-w, 2); c.quadraticCurveTo(-w * .4, -9, w + 9, 0); c.quadraticCurveTo(w * .3, 17, -w, 2); c.fill(); c.strokeStyle = V[2]; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-w, 2); c.quadraticCurveTo(0, 3, w, 1); for (let i = -3; i < 4; i++) { c.moveTo(i * 13, 2.5); c.lineTo(i * 13 + 9, 8); } c.stroke(); c.strokeStyle = 'rgba(255,255,235,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w + 3, 0); c.quadraticCurveTo(-w * .4, -7, w, -1); c.stroke(); c.restore(); c.globalAlpha = 1;
}
function drawSeed(c, m, ready, t) {
  const y = m.y + Math.sin(t * 2 + m.x) * 5; if (!ready) { c.strokeStyle = 'rgba(255,240,255,.45)'; c.lineWidth = 1.5; c.setLineDash([4, 6]); c.beginPath(); c.arc(m.x, y, 13, 0, TAU); c.stroke(); c.setLineDash([]); return; }
  c.globalCompositeOperation = 'lighter'; drawGlow(c, m.x, y, 78, '#ff9fe0', .7); drawGlow(c, m.x, y, 30, '#ffffff', .8); c.globalCompositeOperation = 'source-over'; c.save(); c.translate(m.x, y); c.rotate(t * .8); for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.fillStyle = i % 2 ? '#ffd6ef' : '#ffffff'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(7, -8, 0, -18); c.quadraticCurveTo(-7, -8, 0, 0); c.fill(); } c.fillStyle = '#ffd36e'; c.beginPath(); c.arc(0, 0, 4.5, 0, TAU); c.fill(); c.restore();
}
function drawSpring(c, p, on, t, k) {      // il punto di riposo: una domus che si accende
  domus(c, p.x + 46, p.y, 40, woodMood ? mix(hex(WOODS[k].bark[1]), [255, 255, 255], .12) : hex(k === 1 ? '#2a5e68' : k === 2 ? '#8a7358' : '#6b4a86'), on > .5 ? '#ffc46a' : '#8a6a5a'); if (on > .02) { c.globalCompositeOperation = 'lighter'; drawGlow(c, p.x + 46, p.y - 14, 130 + Math.sin(t * 6) * 5, '#ffb45c', .7 * on); c.globalCompositeOperation = 'source-over'; }
}
function heartTree(x, k, X, Y) {           // il grande albero in fondo al bosco (dipinto nel terreno)
  const V = WOODS[k], r = rng(k * 71), LF = H3(V.leaf), tips = trunk(x, r, X + 95, Y + 6, 560, 92, H3(V.bark), -.05, 6, k === 2 && hex('#8d8570'));
  for (const [a, b] of tips) crown(x, r, a, b, 145, 92, LF, 420); crown(x, r, X + 70, Y - 600, 260, 130, LF, 900);
}
function drawHeart(c, k, h, dawn, t) {
  const X = h.x + 82, Y = h.y - 170, V = WOODS[k], p = 1 + Math.sin(t * 2.2) * .08; c.globalCompositeOperation = 'lighter'; drawGlow(c, X, Y, (120 + dawn * 520) * p, V.halo, .75); drawGlow(c, X, Y, (42 + dawn * 60) * p, '#ffffff', .95);
  if (dawn > .02) for (let i = 0; i < 90; i++) { const a = hash(i, k) * TAU, q = Math.sqrt(hash(i, 4)), u = clamp(dawn * 3 - hash(i, 6) * 1.6, 0, 1); drawGlow(c, h.x + 70 + Math.cos(a) * q * 380, h.y - 560 + Math.sin(a) * q * 230, 14 + hash(i, 7) * 26, V.mote[i % 3], u * (.6 + .4 * Math.sin(t * 2 + i))); }
  c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(X, Y - 17 * p); c.quadraticCurveTo(X + 13 * p, Y, X, Y + 17 * p); c.quadraticCurveTo(X - 13 * p, Y, X, Y - 17 * p); c.fill();
}
const WTREES = [[1, 9, 32, 330, 1], [1, 20.5, 30, 190, -1], [1, 38, 25, 150, 1], [1, 62.5, 31, 250, -1], [1, 81, 20, 180, 1], [1, 103.5, 19, 200, -1], [2, 5, 34, 260, 1], [2, 14.5, 34, 210, -1], [2, 40.5, 27, 260, -1], [2, 54, 14, 150, 1], [2, 82.5, 14, 210, -1], [2, 100, 30, 300, -1], [3, 6, 30, 300, 1], [3, 38, 29, 250, -1], [3, 56, 14, 180, 1], [3, 83, 12, 200, -1]];
// ---------- la fuga ----------
function drawChase(c, X, cam, Vw, Vh, t, k) { // il muro di Silenzio: X = fronte, k = presenza (0..1)
  if (X < cam.x - 260) return; const y0 = cam.y - 30, y1 = cam.y + Vh + 30; c.save(); c.globalAlpha = k;
  const g = c.createLinearGradient(X - 40, 0, X + 230, 0); g.addColorStop(0, 'rgba(10,4,24,.85)'); g.addColorStop(1, 'rgba(10,4,24,0)'); c.fillStyle = g; c.fillRect(X - 40, y0, 270, y1 - y0);
  for (let r = 0; r < 3; r++) {            // fronte ribollente, tre strati
    c.fillStyle = ['rgba(92,30,104,.6)', 'rgba(44,14,70,.9)', '#0b0518'][r]; c.beginPath(); c.moveTo(cam.x - 60, y0); const o = 34 - r * 30;
    for (let y = y0; y <= y1; y += 16) c.lineTo(X + o + Math.sin(y * .021 + t * (2.4 + r)) * 17 + Math.sin(y * .053 - t * (3.6 - r)) * 10, y); c.lineTo(cam.x - 60, y1); c.fill();
  }
  c.lineCap = 'round'; for (let i = 0; i < 16; i++) { // dita di fuliggine che cercano davanti
    const y = y0 + ((i + .5) / 16 + .03 * Math.sin(t * .7 + i * 4)) * (y1 - y0), L = 46 + 66 * (.5 + .5 * Math.sin(t * 2.2 + i * 2.4)), b = Math.sin(t * 1.9 + i) * 30, w = 9 + hash(i, 2) * 8; c.fillStyle = '#0b0518'; c.beginPath(); c.moveTo(X - 80, y - w * 1.5); c.quadraticCurveTo(X + L * .5, y - w * .6 + b, X + L, y + b * 1.3); c.quadraticCurveTo(X + L * .5, y + w * .8 + b, X - 80, y + w * 1.5); c.fill();
  }
  for (let i = 0; i < 7; i++) {            // maschere mute che guardano avanti
    const y = y0 + (i + .5 + .2 * Math.sin(t + i * 2)) / 7 * (y1 - y0), s = 1 + hash(i, 5) * .9, x = X - 44 - hash(i, 9) * 70 + Math.sin(t * 1.7 + i * 3) * 14; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.3 + i) * .16); c.scale(s, s); drawGlow(c, 0, 0, 34, '#b0324e', .5 * k); c.globalAlpha = k; c.fillStyle = '#e9dcea'; c.beginPath(); c.ellipse(0, 0, 12, 15, 0, 0, TAU); c.fill(); c.fillStyle = '#12081f'; c.beginPath(); c.ellipse(-2, -3, 2.6, 4.6, .3, 0, TAU); c.ellipse(6, -3, 2.4, 4.6, -.3, 0, TAU); c.fill(); c.strokeStyle = '#b0324e'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(-3, 7); c.lineTo(8, 7); for (const q of [-1, 2.5, 6]) { c.moveTo(q, 5); c.lineTo(q, 9); } c.stroke(); c.restore(); }
  c.restore();
}
WTREES.push([1, 129, 30, 230, -1], [1, 141.5, 28, 190, 1], [1, 157, 24, 160, -1], [1, 171, 28, 240, 1]);
