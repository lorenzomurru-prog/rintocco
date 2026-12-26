'use strict';
// Janas: la notte dei fuochi. Neve, ghiaccio, bracieri, pire, campanacci che dondolano e giganti in sfilata.
MOODS[4] = [null,
  { top: '#06202f', mid: '#2a6a86', low: '#b4e4e4', fog: '#86c4cf', dark: '#0a2230', leaf: ['#12303f', '#2b6076', '#7db6c4', '#f2ffff'], bark: ['#0e2230', '#345a6c', '#173442'], sun: '#f4ffff', halo: '#a8f0f4', at: [.34, .24, .06], stars: 1, ray: '#d0fbff', snow: '#dcf6f8',
    soil: ['#24495c', '#0a1b28'], moss: ['#5f9fb0', '#b8e2e8', '#ffffff'], grass: ['#2f6072', '#74abb8', '#d9f6f8'], mote: ['#ffffff', '#ffb35c', '#cdf6ff'], water: ['#c8f4f8', '#2f7f98', '#0b2c3e'] },
  { top: '#170a30', mid: '#6b2546', low: '#ff9a58', fog: '#c46a5a', dark: '#1e0e28', leaf: ['#2c1838', '#5c2f4e', '#b06c80', '#ffe6d6'], bark: ['#1e1028', '#573048', '#2b1734'], sun: '#fff0dc', halo: '#ff9a5c', at: [.72, .22, .05], stars: 1, ray: '#ffc79a', snow: '#f0c4b4',
    soil: ['#3e2748', '#150c24'], moss: ['#96607a', '#dfb6bb', '#fff4ec'], grass: ['#58334f', '#a06577', '#ffdccb'], mote: ['#fff4ec', '#ff9a4a', '#ffd9a0'], water: ['#ffcfae', '#8a3f5e', '#26102e'] },
];

