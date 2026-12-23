/* Малювальня: усі паперові деталі книжки малюються тут кодом, на canvas.
   Координати кожної деталі: 100 одиниць = 1 одиниця сцени, y росте вниз,
   точка (0,0) — це місце згину або шарнір деталі. */
'use strict';

const INK = '#2b1420', PAPER = '#fffaf0';
const C = {
  red: '#d62f2a', wine: '#9c1c30', yellow: '#f7bd33', orange: '#ee7b22', cream: '#fff3dc',
  green: '#4f9a3f', leaf: '#2f7a45', dark: '#1f5a3c', lime: '#9cc244', blue: '#2b6cb0', sky: '#8fd3e8',
  brown: '#7b4a2b', bark: '#5d3823', straw: '#e8b95a', skin: '#f6c79d', pink: '#f08a8f', white: '#fffdf6',
};

let c = null;          // поточний контекст
let K = 2;             // пікселів на одиницю
const TAU = Math.PI * 2;

/* ── сталий псевдовипадок, щоб ілюстрації були щоразу однакові ── */
let seed = 7;
const srand = s => { seed = s; };
const rnd = (a = 1, b) => {
  seed = (seed * 16807) % 2147483647;
  const v = (seed - 1) / 2147483646;
  return b === undefined ? v * a : a + v * (b - a);
};

/* ── зерно паперу ── */
const grain = (() => {
  const n = document.createElement('canvas'); n.width = n.height = 256;
  const g = n.getContext('2d'), d = g.createImageData(256, 256);
  srand(99);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = rnd() < .5 ? 0 : 255;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = rnd(17);
  }
  g.putImageData(d, 0, 0);
  g.lineWidth = .7;
  for (let i = 0; i < 90; i++) {           // волокна
    g.strokeStyle = rnd() < .5 ? 'rgba(80,50,20,.10)' : 'rgba(255,255,255,.16)';
    const x = rnd(256), y = rnd(256), a = rnd(TAU), l = rnd(6, 18);
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * l * .5 + rnd(-3, 3), y + Math.sin(a) * l * .5 + rnd(-3, 3), x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  return n;
})();

const mk = (w, h) => { const e = document.createElement('canvas'); e.width = Math.ceil(w); e.height = Math.ceil(h); return e; };

const ctx2 = cv => cv.getContext('2d');
let noShadow = false;

/* art([x0,y0,x1,y1], малюнок) → вирізана деталь із білим краєм паперу */
function art(box, fn, { k = 2, edge = 4.5 } = {}) {
  const pad = edge ? edge + 3 : 0;
  const b = [box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad];
  const w = (b[2] - b[0]) * k, h = (b[3] - b[1]) * k;
  const prevC = c, prevK = K, was = seed;
  const paint = flat => {
    const cv = mk(w, h); c = ctx2(cv); K = k; noShadow = flat; seed = was;
    c.lineJoin = c.lineCap = 'round'; c.scale(k, k); c.translate(-b[0], -b[1]);
    fn(c); noShadow = false; c = prevC; K = prevK; return cv;
  };
  const main = paint(false);
  let out = main;
  if (edge) {
    // силует: той самий малюнок без м'яких тіней, залитий кольором паперу
    const sil = paint(true), s = ctx2(sil);
    s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fff7ec'; s.fillRect(0, 0, w, h);
    out = mk(w, h);
    const o = ctx2(out);
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; o.drawImage(sil, Math.cos(a) * edge * k, Math.sin(a) * edge * k); }
    o.drawImage(sil, 0, 0);
    o.globalCompositeOperation = 'source-atop';
    o.drawImage(main, 0, 0);
  }
  const o = ctx2(out);
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.globalCompositeOperation = 'source-atop';
  o.globalAlpha = 1; o.fillStyle = o.createPattern(grain, 'repeat'); o.fillRect(0, 0, w, h);
  o.globalCompositeOperation = 'destination-over';
  o.fillStyle = 'rgba(255,250,240,.008)'; o.fillRect(0, 0, w, h);   // щоб край не темнів при згладжуванні
  return { cv: out, box: b.map(v => v / 100) };
}

/* ── паперові шари ── */
const P = d => d instanceof Path2D ? d : new Path2D(d);

/* f: x-лінія згину (правіше темніше), s: сила тіні, in: малюнок усередині форми */
function cut(d, col, o = {}) {
  const p = P(d);
  c.save();
  if (o.s !== 0 && !noShadow) {
    c.shadowColor = `rgba(48,16,24,${o.s ?? .36})`; c.shadowBlur = (o.b ?? 6) * K;
    c.shadowOffsetX = 1.2 * K; c.shadowOffsetY = 2.2 * K;
  }
  c.fillStyle = col; c.fill(p); c.restore();
  if (o.f != null || o.in) {
    c.save(); c.clip(p);
    if (o.in) o.in(c);
    if (o.f != null) {
      c.fillStyle = 'rgba(52,12,52,.13)'; c.fillRect(o.f, -2000, 4000, 4000);
      c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(o.f - .9, -2000, 1.2, 4000);
    }
    c.restore();
  }
  return p;
}
const ell = (x, y, rx, ry = rx, a = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, a, 0, TAU); return p; };
const box = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const line = (d, col, w = 2) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(P(d)); };
const poly = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };
const at = (x, y, s, fn, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, Math.abs(s)); fn(); c.restore(); };
const facet = (pts, a) => { c.fillStyle = a > 0 ? `rgba(255,255,255,${a})` : `rgba(52,12,52,${-a})`; c.fill(poly(pts)); };

