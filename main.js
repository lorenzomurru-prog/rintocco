'use strict';
// Janas: ciclo di gioco, telecamera, effetti, comandi e interfaccia.
{
const $ = i => document.getElementById(i), cv = $('game'), c = cv.getContext('2d', { alpha: false });
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let S = newState(), mode = 'title', W = 1, H = 1, scale = 1, view = 1;
const cam = { x: 0, y: 0, fx: S.x, fy: S.y, look: 0, zoom: 1 }, A = { phase: 0, sq: 0, sqv: 0 }, AM = { phase: 0, sq: 0, sqv: 0 }, now2 = () => S.who ? AM : A;
let dawn = 0, ringK = 0, fireK = LV.fires.map(() => 0), last = null;
let stage = 0, trauma = 0, stop = 0, now = 0, flash = 0, caveK = 0, playT = 0, falls = 0, got = new Uint8Array(LV.notes.length), nGot = 0, sinceHeal = 0;
let parts = [], waves = [], trail = [], swing = [], lit = [], chSw = [], logDip = [], vineSw = [], flock = [], inTree = [], fell = [];
// le liste che dipendono dal livello caricato
function fit() { caveK = muK = 0; drSq = LV.drums.map(() => 0); goSw = LV.gongs.map(() => 0); stK = [1, 0]; muA = LV.mutes.map(() => 1); piOn = LV.pipes.map(() => false); pyreK = []; paces = 0; got = new Uint8Array(LV.notes.length); swing = LV.bells.map(() => ({ a: 0, v: 0 })); lit = LV.bells.map(() => 0); chSw = LV.chimes.map(() => 0); shSq = LV.shrooms.map(() => 0); logDip = LV.logs.map(() => 0); vineSw = LV.vines.map(() => 0); flock = LV.birds.map(() => -1); inTree = LV.hollows.map(() => 0); fell = LV.breaks.map(() => true); }
const opt = { shake: !reduce };

// ---------- salvataggio ----------
const KEY = 'rintocco-1'; let save = null;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const valid = s => s && Number.isInteger(s.cp) && s.cp >= 0 && s.cp < 3 && Array.isArray(s.got) ? s : null;
function store() { if (demo) return; save = { cp: S.cp, harp: S.hs, got: [...got], playT, falls }; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } }
let demo = false;
function begin(from) {
  last = from; demo = !!from?.demo; S = from?.world ? newWorld(from.world, from.n) : from?.zone ? newZone() : newState(from ? from.cp : -1, !!from?.harp); S.kind = heroKind; if (!demo && !S.w && !S.zone) S.ab = 15; setLand(S.w); fit(); lvN = from?.n || 0; exitK = 0; springK.fill(0); springK[0] = 1; nTot = LV.n ? LV.notes.length : S.w ? LV.notes.filter(n => n.x > WX[S.w] * T && n.x < WX[S.w + 1] * T).length : LV.nMain; dawn = ringK = 0; escX = escK = 0; fireK.fill(0);
  if (demo && !S.zone && !S.w) { S.broke = true; S.x = S.px = S.sx = 197 * T; S.y = S.py = S.sy = LV.harp.y; } if (from) from.got.forEach((v, i) => { if (i < got.length) got[i] = v ? 1 : 0; });
  nGot = got.reduce((a, b) => a + b, 0); playT = from?.playT || 0; falls = from?.falls || 0; sinceHeal = 0;
  lit = LV.bells.map((_, i) => S.bells >> i & 1); parts = []; waves = []; trail = []; earInit = false; for (const f of flowers) { f.o = 0; f.on = false; }
  cam.fx = S.x; cam.fy = S.y; snap = true; stage = S.cp + 1; mode = 'play'; stop = 0; trauma = 0; Snd.layer(S.zone ? 0 : S.w ? 1 : S.cp + 1); Snd.land(S.zone ? 4 : SITE(S.w)); show(null); hud(); cv.focus();
  if (!demo && !S.w && !S.zone) from ? say('Le quattro campane', 'Si riparte dall’ultima campana.', 4) : say('Le quattro campane', 'Hai tutte le voci. Risveglia le campane una a una: la partita si salva a ogni rintocco.', 7);
}
let snap = true, strum = -1, nTot = 0, escX = 0, escK = 0, beatT = 0; const springK = [1, 0, 0, 0]; let shSq = [], lvN = 0, exitK = 0, drSq = [], goSw = [], stK = [1, 0], muA = [], muK = 0, piOn = [], zipT = 0, told = new Set(); const SITE = k => k % 5;   // il mondo 5 del motore è la tappa 0 della mappa

// ---------- interfaccia ----------
const NAMES = ['Muflone', 'Jana', 'Mamuthone', 'Issohadore'], ART = ['il muflone', 'la jana', 'il giovane Mamuthone', 'l’Issohadore'], INTRO = ['Sei un giovane muflone con al collo l’ultimo sonaglio.', 'Sei una jana, piccola fata delle grotte.', 'Sei un giovane Mamuthone.', 'Sei l’Issohadore, che guida i Mamuthones con la fune.'];
const MOVE = ['Si aggrappa alle pareti e il suo ponte dura di più.', 'Fluttua: tieni premuto Salto in aria. A terra è un po’ più lenta.', 'Carica più a lungo degli altri. Da terra, ↓ o S: i campanacci scacciano i Silenzi vicini. Doppio salto più basso.', 'Tieni premuto ↓ o S per lanciare il laccio agli anelli e dondolare. Non ha la scia-ponte.'];
const LAZO = () => touch ? 'Tieni premuto Laccio vicino a un anello per dondolare. Lascia per volare via, o tocca Salto per una spinta.' : 'Tieni premuto ↓ o S vicino a un anello per dondolare. Lascia per volare via, o premi Salto per una spinta.';
function pick(i, keep) {                   // le mosse di ciascuno sono in HK, dentro sim.js
  heroKind = i; [...$('heroes').children].forEach((b, n) => b.setAttribute('aria-checked', n === i)); $('who').textContent = INTRO[i]; $('move').textContent = touch ? MOVE[i].replace('↓ o S', i === 3 ? 'Laccio' : 'tocca Scia') : MOVE[i]; $('touch').children[2].textContent = i === 3 ? 'Laccio' : 'Scia'; $('demo').textContent = i === 3 ? 'Prova il laccio' : 'Prova la scia-ponte'; if (keep) try { localStorage.setItem('rintocco-hero', i); } catch { }
}
function portraits() {
  const was = heroKind; [...$('heroes').children].forEach((b, i) => { const v = b.querySelector('canvas'), q = v.getContext('2d'); v.width = 176; v.height = 160; q.scale(3, 3); heroKind = i; drawHero(q, { vx: 0, vy: 0, face: 1, ground: true, dash: 0, wall: 0, gliding: false, inv: 0, hold: 0 }, [29, 31, 32, 30][i], 50, { plain: true, phase: 0, sq: 0, face: 1 }, 0, 1, 0); b.onclick = () => pick(i, true); }); heroKind = was; earInit = false;
}
function show(id) { if (id === 'end') { $('more').textContent = LV.n ? `Vai al livello ${lvN + 1}` : 'Continua il viaggio'; $('endMap').hidden = !LV.n; $('home2').hidden = !!LV.n; } for (const s of ['title', 'worlds', 'pause', 'end']) $(s).hidden = s !== id; $('hud').hidden = id === 'title' || id === 'worlds' || id === 'end'; $('touch').hidden = !touch || id !== null; if (id) $(id).querySelector('.main:not([hidden])')?.focus({ preventScroll: true }); }
function hud() {
  $('lights').innerHTML = [0, 1, 2, 3].map(i => `<i class="${i < S.hp ? 'on' : ''}"></i>`).join(''); $('lights').setAttribute('aria-label', `Luci: ${S.hp} su 4`);
  $('bells').hidden = S.zone || S.w > 0; $('notes').hidden = S.zone; $('swap').hidden = !S.duo; $('swap').textContent = S.who ? `${heroKind === 2 ? 'Grande' : 'Mamuthone'} ⇄ ${heroKind === 2 ? 'Giovane' : NAMES[heroKind]}` : `${heroKind === 2 ? 'Giovane' : NAMES[heroKind]} ⇄ ${heroKind === 2 ? 'Grande' : 'Mamuthone'}`;
  $('notes').textContent = `${nGot} / ${nTot}`; [...$('bells').children].forEach((b, i) => b.classList.toggle('on', !!(S.bells >> i & 1)));
}
let sayT; function say(a, b, s = 5) { if (mode === 'title') return; $('say').innerHTML = `<b></b><span></span>`; $('say').firstChild.textContent = a; $('say').lastChild.textContent = b; $('say').classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => $('say').classList.remove('on'), s * 1000); }
function pause(p) { if (p && mode === 'play') { mode = 'pause'; $('say').classList.remove('on'); Snd.pause(true); $('toCp').textContent = S.zone ? 'Torna all’ultimo falò' : S.w === 4 ? 'Torna all’ultimo falò' : S.w === 5 ? 'Torna all’ultima campanella' : S.w ? 'Torna all’ultima domus' : 'Torna all’ultima campana'; show('pause'); clearInput(); } else if (!p && mode === 'pause') { mode = 'play'; Snd.pause(false); show(null); cv.focus(); } }
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
$('go').onclick = () => { Snd.start(); worlds(); };
// ---------- la mappa ----------
const done = { get v() { try { return +localStorage.getItem('rintocco-mondi') || 0; } catch { return 0; } }, add(b) { try { localStorage.setItem('rintocco-mondi', this.v | 1 << b); } catch { } } };
const HINT = [, 'Salta sui funghi luminosi: ti lanciano in alto. In fondo c’è il cuore del bosco.', 'Le foglie cedono dopo un attimo. Nelle correnti tieni premuto Salto per salire.', 'Tocca i semi di luna in aria: ridanno scatto e doppio salto.'];
// livelli completati di ogni mondo: { mondo: maschera di bit }
const lvs = { read() { try { return JSON.parse(localStorage.getItem('rintocco-livelli')) || {}; } catch { return {}; } }, has(k, n) { return !!(this.read()[k] >> n & 1) || isDone(k); }, add(k, n) { const o = this.read(); o[k] = (o[k] || 0) | 1 << n; try { localStorage.setItem('rintocco-livelli', JSON.stringify(o)); } catch { } } };
const lvOpen = (k, n) => allOpen || n === 1 || lvs.has(k, n - 1) || !k && n === LEVELS[0].length && !!save; let selL = 1;
function play(i, n = 0) {
  Snd.start(); const L = LEVELS[i]; if (L) { const q = L[(n ||= selL) - 1]; if (!i && q.old) return begin(save); begin({ world: i || 5, n, demo: true, got: [] }); return say(`${n}. ${q.name}`, q.hint, 6); }
  if (i === 4) { begin({ zone: true, demo: true, got: [] }); say(TALE[4].n, 'I Mamuthones sono diventati pietra e l’inverno non finisce. Cerca il primo.', 6); }
  else { begin({ world: i, demo: true, got: [] }); say(TALE[i].n, HINT[i], 7); }
}
// ogni mondo finito accende la sua zona e apre la successiva; «Apri tutti» toglie i lucchetti
const free = { get v() { try { return localStorage.getItem('rintocco-aperti') === '1'; } catch { return false; } }, set v(b) { try { localStorage.setItem('rintocco-aperti', b ? '1' : '0'); } catch { } } };
let allOpen = free.v, sel = 0, fresh = -1; const litM = TALE.map(() => 0), isDone = i => done.v >> i & 1, isOpen = i => allOpen || !i || isDone(i) || isDone(i - 1), thumbs = [];
const mapC = $('map').getContext('2d');
TALE.forEach((T, i) => { const e = document.createElement('button'), [x, y] = geo(...T.at); e.style.left = x / MAPW * 100 + '%'; e.style.top = y / MAPH * 100 + '%'; e.innerHTML = '<span></span>'; e.firstChild.textContent = T.n; e.onclick = () => choose(i); $('nodes').append(e); });
function thumb(i) {                        // la veduta si dipinge la prima volta che si sceglie la tappa
  if (!thumbs[i]) { const v = thumbs[i] = mkCanvas(640, 360), q = v.getContext('2d'), h = 690, w = h * 16 / 9; q.scale(360 / h, 360 / h); { const k = i || 5; drawForest(q, w, h, { x: (WX[k] || 0) * T + 900, y: 800 }, k, .15, 3, .36); for (const id of [...woodCache.keys()]) if (id.endsWith('_0.36')) woodCache.delete(id); } }
  $('view').getContext('2d').drawImage(thumbs[i], 0, 0);
}
function choose(i, n) {
  sel = i; const Q = TALE[i], d = isDone(i), o = isOpen(i); [...$('nodes').children].forEach((e, n) => { e.setAttribute('aria-pressed', n === i); e.setAttribute('aria-label', `${TALE[n].n}${isDone(n) ? ', completato' : isOpen(n) ? '' : ', ancora chiuso'}`); e.classList.toggle('shut', !isOpen(n)); });
  $('wName').textContent = Q.n; $('wPlace').textContent = Q.place + (d ? ', zona riaccesa' : ''); $('wTale').textContent = !o ? `Il filo di luce non arriva ancora qui. Prima completa «${TALE[i - 1].n}».` : d ? Q.post : Q.pre; $('wHow').textContent = o ? Q.how : ''; $('fresh').hidden = true;
  $('play').disabled = !o; $('play').textContent = !o ? 'Ancora chiuso' : d ? 'Gioca ancora' : 'Parti'; levels(i, n); setTimeout(() => { if (sel === i && !$('worlds').hidden) thumb(i); }, 30);
}
function levels(i, n) {                     // la fila dei livelli sotto il racconto
  const L = o => LEVELS[i][o - 1], e = $('levels'); e.hidden = !LEVELS[i] || !isOpen(i); $('worlds').classList.toggle('many', !e.hidden); if (e.hidden) return;
  if (!n) { n = 1; while (n < LEVELS[i].length && lvs.has(i, n)) n++; if (isDone(i)) n = 1; if (!i && save) n = LEVELS[0].length; } selL = n;
  e.innerHTML = ''; LEVELS[i].forEach((q, j) => { const m = j + 1, b = document.createElement('button'), ok = lvs.has(i, m), op = lvOpen(i, m); b.textContent = m; b.disabled = !op; b.className = ok ? 'ok' : ''; b.setAttribute('aria-pressed', m === n); b.setAttribute('aria-label', `Livello ${m}: ${q.name}${ok ? ', completato' : op ? '' : ', ancora chiuso'}`); b.onclick = () => levels(i, m); e.append(b); });
  $('wHow').innerHTML = '<b></b> '; $('wHow').firstChild.textContent = `${L(n).name}.`; $('wHow').append(L(n).hint); const cont = !i && !!L(n).old && !!save; $('fresh').hidden = !cont; $('play').textContent = cont ? 'Continua' : `Gioca il livello ${n}`;
}
function worlds(from = -1) {               // from = mondo appena completato: la sua zona si accende sotto gli occhi
  mode = 'title'; show('worlds'); $('worlds').scrollTop = 0; fresh = from; TALE.forEach((_, i) => { litM[i] = isDone(i) && i !== from ? 1 : 0; }); if (from >= 0) Snd.play('spring', 0);
  const nx = TALE.findIndex((_, i) => !isDone(i) && isOpen(i)); $('worldsT').textContent = nx < 0 ? 'L’isola ha ritrovato la voce' : 'Il filo di luce'; choose(from >= 0 ? from : nx < 0 ? 4 : nx); $('openAll').hidden = allOpen || TALE.every((_, i) => isOpen(i) && (!LEVELS[i] || isDone(i))); $('next').hidden = from < 0 || nx < 0; $('next').classList.toggle('main', !$('next').hidden); $('play').classList.toggle('main', $('next').hidden); $('next').onclick = () => { choose(nx); $('next').hidden = true; $('play').classList.add('main'); $('play').focus({ preventScroll: true }); };
  $($('next').hidden ? 'play' : 'next').focus({ preventScroll: true }); requestAnimationFrame(mapLoop);
}
let mapT = 0; function mapFrame(dt) { mapT += dt; TALE.forEach((_, i) => { if (isDone(i)) litM[i] = Math.min(1, litM[i] + dt / 2.6); }); drawMap(mapC, $('map').width, $('map').height, litM, sel, TALE.map((_, i) => isOpen(i)), reduce ? 0 : mapT); }
let mapP = 0; function mapLoop(ts) { if ($('worlds').hidden) return; mapFrame(Math.min(.05, Math.max(0, (ts - mapP) / 1000))); mapP = ts; requestAnimationFrame(mapLoop); }
$('play').onclick = () => play(sel); $('fresh').onclick = () => { Snd.start(); begin(null); };
$('openAll').onclick = () => { allOpen = free.v = true; $('openAll').hidden = true; choose(sel); };
$('back').onclick = () => title(); $('endMap').onclick = () => { const k = SITE(S.w), n = lvN; $('home2').onclick(); worlds(); choose(k, Math.min(n + 1, LEVELS[k].length)); };
$('more').onclick = () => { if (LV.n) return play(SITE(S.w), lvN + 1); const i = S.w || (S.zone ? 4 : 0), w = S.win; $('home2').onclick(); worlds(w ? i : -1); };
$('toMap').onclick = () => { $('home').onclick(); worlds(); };
$('cont').onclick = () => { Snd.start(); begin(save); };
$('demo').onclick = () => { Snd.start(); begin({ cp: 1, demo: true, got: [] }); heroKind === 3 ? say('Il laccio', LAZO(), 8) : say('Suona l’arpa', 'Raggiungila per sbloccare la scia-ponte.', 4); };
$('resume').onclick = () => pause(false); $('pbtn').onclick = () => pause(true);
$('toCp').onclick = () => { pause(false); S.hp = 0; respawn(S); snap = true; hud(); };
$('again').onclick = () => { if (!demo) try { localStorage.removeItem(KEY); } catch { } if (!demo) save = null; begin(demo ? last : null); };
$('restart').onclick = () => { Snd.pause(false); $('again').onclick(); };
// alla schermata iniziale: prima salva, così «Continua» riparte dall'ultima campana
function title() { Snd.land(-1);
  $('cont').hidden = !save; S = newState(); setLand(0); fit(); S.x = S.px = LV.bells[3].x - 150; S.y = S.py = LV.bells[3].y; stage = .8;
  parts = []; waves = []; trail = []; lit.fill(0); flash = trauma = stop = 0; earInit = false; snap = true; mode = 'title'; portraits(); $('say').classList.remove('on'); clearInput(); show('title');
}
$('home').onclick = $('home2').onclick = () => { if (!demo && !S.win && S.cp >= 0) store(); Snd.pause(false); Snd.layer(0); title(); };
for (const [id, k] of [['vmus', 'mus'], ['vsfx', 'sfx']]) $(id).oninput = e => { Snd.vol[k] = e.target.value / 100; Snd.setVol(); };
$('shake').checked = opt.shake; $('shake').onchange = e => { opt.shake = e.target.checked; };

