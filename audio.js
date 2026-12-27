'use strict';
// Janas: suono sintetizzato con WebAudio. La musica cresce a ogni campana risvegliata.
// Ogni mondo ha un brano registrato: finché non è pronto, o se manca la rete, suona quella sintetizzata.
const Snd = (() => {
  let ac, master, mus, sfx, rev, wind, syn, synR, musR, sfxR, land = -1, tk = null, third = 1.2, layer = 0, timer, beat = 0, next = 0; const vol = { mus: .7, sfx: .8 };
  const MINOR = [0, 3, 5, 7, 10], MAJOR = [0, 2, 4, 7, 9]; let SC = MINOR; const f = n => 146.83 * 2 ** ((SC[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
  const ok = () => ac && ac.state === 'running';
  function start() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C();
    const comp = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = .75; master.connect(comp).connect(ac.destination);
    mus = ac.createGain(); sfx = ac.createGain(); mus.connect(master); sfx.connect(master);
    const n = ac.sampleRate * 3.4, ir = ac.createBuffer(2, n, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.8; }
    rev = ac.createConvolver(); rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = .32; rev.connect(rg).connect(master);
    syn = ac.createGain(); syn.connect(mus); synR = ac.createGain(); musR = ac.createGain(); sfxR = ac.createGain(); synR.connect(musR).connect(rev); sfxR.connect(rev);
    const nb = noise(4), ws = ac.createBufferSource(); ws.buffer = nb; ws.loop = true; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = .7; wind = ac.createGain(); wind.gain.value = .05; ws.connect(bp).connect(wind).connect(mus); ws.start();
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .08; lg.gain.value = 220; lfo.connect(lg).connect(bp.frequency); lfo.start();
    setVol(); next = ac.currentTime + .3; timer = setInterval(sched, 120); ac.resume(); go(land);
  }
  const noise = s => { const b = ac.createBuffer(1, ac.sampleRate * s, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  const setVol = () => { if (mus) { mus.gain.value = vol.mus ** 2; sfx.gain.value = vol.sfx ** 2; musR.gain.value = mus.gain.value / .49; sfxR.gain.value = sfx.gain.value / .64; } };
  function bell(fr, v, dur, bus = sfx, at = ac.currentTime) {
    [[.5, .5, 1], [1, 1, .8], [third, .5, .6], [1.5, .25, .45], [2, .5, .42], [2.76, .25, .25], [4.07, .12, .14]].forEach(([r, a, d]) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = fr * r * (1 + (Math.random() - .5) * .002); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v * a, at + .004); g.gain.exponentialRampToValueAtTime(.0001, at + dur * d); o.connect(g); g.connect(bus); g.connect(bus === syn ? synR : sfxR); o.start(at); o.stop(at + dur * d + .05);
    });
  }
  function tone(type, a, b, dur, v, bus = sfx, at = ac.currentTime) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(a, at); o.frequency.exponentialRampToValueAtTime(b, at + dur); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .008); g.gain.exponentialRampToValueAtTime(.0001, at + dur); o.connect(g).connect(bus); o.start(at); o.stop(at + dur + .03); }
  function hiss(a, b, dur, v, q = 1) { const s = ac.createBufferSource(); s.buffer = noise(dur + .05); const p = ac.createBiquadFilter(); p.type = 'bandpass'; p.Q.value = q; p.frequency.setValueAtTime(a, ac.currentTime); p.frequency.exponentialRampToValueAtTime(b, ac.currentTime + dur); const g = ac.createGain(); g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + dur); s.connect(p).connect(g).connect(sfx); s.start(); }
  function pad(n, dur, at) { for (const d of [-4, 5]) { const o = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f(n); o.detune.value = d; l.type = 'lowpass'; l.frequency.value = 380 + layer * 170; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.034, at + dur * .4); g.gain.linearRampToValueAtTime(0, at + dur); o.connect(l).connect(g); g.connect(syn); g.connect(synR); o.start(at); o.stop(at + dur); } }
  // ---------- brano registrato ----------
  // parte da `s`, poi si ripete da `a` per `len` secondi, con una dissolvenza di `x` secondi sul giunto; `sc` è la scala su cui si accordano gli effetti
  const TRK = {
    0: { src: 'bosa.mp3', sc: MAJOR, s: 0, a: 4.75, len: 88.25, x: 2.5, v: .42 },
    1: { src: 'janas.mp3', sc: MINOR, s: 0, a: 13.37, len: 60, x: 2.5, v: .48 },
    2: { src: 'sughereta.mp3', sc: MAJOR, s: 10.5, a: 13.06, len: 70, x: 2.5, v: .48 },
    3: { src: 'lago.mp3', sc: MAJOR, s: 0, a: 19.54, len: 66.46, x: 2.5, v: .58 },
    4: { src: 'fuochi.mp3', sc: MINOR, s: 0, a: 24, len: 66, x: 2.5, v: .52 },
  };
  const curve = fn => Float32Array.from({ length: 65 }, (_, i) => fn(i / 64 * Math.PI / 2)), IN = curve(Math.sin), OUT = curve(Math.cos);
  const fade = (p, v, s) => { const t = ac.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, s); };
  function go(k) {
    const q = TRK[land = k]; SC = q ? q.sc : MINOR; third = SC === MAJOR ? 1.25 : 1.2; if (!ac || tk?.k === k) return;
    if (tk) { const o = tk; tk = null; next = ac.currentTime + .1; if (o.buf) { fade(o.out.gain, 0, .4); fade(syn.gain, 1, .8); fade(synR.gain, 1, .8); setTimeout(() => { o.on.forEach(s => s.stop()); o.out.disconnect(); }, 2600); } }
    if (!q) return; const me = tk = { k, q, n: 0, at: 0, on: new Set(), v: 0 };
    fetch(q.src).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((y, n) => ac.decodeAudioData(b, y, n))).then(b => {
      if (tk !== me) return; me.lp = ac.createBiquadFilter(); me.lp.type = 'lowpass'; me.lp.frequency.value = 18000; me.lp.Q.value = .3; me.out = ac.createGain(); me.out.gain.value = q.v; me.lp.connect(me.out).connect(mus);
      me.buf = b; me.at = ac.currentTime + .1; fade(syn.gain, 0, .5); fade(synR.gain, 0, .5); spin();
    }).catch(() => { if (tk === me) tk = null; });
  }
  function spin() {                          // mette in fila il giro successivo con qualche secondo d'anticipo
    while (tk.at < ac.currentTime + 4) {
      const { q } = tk, from = tk.n ? q.a : q.s, t = Math.max(tk.at, ac.currentTime + .02), L = q.a + q.len - from, s = ac.createBufferSource(), g = ac.createGain(), on = tk.on;
      s.buffer = tk.buf; s.connect(g).connect(tk.lp); g.gain.setValueCurveAtTime(IN, t, q.x); g.gain.setValueCurveAtTime(OUT, t + L, q.x);
      s.start(t, from, L + q.x); on.add(s); s.onended = () => { on.delete(s); g.disconnect(); }; tk.at = t + L; tk.n++;
    }
  }
  // 0 = aperto, 1 = sotto una coperta: le bolle di Silenzio, e nel vecchio viaggio le campane ancora mute
  function veil(k, grow) { if (!tk?.buf) return; const v = Math.max(k, grow ? (3 - Math.min(3, layer)) * .17 : 0); if (Math.abs(v - tk.v) < .01) return; tk.v = v; tk.lp.frequency.setTargetAtTime(18000 * (380 / 18000) ** v, ac.currentTime, .12); }
  const ROOT = [[0, 3, 5], [-2, 2, 6], [-4, 3, 6], [-3, 1, 4]], MEL = [5, 7, 8, 7, 10, 9, 7, 5, 8, 7, 5, 4, 5, -99, 7, -99];
  function sched() {
    if (!ok()) return; if (tk?.buf) return spin(); if (next < ac.currentTime - 1) next = ac.currentTime + .1;
    while (next < ac.currentTime + .4) {
      const b = beat % 64, ch = ROOT[Math.floor(b / 16)]; if (b % 16 === 0) ch.forEach(n => pad(n, 8.6, next));
      if (b % 8 === 0) tone('sine', f(ch[0] - 5), f(ch[0] - 5) * .995, 2.6, .12, syn, next);
      if (layer > 0 && b % 2 === 0) { const n = ch[(b / 2) % 3] + 5; tone('triangle', f(n), f(n), .5, .035, syn, next); }
      if ((layer > 1 || b % 4 === 0) && b % 2 === 0) { const n = MEL[(b / 2 + Math.floor(beat / 64) * 3) % 16]; if (n > -9 && Math.random() < .55 + layer * .12) bell(f(n), .035 + layer * .006, 1.8, syn, next); }
      if (layer > 2 && b % 8 === 4) tone('sine', 110, 48, .32, .2, syn, next);
      next += .5; beat++;
    }
  }
  let streak = 0, lastN = 0;
  return {
    start, vol, setVol, land: go, veil, layer: n => { layer = n; }, pause: p => ac && (p ? ac.suspend() : ac.resume()), get state() { return ac?.state; },
    play(n, a) {
      if (!ok()) return; const r = .94 + Math.random() * .12;
      ({
        jump: () => { tone('sine', 300 * r, 560 * r, .13, .1); hiss(900, 1800, .1, .05); }, wjump: () => { tone('sine', 260 * r, 620 * r, .14, .1); hiss(700, 1500, .12, .09); },
        djump: () => { bell(f(10) * r, .05, .5); hiss(1400, 3000, .16, .07); }, dash: () => hiss(500, 3600, .26, .3, 1.4), land: () => { tone('sine', 120 * r, 58, .12, Math.min(.28, a / 3400)); hiss(420, 180, .09, .08); }, glide: () => hiss(500, 1100, .5, .07),
        note: () => { const t = ac.currentTime; streak = t - lastN < 1.6 ? Math.min(streak + 1, 12) : 0; lastN = t; bell(f(8 + streak), .1, .9); },
        chime: () => [5, 8, 10, 12].forEach((k, i) => bell(f(k), .13, 2.4, sfx, ac.currentTime + i * .07)), bell: () => { bell([73.4, SC === MAJOR ? 92.5 : 87.3, 98, 55][a], .55, a === 3 ? 11 : 7); bell([146.8, SC === MAJOR ? 185 : 174.6, 196, 110][a], .22, 6); if (a === 3) [0, 5, 7, 10, 12, 15].forEach((k, i) => bell(f(k), .14, 5, sfx, ac.currentTime + 1 + i * .28)); },
        bridge: () => [5, 7, 9, 11, 13].forEach((k, i) => bell(f(k), .09, 1.6, sfx, ac.currentTime + i * .035)), strum: () => bell(f(5 + ((a % 8) + 8) % 8), .1, 1.1), harp: () => { for (let i = 0; i < 16; i++) bell(f(3 + i), .09, 2.6, sfx, ac.currentTime + i * .06); },
        ring: () => { const v = typeof a === 'number' ? a : 1; for (let i = 0; i < 9; i++) bell((170 + Math.random() * 260), .1 * v, .5 + Math.random() * .4, sfx, ac.currentTime + Math.random() * .07); tone('sine', 82, 44, .3, .4 * v); }, stomp: () => { tone('sine', 88 * r, 46, .11, .2); for (let i = 0; i < 3; i++) bell((240 + Math.random() * 240), .025, .25, sfx, ac.currentTime + i * .015); },
        hook: () => { hiss(900, 2600, .14, .3); bell(f(8), .1, .9, sfx, ac.currentTime + .05); }, unhook: () => hiss(1800, 700, .16, .2), miss: () => hiss(700, 300, .12, .12), pull: () => { hiss(700, 2400, .3, .35); tone('sine', 90, 180, .7, .2); }, pulled: () => { tone('sine', 110, 40, .3, .45); for (let i = 0; i < 6; i++) bell(170 + Math.random() * 240, .07, .5, sfx, ac.currentTime + i * .02); },
        bounce: () => { tone('sine', 170, 620, .26, .3); bell(f(10), .09, .9); }, seed: () => [10, 12, 15].forEach((k, i) => bell(f(k), .08, 1.2, sfx, ac.currentTime + i * .05)), leaf: () => hiss(1400, 500, .22, .16),
        spring: () => { hiss(300, 1400, .7, .2); [5, 8, 10].forEach((k, i) => bell(f(k), .11, 2, sfx, ac.currentTime + i * .1)); }, heart: () => { hiss(140, 1600, 2.2, .4, .5); [0, 3, 5, 8, 10, 12, 15].forEach((k, i) => bell(f(k), .15, 5, sfx, ac.currentTime + i * .2)); },
        grab: () => { hiss(900, 2200, .16, .25); tone('sine', 220, 330, .16, .1); }, letgo: () => hiss(1500, 2800, .18, .16), splash: () => { hiss(1200, 260, .5, .55, .6); tone('sine', 300, 90, .25, .2); }, crack: () => { hiss(2600, 300, .16, .5, .7); tone('triangle', 150, 46, .5, .4); }, thud: () => { tone('sine', 96, 34, .4, .6); hiss(500, 90, .4, .5, .6); }, web: () => { hiss(3200, 900, .3, .3); bell(f(13), .06, .8); }, birds: () => { for (let i = 0; i < 6; i++) tone('sine', 1700 + Math.random() * 900, 2600 + Math.random() * 700, .07, .05, sfx, ac.currentTime + i * .055 + Math.random() * .03); hiss(700, 1500, .4, .16); },
        ride: () => { for (let i = 0; i < 3; i++) tone('sawtooth', 120 - i * 12, 70, .13, .14, sfx, ac.currentTime + i * .15); hiss(500, 200, .3, .2, .7); }, hoof: () => { tone('sine', 104 * r, 48, .09, .2); hiss(700, 200, .06, .1, .8); }, baa: () => { for (let i = 0; i < 6; i++) tone('sawtooth', (i % 2 ? 372 : 338) * r, 330 * r, .075, .035, sfx, ac.currentTime + i * .06); bell(f(12), .05, .6); }, lost: () => tone('triangle', 200, 90, .4, .2),
        honk: () => { for (let i = 0; i < 2; i++) tone('sawtooth', 300 * r, 250 * r, .14, .06, sfx, ac.currentTime + i * .17); hiss(600, 1600, .4, .2, .8); }, flap: () => hiss(260, 520, .3, .13, .7), plop: () => { tone('sine', 260 * r, 640 * r, .14, .26); hiss(1600, 500, .2, .2); }, bubble: () => { tone('sine', 220 * r, 520 * r, .22, .2); tone('sine', 330 * r, 780 * r, .2, .1, sfx, ac.currentTime + .06); }, burst: () => { tone('sine', 900 * r, 1500, .06, .2); hiss(3000, 5200, .1, .22); bell(f(12), .05, .6); }, fling: () => { tone('triangle', 130, 520, .24, .28); hiss(500, 2600, .3, .25); }, bump: () => { tone('sine', 120, 60, .16, .3); hiss(500, 200, .25, .25, .7); },
        ember: () => { hiss(900, 2600, .3, .2); bell(f(9), .08, .8); bell(f(12), .06, .9, sfx, ac.currentTime + .06); }, cold: () => { hiss(2600, 300, .5, .18); tone('sine', 300, 130, .4, .12); }, ignite: () => { hiss(160, 1900, 1.1, .5, .5); tone('sine', 74, 44, .8, .4); [5, 8, 10, 12].forEach((k, i) => bell(f(k), .12, 2.4, sfx, ac.currentTime + .1 + i * .09)); },
        melt: () => { hiss(3400, 700, .8, .3); for (let i = 0; i < 6; i++) tone('sine', 900 + Math.random() * 900, 500, .07, .07, sfx, ac.currentTime + i * .07); }, creak: () => { for (let i = 0; i < 5; i++) hiss(2600 * r, 4200, .03, .16, 2, sfx, ac.currentTime + i * .06); tone('triangle', 210 * r, 170, .3, .08); }, shatter: () => { hiss(5200, 1800, .22, .26); for (let i = 0; i < 4; i++) bell(1500 + Math.random() * 1600, .035, .35, sfx, ac.currentTime + i * .02); }, plunge: () => { hiss(900, 160, .6, .5, .6); tone('sine', 150, 40, .45, .4); bell(1800, .03, .5); }, slide: () => hiss(1700 * r, 1100, .17, .05 + a * .08),
        drum: () => { const v = a[1] - 1; tone('sine', [118, 142, 176][v], [52, 60, 70][v], .34, .55); tone('triangle', [236, 284, 352][v], 90, .09, .22); hiss(1500, 300, .08, .22, .8); if (v > 1) bell(f(10), .08, 1); }, gong: () => { bell(98, .34, 5); bell(147.5, .16, 4); hiss(300, 1400, .8, .12, .6); }, flip: () => bell(f(a ? 9 : 7) * r, .055, .5),
        clip: () => { hiss(1200, 2600, .16, .22); tone('sine', 320, 480, .1, .08); }, unclip: () => hiss(2400, 1100, .16, .2), zip: () => hiss(1500 + a * 1400, 1900 + a * 1500, .15, .03 + a * .06, 2), griffon: () => { tone('sawtooth', 620 * r, 360, .22, .07); hiss(280, 640, .4, .3, .7); }, freeg: () => hiss(700, 280, .3, .2, .7), wing: () => hiss(240, 460, .22, .2, .7),
        mute: () => { tone('sine', 210, 58, .5, .3); hiss(900, 120, .5, .2, .6); }, voice: () => { bell(f(7), .09, 1.2); bell(f(12), .07, 1.4, sfx, ac.currentTime + .07); }, hush: () => { hiss(200, 1700, .5, .2); [7, 10, 14].forEach((k, i) => bell(f(k), .08, 1.6, sfx, ac.currentTime + i * .06)); },
        pipe: () => { const h = [146.8, 220, 293.7, 370, 440][a % 5]; for (const [q, v] of [[1, .05], [2.01, .025], [3, .018]]) tone('sawtooth', h * q, h * q * 1.004, 1, v); hiss(700, 1500, .9, .07, .7); },
        exit: () => { hiss(300, 2200, 1.2, .25, .5); [5, 8, 10, 12, 15].forEach((k, i) => bell(f(k), .13, 3, sfx, ac.currentTime + i * .11)); },
        peal: () => { for (let i = 0; i < 8; i++) bell(230 + Math.random() * 300, .09, .5 + Math.random() * .3, sfx, ac.currentTime + Math.random() * .07); tone('sine', 110, 60, .22, .3); }, swap: () => { bell(f(5), .08, .7); bell(f(10), .08, .9, sfx, ac.currentTime + .07); }, charge: () => { tone('sawtooth', 70, 120, .3, .16); hiss(200, 500, .35, .25); }, smash: () => { hiss(1500, 120, .7, .7, .5); tone('sine', 130, 34, .55, .5); },
        wake: () => { tone('sine', 60, 36, 1.6, .5); for (let i = 0; i < 14; i++) bell(150 + Math.random() * 260, .09, 1.1, sfx, ac.currentTime + .3 + i * .06); }, lever: () => [5, 8, 10].forEach((k, i) => bell(f(k), .13, 1.8, sfx, ac.currentTime + i * .08)), gate: () => { hiss(220, 110, .6, .5, .7); tone('triangle', 90, 60, .5, .2); }, camp: () => { hiss(300, 1400, .7, .3); bell(f(5), .12, 2); bell(f(7), .1, 2, sfx, ac.currentTime + .1); },
        pyre: () => { hiss(140, 1600, 2.2, .6, .5); [0, 3, 5, 8, 10].forEach((k, i) => bell(f(k), .18, 5, sfx, ac.currentTime + i * .22)); tone('sine', 70, 40, 1.4, .5); },
        pop: () => { hiss(2400, 300, .3, .3); bell(f(7) * r, .12, 1); }, break: () => { hiss(1800, 140, .6, .6, .5); tone('sine', 160, 38, .5, .4); }, hurt: () => { tone('triangle', 240, 70, .35, .3); hiss(500, 120, .3, .22); }, respawn: () => bell(f(5), .07, 1), heartbeat: () => { tone('sine', 74, 40, .16, .3 + a * .3); tone('sine', 62, 34, .2, .22 + a * .25, sfx, ac.currentTime + .16); }, chase: () => { tone('sawtooth', 60, 34, 2.2, .3); hiss(90, 500, 1.8, .5, .6); [1, 1.06].forEach(q => bell(92 * q, .16, 3)); }, tide: () => { tone('sawtooth', 52, 36, 2.6, .28); hiss(120, 60, 2.4, .5, .6); }, step: () => hiss(260 * r, 170, .05, .045),
      })[n]?.();
    },
  };
})();
