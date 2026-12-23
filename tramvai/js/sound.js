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
  play(buf) { // → { now(): скільки секунд пісні вже прозвучало, stop() }
    if (!this.ready()) return null; const x = this.ctx, s = x.createBufferSource(), g = x.createGain(), t0 = x.currentTime + .06;
    s.buffer = buf; g.gain.value = 1.15; s.connect(g); g.connect(this.out); s.start(t0);
    return { now: () => x.currentTime - t0, stop: () => { g.gain.setTargetAtTime(0, x.currentTime, .05); s.stop(x.currentTime + .3); } };
  },
  voice(n) {
    ({
      tram: () => { for (const d of [0, .17]) [1180, 3260, 6370].forEach((f, k) => this.tone('sine', f, f, 1 / (k + 1), .16 / (k + 1), d, .003)); },
      ruta: () => [0, .12, .22].forEach((d, i) => this.tone('sine', 700 + i * 160, 1000 + i * 90, .08, .11, d)),
      zhora: () => [0, .13, .27].forEach((d, i) => this.tone('sawtooth', 200 - i * 22, 150, .12, .13, d, .02, 800)),
      crab: () => [0, .09, .2, .29].forEach((d, i) => { this.hiss(1900, 900, .035, .32, 4, d); this.tone('square', 240 - i * 20, 160, .05, .05, d, .005, 900); }),
      gull: () => [0, .2, .38].forEach((d, i) => this.tone('sawtooth', 900 - i * 60, 640, .15, .07, d, .02, 2400)),
      zoya: () => { this.tone('sawtooth', 105, 72, .5, .24, 0, .06, 520); for (let i = 0; i < 4; i++) this.hiss(4200, 3600, .02, .16, 6, .1 + i * .13); },
      frog: () => { for (let i = 0; i < 5; i++) this.tone('sawtooth', 190 + i * 14, 240 + i * 14, .025, .13, i * .028, .004, 1300); },
      flamingo: () => [0, .16].forEach(d => this.tone('square', 420, 300, .11, .05, d, .01, 1500)),
      gears: () => { this.hiss(3200, 1500, .5, .14); this.tone('sine', 990, 990, .5, .08, .5); },
      ball: () => [72, 76, 79, 84].forEach((m, i) => { const f = 440 * 2 ** ((m - 69) / 12); this.tone('triangle', f, f, .5, .1, i * .07); }),
    }[n] || (() => this.boing()))();
  },
};