// ---------- comandi ----------
const keys = new Set(), tch = { l: 0, r: 0, j: 0, d: 0, b: 0, s: 0 }; let touch = matchMedia('(pointer: coarse)').matches, padJ = false, lastPad = false;
const MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'j', ArrowUp: 'j', KeyW: 'j', KeyZ: 'j', KeyC: 'j', ShiftLeft: 'd', ShiftRight: 'd', KeyX: 'd', KeyK: 'd', KeyJ: 'j', ArrowDown: 'b', KeyS: 'b', KeyF: 'b', KeyQ: 's', Tab: 's', KeyE: 's' };
const clearInput = () => { keys.clear(); tch.l = tch.r = tch.j = tch.d = tch.b = tch.s = 0; };
addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) { if (!$('worlds').hidden) title(); else pause(mode === 'play'); } return; }
  if (mode === 'play' && MAP[e.code] && !e.metaKey && !e.ctrlKey) { keys.add(e.code); e.preventDefault(); }
});
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { clearInput(); if (!G.manual) pause(true); }); document.addEventListener('visibilitychange', () => document.hidden && !G.manual && pause(true));
for (const b of $('touch').children) { const k = b.dataset.k; b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } tch[k] = 1; }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { tch[k] = 0; }; b.oncontextmenu = e => e.preventDefault(); }
addEventListener('touchstart', () => { if (!touch) { touch = true; if (mode === 'play') show(null); } }, { passive: true });
function input() {
  if (G.replay) { const m = G.replay[G.ri++]; if (m === undefined) G.replay = null; else return { l: !!(m & 1), r: !!(m & 2), j: !!(m & 4), d: !!(m & 8), b: !!(m & 16), s: !!(m & 32) }; }
  const I = { l: !!tch.l, r: !!tch.r, j: !!tch.j, d: !!tch.d, b: !!tch.b, s: swapT > 0 }; if (swapT > 0) swapT--; for (const k of keys) I[MAP[k]] = true;
  if (pad) { const x = pad.axes[0] || 0, B = i => pad.buttons[i]?.pressed; if (x < -.35 || B(14)) I.l = true; if (x > .35 || B(15)) I.r = true; if (B(0)) I.j = true; if (B(2) || B(1) || B(5) || B(7)) I.d = true; if (B(3) || B(4)) I.b = true; if (B(6)) I.s = true; }
  return I;
}
let pad = null, swapT = 0; $('swap').onclick = () => { swapT = 4; cv.focus(); };

