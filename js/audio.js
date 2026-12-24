// Every theme is played live from these scores: no sound files.
// Melodies are "degree:length" pairs in the place's own scale, r = rest. All of them open with
// the same five-note thief tune, so you always recognise it. Each jump switches on one more layer.
const cache = new Map();
const rnd = (() => { let s = 7; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2147483648) - 1; })();

function buffer(ctx, key, secs, fill) {
  const k = key + '@' + ctx.sampleRate; if (cache.has(k)) return cache.get(k);
  const n = Math.floor(secs * ctx.sampleRate), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); fill(d, ctx.sampleRate, n);
  let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); const f = Math.min(400, n >> 2); for (let i = 0; i < n; i++) d[i] *= 0.9 / (m || 1) * (i > n - f ? (n - i) / f : 1);
  cache.set(k, b); return b;
}
// Plucked string (Karplus-Strong). damp: 0 bright, 1 dull.
const pluck = (ctx, f, damp, secs) => buffer(ctx, `p${f.toFixed(1)}/${damp}`, secs, (d, sr, n) => {
  const N = Math.max(2, Math.round(sr / f)), s = new Float32Array(N); let p = 0; for (let i = 0; i < N; i++) { p += (rnd() - p) * (1 - damp * 0.75); s[i] = p; }
  const g = Math.pow(0.001, 1 / (secs * f * 0.9)); for (let i = 0, j = 0; i < n; i++) { const k = (j + 1) % N, v = s[j]; d[i] = v; s[j] = g * (v * (1 - 0.35 - damp * 0.13) + s[k] * (0.35 + damp * 0.13)); j = k; }
});
// Struck bar, bell or gong: [ratio, level, decay seconds] partials.
const struck = (ctx, name, f, parts, secs, click = 0) => buffer(ctx, name + f.toFixed(1), secs, (d, sr, n) => { for (const [q, a, dec] of parts) { const w = 2 * Math.PI * f * q / sr; if (f * q > sr * 0.45) continue; for (let i = 0; i < n; i++) d[i] += Math.sin(w * i) * a * Math.exp(-i / sr / dec); } for (let i = 0; i < sr * 0.012; i++) d[i] += rnd() * click * (1 - i / (sr * 0.012)); });
const hit = (ctx, name, secs, f) => buffer(ctx, 'd' + name, secs, (d, sr, n) => { let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr, [fr, tone, noise] = f(t); ph += 2 * Math.PI * fr / sr; d[i] = Math.sin(ph) * tone + rnd() * noise; } });
const DRUMS = {
  boom: [0.9, (t) => [52 + 60 * Math.exp(-t * 28), Math.exp(-t * 5), 0.25 * Math.exp(-t * 90)]], low: [0.5, (t) => [84 + 70 * Math.exp(-t * 40), Math.exp(-t * 9), 0.2 * Math.exp(-t * 80)]],
  hi: [0.25, (t) => [240 + 120 * Math.exp(-t * 60), Math.exp(-t * 24), 0.4 * Math.exp(-t * 70)]], slap: [0.18, (t) => [420, 0.5 * Math.exp(-t * 60), Math.exp(-t * 45)]],
  shake: [0.12, (t) => [1, 0, Math.sin(Math.min(1, t * 40) * 1.57) * Math.exp(-t * 34)]], jingle: [0.3, (t) => [5200 + 700 * Math.sin(t * 900), 0.5 * Math.exp(-t * 16), 0.5 * Math.exp(-t * 26)]],
  wood: [0.14, (t) => [720, Math.exp(-t * 42), 0.2 * Math.exp(-t * 200)]], wood2: [0.16, (t) => [470, Math.exp(-t * 34), 0.2 * Math.exp(-t * 200)]], snap: [0.1, (t) => [1500, 0.6 * Math.exp(-t * 90), 0.7 * Math.exp(-t * 110)]], tick: [0.05, (t) => [2600, Math.exp(-t * 170), 0.1 * Math.exp(-t * 300)]],
};
const BARS = {
  saron: [[1, 1, 1.1], [2.76, 0.42, 0.45], [5.4, 0.16, 0.18], [1.006, 0.8, 1.1]], gong: [[1, 1, 3], [1.52, 0.5, 2], [2.01, 0.4, 1.6], [2.74, 0.25, 1], [1.008, 0.9, 3]],
  balafon: [[1, 1, 0.32], [3.9, 0.3, 0.1], [2, 0.18, 0.2], [9.2, 0.07, 0.04]], marimba: [[1, 1, 0.42], [3.93, 0.22, 0.12], [9.6, 0.05, 0.04]],
  bells: [[1, 1, 1.4], [2.4, 0.5, 0.8], [3, 0.3, 0.6], [4.5, 0.2, 0.3], [5.3, 0.12, 0.2]], clay: [[1, 1, 0.24], [2.7, 0.4, 0.1], [4.6, 0.15, 0.05]],
};
const LUTES = { harp: [0.25, 1.7], lyre: [0.4, 1.3], lute: [0.55, 0.9], kora: [0.15, 1.5], zither: [0.05, 1.9], koto: [0.1, 1.5], bass: [0.95, 1.1] };
const WINDS = { flute: ['sine', 0.16, 5, 2600], ocarina: ['sine', 0.06, 4.5, 1500], panpipe: ['triangle', 0.3, 0, 2200], shaku: ['sine', 0.34, 4, 2400], reed: ['sawtooth', 0.03, 5.5, 1500], horn: ['sawtooth', 0.02, 0, 900], bow: ['sawtooth', 0.06, 5, 1250], pad: ['triangle', 0.02, 0.3, 700] };