/* пухнастий контур: крони, хмари, хутро */
function blob(cx, cy, rx, ry, n = 9, puff = .24) {
  const p = new Path2D();
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU - .4, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    if (!i) { p.moveTo(x, y); continue; }
    const m = (i - .5) / n * TAU - .4, q = 1 + puff * 2;
    p.quadraticCurveTo(cx + Math.cos(m) * rx * q, cy + Math.sin(m) * ry * q, x, y);
  }
  return p;
}

/* ── петриківський розпис ── */
function petal(x, y, len, wid, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col; c.beginPath();
  c.moveTo(0, 0); c.bezierCurveTo(len * .25, -wid, len * .85, -wid * .9, len, 0);
  c.bezierCurveTo(len * .8, wid * .55, len * .3, wid * .35, 0, 0); c.fill(); c.restore();
}
function flower(x, y, r, a, b, mid = C.yellow, n = 9) {
  for (let i = 0; i < n; i++) petal(x, y, r, r * .34, i / n * TAU, a);
  for (let i = 0; i < n; i++) petal(x, y, r * .66, r * .2, (i + .5) / n * TAU, b);
  c.fillStyle = mid; c.beginPath(); c.arc(x, y, r * .23, 0, TAU); c.fill();
  c.fillStyle = 'rgba(60,20,20,.55)';
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.05) * r * .13, y + Math.sin(i * 1.05) * r * .13, r * .035, 0, TAU); c.fill(); }
}
function sprig(x, y, ang, len, col, berry) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.strokeStyle = col; c.lineWidth = len * .035; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .5, -len * .16, len, 0); c.stroke();
  for (let i = 1; i < 7; i++) {
    const t = i / 7, px = len * t, py = -len * .32 * t * (1 - t);
    petal(px, py, len * .24 * (1.25 - t), len * .06, -.8, col); petal(px, py, len * .24 * (1.25 - t), len * .06, .8, col);
  }
  if (berry) for (let i = 0; i < 5; i++) { c.fillStyle = berry; c.beginPath(); c.arc(len * (1.02 + (i % 3) * .06), (i - 2) * len * .055, len * .038, 0, TAU); c.fill(); }
  c.restore();
}
/* вишивка хрестиком: смуга ромбів */
function stitch(x, y, w, h, col = C.red, col2 = INK) {
  const n = Math.max(1, Math.round(w / (h * 1.25))), s = w / n;
  for (let i = 0; i < n; i++) {
    const cx = x + s * (i + .5), cy = y + h / 2, r = h / 2;
    c.fillStyle = col; c.fill(poly([[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]]));
    c.fillStyle = PAPER; c.fill(poly([[cx, cy - r * .5], [cx + r * .5, cy], [cx, cy + r * .5], [cx - r * .5, cy]]));
    c.fillStyle = col2; c.fill(poly([[cx, cy - r * .24], [cx + r * .24, cy], [cx, cy + r * .24], [cx - r * .24, cy]]));
  }
  const q = h * .13;
  for (let i = 0; i <= n; i++) for (const v of [0, .5, 1]) c.fillRect(x + s * i - q / 2, y + (h - q) * v, q, q);
}

/* ── рослини: малюються від кореня (0,0) вгору ── */
function tree(kind, h = 200, p = {}) {
  const w = h * .5;
  if (kind === 'spruce') {
    const col = p.col || C.leaf, n = p.n || 4;
    cut(box(-h * .035, -h * .14, h * .07, h * .14), C.bark, { f: 0 });
    for (let i = 0; i < n; i++) {
      const y1 = -h * (.09 + i * .8 / n), top = -h * (.09 + (i + 1.75) * .8 / n) + (i === n - 1 ? h * .03 : 0), hw = w * .52 * (1 - i / (n + .7));
      const pts = [[0, top]], m = 5;
      for (let j = 0; j <= m * 2; j++) { const t = j / (m * 2); pts.push([hw * (1 - 2 * t), y1 + (j % 2 ? -h * .035 : 0) - Math.sin(t * Math.PI) * -h * .015]); }
      cut(poly(pts), col, { f: 0, in: () => { if (p.snow) { c.fillStyle = p.snow; c.fill(poly([[0, top], [hw * .34, top + (y1 - top) * .42], [0, top + (y1 - top) * .32], [-hw * .34, top + (y1 - top) * .42]])); } } });
    }
    return;
  }
  if (kind === 'birch') {
    cut(`M${-h * .03},0 C${-h * .022},${-h * .4} ${-h * .02},${-h * .7} 0,${-h * .92} C${h * .02},${-h * .7} ${h * .03},${-h * .4} ${h * .035},0Z`, C.white, { f: h * .006, in: () => {
      c.fillStyle = INK; srand(p.seed || 5);
      for (let i = 0; i < 13; i++) { const y = -h * (.03 + i * .055), s = rnd() < .5 ? -1 : 1; c.fill(poly([[s * h * .036, y - h * .008], [s * h * rnd(-.004, .012), y], [s * h * .036, y + h * .008]])); }
    } });
    line(`M0,${-h * .5} Q${h * .07},${-h * .6} ${h * .14},${-h * .62} M0,${-h * .42} Q${-h * .08},${-h * .52} ${-h * .15},${-h * .53}`, C.white, h * .018);
    const g = p.col ? [p.col, p.col2 || p.col, p.col3 || p.col] : ['#7fb23c', '#a4cb4a', '#c3dc62'];
    cut(blob(-h * .13, -h * .6, h * .13, h * .1, 8), g[0], { f: -h * .12 });
    cut(blob(h * .14, -h * .68, h * .13, h * .11, 8), g[0], { f: h * .15 });
    cut(blob(0, -h * .82, h * .17, h * .13, 9), g[1], { f: h * .02, in: () => { for (let i = 0; i < 9; i++) petal(-h * .12 + i * h * .03, -h * (.78 + (i % 3) * .05), h * .05, h * .013, -.9, g[2]); } });
    return;
  }
  // округла крона: дуб, вишня, яблуня, осінні дерева
  const g = p.col ? [p.col, p.col2 || p.col, p.col3 || C.lime] : [C.dark, C.leaf, C.green];
  const tw = p.tw || .05;
  cut(`M${-h * tw * 1.5},0 C${-h * tw * .7},${-h * .12} ${-h * tw * .8},${-h * .3} ${-h * tw * 2.4},${-h * .5} L0,${-h * .42} L${h * tw * 2.4},${-h * .52} C${h * tw * .8},${-h * .3} ${h * tw * .8},${-h * .12} ${h * tw * 1.7},0Z`, p.bark || C.brown, { f: h * .008 });
  cut(blob(-h * .19, -h * .53, h * .17, h * .14, 8), g[0], { f: -h * .17 });
  cut(blob(h * .2, -h * .56, h * .17, h * .15, 8), g[0], { f: h * .21 });
  cut(blob(0, -h * .72, h * .23, h * .2, 10), g[1], { f: h * .03, in: () => {
    srand(p.seed || 3);
    for (let i = 0; i < 16; i++) { const a = rnd(TAU), r = Math.sqrt(rnd()) * h * .2; petal(Math.cos(a) * r, -h * .72 + Math.sin(a) * r, h * .06, h * .017, -Math.PI / 2 + Math.cos(a) * .8, g[2]); }
  } });
  if (p.fruit) { srand(p.seed || 4); for (let i = 0; i < 15; i++) { const a = rnd(TAU), r = Math.sqrt(rnd()); c.fillStyle = p.fruit; c.beginPath(); c.arc(Math.cos(a) * r * h * .3, -h * .64 + Math.sin(a) * r * h * .19, h * .018, 0, TAU); c.fill(); } }
}

