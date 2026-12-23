/* Музика книжки. Усе синтезується: струни — модель Карплуса–Стронга, вокал — пилка
   крізь форманти голосних просто з тексту пісні. Мелодії власні.
     sneak — свінг навшпиньки: контрабас, клацання пальцями, вібрафон, гітара;
     waltz — колискова: музична скринька, арфа, м'який бас. */
'use strict';

const Tunes = (() => {
  const SR = 44100, TAU2 = Math.PI * 2, clamp01 = v => Math.min(1, Math.max(0, v)), hz = m => 440 * 2 ** ((m - 69) / 12);
  const STYLE = {
    sneak: { bpm: 118, beats: 4, intro: 2, outro: 2, swing: .64, shift: 1.2, rasp: .22, last: 7.2,
      voice: [[62, 62, 65, 62, 68, 67, 65], [62, 65, 67, 68, 67, 65, 62], [69, 69, 72, 69, 67, 68, 67], [74, 72, 69, 68, 67, 65, 62]], fin: [65, 62, 69, 74] },
    waltz: { bpm: 96, beats: 3, intro: 2, outro: 2, swing: .5, shift: .94, rasp: 0, last: 5.4,
      voice: [[67, 67, 71, 74, 74, 71, 69], [69, 69, 72, 76, 74, 72, 71], [71, 71, 74, 79, 78, 76, 74], [76, 74, 72, 71, 69, 66, 67]], fin: [69, 71, 74, 67] },
  };
  const FORM = { а: [860, 1380, 2900], е: [600, 1980, 2800], и: [470, 1750, 2700], і: [340, 2450, 3300], о: [560, 980, 2750], у: [380, 800, 2600] };
  const VOW = { а: 'а', я: 'йа', е: 'е', є: 'йе', и: 'и', і: 'і', ї: 'йі', о: 'о', у: 'у', ю: 'йу' };
  /* рядок → склади: голосна та приголосна перед нею */
  function syllables(line) {
    const out = []; let on = '';
    for (const ch of line.toLowerCase()) { if (VOW[ch]) { const v = VOW[ch]; out.push({ v: v.at(-1), glide: v.length > 1 || on.endsWith('й'), on }); on = ''; } else if (/[а-яґ]/.test(ch)) on += ch; }
    if (out.length) out.at(-1).coda = on.at(-1);
    return out;
  }
  function plan(lines, style) {
    const S = STYLE[style], q = 60 / S.bpm, bar = S.beats * q, at = e => (Math.floor(e / 2) + (e % 2 ? S.swing : 0)) * q;   // e — вісімка
    const notes = [], end8 = S.beats * 4;
    lines.forEach((ln, i) => {
      const syl = syllables(ln), n = syl.length, row = i === lines.length - 1 ? 3 : i % 3, t0 = (S.intro + i * 2) * bar;
      syl.forEach((s, j) => { const fin = j === n - 1, e = fin ? Math.max(n - 1, Math.ceil((n - 1) / 2) * 2) : j, t = t0 + at(e); notes.push({ ...s, t, len: fin ? t0 + at(end8 - 2.0) - t : (at(e + 1) - at(e)) * .94, midi: fin ? S.fin[row] : S.voice[row][j % 7], line: i, fin }); });
    });
    const bars = S.intro + lines.length * 2 + S.outro;
    return { style, S, q, bar, at, notes, bars, lines: lines.length, beat: q, shouts: style === 'sneak' ? [2 * bar - q, (bars - 1) * bar + 3 * q] : [], end: bars * bar, total: bars * bar + 2.4 };
  }

  const nap = () => new Promise(r => setTimeout(r, 0));   // щоб книжка не завмирала, поки складається пісня
  const cache = {};
  function string(f, dur, bright, damp, sd) { // щипок струни
    const key = [f | 0, dur, bright, sd].join(); if (cache[key]) return cache[key];
    const n = SR * dur | 0, y = new Float32Array(n), P = SR / f - .5, L = Math.floor(P), fr = P - L; let s = sd * 7919 + 1, lp = 0;
    const r = () => (s = s * 16807 % 2147483647) / 1073741823.5 - 1;
    for (let i = 0; i <= L + 1 && i < n; i++) { lp += (r() - lp) * bright; y[i] = lp; }
    for (let i = L + 2; i < n; i++) { const a = y[i - L] * (1 - fr) + y[i - L - 1] * fr, b = y[i - L - 1] * (1 - fr) + (i - L - 2 >= 0 ? y[i - L - 2] : 0) * fr; y[i] = damp * .5 * (a + b); }
    let pk = 0; for (const v of y) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < n; i++) y[i] /= pk;
    return cache[key] = y;
  }
  const curve = k => { const c = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1; c[i] = Math.tanh(k * (x + .08)) - Math.tanh(k * .08); } return c; };

  async function render(lines, style, only) {
    const pl = plan(lines, style), { S, q, bar, at } = pl, x = new OfflineAudioContext(2, Math.ceil(pl.total * SR), SR), len = Math.ceil(pl.total * SR);
    const N = (type, o = {}) => { const f = x.createBiquadFilter(); f.type = type; for (const k in o) f[k].value = o[k]; return f; };
    const gain = v => { const g = x.createGain(); g.gain.value = v; return g; }, chain = (...a) => { a.reduce((p, r) => (p.connect(r), r)); return a[0]; };
    const shape = k => { const w = x.createWaveShaper(); w.curve = curve(k); return w; }, pan = v => { const p = x.createStereoPanner(); p.pan.value = v; return p; };
    const master = x.createDynamicsCompressor(); master.threshold.value = -16; master.ratio.value = 3; master.connect(x.destination);
    const on = n => !only || only === n, bus = (n, v) => { const g = gain(on(n) ? v : 0); g.connect(master); return g; };
    const hallLen = style === 'waltz' ? 1.5 : .7, ir = x.createBuffer(1, SR * hallLen, SR), id = ir.getChannelData(0); for (let i = 0; i < id.length; i++) id[i] = (Math.random() * 2 - 1) * Math.exp(-i / SR * 4.6 / hallLen);
    const hall = x.createConvolver(); hall.buffer = ir; hall.connect(N('lowpass', { frequency: 5200 })).connect(master); const wet = (n, v) => { const g = gain(on(n) ? v : 0); g.connect(hall); return g; };
    const tracks = {}, track = n => tracks[n] || (tracks[n] = new Float32Array(len)), rn = () => Math.random() * 2 - 1, make = (d, fn) => Float32Array.from({ length: d * SR | 0 }, (_, i) => fn(i / SR));
    const add = (n, y, t, v) => { const d = track(n), o = Math.max(0, t) * SR | 0; for (let i = 0; i < y.length && o + i < len; i++) d[o + i] += y[i] * v; };
    const pluck = (n, m, t, L, v, sd = 1, bright = .5, damp = .997, bend) => { const y = string(hz(m), 3, bright, damp, sd), d = track(n), o = t * SR | 0, N0 = L * SR | 0, fade = .05 * SR; let k0 = 0; for (let i = 0; i < N0 + fade && o + i < len; i++) { const k = k0 | 0; if (k + 1 >= y.length) break; d[o + i] += (y[k] + (y[k + 1] - y[k]) * (k0 - k)) * v * (i > N0 ? 1 - (i - N0) / fade : 1); k0 += bend ? bend(i / SR) : 1; } };
    const tone = {}, bell = (m, kind) => tone[kind + m] || (tone[kind + m] = kind === 'vibe'
      ? make(1.9, t => (Math.sin(TAU2 * hz(m) * t) * Math.exp(-t * 2.4) + .28 * Math.sin(TAU2 * hz(m) * 4 * t) * Math.exp(-t * 9)) * (1 + .22 * Math.sin(TAU2 * 5.4 * t)) * Math.min(1, t * 400))
      : make(1.6, t => (Math.sin(TAU2 * hz(m) * t) * Math.exp(-t * 3.2) + .34 * Math.sin(TAU2 * hz(m) * 3.01 * t) * Math.exp(-t * 7) + .16 * Math.sin(TAU2 * hz(m) * 6.8 * t) * Math.exp(-t * 16)) * Math.min(1, t * 900)));
    const T = .02;

    if (style === 'sneak') {
      let a = 0, b = 0, l = 0;
      const snap = make(.09, t => { const n = rn(); a += (n - a) * .5; b += (a - b) * .16; return (a - b) * Math.exp(-t * 70) * 1.6 + Math.sin(TAU2 * 1750 * t) * Math.exp(-t * 110) * .5; }), brush = make(.16, t => { const n = rn(); l += (n - l) * .6; return (n - l) * Math.sin(Math.PI * Math.min(1, t / .16)) ** 2; }), tick = make(.05, t => { const n = rn(); l += (n - l) * .5; return (n - l) * Math.exp(-t * 90); });
      const WALK = [[38, 41, 43, 44], [45, 44, 43, 41], [43, 46, 48, 49], [45, 43, 40, 37]], CH = [[62, 65, 69, 71], [62, 65, 69, 71], [65, 67, 70, 74], [61, 64, 67, 70]];
      for (let i = 0; i < pl.bars; i++) {
        await nap(); const t0 = T + i * bar, last = i === pl.bars - 1, v = i < S.intro ? 0 : (i - S.intro) % 8, h = i < S.intro || last ? 0 : [0, 1, 2, 1, 0, 1, 2, 3][v];
        if (last) { [38, 41, 44].forEach((m, k) => pluck('bass', m, t0 + k * q * .5, q * .45, 1, 3, .32, .996)); pluck('bass', 38, pl.end + T, 2.2, 1, 3, .32, .998); [62, 65, 69, 73, 76].forEach((m, k) => add('vibe', bell(m, 'vibe'), pl.end + T + k * .05, .32)); add('perc', snap, t0 + q * 1.5, 1); break; }
        WALK[h].forEach((m, k) => { pluck('bass', m, t0 + k * q, q * .82, 1, 3, .32, .996); if (k === 3) pluck('bass', m, t0 + (k + S.swing) * q, q * .25, .5, 3, .32, .994); });
        add('perc', snap, t0 + q, 1); add('perc', snap, t0 + 3 * q, 1); for (let k = 0; k < 4; k++) { add('perc', brush, t0 + k * q - .04, .3); if (k % 2) add('perc', tick, t0 + (k + S.swing) * q, .5); }
        if (i >= 1) [[S.swing, .3], [2 + S.swing, .24]].forEach(([p, g]) => CH[h].forEach((m, k) => add('vibe', bell(m, 'vibe'), t0 + p * q + k * .006, g * .7)));
        if (i < S.intro || (i - S.intro) % 2 || i >= pl.bars - S.outro) [[2, 74, .5], [2 + S.swing, 73, .3], [3, 72, .3], [3 + S.swing, 69, .6]].forEach(([p, m, L]) => pluck('twang', m - 12, t0 + p * q, L * q, .9, 5, .75, .998, u => 2 ** (.14 * Math.sin(u * 34) / 12)));
      }
    } else {
      const CH = [[43, 67, 71, 74], [43, 66, 69, 74], [40, 67, 71, 76], [40, 64, 67, 71], [48, 64, 67, 72], [48, 67, 72, 76], [38, 66, 69, 72], [43, 67, 71, 74]];
      for (let i = 0; i < pl.bars; i++) {
        await nap(); const t0 = T + i * bar, h = i < S.intro ? [0, 6][i] : i >= pl.bars - S.outro ? [4, 0][i - pl.bars + S.outro] : (i - S.intro) % 8, [r, ...up] = CH[h];
        pluck('bass', r, t0, bar * .96, .9, 3, .2, .9985); up.forEach((m, k) => { pluck('harp', m - 12, t0 + (k * .5 + .5) * q, bar * .8, .55, 6 + k, .42, .9985); });
        [[0, up[2] + 12], [1, up[1] + 12], [1.5, up[2] + 12], [2, up[0] + 12]].forEach(([p, m], k) => add('box', bell(m, 'box'), t0 + p * q, i < S.intro || i >= pl.bars - S.outro || (i - S.intro) % 2 ? .3 : k ? .1 : .16));
      }
      [43, 55, 62, 67, 71, 79].forEach((m, k) => { pluck(k ? 'harp' : 'bass', m, pl.end + T + k * .09, 2, .7, 3 + k, .35, .9988); }); add('box', bell(91, 'box'), pl.end + T + .6, .3);
    }
    await nap();
    const play = n => { const b = x.createBuffer(1, len, SR), s = x.createBufferSource(); b.copyToChannel(track(n), 0); s.buffer = b; s.start(0); return s; };
    const line = (n, v, w, p, ...fx) => { const o = pan(p); chain(play(n), ...fx, o, bus(n, v)); o.connect(wet(n, w)); };
    if (style === 'sneak') { line('bass', .85, .05, 0, N('lowpass', { frequency: 1100 }), N('peaking', { frequency: 110, Q: .8, gain: 5 })); line('perc', .95, .3, .2, N('highpass', { frequency: 300 })); line('vibe', .42, .3, -.35); line('twang', .4, .3, .4, shape(2.2), N('peaking', { frequency: 1500, Q: .8, gain: 4 }), N('lowpass', { frequency: 3600 })); }
    else { line('bass', .6, .1, 0, N('lowpass', { frequency: 900 })); line('harp', .5, .3, -.3, N('lowpass', { frequency: 3800 })); line('box', .5, .45, .3); }

    /* вокал */
    const vb = bus('voice', style === 'sneak' ? .62 : .5), sum = gain(1), src = gain(1), fs = [0, 1, 2].map(i => { const f = N('bandpass', { frequency: 900, Q: [5, 9, 10][i] }); src.connect(f).connect(gain([1, .7, .4][i] * 2.6)).connect(sum); return f; });
    const env = gain(0), rasp = gain(1), trim = gain(.6); chain(sum, env, rasp, shape(style === 'sneak' ? 1.7 : 1.1), N('highpass', { frequency: 200 }), trim, vb); trim.connect(wet('voice', style === 'sneak' ? .22 : .5));
    const osc = (style === 'sneak' ? [['sawtooth', 1, .55], ['sawtooth', 1.005, .35], ['square', .5, .12]] : [['sawtooth', 1, .5], ['triangle', 1.004, .5], ['sawtooth', .996, .25]]).map(([ty, k, v]) => { const o = x.createOscillator(); o.type = ty; o.connect(gain(v)).connect(src); o.start(0); return [o.frequency, k]; });
    add('air', make(pl.total - .1, rn), 0, style === 'sneak' ? .07 : .1); play('air').connect(src);
    if (S.rasp) { const o = x.createOscillator(); o.type = 'triangle'; o.frequency.value = 64; o.connect(gain(S.rasp)).connect(rasp.gain); o.start(0); }
    const vib = gain(0); { const o = x.createOscillator(); o.frequency.value = 5.2; o.connect(vib); osc.forEach(([f]) => vib.connect(f)); o.start(0); }
    const cons = (t, f, d, v) => { const w = TAU2 * f / SR, r = .86, a1 = 2 * r * Math.cos(w), a2 = -r * r; let y1 = 0, y2 = 0; add('cons', make(d, u => { const y = rn() * .3 + a1 * y1 + a2 * y2; y2 = y1; y1 = y; return y * Math.sin(Math.PI * Math.min(1, u / d)); }), t, v); };
    const cv = style === 'sneak' ? .55 : .3;
    for (const n of pl.notes) {
      const t = n.t + T, f = hz(n.midi - (style === 'waltz' ? 12 : 0)), c0 = n.on.at(-1) === 'й' ? n.on.at(-2) : n.on.at(-1), hiss = /[сзцчшщжх]/.test(n.on), stop = c0 && /[пткбдг]/.test(c0), nas = c0 && /[мнлрв]/.test(c0);
      osc.forEach(([p, k]) => { p.setValueAtTime(f * k * (style === 'sneak' ? .95 : .98), t); p.exponentialRampToValueAtTime(f * k, t + .06); });
      vib.gain.setValueAtTime(0, t); if (n.fin) { vib.gain.setValueAtTime(0, t + .25); vib.gain.linearRampToValueAtTime(f * .014, t + .6); }
      const F = FORM[n.v], Y = n.glide ? FORM.і : nas ? [300, 1100, 2300] : null; fs.forEach((b, i) => { b.frequency.setValueAtTime((Y || F)[i] * S.shift, t); b.frequency.linearRampToValueAtTime(F[i] * S.shift, t + (Y ? .09 : .025)); });
      const g = env.gain, soft = style === 'waltz' ? .06 : stop ? .012 : .03; g.setValueAtTime(nas ? .3 : .0001, t - .004); g.linearRampToValueAtTime(1, t + soft); g.setValueAtTime(1, t + n.len - (n.fin ? .3 : .06)); g.linearRampToValueAtTime(.0001, t + n.len - .008);
      if (n.coda && /[пткх]/.test(n.coda)) cons(t + n.len + .01, 3200, .05, cv); if (hiss) cons(t - .06, /[шчщж]/.test(n.on) ? 3300 : 6200, .085, cv); if (stop) cons(t - .012, /[тд]/.test(c0) ? 4200 : /[пб]/.test(c0) ? 1100 : 2200, .035, cv);
    }
    for (const t of pl.shouts) { cons(t + T, 4200, .04, .8); cons(t + T + .04, 6000, .34, .9); }   // «тс-с-с!»
    play('cons').connect(trim);

    const t1 = performance.now(), buf = await x.startRendering(); Tunes.ms = performance.now() - t1; let pk = .001;
    for (let k = 0; k < 2; k++) for (const v of buf.getChannelData(k)) pk = Math.max(pk, Math.abs(v));
    if (!only) for (let k = 0; k < 2; k++) { const d = buf.getChannelData(k), g = 1.25 / pk; for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * g) * .95; }
    return { buf, plan: pl, peak: pk };
  }

  const songs = {};      // тримаємо лише останню, щоб не займати пам'ять
  function prepare(k, lines, style) { if (!songs[k]) { for (const q in songs) delete songs[q]; songs[k] = render(lines, style).catch(e => { console.warn(e); return null; }); } return songs[k]; }
  return { plan, render, prepare };
})();