// ---------- neve e ghiaccio ----------
function drawIce(c, e, t) {                // lastra lucida sopra la terra
  const g = c.createLinearGradient(0, e.y - 5, 0, e.y + 26); g.addColorStop(0, '#ffffff'); g.addColorStop(.2, '#b8ecff'); g.addColorStop(.6, 'rgba(96,176,232,.75)'); g.addColorStop(1, 'rgba(60,120,200,0)'); c.fillStyle = g;
  c.beginPath(); c.moveTo(e.x - 6, e.y + 3); c.quadraticCurveTo(e.x + 2, e.y - 4, e.x + 18, e.y - 3); c.lineTo(e.x + e.w - 18, e.y - 3); c.quadraticCurveTo(e.x + e.w - 2, e.y - 4, e.x + e.w + 4, e.y + 3); c.lineTo(e.x + e.w, e.y + 18); for (let a = e.w; a >= 0; a -= 22) c.lineTo(e.x + a, e.y + 15 + hash(a, e.x) * 13); c.closePath(); c.fill();
  c.save(); c.clip(); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < e.w / 46; i++) { const a = e.x + 14 + i * 46 + hash(i, e.x) * 20; c.lineWidth = 1.4 + hash(i, 3) * 2; c.beginPath(); c.moveTo(a, e.y + 13); c.lineTo(a + 12 + hash(i, 5) * 14, e.y + 1); c.stroke(); }
  const s = e.x + (t * 130) % (e.w + 500) - 120; c.globalCompositeOperation = 'lighter'; const q = c.createLinearGradient(s, 0, s + 90, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(s, e.y - 5, 90, 26); c.restore();
}
const slideArt = new WeakMap();
function slideCanvas(e) {                  // il fianco innevato: neve in alto, roccia che si perde nella nebbia
  let q = slideArt.get(e); if (q && q.id === woodMood) return q; const V = WOODS[4], s = .8, ys = e.p.map(p => p[1]), top = Math.min(...ys) - 30, x0 = e.x0 - 30, w = e.x1 - e.x0 + 60, h = Math.max(...ys) - top + 420, cv = mkCanvas(w * s, h * s), x = cv.getContext('2d'); x.scale(s, s); x.translate(-x0, -top);
  const at = X => slideAt(e, clamp(X, e.x0, e.x1))[0], free = [[e.x0, e.x0 - 34], [e.x1, e.x1 + 34]].map(([a, b]) => !solidT(Math.floor(b / T), Math.floor((at(a) + 24) / T))), slim = X => Math.min(free[0] ? .08 + (X - e.x0) / 300 : 1, free[1] ? .08 + (e.x1 - X) / 300 : 1, 1), line = (d, k = 0) => { x.moveTo(e.x0 - 14, at(e.x0) + d); for (let X = e.x0; X <= e.x1; X += 14) x.lineTo(X, at(X) + d + (k ? (hash(X | 0, k) - .5) * 18 : 0)); x.lineTo(e.x1 + 14, at(e.x1) + d); }, S0 = hex(V.soil[0]), S1 = hex(V.soil[1]);
  for (let n = 0; n < 12; n++) { x.globalAlpha = Math.min(1, (1 - n / 12) * 1.5); x.fillStyle = css(mix(S0, S1, n / 11)); x.beginPath(); for (let X = e.x0; X <= e.x1; X += 14) x.lineTo(X, at(X) + n * 33 * slim(X)); for (let X = e.x1; X >= e.x0; X -= 14) x.lineTo(X, at(X) + (n * 33 + 35) * slim(X)); x.closePath(); x.fill(); }
  for (let i = 0; i < w / 22; i++) { const X = e.x0 + hash(i, 4) * (w - 60), d = 50 + hash(i, 5) * 210 * slim(e.x0 + hash(i, 4) * (w - 60)), r = 14 + hash(i, 6) * 26; x.globalAlpha = slim(X) < .7 ? 0 : .22 * (1 - d / 300); x.fillStyle = hash(i, 7) < .5 ? V.moss[1] : '#080518'; x.beginPath(); x.moveTo(X - r * 1.6, at(X) + d + 6); x.lineTo(X - r * .5, at(X) + d - r * .7); x.lineTo(X + r * 1.2, at(X) + d - r * .3); x.lineTo(X + r * 1.7, at(X) + d + 9); x.fill(); }
  x.globalAlpha = 1; x.lineJoin = x.lineCap = 'round'; for (const [o, lw, col] of [[16, 34, css(hex(V.moss[0]), .8)], [9, 22, V.moss[1]], [3, 9, V.moss[2]]]) { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); line(o, o === 16 ? 5 : 0); x.stroke(); }
  x.strokeStyle = css(hex(V.leaf[2]), .5); x.lineWidth = 2; for (let i = 0; i < w / 60; i++) { const X = e.x0 + 20 + hash(i, 8) * (w - 130), m = slideAt(e, X)[1]; x.beginPath(); x.moveTo(X, at(X) + 9); x.lineTo(X + 46, at(X) + 9 + m * 46); x.stroke(); }
  slideArt.set(e, q = { cv, x: x0, y: top, w, h, id: woodMood }); return q;
}
const drawSlide = (c, e) => { const q = slideCanvas(e); c.drawImage(q.cv, q.x, q.y, q.w, q.h); };
function shard(c, x, y, w, h, g) {          // ghiacciolo sfaccettato con la punta in basso
  c.fillStyle = g || '#9adcff'; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.lineTo(x + w * .45, y + h * .55); c.lineTo(x + 1, y + h); c.lineTo(x - w * .6, y + h * .5); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(x - w * .7, y); c.lineTo(x - w * .1, y); c.lineTo(x, y + h * .82); c.lineTo(x - w * .4, y + h * .45); c.fill();
}
function drawDrop(c, e, a, t) {            // a = secondi da quando ha tremato
  const back = e.berg ? 6.7 : 3, grow = a > back ? clamp((a - back) / .7, 0, 1) : 1, q = a < .45 ? 0 : a - .45, fall = 1300 * q * q; if (a >= e.tl && a < back) return;
  const dx = a < .45 ? Math.sin(t * 70) * 2.6 : 0, y = e.y - 6 + (a < e.tl ? fall : 0); c.save(); c.translate(e.x + dx, y); c.scale(1, grow); const H = e.berg ? 60 : 52, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e6faff'); g.addColorStop(.5, '#7cc4f2'); g.addColorStop(1, '#d6f4ff');
  c.globalCompositeOperation = 'lighter'; drawGlow(c, 0, 24, e.berg ? 120 : 62, '#8fd8ff', a < e.tl ? .75 : .4 + .1 * Math.sin(t * 2 + e.x)); c.globalCompositeOperation = 'source-over';
  if (e.berg) { slab(c, 96, t); for (const [d, l] of [[-32, 34], [-8, 52], [18, 40], [38, 26]]) shard(c, d, 26, 8, l, g); } else { shard(c, -11, 0, 8, 30, g); shard(c, 11, 0, 7, 26, g); shard(c, 0, 0, 13, H, g); }
  c.restore(); if (a < .45) for (let i = 0; i < 4; i++) { const u = (a * 3 + i * .25) % 1; c.fillStyle = `rgba(230,248,255,${1 - u})`; c.fillRect(e.x - 26 + hash(i, e.x) * 52, e.y + 10 + u * 80, 3, 3); }
}
function slab(c, w) {                      // lastra: larga w, superficie a y = 0
  const g = c.createLinearGradient(0, 0, 0, 34); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, '#bfeaff'); g.addColorStop(1, '#3f86c8'); c.fillStyle = g; c.beginPath(); c.moveTo(-w / 2, 1); c.lineTo(-w * .3, -2); c.lineTo(w * .34, -1); c.lineTo(w / 2, 2); c.lineTo(w * .43, 21); c.lineTo(w * .16, 34); c.lineTo(-w * .2, 30); c.lineTo(-w * .42, 20); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w * .24, 1); c.lineTo(-w * .12, 27); c.moveTo(w * .2, 1); c.lineTo(w * .1, 30); c.stroke();
}
function drawBerg(c, e, X, Y, a, t) {      // a = secondi da quando galleggia
  c.save(); c.globalAlpha = clamp((6.9 - a) * 2, 0, 1); c.translate(X + e.w / 2, Y); c.rotate(Math.sin(t * 2.1 + e.x) * .03); if (a > 4.6) c.translate(Math.sin(t * 60) * 1.6, 0); slab(c, e.w + 14); c.restore();
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2; c.beginPath(); for (let q = -20; q <= e.w + 20; q += 12) c.lineTo(X + q, e.y + 26 + Math.sin(q * .09 + t * 3) * 2.5); c.stroke();
}
function drawIceWall(c, b, a, t) {         // a = secondi dallo scioglimento (< 0 = intero)
  const k = a < 0 ? 1 : 1 - clamp(a / .8, 0, 1); if (!k) return; const X = b.x, y0 = b.top, h = b.h; c.save(); c.globalAlpha = k; c.translate(X, b.y); c.scale(.6 + .4 * k, k); c.translate(-X, -b.y);
  c.globalCompositeOperation = 'lighter'; drawGlow(c, X, y0 + h / 2, h * .9, '#7fd0ff', .35); c.globalCompositeOperation = 'source-over';
  const g = c.createLinearGradient(X - 24, 0, X + 24, 0); g.addColorStop(0, '#e2f8ff'); g.addColorStop(.35, '#8ed2f6'); g.addColorStop(1, '#3a78c0'); c.fillStyle = g; c.beginPath(); c.moveTo(X - 25, b.y + 4); for (let q = 0; q <= 6; q++) c.lineTo(X - 21 - hash(q, X) * 9, b.y - q / 6 * h); for (let q = 6; q >= 0; q--) c.lineTo(X + 21 + hash(q, X + 5) * 9, b.y - q / 6 * h); c.lineTo(X + 25, b.y + 4); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); for (let q = 0; q < h / 34; q++) { const y = y0 + 16 + q * 34; c.moveTo(X - 17, y + 14); c.lineTo(X - 5 + hash(q, 2) * 12, y); c.moveTo(X + 2, y + 24); c.lineTo(X + 15, y + 10); } c.stroke();
  const Y = b.y - h * .45, p = .75 + .25 * Math.sin(t * 3); c.globalAlpha = k * p; c.globalCompositeOperation = 'lighter'; drawGlow(c, X, Y, 44, '#ff9a4a', .8 * p); c.globalCompositeOperation = 'source-over'; flame(c, X, Y + 13, 26, t); c.restore();   // il segno: ci vuole il fuoco
}
function flame(c, x, y, h, t, cols = ['#ff7a2c', '#ffb64a', '#fff0b8']) { cols.forEach((col, n) => { const H = h * (1 - n * .28) * (1 + .1 * Math.sin(t * (10 + n * 3))), W = h * (.3 - n * .085), k = Math.sin(t * 7 + n) * h * .1; c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - W * 1.7, y - H * .1, x - W * .9, y - H * .55, x + k, y - H); c.bezierCurveTo(x + W * 1.1, y - H * .5, x + W * 1.6, y - H * .1, x, y); c.fill(); }); }