// ---------- effetti ----------
const P = (x, y, vx, vy, life, r, col, o = {}) => { if (parts.length < 520) parts.push({ x, y, vx, vy, life, max: life, r, col, g: 0, drag: 1.5, ...o }); };
const burst = (x, y, n, sp, col, o) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.3 + Math.random() * .7); P(x, y, Math.cos(a) * v, Math.sin(a) * v, .4 + Math.random() * .6, 3 + Math.random() * 6, Array.isArray(col) ? col[i % col.length] : col, o); } };
const wave = (x, y, R, dur, col, w = 5) => waves.push({ x, y, R, dur, t: 0, col, w });
const TEXT = [
  ['Prima voce: il doppio salto', touch ? 'Tocca di nuovo Salto mentre sei in aria.' : 'Premi di nuovo Salto mentre sei in aria.'],
  ['Seconda voce: lo scatto', touch ? 'Tocca Scatto: attraversa i Silenzi e spezza i muri incrinati.' : 'Premi Maiusc o X: attraversa i Silenzi e spezza i muri incrinati.'],
  ['Terza voce: la planata', 'Tieni premuto Salto in aria. Le correnti ti porteranno in alto.'],
];
const RING = [['La prima campana suona', 'Ne mancano tre. La partita è salvata.'], ['La seconda campana suona', 'Ne mancano due. La partita è salvata.'], ['La terza campana suona', 'Ne manca una sola, la più grande. La partita è salvata.']];
const VOICE = () => ['il doppio salto', 'lo scatto', 'la planata', heroKind === 3 ? 'il laccio lungo' : 'la scia-ponte'];
function events() {
  for (const [n, x, y, a] of S.ev) {
    Snd.play(n === 'ride' && LV.logs[a].bird ? 'honk' : n === 'bounce' && LV.shrooms[a].fish ? 'plop' : n, a);
    if (n === 'jump' || n === 'land') { const k = n === 'land' ? Math.min(1, a / 800) : .5; now2().sqv = n === 'land' ? 9 * k : -7; for (let i = 0; i < 8 * k + 2; i++) P(x + (Math.random() - .5) * 18, y - 2, (Math.random() - .5) * 190, -20 - Math.random() * 50, .35 + Math.random() * .3, 5 + Math.random() * 8, '#c98a92', { soft: 1, a: .3 }); if (n === 'land' && a > 800) trauma = Math.max(trauma, .2); }
    if (n === 'wjump') { A.sqv = -6; for (let i = 0; i < 6; i++) P(x + a * 12, y - 16, -a * Math.random() * 130, (Math.random() - .5) * 90, .4, 6, '#c98a92', { soft: 1, a: .3 }); }
    if (n === 'djump') { A.sqv = -8; wave(x, y, 60, .35, '#ffd9a0', 3); burst(x, y, 9, 150, '#ffd9a0'); }
    if (n === 'dash') { wave(x, y - 20, 70, .3, '#fff0d8', 4); trauma = Math.max(trauma, .18); }
    if (n === 'swap') { wave(x, y - 26, 80, .4, S.who ? '#ff9a4a' : '#7fe9d8', 5); hud(); if (Math.hypot(S.x - cam.fx, S.y - cam.fy) > 1100) snap = true; }
    if (n === 'peal') { A.ring = 1; A.sqv = 7; trauma = Math.max(trauma, .25); for (let i = 0; i < 3; i++) wave(x, y - 24, 130 + i * 50, .45 + i * .14, i % 2 ? '#ffe2a0' : '#ff9a4a', 6); }
    if (n === 'bounce') { shSq[a] = 1; const m = LV.shrooms[a], X = shroomX(m, S.t), q = m.fish ? ['#ffffff', '#cfe4ff', '#ffd36e'] : m.sheep ? ['#fffaf0', '#f3e6d6', '#ffe2a0'] : S.w === 1 ? ['#ff8fb4', '#ffe0b8', '#fff'] : ['#c9a8ff', '#ffd6ef', '#fff']; if (m.sheep) Snd.play('baa'); now2().sqv = -11; burst(X, y - 8, 22, 300, q); wave(X, y - 4, 150, .5, q[0], 6); }
    if (n === 'seed') { const m = LV.seeds[a]; burst(m.x, m.y, 20, 260, ['#ffd6ef', '#fff', '#ffd36e']); wave(m.x, m.y, 110, .45, '#ffd6ef', 5); }
    if (n === 'leaf') burst(LV.leaves[a].x + 52, LV.leaves[a].y + 8, 7, 90, S.w === 4 ? '#ffffff' : S.w === 3 ? '#ffc1de' : '#f2d36b');
    if (n === 'spring') { const q = LV.worlds[S.w].cps[a], o = S.w === 4 ? 0 : 46; if (S.w === 5) Snd.play('chime'); wave(q.x + o, q.y - 20, 420, 1, '#ffd38a', 7); burst(q.x + o, q.y - 20, 30, 260, ['#ffd38a', '#fff3c4']); hud(); Snd.layer(a + 1); LV.worlds[S.w].chase && a === 3 ? say('Il bosco trattiene il fiato', 'Qualcosa ti ha sentito. Appena si muove, corri a destra.', 5) : say(S.w === 4 ? 'Il falò si accende' : S.w === 5 ? 'La campanella si sveglia' : 'La domus si accende', 'Se cadi, riparti da qui.', 3); }
    if (n === 'chase') { trauma = .9; beatT = 0; Snd.layer(3); say('Il Silenzio ti insegue!', S.w === 4 ? 'Corri a destra e non fermarti.' : 'Corri verso il cuore del bosco.', 3); }
    if (n === 'heart') { const q = LV.worlds[S.w].heart, C = WOODS[S.w].mote; trauma = .7; flash = -1; done.add(S.w); if (lvN) lvs.add(S.w, lvN); Snd.layer(3); for (let i = 0; i < 5; i++) setTimeout(() => wave(q.x + 80, q.y - 170, 2200, 2.4, C[i % 3], 11), i * 380); burst(q.x + 80, q.y - 170, 90, 620, C); say('Il cuore del bosco batte di nuovo', '', 6); setTimeout(() => { if (S.win && S.w) { mode = 'end'; $('endT').textContent = 'Il bosco si è risvegliato'; $('stats').textContent = `${WOODS[S.w].name}. Tempo ${fmt(playT)}. Note raccolte: ${nGot} su ${nTot}. Cadute: ${falls}.`; $('epi').textContent = TALE[S.w || (S.zone ? 4 : 0)].post; show('end'); } }, 8000); }
    if (n === 'grab') { const v = LV.vines[a]; wave(x, y - 30, 60, .3, '#e6f0a0', 4); burst(x, y - 30, 8, 120, ['#a9c95e', '#ffeeb0']); vineSw[a] = 0; heldV = a; }
    if (n === 'letgo') { vineSw[heldV] = 1; burst(x, y - 30, 8, 150, ['#a9c95e', '#ffeeb0']); }
    if (n === 'crack') { const e = LV.breaks[a], web = e.kind === 'web'; fell[a] = false; if (web) { Snd.play('web'); burst(e.x, y - 30, 24, 260, ['#ffffff', '#dff4ff']); wave(e.x, y - 30, 120, .4, '#eef3ff', 4); } else { trauma = Math.max(trauma, .45); stop = .05; for (let i = 0; i < 18; i++) P(e.x, y - 20 - Math.random() * 40, -e.s * 60 + (Math.random() - .5) * 360, -60 - Math.random() * 240, .7, 4 + Math.random() * 6, i % 2 ? '#d8cbb4' : '#8d7b6d', { sq: 1, g: 900 }); } }
    if (n === 'ride') { trauma = Math.max(trauma, .3); wave(x, y, 120, .45, '#ffe2a0', 5); burst(x, y, 14, 220, ['#ffe2a0', '#e8c898']); }
    if (n === 'lost') LV.logs.some(e => e.bird) ? say('Il fenicottero è volato via!', 'Tornerà alla domus: risali in groppa.', 3.5) : say('Il cinghiale è scappato!', 'Risali in groppa e non restare indietro.', 3.5);
    if (n === 'bubble') { wave(x, y - 18, 60, .4, '#ffffff', 3); burst(x, y - 18, 8, 120, ['#ffffff', '#ffc4e6']); }
    if (n === 'burst') { wave(x, y - 18, 90, .35, '#ffffff', 4); burst(x, y - 18, 20, 260, ['#ffffff', '#bff5e6', '#ffc4e6', '#ffd36e']); }
    if (n === 'fling') { now2().sqv = -13; trauma = Math.max(trauma, .2); burst(x, y, 18, 280, ['#ffe08a', '#fff8d0', '#a8cf7c']); wave(x, y, 120, .4, '#ffe08a', 5); }
    if (n === 'bump') { trauma = Math.max(trauma, .25); for (let i = 0; i < 12; i++) P(x + (Math.random() - .5) * 160, y + 20, (Math.random() - .5) * 200, -80 - Math.random() * 160, .6, 4 + Math.random() * 5, '#e8fff8', { g: 900 }); }
    if (n === 'splash') { for (let i = 0; i < 26; i++) P(x + (Math.random() - .5) * 40, y - 24, (Math.random() - .5) * 260, -140 - Math.random() * 320, .8, 5 + Math.random() * 6, i % 2 ? '#e8fff8' : WOODS[S.w].halo, { g: 900 }); wave(x, y - 26, 110, .5, '#e8fff8', 4); }
    if (n === 'exit') { const w5 = S.w, k = SITE(w5), m = lvN, L = LEVELS[k], v = L[m - 1].voice; lvs.add(k, m); if (w5 === 5) Snd.play('bell', m % 3); flash = -.6; Snd.layer(3); for (let i = 0; i < 4; i++) setTimeout(() => wave(x, y - 60, 700 + i * 260, 1.3, WOODS[w5].mote[i % 3], 7), i * 170); burst(x, y - 60, 46, 420, WOODS[w5].mote); setTimeout(() => { if (!S.win || lvN !== m || mode !== 'play') return; mode = 'end'; $('endT').textContent = L[m - 1].name; $('epi').textContent = v === undefined ? `Livello ${m} di ${L.length} completato. Il prossimo è «${L[m].name}».` : `Hai ritrovato una voce: ${VOICE()[v]}. Ti servirà nel prossimo livello, «${L[m].name}».`; $('stats').textContent = `Tempo ${fmt(playT)}. Note raccolte: ${nGot} su ${nTot}. Cadute: ${falls}.`; show('end'); }, w5 === 5 ? 2600 : 1700); }
    if (n === 'land' && S.on >= 0 && LV.logs[S.on].kind > 8) { Snd.play('ring', .35); wave(x, y + 50, 150, .5, '#ffe2a0', 4); }
    if (n === 'ember') { wave(x, y - 30, 90, .4, '#ffb35c', 5); burst(x, y - 34, 16, 200, ['#ff8a3c', '#ffe2a0']); }
    if (n === 'cold') { for (let i = 0; i < 9; i++) P(x + S.face * 24, y - 44, (Math.random() - .5) * 50, -30 - Math.random() * 40, 1, 8 + Math.random() * 6, '#aab6d8', { soft: 1, a: .35 }); say('La brace si è spenta', 'Torna a un fuoco acceso per riprenderla.', 3); }
    if (n === 'ignite') { const e = LV.pyres[a]; trauma = Math.max(trauma, .45); flash = -.5; for (let i = 0; i < 3; i++) wave(e.x, e.y - 60, 320 + i * 160, .8 + i * .2, i % 2 ? '#ffe2a0' : '#ff8a3c', 8); burst(e.x, e.y - 50, 46, 480, ['#ff8a3c', '#ffe2a0', '#ff5a24']); }
    if (n === 'melt') { const e = LV.breaks[a]; wave(e.x, e.y - e.h / 2, 170, .6, '#cfefff', 6); for (let i = 0; i < 34; i++) P(e.x + (Math.random() - .5) * 44, e.top + Math.random() * e.h, (Math.random() - .5) * 180, -40 - Math.random() * 120, .6 + Math.random() * .6, 4 + Math.random() * 7, i % 3 ? '#a9e0ff' : '#ffffff', { g: 700 }); }
    if (n === 'shatter') { const e = LV.drops[a], Y = e.y + e.h; for (let i = 0; i < 16; i++) P(e.x + (Math.random() - .5) * 18, Y - 8, (Math.random() - .5) * 420, -90 - Math.random() * 260, .6, 4 + Math.random() * 7, i % 2 ? '#d8f4ff' : '#86c8f0', { g: 1100, sq: 1 }); wave(e.x, Y - 6, 70, .3, '#d8f4ff', 3); }
    if (n === 'plunge') { const e = LV.drops[a], Y = e.y + e.h; trauma = Math.max(trauma, .4); for (let i = 0; i < 30; i++) P(e.x + (Math.random() - .5) * 100, Y, (Math.random() - .5) * 300, -160 - Math.random() * 340, .9, 5 + Math.random() * 7, i % 2 ? '#e8fbff' : '#9ad8f4', { g: 900 }); wave(e.x, Y, 190, .6, '#e8fbff', 5); }
    if (n === 'drum') { const [i, q] = a, m = LV.drums[i], C = ['#ffe2a0', '#ffb45c', '#ff7a4a'][q - 1]; drSq[i] = 1; A.sqv = -8 - q * 2; trauma = Math.max(trauma, q * .12); for (let e = 0; e < q; e++) wave(m.x, m.y - 30, 90 + e * 60, .4 + e * .12, C, 5); burst(m.x, m.y - 32, 8 + q * 8, 160 + q * 90, [C, '#fff']); }
    if (n === 'gong') { const m = LV.gongs[a]; goSw[a] = 1; trauma = Math.max(trauma, .4); wave(m.x, m.y - 62, WAVE.reach, WAVE.reach / WAVE.v, '#ffd98a', 12); waves[waves.length - 1].lin = 1; burst(m.x, m.y - 62, 26, 320, ['#ffd98a', '#fff6dc', '#ffb45c']); }
    if (n === 'flip' && !told.has(LV)) { told.add(LV); }
    if (n === 'clip') { wave(x, y - 44, 50, .3, '#ffe2a0', 4); burst(x, y - 44, 9, 150, ['#ffe2a0', '#fff']); A.sqv = -4; }
    if (n === 'unclip') burst(x, y - 44, 7, 130, ['#ffe2a0', '#fff']);
    if (n === 'griffon') { wave(x, y - 50, 120, .45, '#ffe9c4', 5); for (let i = 0; i < 14; i++) P(x + (Math.random() - .5) * 90, y - 60, (Math.random() - .5) * 200, 20 + Math.random() * 80, 1.1, 5 + Math.random() * 5, '#c79a6a', { sq: 1, g: 60 }); say('In volo!', touch ? 'Tocca e tieni Salto per battere le ali. Scatto per lasciarlo.' : 'Tieni premuto Salto per battere le ali. Scatto per lasciarlo.', 3.5); }
    if (n === 'freeg' && a) say('Il suo cielo finisce qui', 'Il grifone torna al nido.', 2.5);
    if (n === 'mute') { trauma = Math.max(trauma, .2); if (!told.has('mute')) { told.add('mute'); say('Silenzio', 'Qui dentro le tue voci tacciono: hai solo il salto.', 4); } }
    if (n === 'hush') { const m = LV.mutes[a]; wave(m.x, m.y, m.r * 1.2, .7, '#ffe9b8', 7); burst(m.x, m.y, 34, 420, ['#ffe9b8', '#d9c0ff', '#fff']); }
    if (n === 'hook') { const h = LV.hooks[a]; wave(h.x, h.y, 70, .35, '#ffe2a0', 4); burst(h.x, h.y, 7, 120, ['#ffe2a0', '#fff']); A.sqv = -5; }
    if (n === 'unhook') wave(x, y - 16, 50, .3, '#ffe2a0', 3);
    if (n === 'pull') { wave(S.o.x, S.o.y - 30, 90, .4, '#ffe2a0', 5); trauma = Math.max(trauma, .2); }
    if (n === 'pulled') { AM.sqv = 9; trauma = Math.max(trauma, .4); for (let i = 0; i < 12; i++) P(S.o.x + (Math.random() - .5) * 40, S.o.y - 3, (Math.random() - .5) * 260, -30 - Math.random() * 70, .5, 8 + Math.random() * 8, '#c9d8f0', { soft: 1, a: .4 }); }
    if (n === 'charge') { AM.sqv = 6; trauma = Math.max(trauma, .25); }
    if (n === 'ring') { AM.sqv = 7; ringK = 1; trauma = Math.max(trauma, .3); for (let i = 0; i < 3; i++) wave(x, y - 34, 170 + i * 90, .5 + i * .16, i % 2 ? '#ffe2a0' : '#ff9a4a', 6); if (S.brT > 0) burst(x, y, 12, 180, ['#7fe9d8', '#ffe2a0']); }
    if (n === 'smash') { for (let i = 0; i < 40; i++) P(a + S.face * 24, y - Math.random() * 230, S.face * (60 + Math.random() * 420), -260 + Math.random() * 300, .7 + Math.random() * .6, 5 + Math.random() * 11, i % 3 ? '#3b4a74' : '#dce9fb', { g: 900, sq: 1 }); stop = .09; trauma = .8; }
    if (n === 'wake') { wave(LV.mam.x, LV.mam.y - 34, 700, 1.6, '#ff9a4a', 9); for (let i = 0; i < 30; i++) P(LV.mam.x + (Math.random() - .5) * 40, LV.mam.y - Math.random() * 70, (Math.random() - .5) * 260, -120 - Math.random() * 160, .8, 4 + Math.random() * 7, '#7f90b6', { g: 800, sq: 1 }); ringK = 1; trauma = .7; Snd.layer(1); hud(); setTimeout(() => say('Il Mamuthone si è svegliato', touch ? 'Tocca il nome in alto per cambiare. Scatto: carica e spezza i muri. Scia: suona i campanacci.' : 'Q o Tab: cambia personaggio. Con lui, X o Maiusc: carica e spezza i muri. ↓ o S: campanacci.', 9), 900); }
    if (n === 'lever') { wave(LV.lever.x, LV.lever.y - 70, 300, .8, '#ffe2a0', 6); say('Il cancello resta aperto', 'Ora può passare anche lui.', 4); }
    if (n === 'gate') trauma = Math.max(trauma, .3);
    if (n === 'camp') { burst(LV.fires[a].x, LV.fires[a].y - 20, 24, 260, ['#ff9a4a', '#ffe2a0']); hud(); Snd.layer(Math.min(3, a)); const h = [, ['La piastra di pietra', `Serve peso. Lascia lì il Mamuthone e passa con ${ART[heroKind]}.`], S.kind === 3 ? ['Troppo largo per lui', 'Attraversa con l’Issohadore dondolando all’anello. Poi, dall’altra parte, lancia il laccio al Mamuthone.'] : ['Troppo largo per lui', 'Usa chi sa planare e tendi la scia. Poi cambia: i campanacci del Mamuthone la rinnovano.'], ['Il maestrale', `Il vento respinge ${ART[heroKind]}. Sali sulle spalle del Mamuthone.`], ['La grande pira', 'Portali entrambi al centro, poi suona i campanacci.']][a]; if (h) say(...h, 7); }
    if (n === 'pyre') { done.add(4); lvs.add(4, LEVELS[4].length); trauma = 1; flash = -1; ringK = 1; for (let i = 0; i < 5; i++) setTimeout(() => wave(LV.pyre.x, LV.pyre.y - 60, 2000, 2.2, i % 2 ? '#ffe2a0' : '#ff8a3c', 11), i * 380); burst(LV.pyre.x, LV.pyre.y - 40, 90, 620, ['#ff8a3c', '#ffe2a0', '#ff5a24']); Snd.layer(3); setTimeout(() => { if (S.win && S.zone) { mode = 'end'; $('stats').textContent = `Tempo ${fmt(playT)}. Cadute: ${falls}.`; $('endT').textContent = 'I Mamuthones danzano di nuovo'; $('epi').textContent = TALE[4].post; show('end'); } }, 7500); }
    if (n === 'bridge') { A.sqv = 8; strum = -1; wave(x, y, 150, .5, '#7fe9d8', 6); burst(x, y, 16, 210, ['#7fe9d8', '#ffe2a0', '#fff']); }
    if (n === 'harp') { store(); wave(x, y - 80, 900, 1.8, '#7fe9d8', 8); burst(x, y - 80, 44, 380, ['#7fe9d8', '#ffe2a0', '#fff']); flash = -.6; hud(); setTimeout(() => !demo ? say('L’arpa suona', 'Se cadi, riparti da qui.', 4) : S.kind === 3 ? say('Il laccio', LAZO(), 8) : say('La scia-ponte', touch ? 'In aria tocca Scia: il percorso appena fatto diventa solido. Si ricarica quando tocchi terra.' : 'In aria premi ↓ o S: il percorso appena fatto diventa solido. Si ricarica quando tocchi terra.', 8), 700); }
    if (n === 'chime') { wave(x, y - 60, 620, 1.1, '#9ff0e2', 5); burst(LV.chimes[a].x, LV.chimes[a].y - 84, 14, 170, ['#9ff0e2', '#fff']); chSw[a] = 1; if (a === 0 && !S.told) { S.told = 1; LV.n ? say('Un fiore-lanterna!', 'Finché risuona, i funghi a mensola ti reggono.', 5) : say('Una campanella!', 'Il suo suono rende solide le piattaforme d’eco, ma solo per pochi secondi.', 6); } }
    if (n === 'pop') { burst(a.x, a.y - 24, 26, 330, ['#ffd38a', '#ff8a5c', '#fff']); wave(a.x, a.y - 24, 130, .4, '#ffd38a', 6); stop = .06; trauma = Math.max(trauma, .4); }
    if (n === 'break') { for (let i = 0; i < 34; i++) P(177.5 * T, (22 + OY + Math.random() * 8) * T, 60 + Math.random() * 420, -240 + Math.random() * 300, .7 + Math.random() * .6, 4 + Math.random() * 9, i % 3 ? '#3a2350' : '#ff9ac0', { g: 900, sq: 1 }); stop = .09; trauma = .7; }
    if (n === 'hurt') { burst(x, y - 20, 18, 240, ['#ff5d6c', '#ffd9c0']); trauma = Math.max(trauma, .5); stop = Math.max(stop, .06); flash = .5; if (a !== 'foe' || S.hp <= 0) falls++; hud(); }
    if (n === 'respawn') { if (S.w) Snd.layer(Math.min(3, S.fire + 1)); wave(x, y - 20, 90, .5, '#ffe6c0', 4); earInit = false; hud(); if (Math.hypot(S.x - cam.fx, S.y - cam.fy) > 900) snap = true; }
    if (n === 'tide') { trauma = .8; Snd.layer(3); say('Il Silenzio sale!', S.w ? 'Arriva in cima al campanile prima di lui.' : 'Raggiungi la Grande Campana prima che ti inghiotta.', 4); }
    if (n === 'bell') {
      const b = LV.bells[a], big = a === 3; swing[a].v = big ? 1.1 : 2.6; trauma = big ? 1 : .6; flash = -1; for (let i = 0; i < 4; i++) setTimeout(() => wave(b.x, b.y - 150 * b.size, big ? 2600 : 1500, 2.4, i % 2 ? '#ffd38a' : '#fff4dc', big ? 14 : 9), i * 330);
      burst(b.x, b.y - 140 * b.size, 60, 520, ['#ffd38a', '#ff9a5c', '#fff4dc']); Snd.layer(a + 1); hud();
      if (big) { done.add(0); if (!demo) { try { localStorage.removeItem(KEY); } catch { } save = null; } setTimeout(() => { if (S.win) { mode = 'end'; $('endT').textContent = 'Il mondo ha ritrovato la voce'; $('stats').textContent = `Tempo ${fmt(playT)}. Note raccolte: ${nGot} su ${nTot}. Cadute: ${falls}.`; $('epi').textContent = TALE[S.w || (S.zone ? 4 : 0)].post; show('end'); } }, 6500); }
      else { store(); setTimeout(() => say(...(demo ? TEXT : RING)[a], demo ? 7 : 5), 900); }
    }
  }
  S.ev.length = 0;
}
function collect() {
  if (S.dead > 0) return;
  for (let i = 0; i < got.length; i++) if (!got[i]) { const n = LV.notes[i]; if (Math.abs(n.x - S.x) < 30 && Math.abs(n.y - S.y + 20) < 38) { got[i] = 1; nGot++; Snd.play('note'); burst(n.x, n.y, 7, 120, ['#ffe2a0', '#fff']); wave(n.x, n.y, 34, .3, '#ffe2a0', 2); if (++sinceHeal >= 10 && S.hp < 4) { S.hp++; sinceHeal = 0; } hud(); } }
}

