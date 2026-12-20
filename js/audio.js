// Everything is synthesised; there are no sound files.
let ctx, master, music, filter, next = 0, beat = 0;
export const audio = {
  muted: false, hush: false, still: false, level: 0, outside: true, edge: false, quiet: false, boss: 0,
  start() {
    if (ctx) { ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 300;
    music = ctx.createGain(); music.gain.value = 0.34; music.connect(filter); filter.connect(master); next = ctx.currentTime + 0.1;
  },
  mute(v) { this.muted = v; if (master) master.gain.value = v ? 0 : 0.5; },
  tone(freq, len = 0.12, type = 'sine', vol = 0.2, to = freq, at = 0, out = master) {
    if (!ctx || this.still) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = (at || ctx.currentTime);
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
  },
  noise(len = 0.08, freq = 1500, vol = 0.2, at = 0, out = master) {
    if (!ctx || this.still) return; const n = Math.ceil(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(out); s.start(at || ctx.currentTime);
  },
  chomp() { this.noise(0.07, 900 + Math.random() * 500, 0.4); this.noise(0.05, 2600, 0.14); },
  suck() { this.noise(0.16, 500 + Math.random() * 250, 0.3); }, rumble() { this.tone(52, 1.4, 'sine', 0.8, 30); this.noise(1.2, 160, 0.6); [0, 0.13, 0.31, 0.4, 0.62].forEach(d => ctx && this.tone(2400 + d * 900, 0.07, 'triangle', 0.06, 2300, ctx.currentTime + 0.2 + d)); },
  no() { [0, 0.11].forEach(d => ctx && this.tone(196, 0.09, 'square', 0.13, 175, ctx.currentTime + d)); },
  gulp() { this.tone(170, 0.13, 'sine', 0.2, 85); }, sip() { this.tone(300, 0.16, 'sine', 0.12, 520); }, pick() { this.noise(0.04, 3200, 0.1); },
  caw() { [0, 0.28].forEach(d => ctx && this.tone(1150, 0.24, 'sawtooth', 0.09, 620, ctx.currentTime + d)); },
  ding() { this.tone(880, 0.25, 'triangle', 0.18); }, bad() { this.tone(170, 0.5, 'sawtooth', 0.14, 70); },
  good() { [523, 659, 784].forEach((f, i) => ctx && this.tone(f, 0.22, 'triangle', 0.16, f, ctx.currentTime + i * 0.09)); },
  fanfare() { [392, 523, 659, 784, 1047].forEach((f, i) => ctx && this.tone(f, 0.35, 'square', 0.09, f, ctx.currentTime + i * 0.11)); },
  rip() { this.noise(0.2, 750, 0.5); this.noise(0.11, 2400, 0.28); this.tone(190, 0.12, 'sawtooth', 0.1, 60); },
  squeak(n = 10) { if (!ctx) return; for (let i = 0; i < Math.min(8, Math.ceil(n / 3.5)); i++) this.tone(1150 + (i * 5 % 4) * 190, 0.08, 'triangle', 0.16, 900 + (i * 7 % 3) * 260, ctx.currentTime + i * 0.1); },
  // It talks. One thump per syllable, more or less.
  boom(n = 12) { if (!ctx) return; for (let i = 0; i < Math.min(9, Math.ceil(n / 4)); i++) { const at = ctx.currentTime + i * 0.17, f = 46 + (i * 5 % 4) * 6; this.tone(f * 1.5, 0.2, 'sawtooth', 0.5, f, at); this.tone(f, 0.22, 'sine', 0.8, f * 0.7, at); this.noise(0.14, 180, 0.5, at); } },
  // The fight: faster, lower, and nobody is dancing. The last step is the same thing three semitones up, with a tune.
  fight() {
    const step = 60 / 152 / 4, b = beat++ % 64, q = b % 16, bar = Math.floor(b / 16), up = this.boss > 2 ? 3.2 : this.boss > 1 ? 1.189 : 1, root = [41.2, 41.2, 49, 46.2][bar] * up, T = (f, l, t, v, to) => this.tone(f, l, t, v, to ?? f, next, music), N = (l, f, v) => this.noise(l, f, v, next, music);
    if ([0, 4, 8, 12, 14].includes(q) || bar === 3 && q === 10) T(150, 0.16, 'sine', 1, 40); if (q === 4 || q === 12 || bar === 3 && q > 12) { N(0.13, 1900, 0.6); T(210, 0.08, 'triangle', 0.3, 130); } N(0.03, 8200, q % 4 === 2 ? 0.2 : 0.08);
    if (q % 4 !== 1) T(root * (q === 6 || q === 14 ? 2 : 1), 0.11, 'sawtooth', 0.34); if (q % 4 === 0) T(root / 1, 0.2, 'sine', 0.35);
    if ([0, 3, 6, 11].includes(q)) for (const m of [4, 4.76, 6]) T(root * m, 0.1, 'sawtooth', 0.055);
    const riff = [12, null, 12, 15, null, 12, 10, null, 12, null, 18, 17, null, 15, 12, 10][q]; if (riff !== null && (bar % 2 || this.boss > 1)) T(82.4 * up * 2 ** ((riff + 12) / 12), 0.12, 'square', 0.07); if (this.boss > 1 && q % 2 === 0) T(root * [8, 9.51, 12, 16][q / 2 % 4], 0.09, 'triangle', 0.12);
    next += step;
  },
  // A choir, more or less: a chord that swells, a harp running up under it, and bells. The short one is only the top of it.
  angels(short) {
    if (!ctx || this.still) return; const t0 = ctx.currentTime, long = short ? 1.5 : 5.2, peak = short ? 0.12 : 1.9, bus = ctx.createGain(); bus.gain.setValueAtTime(0.0001, t0); bus.gain.linearRampToValueAtTime(0.5, t0 + peak); bus.gain.setValueAtTime(0.5, t0 + long * 0.6); bus.gain.linearRampToValueAtTime(0.0001, t0 + long); bus.connect(master);
    const vowel = [[620, 5, 1], [1080, 7, 0.6], [2700, 9, 0.22]].map(([f, q, v]) => { const b = ctx.createBiquadFilter(), g = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = v; b.connect(g).connect(bus); return b; });
    for (const [f, at] of [[146.8, 0], [220, 0], [293.7, 0.2], [370, 0.5], [440, 0.8], [587.3, 1.2], [659.3, 1.5], [740, 1.7]]) for (const d of [-6, 5]) { const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), a = t0 + (short ? 0 : at); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; l.frequency.value = 4.7 + d * 0.06; lg.gain.value = 7; l.connect(lg).connect(o.detune); g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(0.16, a + (short ? 0.1 : 0.5)); o.connect(g); for (const v of vowel) g.connect(v); for (const q of [o, l]) { q.start(a); q.stop(t0 + long + 0.05); } }
    const harp = [293.7, 370, 440, 587.3, 740, 880, 1174.7, 1480, 1760, 2349.3]; harp.forEach((f, i) => this.tone(f, 0.9, 'triangle', 0.09, f, t0 + (short ? 0 : 1) + i * 0.09));
    for (const [f, v] of [[1174.7, 0.16], [1480, 0.12], [1760, 0.12], [2349.3, 0.09], [3520, 0.05]]) this.tone(f, 2.6, 'sine', v, f, t0 + peak + 0.05); if (!short) { this.tone(73.4, 2.4, 'sine', 0.5, 73.4, t0 + peak); this.noise(1.6, 6500, 0.12, t0 + peak); }
  },
  horn() { this.tone(330, 0.9, 'sawtooth', 0.25, 320); this.tone(415, 0.9, 'sawtooth', 0.2, 400); }, thud() { this.tone(90, 0.5, 'sine', 0.9, 28); this.noise(0.4, 300, 0.7); },
  update() {
    if (!ctx || ctx.state !== 'running') return;
    const cut = this.boss ? 6500 : this.outside ? 260 : 900 + this.level * 45; filter.frequency.setTargetAtTime(cut, ctx.currentTime, 0.25);
    music.gain.setTargetAtTime(this.hush ? 0.0001 : this.quiet ? 0.08 : this.boss ? 0.42 : 0.34, ctx.currentTime, 0.2);
    const step = 60 / 118 / 2; if (next < ctx.currentTime - 1) next = ctx.currentTime;
    while (next < ctx.currentTime + 0.15) {
      if (this.boss) { this.fight(); continue; }
      const b = beat++ % 32, bar = Math.floor(b / 8), root = [55, 55, 65.4, 49][bar];
      if (b % 2 === 0) this.tone(120, 0.2, 'sine', 0.9, 38, next, music);
      else this.noise(0.04, 7000, 0.12, next, music);
      if (b % 8 !== 0) this.tone(root * (b % 3 === 0 ? 2 : 1), 0.19, 'sawtooth', 0.2, root, next, music);
      if (b % 8 === 4) this.noise(0.12, 1800, 0.35, next, music);
      if ([0, 3, 6].includes(b % 8)) [4, 4.76, 6].forEach(m => this.tone(root * m, 0.16, 'square', 0.035, root * m, next, music));
      if (this.edge && !this.hush && b % 2 === 0) { this.tone(58, 0.14, 'sine', 0.55, 44, next); }
      next += step;
    }
  },
};
