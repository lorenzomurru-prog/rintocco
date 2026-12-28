'use strict';
// Janas: livello e fisica. Nessun accesso al DOM, così si può simulare anche in Node.
// Misure in "tile" (1 tile = 40 unità). La y cresce verso il basso.
const T = 40, GH = 68, OY = 4, DT = 1 / 120; let GW = 910;   // GW cambia con il livello
const SEA = (54 + OY) * T;                 // superficie del mare di nuvole
const ZX = 326 * T;                        // da qui in poi: la notte dei fuochi
const WX = [0, 450, 650, 780, 910];         // i tre boschi: colonna d'inizio di ciascuno
const bw = S => S.who ? 32 : 22, bh = S => S.who ? 46 : 34;   // corpo: 0 = il personaggio scelto, 1 = Mamuthone
const ABIL = { DOUBLE: 1, DASH: 2, GLIDE: 4, BRIDGE: 8 };

const MAIN = (() => {
  const g = new Uint8Array(GW * GH);
  const R = (x, y, w, h, v = 1) => {
    for (let j = Math.max(0, y + OY); j < Math.min(GH, y + OY + h); j++)
      for (let i = x; i < x + w; i++) g[j * GW + i] = v;
  };
  // A. Il davanzale: correre e saltare
  R(0, -4, 2, 70); R(0, 40, 22, 30); R(9, 38, 4, 2); R(16, 37, 6, 4);
  R(25, 38, 12, 30); R(31, 36, 6, 2); R(41, 36, 10, 30);
  // B. Il pozzo: salto a parete
  R(63, 34, 27, 34); R(69, 20, 2, 11); R(74, 22, 16, 46); R(60, 27, 3, 1);
  // C. Le isole: doppio salto
  R(97, 21, 5, 3); R(106, 18, 5, 3); R(115, 20, 14, 48); R(140, 10, 14, 58);
  // D. La gola: scatto
  R(154, 30, 29, 38); R(160, -4, 34, 26); R(157, -4, 3, 3);
  R(177, 22, 1, 8, 2); R(188, 30, 2, 1);
  // D2. L'arpa: scia-ponte
  R(195, 28, 13, 40); R(227, 28, 7, 1); R(238, 19, 6, 1);
  R(265, 28, 14, 40);
  // E. La salita: planata
  R(286, 20, 4, 1); R(299, 15, 3, 1); R(302, 6, 20, 62); R(320, -4, 2, 12);
  // F. La notte dei fuochi (3, 4 = muri che cedono solo alla carica; 9 = cancello)
  R(322, -4, 8, 68); R(330, 30, 57, 40); R(356, -4, 12, 28); R(360, 24, 1, 6, 3);
  R(374, -4, 8, 28); R(377, 24, 1, 6, 9); R(397, 30, 53, 40);
  R(416, -4, 5, 28); R(418, 24, 1, 6, 4); R(448, -4, 2, 70);
  // G. I boschi. Coordinate relative all'inizio del bosco
  const B = (k, l) => { R(WX[k], -4, 3, 72); R(WX[k + 1] - 3, -4, 3, 72); for (const [x, y, w, h] of l) R(WX[k] + x, y, w, h); };
  B(1, [[3, 32, 12, 36], [15, 30, 9, 38], [26, 33, 4, 35], [32, 25, 9, 3], [44, 29, 5, 2], [51, 31, 14, 37], [66, 33, 3, 35], [71, 28, 3, 2], [76, 20, 8, 2], [87, 22, 5, 2], [94, 19, 12, 3], [109, 30, 14, 38],
    // la fuga
    [126, 30, 11, 38], [137, 28, 7, 40], [146, 31, 3, 37], [152, 24, 8, 3], [169, 28, 9, 40], [181, 30, 16, 38]]);
  B(2, [[3, 34, 14, 34], [33, 27, 10, 41], [49, 14, 7, 3], [76, 14, 8, 3], [86, 30, 17, 38], [108, 16, 5, 2], [117, 18, 10, 50]]);
  B(3, [[3, 30, 12, 38], [33, 29, 9, 39], [44, 22, 3, 1], [50, 14, 8, 3], [78, 12, 7, 3], [88, 28, 6, 2], [106, 26, 3, 2], [116, 16, 11, 52]]);
  const px = (x, y) => ({ x: x * T, y: (y + OY) * T });
  const notes = [];
  const arc = (x0, y0, x1, y1, n, h = 0) => {
    for (let i = 0; i < n; i++) {
      const k = n > 1 ? i / (n - 1) : 0;
      notes.push(px(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - 4 * h * k * (1 - k)));
    }
  };
  arc(10, 36.8, 12, 36.8, 3); arc(21, 35.5, 26, 36, 4, 1.6); arc(37, 34.2, 41, 34.2, 4, 1.4);
  arc(54.5, 33.4, 56.5, 33.4, 2); arc(59.5, 32.4, 61.5, 32.4, 2); arc(72.5, 30, 72.5, 21, 5);
  arc(60.6, 25.4, 62.4, 25.4, 3); arc(91, 19, 96.5, 19, 5, 2); arc(107, 16.2, 110, 16.2, 3);
  arc(111.5, 16.5, 115, 17.5, 3, 1); arc(132, 15.4, 133, 15.4, 2); arc(136, 12.4, 138, 12.4, 3);
  arc(131.6, 9, 133.4, 9, 3); arc(156.5, 13, 156.5, 27, 5); arc(164.5, 26.5, 171.5, 26.5, 5, 1);
  arc(179.5, 28.5, 181.5, 28.5, 3); arc(183.5, 27, 188, 27.5, 3, 1); arc(190.5, 27, 194.5, 25.5, 3, 1);
  arc(282.5, 40, 282.5, 20, 6); arc(292.5, 16.4, 293.5, 16.4, 2); arc(296.5, 14.4, 297.5, 14.4, 2);
  arc(291.5, 13, 291.5, 4, 4);
  // le note nuove vanno in fondo: i salvataggi usano l'indice
  arc(209, 26, 215, 24.5, 4, 1.5); arc(218, 24.5, 225, 26, 4, 1.5); arc(235, 24, 237.5, 19, 4); arc(246, 16, 262, 24, 7, 2);
  const nMain = notes.length, A = (k, ...a) => arc(WX[k] + a[0], a[1], WX[k] + a[2], a[3], a[4], a[5] || 0);
  A(1, 8, 30.5, 13, 30.5, 3); A(1, 27.5, 30, 28.5, 23.5, 4); A(1, 34, 23.5, 39, 23.5, 3); A(1, 45, 27, 48, 27, 2); A(1, 58.5, 28, 62, 28, 3, .8); A(1, 67.5, 30, 72, 24, 4); A(1, 73, 22, 76, 18, 3); A(1, 88, 20, 91, 20, 2); A(1, 97, 17, 104, 17, 4); A(1, 107, 19, 112, 27, 4); A(1, 123, 28, 126, 28, 2, .8); A(1, 139, 26, 142, 26, 2); A(1, 147.5, 28, 152, 22, 4); A(1, 155, 21, 158, 21, 2); A(1, 162.8, 22, 166.8, 24, 2); A(1, 178.5, 26, 181, 27, 2, .6);
  A(2, 8, 32.5, 14, 32.5, 3); A(2, 20.7, 30, 29.7, 26, 3); A(2, 46.2, 26, 46.2, 14, 5); A(2, 50, 12, 55, 12, 3); A(2, 59.7, 13, 73.2, 11, 4); A(2, 78, 12, 82, 12, 2); A(2, 92, 27, 96, 27, 3, 1); A(2, 105.2, 27, 105.2, 14, 5); A(2, 109, 14, 112, 14, 2);
  A(3, 7, 28.5, 12, 28.5, 3); A(3, 17, 27, 31, 26, 6, .8); A(3, 35, 27.3, 40, 27.3, 3); A(3, 47.5, 20.5, 49.5, 12.5, 5); A(3, 52, 12, 56, 12, 2); A(3, 60, 11, 76, 10, 6, .5); A(3, 86, 16, 90, 25, 4); A(3, 96, 25, 104, 21, 4); A(3, 111, 17, 115, 14, 3);
  const at = (k, x, y) => px(WX[k] + x, y);
  return {
    g, notes, nMain,
    // checkpoint, cuore da risvegliare e nota iniziale/finale di ogni bosco
    worlds: [null,
      { cps: [at(1, 6, 32), at(1, 55, 31), at(1, 98, 19), at(1, 113, 30)], heart: at(1, 191, 30), chase: { on: (WX[1] + 118) * T, from: (WX[1] + 104) * T } },
      { cps: [at(2, 6, 34), at(2, 36, 27), at(2, 80, 14)], heart: at(2, 122, 18) },
      { cps: [at(3, 6, 30), at(3, 36, 29), at(3, 81, 12)], heart: at(3, 121.5, 16) }],
    shrooms: [at(1, 28, 33), at(1, 67.5, 33), at(1, 72.5, 28), at(3, 107.5, 26), at(3, 40.8, 29), at(1, 147.5, 31)],
    leaves: [[2, 19.5, 32], [2, 24, 30], [2, 28.5, 28], [2, 58.5, 15], [2, 63, 17], [2, 67.5, 15], [2, 72, 13], [2, 113.8, 17], [3, 111.5, 18.5], [1, 161.5, 25], [1, 165.5, 26.5]].map(([k, x, y]) => ({ ...at(k, x, y), w: 2.6 * T })),
    seeds: [[21, 26], [27, 25], [47.6, 18.6], [48.4, 15.4], [63, 11], [69, 12], [74, 10], [98, 24], [102.5, 23]].map(([x, y]) => at(3, x, y)),
    start: px(5, 40),
    bells: [
      { ...px(84, 22), ab: ABIL.DOUBLE, size: 1 }, { ...px(148, 10), ab: ABIL.DASH, size: 1 },
      { ...px(273, 28), ab: ABIL.GLIDE | ABIL.BRIDGE, size: 1 }, { ...px(312, 6), ab: 0, size: 2.4 },
    ],
    // campanelle: suonandole appaiono le piattaforme d'eco
    chimes: [{ ...px(48.5, 36), k: 0 }, { ...px(126.5, 20), k: 1 }, { ...px(288, 20), k: 2 }],
    harp: px(202, 28),
    echoes: [[54, 35, 3, 0], [59, 34, 3, 0], [131, 17, 3, 1], [135.5, 14, 3, 1], [131, 10.6, 3, 1], [292, 18, 2.5, 2], [296, 16, 2.5, 2]]
      .map(([x, y, w, c]) => ({ ...px(x, y), w: w * T, c })),
    spikes: [[165, 30, 6], [28.6, 38, 1.6], [WX[1] + 59, 31, 2.6], [WX[1] + 131, 30, 1.6], [WX[1] + 173, 28, 1.4], [WX[2] + 93, 30, 3], [WX[3] + 90.5, 28, 1.2]].map(([x, y, w]) => ({ ...px(x, y), w: w * T })),
    // posizione dei Silenzi: funzione pura del tempo
    foes: [
      { ...px(121, 20), ax: 3.2 * T, ay: 0, w: .9 }, { ...px(174, 30), ax: 1.6 * T, ay: 0, w: 1.3 },
      { ...px(185.7, 26), ax: 0, ay: 1.6 * T, w: 1.6 }, { ...px(192.5, 25), ax: 0, ay: 1.8 * T, w: 1.4 },
      { ...px(254, 21), ax: 0, ay: 2 * T, w: 1.2 }, { ...px(365.2, 30), ax: 1.3 * T, ay: 0, w: 1.1 }, { ...px(427, 30), ax: 2.4 * T, ay: 0, w: 1 },
      { ...at(1, 46.5, 27), ax: 0, ay: 1.2 * T, w: 1.2 }, { ...at(1, 100.5, 19), ax: 2 * T, ay: 0, w: .9 },
      { ...at(2, 65.5, 13), ax: 0, ay: 1.6 * T, w: 1.2 }, { ...at(2, 90, 30), ax: 1.5 * T, ay: 0, w: 1 },
      { ...at(3, 59, 12), ax: .1 * T, ay: 0, w: 1 }, { ...at(3, 66, 9), ax: 0, ay: 1.4 * T, w: 1.3 },
    ],
    drafts: [[280.3, 18.5, 4.4, 36], [290, 3, 3.4, 13], [WX[2] + 44.5, 12, 3.5, 34], [WX[2] + 103.6, 13, 3.6, 36]].map(([x, y, w, h]) => ({ ...px(x, y), w: w * T, h: h * T })),
    fires: [336, 370, 385, 399.5, 423.5].map(x => px(x, 30)), pyre: px(435, 30), mam: px(349, 30),
    // anelli a cui l'Issohadore aggancia il laccio
    hooks: [[93, 13], [112, 11.5], [212, 20.5], [219.5, 20.5], [236, 17], [248, 13], [256, 14.5], [392, 22.5], [WX[1] + 43, 19], [WX[1] + 85.5, 13], [WX[2] + 60, 8.5], [WX[2] + 68, 8.5], [WX[3] + 20, 21], [WX[3] + 28, 21], [WX[3] + 66, 5.5], [WX[3] + 97, 17.5]].map(([x, y]) => px(x, y)),
    plate: { ...px(371.5, 30), w: 2 * T }, lever: px(380, 30), wind: { ...px(402, -4), w: 12 * T, h: 34 * T },
    tideFrom: { ...px(286, 20) }, tideTop: (9 + OY) * T, gw: GW, logs: [], breaks: [], vines: [], water: [], hollows: [], wood: [], birds: [], rays: [], falls: [], bubbles: [], ice: [], slides: [], embers: [], pyres: [], drops: [], brace: false, ab: 15,
    drums: [], stones: [], gongs: [], tones: [], pipes: [], ropes: [], griffons: [], mutes: [], climb: null,
  };
})();
// ---------- livelli separati ----------
let LV = MAIN; const built = {};
const far = { x: -1e5, y: -1e5 }, lvlOf = (k, n) => { const l = (typeof LEVELS === 'undefined' ? require('./levels.js').LEVELS : LEVELS)[k % 5]; return l && l[n - 1]; };   // 5 = i livelli delle Grandi campane: lo 0 è il primo viaggio
function useLevel(k = 0, n = 0) { const d = k && lvlOf(k, n); LV = d && !d.old ? built[k + '-' + n] ||= buildLevel(k, n, d) : MAIN; GW = LV.gw; return LV; }
function buildLevel(k, n, d) {
  const gw = d.w, g = new Uint8Array(gw * GH), px = (x, y) => ({ x: x * T, y: (y + OY) * T }), L = q => d[q] || [], notes = [], breaks = [];
  const R = (x, y, w, h, v) => { for (let j = Math.max(0, y + OY); j < Math.min(GH, y + OY + h); j++) for (let i = Math.max(0, x); i < Math.min(gw, x + w); i++) g[j * gw + i] = v; };
  R(0, -4, 3, 72, 1); R(gw - 3, -4, 3, 72, 1); for (const [x, y, w, h] of L('land')) R(x, y, w, h, 1);
  // 5 = legno (solido, ma lo disegnano gli alberi cavi); da 10 in su = ciò che lo scatto abbatte o strappa
  const hollows = L('hollow').map(([x, y, w, h, doors]) => { R(x, y, w, 1, 5); R(x, y, 1, h, 5); R(x + w - 1, y, 1, h, 5); for (const [s, f] of doors) R(s < 0 ? x : x + w - 1, f - 3, 1, 3, 0); return { ...px(x, y), w: w * T, h: h * T, doors: doors.map(([s, f]) => ({ s, y: (f + OY) * T })) }; });
  for (const [x, y, w, h] of L('wood')) R(x, y, w, h, 5); for (const [x, y, h] of L('pipes')) R(x, y, 2, h, 5);
  for (const [x, y, h, s] of L('trunks')) { R(x, y - h, 1, h, 10 + breaks.length); breaks.push({ kind: 'trunk', ...px(x + .5, y), h: h * T, s, x0: (s > 0 ? x + .5 : x + .5 - h) * T, x1: (s > 0 ? x + .5 + h : x + .5) * T }); }
  for (const [x, y, h] of L('webs')) { R(x, y, 1, h, 10 + breaks.length); breaks.push({ kind: 'web', ...px(x + .5, y), h: h * T, s: 0, x0: 0, x1: 0 }); }
  for (const [x, y, h] of L('icewalls')) { R(x, y, 1, h, 10 + breaks.length); breaks.push({ kind: 'ice', ...px(x + .5, y + h), top: (y + OY) * T, h: h * T, s: 0, x0: 0, x1: 0 }); }
  const drops = [...L('icicles').map(([x, y, h]) => ({ ...px(x, y), h: h * T })), ...L('bergs').map(([x, y, h]) => ({ ...px(x, y), h: h * T, berg: 1 }))].map(e => ({ ...e, tl: .45 + Math.sqrt((e.h - (e.berg ? 0 : 46)) / 1300) }));
  for (const [x0, y0, x1, y1, m, h = 0] of L('notes')) for (let i = 0; i < m; i++) { const u = m > 1 ? i / (m - 1) : 0; notes.push(px(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - 4 * h * u * (1 - u))); }
  const gongs = L('gongs').map(p => px(...p)), line = l => { const p = l.map(([x, y]) => [x * T, (y + OY) * T]); return { p, x0: p[0][0], x1: p[p.length - 1][0] }; };
  const worlds = []; worlds[k] = { cps: L('cps').map(p => px(...p)), exit: d.exit && px(...d.exit), heart: d.heart && px(...d.heart), chase: d.chase && { on: d.chase[0] * T, from: d.chase[1] * T } };
  return { ...MAIN, k, n, name: d.name, dark: !!d.dark, cave: d.cave, well: d.well, mood: d.mood || 0, gw, g, notes, nMain: notes.length, worlds, hollows, breaks, start: worlds[k].cps[0],
    bells: [], fires: [], plate: { ...far, w: 0 }, lever: far, wind: { ...far, w: 0, h: 0 }, pyre: far, mam: far, harp: far, tideFrom: far,
    shrooms: [...L('shrooms').map(p => px(...p)), ...L('sheep').map(([x, y, ax, per]) => ({ ...px(x, y), ax: ax * T, per, sheep: 1 })), ...L('fish').map(([x, y, dx, h, per, ph]) => ({ ...px(x, y), dx: dx * T, h: h * T, per, ph, fish: 1 }))], bubbles: L('bubbles').flatMap(([x, y, h, per, n]) => Array.from({ length: n }, (_, q) => ({ ...px(x, y), h: h * T, per, ph: q / n }))), rays: L('rays').map(([x, y, w, per, ph, on]) => ({ ...px(x, y), w: w * T, per, ph, on })), falls: L('falls').map(([x, y, w, h]) => ({ ...px(x, y), w: w * T, h: h * T })), leaves: L('leaves').map(([x, y]) => ({ ...px(x, y), w: 2.6 * T })), seeds: L('seeds').map(p => px(...p)),
    chimes: L('buds').map(([x, y]) => ({ ...px(x, y), k: 0 })), echoes: L('shelves').map(([c, x, y, w]) => ({ ...px(x, y), w: w * T, c })),
    spikes: L('spikes').map(([x, y, w]) => ({ ...px(x, y), w: w * T })), foes: L('foes').map(([x, y, ax, ay, w]) => ({ ...px(x, y), ax: ax * T, ay: ay * T, w })),
    ice: L('ice').map(([x, y, w]) => ({ ...px(x, y), w: w * T })), slides: L('slides').map(line), drops, ab: d.ab ?? 15, tower: d.tower, climb: d.climb && { on: (d.climb[0] + OY) * T, v: d.climb[1], top: (d.climb[2] + OY) * T },
    drums: L('drums').map(p => px(...p)), stones: L('stones').map(([x, y, w, c]) => ({ ...px(x, y), w: w * T, c })), gongs, tones: L('tones').map(([g, x, y, w]) => { const p = px(x, y); return { ...p, w: w * T, g, d: Math.hypot(p.x + w * T / 2 - gongs[g].x, p.y - gongs[g].y) / WAVE.v }; }), ropes: L('ropes').map(line),
    pipes: L('pipes').map(([x, y, h, jet, per, ph, on]) => ({ ...px(x + 1, y), body: h * T, h: jet * T, per, ph, on })), griffons: L('griffons').map(([x, y, end]) => ({ ...px(x, y), end: end * T })), mutes: L('mutes').map(([x, y, q]) => ({ ...px(x, y), r: q * T })),
    embers: L('embers').map(p => px(...p)), pyres: L('pyres').map(([x, y, h]) => ({ ...px(x, y), h: h * T })), brace: !!(d.icewalls || d.pyres),
    drafts: [...L('drafts').map(([x, y, w, h]) => ({ ...px(x, y), w: w * T, h: h * T })), ...L('pyres').map(([x, y, h], pyre) => ({ ...px(x - 2.2, y - h), w: 4.4 * T, h: h * T, pyre }))], hooks: L('hooks').map(p => px(...p)),
    logs: [...L('logs').map(([x, y, w, ax, ay, per, ph, kind]) => ({ ...px(x, y), w: w * T, ax: ax * T, ay: ay * T, per, ph, kind })), ...L('wheels').flatMap(([x, y, rad, n, per]) => Array.from({ length: n }, (_, q) => ({ ...px(x - 1.4, y), w: 2.8 * T, ax: rad * T, ay: rad * T, per, ph: q / n * 6.283185307179586, kind: 3, hub: q ? null : { ...px(x, y), r: rad * T, n } }))), ...L('rides').map(p => ride(p)), ...L('flights').map(p => ride(p, 1)), ...L('boats').map(([x, y, w, go]) => ({ ...px(x, y), w: w * T, ax: go * T, ay: 0, kind: 6 })), ...L('reeds').map(([x, y]) => ({ ...px(x - .9, y), w: 1.8 * T, ax: 0, ay: 0, kind: 7 })), ...drops.flatMap((e, drop) => e.berg ? [{ x: e.x - 1.2 * T, y: e.y + e.h, w: 2.4 * T, ax: 0, ay: 0, kind: 8, drop }] : []),
      ...L('swings').map(([x, y, l, ang, per, ph]) => ({ ...px(x - 1.4, y), w: 2.8 * T, ax: Math.sin(ang) * l * T, ay: 1, len: l * T, ang, per, ph, kind: 9 })), ...L('march').flatMap(([x, y, go, per, n]) => { const N = Math.round(Math.abs(go) / 1.5); return Array.from({ length: n }, (_, q) => ({ ...px(x - 1, y), w: 2 * T, ax: go * T, ay: 0, per, ph: q * N / n, N, cyc: per * N / n, kind: 10 })); })].map((e, i) => ({ ...e, i, ...span(e) })), vines: L('vines').map(([x, y, l]) => ({ ...px(x, y), len: l * T })),
    water: L('water').map(([x, y, w, amp = 0, per = 1]) => ({ ...px(x, y), w: w * T, amp: amp * T, per })), wood: L('wood').map(([x, y, w, h]) => ({ ...px(x, y), w: w * T, h: h * T })), birds: L('birds').map(p => px(...p)) };
}
// l'animale da cavalcare segue una traccia di punti [x, y del terreno, altezza del balzo per arrivarci]
const RIDE = { w: 3.6 * T, h: 1.55 * T, v: 300 };
function ride(pts, bird) { const p = pts.map(([x, y, h = 0]) => [x * T, (y + OY) * T - (bird ? 0 : RIDE.h), h * T]); return { x: p[0][0], y: p[0][1], w: RIDE.w, ax: 1, ay: 0, kind: 5, p, bird }; }
function rideAt(e, a) {
  const u = a - .35, s = u <= 0 ? 0 : u < .8 ? RIDE.v * u * u / 1.6 : RIDE.v * (u - .4), x = Math.min(e.p[0][0] + s, e.p[e.p.length - 1][0]); let i = 1; while (i < e.p.length - 1 && x > e.p[i][0]) i++;
  const [x0, y0] = e.p[i - 1], [x1, y1, h] = e.p[i], q = (x - x0) / (x1 - x0), k = e.bird ? q * q * (3 - 2 * q) : q; return [x, y0 + (y1 - y0) * k - 4 * h * k * (1 - k)];
}
// tratto orizzontale in cui un tronco può trovarsi: fuori di lì non serve guardarlo
const span = e => e.kind === 5 ? { x0: -1e9, x1: 1e9 } : e.kind === 2 || e.kind === 10 ? { x0: e.x + Math.min(0, e.ax) - 40, x1: e.x + Math.max(0, e.ax) + e.w + 40 } : { x0: e.x - Math.abs(e.ax) - 40, x1: e.x + Math.abs(e.ax) + e.w + 40 };
const frac = v => v - Math.floor(v), rayOn = (e, t) => frac(t / e.per + e.ph) < e.on, leap = (m, t) => frac(t / m.per + m.ph) / .46,
  // funghi, pecore e muggini fanno rimbalzare: i pesci solo mentre sono fuori dall'acqua
  shroomX = (m, t) => m.fish ? m.x + m.dx * Math.min(1, leap(m, t)) : m.ax ? m.x + Math.sin(t / m.per * 6.283185307179586) * m.ax : m.x,
  shroomY = (m, t) => { if (!m.fish) return m.y; const a = leap(m, t); return a < 1 ? m.y + 44 - 4 * (m.h + 44) * a * (1 - a) : 1e6; };