// ---------- fuoco ----------
function drawBrazier(c, m, t) {
  c.strokeStyle = '#3d3348'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (const d of [-1, 0, 1]) { c.moveTo(m.x + d * 9, m.y - 26); c.lineTo(m.x + d * 19, m.y + 2); } c.stroke(); c.globalCompositeOperation = 'lighter'; drawGlow(c, m.x, m.y - 42, 150 + Math.sin(t * 8) * 6, '#ff8a36', .7); c.globalCompositeOperation = 'source-over'; flame(c, m.x - 9, m.y - 28, 30, t + 1); flame(c, m.x + 9, m.y - 28, 28, t + 2); flame(c, m.x, m.y - 27, 46, t);
  const g = c.createLinearGradient(m.x - 26, 0, m.x + 26, 0); g.addColorStop(0, '#8a6a5e'); g.addColorStop(.4, '#564452'); g.addColorStop(1, '#241c30'); c.fillStyle = g; c.beginPath(); c.moveTo(m.x - 27, m.y - 33); c.quadraticCurveTo(m.x, m.y - 6, m.x + 27, m.y - 33); c.closePath(); c.fill(); c.fillStyle = '#ffb35c'; c.fillRect(m.x - 25, m.y - 34, 50, 2.5);
}
function drawPyre(c, e, on, t) {           // il falò di sant'Antonio: ceppi ritti che aspettano la brace
  const { x, y } = e; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = (i - 4) / 4, h = 96 - Math.abs(a) * 34 + hash(i, x) * 16; c.strokeStyle = ['#4a3040', '#6b4448', '#36222f'][i % 3]; c.lineWidth = 13; c.beginPath(); c.moveTo(x + a * 46, y + 2); c.lineTo(x + a * 15, y - h); c.stroke(); if (on < .5) { c.strokeStyle = '#e6f0ff'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + a * 17 - 2, y - h - 4); c.lineTo(x + a * 21, y - h + 12); c.stroke(); } }
  c.strokeStyle = '#8a5a44'; c.lineWidth = 5; for (const h of [30, 62]) { c.beginPath(); c.moveTo(x - 40 + h * .32, y - h); c.quadraticCurveTo(x, y - h + 9, x + 40 - h * .32, y - h); c.stroke(); }
  if (on < .98) { c.globalCompositeOperation = 'lighter'; drawGlow(c, x, y - 40, 90, '#ff9a4a', (1 - on) * (.22 + .12 * Math.sin(t * 2.4))); c.globalCompositeOperation = 'source-over'; } if (on > .02) drawFire(c, x, y, 2.3, t + x, on);
}
function drawEmber(c, x, y, em, t) {       // la brace in mano, con il tempo che resta
  const k = em / EMBER, low = k < .3 && Math.sin(t * 16) > 0; c.globalCompositeOperation = 'lighter'; drawGlow(c, x, y - 8, 60 + 70 * k, '#ff8a36', .75); c.globalCompositeOperation = 'source-over'; if (!low) flame(c, x, y + 4, 15 + 15 * k, t); c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(20,10,30,.55)'; c.beginPath(); c.arc(x, y - 7, 23, 0, TAU); c.stroke(); c.lineWidth = 3; c.strokeStyle = k < .3 ? '#ff5d4a' : '#ffd38a'; c.beginPath(); c.arc(x, y - 7, 23, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke();
}

