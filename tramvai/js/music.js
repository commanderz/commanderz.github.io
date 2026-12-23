/* Музика книжки. Усе синтезується: струни — модель Карплуса–Стронга, вокал — пилка
   крізь форманти голосних просто з тексту пісні. Мелодії власні.
     neon  — синтвейв: пульсивний бас, арпеджіо, м'яка підкладка, гулкий барабан;
     chase — серф-рок для гонитви: гітара з пружинною луною, бас, швидкий ритм, трамвайний дзвоник. */
'use strict';

const Tunes = (() => {
  const SR = 44100, TAU2 = Math.PI * 2, clamp01 = v => Math.min(1, Math.max(0, v)), hz = m => 440 * 2 ** ((m - 69) / 12);
  const STYLE = {
    neon: { bpm: 108, beats: 4, intro: 2, outro: 2, swing: .5, shift: 1.06, rasp: .1,
      voice: [[57, 60, 64, 64, 62, 60, 64], [65, 65, 64, 62, 60, 62, 64], [60, 64, 67, 67, 65, 64, 62], [62, 64, 65, 67, 65, 64, 62]], fin: [64, 60, 67, 69] },
    chase: { bpm: 152, beats: 4, intro: 4, outro: 2, swing: .5, shift: 1.12, rasp: .2,
      voice: [[64, 64, 67, 64, 69, 67, 64], [67, 67, 71, 67, 69, 67, 66], [71, 71, 69, 71, 74, 71, 69], [71, 74, 71, 69, 67, 66, 64]], fin: [64, 67, 71, 76] },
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
    return { style, S, q, bar, at, notes, bars, lines: lines.length, beat: q, shouts: [(S.intro - 1) * bar + 3 * q, (bars - 1) * bar + 3 * q], end: bars * bar, total: bars * bar + 2.4 };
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
    const hallLen = style === 'neon' ? 1.3 : .9, ir = x.createBuffer(1, SR * hallLen, SR), id = ir.getChannelData(0); for (let i = 0; i < id.length; i++) id[i] = (Math.random() * 2 - 1) * Math.exp(-i / SR * 4.6 / hallLen);
    const hall = x.createConvolver(); hall.buffer = ir; hall.connect(N('lowpass', { frequency: 5200 })).connect(master); const wet = (n, v) => { const g = gain(on(n) ? v : 0); g.connect(hall); return g; };
    const tracks = {}, track = n => tracks[n] || (tracks[n] = new Float32Array(len)), rn = () => Math.random() * 2 - 1, make = (d, fn) => Float32Array.from({ length: d * SR | 0 }, (_, i) => fn(i / SR));
    const add = (n, y, t, v) => { const d = track(n), o = Math.max(0, t) * SR | 0; for (let i = 0; i < y.length && o + i < len; i++) d[o + i] += y[i] * v; };
    const pluck = (n, m, t, L, v, sd = 1, bright = .5, damp = .997, bend) => { const y = string(hz(m), 3, bright, damp, sd), d = track(n), o = t * SR | 0, N0 = L * SR | 0, fade = .05 * SR; let k0 = 0; for (let i = 0; i < N0 + fade && o + i < len; i++) { const k = k0 | 0; if (k + 1 >= y.length) break; d[o + i] += (y[k] + (y[k + 1] - y[k]) * (k0 - k)) * v * (i > N0 ? 1 - (i - N0) / fade : 1); k0 += bend ? bend(i / SR) : 1; } };
    const T = .02;

    let ph = 0, l0 = 0, l1 = 0;
    const kick = make(.32, t => { ph += TAU2 * (47 + 120 * Math.exp(-t * 40)) / SR; return Math.sin(ph) * Math.exp(-t * 10) * 1.1; }), hat = make(.06, t => { const n = rn(); l0 += (n - l0) * .6; return (n - l0) * Math.exp(-t * 70); });
    ph = 0; const snare = make(style === 'neon' ? .34 : .22, t => { ph += TAU2 * 190 / SR; const n = rn(); l0 += (n - l0) * .7; l1 += (n - l1) * .14; const g = style === 'neon' ? (t < .24 ? .75 * Math.exp(-t * 3) : .4 * Math.exp(-(t - .24) * 60)) : Math.exp(-t * 19); return (Math.sin(ph) * Math.exp(-t * 24) * .6 + (l0 - l1) * 1.2 * g); });
    const ding = make(1.5, t => [[1, 1, 3], [2.76, .5, 5], [5.4, .3, 9], [8.9, .16, 15]].reduce((z, [k, a, d]) => z + a * Math.sin(TAU2 * 1180 * k * t) * Math.exp(-t * d), 0) * Math.min(1, t * 1500) * .6);
    if (style === 'neon') {
      const CH = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]], memo = {};
      const saw = (m, d, bright, dec) => memo[[m, d, bright]] || (memo[[m, d, bright]] = (() => { let p = 0, z = 0, z2 = 0; return make(d, t => { p = (p + hz(m) / SR) % 1; const k = clamp01(bright * (.25 + Math.exp(-t * dec))); z += (p * 2 - 1 - z) * k; z2 += (z - z2) * k; return z2 * Math.min(1, t * 300) * Math.min(1, (d - t) * 60); }); })());
      for (let i = 0; i < pl.bars; i++) {
        await nap(); const t0 = T + i * bar, [r, ...up] = CH[(i < S.intro ? i * 2 : i - S.intro) % 4], full = i >= 1;
        for (let k = 0; k < 8; k++) add('bass', saw(r + (k % 4 === 3 ? 12 : 0), q * .46, .2, 9), t0 + k * q / 2, .9);
        up.forEach((m, k) => [-.07, .07].forEach(d => add('pad', saw(m + d, bar * 1.02, .11, .4), t0, .3)));
        const arp = [up[0], up[1], up[2], up[1] + 12, up[2], up[1], up[2] + 12, up[1]]; for (let k = 0; k < 16; k++) add('arp', saw(arp[k % 8] + 12, q * .24, .5, 26), t0 + k * q / 4, i < S.intro || i >= pl.bars - S.outro ? .5 : .26);
        if (full) { for (let k = 0; k < 4; k++) add('drums', kick, t0 + k * q, .9); add('drums', snare, t0 + q, .85); add('drums', snare, t0 + 3 * q, .85); add('snr', snare, t0 + q, .7); add('snr', snare, t0 + 3 * q, .7); for (let k = 0; k < 4; k++) add('drums', hat, t0 + (k + .5) * q, .5); }
      }
      [33, 45].forEach(m => add('bass', saw(m, 2, .2, 1.4), pl.end + T, .8)); [57, 60, 64, 71].forEach(m => add('pad', saw(m, 2.2, .14, .5), pl.end + T, .5)); add('drums', kick, pl.end + T, 1); add('snr', snare, pl.end + T, .8);
    } else {
      const CH = [40, 40, 45, 40, 43, 45, 47, 40], RIFF = [[0, 0], [1, 0], [2, 3], [3, 0], [4, 5], [5, 3], [6, 7], [7, 5]];
      for (let i = 0; i < pl.bars; i++) {
        await nap(); const t0 = T + i * bar, r = CH[i % 8], solo = i < S.intro || i >= pl.bars - S.outro;
        for (let k = 0; k < 8; k++) pluck('bass', r - 12 + [0, 0, 7, 0, 12, 0, 7, 5][k], t0 + k * q / 2, q * .42, 1, 3, .4, .995);
        if (solo) RIFF.forEach(([p, m]) => pluck('twang', r + 12 + m, t0 + p * q / 2, q * .48, 1.1, 5, .85, .998, u => 2 ** (.12 * Math.sin(u * 40) / 12)));
        else for (const p of [1, 2.5, 3.5]) [0, 7, 12, 15].forEach((m, k) => pluck('twang', r + 12 + m, t0 + p * q + k * .005, q * .3, .4, 6 + k, .8, .997));
        add('drums', kick, t0, 1); add('drums', kick, t0 + 2 * q, .9); add('drums', kick, t0 + 2.5 * q, .8); for (const p of [1, 3]) { add('drums', snare, t0 + p * q, .9); add('snr', snare, t0 + p * q, .3); } if (i % 2) add('drums', snare, t0 + 3.5 * q, .5); for (let k = 0; k < 8; k++) add('drums', hat, t0 + k * q / 2, k % 2 ? .3 : .55);
        if (i === S.intro - 1 || i === pl.bars - 1) for (let k = 0; k < 6; k++) add('drums', snare, t0 + (2.5 + k * .25) * q, .35 + k * .09);
      }
      [28, 40, 47, 52, 55, 59, 64].forEach((m, k) => pluck(k ? 'twang' : 'bass', m, pl.end + T + k * .02, 2, .8, 5 + k, .8, .9985)); add('drums', kick, pl.end + T, 1); add('drums', snare, pl.end + T, .9);
    }
    for (const t of pl.shouts) { add('bell', ding, t + T, .8); add('bell', ding, t + T + .16, .7); }
    await nap();
    const play = n => { const b = x.createBuffer(1, len, SR), s = x.createBufferSource(); b.copyToChannel(track(n), 0); s.buffer = b; s.start(0); return s; };
    const line = (n, v, w, p, ...fx) => { const o = pan(p); chain(play(n), ...fx, o, bus(n, v)); o.connect(wet(n, w)); };
    line('bell', .3, .3, .25);
    if (style === 'neon') { line('bass', .5, .02, 0, N('lowpass', { frequency: 900 })); line('pad', .27, .35, 0, N('highpass', { frequency: 180 })); line('arp', .42, .3, .35); line('drums', .72, .04, 0); line('snr', .12, .5, 0); }
    else { line('bass', .72, .03, 0, shape(1.4), N('lowpass', { frequency: 1000 })); line('twang', .42, .4, -.25, shape(2.4), N('peaking', { frequency: 2400, Q: .8, gain: 5 }), N('highpass', { frequency: 160 }), N('lowpass', { frequency: 5200 })); line('drums', .8, .05, 0); line('snr', .1, .4, 0); }

    /* вокал */
    const vb = bus('voice', style === 'neon' ? .66 : .8), sum = gain(1), src = gain(1), fs = [0, 1, 2].map(i => { const f = N('bandpass', { frequency: 900, Q: [5, 9, 10][i] }); src.connect(f).connect(gain([1, .7, .4][i] * 2.6)).connect(sum); return f; });
    const env = gain(0), rasp = gain(1), trim = gain(.6); chain(sum, env, rasp, shape(1.7), N('highpass', { frequency: 200 }), trim, vb); trim.connect(wet('voice', style === 'neon' ? .4 : .25));
    const osc = [['sawtooth', 1, .55], ['sawtooth', 1.006, .4], ['square', .5, .14]].map(([ty, k, v]) => { const o = x.createOscillator(); o.type = ty; o.connect(gain(v)).connect(src); o.start(0); return [o.frequency, k]; });
    add('air', make(pl.total - .1, rn), 0, style === 'neon' ? .05 : .08); play('air').connect(src);
    if (S.rasp) { const o = x.createOscillator(); o.type = 'triangle'; o.frequency.value = 64; o.connect(gain(S.rasp)).connect(rasp.gain); o.start(0); }
    const vib = gain(0); { const o = x.createOscillator(); o.frequency.value = 5.2; o.connect(vib); osc.forEach(([f]) => vib.connect(f)); o.start(0); }
    const cons = (t, f, d, v) => { const w = TAU2 * f / SR, r = .86, a1 = 2 * r * Math.cos(w), a2 = -r * r; let y1 = 0, y2 = 0; add('cons', make(d, u => { const y = rn() * .3 + a1 * y1 + a2 * y2; y2 = y1; y1 = y; return y * Math.sin(Math.PI * Math.min(1, u / d)); }), t, v); };
    const cv = .55;
    for (const n of pl.notes) {
      const t = n.t + T, f = hz(n.midi - 0), c0 = n.on.at(-1) === 'й' ? n.on.at(-2) : n.on.at(-1), hiss = /[сзцчшщжх]/.test(n.on), stop = c0 && /[пткбдг]/.test(c0), nas = c0 && /[мнлрв]/.test(c0);
      osc.forEach(([p, k]) => { p.setValueAtTime(f * k * (.95), t); p.exponentialRampToValueAtTime(f * k, t + .06); });
      vib.gain.setValueAtTime(0, t); if (n.fin) { vib.gain.setValueAtTime(0, t + .25); vib.gain.linearRampToValueAtTime(f * .014, t + .6); }
      const F = FORM[n.v], Y = n.glide ? FORM.і : nas ? [300, 1100, 2300] : null; fs.forEach((b, i) => { b.frequency.setValueAtTime((Y || F)[i] * S.shift, t); b.frequency.linearRampToValueAtTime(F[i] * S.shift, t + (Y ? .09 : .025)); });
      const g = env.gain, soft =  stop ? .012 : .03; g.setValueAtTime(nas ? .3 : .0001, t - .004); g.linearRampToValueAtTime(1, t + soft); g.setValueAtTime(1, t + n.len - (n.fin ? .3 : .06)); g.linearRampToValueAtTime(.0001, t + n.len - .008);
      if (n.coda && /[пткх]/.test(n.coda)) cons(t + n.len + .01, 3200, .05, cv); if (hiss) cons(t - .06, /[шчщж]/.test(n.on) ? 3300 : 6200, .085, cv); if (stop) cons(t - .012, /[тд]/.test(c0) ? 4200 : /[пб]/.test(c0) ? 1100 : 2200, .035, cv);
    }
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
