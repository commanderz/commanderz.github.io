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

/* ── курортна палітра й оздоби цієї книжки ── */
const N = {
  sea: '#19a7b0', deep: '#0f5f78', foam: '#c9f3ee', pink: '#ff5f8f', rose: '#c92f6b', orange: '#ff8a3c', lemon: '#ffd84d', cream: '#fff3dc',
  violet: '#5b2a86', night: '#1d1240', sand: '#f6d9a0', mint: '#8be0c4', steel: '#8d9ab5', silver: '#dfe8f2', ink: '#24133a', wood: '#a8623a',
};
function star(x, y, r, col, n = 5, k = .45, rot = -Math.PI / 2) { const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } c.fillStyle = col; c.fill(poly(p)); }
/* оздоба: рейки зі шпалами та хвилька */
function rails(x, y, w, h, a = N.deep, b = N.pink) {
  c.fillStyle = b; const n = Math.round(w / (h * .75)); for (let i = 0; i < n; i++) c.fillRect(x + w * (i + .3) / n, y, w / n * .4, h);
  c.fillStyle = a; c.fillRect(x, y + h * .18, w, h * .16); c.fillRect(x, y + h * .66, w, h * .16);
}
const waves = (x, y, w, col, lw = 3, s = 24) => { let d = `M${x},${y}`; for (let i = 0; i < w / s; i++) d += ` q${s / 4},${-s * .32} ${s / 2},0 q${s / 4},${s * .32} ${s / 2},0`; line(d, col, lw); };
const shades = (x, y, s, col = N.ink) => { // темні окуляри
  for (const q of [-1, 1]) { cut(`M${x + q * 3 * s},${y - 7 * s} L${x + q * 27 * s},${y - 9 * s} C${x + q * 29 * s},${y + 7 * s} ${x + q * 20 * s},${y + 12 * s} ${x + q * 13 * s},${y + 10 * s} C${x + q * 5 * s},${y + 9 * s} ${x + q * 3 * s},${y + 2 * s} ${x + q * 3 * s},${y - 7 * s}Z`, col, { b: 2, in: () => { c.fillStyle = 'rgba(255,120,170,.55)'; c.fillRect(x - 40 * s, y + 2 * s, 80 * s, 20 * s); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill(poly([[x + q * 15 * s - 5 * s, y + 9 * s], [x + q * 15 * s + 3 * s, y - 10 * s], [x + q * 15 * s + 8 * s, y - 10 * s], [x + q * 15 * s, y + 9 * s]])); } }); } line(`M${x - 4 * s},${y - 6 * s} L${x + 4 * s},${y - 6 * s}`, col, 3 * s);
};
const hibiscus = (x, y, r, a = '#fff', b = N.lemon) => { for (let i = 0; i < 5; i++) { c.fillStyle = a; c.fill(ell(x + Math.cos(i * TAU / 5 - 1.57) * r * .55, y + Math.sin(i * TAU / 5 - 1.57) * r * .55, r * .48, r * .4, i * TAU / 5 - 1.57)); } c.fillStyle = b; c.fill(ell(x, y, r * .26)); };

