/* Хард-рок котів: два власні рифи, усе синтезується.
   Струни — модель Карплуса–Стронга крізь перевантаження й «кабінет»,
   вокал — пилка крізь форманти голосних, узятих просто з тексту пісні. */
'use strict';

const makeRock = cfg => {
  const BPM = cfg.bpm, E8 = 60 / BPM / 2, BAR = E8 * 8, SR = 44100, INTRO = 2, SOLO = 2;
  const TAU2 = Math.PI * 2, clamp01 = v => Math.min(1, Math.max(0, v)), hz = m => 440 * 2 ** ((m - 69 + cfg.tr) / 12);
  const A = 45, C5 = 48, D = 50, G = 43, E = 40;                      // основи квінтакордів

  /* рифи: [шістнадцята, довжина, акорд] на такт */
  const RIFF = cfg.riff(A, C5, D, G, E);
  const LICK = [[12, 48], [13, 50], [14, 51], [15, 52]];             // басова збивка між акордами
  const VERSE = cfg.verse(RIFF, A, C5, D, G, E);
  const VOICE = cfg.voice, LAST = cfg.last;
  const FORM = { а: [860, 1380, 2900], е: [600, 1980, 2800], и: [470, 1750, 2700], і: [340, 2450, 3300], о: [560, 980, 2750], у: [380, 800, 2600] };
  const VOW = { а: 'а', я: 'йа', е: 'е', є: 'йе', и: 'и', і: 'і', ї: 'йі', о: 'о', у: 'у', ю: 'йу' };

  /* рядок → склади: голосна та приголосна перед нею */
  function syllables(line) {
    const out = []; let on = '';
    for (const ch of line.toLowerCase()) { if (VOW[ch]) { const v = VOW[ch]; out.push({ v: v.at(-1), glide: v.length > 1 || on.endsWith('й'), on }); on = ''; } else if (/[а-яґ]/.test(ch)) on += ch; }
    if (out.length) out.at(-1).coda = on.at(-1);
    return out;
  }
  function plan(lines) {
    const notes = [], shouts = []; const T0 = INTRO * BAR;
    lines.forEach((ln, i) => {
      const syl = syllables(ln), n = syl.length, last = i === lines.length - 1, row = last ? 3 : i % 3, t0 = T0 + i * 2 * BAR, end = Math.min(12, Math.ceil(n / 2) * 2);
      syl.forEach((s, j) => { const fin = j === n - 1, at = fin ? end : j + (end > n ? 1 : 0); notes.push({ ...s, t: t0 + at * E8, len: fin ? (last ? 15.5 - at : 14 - at) * E8 : E8 * .93, midi: fin ? LAST[row] : VOICE[row][j % 10], line: i, fin }); });
    });
    const bars = INTRO + lines.length * 2 + SOLO; shouts.push(BAR - 2 * E8, 2 * BAR - 2 * E8, (bars - 1) * BAR - 2 * E8);
    return { notes, shouts, bars, lines: lines.length, beat: E8 * 2, end: bars * BAR, total: bars * BAR + 2 };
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

  async function render(lines, only) {
    const pl = plan(lines), x = new OfflineAudioContext(2, Math.ceil(pl.total * SR), SR);
    const N = (type, o = {}) => { const f = x.createBiquadFilter(); f.type = type; for (const k in o) f[k].value = o[k]; return f; };
    const gain = v => { const g = x.createGain(); g.gain.value = v; return g; }, chain = (...a) => { a.reduce((p, q) => (p.connect(q), q)); return a[0]; };
    const shape = (k, os = 'none') => { const w = x.createWaveShaper(); w.curve = curve(k); w.oversample = os; return w; };
    const pan = v => { const p = x.createStereoPanner(); p.pan.value = v; return p; };
    const master = x.createDynamicsCompressor(); master.threshold.value = -14; master.ratio.value = 4; master.attack.value = .006; master.release.value = .16; master.connect(x.destination);
    const bus = (name, v) => { const g = gain(!only || only === name ? v : 0); g.connect(master); return g; };
    // кімната
    const ir = x.createBuffer(1, SR * .55, SR), id = ir.getChannelData(0); for (let i = 0; i < id.length; i++) id[i] = (Math.random() * 2 - 1) * Math.exp(-i / SR * 7);
    const hall = x.createConvolver(); hall.buffer = ir; hall.connect(bus(only, .62)); const room = v => { const g = gain(v); g.connect(hall); return g; };   // одна луна на всіх: вона найдорожча
    const noise = x.createBuffer(1, SR * 2, SR), nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    /* доріжки складаємо просто в пам'яті, а ефекти рахуються раз на доріжку */
    const len = Math.ceil(pl.total * SR), tracks = {}, track = n => tracks[n] || (tracks[n] = new Float32Array(len));
    const add = (n, y, t, v) => { const d = track(n), o = t * SR | 0; for (let i = 0; i < y.length && o + i < len; i++) d[o + i] += y[i] * v; };
    const pluck = (n, m, t, L, v, sd, dur = 2.6, bright = .62, damp = .9975, bend) => {
      const y = string(hz(m), dur, bright, damp, sd), d = track(n), o = t * SR | 0, N0 = L * SR | 0, fade = .03 * SR; let q = 0;
      for (let i = 0; i < N0 + fade && o + i < len; i++) { const k = q | 0; if (k + 1 >= y.length) break; d[o + i] += (y[k] + (y[k + 1] - y[k]) * (q - k)) * v * (i > N0 ? 1 - (i - N0) / fade : 1); q += bend ? bend(i / SR) : 1; }
    };
    const chord = (r, t, L) => [1, 2].forEach(sd => [0, 7, 12, 19].forEach((d, i) => { if (i < 3 || r < D) pluck('g' + sd, r + d, t + i * .005 + (sd - 1) * .006, L, [1, .85, .8, .45][i], sd); }));
    /* барабани: чотири удари, синтезовані один раз */
    const rn = () => Math.random() * 2 - 1, make = (d, fn) => Float32Array.from({ length: d * SR | 0 }, (_, i) => fn(i / SR));
    const kit = cache.kit || (cache.kit = (() => {
      let a = 0, l1 = 0, l2 = 0, l3 = 0, l4 = 0, b = 0;
      return {
        kick: make(.34, t => { a += TAU2 * (46 + 125 * Math.exp(-t * 38)) / SR; return Math.sin(a) * Math.exp(-t * 11) * 1.1 + rn() * Math.exp(-t * 320) * .5; }),
        snare: make(.3, t => { b += TAU2 * (178 + 90 * Math.exp(-t * 60)) / SR; const n = rn(); l1 += (n - l1) * .16; l2 += (n - l2) * .7; return Math.sin(b) * Math.exp(-t * 24) * .55 + (l2 - l1) * Math.exp(-t * 15) * 1.7; }),
        hat: make(.07, t => { const n = rn(); l3 += (n - l3) * .62; return (n - l3) * Math.exp(-t * 62); }),
        crash: make(1.7, t => { const n = rn(); l4 += (n - l4) * .45; return (n - l4) * (Math.exp(-t * 2.6) * .7 + Math.exp(-t * 14) * .5) * (1 + .3 * Math.sin(t * 2900) * Math.sin(t * 4170)); }),
      };
    })());
    const kick = t => { add('drums', kit.kick, t, 1); add('wet', kit.kick, t, .15); }, snare = (t, v = 1) => { add('drums', kit.snare, t, v); add('wet', kit.snare, t, v); };
    const hat = (t, v) => add('drums', kit.hat, t, v * 2), crash = t => add('drums', kit.crash, t, .5);

    const bars = []; for (let b = 0; b < INTRO; b++) bars.push(RIFF[b % 2]);
    for (let i = 0; i < pl.lines; i++) bars.push(...VERSE[i === pl.lines - 1 ? 3 : i % 3]);
    for (let b = 0; b < SOLO; b++) bars.push(b ? [[0, 7.4, E], [8, 3.4, D], [12, 3.4, G]] : RIFF[0]);
    const S16 = E8 / 2;
    for (const [b, bar] of bars.entries()) {
      await nap();
      const t0 = b * BAR + .02, lick = bar === RIFF[1];
      bar.forEach(([p, l, r], i) => { chord(r, t0 + p * S16, l * S16 * .92); const nx = bar[i + 1]?.[0] ?? (lick ? 12 : 16); for (let q = p; q < nx; q += 2) pluck('bass', r - 12, t0 + q * S16, Math.min(2, nx - q) * S16 * .9, .9, 3, 1.2, .3, .996); });
      if (lick) LICK.forEach(([p, m]) => { [1, 2].forEach(sd => pluck('g' + sd, m, t0 + p * S16, S16 * .95, 1.3, sd)); pluck('bass', m - 12, t0 + p * S16, S16 * .9, .9, 3, 1.2, .3, .996); });
      for (let e = 0; e < 8; e++) hat(t0 + e * E8, e % 2 ? .16 : .26);
      kick(t0); kick(t0 + 4 * E8); if (b % 2) kick(t0 + 5 * E8); snare(t0 + 2 * E8); snare(t0 + 6 * E8); if (b % 2 === 0) crash(t0);
      if (b === bars.length - 1 || b === INTRO - 1) [13, 14, 15].forEach(q => snare(t0 + q * S16, .7));
    }
    const te = pl.end + .02; chord(A, te, 1.75); pluck('bass', A - 12, te, 1.75, 1, 3, 2.4, .3, .998); kick(te); snare(te); crash(te);

    /* соло */
    const ts = pl.end - SOLO * BAR + .02;
    [[0, 3, 74, 2], [3, 1, 76], [4, 2, 72], [6, 2, 69], [8, 1, 72], [9, 1, 74], [10, 1, 75], [11, 1, 76], [12, 4, 79, 2], [16, 1, 81], [17, 1, 79], [18, 1, 76], [19, 1, 79], [20, 1, 76], [21, 1, 74], [22, 1, 76], [23, 1, 74], [24, 1, 72], [25, 1, 74], [26, 2, 72], [28, 4, 79, 2], [32, 14, 81]].forEach(([p, l, m, up], i) => { const t = ts + p * S16, L = l * S16 * .97; pluck('lead', m, t, L, 1, 4 + i % 2, 3.4, .8, .9994, u => 2 ** (((up || 0) * Math.min(1, u / Math.min(.16, L * .5)) + (l > 2 && u > .24 ? .3 * Math.sin(u * 38) : 0)) / 12)); });

    await nap();
    /* підсилювачі */
    const play = n => { const b = x.createBuffer(1, len, SR), q = x.createBufferSource(); b.copyToChannel(track(n), 0); q.buffer = b; q.start(0); return q; };
    const gtr = bus('gtr', .36), amp = (n, p, k, mid) => chain(play(n), gain(.42), N('highpass', { frequency: 80 }), N('peaking', { frequency: 700, Q: .7, gain: 4 }), shape(k, '2x'), N('peaking', { frequency: 210, Q: .8, gain: 4 }), N('peaking', { frequency: mid, Q: .9, gain: 2.5 }), N('lowpass', { frequency: 3900, Q: .6 }), N('lowpass', { frequency: 4600, Q: .5 }), pan(p), gtr);
    amp('g1', -.75, 5, 1900); amp('g2', .75, 4.4, 1450);
    chain(play('bass'), gain(.8), shape(1.3), N('lowpass', { frequency: 620 }), N('peaking', { frequency: 85, Q: .8, gain: 5 }), bus('bass', .62));
    play('drums').connect(bus('drums', 1.75)); play('wet').connect(room(!only || only === 'drums' ? .55 : 0));
    const ld = bus('lead', .55), lp = pan(.12); chain(play('lead'), gain(.55), N('highpass', { frequency: 220 }), shape(9, '2x'), N('peaking', { frequency: 1500, Q: .8, gain: 5 }), N('lowpass', { frequency: 4600, Q: .6 }), lp, ld); lp.connect(room(!only || only === 'lead' ? .4 : 0));

    await nap();
    /* вокал */
    const vb = bus('voice', 1.7), vr = room(!only || only === 'voice' ? .4 : 0);
    const throat = () => { const src = gain(1), sum = gain(1), fs = [0, 1, 2].map(i => { const f = N('bandpass', { frequency: 900, Q: [5, 8, 9][i] }), g = gain([1, .8, .5][i] * 2.6); src.connect(f).connect(g).connect(sum); return f; }); src.connect(N('highpass', { frequency: 2600 })).connect(gain(.12)).connect(sum); return { src, sum, fs }; };
    const T = throat(), env = gain(0), rasp = gain(1), out = shape(2.6), trim = gain(.6); chain(T.sum, env, rasp, out, N('highpass', { frequency: 260 }), N('peaking', { frequency: 2700, Q: .8, gain: 5 }), trim, vb); trim.connect(vr);
    const osc = [['sawtooth', 1, .5], ['sawtooth', 1.008, .4], ['square', .5, .2]].map(([ty, k, v]) => { const o = x.createOscillator(); o.type = ty; o.connect(gain(v)).connect(T.src); o.start(0); return [o.frequency, k]; });
    { const o = x.createOscillator(), g = gain(.3); o.type = 'triangle'; o.frequency.value = 71; o.connect(g).connect(rasp.gain); o.start(0); const s = x.createBufferSource(), h = gain(.22); s.buffer = noise; s.loop = true; s.connect(h).connect(T.src); s.start(0); }
    const vib = gain(0); { const o = x.createOscillator(); o.frequency.value = 5.9; o.connect(vib); osc.forEach(([f]) => vib.connect(f)); o.start(0); }
    const cons = (t, f, d, v) => { const w = TAU2 * f / SR, r = .86, a1 = 2 * r * Math.cos(w), a2 = -r * r; let y1 = 0, y2 = 0; add('cons', make(d, u => { const y = rn() * .3 + a1 * y1 + a2 * y2; y2 = y1; y1 = y; return y * Math.sin(Math.PI * Math.min(1, u / d)); }), Math.max(0, t), v); }; // резонансний шум
    for (const n of pl.notes) {
      const t = n.t + .02, f = hz(n.midi), on = n.on.at(-1) === 'й' ? n.on.at(-2) : n.on.at(-1), hiss = /[сзцчшщж]/.test(n.on), stop = on && /[пткбдг]/.test(on), nas = on && /[мнлрв]/.test(on);
      osc.forEach(([p, k]) => { p.setValueAtTime(f * k * .93, t); p.exponentialRampToValueAtTime(f * k, t + .055); if (n.fin && n.line === pl.lines - 1) { p.setValueAtTime(f * k, t + n.len - .35); p.exponentialRampToValueAtTime(f * k * .6, t + n.len); } });
      vib.gain.setValueAtTime(0, t); if (n.fin) { vib.gain.setValueAtTime(0, t + .22); vib.gain.linearRampToValueAtTime(f * .022, t + .5); }
      const F = FORM[n.v], Y = n.glide ? FORM.і : nas ? [300, 1100, 2300] : null;
      T.fs.forEach((b, i) => { b.frequency.setValueAtTime((Y || F)[i], t); b.frequency.linearRampToValueAtTime(F[i], t + (Y ? .085 : .02)); });
      const g = env.gain, a = stop ? .012 : .035; g.setValueAtTime(nas ? .3 : .0001, t - .004); g.linearRampToValueAtTime(1, t + a); g.setValueAtTime(1, t + n.len - (n.fin ? .16 : .055)); g.linearRampToValueAtTime(.0001, t + n.len - .008);
      if (n.coda && /[пткх]/.test(n.coda)) cons(t + n.len + .02, n.coda === 'к' ? 2200 : 4200, .05, .6);
      if (hiss) cons(t - .06, /[шчщж]/.test(n.on) ? 3300 : 6200, .085, .5); if (stop) cons(t - .012, /[тд]/.test(on) ? 4200 : on === 'п' || on === 'б' ? 1100 : 2200, .035, .7);
    }
    /* гурт кричить «Гей!» — чотири горлянки, теж напряму в доріжку */
    const hey = cache.hey || (cache.hey = (() => {
      const sum = new Float32Array(.42 * SR | 0);
      for (const [m, off] of [[57, .02], [60.2, .012], [64.3, 0], [52.4, .03]]) for (let q = 0; q < 3; q++) {
        let ph = 0, y1 = 0, y2 = 0; const r = [.975, .982, .98][q];
        for (let i = 0; i < sum.length; i++) { const u = i / SR - off; if (u < 0) continue; const k = clamp01((u - .12) / .2), F = (FORM.е[q] + (FORM.і[q] - FORM.е[q]) * k) * .85; ph += hz(m) * (1.12 - .26 * clamp01(u / .34)) / SR; const inp = (ph % 1 * 2 - 1) + rn() * .35, y = inp * (1 - r) + 2 * r * Math.cos(TAU2 * F / SR) * y1 - r * r * y2; y2 = y1; y1 = y; sum[i] += y * [1, .8, .5][q] * Math.min(1, u / .03) * clamp01((.36 - u) / .12); }
      }
      let pk = 0; for (const v of sum) pk = Math.max(pk, Math.abs(v)); return sum.map(v => Math.tanh(v / pk * 2) * .9);
    })());
    for (const t of pl.shouts) add('cons', hey, t + .02, .8);
    play('cons').connect(trim);

    const t1 = performance.now(), buf = await x.startRendering();  let pk = .001; for (let c = 0; c < 2; c++) for (const v of buf.getChannelData(c)) pk = Math.max(pk, Math.abs(v));
    if (!only) for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * .62) * .95; }
    return { buf, plan: pl, peak: pk };
  }

  const songs = {};      // тримаємо лише останню, щоб не займати пам'ять
  function prepare(k, lines) { if (!songs[k]) { for (const q in songs) delete songs[q]; songs[k] = render(lines).catch(() => null); } return songs[k]; }
  return { plan, render, prepare, E8 };
};
/* рифи: [шістнадцята, довжина, акорд] на такт */
const ROCKS = {
  forge: makeRock({ bpm: 122, tr: -5,   // повільніший, ковальський
    riff: (A, C, D, G) => [[[0, 1.4, A], [2, 1, A], [4, 2.6, C], [8, 1.4, A], [10, 1, G], [12, 3, A]], [[0, 1.4, A], [2, 1, A], [4, 2.6, D], [8, 1.6, C], [10, 1.6, G]]],
    verse: (R, A, C, D, G, E) => [[R[0], R[1]], [[[0, 5, A], [6, 1.6, G], [8, 5, C], [14, 1.6, G]], R[1]], [[[0, 3, D], [4, 3, D], [8, 3, C], [12, 3, G]], [[0, 3, D], [4, 3, C], [8, 7, A]]], [[[0, 3, G], [4, 3, G], [8, 7.4, E]], [[0, 1.4, A], [2, 1, A], [4, 2.6, C], [8, 7.6, A]]]],
    voice: [[69, 72, 69, 67, 69, 72, 74, 72, 69, 67], [72, 74, 72, 69, 72, 74, 76, 74, 72, 69], [76, 74, 76, 79, 76, 74, 72, 74, 76, 74], [79, 79, 76, 79, 81, 79, 76, 74, 76, 79]], last: [69, 72, 74, 81] }),
  charge: makeRock({ bpm: 142, tr: 0,   // швидкий, наступальний
    riff: (A, C, D, G) => [[[0, 1.6, A], [3, 1.6, A], [6, 1.6, G], [8, 1.6, A], [11, 1.4, C], [13, 2.6, D]], [[0, 1.6, A], [3, 1.6, A], [6, 1.6, C], [8, 3, G]]],
    verse: (R, A, C, D, G, E) => [[R[0], R[1]], [[[0, 7, D], [8, 3, D], [12, 3, C]], R[1]], [[[0, 7, C], [8, 7, G]], [[0, 7, D], [8, 7, A]]], [[[0, 3, E], [4, 3, E], [8, 3, G], [12, 3, E]], [[0, 1.6, A], [3, 1.6, G], [6, 9, A]]]],
    voice: [[76, 76, 74, 72, 74, 76, 74, 72, 69, 72], [74, 74, 76, 74, 72, 69, 72, 74, 72, 69], [79, 76, 79, 76, 74, 76, 79, 76, 74, 72], [81, 79, 76, 79, 81, 79, 76, 74, 76, 79]], last: [72, 74, 76, 81] }),
};
const Tunes = { last: null, plan: (lines, style) => ROCKS[style].plan(lines), prepare: (k, lines, style) => ROCKS[style].prepare(k, lines) };