// la marea alza e abbassa l'acqua; le bolle salgono dal fondo e scoppiano in cima
const waterY = (q, t) => q.amp ? q.y + Math.sin(t / q.per * 6.283185307179586) * q.amp : q.y;
const bubbleAt = (e, t) => { const a = t / e.per + e.ph, u = frac(a); return [e.x + Math.sin(t * 1.3 + e.ph * 9) * 9, e.y - e.h * u, u, Math.floor(a)]; };
// tipi di tronco: 0 appeso, 1 sull'acqua, 2 trascinato dalla corrente, 3 pala di mulino, 4 zattera di sughero, 5 animale, 6 barca di giunchi, 7 giunco che si piega e lancia,
// 8 ghiaccio caduto che galleggia, 9 campanaccio che dondola, 10 gigante della sfilata
const marchAt = (e, t) => { const a = t / e.per + e.ph; return a - Math.floor(a / e.N) * e.N; };
const logOn = (e, t, S) => { if (e.kind === 8) { const a = S ? t - S.ic[e.drop] - LV.drops[e.drop].tl : -1; return a > .04 && a < 6.6; } if (e.kind === 10) { const m = marchAt(e, t); return m > .4 && m < e.N - .7; } if (e.kind !== 2) return true; const u = frac(t / e.per + e.ph); return u > .02 && u < .98; };
const logAt = (e, t, S) => {
  if (e.kind === 2) { const u = frac(t / e.per + e.ph); return [e.x + u * e.ax, e.y + u * e.ay]; }
  if (e.kind === 3) { const a = t / e.per * 6.283185307179586 + e.ph; return [e.x + Math.cos(a) * e.ax, e.y + Math.sin(a) * e.ay]; }
  if (e.kind === 4 || e.kind === 7) return [e.x, e.y + (S ? S.sk[e.i] : 0)];
  if (e.kind === 6) return [e.x + (S ? S.sk[e.i] : 0), e.y];
  if (e.kind === 8) { const a = S ? Math.max(0, t - S.ic[e.drop] - LV.drops[e.drop].tl) : 0; return [e.x, e.y + 16 * Math.exp(-2.4 * a) * Math.sin(a * 8) + (a > 5.6 && a < 9 ? (a - 5.6) ** 2 * 60 : 0)]; }
  if (e.kind === 9) { const a = Math.sin(t / e.per * 6.283185307179586 + e.ph) * e.ang; return [e.x + Math.sin(a) * e.len, e.y + Math.cos(a) * e.len]; }
  if (e.kind === 10) { const m = marchAt(e, t), k = Math.floor(m), u = Math.min(1, (m - k) / .55); return [e.x + (k + u * u * (3 - 2 * u)) * e.ax / e.N, e.y - Math.sin(u * Math.PI) * 13]; }
  if (e.kind === 5) return rideAt(e, S && S.rd[e.i] >= 0 ? t - S.rd[e.i] : -1);
  const a = Math.sin(t / e.per * 6.283185307179586 + e.ph); return [e.x + a * e.ax, e.y + a * e.ay]; };