// ---------- telecamera ----------
function camera(dt, x, y) {
  const e = r => 1 - Math.exp(-r * dt); cam.look += ((S.vx / K.run) * 95 + S.face * 30 + (S.esc ? 40 : 0) - cam.look) * e(2.2); cam.fx += (x - cam.fx) * e(9);
  if (S.ground || S.gliding || S.wall) cam.fy += (y - cam.fy) * e(5); const dz = 105; if (y < cam.fy - dz) cam.fy += (y + dz - cam.fy) * e(9); if (y > cam.fy + 40) cam.fy += (y - 40 - cam.fy) * e(14);
  cam.zoom += ((S.win ? .8 : S.hold > 0 ? 1.1 : S.esc ? .92 : 1) - cam.zoom) * e(S.win ? 1 : 2.4); if (snap) { cam.fx = x; cam.fy = y; cam.look = 0; }
  const w = W / cam.zoom, h = H / cam.zoom; cam.w = w; cam.h = h; cam.x = clamp(cam.fx + cam.look - w * .46, LV.n ? 50 : S.w ? WX[S.w] * T + 40 : S.zone ? ZX : 0, (LV.n ? GW - 1.2 : S.w ? WX[S.w + 1] - 1 : S.zone ? 450 : 322) * T - w); cam.y = Math.min(cam.fy - h * (S.win ? .72 : .6), SEA + 130 - h); snap = false;
  if (mode === 'title') { cam.x = clamp(LV.bells[3].x - w * (W > H ? .7 : .5), 0, 322 * T - w * .82); cam.y = LV.bells[3].y - h * (W > H ? .84 : .62); }
  trauma = Math.max(0, trauma - dt * 1.3); if (opt.shake) { const k = trauma * trauma; cam.x += Math.sin(now * 51) * 11 * k; cam.y += Math.sin(now * 69) * 8 * k; }
}