const M16 = '0:3 2:3 1:2 0:3 -1:5', M14 = '0:3 2:2 1:2 0:3 -1:4', M12 = '0:3 2:2 1:1 0:3 -1:3', M10 = '0:2 2:2 1:1 0:2 -1:3';
// mel melody, bass, ost a repeating pattern, ctr answering line: [instrument, octave, notes, level].
export const THEMES = {
  egypt: { bpm: 94, bar: 16, root: 50, sc: [0, 1, 4, 5, 7, 8, 11], made: 'Reed flute, harp and a metal rattle',
    mel: ['flute', 1, `${M16} 0:3 2:3 4:2 3:3 2:5 4:2 5:2 4:2 3:2 2:4 1:4 2:3 1:3 0:10`], bass: ['bass', -1, '0:6 0:2 4:8 0:6 0:2 3:8'], ost: ['harp', 0, '0:2 4:2 7:2 4:2 1:2 4:2 7:2 4:2'], ctr: ['reed', 0, 'r:8 4:4 5:4 4:12 r:4'], dr: { jingle: 'x...x...x...x.x.', low: 'x.....x...x.....', hi: '....x..x....x..x' } },
  babylon: { bpm: 84, bar: 16, root: 48, sc: [0, 2, 4, 6, 7, 9, 11], made: 'Lyres, a deep horn and frame drums',
    mel: ['lyre', 1, `${M16} 4:3 6:3 5:2 4:3 2:5 3:4 2:4 1:4 2:4 0:3 1:3 0:10`], bass: ['horn', -1, '0:12 4:4 3:12 4:4'], ost: ['lyre', 0, '0:1 2:1 4:1 7:1 4:1 2:1 4:1 7:1 1:1 3:1 5:1 8:1 5:1 3:1 5:1 8:1'], ctr: ['flute', 1, 'r:6 7:4 6:2 4:12 r:8'], dr: { shake: '..x...x...x...x.', low: 'x..x....x..x....', hi: '......x.......xx' } },
  mohenjo: { bpm: 100, bar: 16, root: 52, sc: [0, 2, 4, 7, 9], made: 'Clay bells, a bowed drone and hand drums',
    mel: ['clay', 1, `${M16} 3:2 2:2 3:2 4:2 5:3 4:5 3:3 4:3 2:2 1:3 2:5 1:2 2:2 1:2 0:10`], bass: ['bow', -1, '0:16 0:16'], ost: ['clay', 0, '0:2 3:1 5:1 3:2 0:2 2:2 3:1 5:1 3:2 2:2'], ctr: ['flute', 1, '5:6 4:2 3:8 r:16'], dr: { tick: 'x.x.x.x.x.x.x.x.', low: 'x..x..x...x.x...', hi: '..x..x..xx.x..xx' } },
  rome: { bpm: 104, bar: 16, root: 46, sc: [0, 2, 4, 5, 7, 9, 10], made: 'Brass, marching drums and a pompous amount of confidence',
    mel: ['horn', 1, `${M16} 4:3 4:1 4:4 6:3 5:1 4:4 2:3 3:1 4:4 3:3 1:1 2:4 0:4 4:4 0:8`], bass: ['horn', -1, '0:4 4:4 0:4 4:4'], ost: ['lyre', 0, '0:2 2:2 4:2 2:2 0:2 3:2 4:2 3:2'], ctr: ['horn', 0, 'r:4 4:4 2:8 r:4 5:4 4:8'], dr: { slap: '....x.......x.xx', boom: 'x.......x.......', low: 'x..x..x.x..x..x.' } },
  crete: { bpm: 126, bar: 10, root: 52, sc: [0, 1, 3, 5, 7, 8, 10], made: 'Double reed pipes and a small lyre, five beats to the bar',
    mel: ['reed', 1, `${M10} 0:2 2:2 3:1 4:5 5:2 4:2 3:1 2:2 3:3 1:2 2:2 1:1 0:5`], bass: ['bass', -1, '0:4 4:6 0:4 3:6'], ost: ['lyre', 0, '0:2 4:2 7:1 4:2 2:3'], ctr: ['flute', 1, 'r:5 7:5 6:4 4:6'], dr: { tick: 'x.x.xx.x.x', low: 'x...x.....', hi: '..x...x.xx' } },
  olympia: { bpm: 132, bar: 14, root: 50, sc: [0, 2, 3, 5, 7, 9, 10], made: 'Kithara, pipes and stamping feet, seven beats to the bar',
    mel: ['lyre', 1, `${M14} 2:3 4:2 3:2 2:3 1:4 4:3 5:2 4:2 3:3 2:4 1:3 2:2 1:2 0:7`], bass: ['bass', -1, '0:6 4:4 0:4 3:6 4:4 4:4'], ost: ['lute', 0, '0:2 2:2 4:2 2:2 4:2 3:2 4:2'], ctr: ['reed', 1, 'r:7 4:7 5:6 4:8'], dr: { slap: 'x.....x...x...', boom: 'x.............', hi: '..x.x...x...xx' } },
  petra: { bpm: 112, bar: 10, root: 50, sc: [0, 1, 4, 5, 7, 8, 10], made: 'Desert lute, frame drum and a camel’s walking pace',
    mel: ['lute', 1, `${M10} 3:2 4:2 3:1 2:2 1:3 4:1 5:1 4:1 3:1 2:3 1:3 2:2 1:2 0:6`], bass: ['pad', -1, '0:10 0:10 3:10 0:10'], ost: ['lute', 0, '0:1 0:1 4:1 0:1 3:1 0:1 4:1 0:1 2:1 1:1'], ctr: ['flute', 1, 'r:6 4:4 5:3 4:7'], dr: { jingle: '..x..x..x.', low: 'x..x..x...', hi: '....x...xx' } },
  china: { bpm: 108, bar: 16, root: 50, sc: [0, 2, 4, 7, 9], made: 'Zither, bamboo flute, bronze bells and a very big drum',
    mel: ['flute', 1, `${M16} 3:3 5:3 4:2 3:8 2:2 3:2 5:2 3:2 2:4 1:4 2:3 1:3 0:10`], bass: ['zither', -1, '0:8 3:8 0:8 2:8'], ost: ['zither', 0, '0:1 2:1 3:1 5:1 7:2 5:2 3:1 2:1 3:1 5:1 3:4'], ctr: ['bells', 1, '5:8 3:8 4:8 2:8'], dr: { wood: 'x...x...x...x.x.', boom: 'x.........x.....', low: '......x.....xxxx' } },
  maya: { bpm: 96, bar: 12, root: 48, sc: [0, 3, 5, 7, 10], made: 'Clay ocarina, hollow log drums and rattles',
    mel: ['ocarina', 1, `${M12} 3:3 4:2 3:1 2:6 4:2 3:1 2:2 3:1 1:6 2:3 1:3 0:6`], bass: ['marimba', -1, '0:3 0:3 3:3 2:3'], ost: ['marimba', 0, '0:1 2:1 3:1 5:1 3:1 2:1 0:1 2:1 4:1 5:1 4:1 2:1'], ctr: ['horn', 0, '0:12 r:12 3:12 r:12'], dr: { shake: 'x.xx.xx.xx.x', low: 'x..x.....x..', wood2: '..x..xx.x..x' } },
  inca: { bpm: 104, bar: 16, root: 52, sc: [0, 3, 5, 7, 10], made: 'Panpipes, a small flute and a soft drum',
    mel: ['panpipe', 1, `${M16} 3:3 5:3 4:2 3:3 2:5 4:2 3:2 2:2 3:2 1:4 2:4 1:3 2:3 0:10`], bass: ['lute', -1, '0:4 3:4 0:4 4:4'], ost: ['lute', 0, '0:1 0:1 3:2 5:1 5:1 3:2 1:1 1:1 3:2 4:1 4:1 3:2'], ctr: ['flute', 1, '5:4 6:4 5:8 r:16'], dr: { shake: 'x.xxx.xxx.xxx.xx', boom: 'x.......x..x....', wood2: '....x.......x.x.' } },
  majapahit: { bpm: 88, bar: 16, root: 50, sc: [0, 2.4, 4.8, 7.2, 9.6], made: 'Gamelan: bronze keys, gongs, bamboo flute and hand drums',
    mel: ['saron', 1, `${M16} 0:2 1:2 2:2 4:2 3:4 2:4 4:2 3:2 2:2 1:2 2:4 1:4 2:2 1:2 0:2 1:2 0:8`], bass: ['gong', -2, '0:32 3:16 0:16'], ost: ['saron', 0, '0:1 1:1 0:1 2:1 0:1 1:1 0:1 3:1 2:1 3:1 2:1 4:1 2:1 3:1 2:1 1:1'], ctr: ['flute', 1, 'r:4 5:6 4:2 3:4 4:2 3:2 2:12'], dr: { tick: 'x...x...x...x...', low: 'x..x..x...x..xx.', hi: '..x..x.xx..x...x' } },
  mali: { bpm: 112, bar: 12, root: 53, sc: [0, 2, 4, 5, 7, 9, 11], made: 'Kora, balafon and djembe, twelve quick beats to the bar',
    mel: ['kora', 1, `${M12} 4:2 5:1 4:2 3:1 2:3 1:3 4:1 6:1 5:1 4:1 3:1 2:1 3:3 2:3 1:2 2:1 1:3 0:6`], bass: ['bass', -1, '0:3 4:3 0:3 3:3'], ost: ['balafon', 0, '0:1 4:1 7:1 4:1 2:1 4:1 0:1 3:1 5:1 3:1 5:1 7:1'], ctr: ['kora', 1, '7:1 6:1 4:1 2:9 9:1 7:1 5:1 4:9'], dr: { shake: 'x.xx.xx.xx.x', low: 'x..x..x..x..', slap: '..x..xx.xx.x' } },
  norse: { bpm: 80, bar: 12, root: 45, sc: [0, 2, 3, 5, 7, 8, 10], made: 'Bowed lyre, low drones and drums you feel in your ribs',
    mel: ['bow', 1, `${M12} 4:3 4:1 3:2 2:6 4:2 5:1 6:3 4:6 3:3 1:3 0:6`], bass: ['pad', -1, '0:24 6:12 0:12'], ost: ['lyre', 0, '0:1 4:1 7:1 4:1 0:1 4:1 6:1 4:1 7:1 4:1 6:1 4:1'], ctr: ['horn', 0, 'r:12 4:12 r:12 3:6 4:6'], dr: { shake: '..x..x..x..x', boom: 'x.....x..x..', low: 'x..x..x..xxx' } },
  japan: { bpm: 90, bar: 16, root: 50, sc: [0, 1, 5, 7, 8], made: 'Koto, breathy bamboo flute, wood blocks and big drums',
    mel: ['koto', 1, `${M16} 3:3 4:3 3:2 2:8 5:2 4:2 3:2 4:2 3:4 2:4 1:3 2:3 0:10`], bass: ['koto', -1, '0:8 3:8 0:8 2:8'], ost: ['koto', 0, '0:2 3:1 4:1 3:2 2:2 0:2 3:1 4:1 5:2 3:2'], ctr: ['shaku', 1, 'r:8 5:8 4:10 r:6'], dr: { wood: 'x.....x...x.....', boom: 'x.......x.......', low: '...x..x....x.xxx' } },
  crew: { bpm: 116, bar: 16, root: 45, sc: [0, 3, 5, 6, 7, 10], made: 'The thief’s own theme: plucked bass and finger snaps',
    mel: ['marimba', 1, `${M16} 0:3 2:3 3:1 2:1 1:3 0:5 4:2 5:2 4:2 3:1 2:1 1:4 2:4 1:3 2:3 0:10`], bass: ['bass', 0, '0:4 1:4 2:4 1:2 -1:2'], ost: ['lute', 0, 'r:2 4:2 r:2 5:2 r:2 4:2 r:2 3:2'], ctr: ['reed', 0, 'r:10 4:2 3:2 2:2 0:6 r:10'], dr: { snap: '....x.......x...', tick: 'x.x.x.xxx.x.x.xx', low: 'x.....x...x.....' } },
};

