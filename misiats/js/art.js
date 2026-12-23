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

/* ── нічна палітра й оздоби цієї книжки ── */
const N = {
  night: '#17153a', plum: '#2a1f4f', violet: '#4b3591', lilac: '#b9a3e8', teal: '#1d7a86', mint: '#8fe0c8',
  coral: '#ff7a66', rose: '#d9477a', moon: '#ffeeb0', gold: '#f2c14e', silver: '#dfe6f5', steel: '#8b97bd', ink: '#1a1330',
};
function star(x, y, r, col, n = 5, k = .45, rot = -Math.PI / 2) { // зірочка без тіні
  const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
  c.fillStyle = col; c.fill(poly(p));
}
const crescent = (x, y, r, k = .55) => { const p = new Path2D(); p.arc(x, y, r, Math.PI * .28, Math.PI * 1.72); const a = Math.PI * 1.72, b = Math.PI * .28; p.quadraticCurveTo(x - r * k + r * .35, y, x + Math.cos(b) * r, y + Math.sin(b) * r); p.closePath(); return p; };
/* оздоба: фази місяця між зірками */
function phases(x, y, w, h, a = N.violet, b = N.coral) {
  const n = Math.max(3, Math.round(w / (h * 1.9)) | 1), s = w / n, r = h * .42;
  for (let i = 0; i < n; i++) {
    const cx = x + s * (i + .5), cy = y + h / 2, f = 1 - Math.abs(i - (n - 1) / 2) / ((n - 1) / 2 || 1);
    c.fillStyle = a; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(cx, cy, r * .8, 0, TAU); c.clip(); c.fillStyle = PAPER; c.beginPath(); c.arc(cx + (i < n / 2 ? 1 : -1) * r * 1.7 * (1 - f), cy, r * .8, 0, TAU); c.fill(); c.restore();
    if (i) star(x + s * i, cy, h * .2, b, 4, .35);
  }
}