function sunflower(h = 120, r = 24, lean = 0) {
  line(`M0,0 Q${lean * .2},${-h * .5} ${lean},${-h}`, C.leaf, 5);
  cut(`M${lean * .12},${-h * .3} C18,${-h * .52} 34,${-h * .5} 40,${-h * .38} C28,${-h * .28} 12,${-h * .24} ${lean * .12},${-h * .3}Z`, C.green, { b: 3 });
  cut(`M${lean * .2},${-h * .45} C-18,${-h * .66} -34,${-h * .62} -38,${-h * .5} C-26,${-h * .4} -12,${-h * .38} ${lean * .2},${-h * .45}Z`, C.leaf, { b: 3 });
  const p = new Path2D();
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, b = (i + .5) / 16 * TAU, d = (i + 1) / 16 * TAU, R = r * 1.65; if (!i) p.moveTo(lean + Math.cos(a) * r, -h + Math.sin(a) * r); p.quadraticCurveTo(lean + Math.cos(b - .15) * R, -h + Math.sin(b - .15) * R, lean + Math.cos(d) * r, -h + Math.sin(d) * r); }
  cut(p, C.yellow, { b: 4, f: lean + 1 });
  cut(ell(lean, -h, r * .82), '#6b3517', { b: 3 });
  c.fillStyle = '#a9612a'; for (let i = 0; i < 26; i++) { const q = i * 2.4, d = Math.sqrt(i) * r * .145; c.beginPath(); c.arc(lean + Math.cos(q) * d, -h + Math.sin(q) * d, r * .05, 0, TAU); c.fill(); }
}
function mallow(h = 120, col = C.red, col2 = '#ff9aa0') {
  line(`M0,0 Q4,${-h * .5} 0,${-h}`, C.leaf, 4);
  cut(blob(-12, -h * .12, 14, 9, 6), C.leaf, { b: 3 }); cut(blob(13, -h * .2, 13, 9, 6), C.green, { b: 3 });
  [[.36, 1, 13], [.52, -1, 12.5], [.66, 1, 11], [.79, -1, 9.5], [.9, .6, 7.5], [1, 0, 5.5]].forEach(([t, s, r], i) => {
    const x = s * r * .75, y = -h * t;
    cut(blob(x, y, r, r, 5, .2), i % 2 ? col2 : col, { b: 3 });
    c.fillStyle = C.yellow; c.beginPath(); c.arc(x, y, r * .28, 0, TAU); c.fill();
  });
}
function mushroom(h = 40, col = C.red, dots = true) {
  cut(`M${-h * .14},0 C${-h * .1},${-h * .3} ${-h * .12},${-h * .5} ${-h * .1},${-h * .6} L${h * .1},${-h * .6} C${h * .12},${-h * .5} ${h * .12},${-h * .3} ${h * .17},0Z`, C.cream, { b: 3, f: h * .03 });
  cut(`M${-h * .46},${-h * .5} C${-h * .42},${-h * 1.12} ${h * .42},${-h * 1.12} ${h * .46},${-h * .5} C${h * .2},${-h * .42} ${-h * .2},${-h * .42} ${-h * .46},${-h * .5}Z`, col, { b: 3, f: h * .06, in: () => { if (dots) { c.fillStyle = '#fff'; [[-.25, -.66, .07], [-.02, -.82, .08], [.22, -.66, .065], [.02, -.58, .05]].forEach(q => { c.beginPath(); c.arc(q[0] * h, q[1] * h, q[2] * h, 0, TAU); c.fill(); }); } } });
}
function grass(w, h, col = C.leaf, col2 = C.green, n = 12) {
  srand(w * 3 + n);
  for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) {
    const x = -w / 2 + w * (i + .5) / n, hh = h * rnd(.55, 1), l = rnd(-.35, .35) * h, bw = w / n * .75;
    cut(`M${x - bw},2 Q${x + l * .2},${-hh * .6} ${x + l},${-hh} Q${x + l * .3 + bw * .5},${-hh * .5} ${x + bw},2Z`, k ? col2 : col, { b: 2.5, s: .25 });
  }
}
function bush(w, h, a = C.leaf, b = C.green, berry) {
  cut(blob(-w * .24, -h * .34, w * .2, h * .3, 8), a, { f: -w * .22 });
  cut(blob(w * .25, -h * .32, w * .19, h * .28, 8), a, { f: w * .27 });
  cut(blob(0, -h * .46, w * .24, h * .38, 9), b, { f: w * .03 });
  cut(box(-w * .42, -h * .16, w * .84, h * .16, 4), a, { s: 0 });
  if (berry) { srand(w); for (let i = 0; i < 16; i++) { const x = rnd(-w * .36, w * .36), y = -h * rnd(.18, .72); cut(ell(x, y, 5.2, 6), berry, { b: 2 }); c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.arc(x - 1.6, y - 2, 1.4, 0, TAU); c.fill(); } }
}
function cloud(x, y, w, col = '#ffffff') { cut(blob(x, y, w * .5, w * .2, 9, .3), col, { s: .2 }); }
function hill(pts, col, o) { // пагорб через опорні точки до низу
  const p = new Path2D(); p.moveTo(pts[0][0], 5); p.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], m = (a[0] + b[0]) / 2; p.bezierCurveTo(m, a[1], m, b[1], b[0], b[1]); }
  p.lineTo(pts[pts.length - 1][0], 5); p.closePath(); return cut(p, col, o);
}

