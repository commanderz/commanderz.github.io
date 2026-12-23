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
      gayka: () => { this.tone('sawtooth', 560, 820, .16, .07, 0, .04, 1900); this.tone('sawtooth', 820, 500, .22, .07, .18, .02, 1700); },
      botsman: () => { this.tone('sawtooth', 300, 430, .2, .12, 0, .05, 1300); this.tone('sawtooth', 430, 220, .4, .12, .22, .02, 1100); },
      byte: () => { this.tone('sawtooth', 820, 1150, .12, .06, 0, .03, 2600); [0, 1, 2].forEach(i => this.tone('square', 1400 + i * 300, 1400 + i * 300, .04, .03, .2 + i * .06, .003)); },
      eagle: () => { this.tone('sawtooth', 1500, 1050, .3, .06, 0, .02, 3000); this.tone('sawtooth', 1350, 800, .45, .06, .3, .02, 2800); },
      mole: () => [0, .16, .3, .42].forEach((d, i) => this.tone('sawtooth', 130 + (i % 2) * 40, 100, .12, .15, d, .02, 700)),
      guard: () => { this.hiss(300, 160, .5, .2); this.hiss(900, 1500, .35, .06, 2, .55); },
      truck: () => { this.tone('square', 330, 330, .22, .08, 0, .01, 1200); this.tone('square', 277, 277, .3, .08, 0, .01, 1200); },
      boat: () => [0, .1, .22].forEach((d, i) => this.tone('sine', 240 + i * 110, 480 + i * 140, .09, .16, d)),
      goby: () => [0, .14, .24].forEach((d, i) => this.tone('sine', 420 - i * 60, 700, .07, .12, d)),
      phone: () => { for (const d of [0, .32]) for (let i = 0; i < 6; i++) this.tone('sine', i % 2 ? 1320 : 1100, i % 2 ? 1320 : 1100, .03, .1, d + i * .04, .003); },
      arch: () => { this.hiss(500, 90, 1.1, .45); this.tone('sawtooth', 120, 38, 1, .3, 0, .02, 420); this.hiss(1800, 500, .8, .2, 1, .55); },
      gears: () => { this.hiss(900, 2600, .5, .12, 4); this.tone('sawtooth', 140, 320, .5, .06, 0, .05, 1200); },
      ball: () => { this.hiss(1400, 420, .45, .22); this.tone('sine', 620, 190, .4, .14); },
    }[n] || (() => this.boing()))();
  },
};