/* ══ ПЕРСОНАЖІ ══ кожен — набір окремих паперових деталей ══ */
const feather = (x, y, len, w, a, col, tip) => { c.save(); c.translate(x, y); c.rotate(a); cut(`M0,${-w * .4} C${len * .4},${-w} ${len * .85},${-w * .8} ${len},0 C${len * .85},${w * .7} ${len * .4},${w * .8} 0,${w * .4}Z`, col, { b: 3, s: .3, in: () => { c.fillStyle = tip; c.fillRect(len * .72, -w * 2, len, w * 4); } }); line(`M4,0 L${len * .9},0`, 'rgba(255,255,255,.22)', 1.2); c.restore(); };
const cast = {
  /* Сорока Скрекотуля дивиться праворуч; пілотські окуляри, коралова хустинка, торба на здобич */
  magpie: () => ({
    body: art([-52, -132, 56, 0], () => {
      for (const x of [-9, 13]) { line(`M${x},-40 L${x + 2},-5`, '#e58a3c', 5); line(`M${x - 9},-2 L${x + 2},-6 L${x + 15},-2 M${x + 2},-6 L${x + 5},-1`, '#e58a3c', 4); }
      cut('M-6,-128 C-38,-118 -50,-84 -42,-56 C-34,-32 -4,-26 18,-34 C44,-46 50,-84 36,-108 C28,-122 12,-132 -6,-128Z', '#221d3d', { f: 4 });
      cut('M22,-100 C42,-92 44,-58 24,-42 C6,-30 -16,-36 -20,-52 C-12,-70 0,-92 22,-100Z', '#fffdf6', { b: 4, f: 14 });
      line('M-22,-116 C-4,-96 18,-74 38,-62', '#8a4f2c', 5);
      cut('M22,-72 L52,-66 L50,-36 C38,-28 26,-32 20,-42Z', '#b0683a', { f: 37 }); cut('M20,-74 L54,-67 L51,-52 C40,-46 28,-52 19,-60Z', '#c98148', { b: 3 }); star(38, -58, 5, N.moon);
    }),
    head: art([-40, -66, 74, 14], () => {
      cut('M-12,-52 C-22,-62 -30,-60 -36,-64 C-32,-52 -28,-46 -20,-40Z', '#221d3d', { b: 3 });
      cut('M0,-56 C-24,-56 -32,-34 -28,-16 C-24,4 -8,10 8,8 C28,6 36,-12 34,-28 C32,-46 18,-56 0,-56Z', '#2a2349', { f: 0 });
      cut('M28,-36 C46,-38 62,-26 72,-14 C54,-16 42,-14 28,-14Z', '#4a4668', { b: 3, in: () => { c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(poly([[28, -36], [72, -14], [30, -26]])); } });
      cut(ell(12, -26, 13, 14), '#fffdf6', { b: 3 }); c.fillStyle = N.teal; c.beginPath(); c.arc(15, -25, 9, 0, TAU); c.fill(); eye(16, -25, 6); line('M0,-42 Q14,-49 27,-38', '#fffdf6', 3.4);
      line('M-30,-34 C-20,-50 -4,-56 8,-55', '#8a4f2c', 7); for (const [x, y] of [[-8, -52], [12, -56]]) { cut(ell(x, y, 11, 9, -.15), '#c98148', { b: 3 }); cut(ell(x, y, 7.5, 6, -.15), '#8fe0e8', { b: 1, in: () => { c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(poly([[x - 8, y + 4], [x + 1, y - 8], [x + 5, y - 8], [x - 4, y + 6]])); } }); }
      cheek(0, -10, 6.5, 'rgba(255,122,102,.75)');
      cut('M-26,-2 C-10,12 14,12 30,-2 L33,6 C16,20 -14,20 -30,6Z', N.coral, { f: 2, b: 3, in: () => { c.fillStyle = '#fff'; for (let i = -4; i < 5; i++) { c.beginPath(); c.arc(i * 7.5, 8 - Math.abs(i) * 1.3, 1.7, 0, TAU); c.fill(); } } });
    }),
    jaw: art([18, -20, 64, 2], () => { cut('M22,-15 L60,-13 C50,-3 36,0 24,-4Z', '#3b3758', { b: 2 }); cut('M26,-14 L52,-13 C44,-8 34,-7 26,-9Z', N.coral, { s: 0 }); }, { edge: 2 }),
    arm: art([-46, -14, 18, 74], () => { // крило
      cut('M4,-12 C20,4 16,34 2,54 C-8,66 -26,72 -42,70 C-40,40 -34,2 4,-12Z', '#2f3f8a', { f: -8, in: () => { c.fillStyle = 'rgba(80,210,200,.45)'; c.fill(poly([[-50, 80], [-6, 30], [20, 60], [0, 90]])); } });
      cut('M4,-12 C18,2 16,18 8,28 C-6,28 -20,20 -24,8 C-18,0 -8,-8 4,-12Z', '#fffdf6', { b: 3 }); line('M-30,62 L-12,30 M-18,62 L-4,34 M-6,54 L4,34', 'rgba(255,255,255,.35)', 1.8);
    }),
    tail: art([-116, -26, 14, 26], () => { feather(6, 4, 100, 11, Math.PI - .12, '#2b4a8f', '#2a7f8f'); feather(6, 0, 118, 12, Math.PI, '#2f3f8a', '#33a39a'); feather(6, -5, 96, 11, Math.PI + .14, '#2a2f6b', '#5b4aa8'); }),
  }),
  owl: () => ({
    body: art([-52, -104, 52, 0], () => {
      for (const x of [-15, 15]) cut(blob(x, -4, 13, 5, 5, .2), '#e58a3c', { b: 2 });
      cut('M0,-100 C-40,-96 -52,-54 -42,-22 C-34,-4 34,-4 42,-22 C52,-54 40,-96 0,-100Z', '#8a5f9e', { f: 0 });
      cut('M0,-84 C-24,-80 -32,-48 -26,-24 C-20,-10 20,-10 26,-24 C32,-48 24,-80 0,-84Z', '#f1dff0', { f: 0, b: 3, in: () => { for (let j = 0; j < 6; j++) for (let i = -3; i < 4; i++) petal(i * 11 + (j % 2) * 5.5, -72 + j * 11, 9, 4, Math.PI / 2, '#c9a3cf'); } });
      cut('M-34,-90 C-14,-74 14,-74 34,-90 L38,-76 C16,-58 -16,-58 -38,-76Z', N.teal, { f: 0, in: () => { for (let i = -5; i < 6; i++) star(i * 8, -72 - Math.abs(i) * 1.2, 2.6, N.moon); } });
    }),
    head: art([-52, -76, 52, 12], () => {
      cut('M-44,-34 L-46,-74 L-20,-58 C-8,-62 8,-62 20,-58 L46,-74 L44,-34 C44,-4 24,10 0,10 C-24,10 -44,-4 -44,-34Z', '#9a6fae', { f: 0 });
      for (const s of [-1, 1]) { cut(ell(s * 19, -30, 20), '#f6e9f5', { b: 3 }); line(ell(s * 19, -30, 17), N.gold, 3.6); eye(s * 18, -29, 7.5); } line('M-3,-32 Q0,-36 3,-32', N.gold, 3.4);
      cut('M-6,-20 L6,-20 L0,-6Z', '#e58a3c', { f: 0, b: 2 }); line('M-32,-52 Q-20,-60 -8,-55 M32,-52 Q20,-60 8,-55', '#5d3f70', 4);
    }),
    arm: art([-16, -10, 16, 62], () => cut('M0,-8 C16,4 14,40 0,60 C-14,40 -16,4 0,-8Z', '#6f4886', { f: 2, in: () => line('M-6,44 V16 M0,52 V20 M6,44 V16', 'rgba(255,255,255,.25)', 2) })),
  }),
  hedgehog: () => ({
    body: art([-62, -112, 62, 0], () => {
      const p = []; for (let i = 0; i <= 34; i++) { const a = Math.PI * (1.12 - i / 34 * 1.24), r = i % 2 ? 58 : 46; p.push([Math.cos(a) * r, -50 - Math.sin(a) * r * 1.02]); } cut(poly([...p, [44, -4], [-44, -4]]), '#6b4a4a', { f: 0, in: () => { for (let k = 1; k < 4; k++) for (let i = 0; i < 12; i++) { const a = Math.PI * (i + k * .5) / 12, r = 50 - k * 9; line(`M${Math.cos(a) * r},${-50 - Math.sin(a) * r} l${Math.cos(a) * 8},${-Math.sin(a) * 8}`, 'rgba(255,220,190,.4)', 2.2); } } });
      cut('M0,-70 C-28,-70 -34,-36 -30,-12 C-20,-2 20,-2 30,-12 C34,-36 28,-70 0,-70Z', '#f3d3b0', { f: 0, b: 4 });
      cut('M-31,-38 C-10,-30 10,-30 31,-38 L31,-10 C10,-2 -10,-2 -31,-10Z', N.coral, { f: 0, in: () => { for (const y of [-26, -15]) line(`M-40,${y - 4} Q0,${y + 5} 40,${y - 4}`, '#fff3dc', 3.4); } });
      for (const x of [-15, 15]) cut(ell(x, -4, 12, 6), '#c98a68', { b: 2 });
    }),
    head: art([-36, -46, 36, 10], () => { cut('M0,-42 C-24,-40 -32,-22 -28,-8 C-20,8 20,8 28,-8 C32,-22 24,-40 0,-42Z', '#f8dfc0', { f: 0, b: 4 }); eye(-12, -20, 4.8); eye(12, -20, 4.8); cheek(-19, -8, 6); cheek(19, -8, 6); cut(ell(0, -11, 6.5, 5.4), N.ink, { b: 2 }); line('M-7,-2 Q0,4 7,-2', '#8a4f3c', 2.2); }),
    arm: arm(30, 8, N.coral, '#c98a68'),
  }),
  frog: () => ({
    body: art([-48, -62, 48, 0], () => { cut('M-44,-2 C-50,-26 -32,-30 -26,-14Z', '#2f8f62', { f: -34 }); cut('M44,-2 C50,-26 32,-30 26,-14Z', '#2f8f62', { f: 34 }); cut('M0,-60 C-28,-58 -34,-22 -28,-4 L28,-4 C34,-22 28,-58 0,-60Z', '#49b37a', { f: 0 }); cut('M0,-50 C-17,-48 -21,-20 -17,-6 L17,-6 C21,-20 17,-48 0,-50Z', '#d9f2b4', { f: 0, b: 2 }); for (const x of [-22, 22]) cut(ell(x, -3, 14, 5), '#3da06c', { b: 2 }); cut('M-13,-50 L0,-43 L-13,-36Z', N.rose, { b: 2 }); cut('M13,-50 L0,-43 L13,-36Z', N.rose, { b: 2 }); }),
    head: art([-40, -44, 40, 10], () => { for (const s of [-1, 1]) { cut(ell(s * 18, -30, 13), '#49b37a', { b: 3 }); cut(ell(s * 18, -31, 9), '#fffdf6', { b: 2 }); eye(s * 17, -30, 5.4); } cut('M0,-28 C-30,-28 -38,-12 -34,-2 C-24,12 24,12 34,-2 C38,-12 30,-28 0,-28Z', '#5cc488', { f: 0 }); line('M-22,-6 Q0,8 22,-6', '#1f5a42', 3); cheek(-25, -9, 5); cheek(25, -9, 5); }),
  }),
  mouse: () => ({
    body: art([-26, -58, 34, 0], () => { line('M14,-6 C34,-4 32,-22 26,-26', '#d99aa8', 4); cut('M0,-54 C-18,-46 -24,-14 -20,-2 L20,-2 C24,-14 18,-46 0,-54Z', '#8fb3e8', { f: 0, in: () => { for (let y = -46; y < 0; y += 12) for (let x = -18; x < 20; x += 12) star(x + (y % 24 ? 6 : 0), y, 2.6, '#fff'); } }); for (const x of [-9, 9]) cut(ell(x, -2, 8, 4), '#d99aa8', { b: 2 }); }),
    head: art([-38, -62, 38, 8], () => { for (const s of [-1, 1]) { cut(ell(s * 21, -28, 13), '#a8a2b8', { b: 3 }); cut(ell(s * 21, -27, 8), '#f0b6c0', { s: .1 }); } cut('M0,-34 C-20,-32 -24,-12 -18,-2 C-10,8 10,8 18,-2 C24,-12 20,-32 0,-34Z', '#bdb7cc', { f: 0 }); cut('M-17,-27 C-14,-52 4,-60 22,-46 C14,-44 14,-34 17,-27 C6,-32 -6,-32 -17,-27Z', '#8fb3e8', { f: 2 }); cut(ell(24, -45, 5), '#fff', { b: 2 }); eye(-8, -14, 4); eye(8, -14, 4); cut(ell(0, -6, 3.4, 2.8), N.rose, { b: 1 }); cheek(-13, -5, 4); cheek(13, -5, 4); }),
    arm: arm(18, 6, '#8fb3e8', '#d99aa8'),
  }),
  whale: () => ({
    body: art([-112, -92, 116, 6], () => {
      cut('M-104,4 C-112,-46 -74,-88 -22,-86 C36,-84 62,-46 92,-40 L106,4Z', '#3f6fb8', { f: -20, in: () => { c.fillStyle = 'rgba(160,220,255,.25)'; c.fill(ell(-50, -70, 40, 12, -.3)); } });
      cut('M-104,4 C-107,-18 -100,-32 -92,-36 C-60,-14 -10,-10 30,4Z', '#e3f0fb', { b: 3, in: () => { for (let i = 0; i < 6; i++) line(`M${-96 + i * 5},${-24 + i * 5} Q-50,${-6 + i * 5} 20,${6 + i * 5}`, 'rgba(63,111,184,.35)', 2); } });
      eye(-72, -42, 6); line('M-84,-54 Q-73,-61 -62,-54', '#234a86', 3.4); cheek(-58, -32, 8); cut('M-10,-18 C10,-20 26,-6 30,8 L6,8 C-2,0 -8,-8 -10,-18Z', '#2f5a9e', { b: 3 });
    }),
    tail: art([-14, -70, 62, 10], () => { cut('M-10,8 C6,0 14,-18 16,-36 C2,-42 -8,-54 -8,-66 C6,-64 18,-58 24,-48 C32,-58 44,-62 58,-60 C54,-44 42,-36 30,-34 C30,-14 22,2 12,8Z', '#3f6fb8', { f: 22 }); }),
    spout: art([-30, -70, 30, 4], () => { for (const s of [-1, 1]) cut(`M0,2 C${s * 2},-34 ${s * 6},-56 ${s * 24},-46 C${s * 30},-40 ${s * 22},-30 ${s * 18},-36 C${s * 10},-40 ${s * 7},-20 ${s * 5},2Z`, '#a8ddf5', { b: 2 }); cut(ell(0, -58, 5, 7), '#d8f2ff', { b: 1 }); }),
  }),
};

