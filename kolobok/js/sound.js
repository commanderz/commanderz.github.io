/* Звуки: усе синтезується на місці, без аудіофайлів. */
'use strict';

const Sound = {
  ctx: null, on: true, out: null,
  wake() {
    if (!this.on) return null;
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.out = this.ctx.createGain(); this.out.gain.value = .7;
        const comp = this.ctx.createDynamicsCompressor(); this.out.connect(comp); comp.connect(this.ctx.destination);
        const n = this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = n.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    } catch { this.on = false; return null; }
  },
  ready() { return this.on && this.ctx && this.ctx.state === 'running'; },
  toggle() { this.on = !this.on; if (this.out) this.out.gain.value = this.on ? .7 : 0; if (this.on) this.wake(); return this.on; },
  env(g, t, a, peak, d) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); },
  hiss(f0, f1, dur, vol, q = .8, when = 0) {
    if (!this.ready()) return; const x = this.ctx, t = x.currentTime + when, s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain();
    s.buffer = this.noise; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    this.env(g, t, dur * .35, vol, dur * .65); s.connect(f); f.connect(g); g.connect(this.out); s.start(t, Math.random() * .5); s.stop(t + dur + .1);
  },
  tone(type, f0, f1, dur, vol, when = 0, a = .01, lp = 0) {
    if (!this.ready()) return; const x = this.ctx, t = x.currentTime + when, o = x.createOscillator(), g = x.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + a + dur); this.env(g, t, a, vol, dur);
    if (lp) { const f = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(this.out); o.start(t); o.stop(t + a + dur + .1);
  },
  page() { this.hiss(700, 2600, .75, .16); this.hiss(2400, 5200, .4, .05, 1.4, .18); },
  land() { this.hiss(420, 120, .2, .3); this.tone('sine', 110, 52, .16, .28); },
  pop(i = 0) { this.hiss(1500 + i * 180, 3400, .07, .11, 2, i * .045); this.tone('triangle', 300 + i * 55, 480 + i * 70, .06, .05, i * .045); },
  boing() { this.tone('triangle', 260, 620, .2, .17); },
  pluck(midi, when, len = .45, vol = .2) {
    const f = 440 * 2 ** ((midi - 69) / 12); this.tone('triangle', f, f, len, vol, when, .006); this.tone('sine', f * 2, f * 2, len * .6, vol * .3, when, .004); this.tone('square', f * 3, f * 3, .05, vol * .05, when, .002, 3000);
  },
  voice(n) {
    ({
      did: () => [0, .14, .3].forEach((d, i) => this.tone('sawtooth', 150 - i * 12, 120, .13, .13, d, .02, 700)),
      baba: () => [0, .13, .26, .4].forEach((d, i) => this.tone('sawtooth', 300 + (i % 2) * 60, 270, .11, .09, d, .02, 1100)),
      cat: () => { this.tone('sawtooth', 520, 760, .2, .08, 0, .05, 1700); this.tone('sawtooth', 760, 430, .32, .08, .2, .02, 1500); },
      hen: () => [0, .16, .32].forEach((d, i) => this.tone('square', 480, i === 2 ? 900 : 560, .09, .05, d, .01, 1800)),
      hare: () => [0, .12, .24].forEach((d, i) => this.tone('sine', 900 + i * 180, 1300 + i * 120, .08, .12, d)),
      wolf: () => { this.tone('triangle', 230, 470, .5, .17, 0, .15, 1400); this.tone('triangle', 470, 250, .9, .17, .6, .05, 1400); },
      bear: () => { this.tone('sawtooth', 95, 58, .7, .32, 0, .08, 420); this.hiss(180, 120, .7, .14); },
      fox: () => { this.hiss(900, 300, .12, .3); this.tone('square', 260, 90, .14, .13, .03, .01, 900); },
      owl: () => { this.tone('sine', 390, 350, .2, .18, 0, .04); this.tone('sine', 370, 310, .42, .18, .36, .05); },
      hive: () => this.tone('sawtooth', 190, 235, .8, .08, 0, .2, 900),
      stork: () => { for (let i = 0; i < 9; i++) this.hiss(1900, 1500, .035, .22, 5, i * .07); },
      mill: () => { this.tone('sawtooth', 210, 330, .35, .06, 0, .1, 900); this.tone('sawtooth', 300, 190, .4, .06, .45, .1, 900); },
    }[n] || (() => this.boing()))();
  },
};

/* Мелодія пісеньки: по ноті на кожен склад */
const TUNE = [
  [69, 69, 71, 72, 71, 69, 67, 64, 67, 69], [69, 69, 71, 72, 74, 72, 71, 69, 71, 72],
  [72, 72, 74, 72, 76, 76, 74, 72, 71, 72], [76, 74, 72, 71, 72, 69, 71, 69, 71, 69],
];
function songPlan(lines) { // → [{t, midi, len, line}]
  const out = []; let t = .15; const B = .235;
  lines.forEach((ln, i) => {
    const n = (ln.match(/[аеєиіїоуюя]/gi) || []).length, last = i === lines.length - 1, row = TUNE[last ? 3 : i % 3];
    for (let j = 0; j < n; j++) { const end = j === n - 1, len = end ? 2 : 1; out.push({ t, midi: end && last ? 69 : row[j % row.length], len: len * B * 1.5, line: i }); t += len * B; }
    t += B * .5;
  });
  out.total = t; return out;
}