// ---------- campanacci e giganti ----------
function drawSwing(c, e, t) {
  const [X, Y] = logAt(e, t), px = e.x + e.w / 2, py = e.y, mx = X + e.w / 2, a = Math.atan2(mx - px, Y - py), w = e.w; c.lineCap = 'round';
  c.strokeStyle = '#3b2636'; c.lineWidth = 20; c.beginPath(); c.moveTo(px - 96, py - 4); c.lineTo(px + 96, py - 4); c.stroke(); c.strokeStyle = '#8a5a44'; c.lineWidth = 11; c.beginPath(); c.moveTo(px - 94, py - 7); c.lineTo(px + 94, py - 7); c.stroke(); c.strokeStyle = WOODS[4].moss[2]; c.lineWidth = 6; c.beginPath(); c.moveTo(px - 92, py - 15); c.lineTo(px + 92, py - 15); c.stroke();
  c.globalCompositeOperation = 'lighter'; drawGlow(c, mx, Y + 60, 190, '#ffb35c', .42); c.globalCompositeOperation = 'source-over'; for (const [lw, col] of [[9, '#3b2230'], [5, '#a8663c']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(px + d * 14, py); c.lineTo(mx + d * (w / 2 - 12), Y + 3); } c.stroke(); }
  c.save(); c.translate(mx, Y); c.rotate(-a * .35 * 0); const g = c.createLinearGradient(-w * .42, 0, w * .42, 0); g.addColorStop(0, '#7a3f1e'); g.addColorStop(.28, '#f0b35a'); g.addColorStop(.42, '#ffe8ae'); g.addColorStop(.62, '#c57a34'); g.addColorStop(1, '#5c2c1a');
  c.save(); c.translate(0, 14); c.rotate(-a * .5); c.fillStyle = g; c.beginPath(); c.moveTo(-w * .24, 0); c.quadraticCurveTo(-w * .4, 40, -w * .43, 96); c.lineTo(w * .43, 96); c.quadraticCurveTo(w * .4, 40, w * .24, 0); c.closePath(); c.fill(); c.strokeStyle = '#5c2c1a'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(70,30,20,.55)'; c.fillRect(-w * .36, 34, w * .72, 5); c.fillRect(-w * .4, 74, w * .8, 6); c.fillStyle = '#32182a'; c.beginPath(); c.ellipse(0, 96, w * .43, 8, 0, 0, TAU); c.fill(); c.strokeStyle = '#d9a468'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 94); c.lineTo(Math.sin(t * 5 + e.x) * 12, 112); c.stroke(); c.restore();
  c.fillStyle = '#5a3630'; c.beginPath(); c.roundRect(-w / 2, 1, w, 17, 7); c.fill(); c.fillStyle = '#b5764a'; c.beginPath(); c.roundRect(-w / 2, -1, w, 10, 5); c.fill(); c.fillStyle = WOODS[4].moss[2]; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(-w / 2 + 8 + i * (w - 16) / 8, 0, 9, 3.6, 0, 0, TAU); c.fill(); } c.restore();
}
const giantA = { phase: 0, sq: 0 };
function drawGiant(c, e, t) {              // un Mamuthone alto cinque passi; la pelle di pecora sulle spalle fa da sella
  const m = marchAt(e, t), [X, Y] = logAt(e, t), u = Math.min(1, (m - Math.floor(m)) / .55), al = clamp(Math.min(m / .4, (e.N - m) / .7), 0, 1), f = e.ax < 0 ? -1 : 1, s = 2.42, x = X + e.w / 2; if (al <= 0) return;
  c.save(); c.globalAlpha = al; c.globalCompositeOperation = 'lighter'; drawGlow(c, x, Y + 90, 210, '#ff8a3c', .34 * al); c.globalCompositeOperation = 'source-over'; c.globalAlpha = al; c.translate(x, Y + 200); c.scale(s, s); giantA.phase = (Math.floor(m) + u) * Math.PI; giantA.face = f; drawMam(c, 0, 0, { vx: f * K.mam.run * (u < 1 ? .9 : .15), ground: false, dash: 0, face: f }, giantA, t, { plain: true, ring: u < 1 ? .32 : 0, k: 1 }); c.restore();
  c.save(); c.globalAlpha = al; c.translate(x, Y); for (const [r, col, dy] of [[1, '#2b1c22', 6], [.93, '#8a7468', 2], [.86, '#efe2cf', -1]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-e.w * .54 * r, 4 + dy); c.quadraticCurveTo(-e.w * .5 * r, -3 + dy, 0, -3 + dy); c.quadraticCurveTo(e.w * .5 * r, -3 + dy, e.w * .54 * r, 4 + dy); for (let i = 0; i <= 10; i++) c.lineTo(e.w * .54 * r * (1 - i / 5), (i % 2 ? 24 : 15) * r + dy); c.closePath(); c.fill(); } c.restore();
}