/* парасолькоплан: купол, кошик, гвинт */
const craft = {
  dome: (a, b) => art([-92, -78, 92, 74], () => {
    line('M0,-60 V70', '#7a4a2c', 5); line('M-62,-8 L-22,72 M62,-8 L22,72', 'rgba(255,240,210,.75)', 2.2);
    cut('M-86,-6 C-84,-54 -44,-72 0,-72 C44,-72 84,-54 86,-6 C74,-18 58,-18 44,-6 C30,-18 14,-18 0,-6 C-14,-18 -30,-18 -44,-6 C-58,-18 -74,-18 -86,-6Z', a, { f: 0, in: () => { c.fillStyle = b; c.fill(P('M0,-72 C-26,-66 -42,-38 -44,-4 L0,-4Z')); c.fill(P('M0,-72 C44,-70 82,-50 88,-4 L44,-4 C42,-38 26,-66 0,-72Z')); line('M0,-72 C-26,-66 -42,-38 -44,-4 M0,-72 V-4 M0,-72 C26,-66 42,-38 44,-4', 'rgba(255,255,255,.4)', 1.6); } }); cut(ell(0, -73, 5), N.gold, { b: 2 });
  }),
  basket: () => art([-60, -48, 74, 20], () => {
    cut('M-52,-40 L56,-40 C54,-8 42,14 30,14 L-28,14 C-40,14 -50,-8 -52,-40Z', '#b0683a', { f: 2, in: () => { for (let y = -30; y < 16; y += 9) line(`M-60,${y} ${Array.from({ length: 8 }, (_, i) => `Q${-52 + i * 16},${y + (i % 2 ? 5 : -5)} ${-44 + i * 16},${y}`).join(' ')}`, 'rgba(70,30,20,.45)', 2.4); } });
    cut(box(-58, -46, 120, 10, 5), '#d79a5a', { f: 2 }); cut(ell(2, -14, 15), N.gold, { b: 3 }); star(2, -14, 11, N.rose); cut(box(58, -34, 16, 8, 3), '#7a4a2c', { b: 2 });
  }),
  prop: () => art([-34, -34, 34, 34], () => { for (let i = 0; i < 3; i++) at(0, 0, 1, () => cut('M0,0 C8,-10 12,-28 4,-33 C-6,-34 -8,-14 0,0Z', '#fff3dc', { f: 2, b: 2 }), i * TAU / 3); cut(ell(0, 0, 6), N.coral, { b: 2 }); }, { edge: 2.4 }),
};