// ---------- disegno ----------
const small = mkCanvas(4, 4), sx = small.getContext('2d'), dark = mkCanvas(4, 4), dx = dark.getContext('2d');
function resize() {
  const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2), k = Math.min(1, Math.sqrt(2.6e6 / (r.width * r.height * dpr * dpr))); cv.width = Math.max(2, r.width * dpr * k); cv.height = Math.max(2, r.height * dpr * k);
  H = r.width > r.height ? 690 : 560 * r.height / r.width; if (H > 1000) H = 1000; W = H * cv.width / cv.height; view = cv.height / H; const cs = clamp(view, .8, 1.6); if (Math.abs(cs - chunkScale) > .05) { chunkScale = cs; chunks.clear(); }
  small.width = Math.ceil(W / 5); small.height = Math.ceil(H / 5); dark.width = Math.ceil(W / 4); dark.height = Math.ceil(H / 4);
}
new ResizeObserver(() => { resize(); if (mode !== 'play') frameDraw(0, 1); }).observe(cv);

function frameDraw(dt, k) {
  const x = lerp(S.px, S.x, k), y = lerp(S.py, S.y, k), t = now; camera(dt, x, y); const bellsN = [0, 1, 2, 3].reduce((n, i) => n + (S.bells >> i & 1), 0); if (mode !== 'title') stage += (bellsN - stage) * (1 - Math.exp(-.9 * dt)); const Z = S.zone; dawn += ((S.win ? 1 : 0) - dawn) * (1 - Math.exp(-.5 * dt)); ringK *= Math.exp(-3.4 * dt); const Wd = S.w; A.ring = (A.ring || 0) * Math.exp(-3.4 * dt); const Pl = Wd ? { cloud: hex(WOODS[Wd].fog) } : Z ? palZone(dawn) : palAt(stage), z = view * cam.zoom, Vw = cam.w, Vh = cam.h;
  c.setTransform(view, 0, 0, view, 0, 0); if (Wd) LV.well && wellHides(LV.well, cam, Vw, Vh) || forestBack(c, W, H, cam, Wd, dawn, t, view); else drawSky(c, W, H, cam, Pl, Z ? 2.7 + dawn * .5 : stage, t, Z);
  const day = Wd ? (Wd === 2 ? .7 : 0) : Z ? 0 : clamp((stage - 1.8) / 1.2, 0, 1), world = () => c.setTransform(z, 0, 0, z, -cam.x * z, -cam.y * z), on = (a, m = 200) => a > cam.x - m && a < cam.x + Vw + m; world();
  // correnti d'aria
  for (const w of LV.drafts) if (on(w.x, 300) && (w.pyre === undefined || S.pf >> w.pyre & 1)) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = S.ab & 4 ? .3 : .08; c.drawImage(glow(w.pyre === undefined ? '#bef0e6' : '#ff9a52'), w.x - w.w * .35, w.y - w.h * .2, w.w * 1.7, w.h * 1.4); c.strokeStyle = w.pyre === undefined ? '#eafff8' : '#ffe0b0'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { const u = (hash(i, 2) + t * (.16 + hash(i, 4) * .14)) % 1, yy = w.y + w.h * (1 - u), xx = w.x + w.w * (.12 + .76 * hash(i, 1)) + Math.sin(t * 2 + i) * 8; c.globalAlpha = Math.sin(u * Math.PI) * (S.ab & 4 ? .55 : .15); c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 9 * Math.sin(t + i), yy + 34, xx, yy + 72); c.stroke(); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  if (LV.well) drawWell(c, LV.well, t); else if (LV.tower) drawTower(c, LV.tower, t); else if (LV.cave) drawIceCave(c, LV.cave); else if (LV.dark) drawRoots(c, cam, Vw, Vh); for (const e of LV.slides) if (e.x0 < cam.x + Vw + 40 && e.x1 > cam.x - 40) drawSlide(c, e); for (const q of LV.water) if (q.x < cam.x + Vw + 40 && q.x + q.w > cam.x - 40) drawWater(c, q, t, S.t);
  for (const q of LV.falls) if (on(q.x, q.w + 200)) drawFall(c, q, t);
  drawTerrain(c, cam, Vw, Vh);
  const eb = S.who ? S.o : S, ex = lerp(eb.px, eb.x, k), ey = lerp(eb.py, eb.y, k), mb = S.duo ? S.who ? S : S.o : null; if (Z) zoneBack(c, t, dt); if (Wd) woodBack(c, Wd, t, dt, on);
  // muro incrinato
  if (!S.broke && on(177 * T)) { const X = 177 * T, Y = (22 + OY) * T, g = c.createLinearGradient(X, 0, X + T, 0); g.addColorStop(0, '#5b3566'); g.addColorStop(1, '#24163a'); c.fillStyle = g; c.fillRect(X - 3, Y - 8, T + 6, 8 * T + 16); c.strokeStyle = '#ff9ac0'; c.lineWidth = 2; c.globalAlpha = .55 + .35 * Math.sin(t * 3); c.beginPath(); for (let q = 0; q < 4; q++) { let a = X + 18, b = Y + 24 + q * 78; c.moveTo(a, b); for (let i = 0; i < 5; i++) { a = X + 4 + hash(i, q) * 32; b += 14; c.lineTo(a, b); } } c.stroke(); c.globalAlpha = 1; drawGlow(c, X + 10, Y + 160, 150, '#ff7fae', .18); }
  // erba mossa da vento, passaggio e rintocchi
  const wv = waves.filter(w => w.R > 300), n0 = lower(blades, cam.x - 40), groups = GRASS.map(() => new Path2D());
  for (let i = n0; i < blades.length && blades[i].x < cam.x + Vw + 40; i++) { const b = blades[i]; if (b.y < cam.y - 40 || b.y > cam.y + Vh + 40) continue; const d = b.x - x; let bend = Math.sin(t * 1.7 + b.x * .012) * .22 + Math.sin(t * 4.1 + b.x * .05) * .07 + .12; if (Math.abs(d) < 34 && Math.abs(b.y - y) < 50) bend += Math.sign(d) * (1 - Math.abs(d) / 34) * 1.1 + S.vx / 900; for (const w of wv) { const q = Math.hypot(b.x - w.x, b.y - w.y) - w.r; if (Math.abs(q) < 90) bend += Math.sign(b.x - w.x) * (1 - Math.abs(q) / 90) * (1 - w.t / w.dur) * 1.3; } b.b += (bend - b.b) * Math.min(1, dt * 14); const g = groups[b.k], h = b.h; g.moveTo(b.x - 2, b.y); g.quadraticCurveTo(b.x - 1 + b.b * h * .3, b.y - h * .6, b.x + b.b * h, b.y - h * (1 - Math.abs(b.b) * .22)); g.quadraticCurveTo(b.x + 2 + b.b * h * .3, b.y - h * .5, b.x + 2.6, b.y); }
  groups.forEach((g, i) => { c.fillStyle = GRASS[i]; c.fill(g); });
  // campanule: si aprono al passaggio del personaggio
  for (let i = lower(flowers, cam.x - 40); i < flowers.length && flowers[i].x < cam.x + Vw + 40; i++) { const f = flowers[i]; if (!f.on && (Math.hypot(f.x - x, f.y - y) < 120 || wv.some(w => Math.hypot(f.x - w.x, f.y - w.y) < w.r))) f.on = true; if (f.on) f.o += (1 - f.o) * Math.min(1, dt * 3); const s = Math.sin(t * 1.4 + f.s) * 3, X = f.x + s, Y = f.y - f.h; c.strokeStyle = '#4b6b55'; c.lineWidth = 2; c.beginPath(); c.moveTo(f.x, f.y); c.quadraticCurveTo(f.x, Y - 4, X + 5, Y); c.stroke(); const o = f.o, w = 2.5 + o * 4.5; c.fillStyle = o > .1 ? PETAL[f.c] : '#6b5570'; c.beginPath(); c.moveTo(X + 3.5, Y); c.quadraticCurveTo(X + 5 - w * .7, Y + 5, X + 5 - w, Y + 9); c.lineTo(X + 5, Y + 7.5); c.lineTo(X + 5 + w, Y + 9); c.quadraticCurveTo(X + 5 + w * .7, Y + 5, X + 6.5, Y); c.fill(); if (o > .1) { c.globalCompositeOperation = 'lighter'; drawGlow(c, X + 5, Y + 7, 24, PETAL[f.c], o * .4); c.globalCompositeOperation = 'source-over'; } }
  // lanterne
  c.globalCompositeOperation = 'lighter'; if (!Wd) for (const l of lanterns) if (on(l[0] * T)) drawGlow(c, l[0] * T, (l[1] + OY) * T - 43, 130 + Math.sin(t * 7 + l[0]) * 5, '#ff9a4a', .5); for (const s of LV.spikes) if (on(s.x, 400)) for (let i = 0; i < s.w; i += 60) drawGlow(c, s.x + i + 30, s.y - 14, 70, '#ff4f8c', .2); c.globalCompositeOperation = 'source-over';
  if (on(LV.harp.x)) drawHarp(c, LV.harp.x, LV.harp.y, t, S.hs);
  // campane
  LV.bells.forEach((b, i) => { const s = swing[i]; s.v += (-s.a * 26 / b.size - s.v * .42) * dt; s.a += s.v * dt; const L = S.bells >> i & 1; lit[i] += (L - lit[i]) * Math.min(1, dt * 1.6); if (!on(b.x, 500)) return; const Y = b.y - 196 * b.size; if (lit[i] > .02) { c.globalCompositeOperation = 'lighter'; drawGlow(c, b.x, Y + 60 * b.size, 260 * b.size, '#ffb35c', lit[i] * .55); c.globalCompositeOperation = 'source-over'; } else { c.globalCompositeOperation = 'lighter'; drawGlow(c, b.x, Y + 60 * b.size, 150 * b.size, '#b9a7ff', .16 + .08 * Math.sin(t * 2)); c.globalCompositeOperation = 'source-over'; } drawBell(c, b.x, Y, 104 * b.size, s.a, lit[i], t); });
  // campanelle e piattaforme d'eco
  if (!LV.n || Wd === 5) LV.chimes.forEach((h, i) => { if (!on(h.x)) return; chSw[i] *= Math.exp(-dt * 1.4); const act = S.ch[i] > 0, X = h.x + 26, Y = h.y; c.strokeStyle = '#5a3047'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, Y + 4); c.lineTo(X, Y - 96); c.quadraticCurveTo(X, Y - 122, X - 26, Y - 118); c.stroke(); c.globalCompositeOperation = 'lighter'; drawGlow(c, h.x, Y - 90, act ? 120 : 70, '#7fe9d8', act ? .8 : .4 + .15 * Math.sin(t * 3)); c.globalCompositeOperation = 'source-over'; drawBell(c, h.x, Y - 112, 32, Math.sin(t * 11) * chSw[i] * .7 + Math.sin(t * 1.6) * .05, 1, t); });
  if (!LV.n || Wd === 5) LV.echoes.forEach((e, i) => { if (!on(e.x, 300)) return; const q = S.ch[e.c], act = q > 0, al = act ? (q < 1.6 ? .65 + .35 * Math.sin(t * 15) : 1) : .3 + day * .3, m = e.x + e.w / 2; c.save(); c.globalAlpha = al; if (act) { const g = c.createLinearGradient(0, e.y, 0, e.y + 26); g.addColorStop(0, '#f2fffb'); g.addColorStop(.25, '#7fe9d8'); g.addColorStop(1, 'rgba(70,170,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.x + e.w, e.y); c.quadraticCurveTo(m, e.y + 44, e.x, e.y); c.fill(); c.globalCompositeOperation = 'lighter'; drawGlow(c, m, e.y + 6, e.w * .8, '#4fd8c6', .4 * al); } c.globalAlpha = al; c.strokeStyle = act ? '#c9fff4' : day > .5 ? '#1f6f78' : '#a9e8e0'; c.lineWidth = act ? 2.5 : 1.8; if (!act) c.setLineDash([5, 8]); for (let n = 0; n < 3; n++) { c.beginPath(); c.ellipse(m, e.y, e.w * .5 * (1 - n * .24), 17 * (1 - n * .24) + Math.sin(t * 3 + n) * 2, 0, 0, Math.PI); c.stroke(); } c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.x + e.w, e.y); c.stroke(); c.restore(); });
  // note
  for (let i = 0; i < got.length; i++) if (!got[i]) { const n = LV.notes[i]; if (!on(n.x, 40)) continue; const Y = n.y + Math.sin(t * 2.6 + i) * 4; drawGlow(c, n.x, Y, 34, '#6b2a4a', day * .8); c.globalCompositeOperation = 'lighter'; drawGlow(c, n.x, Y, 26, '#ffc860', .75); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff6dc'; c.beginPath(); c.ellipse(n.x - 2, Y + 4, 4.6, 3.5, -.4, 0, TAU); c.fill(); c.strokeStyle = '#fff6dc'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(n.x + 2, Y + 3); c.lineTo(n.x + 2, Y - 9); c.quadraticCurveTo(n.x + 4, Y - 5, n.x + 8, Y - 4); c.stroke(); }
  LV.foes.forEach((f, i) => { if (S.foeDead >> i & 1 || !on(f.x, 260)) return; const p = foePos(f, S.t); drawFoe(c, p.x, p.y, t, i); });
  LV.hollows.forEach((h, i) => { const inside = x > h.x - 4 && x < h.x + h.w + 4 && y > h.y + 6 && y < h.y + h.h + 40; inTree[i] += ((inside ? 1 : 0) - inTree[i]) * Math.min(1, dt * 5); if (inTree[i] < .985 && h.x - TM < cam.x + Vw && h.x + h.w + TM > cam.x) treeFront(c, h, 1 - inTree[i], t); });
  // scia dello scatto, eroe
  if (dt) {
    const q = trail[trail.length - 1], d = q ? Math.hypot(ex - q.x, ey - 17 - q.y) : 0; if (d > 160 || S.dead > 0) trail = [];
    const sp = Math.hypot(eb.vx, eb.vy); for (const p of trail) p.life -= dt; trail = trail.filter(p => p.life > 0);
    if (!(S.dead > 0)) trail.push({ x: ex, y: ey - 17, life: TRAIL, s: (q?.s || 0) + d, w: eb.dash > 0 ? 15 : clamp(sp / 340, 0, 1.3) * 8.5 });
    if (sp > 150 && !(S.dead > 0) && Math.random() < dt * 26) P(ex - eb.face * 8, ey - 12 - Math.random() * 26, -eb.vx * .12, -14 - Math.random() * 26, .7 + Math.random() * .5, 3 + Math.random() * 3, Math.random() < .5 ? '#ffd38a' : '#ff8a5c');
    if (S.who && S.dash > 0) P(x - S.face * 16, y - 4, -S.face * (60 + Math.random() * 90), -30 - Math.random() * 90, .5, 9 + Math.random() * 8, '#c9d8f0', { soft: 1, a: .4 });
  }
  if (S.kind === 3) {
    const near = S.who || S.dead > 0 ? -1 : S.hk >= 0 ? S.hk : hookFor(S); LV.hooks.forEach((h, i) => { if (on(h.x, 200)) drawHook(c, h, t, i === near); });
    if (S.hk >= 0) { const h = LV.hooks[S.hk], q = HERO * 56; drawRope(c, ex + eb.face * 4, ey - q, h.x, h.y + 8, 0, 0); }
    if (S.pull && mb) drawRope(c, ex + eb.face * 9, ey - 24, lerp(mb.px, mb.x, k), lerp(mb.py, mb.y, k) - 30, 10 * (1 - S.pull.t), 24);
  }
  drawBridge(c, S, t, day); if (S.onBr && dt) { const q = Math.floor(x / 46); if (q !== strum) { Snd.play('strum', q); wave(x, y, 30, .3, '#ffe2a0', 2); strum = q; } }
  drawTrail(c, trail, day, (S.ab & 8) && S.brOk && S.kind !== 3);
  const anim = (a, b, own) => { a.sqv += (-a.sq * 420 - a.sqv * 24) * dt; a.sq = clamp(a.sq + a.sqv * dt, -.8, .8); if (b.ground) { const p0 = a.phase; a.phase += Math.abs(b.vx) * dt * .055; if (own && Math.floor(p0 / Math.PI) !== Math.floor(a.phase / Math.PI) && Math.abs(b.vx) > 100 && !S.onBr) Snd.play(S.who ? 'stomp' : 'step'); } };
  anim(A, eb, !S.who); if (mb) anim(AM, mb, S.who);
  if (!(S.dead > 0)) {
    if (mb) { drawMam(c, lerp(mb.px, mb.x, k), lerp(mb.py, mb.y, k), mb, AM, t, { ring: ringK, k: 1 - Math.exp(-16 * dt) }); if (S.who && S.inv > 0 && Math.sin(t * 34) > .3) drawGlow(c, x, y - 34, 60, '#ff5d6c', .6); }
    if (S.gf >= 0) { const up = keys.size || tch.j ? S.vy < 0 : S.vy < 0; drawGriffon(c, ex, ey - 58, S.face, t, 1, up); drawFiato(c, ex, ey - 26, S.ge / GRIF.wind, t); if (up && dt && (wingT -= dt) <= 0) { wingT = .26; Snd.play('wing'); } }
    drawHero(c, S.who ? { ...eb, inv: 0, hold: 0 } : S, ex, ey, A, dt, t, day * (1 - caveK));
    if (S.em > 0 && !S.win) { drawEmber(c, ex + eb.face * 25, ey - 44, S.em, t); if (dt && Math.random() < .35) P(ex + eb.face * 25, ey - 56, (Math.random() - .5) * 40, -60 - Math.random() * 60, .7, 3, '#ffb35c'); }
    if (S.duo && !S.win) { const X = x, Y = y - (S.who ? 98 : 64) + Math.sin(t * 4) * 3; c.fillStyle = S.who ? '#ffb35c' : '#9ff0e2'; c.beginPath(); c.moveTo(X - 7, Y); c.lineTo(X + 7, Y); c.lineTo(X, Y + 8); c.fill(); }
  }
  if (eb.gliding && dt && Math.random() < .5) P(ex + (Math.random() - .5) * 30, ey - 40, 0, 30, .6, 4, '#ffe6c8');
  // particelle e onde sonore
  c.globalCompositeOperation = 'lighter'; parts = parts.filter(p => (p.life -= dt) > 0); for (const p of parts) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const a = p.life / p.max; if (p.sq) { c.globalCompositeOperation = 'source-over'; c.globalAlpha = a; c.fillStyle = p.col; c.save(); c.translate(p.x, p.y); c.rotate(p.life * 9); c.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * .7); c.restore(); c.globalCompositeOperation = 'lighter'; } else drawGlow(c, p.x, p.y, p.r * (p.soft ? 2.4 - a : 1.7), p.col, a * (p.a || 1)); }
  waves = waves.filter(w => (w.t += dt) < w.dur); for (const w of waves) { const u = w.t / w.dur, e = w.lin ? u : 1 - (1 - u) ** 2.4; w.r = w.R * e; c.globalAlpha = (1 - u) ** (w.lin ? .8 : 1.5) * .8; c.strokeStyle = w.col; c.lineWidth = w.w * (1 - u) + 1; c.beginPath(); c.arc(w.x, w.y, w.r, 0, TAU); c.stroke(); c.globalAlpha *= .25; c.lineWidth *= 5; c.beginPath(); c.arc(w.x, w.y, w.r * .96, 0, TAU); c.stroke(); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  Snd.veil(muK, !S.w && !S.zone);
  if (LV.mutes.length) { LV.mutes.forEach((m, i) => { muA[i] += ((hushed(S, i) ? 0 : 1) - muA[i]) * Math.min(1, dt * 4); if (on(m.x, m.r + 60)) drawMute(c, m, muA[i], t); }); muK += ((S.mu ? 1 : 0) - muK) * Math.min(1, dt * 6); }
  // la fuga: battito sempre più fitto; al risveglio del cuore il buio si ritira
  if (Wd) {
    if (S.esc) { escX = S.esc; escK = Math.min(1, escK + dt * 2.5); const near = clamp(1 - (S.x - S.esc) / 520, 0, 1); if ((beatT -= dt) <= 0 && dt) { beatT = .62 - near * .3; Snd.play('heartbeat', near); trauma = Math.max(trauma, .16 + near * .22); } }
    else if (escK > 0) { escX -= dt * 1500; escK = Math.max(0, escK - dt * (S.win ? .5 : 3)); }
    if (escK > 0) drawChase(c, escX, cam, Vw, Vh, t, Math.min(1, escK * 2.5));
  }
  // la marea
  if (S.tide) { c.save(); for (let r = 0; r < 3; r++) { c.fillStyle = ['rgba(60,24,86,.55)', 'rgba(32,12,56,.8)', '#0c0619'][r]; c.beginPath(); c.moveTo(cam.x, cam.y + Vh + 20); for (let a = cam.x - 20; a <= cam.x + Vw + 20; a += 18) c.lineTo(a, S.tide - 34 + r * 20 + Math.sin(a * .02 + t * (2 + r)) * 9 + Math.sin(a * .051 - t * 3 + r) * 6); c.lineTo(cam.x + Vw + 20, cam.y + Vh + 20); c.fill(); } for (let i = 0; i < 9; i++) { const X = (Wd ? 100 : 275 * T) + i * 150 + Math.sin(t + i) * 30, Y = S.tide + 34 + Math.sin(t * 1.4 + i * 2) * 14; c.fillStyle = '#d9cbe2'; c.globalAlpha = .8; c.beginPath(); c.ellipse(X, Y, 10, 13, Math.sin(t + i) * .3, 0, TAU); c.fill(); c.fillStyle = '#0c0619'; c.beginPath(); c.ellipse(X - 4, Y - 2, 2, 4, 0, 0, TAU); c.ellipse(X + 4, Y - 2, 2, 4, 0, 0, TAU); c.fill(); } c.restore(); }
  c.setTransform(z, 0, 0, z, 0, 0); if (Wd === 5) { if (!LV.tower) drawMare(c, Vw, Vh, cam, WOODS[5], t); } else drawSea(c, Vw, Vh, cam, Pl, t);
  // buio nella gola, con la luce del personaggio
  const inC = LV.n ? (LV.dark && (LV.cave ? x > LV.cave[0] * T && x < LV.cave[1] * T : y > (22 + OY) * T) ? 1 : 0) : !Wd && x > 155 * T && x < 194 * T && y > 26 * T ? 1 : 0; caveK += (inC - caveK) * Math.min(1, dt * 2.5);
  if (caveK > .02) { const q = dark.width / Vw; dx.setTransform(1, 0, 0, 1, 0, 0); dx.globalCompositeOperation = 'copy'; dx.fillStyle = `rgba(12,6,28,${caveK * (LV.n ? .56 : .72)})`; dx.fillRect(0, 0, dark.width, dark.height); dx.globalCompositeOperation = 'destination-out'; dx.setTransform(q, 0, 0, q, -cam.x * q, -cam.y * q); drawGlow(dx, x, y - 24, 390, '#ffffff', 1); drawGlow(dx, x, y - 24, 230, '#ffffff', .8); if (!Wd) for (const l of lanterns) if (on(l[0] * T, 300)) drawGlow(dx, l[0] * T, (l[1] + OY) * T - 43, 230, '#ffffff', 1); if (Wd) { const w = LV.worlds[Wd], o = w.exit || w.heart; drawGlow(dx, o.x, o.y - 60, 330, '#ffffff', 1); w.cps.forEach((p, i) => drawGlow(dx, p.x + 46, p.y - 20, 130 + 150 * springK[i], '#ffffff', .8)); for (const v of LV.vines) drawGlow(dx, v.x, v.y + v.len, 120, '#ffffff', .8); for (const b of LV.breaks) drawGlow(dx, b.x, b.y - 50, 130, '#ffffff', .7); for (const e of LV.drops) if (on(e.x)) { drawGlow(dx, e.x, e.y + 20, 130, '#ffffff', .75); if (e.berg) drawGlow(dx, e.x, e.y + e.h, 130, '#ffffff', .5); } for (let i = 0; i < got.length; i++) if (!got[i] && on(LV.notes[i].x, 60)) drawGlow(dx, LV.notes[i].x, LV.notes[i].y, 62, '#ffffff', .8); for (const q of LV.water) for (let a = 60; a < q.w; a += 130) drawGlow(dx, q.x + a, q.y + 10, 120, '#ffffff', .35); } for (const s of LV.spikes) if (on(s.x, 400)) for (let i = 0; i < s.w; i += 70) drawGlow(dx, s.x + i + 30, s.y - 14, 100, '#ffffff', .7); LV.foes.forEach((f, i) => { if (!(S.foeDead >> i & 1)) { const p = foePos(f, S.t); drawGlow(dx, p.x, p.y - 24, 90, '#ffffff', .7); } }); if (!S.broke) drawGlow(dx, 177.5 * T, (26 + OY) * T, 200, '#ffffff', .8); c.drawImage(dark, 0, 0, Vw, Vh); }
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (Wd) {                                // rami e felci in primo piano, poi lucciole o petali
    c.setTransform(view, 0, 0, view, 0, 0); const F = bakeWood(Wd, 4, .5), o = -((cam.x * 1.28) % FP + FP) % FP, d = clamp((cam.y - 800) * .06, -26, 26); c.globalAlpha = .92;
    for (let a = o; a < W; a += FP) { c.drawImage(F, 0, 420, FP * .5, 230, a, H + 150 - 1130 + 840 - d, FP, 460); c.drawImage(F, 0, 60, FP * .5, 170, a, -110 - d, FP, 340); }
    c.globalAlpha = 1; motes(c, W, H, cam, Wd, t, dawn, LV.cave ? 1 - caveK : 1);
  } else if (Z) snow(c, t, x); else dust(c, t);
  // bagliore diffuso
  sx.globalCompositeOperation = 'copy'; sx.drawImage(cv, 0, 0, small.width, small.height); sx.globalCompositeOperation = 'multiply'; sx.drawImage(small, 0, 0); c.globalCompositeOperation = 'screen'; c.globalAlpha = .34 - day * .2; c.imageSmoothingQuality = 'high'; c.drawImage(small, 0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  if (muK > .02) { c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(120,120,120,${muK * .75})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(28,12,50,${muK * .22})`; c.fillRect(0, 0, W, H); }
  const v = c.createRadialGradient(W / 2, H * .5, H * .45, W / 2, H * .5, Math.max(W, H) * .72); v.addColorStop(0, 'rgba(14,6,30,0)'); v.addColorStop(1, 'rgba(14,6,30,.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  if (flash > 0) { c.fillStyle = `rgba(150,20,50,${flash * .4})`; c.fillRect(0, 0, W, H); flash = Math.max(0, flash - dt * 2); } else if (flash < 0) { c.fillStyle = `rgba(255,240,210,${-flash * (reduce ? .15 : .4)})`; c.fillRect(0, 0, W, H); flash = Math.min(0, flash + dt * .9); }
  if (S.dead > 0) { c.fillStyle = `rgba(16,8,32,${clamp((.6 - S.dead) * 2.4, 0, .9)})`; c.fillRect(0, 0, W, H); }
}
function dust(c, t) {                      // pulviscolo dorato in primo piano
  c.setTransform(view, 0, 0, view, 0, 0); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 34; i++) { const d = .6 + hash(i, 1) * .9, X = ((hash(i, 2) * W * 1.4 + t * (14 + 22 * hash(i, 5)) - cam.x * d) % (W + 60) + W + 60) % (W + 60) - 30, Y = ((hash(i, 3) * H + Math.sin(t * .6 + i) * 26 - cam.y * d) % (H + 60) + H + 60) % (H + 60) - 30; drawGlow(c, X, Y, 3 + d * 4, i % 4 ? '#ffcf8a' : '#ff8f7a', .3 + .25 * Math.sin(t * 1.5 + i * 3)); } c.globalCompositeOperation = 'source-over';
}
function snow(c, t, x) {                   // neve, di traverso dove soffia il maestrale
  const w = LV.wind, g = clamp(1 - Math.max(0, Math.abs(x - w.x - w.w / 2) - w.w / 2) / 300, 0, 1); gust += (g - gust) * .04; c.setTransform(view, 0, 0, view, 0, 0); c.strokeStyle = '#eaf2ff'; c.lineCap = 'round'; drift += (18 + gust * 620) / 60;
  for (let i = 0; i < 110; i++) { const d = .5 + hash(i, 1), X = ((hash(i, 2) * W * 1.5 - drift * d + Math.sin(t + i) * 14 - cam.x * d) % (W + 60) + W + 60) % (W + 60) - 30, Y = ((hash(i, 3) * H + t * (34 + 40 * d) - cam.y * d) % (H + 40) + H + 40) % (H + 40) - 20; c.globalAlpha = .3 + d * .3; c.lineWidth = 1.2 + d * 1.7; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + .1 + gust * 34 * d, Y - gust * 5); c.stroke(); } c.globalAlpha = 1;
}
function woodBack(c, k, t, dt, on) {
  const w = LV.worlds[k]; w.cps.forEach((p, i) => { springK[i] += ((S.fire >= i ? 1 : 0) - springK[i]) * Math.min(1, dt * 3); if (on(p.x)) drawSpring(c, p, springK[i], t, k); });
  if (k === 4) nightBack(c, t, dt, on); if (k === 5) coastBack(c, t, dt, on); LV.rays.forEach(e => { if (on(e.x, 460)) drawRay(c, e, S.t); });
  LV.shrooms.forEach((m, i) => { shSq[i] *= Math.exp(-5 * dt); if (on(m.x)) m.fish ? drawFish(c, m, S.t, shSq[i] * Math.cos((1 - shSq[i]) * 9)) : m.sheep ? drawSheep(c, m, shSq[i] * Math.cos((1 - shSq[i]) * 9), S.t, i) : drawShroom(c, m, shSq[i] * Math.cos((1 - shSq[i]) * 9), t, k); });
  LV.leaves.forEach((e, i) => { if (on(e.x)) drawLeaf(c, e, S.t - S.lf[i], t, k); }); LV.seeds.forEach((m, i) => { if (on(m.x)) drawSeed(c, m, S.t - S.sd[i] > 2.4, t); });
  if (w.heart && on(w.heart.x, 900)) drawHeart(c, k, w.heart, dawn, t);
  if (!LV.n) return; const held = i => S.vn === i && !(S.dead > 0), a01 = acc / DT, hx = lerp(S.px, S.x, a01), hy = lerp(S.py, S.y, a01) - 34;
  exitK += ((Math.hypot(S.x - w.exit.x, S.y - w.exit.y) < 230 || S.win ? 1 : 0) - exitK) * Math.min(1, dt * 3); if (on(w.exit.x, 260)) k === 5 ? drawVela(c, w.exit, exitK, S.win ? 1 : 0, t) : drawExit(c, w.exit, exitK, t);
  LV.echoes.forEach((e, i) => { if (on(e.x)) drawShelf(c, e, S.ch[e.c], t); }); LV.chimes.forEach((h, i) => { chSw[i] *= Math.exp(-dt * 1.6); if (on(h.x)) drawBud(c, h, Math.max(0, S.ch[i]) / K.chime, t, chSw[i]); });
  LV.birds.forEach((p, i) => { if (flock[i] >= 0) { flock[i] += dt; if (flock[i] > 14 && !on(p.x, 300)) flock[i] = -1; } else if (dt && Math.abs(S.x - p.x) < 120 && Math.abs(S.y - p.y) < 90) { flock[i] = 0; Snd.play('birds'); } if (on(p.x, 900)) k === 3 ? drawFlamingos(c, p, flock[i], t, i) : drawFlock(c, p, flock[i], t, i); });
  LV.bubbles.forEach((e, i) => { if (!on(e.x)) return; const [x, y, u, n] = bubbleAt(e, S.t), me = S.bb === i; if (me || n !== S.bp[i] && u < .97) drawBubble(c, me ? hx : x, me ? hy + 16 : y, (me ? 38 : 31) * Math.min(1, u * 12), Math.min(1, u * 8), t, i); });
  LV.breaks.forEach((e, i) => { if (!on(e.x, 560)) return; const a = downAt(S, i), up = a < 0 || a > 1e6; if (e.kind === 'ice') drawIceWall(c, e, a < 1e6 ? a : -1, t); else if (e.kind === 'web') drawWeb(c, e, a, t); else { drawTrunk(c, e, a, t); if (!up && a > .5 && !fell[i]) { fell[i] = true; if (a < 2) { trauma = Math.max(trauma, .5); Snd.play('thud'); for (let q = 0; q < 26; q++) P(e.x + e.s * e.h * Math.random(), e.y - 2, (Math.random() - .5) * 200, -30 - Math.random() * 110, .7, 8 + Math.random() * 10, '#d9c6a0', { soft: 1, a: .4 }); } } } });
  LV.logs.forEach((e, i) => { logDip[i] += ((S.on === i ? 1 : 0) - logDip[i]) * Math.min(1, dt * 6); const X = logAt(e, S.t, S)[0]; if (e.hub && on(e.hub.x, e.hub.r + 200)) (k === 5 ? drawGear : drawWheel)(c, e, S.t); if (on(X, e.w + 240)) e.kind === 5 ? e.bird ? bird(c, e, i, dt) : boar(c, e, i, dt) : e.kind === 6 ? drawBoat(c, e, X, S.sv[i], S.on === i, i, S.t) : e.kind === 7 ? drawReed(c, e, S.sk[i], S.t) : e.kind === 8 ? berg(c, e, X) : e.kind === 9 ? (k === 5 ? drawBattaglio : drawSwing)(c, e, S.t) : e.kind === 10 ? drawGiant(c, e, S.t) : k === 3 && e.kind === 1 ? drawPad(c, e, i, S.t, logDip[i]) : e.kind === 4 ? drawCork(c, e, S.sk[i], S.on === i, S.t) : e.kind === 3 ? (k === 5 ? drawCog : drawBlade)(c, e, S.t) : drawLog(c, e, i, S.t, logDip[i]); });
  LV.vines.forEach((v, i) => { vineSw[i] *= Math.exp(-dt * 1.3); if (on(v.x, 300)) held(i) ? drawVine(c, v, t, 0, hx, hy) : drawVine(c, v, t, vineSw[i]); });
}
let hoof = 0, pyreK = [], paces = 0, skid = 0;
function berg(c, e, X) { const a = S.t - S.ic[e.drop] - LV.drops[e.drop].tl; if (a >= 0 && a < 6.9) drawBerg(c, e, X, logAt(e, S.t, S)[1], a, S.t); }
function nightBack(c, t, dt, on) {         // ghiaccio, bracieri, pire; il passo dei giganti fa tremare la neve
  for (const e of LV.ice) if (e.x < cam.x + cam.w + 40 && e.x + e.w > cam.x - 40) drawIce(c, e, t);
  LV.pyres.forEach((e, i) => { pyreK[i] = (pyreK[i] || 0) + ((S.pf >> i & 1) - (pyreK[i] || 0)) * Math.min(1, dt * 3); if (on(e.x, 300)) drawPyre(c, e, pyreK[i], t); });
  for (const m of LV.embers) if (on(m.x)) drawBrazier(c, m, t); LV.drops.forEach((e, i) => { if (on(e.x)) drawDrop(c, e, S.t - S.ic[i], S.t); });
  if (!dt) return; const g = LV.logs.filter(e => e.kind === 10); let hit = 0; for (const e of g) { const m = marchAt(e, S.t), m0 = marchAt(e, S.t - dt); if (Math.floor(m - .55) !== Math.floor(m0 - .55) && logOn(e, S.t, S)) { const [X, Y] = logAt(e, S.t, S); if (on(X, 60)) { hit++; for (let q = 0; q < 5; q++) P(X + 40 + (Math.random() - .5) * 90, Y + 198, (Math.random() - .5) * 180, -30 - Math.random() * 60, .6, 8 + Math.random() * 9, '#dfe9ff', { soft: 1, a: .4 }); } } }
  if (hit && S.t - paces > .2) { paces = S.t; Snd.play('ring', .28); Snd.play('stomp'); trauma = Math.max(trauma, .16); }
  if ((S.os >= 0 && Math.abs(S.sl + S.vx) > 150 || S.icy && Math.abs(S.vx) > 200) && !(S.dead > 0)) { for (let q = 0; q < (S.os >= 0 ? 3 : 1); q++) P(S.x - Math.sign(S.sl + S.vx) * 12 + (Math.random() - .5) * 12, S.y - 3, -Math.sign(S.sl + S.vx) * (40 + Math.random() * 120), -50 - Math.random() * 130, .5, 4 + Math.random() * 6, '#f2f8ff', { g: 420, soft: 1, a: .55 }); if ((skid -= dt) <= 0) { skid = .16; Snd.play('slide', Math.min(1, Math.abs(S.sl + S.vx) / 600)); } }
}
function coastBack(c, t, dt, on) {         // tamburi, pietre, gong, canne, funi, grifoni
  const vis = (e, m = 60) => e.x < cam.x + cam.w + m && e.x + (e.w || 0) > cam.x - m; LV.pipes.forEach((e, i) => { const o = pipeOn(e, S.t); if (on(e.x, 120)) { drawPipe(c, e, S.t); if (o && !piOn[i] && dt && Math.abs(S.x - e.x) < 900) Snd.play('pipe', i); } piOn[i] = o; });
  LV.ropes.forEach((e, i) => { if (e.x0 < cam.x + cam.w + 60 && e.x1 > cam.x - 60) drawFilo(c, e, S.rp === i, S.x, t); }); stK = stK.map((v, i) => v + ((S.jn === i ? 1 : 0) - v) * Math.min(1, dt * 16)); for (const e of LV.stones) if (vis(e)) drawStone(c, e, stK[e.c], t);
  for (const e of LV.tones) if (vis(e)) drawTone(c, e, S.t - S.gt[e.g] - e.d, t); LV.gongs.forEach((g, i) => { goSw[i] *= Math.exp(-dt * 1.1); if (on(g.x)) drawGong(c, g, goSw[i], t); }); LV.drums.forEach((m, i) => { drSq[i] *= Math.exp(-dt * 5); if (on(m.x)) drawDrum(c, m, drSq[i], t); });
  LV.griffons.forEach((e, i) => { if (S.gf === i || !on(e.x)) return; const a = S.t - S.gr[i], u = clamp((a - .9) / 1.7, 0, 1); if (a > .9) u < 1 ? drawGriffon(c, e.x + (1 - u) * 420, e.y - 20 - Math.sin(u * Math.PI / 2 + Math.PI / 2) * 330, -1, t, 1, false) : drawGriffon(c, e.x, e.y + 2, Math.sign(S.x - e.x) || 1, t, 0, false); });
  if (S.rp >= 0 && !(S.dead > 0) && dt) { const v = Math.abs(S.rv) / 620; if ((zipT -= dt) <= 0) { zipT = .13; Snd.play('zip', v); } if (Math.random() < v) P(S.x, S.y - HANDS, -S.rv * .3 + (Math.random() - .5) * 60, 20 + Math.random() * 60, .4, 4, '#ffe2a0'); }
}
function boar(c, e, i, dt) {               // zoccoli, polvere e inclinazione vengono dalla sua traccia
  const [x, y] = logAt(e, S.t, S), [x0, y0] = logAt(e, S.t - .05, S), [x1, y1] = logAt(e, S.t + .05, S), run = x1 - x0 > 2, tilt = run ? Math.atan2(y1 - y0, x1 - x0) * .7 : 0, g = Math.floor((y + RIDE.h + 6) / T), air = run && !solidT(Math.floor((x + 40) / T), g) && !solidT(Math.floor((x + 100) / T), g) && !solidT(Math.floor((x + 70) / T), g + 1);
  drawBoar(c, x, y, tilt, run, air, S.t, S.rd[i] < 0 && Math.abs(S.x - x) < 700); hoof -= dt; if (run && !air && dt && hoof <= 0) { hoof = .19; Snd.play('hoof'); for (let q = 0; q < 4; q++) P(x + 16 + Math.random() * 40, y + RIDE.h - 2, -60 - Math.random() * 130, -20 - Math.random() * 70, .6, 7 + Math.random() * 9, '#e8c898', { soft: 1, a: .4 }); }
}
function bird(c, e, i, dt) {
  const [x, y] = logAt(e, S.t, S), [x0, y0] = logAt(e, S.t - .05, S), [x1, y1] = logAt(e, S.t + .05, S), fly = x1 - x0 > .5; drawBird(c, e, x, y, fly ? clamp(Math.atan2(y1 - y0, x1 - x0) * .55, -.5, .5) : 0, fly, S.t, S.rd[i] < 0 && Math.abs(S.x - x) < 700);
  hoof -= dt; if (fly && dt && hoof <= 0) { hoof = .78; Snd.play('flap'); P(x + 20, y + 20, -40, 60, 1.6, 7, '#ffb3cc', { soft: 1, a: .7 }); }
}
let gust = 0, drift = 0, wingT = 0;
const DANCE = [426.6, 428.6, 430.6, 439.2, 441.2, 443.2];
function zoneBack(c, t, dt) {              // falò, muri, piastra, cancello, statue
  const Y = LV.pyre.y, wall = (i, j, h, a) => { const X = i * T, y0 = (j + OY) * T, g = c.createLinearGradient(X, 0, X + T, 0); g.addColorStop(0, '#5f739f'); g.addColorStop(1, '#2b3860'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(X - 5, y0 - 6, T + 10, h * T + 12); c.fillStyle = '#1b2546'; for (let q = 0; q < h * 2; q++) { c.fillRect(X - 5, y0 + q * 20, T + 10, 2); c.fillRect(X + (q % 2 ? 10 : 26), y0 + q * 20, 2, 20); } c.strokeStyle = '#ff9a4a'; c.lineWidth = 2.5; c.beginPath(); for (let q = 0; q < 3; q++) { let a2 = X + 20, b = y0 + 30 + q * 74; c.moveTo(a2, b); for (let n = 0; n < 5; n++) { a2 = X + 3 + hash(n, q + i) * 34; b += 13; c.lineTo(a2, b); } } c.globalAlpha = a * (.6 + .3 * Math.sin(t * 3)); c.stroke(); c.globalAlpha = 1; };
  if (!(S.brk & 1)) wall(360, 24, 6, 1); if (!(S.brk & 2)) wall(418, 24, 6, 1);
  const G = (24 + OY) * T, X = 377 * T; gateK += ((S.gate ? 1 : 0) - gateK) * Math.min(1, dt * 7); c.save(); c.beginPath(); c.rect(X - 20, G - 4, 80, 6 * T + 8); c.clip(); c.translate(0, -gateK * 5.4 * T); for (let q = 0; q < 4; q++) { c.fillStyle = q % 2 ? '#54442f' : '#6d5638'; c.fillRect(X + q * 10, G - 8, 9, 6 * T + 6); } c.fillStyle = '#c98f4a'; for (const q of [40, 118, 196]) c.fillRect(X - 3, G + q, 46, 7); c.restore();
  const p = LV.plate, m = S.duo ? S.who ? S : S.o : null, dn = m && Math.abs(m.x - p.x) < p.w / 2 + 12 && Math.abs(m.y - p.y) < 6; c.fillStyle = dn || S.sw ? '#ffb35c' : '#9fb2d8'; c.fillRect(p.x - p.w / 2, p.y - (dn ? 2 : 7), p.w, 8); c.fillStyle = '#2b3860'; c.fillRect(p.x - p.w / 2 - 5, p.y + 1, p.w + 10, 6);
  const l = LV.lever; c.strokeStyle = '#6d5638'; c.lineWidth = 6; c.beginPath(); c.moveTo(l.x + 26, l.y + 4); c.lineTo(l.x + 26, l.y - 100); c.quadraticCurveTo(l.x + 24, l.y - 118, l.x, l.y - 114); c.stroke(); drawBell(c, l.x, l.y - 108, 34, Math.sin(t * (S.sw ? 9 : 1.5)) * (S.sw ? .2 : .05), S.sw ? 1 : .25, t);
  LV.fires.forEach((f, i) => { fireK[i] += ((S.fire >= i ? 1 : 0) - fireK[i]) * Math.min(1, dt * 3); if (f.x > cam.x - 300 && f.x < cam.x + cam.w + 300) drawFire(c, f.x, f.y, .85, t + i, fireK[i]); });
  DANCE.forEach((q, i) => { const w = S.win && dawn > .06 + i * .02, hop = w ? Math.max(0, Math.sin(t * 5.2)) * 13 : 0; drawMam(c, q * T, Y - hop, { vx: 0, ground: true, dash: 0, face: q * T < LV.pyre.x ? 1 : -1 }, DA[i], t, { stone: !w, ring: w ? Math.max(0, Math.cos(t * 5.2)) * .5 : 0 }); });
  if (S.win && dt) { const b = Math.floor(t * 5.2 / TAU); if (b !== danceB) { danceB = b; Snd.play('ring', .5); } if (Math.random() < .7) P(LV.pyre.x + (Math.random() - .5) * 90, Y - 80, (Math.random() - .5) * 60, -120 - Math.random() * 150, 1.4, 3 + Math.random() * 3, '#ffb35c'); }
  drawFire(c, LV.pyre.x, LV.pyre.y, 2.5, t, clamp(dawn * 5, 0, 1)); if (!S.duo) { drawGlow(c, LV.mam.x, LV.mam.y - 36, 110, '#8fb0ff', .3 + .1 * Math.sin(t * 2)); drawMam(c, LV.mam.x, LV.mam.y, { vx: 0, ground: true, dash: 0, face: -1 }, AM, t, { stone: true }); }
}
let gateK = 0, danceB = 0, heldV = 0; const DA = DANCE.map(() => ({ phase: 0, sq: 0 }));
const lower = (a, x) => { let l = 0, h = a.length; while (l < h) { const m = l + h >> 1; a[m].x < x ? l = m + 1 : h = m; } return l; };

// ---------- ciclo ----------
let lastMs = performance.now(), acc = 0;
const G = window.__rintocco = { get S() { return S; }, get mode() { return mode; }, get got() { return nGot; }, ms: [], replay: null, ri: 0, begin, tick: advance };
function advance(dt) {
  now += dt; if (stop > 0) stop -= dt; else if (mode === 'play') { acc = Math.min(acc + dt, .1); if (!S.win) playT += dt; while (acc >= DT) { acc -= DT; step(S, input()); collect(); if (S.ev.length) { events(); if (stop > 0) break; } } }
  const a = performance.now(); frameDraw(mode === 'pause' ? 0 : dt, mode === 'play' ? acc / DT : 1); G.ms.push(performance.now() - a); if (G.ms.length > 300) G.ms.shift();
}
function loop(ms) {
  requestAnimationFrame(loop); if (G.manual) return; const dt = Math.min(.05, Math.max(0, (ms - lastMs) / 1000)); lastMs = ms;
  pad = [...(navigator.getGamepads?.() || [])].find(Boolean) || null; const st = !!pad?.buttons[9]?.pressed; if (st && !lastPad) pause(mode === 'play'); lastPad = st;
  if (mode === 'pause') return; advance(dt);
}
const boot = d => { save = valid(d?.save) || valid(read()); let h = 0; try { h = +localStorage.getItem('rintocco-hero') || 0; } catch { } pick(NAMES[h] ? h : 0); title(); };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ save })); if (hot?.ready) hot.ready(boot); else boot(hot?.data ?? {});
// ---------- app sul telefono: si installa dal sito e funziona senza rete ----------
const site = /(^|\.)github\.io$|^localhost$/.test(location.hostname), app = matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches || navigator.standalone === true;
if (site && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
let ask = null; const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; $('install').hidden = false; }); addEventListener('appinstalled', () => { ask = null; $('install').hidden = $('iosHow').hidden = true; });
$('install').hidden = !(site && ios && !app);
$('install').onclick = async () => { if (ask) { ask.prompt(); const c = await ask.userChoice; ask = null; if (c.outcome === 'accepted') $('install').hidden = true; } else $('iosHow').hidden = !$('iosHow').hidden; };
resize(); requestAnimationFrame(loop);
}