// altezza e pendenza di una discesa sotto x
function slideAt(e, x) {
  if (x < e.x0 || x > e.x1) return null; let i = 1; while (i < e.p.length - 1 && x > e.p[i][0]) i++;
  const [ax, ay] = e.p[i - 1], [bx, by] = e.p[i], m = (by - ay) / (bx - ax); return [ay + (x - ax) * m, m];
}
// ---------- le cose fatte di suono ----------
const WAVE = { v: 310, hold: 2.6, reach: 46 * T, hush: 7 };   // l'onda del gong: velocità, vita delle pietre, portata, secondi senza Silenzio
const DRUM = [780, 1000, 1240], HANDS = 44, GRIF = { v: 310, lift: 250, sink: 75, wind: 2.4 };
const toneOn = (S, e) => { const a = S.t - S.gt[e.g] - e.d; return a > 0 && a < WAVE.hold; }, pipeOn = (e, t) => frac(t / e.per + e.ph) < e.on, hushed = (S, i) => S.t - S.mq[i] < WAVE.hush;
const EMBER = 14;                          // secondi di vita della brace
const downAt = (S, i) => S.t - S.fa[i];    // secondi da quando l'ostacolo i è stato abbattuto (enorme se è in piedi)

const K = {
  run: 340, acc: 4200, air: .65, rise: 1884, fall: 3100, jump: 716, cut: .45, maxFall: 860,
  dbl: 640, coyote: 12, buffer: 15, dash: 920, dashT: 19, dashCd: 30, wallSlide: 130,
  wjx: 350, wjy: 660, wjLock: 18, glide: 95, lift: 400, chime: 6.5, tide: 48, esc: 262, lag: 13 * 40,
  mam: { run: 232, acc: 2300, jump: 570, charge: 560, chargeT: 40, ring: 70 }, windMam: -80,
  bridge: 2.8, bridgeAhead: 11,            // durata in secondi, punti (da 14 unità) davanti ai piedi
};
// Ogni personaggio ha una mossa sua: il muflone le pareti e il ponte, la jana l'aria, il giovane Mamuthone la carica e i campanacci,
// l'Issohadore il laccio (sa soha), che prende il posto della scia-ponte
const HK = [
  { run: 340, gallop: 0, dashT: 19, dbl: 640, slide: 45, glide: 95, flutter: 0, bridge: 4.2, wind: -640 },
  { run: 315, gallop: 0, dashT: 19, dbl: 640, slide: 130, glide: 58, flutter: 40, bridge: 2.8, wind: -640 },
  { run: 325, gallop: 0, dashT: 25, dbl: 600, slide: 130, glide: 95, flutter: 0, bridge: 2.8, wind: -640 },
  { run: 340, gallop: 0, dashT: 19, dbl: 640, slide: 130, glide: 95, flutter: 0, bridge: 2.8, wind: -640 },
];
const ROPE = { range: 8.6 * T, len: 4.4 * T, reel: 420, acc: 1000, pull: 16 * T, pullT: .95 };
const NEVER = -1e9;