// ---------- la grotta di ghiaccio ----------
let caveCv = null, caveOf = null;
function drawIceCave(c, q) {
  const X = q[0] * T, w = (q[1] - q[0]) * T, Y = (23 + OY) * T, h = 24 * T; if (caveOf !== q) {
    caveOf = q; const s = .42, r = rng(41), cv = mkCanvas(w * s, h * s), x = cv.getContext('2d'); x.scale(s, s); let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0f3d5c'); g.addColorStop(.4, '#1b6488'); g.addColorStop(1, '#071a2c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const a = r() * w, b = r() * h * .8, k = 40 + r() * 120, l = r(); x.fillStyle = l < .45 ? `rgba(6,22,40,${.12 + r() * .2})` : `rgba(${l < .8 ? '110,200,232' : '220,250,255'},${.05 + r() * .12})`; x.beginPath(); x.moveTo(a, b - k); x.lineTo(a + k * (.3 + r() * .3), b + r() * k * .4); x.lineTo(a + r() * 20, b + k * 1.2); x.lineTo(a - k * (.3 + r() * .3), b + r() * k * .3); x.fill(); }
    x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) drawGlow(x, (i + .5) * w / 9, 210 + r() * 120, 260, '#58c4e8', .32); for (let i = 0; i < 34; i++) { const a = r() * w, k = 60 + r() * 190; g = x.createLinearGradient(0, 0, 0, k); g.addColorStop(0, 'rgba(200,244,255,.55)'); g.addColorStop(1, 'rgba(120,210,240,.1)'); x.fillStyle = g; x.beginPath(); x.moveTo(a - 16, 0); x.lineTo(a + 16, 0); x.lineTo(a, k); x.fill(); }
    x.globalCompositeOperation = 'destination-out'; for (const [a, b] of [[0, 300], [w, w - 300]]) { g = x.createLinearGradient(a, 0, b, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(Math.min(a, b), 0, 300, h); } caveCv = cv;
  }
  c.drawImage(caveCv, X, Y, w, h);
}