const parse = (s) => { let t = 0; const ev = s.trim().split(/\s+/).map((q) => { const [d, l] = q.split(':'); const e = { at: t, len: +l, deg: d === 'r' ? null : +d }; t += +l; return e; }); return { ev, len: t }; };
export const score = (id) => { const T = THEMES[id]; return Object.fromEntries(['mel', 'bass', 'ost', 'ctr'].map((k) => [k, parse(T[k][2])])); };

// Evens out loudness between themes (measured on offline renders).
const LEVEL = { egypt: 0.85, babylon: 1.2, mohenjo: 1.05, rome: 1.2, crete: 1.1, olympia: 1.3, petra: 0.95, china: 0.8, maya: 0.68, inca: 0.85, majapahit: 0.75, mali: 1.15, japan: 1.2, crew: 1.1 };

export class Band {
  constructor(ctx) {
    this.ctx = ctx; this.master = ctx.createGain(); this.master.gain.value = 0.5;
    const c = ctx.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; this.master.connect(c); c.connect(ctx.destination);
    const n = Math.floor(ctx.sampleRate * 1.7), b = ctx.createBuffer(2, n, ctx.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = rnd() * Math.pow(1 - i / n, 3.2); } this.hall = b;
    this.layers = 6;
  }
  // Every song gets its own output and its own echo, so stopping it silences all of it before the next one starts.
  start(id, layers) {
    const c = this.ctx, gap = this.out ? 0.3 : 0.08; this.stop(); this.id = id; this.T = THEMES[id]; this.S = score(id); this.layers = layers ?? this.layers; this.step = 0; this.next = c.currentTime + gap; this.dt = 60 / this.T.bpm / 4;
    this.out = c.createGain(); this.out.connect(this.master); this.bus = c.createGain(); this.bus.gain.value = LEVEL[id] ?? 1; this.bus.connect(this.out); const s = c.createGain(), rev = c.createConvolver(), w = c.createGain(); s.gain.value = 0.5; w.gain.value = 0.34; rev.buffer = this.hall; this.bus.connect(s); s.connect(rev); rev.connect(w); w.connect(this.out);
    if (typeof setInterval !== 'undefined' && !this.offline) { this.pump(); this.timer = setInterval(() => this.pump(), 60); }
  }
  cut(g) { const t = this.ctx.currentTime; g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0, t + 0.12); if (!this.offline) setTimeout(() => g.disconnect(), 250); }
  stop() { clearInterval(this.timer); this.timer = null; if (this.out) this.cut(this.out); if (this.fxb) this.cut(this.fxb); this.out = this.bus = this.fxb = this.id = null; }
  pump(until = this.ctx.currentTime + 0.22) { if (this.next < this.ctx.currentTime - 0.5) this.next = this.ctx.currentTime + 0.05; while (this.next < until) { this.play(this.step, this.next); this.step++; this.next += this.dt; } }
  play(step, t) {
    const T = this.T, L = this.layers, dn = Object.keys(T.dr);
    // 1 tune, 2 pulse, 3 bass, 4 pattern, 5 answering tune, 6 full drums
    const line = (k, vel) => { const { ev, len } = this.S[k], p = step % len; for (const e of ev) if (e.at === p && e.deg !== null) this.note(T[k][0], this.freq(e.deg, T[k][1]), t, e.len * this.dt, vel); };
    line('mel', LUTES[T.mel[0]] ? 0.72 : 0.46); if (L > 2) line('bass', 0.42); if (L > 3) line('ost', 0.2); if (L > 4) line('ctr', 0.26);
    dn.forEach((d, i) => { if (L >= [2, 3, 6][i] && T.dr[d][step % T.bar] === 'x') this.shot(this.drum(d), t, [0.13, 0.42, 0.22][i] * (step % 4 ? 0.8 : 1)); });
  }
  freq(deg, oct) { const { sc, root } = this.T, n = sc.length, o = Math.floor(deg / n); return 440 * Math.pow(2, (root + 12 + sc[deg - o * n] + 12 * (o + oct) - 69) / 12); }
  drum(d) { return hit(this.ctx, d, ...DRUMS[d]); }
  shot(buf, t, vel, rate = 1) { const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vel; s.connect(g); g.connect(this.bus); s.start(t); s.onended = () => g.disconnect(); }
  note(inst, f, t, dur, vel) {
    const c = this.ctx;
    if (LUTES[inst]) { const [d, s] = LUTES[inst], N = Math.round(c.sampleRate / f), real = c.sampleRate / (N - 0.35 - d * 0.13); return this.shot(pluck(c, f, d, s), t, vel * 1.15, f / real); }
    if (BARS[inst]) return this.shot(struck(c, inst, f, BARS[inst], inst === 'gong' ? 4 : inst === 'saron' || inst === 'bells' ? 2 : 0.9, 0.3), t, vel * (inst === 'gong' ? 1.1 : 0.85));
    const [type, breath, vib, cut] = WINDS[inst], o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(), hold = Math.max(0.09, dur * 0.94), at = inst === 'pad' || inst === 'bow' ? 0.12 : 0.045;
    o.type = type; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = Math.max(cut, f * 1.6); const lv = vel * (type === 'sawtooth' ? 0.42 : 0.62);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lv, t + at); g.gain.setValueAtTime(lv, Math.max(t + at, t + hold - 0.05)); g.gain.linearRampToValueAtTime(0, t + hold + 0.08);
    o.connect(lp); lp.connect(g); g.connect(this.bus); const end = t + hold + 0.1, all = [o];
    if (vib && hold > 0.25) { const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = vib; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.008, t + 0.3); v.connect(vg); vg.connect(o.frequency); all.push(v); }
    if (breath > 0.05) { const n = c.createBufferSource(), ng = c.createGain(), bp = c.createBiquadFilter(); n.buffer = buffer(c, 'noise', 1, (d) => { for (let i = 0; i < d.length; i++) d[i] = rnd(); }); n.loop = true; bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 1.2; ng.gain.value = breath * 0.5; n.connect(bp); bp.connect(ng); ng.connect(g); all.push(n); }
    all.forEach((q) => { q.start(t); q.stop(end); }); o.onended = () => g.disconnect();
  }
  // Short sounds for things that happen in the game.
  fx(name) {
    const c = this.ctx, t = c.currentTime + 0.005, was = this.bus; if (!this.fxb) { this.fxb = c.createGain(); this.fxb.gain.value = 1; this.fxb.connect(this.master); } this.bus = this.fxb;
    const T = this.T; this.T = THEMES.egypt; const n = (i, d, o, at, len = 0.12, v = 0.5) => this.note(i, this.freq(d, o), t + at, len, v);
    if (name === 'dig') { this.shot(this.drum('slap'), t, 0.35, 0.6); this.shot(this.drum('low'), t + 0.03, 0.4, 0.8); }
    if (name === 'slam') { this.shot(this.drum('boom'), t, 0.9); this.shot(this.drum('slap'), t, 0.4, 0.5); }
    if (name === 'hop') { n('marimba', 4, 0, 0, 0.1, 0.32); n('marimba', 7, 0, 0.06, 0.1, 0.32); }
    if (name === 'fill') this.shot(this.drum('shake'), t, 0.25, 0.5);
    if (name === 'gold') { n('bells', 7, 1, 0); n('bells', 9, 1, 0.07); n('bells', 11, 1, 0.14); }
    if (name === 'trap') { n('marimba', 4, 0, 0); n('marimba', 2, 0, 0.08); n('marimba', 0, 0, 0.16); }
    if (name === 'gate') { this.shot(this.drum('wood'), t, 0.4); this.shot(this.drum('wood2'), t + 0.09, 0.4); }
    if (name === 'cage') for (let i = 0; i < 4; i++) n('reed', i % 2 ? 4 : 5, 1, i * 0.13, 0.12, 0.3);
    if (name === 'lose') { n('horn', 4, 0, 0, 0.16, 0.5); n('horn', 3, 0, 0.18, 0.16, 0.5); n('horn', 0, 0, 0.36, 0.5, 0.5); }
    if (name === 'win') [0, 2, 4, 7, 9].forEach((d, i) => n('harp', d, 1, i * 0.08, 0.3, 0.6));
    if (name === 'clock') for (let i = 0; i < 10; i++) this.shot(struck(c, 'ring', i % 2 ? 2093 : 2349, [[1, 1, 0.09], [2.7, 0.5, 0.05]], 0.2), t + i * 0.045, 0.2);
    this.bus = was; this.T = T;
  }
  // The alarm clock, for jumping back in time.
  ring() { const c = this.ctx, bus = this.bus; if (!bus) return; for (let i = 0; i < 9; i++) this.shot(struck(c, 'ring', i % 2 ? 2093 : 2349, [[1, 1, 0.09], [2.7, 0.5, 0.05]], 0.2), c.currentTime + i * 0.045, 0.16); }
}