function newState(cp = -1, harp = false, keep = false) {
  if (!keep) useLevel();
  harp = harp && cp === 1;
  const p = cp < 0 ? LV.start : harp ? LV.harp : LV.bells[cp];
  let ab = harp ? ABIL.BRIDGE : 0; for (let i = 0; i <= cp; i++) ab |= LV.bells[i].ab;
  return {
    t: 0, tick: 0, x: p.x, y: p.y, px: p.x, py: p.y, vx: 0, vy: 0, face: 1, ground: false, wall: 0,
    lastG: NEVER, lastP: NEVER, lastW: NEVER, wDir: 0, air: 1, dashOk: true, dash: 0, dashCd: 0, lock: 0, gliding: false,
    pj: false, pd: false, inv: 0, dead: 0, hold: 0, kind: 0, gal: 0, fl: 0, hk: -1, rl: 0, pull: null, w: 0, lf: LV.leaves.map(() => -9), sd: LV.seeds.map(() => -9), bn: false, on: -1, vn: -1, vc: 0, fa: LV.breaks.map(() => NEVER), sk: LV.logs.map(() => 0), sv: LV.logs.map(() => 0), bb: -1, bc: 0, bp: LV.bubbles.map(() => -1), rd: LV.logs.map(() => NEVER), rf: 0, rk: 0, em: 0, pf: 0, ic: LV.drops.map(() => NEVER), sl: 0, sm: 0, os: -1, icy: false, dr: 0, jn: 0, gt: LV.gongs.map(() => NEVER), rp: -1, rv: 0, gf: -1, ge: 0, gr: LV.griffons.map(() => NEVER), mu: false, mq: LV.mutes.map(() => NEVER), ox: 0, oy: 0, cv: 0, hp: 4, ab, hs: harp || cp >= 2, bells: (1 << (cp + 1)) - 1, cp, sx: p.x, sy: p.y,
    who: 0, duo: false, o: null, zone: false, fire: 0, brk: 0, gate: false, sw: false, ringCd: 0, rang: 0, ps: false, passive: false, onHead: false,
    ch: LV.chimes.map(() => 0), broke: cp >= 2 || harp, path: [], br: null, brT: 0, brOk: true, onBr: false, pb: false, foeDead: 0, tide: 0, esc: 0, escT: 0, win: false, ev: [], fast: false,
  };
}
// Campi che appartengono al singolo corpo: chi non è in uso li conserva in S.o
const NOIN = { l: false, r: false, j: false, d: false, b: false };
function swapBody(S) {                     // scritto per esteso perché gira a ogni passo
  const o = S.o;
  S.o = { x: S.x, y: S.y, px: S.px, py: S.py, vx: S.vx, vy: S.vy, face: S.face, ground: S.ground, wall: S.wall, lastG: S.lastG, lastP: S.lastP, lastW: S.lastW, wDir: S.wDir, air: S.air, dashOk: S.dashOk, dash: S.dash, dashCd: S.dashCd, lock: S.lock, gliding: S.gliding, pj: S.pj, pd: S.pd, pb: S.pb, onBr: S.onBr, onHead: S.onHead, sx: S.sx, sy: S.sy };
  S.x = o.x; S.y = o.y; S.px = o.px; S.py = o.py; S.vx = o.vx; S.vy = o.vy; S.face = o.face; S.ground = o.ground; S.wall = o.wall; S.lastG = o.lastG; S.lastP = o.lastP; S.lastW = o.lastW; S.wDir = o.wDir; S.air = o.air; S.dashOk = o.dashOk; S.dash = o.dash; S.dashCd = o.dashCd; S.lock = o.lock; S.gliding = o.gliding; S.pj = o.pj; S.pd = o.pd; S.pb = o.pb; S.onBr = o.onBr; S.onHead = o.onHead; S.sx = o.sx; S.sy = o.sy;
  S.who ^= 1;
}
function newBody(x, y, face = 1) { return { x, y, px: x, py: y, vx: 0, vy: 0, face, ground: true, wall: 0, lastG: NEVER, lastP: NEVER, lastW: NEVER, wDir: 0, air: 1, dashOk: true, dash: 0, dashCd: 0, lock: 0, gliding: false, pj: false, pd: false, pb: false, onBr: false, onHead: false, sx: x, sy: y }; }
function newWorld(k, n = 0) { if (k === 4 && lvlOf(k, n)?.old) return newZone(); useLevel(k, n); const S = newState(LV.n ? -1 : 2, false, true), p = LV.worlds[k].cps[0]; S.w = k; S.broke = true; S.ab = LV.ab; S.bells = 0; S.x = S.px = S.sx = p.x; S.y = S.py = S.sy = p.y; return S; }
function newZone() { const S = newState(2); S.zone = true; S.ab = 15; S.bells = 0; const p = LV.fires[0]; S.x = S.px = S.sx = p.x; S.y = S.py = S.sy = p.y; return S; }
// x = centro del corpo, y = piedi
function solidAt(S, i, j) {
  if (i < 0 || i >= GW) return 1;
  if (j < 0) return LV.g[i] === 1 ? 1 : 0;
  if (j >= GH) return 0;
  const v = LV.g[j * GW + i];
  return v === 2 && S.broke || v === 9 && S.gate || (v === 3 || v === 4) && S.brk >> v - 3 & 1 || v >= 10 && S.fa[v - 10] >= 0 ? 0 : v;
}
function hits(S, x, y) {
  const PW = bw(S), PH = bh(S);
  const a = Math.floor((x - PW / 2) / T), b = Math.floor((x + PW / 2 - .01) / T);
  const c = Math.floor((y - PH) / T), d = Math.floor((y - .01) / T);
  let r = 0;
  for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) r = Math.max(r, solidAt(S, i, j));
  return r;
}
const foePos = (f, t) => ({ x: f.x + Math.sin(t * f.w) * f.ax, y: f.y - (f.ay ? 0 : 0) + Math.sin(t * f.w) * f.ay });

// Altezza del ponte sotto x, tra y0 e y1 (la più vicina a y). I tratti troppo ripidi non reggono.
function bridgeAt(S, x, y, y0, y1) {
  if (!(S.brT > 0)) return null; let best = null; const p = S.br;
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax; if (Math.abs(dx) < .5 || Math.abs(by - ay) > 2.3 * Math.abs(dx)) continue;
    const k = (x - ax) / dx; if (k < 0 || k > 1) continue; const v = ay + (by - ay) * k;
    if (v >= y0 && v <= y1 && (best === null || Math.abs(v - y) < Math.abs(best - y))) best = v;
  }
  return best;
}
function emit(S, n, a) { if (!S.fast && !S.passive) S.ev.push([n, S.x, S.y, a]); }
function hurt(S, kind) {
  if (S.dead > 0 || S.hold > 0) return;
  if (kind === 'foe') {
    if (S.inv > 0) return;
    S.inv = 1.2; S.vy = -430; S.vx = -S.face * 320; S.lock = 22; S.dash = 0; S.bb = S.rp = -1; if (S.gf >= 0) dropG(S);
  }
  if (kind !== 'tide') S.hp--;
  emit(S, 'hurt', kind);
  if (kind !== 'foe' || S.hp <= 0) { S.dead = .6; S.vx = S.vy = 0; S.dash = 0; }
}
function respawn(S) {
  if (S.zone && S.hp <= 0) {               // entrambi all'ultimo falò
    const p = LV.fires[S.fire]; S.hp = 4; S.foeDead = 0; S.sx = p.x; S.sy = p.y;
    if (S.duo) S.o = newBody(p.x + (S.who ? 40 : -40), p.y);
  } else if (S.w && (S.hp <= 0 || S.esc || S.tide || S.rf === S.fire && S.rd.some(v => v >= 0))) {   // durante la fuga si riparte sempre dall'ultima domus
    const p = LV.worlds[S.w].cps[S.fire]; S.hp = 4; S.foeDead = 0; S.sx = p.x; S.sy = p.y;
  } else if (S.hp <= 0) {
    const p = S.cp < 0 ? LV.start : S.cp === 1 && S.hs ? LV.harp : LV.bells[S.cp];
    S.sx = p.x; S.sy = p.y; S.hp = 4; S.foeDead = 0; S.tide = 0;
  } else if (S.tide) S.tide = LV.tideFrom.y + 15 * T;
  if (S.w && S.tide) S.tide = S.sy + 13 * T;
  S.x = S.px = S.sx; S.y = S.py = S.sy; S.vx = S.vy = 0; S.inv = 1; S.ch = S.ch.map(() => 0);
  S.lastP = S.lastG = S.lastW = NEVER; S.gliding = false; S.esc = S.escT = 0;
  S.lf = LV.leaves.map(() => -9); S.sd = LV.seeds.map(() => -9); S.bn = false; S.hk = S.vn = S.on = -1; S.cv = 0; S.bb = -1; if (S.w) { S.rp = S.gf = -1; S.dr = S.jn = 0; S.mu = false; S.gt = S.gt.map(() => NEVER); S.gr = S.gr.map(() => NEVER); S.mq = S.mq.map(() => NEVER); S.sl = 0; S.os = -1; S.icy = false; S.ic = S.ic.map(() => NEVER); if (S.em > 0) S.em = EMBER; S.sk = S.sk.map(() => 0); S.sv = S.sv.map(() => 0); if (S.rf === S.fire) { S.rd = S.rd.map(() => NEVER); S.rk = 0; } } S.pull = null; S.path = []; S.br = null; S.brT = 0; S.brOk = true; S.onBr = false;
  emit(S, 'respawn');
}