/* ── обличчя ── */
const eye = (x, y, r = 5) => { c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, r * .86, r, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + r * .28, y - r * .36, r * .34, 0, TAU); c.fill(); };
const cheek = (x, y, r = 9, col = 'rgba(232,82,82,.5)') => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, r * .78, 0, 0, TAU); c.fill(); };

/* ── вбрання: сорочка / свита / спідниця ── */
function torso(o) {
  // плечі на y=-o.h, низ на y=-o.b
  const { h, b, sw, bw, col } = o;
  cut(`M${-sw},${-h} C${-sw - 10},${-h * .8} ${-bw - 4},${-b - 30} ${-bw},${-b} Q0,${-b + 7} ${bw},${-b} C${bw + 4},${-b - 30} ${sw + 10},${-h * .8} ${sw},${-h} Q0,${-h - 9} ${-sw},${-h}Z`, col, { f: 0, in: o.in });
}
const boots = (x, w = 28, h = 16, col = '#5a2417') => { cut(box(-x - w / 2, -h, w, h, [7, 5, 2, 2]), col, { f: -x }); cut(box(x - w / 2, -h, w, h, [5, 7, 2, 2]), col, { f: x }); };
/* рука: шарнір у плечі (0,0), висить донизу */
const arm = (len, w, col, hand, o = {}) => art([-w, -w * .7, w, len + w], () => {
  cut(ell(0, len, w * .62, w * .68), hand, { b: 3 });
  cut(`M${-w * .6},0 C${-w * .95},${len * .4} ${-w * .85},${len * .7} ${-w * .7},${len * .86} L${w * .7},${len * .86} C${w * .85},${len * .7} ${w * .95},${len * .4} ${w * .6},0 Q0,${-w * .8} ${-w * .6},0Z`, col, { f: w * .1, in: () => { if (o.cuff) stitch(-w, len * .66, w * 2, len * .16, o.cuff); } });
});

/* ── палітра протоки: сталь, море, сигнальний жовтий ── */
const N = {
  sea: '#1f86a8', deep: '#0f3f63', foam: '#cfeef2', yellow: '#ffcf3f', orange: '#ff8038', red: '#e5404a', steel: '#8aa0b4', iron: '#55687c', silver: '#dfe9f0',
  cream: '#fff4dc', ink: '#14203a', night: '#0e1a36', wood: '#9a6540', ginger: '#f0913a', fur: '#5b6478', khaki: '#6f7d4a', plum: '#5a3a70',
};
function star(x, y, r, col, n = 5, k = .45, rot = -Math.PI / 2) { const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } c.fillStyle = col; c.fill(poly(p)); }
/* оздоба: заклепки й котячі сліди */
const paw = (x, y, r, col, a = 0) => at(x, y, 1, () => { c.fillStyle = col; c.fill(ell(0, r * .25, r * .55, r * .45)); for (const [dx, dy] of [[-.62, -.2], [-.24, -.6], [.24, -.6], [.62, -.2]]) c.fill(ell(dx * r, dy * r, r * .2, r * .26)); }, a);
function truss(x, y, w, h, a = N.iron, b = N.yellow) { const n = Math.round(w / h), s = w / n; line(`M${x},${y + 1.5} H${x + w} M${x},${y + h - 1.5} H${x + w}`, a, 3); for (let i = 0; i < n; i++) { line(`M${x + i * s},${y + h - 2} L${x + (i + .5) * s},${y + 2} L${x + (i + 1) * s},${y + h - 2}`, a, 2); c.fillStyle = b; c.fill(ell(x + (i + .5) * s, y + 2.4, 2.4)); } }
const waves = (x, y, w, col, lw = 3, s = 24) => { let d = `M${x},${y}`; for (let i = 0; i < w / s; i++) d += ` q${s / 4},${-s * .32} ${s / 2},0 q${s / 4},${s * .32} ${s / 2},0`; line(d, col, lw); };