/* ══ МІСЯЦЬ ══ розгортка кулі: обличчя в центрі текстури ══ */
function moonSkin(mode) {
  const cv = mk(1024, 512), prevC = c, prevK = K; c = cv.getContext('2d'); K = 1; const sad = mode === 'sad';
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, sad ? '#b8bfd8' : '#fff6cf'); g.addColorStop(.55, sad ? '#cdd2e4' : '#ffeaa6'); g.addColorStop(1, sad ? '#a3a9c8' : '#f2cf7c'); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  srand(33); for (let i = 0; i < 22; i++) { let x = rnd(1024), y = rnd(50, 460); if (Math.abs(x - 512) < 170 && y > 130 && y < 380) y = y < 250 ? 80 : 430; const r = rnd(10, 34); c.fillStyle = sad ? 'rgba(110,118,160,.3)' : 'rgba(214,166,80,.32)'; c.beginPath(); c.ellipse(x, y, r, r * .8, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x + 3, y + r * .18, r * .74, r * .56, 0, 0, TAU); c.fill(); }
  c.lineCap = 'round'; const y = 238, D = sad ? '#4a4f78' : '#6a4326';
  cheek(400, y + 52, 32, sad ? 'rgba(130,120,190,.4)' : 'rgba(255,122,102,.5)'); cheek(624, y + 52, 32, sad ? 'rgba(130,120,190,.4)' : 'rgba(255,122,102,.5)');
  for (const s of [-1, 1]) {
    const x = 512 + s * 58; c.strokeStyle = D; c.lineWidth = 9;
    if (mode === 'blink' || mode === 'joy') { c.beginPath(); mode === 'joy' ? c.arc(x, y + 16, 27, Math.PI * 1.12, Math.PI * 1.88) : c.arc(x, y - 8, 27, Math.PI * .12, Math.PI * .88); c.stroke(); if (mode === 'blink') for (const q of [-1, 0, 1]) { c.lineWidth = 5; c.beginPath(); c.moveTo(x + q * 18, y + 17 - Math.abs(q) * 5); c.lineTo(x + q * 25, y + 28 - Math.abs(q) * 5); c.stroke(); } }
    else {
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, 29, 36, 0, 0, TAU); c.fill(); c.fillStyle = sad ? '#5a62a0' : '#3f5fae'; c.beginPath(); c.ellipse(x - s * 3, y + (sad ? 9 : 3), 20, 25, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(x - s * 3, y + (sad ? 10 : 4), 12, 16, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 5, y - 6, 7, 0, TAU); c.fill();
      if (sad) { c.fillStyle = '#c3c9de'; c.beginPath(); c.moveTo(x - 36, y - 42); c.lineTo(x + 36, y - 42); c.lineTo(x + 34, y - (s > 0 ? 6 : 26)); c.lineTo(x - 34, y - (s > 0 ? 26 : 6)); c.fill(); }
    }
    c.lineWidth = 8; c.beginPath(); c.moveTo(x - 22, y - 56 - (sad ? s * 9 : 0)); c.quadraticCurveTo(x, y - 68, x + 22, y - 56 + (sad ? s * 9 : 0)); c.stroke();
  }
  if (mode === 'sing') { c.fillStyle = '#8f2f45'; c.beginPath(); c.ellipse(512, y + 74, 21, 27, 0, 0, TAU); c.fill(); c.fillStyle = '#ff8f86'; c.beginPath(); c.ellipse(512, y + 88, 14, 10, 0, 0, TAU); c.fill(); }
  else { c.strokeStyle = D; c.lineWidth = 9; c.beginPath(); sad ? c.arc(512, y + 96, 26, Math.PI * 1.2, Math.PI * 1.8) : c.arc(512, y + 44, 38, Math.PI * .14, Math.PI * .86); c.stroke(); }
  c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, 1024, 512); c = prevC; K = prevK; return cv;
}