// Un passo fisso da 1/120 s. I = {l, r, j, d, b, s}
function step(S, I) {
  S.t += DT; S.tick++;
  for (let i = 0; i < S.ch.length; i++) if (S.ch[i] > 0) S.ch[i] = Math.max(0, S.ch[i] - DT);
  if (S.inv > 0) S.inv -= DT;
  if (S.ringCd > 0) S.ringCd--;
  if (S.brT > 0) { S.brT -= DT; if (S.brT <= 0) { S.brT = 0; S.br = null; S.onBr = false; } }
  if (S.dead > 0) { S.px = S.x; S.py = S.y; if (S.o) S.o = { ...S.o, px: S.o.x, py: S.o.y }; S.dead -= DT; if (S.dead <= 0) respawn(S); S.pj = I.j; S.pd = I.d; S.pb = !!I.b; S.ps = !!I.s; return; }
  if (I.s && !S.ps && S.duo && !(S.hold > 0)) { S.hk = -1; swapBody(S); S.pj = I.j; S.pd = I.d; S.pb = !!I.b; S.lastP = NEVER; S.o.dash = 0; if (S.o.ground) S.o.vx = 0; emit(S, 'swap'); }
  S.ps = !!I.s;
  body(S, I);
  if (S.pull) {                            // il Mamuthone vola appeso alla fune
    const p = { ...S.pull }, o = S.o; p.t = Math.min(1, p.t + DT / ROPE.pullT); const [x, y] = pullAt(p, p.t); S.o = { ...o, px: o.x, py: o.y, x, y, vx: 0, vy: 0, ground: p.t >= 1, face: Math.sign(p.x1 - p.x0) }; S.pull = p.t >= 1 ? null : p;
    if (!S.pull) { S.o.sx = x; S.o.sy = y; emit(S, 'pulled'); }
  }
  const o = S.o, w = LV.wind;              // se è fermo a terra e al riparo non serve simularlo
  if (S.duo && !S.pull && !(o.ground && o.vx === 0 && o.vy === 0 && o.x === o.px && o.y === o.py && !o.dash && !o.onBr && !o.onHead && !(o.x > w.x && o.x < w.x + w.w))) { // l'altro resta nel mondo: gravità, vento, spalle
    S.passive = true; swapBody(S); body(S, NOIN);
    if (S.y > SEA + 60) { S.x = S.px = S.sx; S.y = S.py = S.sy; S.vx = S.vy = 0; }
    swapBody(S); S.passive = false;
  }
  if (S.hold > 0) S.hold -= DT;
  world(S);
}
const dropG = S => { S.gr = S.gr.slice(); S.gr[S.gf] = S.t; S.gf = -1; S.vc = S.tick + 40; };   // il grifone torna al nido
const headY = S => S.o.y - 50;             // le spalle del Mamuthone
// l'anello migliore a portata: davanti e più in alto
function hookFor(S) {
  let best = -1, bd = 1e9;
  LV.hooks.forEach((h, i) => { const dx = h.x - S.x, d = Math.hypot(dx, h.y - S.y + 20); if (d < ROPE.range && h.y < S.y - 50 && d + (dx * S.face < -20 ? 200 : 0) < bd) { bd = d + (dx * S.face < -20 ? 200 : 0); best = i; } });
  return best;
}
// si può tirare il Mamuthone? Serve la via libera lungo l'arco e un punto d'arrivo solido
const pullAt = (p, u) => [p.x0 + (p.x1 - p.x0) * u, p.y0 + (p.y1 - p.y0) * u - 4 * p.h * u * (1 - u)];
function pullFor(S) {
  const o = S.o; if (!o) return null; const d = o.x - S.x; if (S.who || !S.duo || !S.ground || S.onHead || !o.ground || Math.abs(d) > ROPE.pull || Math.abs(d) < 2 * T || Math.abs(o.y - S.y) > 4 * T) return null;
  const j = Math.floor((S.y + 4) / T), at = x => solidAt(S, Math.floor((x - 15) / T), j) && solidAt(S, Math.floor((x + 15) / T), j), x1 = [S.x + Math.sign(d) * 44, S.x].find(at); if (x1 === undefined) return null;
  const p = { x0: o.x, y0: o.y, x1, y1: S.y, h: 26 + Math.abs(d) * .16, t: 0 }; S.who = 1; let ok = true;
  for (let i = 0; i <= 40 && ok; i++) if (hits(S, ...pullAt(p, i / 40))) ok = false;
  S.who = 0; return ok ? p : null;
}
function body(S, I) {
  const eco = !S.who, M = K.mam, Q = HK[S.kind], AB = S.mu ? 0 : S.ab, RUN = eco ? Q.run + Q.gallop * Math.max(0, Math.min(1, (S.gal - 40) / 40)) : M.run, PW = bw(S), PH = bh(S);
  S.px = S.x; S.py = S.y;
  if (S.passive && eco && S.onHead) {      // chi sta in spalla segue il Mamuthone
    const nx = S.x + S.o.x - S.o.px, ny = headY(S);
    if (Math.abs(nx - S.o.x) < 26 && !hits(S, nx, ny)) { S.x = nx; S.y = ny; S.vx = S.vy = 0; S.face = S.o.face; S.ground = true; S.brOk = true; S.lastG = S.tick; return; }
    S.onHead = false;
  }
  if (S.on >= 0) {                         // il tronco porta con sé chi ci sta sopra
    const e = LV.logs[S.on], [x1, y1] = logAt(e, S.t, S), dx = x1 - S.ox, dy = y1 - S.oy; S.on = -1;
    if (logOn(e, S.t, S) && Math.abs(dx) < 30 && Math.abs(dy) < 30) { if (!hits(S, S.x + dx, S.y)) S.x += dx; if (!hits(S, S.x, S.y + dy)) S.y += dy; } S.cv = e.kind === 5 || e.kind === 6 || e.kind === 9 ? dx / DT : 0;
  }
  let l = I.l, r = I.r, j = I.j, d = I.d, b = !!I.b;
  if (S.hold > 0) l = r = j = d = b = false;
  const jp = j && !S.pj, jr = !j && S.pj, dp = d && !S.pd, bp = b && !S.pb;
  S.pj = j; S.pd = d; S.pb = b;
  const dir = (r ? 1 : 0) - (l ? 1 : 0);
  if (jp) S.lastP = S.tick;
  if (S.lock > 0) S.lock--;
  if (S.dashCd > 0) S.dashCd--;

  // scia-ponte: gli ultimi istanti del percorso, più un breve tratto in avanti, diventano solidi
  if (eco && S.tick % 4 === 0) S.path = [...S.path.slice(-32), [S.x, S.y]];
  if (!eco && bp && !S.ringCd) {           // scuote i campanacci: il ponte del compagno si rinnova
    S.ringCd = M.ring; S.rang = S.t; if (S.brT > 0) S.brT = Q.bridge; emit(S, 'ring');
  }
  if (eco && S.kind === 2 && bp && S.ground && !S.ringCd) {   // i campanacci scacciano i Silenzi e rinnovano ciò che è fatto di suono
    S.ringCd = 60; if (S.brT > 0) S.brT = Q.bridge; if (S.ch.some(v => v > 0)) S.ch = S.ch.map(v => v > 0 ? K.chime : 0); emit(S, 'peal');
    if (S.mq.length) S.mq = S.mq.map((v, i) => Math.hypot(LV.mutes[i].x - S.x, LV.mutes[i].y - S.y) < LV.mutes[i].r + 5.5 * T ? S.t : v);
    LV.foes.forEach((q, i) => { if (S.foeDead >> i & 1) return; const f = foePos(q, S.t); if (Math.hypot(f.x - S.x, f.y - S.y) < 5.5 * T) { S.foeDead |= 1 << i; emit(S, 'pop', f); } });
  }
  if (eco && S.kind === 3 && S.rp < 0 && S.gf < 0) {
    if (bp && S.hk < 0) {
      const h = hookFor(S);
      if (h >= 0) { S.hk = h; S.rl = Math.hypot(LV.hooks[h].x - S.x, LV.hooks[h].y - S.y + 20); S.air = 1; S.dash = 0; S.gliding = false; S.lock = 0; S.lastP = NEVER; emit(S, 'hook', h); }
      else { const p = pullFor(S); if (p) { S.pull = p; S.hold = ROPE.pullT; S.vx = 0; S.face = Math.sign(p.x0 - S.x) || S.face; emit(S, 'pull'); } else emit(S, 'miss'); }
    } else if (S.hk >= 0 && (!b || jp || dp)) {   // lascia: conserva lo slancio, e con Salto si dà la spinta
      S.hk = -1; S.lock = 14; S.dashOk = true; S.air = 1; if (jp) { S.vy = Math.min(S.vy, 0) * .4 - 560; S.lastP = NEVER; } emit(S, 'unhook');
    }
  }
  if (eco && S.kind !== 3 && bp && (AB & ABIL.BRIDGE) && S.brOk && !S.ground && S.rp < 0 && S.gf < 0) {
    const p = [...S.path, [S.x, S.y]];
    for (let i = 1; i <= K.bridgeAhead; i++) { const ex = S.x + S.face * i * 14; if (hits(S, ex, S.y - 1)) break; p.push([ex, S.y]); }
    S.br = p; S.brT = Q.bridge; S.brOk = false; S.dash = 0; S.vy = 0; S.gliding = false; S.lock = 0; S.vx = Math.max(-K.run, Math.min(K.run, S.vx));
    emit(S, 'bridge');
  }
  // liane: si afferrano al volo, Salto o Scatto per lasciarle
  if (eco && S.vn >= 0 && (jp || dp || S.ground)) { S.vn = -1; S.vc = S.tick + 40; S.lock = 10; S.dashOk = true; S.air = 1; S.fl = Q.flutter; if (jp) { S.vy = Math.min(S.vy, 0) * .6 - 560; S.vx *= 1.1; S.lastP = NEVER; } emit(S, 'letgo'); }
  else if (eco && S.vn < 0 && S.hk < 0 && !S.ground && S.tick > S.vc) for (let i = 0; i < LV.vines.length; i++) {
    const v = LV.vines[i], dy = S.y - 20 - v.y; if (Math.abs(S.x - v.x) < 18 && dy > v.len * .35 && dy < v.len + 14) { S.vn = i; S.rl = Math.min(dy, v.len); S.dash = 0; S.gliding = false; S.lock = 0; S.air = 1; S.brOk = true; S.lastP = NEVER; emit(S, 'grab', i); break; }
  }
  // bolle: ci si entra al volo e portano su; Salto o Scatto le fa scoppiare
  if (eco && S.bb >= 0) {
    const e = LV.bubbles[S.bb], [, , u, n] = bubbleAt(e, S.t), top = u > .97 || n !== S.bp[S.bb]; if (jp || dp || top || S.ground) {
      emit(S, 'burst', S.bb); S.bb = -1; S.bc = S.tick + 36; S.dashOk = S.brOk = true; S.air = 1; S.fl = Q.flutter; S.vx = dir * RUN * .8; S.vy = jp ? -650 : top ? -430 : 0; S.bn = !jp; if (jp) S.lastP = NEVER; }
  } else if (eco && S.vn < 0 && S.hk < 0 && !S.ground && S.tick > S.bc) for (let i = 0; i < LV.bubbles.length; i++) {
    const e = LV.bubbles[i]; if (Math.abs(S.x - e.x) > 60) continue; const [bx, by, u, n] = bubbleAt(e, S.t);
    if (n !== S.bp[i] && u > .03 && u < .93 && Math.hypot(S.x - bx, S.y - 18 - by) < 40) { S.bb = i; S.bp = S.bp.slice(); S.bp[i] = n; S.dash = 0; S.gliding = false; S.lock = 0; S.air = 1; S.vx = S.vy = 0; S.lastP = NEVER; emit(S, 'bubble', i); break; }
  }
  // funi: ci si appende al volo e si scivola; Salto o Scatto per lasciarle, la corsa resta
  if (eco && S.rp >= 0) {
    const e = LV.ropes[S.rp], end = S.x <= e.x0 + 14 || S.x >= e.x1 - 14; if (jp || dp || end || S.ground) {
      const v = S.rv; S.rp = -1; S.vc = S.tick + 26; S.dashOk = S.brOk = true; S.air = 1; S.fl = Q.flutter; S.vx = Math.max(-RUN, Math.min(RUN, v)); S.cv = v - S.vx; if (jp) { S.vy = Math.min(S.vy, 0) * .5 - 600; S.lastP = NEVER; } emit(S, 'unclip'); }
  } else if (eco && !S.ground && S.vn < 0 && S.hk < 0 && S.bb < 0 && S.gf < 0 && S.tick > S.vc) for (let i = 0; i < LV.ropes.length; i++) {
    const e = LV.ropes[i]; if (S.x < e.x0 + 16 || S.x > e.x1 - 16) continue; const [y, m] = slideAt(e, S.x); if (Math.abs(S.y - HANDS - y) < 13) { S.rp = i; S.rv = Math.max(-620, Math.min(620, (S.vx + S.cv + S.vy * m) / (1 + m * m))); S.cv = 0; S.dash = 0; S.gliding = false; S.lock = 0; S.air = 1; S.lastP = NEVER; emit(S, 'clip', i); break; }
  }
  // il grifone: Salto batte le ali, Scatto lo lascia; oltre il suo cielo è lui a posarti
  if (eco && S.gf >= 0 && (dp || S.x > LV.griffons[S.gf].end || S.ground && S.t - S.gr[S.gf] > .5)) { const lost = !dp && !S.ground; dropG(S); S.dashOk = S.brOk = true; S.air = 1; S.fl = Q.flutter; emit(S, 'freeg', lost); }
  else if (eco && S.gf < 0 && S.vn < 0 && S.hk < 0 && S.bb < 0 && S.rp < 0 && S.tick > S.vc) for (let i = 0; i < LV.griffons.length; i++) {
    const e = LV.griffons[i]; if (S.t - S.gr[i] > 2.6 && Math.abs(S.x - e.x) < 36 && S.y > e.y - 110 && S.y < e.y + 8) { S.gf = i; S.gr = S.gr.slice(); S.gr[i] = S.t; S.ge = GRIF.wind; S.vy = -330; S.dash = 0; S.gliding = S.ground = false; S.lock = 0; S.cv = 0; S.lastG = S.lastP = NEVER; emit(S, 'griffon', i); break; }
  }
  // scatto
  if (dp && (eco ? AB & ABIL.DASH : S.ground) && S.dashOk && !S.dashCd && !S.dash) {
    S.dash = eco ? Q.dashT : M.chargeT; S.dashOk = false; S.dashCd = K.dashCd + S.dash; S.lock = 0;
    if (S.wall && !S.ground) S.face = -S.wall; else if (dir) S.face = dir;
    emit(S, eco ? 'dash' : 'charge');
  }
  if (S.dash > 0) {
    S.dash--; S.vx = S.face * (eco ? K.dash : M.charge); S.vy = 0; S.gliding = false;
    if (!S.dash) S.vx = S.face * RUN;
  } else if (eco && S.bb >= 0) {
    const [bx, by] = bubbleAt(LV.bubbles[S.bb], S.t), c = v => Math.max(-420, Math.min(420, v / DT)); S.vx = c(bx - S.x); S.vy = c(by + 18 - S.y); if (dir) S.face = dir;
  } else if (eco && S.rp >= 0) {
    const e = LV.ropes[S.rp], m = slideAt(e, S.x)[1]; if (dir) S.face = dir; S.rv = Math.max(-620, Math.min(620, (S.rv + (m / (1 + m * m) * 1500 + dir * 420) * DT) * (1 - .28 * DT)));
    S.vx = S.rv; const n = slideAt(e, S.x + S.rv * DT); S.vy = n ? (n[0] + HANDS - S.y) / DT : S.rv * m;
  } else if (eco && S.gf >= 0) {
    if (dir) S.face = dir; const up = LV.drafts.some(w => S.x > w.x && S.x < w.x + w.w && S.y > w.y && S.y < w.y + w.h), flap = j && S.ge > 0, to = (a, b, q) => a + Math.max(-q * DT, Math.min(q * DT, b - a));
    S.ge = up ? Math.min(GRIF.wind, S.ge + 3 * DT) : flap ? Math.max(0, S.ge - DT) : Math.min(GRIF.wind, S.ge + .6 * DT); S.vx = to(S.vx, dir * GRIF.v, 1000); S.vy = to(S.vy, up ? (j ? -GRIF.lift - 90 : -90) : flap ? -GRIF.lift : GRIF.sink, 1300);
  } else if (eco && (S.hk >= 0 || S.vn >= 0)) {            // pendolo: gravità, spinta di lato, poi la fune riporta sul cerchio
    const h = S.vn >= 0 ? LV.vines[S.vn] : LV.hooks[S.hk]; if (S.vn < 0) S.rl = Math.max(Math.min(S.rl, ROPE.len), S.rl - ROPE.reel * DT);
    if (dir) S.face = dir; S.vx += dir * ROPE.acc * DT; S.vy += K.rise * DT; const sp = Math.hypot(S.vx, S.vy); if (sp > 760) { S.vx *= 760 / sp; S.vy *= 760 / sp; }
    const nx = S.x + S.vx * DT - h.x, ny = S.y - 20 + S.vy * DT - h.y, d = Math.hypot(nx, ny);
    if (d > S.rl) { S.vx = (h.x + nx / d * S.rl - S.x) / DT; S.vy = (h.y + ny / d * S.rl + 20 - S.y) / DT; }
  } else {
    if (!S.lock) {
      if (dir) S.face = dir;
      const a = (eco ? K.acc : M.acc) * (S.ground ? S.icy ? .15 : 1 : K.air) * DT, goal = dir * RUN * (S.os >= 0 ? .4 : 1);
      S.vx += Math.max(-a, Math.min(a, goal - S.vx));
    }
    // salto: prima terra, poi parete, poi aria
    let jumped = false;
    if (S.tick - S.lastP <= K.buffer) {
      if (S.tick - S.lastG <= K.coyote) { S.vy = -(eco ? K.jump : M.jump); jumped = true; emit(S, 'jump'); }
      else if (eco && S.tick - S.lastW <= K.coyote) {
        S.vy = -K.wjy; S.vx = -S.wDir * K.wjx; S.face = -S.wDir; S.lock = K.wjLock; S.air = 1; jumped = true; emit(S, 'wjump', S.wDir);
      } else if (eco && (AB & ABIL.DOUBLE) && S.air > 0 && jp) { S.vy = -Q.dbl; S.air--; jumped = true; emit(S, 'djump'); }
      if (jumped) { S.lastP = S.lastG = S.lastW = NEVER; if (!j) S.vy *= K.cut; if (LV.stones.length) { S.jn ^= 1; emit(S, 'flip', S.jn); } }
    }
    if (S.vy >= 0 || jumped) S.bn = false;
    if (!jumped && jr && S.vy < 0 && !S.bn) S.vy *= K.cut;
    let gr = S.vy > 0 ? K.fall : K.rise;
    if (j && Math.abs(S.vy) < 170) gr *= .5;
    S.vy = Math.min(S.vy + gr * DT, K.maxFall);
    if (eco && S.wall && !S.ground && S.vy > Q.slide && dir === S.wall) S.vy = Q.slide;
    // planata e correnti
    const was = S.gliding;
    const full = !!(AB & ABIL.GLIDE), G = full ? Q.glide : 110; // la jana fluttua un attimo già prima della terza campana
    S.gliding = eco && (full || S.fl > 0 && !S.mu) && j && !S.ground && !jumped && (S.vy > 40 || was);
    if (S.gliding) {
      let up = false; if (!full) S.fl--;
      if (full) for (const w of LV.drafts) if ((w.pyre === undefined || S.pf >> w.pyre & 1) && S.x > w.x && S.x < w.x + w.w && S.y > w.y && S.y < w.y + w.h) up = true;
      if (up) S.vy = Math.max(-K.lift, S.vy - (S.vy > 0 ? 6000 : 3800) * DT);
      else if (S.vy > G) S.vy = Math.max(G, S.vy - 5200 * DT);
      if (!was) emit(S, 'glide');
    }
    // le canne soffiano: chi sta sulla bocca o ci passa sopra viene spinto in alto
    if (eco) for (const e of LV.pipes) if (Math.abs(S.x - e.x) < 42 && S.y <= e.y + 2 && S.y > e.y - e.h && pipeOn(e, S.t)) { S.vy = Math.max(-560, S.vy - (S.vy > 0 ? 9000 : 5200) * DT); S.bn = true; S.air = 1; S.dashOk = S.brOk = true; S.gliding = false; S.lastG = NEVER; break; }
  }

  // movimento orizzontale
  const q = LV.wind, windy = S.x > q.x && S.x < q.x + q.w && S.y > q.y && S.y < q.y + q.h + 4 && !(eco && S.onHead), push = windy ? (eco ? Q.wind : K.windMam) : 0;
  if (S.sl && (S.vn >= 0 || S.hk >= 0 || S.bb >= 0)) { S.vx += S.sl; S.sl = 0; }
  if (S.vn >= 0 || S.hk >= 0 || S.bb >= 0 || S.rp >= 0 || S.gf >= 0) S.cv = 0;     // chi salta da un animale o da una barca ne conserva la corsa finché è in aria
  const mv = S.vx + push + (S.ground ? 0 : S.cv) + (S.dash > 0 ? 0 : S.sl); let nx = S.x + mv * DT, h = hits(S, nx, S.y);
  if (h === 2 && S.dash > 0) { S.broke = true; emit(S, 'break'); h = hits(S, nx, S.y); }
  if (h >= 10 && eco && S.dash > 0 && LV.breaks[h - 10].kind !== 'ice') {      // un tronco secco o una ragnatela
    const q = LV.breaks[h - 10]; S.fa = S.fa.slice(); S.fa[h - 10] = S.t; emit(S, 'crack', h - 10); if (q.kind === 'trunk') { S.dash = 0; S.hold = .6; S.vx = 0; nx = S.x; } h = hits(S, nx, S.y);
  }
  if (h > 2 && h < 9 && !eco && S.dash > 0) { S.brk |= 1 << h - 3; emit(S, 'smash', nx); h = hits(S, nx, S.y); }
  if (h) {
    const s = Math.sign(mv);
    nx = s > 0 ? Math.floor((nx + PW / 2) / T) * T - PW / 2 : Math.ceil((nx - PW / 2) / T) * T + PW / 2;
    if (hits(S, nx, S.y)) nx = S.x;
    S.vx = S.cv = S.sl = S.rv = 0; S.gal = 0; if (S.dash > 1) S.dash = 0;
  }
  S.x = nx;
  // movimento verticale
  const vy0 = S.vy; let ny = S.y + S.vy * DT; const wasG = S.ground; S.ground = false;
  if (hits(S, S.x, ny)) {
    if (S.vy >= 0) { ny = Math.floor(ny / T) * T; S.ground = true; S.vy = 0; }
    else {
      let ok = false;                      // correzione degli spigoli sul soffitto
      for (let o = 2; o <= 14 && !ok; o += 2) for (const s of [1, -1]) if (!hits(S, S.x + s * o, ny)) { S.x += s * o; ok = true; break; }
      if (!ok) { ny = Math.ceil((ny - PH) / T) * T + PH; S.vy = 0; }
    }
  }
  let echo = false; S.onHead = false;
  if (eco && S.duo && !S.ground && S.vy >= 0 && Math.abs(S.x - S.o.x) < 25) {
    const hy = headY(S); if (S.y <= hy + .01 && ny >= hy && !hits(S, S.x, hy)) { ny = hy; S.ground = true; S.vy = 0; S.onHead = echo = true; }
  }
  if (!S.ground && S.vy >= 0) for (const e of LV.echoes) {
    if (S.ch[e.c] > 0 && S.x + PW / 2 > e.x && S.x - PW / 2 < e.x + e.w && S.y <= e.y + .01 && ny >= e.y) { ny = e.y; S.ground = true; S.vy = 0; echo = true; }
  }
  if (S.w && !S.ground && S.vy >= 0) for (let i = 0; i < LV.leaves.length; i++) {   // foglie: reggono poco, poi ricrescono
    const e = LV.leaves[i], a = S.t - S.lf[i]; if (S.x + PW / 2 > e.x && S.x - PW / 2 < e.x + e.w && S.y <= e.y + .01 && ny >= e.y && !(a > .75 && a < 3)) { ny = e.y; S.ground = true; S.vy = 0; echo = true; if (a >= 3) { S.lf = S.lf.slice(); S.lf[i] = S.t; emit(S, 'leaf', i); } }
  }
  if (S.w && !S.ground && S.vy >= 0) {
    for (let i = 0; i < LV.logs.length; i++) { const e = LV.logs[i]; if (S.x < e.x0 || S.x > e.x1) continue; const [ex, ey] = logAt(e, S.t, S); if (logOn(e, S.t, S) && S.x + PW / 2 > ex && S.x - PW / 2 < ex + e.w && S.y <= Math.max(ey, logAt(e, S.t - DT, S)[1]) + (e.kind === 4 || e.kind === 7 ? 1.5 : .01) && ny >= ey && !hits(S, S.x, ey)) {
      ny = ey; S.ground = true; S.vy = 0; echo = !!(e.ax || e.ay || e.kind); S.on = i; S.ox = ex; S.oy = ey; if (e.kind === 5 && S.rd[i] < 0) { S.rd = S.rd.slice(); S.rd[i] = S.t; S.rf = S.fire; emit(S, 'ride', i); } } }
    for (const l of [LV.stones, LV.tones]) for (const e of l) if ((l === LV.stones ? e.c === S.jn : toneOn(S, e)) && S.x + PW / 2 > e.x && S.x - PW / 2 < e.x + e.w && S.y <= e.y + .01 && ny >= e.y) { ny = e.y; S.ground = true; S.vy = 0; echo = true; }
    for (const e of LV.rays) if (rayOn(e, S.t) && S.x + PW / 2 > e.x && S.x - PW / 2 < e.x + e.w && S.y <= e.y + .01 && ny >= e.y) { ny = e.y; S.ground = true; S.vy = 0; echo = true; }
    for (let i = 0; i < LV.breaks.length; i++) { const e = LV.breaks[i], a = downAt(S, i); if (a > .5 && a < 1e6 && S.x + PW / 2 > e.x0 && S.x - PW / 2 < e.x1 && S.y <= e.y + .01 && ny >= e.y) { ny = e.y; S.ground = true; S.vy = 0; } }
  }
  const os = S.os; S.os = -1;               // discese: si resta incollati alla neve e la pendenza dà velocità
  if (S.w && !S.ground && S.vy >= 0) for (let i = 0; i < LV.slides.length; i++) {
    const e = LV.slides[i], v = slideAt(e, S.x); if (!v) continue; const was = slideAt(e, S.px) || v, k = os === i ? 16 : 0;
    if (S.y <= was[0] + k + 1 && ny >= v[0] - k && !hits(S, S.x, v[0])) { ny = v[0]; S.ground = true; S.vy = 0; S.os = i; S.sm = v[1]; echo = true; break; }
  }
  if (S.os >= 0) S.sl = Math.max(-420, Math.min(420, (S.sl + S.sm / (1 + S.sm * S.sm) * 1500 * DT) * (1 - .35 * DT)));
  const onBr = S.onBr; S.onBr = false;
  if (!S.ground && S.brT > 0 && S.vy >= 0) {
    const v = bridgeAt(S, S.x, S.y, S.y - (onBr ? 13 : .01), Math.max(ny, onBr ? S.y + 13 : ny));
    if (v !== null && !hits(S, S.x, v)) { ny = v; S.ground = true; S.vy = 0; S.onBr = echo = true; }
  }
  S.y = ny;
  if (S.ground) {
    S.icy = S.os < 0 && LV.ice.some(e => S.x > e.x && S.x < e.x + e.w && Math.abs(S.y - e.y) < 4);
    if (S.sl && S.os < 0) { const q = (S.icy ? 220 : 1500) * DT; S.sl = Math.abs(S.sl) <= q ? 0 : S.sl - Math.sign(S.sl) * q; }
    if (S.on < 0) S.cv = 0; S.dr = 0;
    if (eco) { S.fl = Q.flutter; if (!S.onBr) S.brOk = true; }
    S.lastG = S.tick; S.air = 1; if (!S.dash) S.dashOk = true; S.gliding = false;
    if (!wasG && vy0 > 200) emit(S, 'land', vy0);
  }
  S.wall = 0;
  if (!S.ground) for (const s of [1, -1]) if (hits(S, S.x + s * 3, S.y - 4) && hits(S, S.x + s * 3, S.y - 20)) S.wall = s;
  if (S.wall && !S.dash) { S.lastW = S.tick; S.wDir = S.wall; S.dashOk = true; if (eco) S.fl = Q.flutter; }
  if (eco && Q.gallop) {                   // il galoppo si prende correndo a terra e si conserva in salto
    if (dir !== Math.sign(S.vx) || Math.abs(S.vx) < 250) S.gal = 0; else if (S.ground && S.gal < 80) S.gal++;
  }

  // ultimo appoggio sicuro
  if (S.ground && !echo && !S.tide && !S.esc && S.tick % 12 === 0) {
    const a = Math.floor(S.x / T), b = Math.floor((S.y + 4) / T);
    if (solidAt(S, a - 1, b) && solidAt(S, a + 1, b) && !LV.spikes.some(s => S.x > s.x - 70 && S.x < s.x + s.w + 70 && Math.abs(S.y - s.y) < 60)
      && !LV.foes.some((f, i) => !(S.foeDead >> i & 1) && Math.abs(f.x - S.x) < f.ax + 60 && Math.abs(f.y - S.y) < 90)) { S.sx = S.x; S.sy = S.y; }
  }
}
function world(S) {
  const PH = bh(S);
  if (S.zone) {
    for (let i = S.fire + 1; i < LV.fires.length; i++) if (Math.abs(S.x - LV.fires[i].x) < 40 && S.ground) { S.fire = i; S.hp = 4; emit(S, 'camp', i); }
    if (!S.duo && Math.abs(S.x - LV.mam.x) < 52 && S.ground) { S.duo = true; S.o = newBody(LV.mam.x, LV.mam.y, -1); S.hold = 1.9; S.vx = 0; emit(S, 'wake'); }
    if (S.duo) {
      const m = S.who ? S : S.o, e = S.who ? S.o : S, on = b => Math.abs(b.x - LV.plate.x) < LV.plate.w / 2 + 12 && b.ground && Math.abs(b.y - LV.plate.y) < 6;
      if (!S.sw && Math.abs(e.x - LV.lever.x) < 30) { S.sw = true; emit(S, 'lever'); }
      const want = S.sw || on(m), gx = 377.5 * T, clear = Math.abs(S.x - gx) > 40 && Math.abs(S.o.x - gx) > 40;
      if (want !== S.gate && (want || clear)) { S.gate = want; emit(S, 'gate', want); }
      if (!S.win && S.t - S.rang < .1 && Math.abs(m.x - LV.pyre.x) < 5 * T && Math.abs(e.x - LV.pyre.x) < 5 * T) { S.win = true; S.hold = 99; S.vx = 0; emit(S, 'pyre'); }
    }
  }
  if (S.w) {
    const w = LV.worlds[S.w];
    for (let i = S.fire + 1; i < w.cps.length; i++) if (Math.abs(S.x - w.cps[i].x) < 40 && S.ground) { S.fire = i; S.hp = 4; emit(S, 'spring', i); }
    LV.shrooms.forEach((m, i) => { if (Math.abs(S.x - shroomX(m, S.t)) < 34 && S.y > shroomY(m, S.t) - 26 && S.y < shroomY(m, S.t) + 6 && S.vy >= 0) { S.y = shroomY(m, S.t) - 26; S.vy = m.fish ? -940 : -1080; S.bn = true; S.ground = false; S.dash = 0; S.air = 1; S.dashOk = S.brOk = true; S.fl = HK[S.kind].flutter; S.lastG = S.lastP = NEVER; emit(S, 'bounce', i); } });
    LV.seeds.forEach((m, i) => { if (S.t - S.sd[i] > 2.4 && Math.hypot(S.x - m.x, S.y - 17 - m.y) < 40) { S.sd = S.sd.slice(); S.sd[i] = S.t; S.air = 1; S.dashOk = S.brOk = true; S.dashCd = 0; S.fl = HK[S.kind].flutter; emit(S, 'seed', i); } });
    // tamburi: ogni colpo di fila, senza toccare terra, lancia più in alto
    LV.drums.forEach((m, i) => { if (Math.abs(S.x - m.x) < 46 && S.y > m.y - 32 && S.y < m.y + 6 && S.vy >= 0 && S.rp < 0 && S.gf < 0) { S.y = m.y - 32; S.vy = -DRUM[Math.min(S.dr, 2)]; S.dr++; S.bn = true; S.ground = false; S.dash = 0; S.air = 1; S.dashOk = S.brOk = true; S.fl = HK[S.kind].flutter; S.lastG = S.lastP = NEVER; emit(S, 'drum', [i, Math.min(S.dr, 3)]); } });
    // gong: l'onda che parte accende le pietre, scaccia i Silenzi e per un po' ridà la voce
    LV.gongs.forEach((g, i) => {
      if (S.t - S.gt[i] > 1.2 && Math.abs(S.x - g.x) < 32 && S.y > g.y - 120 && S.y < g.y + 8 && !(S.dead > 0)) { S.gt = S.gt.slice(); S.gt[i] = S.t; emit(S, 'gong', i); }
      const q = (S.t - S.gt[i]) * WAVE.v; if (q > WAVE.reach) return;
      LV.mutes.forEach((m, n) => { if (Math.abs(Math.hypot(m.x - g.x, m.y - g.y) - q) < 4) { S.mq = S.mq.slice(); S.mq[n] = S.t; emit(S, 'hush', n); } });
      LV.foes.forEach((f, n) => { if (S.foeDead >> n & 1) return; const p = foePos(f, S.t); if (Math.abs(Math.hypot(p.x - g.x, p.y - 20 - g.y) - q) < 5) { S.foeDead |= 1 << n; emit(S, 'pop', p); } });
    });
    if (LV.mutes.length) { const m = LV.mutes.some((e, i) => !hushed(S, i) && Math.hypot(S.x - e.x, S.y - 18 - e.y) < e.r); if (m !== S.mu) { S.mu = m; emit(S, m ? 'mute' : 'voice'); } }
    // il campanile: il Silenzio sale da sotto e non resta mai troppo indietro
    if (LV.climb && !S.win && !(S.dead > 0)) {
      if (!S.tide && S.y < LV.climb.on) { S.tide = LV.climb.on + 12 * T; emit(S, 'tide'); }
      if (S.tide) { S.tide = Math.max(LV.climb.top, Math.min(S.y + 15 * T, S.tide - LV.climb.v * DT)); if (S.y > S.tide + 14) hurt(S, 'tide'); }
    }
    if (LV.brace) {                        // la brace: si prende dai fuochi accesi, scioglie il ghiaccio e accende le pire
      if (S.em > 0) { S.em = Math.max(0, S.em - DT); if (!S.em) emit(S, 'cold'); }
      const near = (m, d) => Math.abs(S.x - m.x) < d && S.y > m.y - 74 && S.y < m.y + 8, take = i => { if (S.em <= 0) emit(S, 'ember', i); S.em = EMBER; };
      if (!(S.dead > 0)) {
        for (let i = 0; i <= S.fire; i++) if (near(w.cps[i], 40)) take(i); for (const m of LV.embers) if (near(m, 36)) take(-1);
        for (let i = 0; i < LV.pyres.length; i++) if (near(LV.pyres[i], 48)) { if (S.pf >> i & 1) take(-1); else if (S.em > 0) { S.pf |= 1 << i; emit(S, 'ignite', i); } }
        if (S.em > 0) for (let i = 0; i < LV.breaks.length; i++) { const q = LV.breaks[i]; if (q.kind === 'ice' && S.fa[i] < 0 && Math.abs(S.x - q.x) < 74 && S.y > q.top - 10 && S.y - PH < q.y + 10) { S.fa = S.fa.slice(); S.fa[i] = S.t; emit(S, 'melt', i); } }
      }
    }
    for (let i = 0; i < LV.drops.length; i++) {   // ghiaccioli: tremano e cadono; quelli grandi restano a galla
      const e = LV.drops[i], a = S.t - S.ic[i], end = e.tl;
      if (a > (e.berg ? 7.4 : 4)) { if (Math.abs(S.x - e.x) < (e.berg ? 7.2 * T : 62) && S.y > e.y && S.y < e.y + e.h + 70 && !(S.dead > 0)) { S.ic = S.ic.slice(); S.ic[i] = S.t; emit(S, 'creak', i); } continue; }
      if (a >= end) { if (a - DT < end) emit(S, e.berg ? 'plunge' : 'shatter', i); continue; }
      if (a > .45 && !e.berg) { const y = e.y + 1300 * (a - .45) ** 2; if (Math.abs(S.x - e.x) < 20 && S.y - PH < y + 44 && S.y > y) hurt(S, 'foe'); }
    }
    // la fuga: il Silenzio parte da dietro, prende velocità e non resta mai troppo lontano
    if (w.chase && !S.win && !S.esc && S.x > w.chase.on && S.dead <= 0) { S.esc = w.chase.from; S.escT = 0; emit(S, 'chase'); }
    if (S.esc && !S.win) { S.escT += DT; S.esc = Math.max(S.esc + K.esc * Math.min(1, Math.max(0, S.escT - .6) / 2.4) * DT, S.x - K.lag - 200 * Math.max(0, 1 - S.escT)); if (S.x < S.esc + 6) hurt(S, 'tide'); }
    for (const e of LV.logs) {
      if (e.kind === 4) { const k = S.sk[e.i], q = Math.max(0, Math.min(84, k + (S.on === e.i ? 44 : -66) * DT)); if (q !== k) { S.sk = S.sk.slice(); S.sk[e.i] = q; } }   // il sughero cede piano sotto il peso, poi torna a galla
      if (e.kind === 7) {                    // il giunco si piega sotto il peso e poi scatta come una fionda
        const k = S.sk[e.i], q = S.on === e.i ? k + 125 * DT : Math.max(0, k - 420 * DT); if (q !== k) { S.sk = S.sk.slice(); S.sk[e.i] = Math.min(46, q); }
        if (q >= 46) { S.vy = -1190; S.bn = true; S.ground = false; S.on = -1; S.air = 1; S.dash = 0; S.dashOk = S.brOk = true; S.lastG = S.lastP = NEVER; emit(S, 'fling', e.i); }
      }
      if (e.kind === 6) {                    // la barca va dove ti sporgi; vuota, prosegue un po' e poi torna a riva
        const k = S.sk[e.i], v = S.sv[e.i], w2 = e.w / 2; if (S.on === e.i || k || v) {
          let n = v; if (S.on === e.i) { const a = Math.max(-1, Math.min(1, (S.x - e.x - k - w2) / w2 * 2)); n += ((Math.abs(a) > .2 ? a * 210 : 0) - v) * 1.7 * DT; } else n = v > 45 ? v * (1 - .3 * DT) : Math.max(v - 220 * DT, -120);
          let q = k + n * DT; if (q <= 0) { q = 0; n = Math.max(0, n); } if (q >= e.ax) { q = e.ax; n = Math.min(0, n); if (v > 60) emit(S, 'bump', e.i); }
          S.sk = S.sk.slice(); S.sv = S.sv.slice(); S.sk[e.i] = q; S.sv[e.i] = n;
        }
      }
      if (e.kind === 5 && S.rd[e.i] >= 0) {  // al galoppo travolge tronchi secchi e Silenzi; se resti indietro si ricomincia dalla domus
        const [bx, by] = logAt(e, S.t, S), end = bx >= e.p[e.p.length - 1][0]; if (!end && !e.bird) {
          LV.breaks.forEach((q, i) => { if (S.fa[i] < 0 && q.kind === 'trunk' && bx + e.w > q.x - 44 && bx < q.x && Math.abs(q.y - by - RIDE.h) < 2 * T) { S.fa = S.fa.slice(); S.fa[i] = S.t; emit(S, 'crack', i); } });
          LV.foes.forEach((q, i) => { if (S.foeDead >> i & 1) return; const f = foePos(q, S.t); if (f.x > bx && f.x < bx + e.w + 16 && f.y > by + 14 && f.y < by + RIDE.h + 30) { S.foeDead |= 1 << i; emit(S, 'pop', f); } });
        }
        if (end && Math.abs(bx - S.x) < 7 * T) S.rk |= 1 << e.i; if (S.rf === S.fire && !(S.rk >> e.i & 1) && bx - S.x > 15 * T && !(S.dead > 0)) { emit(S, 'lost'); hurt(S, 'tide'); }
      }
    }
    if (w.exit && !S.win && S.dead <= 0 && Math.abs(S.x - w.exit.x) < 34 && Math.abs(S.y - w.exit.y) < 8 && S.ground) { S.win = true; S.hold = 99; S.vx = 0; emit(S, 'exit'); }
    if (S.bb < 0) for (const q of LV.water) if (S.x > q.x - 10 && S.x < q.x + q.w + 10 && S.y > waterY(q, S.t) + 26 && S.y < waterY(q, S.t) + 200 + q.amp && !(S.dead > 0)) { emit(S, 'splash'); hurt(S, 'fall'); }
    if (w.heart && !S.win && Math.abs(S.x - w.heart.x) < 40 && S.ground) { S.win = true; S.esc = 0; S.hold = 99; S.vx = 0; emit(S, 'heart'); }
  }
  // campanelle
  for (let i = 0; i < LV.chimes.length; i++) {
    const c = LV.chimes[i];
    if (Math.abs(S.x - c.x) < 30 && S.y > c.y - 100 && S.y < c.y + 10) {
      if (S.ch[i] < K.chime - .8) { emit(S, 'chime', i); S.ch[i] = K.chime; } else S.ch[i] = Math.max(S.ch[i], K.chime - .5);
    }
  }
  // l'arpa
  if (!S.hs && Math.abs(S.x - LV.harp.x) < 30 && S.y > LV.harp.y - 260 && S.y <= LV.harp.y + 2) {
    S.hs = true; S.ab |= ABIL.BRIDGE; S.hp = 4; S.hold = 1.3; S.vx = 0; S.dash = 0; S.sx = LV.harp.x; S.sy = LV.harp.y; emit(S, 'harp');
  }
  // grandi campane
  for (let i = 0; i < LV.bells.length; i++) {
    const b = LV.bells[i];
    if (!(S.bells >> i & 1) && Math.abs(S.x - b.x) < 34 * b.size && S.y > b.y - 260 && S.y <= b.y + 2) {
      if (i === 3 && !S.ground) continue;
      S.bells |= 1 << i; S.ab |= b.ab; S.hp = 4; S.hold = 1.9; S.vx = 0; S.dash = 0; S.tide = 0;
      if (i < 3) { S.cp = i; S.sx = b.x; S.sy = b.y; } else S.win = true;
      emit(S, 'bell', i);
    }
  }
  // Silenzi
  for (let i = 0; i < LV.foes.length; i++) {
    if (S.foeDead >> i & 1) continue;
    const f = foePos(LV.foes[i], S.t), dx = Math.abs(S.x - f.x), top = f.y - 40;
    if (dx < 30 && S.y > top && S.y - PH < f.y) {
      if (S.dash > 0) { S.foeDead |= 1 << i; S.dashOk = true; emit(S, 'pop', f); }
      else if (S.vy > 60 && S.y < f.y - 12) { S.foeDead |= 1 << i; S.vy = -600; S.air = 1; S.dashOk = true; emit(S, 'pop', f); }
      else hurt(S, 'foe');
    }
  }
  for (const s of LV.spikes) if (S.x + 6 > s.x && S.x - 6 < s.x + s.w && S.y > s.y - 16 && S.y < s.y + 8) hurt(S, 'spike');
  if (S.y > SEA + 60) hurt(S, 'fall');
  // la marea del Silenzio
  if (!S.w && !S.tide && !S.win && !(S.bells >> 3 & 1) && S.ground && S.x > 286 * T && S.x < 290 * T && S.y <= LV.tideFrom.y + 1) {
    S.tide = LV.tideFrom.y + 15 * T; S.sx = 287 * T; S.sy = LV.tideFrom.y; emit(S, 'tide');
  }
  if (S.tide && !S.w) { S.tide = Math.max(LV.tideTop, S.tide - K.tide * DT); if (S.y > S.tide + 14) hurt(S, 'tide'); }
}
if (typeof module !== 'undefined') module.exports = { get LV() { return LV; }, WX, logAt, logOn, slideAt, marchAt, toneOn, pipeOn, hushed, WAVE, DRUM, HANDS, GRIF, EMBER, RIDE, bubbleAt, waterY, useLevel, newWorld, hookFor, pullFor, HK, newZone, swapBody, T, OY, K, newState, step, hits, DT, ABIL };
