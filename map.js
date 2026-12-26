'use strict';
// Janas: la mappa dell'isola e il racconto che lega i mondi. Coordinate geografiche approssimate, disegno stilizzato.
const MAPW = 600, MAPH = 1020;
const geo = (lon, lat) => [(lon - 7.98) / 1.98 * MAPW, (41.36 - lat) / 2.58 * MAPH];
const COAST = [[9.14, 41.24], [9.23, 41.26], [9.38, 41.18], [9.53, 41.15], [9.62, 41], [9.5, 40.92], [9.72, 40.84], [9.68, 40.77], [9.76, 40.63], [9.83, 40.53], [9.74, 40.37], [9.63, 40.28], [9.74, 40.09], [9.71, 39.94], [9.68, 39.8], [9.63, 39.5], [9.52, 39.1], [9.38, 39.14], [9.22, 39.21], [9.11, 39.2], [9.02, 38.99], [8.84, 38.88], [8.65, 38.87], [8.58, 38.97], [8.5, 39.07], [8.38, 39.2], [8.42, 39.33], [8.38, 39.45], [8.45, 39.57], [8.45, 39.76], [8.6, 39.78], [8.55, 39.9], [8.43, 39.88], [8.38, 40.03], [8.49, 40.09], [8.47, 40.3], [8.38, 40.35], [8.31, 40.56], [8.16, 40.58], [8.13, 40.74], [8.2, 40.94], [8.4, 40.84], [8.71, 40.92], [8.87, 41.01], [9.06, 41.13]].map(p => geo(...p));
const ISLES = [[8.44, 39.03, 13, 22], [8.27, 39.14, 11, 15], [8.27, 41.05, 9, 22], [9.41, 41.23, 11, 8], [9.47, 41.21, 8, 9]].map(([a, b, w, h]) => [...geo(a, b), w, h]);
// nome, luogo, posizione, richiesta, racconto prima e dopo
const TALE = [
  { n: 'Le grandi campane', at: [8.62, 40.42], col: '#ffb066', place: 'La costa di Bosa', how: 'Tamburi, launeddas, funi e grifoni. Strada facendo ritrovi le tue quattro voci.', pre: 'Una notte le campane dell’isola smisero di suonare tutte insieme, e nel vuoto che lasciarono entrò il Silenzio. Qualcuno deve suonare la prima, cominciando da Bosa.', post: 'Le campane suonano di nuovo e l’eco corre verso sud, fino a un bosco dove le finestre delle janas sono spente.' },
  { n: 'Il bosco delle janas', at: [8.74, 39.17], col: '#7ff5d8', place: 'Il Sulcis', how: 'I funghi luminosi ti lanciano in alto. In fondo, corri.', pre: 'Le janas tessevano la luce nelle loro casette di pietra. Ora stanno zitte e in ascolto: tra gli alberi c’è qualcosa che si sveglia appena sente un passo.', post: 'Le janas hanno riacceso le finestre. Ti affidano un filo di luce: portalo agli altipiani, dove il mattino si è fermato.' },
  { n: 'La sughereta d’oro', at: [9.04, 39.72], col: '#ffd873', place: 'La Giara', how: 'Le foglie cedono dopo un attimo. Le correnti ti portano su.', pre: 'Qui è mattino da cento giorni. Le querce trattengono il fiato, le foglie non ricordano più come si cade e il sole non sa se può salire.', post: 'Il sole ha ripreso il suo giro. Le querce raccontano di un lago a nord, dove la luna è scesa a bere e non è più risalita.' },
  { n: 'Il lago della luna', at: [9.03, 40.8], col: '#f3a9e0', place: 'Le acque del Coghinas', how: 'I semi di luna, presi in volo, ridanno scatto e salto.', pre: 'La luna si è specchiata nell’acqua ferma e si è addormentata. Senza di lei nessuno sa più quando comincia l’inverno, né quando finisce.', post: 'La luna è tornata in cielo e ha mostrato l’ultimo buio rimasto: al centro dell’isola, dove i fuochi non si accendono.' },
  { n: 'La notte dei fuochi', at: [9.3, 40.2], col: '#ff8a4a', place: 'Mamoiada', how: 'In coppia con il grande Mamuthone: cambia personaggio quando serve.', pre: 'I Mamuthones sono diventati pietra a metà del passo. Senza i loro campanacci l’inverno non se ne va e il Silenzio ha trovato casa.', post: 'I fuochi ardono, i campanacci battono il tempo e il Silenzio è tornato a essere solo una pausa tra due suoni.' },
];
const spline = (p, pts, close) => { const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let q = close ? m(pts[n - 1], pts[0]) : pts[0]; p.moveTo(...q); for (let i = 0; i < n - (close ? 0 : 1); i++) { q = m(pts[i], pts[(i + 1) % n]); p.quadraticCurveTo(...pts[i], ...q); } if (!close) p.lineTo(...pts[n - 1]); };
const landPath = (() => { const p = new Path2D(); spline(p, COAST, true); for (const [x, y, w, h] of ISLES) { p.moveTo(x + w, y); p.ellipse(x, y, w, h, 0, 0, TAU); } return p; })();
const LEGS = TALE.slice(1).map((b, i) => { const [x0, y0] = geo(...TALE[i].at), [x1, y1] = geo(...b.at), k = [.14, .3, -.2, .3][i]; return [x0, y0, (x0 + x1) / 2 - (y1 - y0) * k, (y0 + y1) / 2 + (x1 - x0) * k, x1, y1]; });
const legAt = (L, u) => [(1 - u) ** 2 * L[0] + 2 * u * (1 - u) * L[2] + u * u * L[4], (1 - u) ** 2 * L[1] + 2 * u * (1 - u) * L[3] + u * u * L[5]];
let mapBase = null;
function bakeMap() {                       // due versioni della terra: spenta e viva
  const land = COAST.concat(ISLES), inside = (() => { const t = mkCanvas(2, 2).getContext('2d'); return (x, y) => t.isPointInPath(landPath, x, y); })();
  return [0, 1].map(live => {
    const cv = mkCanvas(MAPW, MAPH), x = cv.getContext('2d'), r = rng(11); x.save(); x.clip(landPath);
    let g = x.createLinearGradient(0, 0, MAPW, MAPH); g.addColorStop(0, live ? '#6f9a5c' : '#2d2a52'); g.addColorStop(.5, live ? '#a89550' : '#272349'); g.addColorStop(1, live ? '#7d9a58' : '#2b2850'); x.fillStyle = g; x.fillRect(0, 0, MAPW, MAPH);
    // rilievi: creste con un lato in luce, più fitte e alte verso il Gennargentu
    const M = []; for (let i = 0; i < 900 && M.length < 150; i++) { const px = r() * MAPW, py = r() * MAPH, d = Math.hypot(px - 410, (py - 520) * .55) / 260, h = 15 + 34 * Math.max(0, 1 - d) + r() * 8; if (inside(px, py) && inside(px - h, py) && inside(px + h, py) && !TALE.some(t => { const q = geo(...t.at); return Math.hypot(px - q[0], py - 8 - q[1]) < 46; })) M.push([px, py, h]); }
    M.sort((a, b) => a[1] - b[1]);
    for (const [px, py, h] of M) {
      if (hash(px, py) < .42) { x.fillStyle = live ? ['#3f6b3d', '#54803f', '#6b8f45'][px * 7 % 3 | 0] : ['#1f1d3f', '#24214a', '#1c1a3a'][px * 7 % 3 | 0]; for (const [a, b, s] of [[-9, 0, 7], [0, -5, 9], [9, 0, 7]]) { x.beginPath(); x.arc(px + a, py + b, s, 0, TAU); x.fill(); } x.fillStyle = live ? 'rgba(240,235,150,.35)' : 'rgba(150,150,220,.12)'; x.beginPath(); x.arc(px + 2, py - 8, 5, 0, TAU); x.fill(); continue; }
      x.fillStyle = live ? '#8d7a52' : '#383364'; x.beginPath(); x.moveTo(px - h, py + 6); x.lineTo(px, py - h * .95); x.lineTo(px + h, py + 6); x.fill(); x.fillStyle = live ? '#5b4a47' : '#211e42'; x.beginPath(); x.moveTo(px, py - h * .95); x.lineTo(px + h * .25, py - h * .3); x.lineTo(px + h * .05, py + 6); x.lineTo(px - h, py + 6); x.fill();
      if (h > 34) { x.fillStyle = live ? '#fff4dc' : '#5a5690'; x.beginPath(); x.moveTo(px, py - h * .95); x.lineTo(px + h * .3, py - h * .62); x.lineTo(px + h * .08, py - h * .7); x.lineTo(px - h * .12, py - h * .56); x.lineTo(px - h * .3, py - h * .64); x.fill(); }
    }
    for (const [a, b] of [[8.79, 39.7], [8.78, 40.32], [9.3, 40.45], [8.6, 40.72], [9.4, 39.55], [9.45, 40.95]]) { const [X, Y] = geo(a, b); x.fillStyle = live ? '#4b3a3d' : '#161431'; for (const [d, h, w] of [[-9, 11, 6], [9, 11, 6], [0, 20, 9]]) { x.beginPath(); x.moveTo(X + d - w, Y); x.lineTo(X + d - w * .7, Y - h); x.lineTo(X + d + w * .7, Y - h); x.lineTo(X + d + w, Y); x.fill(); } if (live) { x.fillStyle = '#ffd98a'; x.fillRect(X - 2, Y - 6, 4, 6); } }
    x.restore(); x.lineJoin = 'round'; x.strokeStyle = live ? '#ffe7b0' : '#6a65a5'; x.lineWidth = 3; x.stroke(landPath); return cv;
  });
}
const veil = () => { const c = mkCanvas(MAPW, MAPH); return [c, c.getContext('2d')]; };
let veilC = null;
// lit = quanto è accesa ogni zona (0..1), sel = zona scelta, open = quali si possono giocare
function drawMap(c, w, h, lit, sel, open, t) {
  mapBase ||= bakeMap(); veilC ||= veil(); const z = w / MAPW; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.scale(z, z);
  // il mare: onde di livello attorno alla costa
  c.lineJoin = 'round'; for (const [q, a] of [[64, .05], [40, .08], [18, .13]]) { c.strokeStyle = `rgba(130,150,235,${a})`; c.lineWidth = q + Math.sin(t * 1.1 + q) * 5; c.stroke(landPath); }
  c.drawImage(mapBase[0], 0, 0);
  const all = lit.every(v => v > .99), [vc, v] = veilC; v.globalCompositeOperation = 'source-over'; v.clearRect(0, 0, MAPW, MAPH);
  lit.forEach((k, i) => { if (k <= 0) return; const [x, y] = geo(...TALE[i].at), R = (all ? 620 : 250) * (1 - (1 - k) ** 3) + 1, g = v.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, '#fff'); g.addColorStop(.6, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); v.fillStyle = g; v.fillRect(0, 0, MAPW, MAPH); });
  v.globalCompositeOperation = 'source-in'; v.drawImage(mapBase[1], 0, 0); c.drawImage(vc, 0, 0);
  c.globalCompositeOperation = 'lighter'; lit.forEach((k, i) => { const [x, y] = geo(...TALE[i].at); drawGlow(c, x, y, 150, TALE[i].col, k * .5); }); c.globalCompositeOperation = 'source-over';
  LEGS.forEach((L, i) => {                 // il filo di luce tra una tappa e l'altra
    c.setLineDash([3, 13]); c.lineCap = 'round'; c.lineWidth = 5; c.strokeStyle = 'rgba(190,185,240,.5)'; c.beginPath(); c.moveTo(L[0], L[1]); c.quadraticCurveTo(...L.slice(2)); c.stroke(); c.setLineDash([]);
    const k = lit[i]; if (k <= 0) return; c.strokeStyle = '#ffdf9a'; c.lineWidth = 4; c.beginPath(); for (let u = 0; u <= k + .001; u += .04) c.lineTo(...legAt(L, Math.min(u, 1))); c.stroke(); const [x, y] = legAt(L, k < 1 ? k : t * .22 % 1); drawGlow(c, x, y, 26, '#ffe9b0', .9);
  });
  TALE.forEach((T, i) => {
    const [x, y] = geo(...T.at), on = lit[i], r = 25; if (i === sel) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r + 9 + Math.sin(t * 3) * 2, 0, TAU); c.stroke(); }
    if (open[i] && on < .5) drawGlow(c, x, y, 62 + Math.sin(t * 2.4) * 8, T.col, .7);
    c.fillStyle = open[i] ? '#1a1030' : '#262247'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = open[i] ? T.col : '#7671ab'; c.lineWidth = 4; c.stroke(); if (on > 0) { c.globalAlpha = on; c.fillStyle = T.col; c.beginPath(); c.arc(x, y, r - 1, 0, TAU); c.fill(); c.globalAlpha = 1; }
    mapIcon(c, i, x, y, on > .5 ? '#2a1230' : open[i] ? T.col : '#9893c8', open[i]);
  });
}
function mapIcon(c, i, x, y, col, open) {
  c.save(); c.translate(x, y); c.fillStyle = c.strokeStyle = col; c.lineWidth = 3; c.lineCap = c.lineJoin = 'round';
  if (!open) { c.fillRect(-9, -2, 18, 13); c.beginPath(); c.arc(0, -3, 6, Math.PI, 0); c.stroke(); }
  else if (i === 0) { const p = new Path2D(); bellPath(p, 0, -13, 24); c.fill(p); c.beginPath(); c.arc(0, 13, 3, 0, TAU); c.fill(); }
  else if (i === 1) { c.beginPath(); c.moveTo(-13, 1); c.quadraticCurveTo(-11, -13, 0, -13); c.quadraticCurveTo(11, -13, 13, 1); c.closePath(); c.fill(); c.fillRect(-4, 2, 8, 11); }
  else if (i === 2) { c.beginPath(); c.moveTo(-13, 10); c.quadraticCurveTo(-12, -11, 13, -12); c.quadraticCurveTo(13, 10, -7, 9); c.fill(); c.beginPath(); c.moveTo(-14, 13); c.lineTo(-7, 7); c.stroke(); }
  else if (i === 3) { c.beginPath(); c.arc(0, 0, 13, .7, 5.2); c.quadraticCurveTo(-5, 1, 10, 8.4); c.fill(); }
  else { c.beginPath(); c.moveTo(0, -15); c.bezierCurveTo(4, -6, 13, -2, 10, 7); c.quadraticCurveTo(8, 14, 0, 14); c.quadraticCurveTo(-10, 14, -10, 5); c.bezierCurveTo(-9, 0, -4, -1, -4, -5); c.quadraticCurveTo(-1, -3, 0, -15); c.fill(); }
  c.restore();
}