/* ══ КОТИ ══ спільна будова, різні вдачі ══ */
const catHead = o => art([-46, -82, 46, 12], () => {
  for (const s of [-1, 1]) { cut(poly([[s * 38, -38], [s * 36, -78], [s * 8, -58]]), o.fur, { b: 3 }); c.fillStyle = '#f2a3a0'; c.fill(poly([[s * 32, -46], [s * 32, -68], [s * 16, -57]])); }
  cut('M0,-64 C-28,-64 -42,-46 -40,-26 C-38,0 -16,9 0,9 C16,9 38,0 40,-26 C42,-46 28,-64 0,-64Z', o.fur, { f: 0, in: () => { if (o.stripe) { line('M0,-66 V-48 M-11,-64 L-9,-50 M11,-64 L9,-50 M-42,-26 L-29,-23 M-41,-15 L-29,-15 M42,-26 L29,-23 M41,-15 L29,-15', o.stripe, 4.4); } if (o.mask) { c.fillStyle = o.mask; c.fill(P('M0,-46 C-8,-30 -32,-24 -30,-6 C-26,10 26,10 30,-6 C32,-24 8,-30 0,-46Z')); } } });
  for (const s of [-1, 1]) { c.fillStyle = o.iris; c.fill(ell(s * 16, -28, 9.5, 10.5)); c.fillStyle = INK; c.fill(ell(s * 15.4, -27.5, 5, 8.5)); c.fillStyle = '#fff'; c.fill(ell(s * 15.4 + 2.4, -31.5, 2.6)); }
  for (const s of [-1, 1]) cut(ell(s * 7, -8, 9.5, 7.5), o.muz, { b: 2, s: .2 }); cut('M-5,-17 L5,-17 L0,-11Z', '#e8707c', { b: 1 });
  line('M-18,-9 L-42,-13 M-18,-6 L-41,-3 M18,-9 L42,-13 M18,-6 L41,-3', o.whisk || '#fff', 1.4); cheek(-27, -12, 5); cheek(27, -12, 5);
  if (o.brow) line('M-25,-43 L-9,-39 M25,-43 L9,-39', o.brow, 3.6); o.hat?.();
});
const catMouth = () => art([-10, -3, 10, 16], () => { cut('M-8,-1 Q0,3 8,-1 C8,10 4,14 0,14 C-4,14 -8,10 -8,-1Z', '#8f2340', { b: 1, s: .2 }); c.fillStyle = '#ff8f9a'; c.fill(ell(0, 10, 4, 3)); c.fillStyle = '#fff'; c.fill(poly([[-6, 0], [-3, 1], [-4.5, 5]])); c.fill(poly([[6, 0], [3, 1], [4.5, 5]])); }, { edge: 0, k: 4 });
const catTail = (fur, tip) => art([-10, -70, 46, 12], () => { cut('M-6,8 C16,10 26,-8 22,-30 C19,-46 24,-60 38,-66 C48,-50 38,-46 38,-32 C40,-4 24,14 2,12Z', fur, { b: 3, in: () => { c.fillStyle = tip; c.fillRect(-20, -80, 80, 30); } }); });
const cast = {
  /* Гайка — руда інженерка */
  gayka: () => ({
    body: art([-46, -110, 46, 0], () => {
      for (const s of [-1, 1]) cut(ell(s * 16, -6, 18, 8), N.ginger, { f: s * 16 }); cut('M-29,-62 C-36,-32 -34,-12 -31,-9 L-4,-9 L0,-30 L4,-9 L31,-9 C34,-12 36,-32 29,-62Z', '#2f6f8f', { f: 0 });
      torso({ h: 104, b: 52, sw: 19, bw: 30, col: N.cream, in: () => { c.fillStyle = N.sea; for (let y = -100; y < -46; y += 12) c.fillRect(-60, y, 120, 4.5); } }); cut('M-18,-80 H18 L24,-46 H-24Z', '#2f6f8f', { f: 0 }); line('M-17,-78 L-20,-104 M17,-78 L20,-104', '#2f6f8f', 7); cut(box(-12, -70, 24, 18, 3), '#3f86a8', { b: 2 }); for (const s of [-1, 1]) cut(ell(s * 15, -77, 3.2), N.yellow, { b: 1 });
      line('M-5,-60 V-82', N.silver, 4); cut('M-11,-90 L-11,-80 L1,-80 L1,-90 L-3,-86 H-7Z', N.silver, { b: 1 }); line('M5,-60 V-76', N.wood, 5);
    }),
    head: catHead({ fur: N.ginger, stripe: '#c9661f', iris: '#8fd45a', muz: '#fff2dc', hat: () => { line('M-39,-42 C-22,-54 22,-54 39,-42', '#5a3a28', 6); for (const s of [-1, 1]) { cut(ell(s * 14, -52, 12, 10), '#b98a4a', { b: 3 }); cut(ell(s * 14, -52, 8, 6.5), '#a8ecf2', { b: 1, in: () => { c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(poly([[s * 14 - 8, -47], [s * 14 + 1, -60], [s * 14 + 5, -60], [s * 14 - 3, -46]])); } }); } } }),
    arm: arm(38, 9, N.cream, N.ginger), tail: catTail(N.ginger, '#fff2dc'),
  }),
  /* Боцман — морський кіт із гітарою */
  botsman: () => ({
    body: art([-54, -126, 54, 0], () => {
      for (const s of [-1, 1]) cut(ell(s * 19, -7, 21, 9), '#f4f4f0', { f: s * 19 }); cut('M-34,-66 C-40,-34 -40,-12 -36,-10 L-5,-10 L0,-32 L5,-10 L36,-10 C40,-12 40,-34 34,-66Z', N.ink, { f: 0 });
      torso({ h: 120, b: 58, sw: 24, bw: 37, col: '#fff', in: () => { c.fillStyle = '#2a4f8f'; for (let y = -116; y < -50; y += 12) c.fillRect(-60, y, 120, 5); } });
      cut('M-26,-118 C-44,-94 -46,-70 -43,-52 L-20,-54 L-12,-104Z', '#1f3560', { f: -30 }); cut('M26,-118 C44,-94 46,-70 43,-52 L20,-54 L12,-104Z', '#1f3560', { f: 30 }); for (const y of [-92, -78, -64]) for (const s of [-1, 1]) cut(ell(s * 24, y, 2.8), N.yellow, { b: 1 });
    }),
    head: catHead({ fur: N.fur, mask: '#f4f4f0', iris: N.yellow, muz: '#fff', brow: '#343c50', hat: () => { cut('M-34,-52 C-40,-76 40,-84 38,-56 C20,-64 -16,-62 -34,-52Z', N.ink, { f: 0 }); cut('M-35,-50 C-16,-61 18,-63 38,-55 L38,-48 C18,-56 -16,-54 -35,-43Z', '#f4f4f0', { b: 2 }); cut(ell(4, -58, 5), N.yellow, { b: 1 }); line('M27,-18 L36,-30', '#c98a8a', 2.4); } }),
    arm: arm(44, 11, '#1f3560', '#f4f4f0'), tail: catTail(N.fur, '#f4f4f0'),
    axe: art([-50, -36, 92, 36], () => { cut(box(14, -4.5, 58, 9, 1), '#5d3823', { b: 3, in: () => { for (let x = 22; x < 72; x += 7) { c.fillStyle = '#f0dca0'; c.fillRect(x, -5, 1.3, 10); } } }); cut('M70,-7 L90,-10 L86,8 L70,7Z', N.ink, { b: 2 }); cut('M-44,4 C-50,-20 -30,-30 -14,-18 C-4,-24 4,-32 22,-28 C14,-18 18,-8 20,0 C18,10 16,18 24,28 C4,32 -6,22 -14,18 C-30,32 -46,22 -44,4Z', N.yellow, { b: 4, f: -8 }); cut('M-18,-12 C-4,-8 6,-14 14,-18 L14,16 C4,12 -6,8 -18,12Z', N.deep, { s: .2, b: 2 }); paw(-30, 2, 9, N.deep); for (const x of [-6, 4]) cut(box(x, -6, 5, 12, 1), N.silver, { s: 0 }); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .7; for (const y of [-2.7, -.9, .9, 2.7]) { c.beginPath(); c.moveTo(-14, y); c.lineTo(74, y); c.stroke(); } }, { edge: 2.4, k: 3 }),
  }),
  /* Байт — кошеня-програміст */
  byte: () => ({
    body: art([-40, -84, 40, 0], () => { for (const s of [-1, 1]) cut(ell(s * 14, -5, 15, 7), '#2c3145', { f: s * 14 }); cut('M-20,-80 C-34,-56 -34,-22 -28,-8 H28 C34,-22 34,-56 20,-80Z', N.yellow, { f: 0, in: () => { c.fillStyle = 'rgba(200,120,0,.25)'; c.fillRect(-40, -22, 80, 8); } }); line('M-7,-78 V-58 M7,-78 V-60', '#fff', 2.6); cut(box(-23, -44, 46, 29, 3), N.iron, { f: 0, b: 3 }); paw(0, -29, 8, N.yellow); }),
    head: catHead({ fur: '#2c3145', iris: '#6fe0d0', muz: '#454c66', whisk: '#aab4d0', hat: () => { for (const s of [-1, 1]) line(box(s * 16 - 14, -41, 28, 26, 9), N.cream, 3.6); line('M-3,-30 Q0,-33 3,-30', N.cream, 3); } }),
    arm: arm(26, 8, N.yellow, '#2c3145'), tail: catTail('#2c3145', '#454c66'),
  }),
  /* Орел-порадник */
  eagle: () => ({
    body: art([-60, -132, 60, 0], () => { for (const s of [-1, 1]) cut(blob(s * 17, -5, 16, 6, 5, .2), N.yellow, { b: 2 }); cut('M-24,-126 C-52,-104 -58,-44 -38,-12 H38 C58,-44 52,-104 24,-126Z', '#34507a', { f: 0, in: () => { for (let i = -7; i < 8; i++) line(`M${i * 9},-130 V0`, 'rgba(255,255,255,.12)', 1.6); } }); cut('M-15,-126 L0,-60 L15,-126Z', '#fff', { b: 2 }); cut('M-6,-114 L6,-114 L9,-76 L0,-62 L-9,-76Z', N.red, { f: 0, b: 2 }); line('M-15,-126 L-3,-56 M15,-126 L3,-56', '#26395a', 5); cut(box(18, -86, 16, 4, 1), '#fff', { b: 1 }); }),
    head: art([-46, -76, 46, 14], () => { cut('M-34,8 L-28,-4 L-36,-8 C-44,-46 -24,-70 0,-70 C24,-70 44,-46 36,-8 L28,-4 L34,8 L18,4 L10,13 L0,6 L-10,13 L-18,4Z', '#fbfbf6', { f: 0 }); cut('M-13,-30 C-10,-38 10,-38 13,-30 C12,-16 6,-10 1,0 C-3,-8 -12,-16 -13,-30Z', N.yellow, { f: 0, b: 3 }); for (const s of [-1, 1]) { cut(ell(s * 18, -38, 11, 11), '#fff', { b: 2 }); eye(s * 17, -36, 5); line(ell(s * 18, -38, 13), '#26395a', 3); } line('M-5,-39 H5', '#26395a', 3); line('M-31,-55 Q-20,-62 -9,-54 M31,-55 Q20,-62 9,-54', '#c9ccd0', 4.4); petal(30, -52, 9, 4, 1.4, '#8fd4f0'); }),
    arm: art([-18, -10, 18, 78], () => { cut('M0,-8 C18,8 17,48 4,74 L-3,62 L-8,70 C-18,44 -17,8 0,-8Z', '#6b4a34', { f: 2, in: () => { for (let i = 0; i < 5; i++) line(`M-14,${8 + i * 12} q14,9 28,0`, 'rgba(255,230,200,.25)', 2); } }); }),
    cup: art([-16, -26, 20, 4], () => { line('M10,-15 q10,0 8,7 q-3,5 -9,3', '#fff', 3); cut('M-13,-20 H12 C12,-5 7,0 0,0 C-8,0 -13,-5 -13,-20Z', '#fff', { f: 0, b: 2 }); c.fillStyle = N.red; c.fillRect(-9, -13, 18, 3); }, { edge: 2 }),
  }),
  /* Цар-Кріт */
  mole: () => ({
    body: art([-62, -108, 62, 0], () => { cut('M-22,-102 C-52,-80 -62,-34 -56,-4 H56 C62,-34 52,-80 22,-102Z', '#a3263c', { f: 0 }); cut('M-12,-100 C-20,-60 -22,-26 -18,-4 H18 C22,-26 20,-60 12,-100Z', '#4a4358', { f: 0, b: 3 }); for (const s of [-1, 1]) cut(`M${s * 12},-100 C${s * 22},-60 ${s * 24},-26 ${s * 20},-4 H${s * 34} C${s * 38},-34 ${s * 34},-70 ${s * 22},-102Z`, '#fbf6ea', { b: 2, in: () => { for (let i = 0; i < 6; i++) petal(s * 26, -88 + i * 16, 9, 3, 1.57, N.ink); } }); for (const s of [-1, 1]) { cut(ell(s * 30, -6, 18, 7), '#e8a0a0', { b: 2 }); } cut(ell(0, -52, 9), N.yellow, { b: 2 }); star(0, -52, 6, N.red); }),
    head: art([-44, -96, 44, 14], () => { cut('M0,-58 C-30,-58 -40,-34 -36,-14 C-30,8 -14,11 0,11 C14,11 30,8 36,-14 C40,-34 30,-58 0,-58Z', '#564e66', { f: 0 }); cut(ell(0, -10, 21, 15), '#7a7088', { b: 3 }); cut(ell(0, -18, 10, 8), '#f29aa8', { b: 3 }); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(ell(-3, -21, 3, 2)); for (const s of [-1, 1]) { cut(ell(s * 16, -34, 9), '#dfe6ee', { b: 2 }); c.fillStyle = INK; c.fill(ell(s * 15, -33, 3)); line(ell(s * 16, -34, 9), N.ink, 2.4); } line('M-8,-34 H8', N.ink, 2.4); line('M-9,1 Q0,-4 9,1', N.ink, 2.6); line('M-26,-47 L-9,-43 M26,-47 L9,-43', N.ink, 3.4); for (const s of [-1, 1]) cut(poly([[s * 4 - 3, -3], [s * 4 + 3, -3], [s * 4, 5]]), '#fff', { b: 1 }); cut('M-25,-52 L-30,-84 L-13,-70 L0,-92 L13,-70 L30,-84 L25,-52 Q0,-60 -25,-52Z', N.yellow, { f: 0 }); cut(ell(0, -65, 4.4), N.red, { b: 1 }); }),
    arm: art([-18, -10, 18, 58], () => { cut('M-10,-6 C-14,14 -12,30 -10,38 H10 C12,30 14,14 10,-6Z', '#a3263c', { b: 3 }); cut(blob(0, 46, 12, 9, 5, .25), '#e8a0a0', { b: 2 }); }),
  }),
  /* вартовий кріт */
  guard: () => ({
    body: art([-46, -92, 46, 0], () => { for (const s of [-1, 1]) cut(box(s * 14 - 13, -12, 26, 12, 4), N.ink, { b: 2 }); cut('M-20,-88 C-40,-66 -42,-26 -36,-8 H36 C42,-26 40,-66 20,-88Z', N.khaki, { f: 0 }); cut(box(-39, -44, 78, 10, 3), '#4a3a28', { b: 2 }); cut(box(-7, -45, 14, 12, 2), N.yellow, { b: 1 }); cut(box(-26, -74, 18, 15, 3), '#5f6c3e', { b: 2 }); }),
    head: art([-40, -66, 40, 12], () => { cut('M0,-48 C-26,-48 -34,-28 -30,-10 C-24,8 24,8 30,-10 C34,-28 26,-48 0,-48Z', '#564e66', { f: 0 }); cut(ell(0, -8, 17, 12), '#7a7088', { b: 2 }); cut(ell(0, -14, 8, 6.4), '#f29aa8', { b: 2 }); for (const s of [-1, 1]) line(`M${s * 20},-25 Q${s * 13},-20 ${s * 7},-25`, INK, 3); cut('M-34,-30 C-34,-66 34,-66 34,-30 C16,-37 -16,-37 -34,-30Z', '#5f6c3e', { f: 0 }); line('M-33,-31 C-16,-38 16,-38 33,-31', '#46502c', 3); }),
    arm: arm(34, 9, N.khaki, '#e8a0a0'),
  }),
  /* Морський Малюк — безекіпажний човник, носом праворуч */
  boat: () => ({
    body: art([-104, -58, 112, 14], () => { cut('M-98,-22 L-92,10 H54 C82,8 102,-6 108,-24 C70,-18 30,-20 -98,-22Z', '#2c3a52', { f: 10, in: () => { c.fillStyle = N.sea; c.fillRect(-110, -8, 240, 6); c.fillStyle = N.yellow; c.fillRect(-110, -2, 240, 6); } }); cut('M-70,-22 L-60,-38 H18 L40,-21Z', '#3f5170', { f: -10, b: 3 }); line('M-38,-38 V-54 M-48,-54 H-28', N.silver, 3.4); cut(ell(-38, -52, 6), N.ink, { b: 1 }); cut(box(0, -48, 20, 12, 3), N.ink, { b: 2 }); cut(ell(18, -42, 5.4), '#8fe8f0', { b: 1 }); for (const x of [60, 78]) { cut(ell(x, -15, 7.4, 8), '#fff', { b: 1 }); eye(x + 1.6, -14, 4.6); } line('M62,1 Q72,6 84,-3', '#fff', 2.6); paw(-76, -30, 0, N.yellow); }),
  }),
  /* бичок-спостерігач під водою */
  goby: () => ({ body: art([-46, -44, 52, 26], () => { cut('M26,-2 L50,-22 L46,2 L50,22Z', '#c9803a', { b: 3 }); cut('M-42,2 C-38,-30 6,-34 32,-4 C10,26 -34,26 -42,2Z', '#e0a050', { f: 0, in: () => { for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(120,60,20,.3)'; c.fill(ell(-24 + i * 6, -12 + (i % 3) * 11, 4)); } } }); cut('M-16,-20 C-8,-40 12,-38 14,-18Z', '#c9803a', { b: 2 }); cut(ell(-24, -8, 9), '#fff', { b: 2 }); eye(-26, -7, 5); line('M-40,8 Q-30,14 -22,8', '#7a3f1a', 2.6); }) }),
};

/* ══ КУЛІ ══ розгортки: Страх (фіолетова хмара з переляканими очима) і морда Боцмана для обкладинки ══ */
function ballSkin(kind, mode) {
  const cv = mk(1024, 512), prevC = c, prevK = K; c = cv.getContext('2d'); K = 1; const cat = kind === 'cat';
  const g = c.createLinearGradient(0, 0, 0, 512); (cat ? ['#6a7590', '#5b6478', '#4a5266'] : ['#8a6ac8', '#6f4fae', '#4a3288']).forEach((q, i) => g.addColorStop(i / 2, q)); c.fillStyle = g; c.fillRect(0, 0, 1024, 512); c.lineCap = c.lineJoin = 'round'; const y = 232, open = mode === 'sing' || (mode === 'joy' && !cat);
  if (cat) { c.fillStyle = '#f4f4f0'; c.fill(P(`M512,${y - 62} C490,${y - 20} 400,${y - 4} 398,${y + 70} C410,${y + 190} 614,${y + 190} 626,${y + 70} C624,${y - 4} 534,${y - 20} 512,${y - 62}Z`)); }
  else { srand(6); for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(20,0,60,.12)'; c.fill(ell(rnd(1024), rnd(512), rnd(14, 46), rnd(10, 26))); } }
  for (const s of [-1, 1]) {
    const x = 512 + s * 60; if (mode === 'blink' || (mode === 'joy' && cat)) { c.strokeStyle = cat ? INK : '#fff'; c.lineWidth = 9; c.beginPath(); c.arc(x, y + (cat ? 12 : -8), 26, Math.PI * (cat ? 1.12 : .12), Math.PI * (cat ? 1.88 : .88)); c.stroke(); }
    else { c.fillStyle = cat ? N.yellow : '#fff'; c.fill(ell(x, y, cat ? 32 : 40, cat ? 36 : 46)); c.fillStyle = INK; c.fill(cat ? ell(x - s * 2, y + 2, 14, 29) : ell(x - s * 5, y + 4, 9, 11)); c.fillStyle = '#fff'; c.fill(ell(x + 6, y - 11, cat ? 8 : 3)); }
    c.strokeStyle = cat ? '#343c50' : '#2f1f60'; c.lineWidth = 10; c.beginPath(); c.moveTo(x - 26, y - 58 - (cat ? s * 7 : -s * 9) * -1); c.lineTo(x + 26, y - 58 + (cat ? s * 7 : -s * 9) * -1); c.stroke();
  }
  if (cat) { c.fillStyle = '#e8707c'; c.fill(poly([[496, y + 42], [528, y + 42], [512, y + 60]])); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(512, y + 60); c.lineTo(512, y + 74); c.moveTo(472, y + 76); c.quadraticCurveTo(494, y + 100, 512, y + 74); c.quadraticCurveTo(530, y + 100, 552, y + 76); c.stroke(); c.lineWidth = 4; for (const s of [-1, 1]) for (const d of [-10, 6, 22]) { c.beginPath(); c.moveTo(512 + s * 60, y + 62 + d * .5); c.lineTo(512 + s * 140, y + 56 + d * 1.5); c.stroke(); } }
  else { c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); if (open) { c.fillStyle = '#2f1f60'; c.fill(ell(512, y + 92, 30, 34)); } else { c.moveTo(466, y + 88); for (let i = 0; i < 6; i++) c.lineTo(474 + i * 16, y + 88 + (i % 2 ? 11 : -9)); c.stroke(); } c.fillStyle = '#a8e4ff'; c.fill(P(`M650,${y - 60} c16,26 22,44 0,48 c-22,-4 -16,-22 0,-48Z`)); }
  c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, 1024, 512); c = prevC; K = prevK; return cv;
}