/* ══ ПЕРСОНАЖІ ══ */
const cast = {
  /* видра Рута — водійка трамвая */
  ruta: () => ({
    body: art([-46, -122, 46, 0], () => {
      for (const s of [-1, 1]) cut(ell(s * 17, -6, 19, 8), '#6b4030', { f: s * 17 });
      cut('M-31,-66 C-38,-34 -36,-14 -33,-10 L-4,-10 L0,-34 L4,-10 L33,-10 C36,-14 38,-34 31,-66Z', '#1f8f98', { f: 0 });
      torso({ h: 116, b: 56, sw: 20, bw: 32, col: N.cream, in: () => { c.fillStyle = N.pink; for (let y = -112; y < -50; y += 13) c.fillRect(-60, y, 120, 5.5); } });
      cut('M-19,-88 L19,-88 L24,-50 L-24,-50Z', '#1f8f98', { f: 0 }); cut(box(-11, -78, 22, 17, 3), '#27a7b0', { b: 2 }); line('M-18,-86 L-21,-116 M18,-86 L21,-116', '#1f8f98', 7); for (const s of [-1, 1]) cut(ell(s * 16, -85, 3.4), N.lemon, { b: 1 });
      line('M4,-74 L4,-92', N.silver, 4); cut(ell(4, -94, 5.4), N.silver, { b: 1 });
    }),
    head: art([-44, -72, 44, 12], () => {
      for (const s of [-1, 1]) cut(ell(s * 29, -52, 9), '#7c4c36', { b: 3 });
      cut('M0,-68 C-28,-68 -40,-46 -37,-24 C-34,0 -14,8 0,8 C14,8 34,0 37,-24 C40,-46 28,-68 0,-68Z', '#8f5a3f', { f: 0 });
      cut('M0,-32 C-14,-36 -31,-26 -30,-12 C-28,4 -12,7 0,7 C12,7 28,4 30,-12 C31,-26 14,-36 0,-32Z', '#f3d9b8', { f: 0, b: 3 });
      eye(-15, -38, 5.4); eye(15, -38, 5.4); cheek(-25, -20, 6); cheek(25, -20, 6); cut('M-8,-27 C-8,-33 8,-33 8,-27 C8,-22 3,-19 0,-19 C-3,-19 -8,-22 -8,-27Z', N.ink, { b: 2 });
      line('M0,-19 V-14 M-11,-13 Q-5,-5 0,-14 Q5,-5 11,-13', N.ink, 2.4); line('M-22,-13 L-42,-17 M-22,-9 L-41,-6 M22,-13 L42,-17 M22,-9 L41,-6', '#fff3dc', 1.3);
      cut('M-37,-46 C-30,-70 30,-70 37,-46 C18,-54 -18,-54 -37,-46Z', N.pink, { f: 0, in: () => { for (let i = -4; i < 5; i++) star(i * 8, -56 + Math.abs(i) * 1.6, 2.5, '#fff'); } }); shades(0, -62, .82);
    }),
    arm: arm(44, 10, N.cream, '#8f5a3f', { cuff: N.pink }),
    tail: art([-6, -26, 66, 16], () => cut('M0,10 C26,14 46,6 62,-20 C46,-24 24,-12 0,-8Z', '#7c4c36', { b: 3 })),
  }),
  /* пелікан Жора — діджей «Дзьоб-ФМ», профіль праворуч */
  zhora: () => ({
    body: art([-56, -118, 52, 0], () => {
      for (const x of [-10, 12]) { line(`M${x},-34 V-5`, N.orange, 6); cut(`M${x - 7},0 L${x + 2},-10 L${x + 17},0Z`, N.orange, { b: 2 }); }
      cut('M-6,-114 C-40,-104 -52,-66 -40,-40 C-26,-22 18,-22 34,-42 C48,-68 34,-104 14,-114Z', '#fff8ee', { f: 0 });
      cut('M-9,-108 C-40,-98 -49,-68 -42,-46 C-22,-32 18,-32 38,-46 C46,-70 34,-98 16,-108 L6,-88Z', N.sea, { f: 2, in: () => { [[-26, -80, 11], [-8, -56, 10], [20, -76, 11], [28, -50, 8], [-34, -52, 7]].forEach(q => hibiscus(...q, N.cream, N.orange)); [[-14, -92], [6, -66], [-24, -62]].forEach(([x, y]) => petal(x, y, 15, 4, .7, N.lemon)); } });
    }),
    head: art([-34, -84, 98, 14], () => {
      cut('M-12,12 C-24,-10 -22,-28 -22,-44 C-22,-68 -6,-78 8,-76 C26,-74 32,-60 28,-46 C24,-30 14,-22 14,12Z', '#fff8ee', { f: 0 });
      cut('M-20,-62 C-28,-72 -30,-78 -32,-82 C-20,-82 -10,-80 -2,-76Z', '#fff8ee', { b: 2 });
      cut('M22,-60 C48,-58 78,-46 95,-32 C97,-26 90,-26 86,-30 C62,-42 42,-44 22,-44Z', N.orange, { b: 3, in: () => { c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(poly([[22, -60], [95, -34], [22, -52]])); } });
      cut(ell(13, -56, 9.5, 10.5), '#fff', { b: 2 }); eye(16, -55, 5.6); line('M4,-70 Q14,-75 24,-68', '#d8a05a', 3.2); cheek(4, -40, 6);
      line('M-14,-50 C-22,-84 20,-94 22,-74', N.ink, 5); cut(ell(-12, -50, 11, 13), N.pink, { b: 3 }); cut(ell(-12, -50, 6, 8), N.ink, { b: 1 });
    }),
    jaw: art([12, -50, 90, 8], () => cut('M18,-47 C44,-44 66,-40 86,-29 C76,-8 48,4 30,-6 C18,-14 16,-32 18,-47Z', '#ffb65c', { b: 3, in: () => { for (let i = 0; i < 3; i++) line(`M${28 + i * 12},-40 q-4,18 4,${32 - i * 5}`, 'rgba(200,90,30,.4)', 2); } }), { edge: 2.4 }),
    arm: art([-34, -12, 18, 66], () => { cut('M4,-10 C20,8 12,40 -4,58 C-16,66 -28,60 -26,50 C-34,40 -20,8 4,-10Z', '#fff8ee', { f: -6, in: () => line('M-20,56 L-8,28 M-8,56 L2,30', 'rgba(130,120,150,.4)', 2) }); cut('M4,-10 C16,0 16,16 10,28 C-6,28 -20,22 -22,14 C-16,2 -6,-4 4,-10Z', N.sea, { b: 2, in: () => hibiscus(-4, 12, 9, N.cream, N.orange) }); }),
    tail: art([-52, -20, 8, 16], () => { for (const a of [-.25, 0, .25]) at(0, 0, 1, () => cut('M0,-7 C-20,-12 -38,-8 -48,0 C-38,8 -20,10 0,7Z', '#efe4da', { b: 2 }), a); }),
  }),
  /* краб Мільйонко — забудовник */
  crab: () => ({
    body: art([-74, -96, 74, 0], () => {
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(`M${s * (30 + i * 8)},-30 q${s * 20},${-6 + i * 4} ${s * (18 + i * 3)},${29}`, '#a82a3a', 7);
      cut('M0,-88 C-46,-88 -66,-62 -62,-40 C-56,-12 -26,-6 0,-6 C26,-6 56,-12 62,-40 C66,-62 46,-88 0,-88Z', '#e0483f', { f: 0 });
      cut('M-61,-44 C-30,-34 30,-34 61,-44 C58,-12 26,-4 0,-4 C-26,-4 -58,-12 -61,-44Z', N.violet, { f: 0, in: () => { for (let i = -8; i < 9; i++) line(`M${i * 9},-50 V0`, 'rgba(255,255,255,.16)', 1.6); } });
      cut('M-14,-41 L0,-8 L14,-41 Q0,-37 -14,-41Z', '#fff', { b: 2 }); cut('M-5,-38 L5,-38 L7,-18 L0,-10 L-7,-18Z', N.lemon, { f: 0, b: 2 }); line('M-34,-28 Q-20,-16 -8,-20', N.lemon, 2.4);
      cheek(-34, -56, 8); cheek(34, -56, 8); line('M-16,-54 Q0,-46 16,-56', N.ink, 3);
    }),
    head: art([-44, -92, 44, 8], () => {
      for (const s of [-1, 1]) { line(`M${s * 15},6 L${s * 18},-20`, '#e0483f', 7); cut(ell(s * 18, -26, 12, 13), '#fff', { b: 3 }); eye(s * 16, -25, 6); } line('M-32,-40 L-8,-34 M32,-40 L8,-34', '#8f1f30', 4.4);
      line(ell(18, -26, 15, 16), N.lemon, 2.6); line('M31,-18 q8,12 2,24', N.lemon, 1.6);
      cut(ell(0, -42, 38, 7), N.ink, { b: 3 }); cut('M-24,-44 L-27,-88 Q0,-94 27,-88 L24,-44 Q0,-39 -24,-44Z', N.ink, { f: 0, in: () => { c.fillStyle = N.lemon; c.fillRect(-40, -56, 80, 9); } });
    }),
    arm: art([-26, -64, 30, 12], () => { cut('M-7,6 C-10,-10 -8,-20 -2,-28 L10,-22 C6,-12 8,-2 7,6Z', '#e0483f', { b: 3 }); cut('M2,-22 C-24,-24 -26,-52 -6,-60 C-10,-46 -2,-42 4,-44 C6,-50 14,-60 24,-56 C32,-40 22,-22 2,-22Z', '#f05a4c', { f: 4, b: 3 }); }),
  }),
  /* чайка-патрульна на моторолері, профіль ліворуч */
  gull: () => ({
    body: art([-66, -110, 62, 0], () => {
      cut('M-46,-20 L-52,-62 L-40,-64 L-30,-34 L16,-34 C20,-52 46,-54 54,-38 L56,-18 L30,-14 L-20,-14Z', '#f3f7fb', { f: 0, in: () => { c.fillStyle = '#2f6fd0'; c.fillRect(-60, -30, 130, 8); } });
      line('M-52,-62 L-62,-68', N.ink, 5); cut(ell(-54, -50, 7), N.lemon, { b: 2 }); cut(box(10, -56, 42, 9, 4), N.ink, { b: 2 });
      cut('M6,-56 C-10,-64 -14,-92 2,-104 C22,-108 40,-86 46,-54 C34,-48 16,-50 6,-56Z', '#fff', { f: 14 }); cut('M16,-90 C38,-84 50,-66 58,-50 C40,-50 20,-62 12,-78Z', '#9fb0cc', { b: 3 }); line('M4,-80 L-42,-62', '#9fb0cc', 9);
    }),
    head: art([-52, -56, 28, 10], () => {
      cut('M0,6 C-18,4 -24,-14 -18,-28 C-10,-42 16,-42 20,-22 C22,-6 14,6 0,6Z', '#fff', { f: 0 }); cut('M-18,-20 L-48,-12 L-44,-5 L-16,-8Z', N.orange, { b: 2 }); eye(-8, -20, 5); line('M-18,-30 L-2,-27', '#55617e', 3);
      cut('M-24,-30 C-20,-50 20,-52 24,-30 C10,-36 -8,-36 -24,-30Z', '#234a9c', { f: 0 }); cut('M-26,-29 C-14,-35 0,-35 6,-32 L-4,-27Z', N.ink, { b: 2 }); star(0, -41, 5, N.lemon);
    }),
    wheel: art([-16, -16, 16, 16], () => { cut(ell(0, 0, 15), N.ink, { b: 2 }); cut(ell(0, 0, 8), N.silver, { b: 1 }); for (let i = 0; i < 3; i++) at(0, 0, 1, () => line('M-8,0 H8', N.steel, 2), i * TAU / 6); }, { edge: 1.6 }),
    lamp: art([-10, -18, 10, 4], () => { cut('M-8,2 V-6 C-8,-18 8,-18 8,-6 V2Z', '#4f9dff', { b: 1, f: 0 }); }, { edge: 1.4 }),
  }),
  /* бабця Зоя, крокодилиха з плетивом; дивиться ліворуч */
  zoya: () => ({
    body: art([-92, -84, 104, 4], () => {
      cut('M-60,2 C-74,-34 -46,-70 -10,-74 C40,-78 78,-40 98,2Z', '#3f9a5c', { f: 0, in: () => { for (let i = 0; i < 26; i++) { c.strokeStyle = 'rgba(20,80,50,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(-50 + (i * 31 % 140), -8 - (i * 17 % 62), 5, 0, Math.PI); c.stroke(); } } });
      for (let i = 0; i < 6; i++) cut(poly([[-8 + i * 17, -73 + i * i * 1.9], [3 + i * 17, -84 + i * i * 2.1], [12 + i * 17, -70 + i * i * 2.4]]), '#2f7a48', { b: 2 });
      cut('M-64,-10 C-62,-46 -34,-66 -8,-66 C10,-50 10,-22 0,2 L-62,2Z', N.rose, { f: -30, in: () => { for (let y = -60; y < 0; y += 12) for (let x = -64; x < 12; x += 14) hibiscus(x + (y % 24 ? 7 : 0), y, 5, '#ffc6d6', N.lemon); } });
      cut('M-88,-24 L-46,-26 L-44,4 L-86,4Z', N.lemon, { f: -66, in: () => { for (let y = -20; y < 4; y += 6) line(`M-90,${y} q6,-5 12,0 q6,5 12,0 q6,-5 12,0 q6,5 12,0`, 'rgba(200,110,20,.55)', 2); } }); line('M-92,-44 L-58,-16 M-42,-46 L-74,-16', N.silver, 3.4); cut(ell(-54, -24, 8), '#3f9a5c', { b: 2 }); cut(ell(-76, -26, 8), '#3f9a5c', { b: 2 });
    }),
    head: art([-98, -58, 32, 12], () => {
      cut('M20,8 C30,-20 22,-44 0,-46 C-16,-48 -24,-38 -34,-32 C-54,-28 -80,-28 -94,-22 C-98,-12 -90,-8 -80,-8 L-20,-6 C-10,0 6,8 20,8Z', '#4bae69', { in: () => facet([[-94, -30], [-30, -36], [10, -50], [0, -30], [-94, -18]], .16) });
      cut(ell(-88, -25, 5, 4), '#2f7a48', { b: 1 }); for (let i = 0; i < 5; i++) cut(poly([[-78 + i * 12, -9], [-70 + i * 12, -9], [-74 + i * 12, -1]]), '#fff', { b: 1 });
      cut(ell(-8, -36, 12), '#fff6e2', { b: 2 }); eye(-11, -35, 5.4); line(ell(-9, -36, 14), N.lemon, 2.8); line('M5,-38 L20,-42', N.lemon, 2.6); cheek(-20, -17, 6);
      cut('M-14,-46 C-8,-60 22,-58 28,-34 C32,-12 28,4 22,10 C18,-14 10,-38 -14,-46Z', N.lemon, { b: 3, in: () => { [[4, -48], [18, -34], [24, -14]].forEach(([x, y]) => hibiscus(x, y, 6, N.pink, '#fff')); } });
    }),
  }),
  flamingo: () => ({
    body: art([-34, -96, 40, 0], () => { line('M0,-44 V-2 M8,-44 L18,-26 L6,-18', N.rose, 3.6); line('M-8,-1 H8', N.rose, 4); cut('M-26,-66 C-22,-88 20,-86 34,-54 C20,-38 -16,-38 -26,-66Z', N.pink, { f: 2 }); cut('M-4,-70 C14,-74 28,-62 36,-50 C20,-46 2,-52 -4,-70Z', '#ff8fb0', { b: 2 }); }),
    head: art([-40, -74, 18, 8], () => { line('M0,2 C-22,-10 14,-34 -6,-54', N.pink, 9); cut(ell(-8, -58, 11, 10), N.pink, { b: 3 }); cut('M-16,-62 C-30,-62 -36,-50 -30,-40 C-26,-46 -20,-50 -14,-52Z', '#fff3dc', { b: 2 }); cut('M-33,-52 C-34,-44 -32,-40 -30,-39 C-28,-44 -26,-46 -24,-48Z', N.ink, { b: 1 }); eye(-9, -60, 3); }),
  }),
};

/* ══ СОНЦЕ в темних окулярах ══ розгортка кулі ══ */
function sunSkin(mode) {
  const cv = mk(1024, 512), prevC = c, prevK = K; c = cv.getContext('2d'); K = 1;
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#ffe15c'); g.addColorStop(.5, '#ffb43c'); g.addColorStop(1, '#ff6f61'); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,95,143,.34)'; c.fillRect(0, 338 + i * 28, 1024, 4 + i * 3); }
  c.lineCap = c.lineJoin = 'round'; const y = 232; cheek(400, y + 56, 30, 'rgba(255,70,90,.5)'); cheek(624, y + 56, 30, 'rgba(255,70,90,.5)');
  const lift = mode === 'joy' ? -34 : mode === 'blink' ? 7 : 0;
  if (lift < 0) for (const s of [-1, 1]) { c.strokeStyle = N.ink; c.lineWidth = 9; c.beginPath(); c.arc(512 + s * 58, y + 22, 24, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
  shades(512, y + lift - (lift < 0 ? 22 : 0), 3.5);
  if (mode === 'sing') { c.fillStyle = '#8f1f45'; c.beginPath(); c.ellipse(512, y + 84, 24, 28, 0, 0, TAU); c.fill(); c.fillStyle = '#ff8f9a'; c.beginPath(); c.ellipse(512, y + 98, 15, 10, 0, 0, TAU); c.fill(); }
  else { c.strokeStyle = '#8f1f45'; c.lineWidth = 9; c.beginPath(); mode === 'sad' ? c.arc(512, y + 108, 28, Math.PI * 1.2, Math.PI * 1.8) : c.arc(505, y + 48, 40, Math.PI * .1, Math.PI * .84); c.stroke(); }
  c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, 1024, 512); c = prevC; K = prevK; return cv;
}
