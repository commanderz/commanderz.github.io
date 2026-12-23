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

/* ══ ПЕРСОНАЖІ ══ кожен — набір окремих паперових деталей ══ */
const cast = {
  did: () => ({
    body: art([-62, -138, 62, 0], () => {
      boots(20, 30, 20);
      cut('M-40,-76 C-66,-44 -54,-16 -32,-12 L-7,-12 L0,-44 L7,-12 L32,-12 C54,-16 66,-44 40,-76Z', '#2f5f9e', { f: 0 });
      torso({ h: 134, b: 62, sw: 27, bw: 42, col: C.white, in: () => { stitch(-8, -140, 16, 11); stitch(-8, -127, 16, 11); stitch(-8, -114, 16, 11); stitch(-8, -101, 16, 11); stitch(-46, -73, 92, 9); } });
      cut(box(-43, -88, 86, 13, 4), C.red, { f: 0 }); cut('M22,-80 L36,-80 L40,-44 L27,-46Z', C.red);
    }),
    head: art([-50, -98, 50, 12], () => {
      cut(ell(0, -28, 29, 32), C.skin, { f: 2 });
      cut(ell(-29, -28, 6, 8), C.skin, { b: 2 }); cut(ell(29, -28, 6, 8), '#e9b288', { b: 2 });
      eye(-11, -34, 4); eye(11, -34, 4); cheek(-19, -22, 7); cheek(19, -22, 7);
      line('M-17,-43 Q-11,-47 -6,-43 M17,-43 Q11,-47 6,-43', '#d9d4cc', 4);
      cut(ell(0, -25, 6, 6.5), '#f0ac83', { b: 2 });
      cut('M0,-19 C-10,-24 -24,-18 -33,4 C-20,2 -8,-2 0,-10 C8,-2 20,2 33,4 C24,-18 10,-24 0,-19Z', '#f1ede4', { f: 0, b: 4 });
      cut('M-50,-52 C-30,-62 30,-62 50,-52 C30,-43 -30,-43 -50,-52Z', C.straw, { f: 0 });
      cut('M-26,-54 C-26,-96 26,-96 26,-54 C12,-49 -12,-49 -26,-54Z', '#f2cb73', { f: 0, in: () => { c.fillStyle = C.red; c.fillRect(-40, -63, 80, 8); } });
    }),
    arm: arm(48, 13, C.white, C.skin, { cuff: C.red }),
  }),
  baba: () => ({
    body: art([-60, -130, 60, 0], () => {
      boots(16, 26, 14, C.wine);
      cut('M-24,-84 C-50,-50 -56,-24 -57,-9 Q0,0 57,-9 C56,-24 50,-50 24,-84Z', '#7d1f33', { f: 0, in: () => { c.strokeStyle = 'rgba(247,189,51,.7)'; c.lineWidth = 1.6; for (let i = -5; i < 6; i++) { c.beginPath(); c.moveTo(i * 5, -84); c.lineTo(i * 12, 0); c.stroke(); } for (let y = -74; y < 0; y += 13) { c.beginPath(); c.moveTo(-70, y); c.quadraticCurveTo(0, y + 6, 70, y); c.stroke(); } } });
      torso({ h: 124, b: 78, sw: 24, bw: 30, col: C.white, in: () => { stitch(-9, -130, 18, 10); stitch(-9, -118, 18, 10); } });
      cut('M-24,-82 C-32,-56 -34,-34 -34,-20 Q0,-12 34,-20 C34,-34 32,-56 24,-82Z', C.white, { f: 0, in: () => { flower(0, -44, 13, C.red, C.orange); sprig(-3, -34, 2.5, 20, C.leaf); sprig(3, -34, .64, 20, C.leaf); stitch(-40, -30, 80, 9); } });
      cut(box(-28, -87, 56, 9, 4), C.leaf, { f: 0 });
      [[-14, -119], [-7, -115], [0, -113], [7, -115], [14, -119]].forEach(q => cut(ell(q[0], q[1], 4.4), C.red, { b: 2 }));
    }),
    head: art([-42, -84, 42, 14], () => {
      cut('M-18,-6 L-30,12 L-8,6Z', C.red, { b: 2 }); cut('M18,-6 L30,12 L8,6Z', C.wine, { b: 2 });
      cut('M0,-80 C-36,-80 -44,-44 -36,-20 C-30,2 -14,8 0,8 C14,8 30,2 36,-20 C44,-44 36,-80 0,-80Z', C.red, { f: 0, in: () => { flower(-25, -58, 11, C.yellow, C.white, C.leaf, 7); flower(24, -60, 12, C.yellow, C.white, C.leaf, 7); flower(0, -73, 10, C.white, C.yellow, C.leaf, 7); sprig(-30, -40, 1.6, 22, '#ffd9a0'); sprig(31, -40, 1.5, 22, '#ffd9a0'); } });
      cut('M0,-58 C-22,-56 -27,-38 -25,-24 C-22,-6 -10,0 0,0 C10,0 22,-6 25,-24 C27,-38 22,-56 0,-58Z', C.skin, { f: 2, b: 4 });
      cut('M0,-58 C-14,-57 -22,-48 -24,-40 C-14,-42 -4,-48 0,-54 C4,-48 14,-42 24,-40 C22,-48 14,-57 0,-58Z', '#e4dfd8', { b: 2 });
      eye(-10, -29, 4); eye(10, -29, 4); cheek(-16, -18, 7); cheek(16, -18, 7);
      cut(ell(0, -22, 4, 4.5), '#f0ac83', { b: 2 }); line('M-8,-12 Q0,-5 8,-12', C.wine, 2.4);
    }),
    arm: arm(42, 12, C.white, C.skin, { cuff: C.red }),
  }),
  cat: () => ({
    body: art([-40, -92, 46, 0], () => {
      line('M22,-8 C54,-10 42,-46 34,-52', '#4a4350', 9);
      cut('M-24,0 C-32,-34 -18,-54 0,-54 C18,-54 32,-34 26,0Z', '#5b5363', { f: 1 }); cut(ell(1, -16, 11, 15), '#efe6e0', { b: 2 });
      cut('M-23,-58 L-25,-90 L-9,-78 L9,-78 L25,-90 L23,-58 C20,-40 -20,-40 -23,-58Z', '#5b5363', { f: 0 });
      c.fillStyle = '#b8e06a'; c.beginPath(); c.ellipse(-9, -64, 5, 6, 0, 0, TAU); c.ellipse(9, -64, 5, 6, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.fillRect(-10, -69, 2.4, 10); c.fillRect(8, -69, 2.4, 10);
      c.fillStyle = C.pink; c.fill(poly([[-3, -56], [3, -56], [0, -52]])); line('M-12,-53 L-30,-56 M-12,-50 L-30,-49 M12,-53 L30,-56 M12,-50 L30,-49', '#efe6e0', 1.2);
    }),
  }),
  hare: () => ({
    body: art([-48, -120, 48, 0], () => {
      cut(ell(-20, -7, 22, 9), '#d9d5dc', { f: -20 }); cut(ell(20, -7, 22, 9), '#d9d5dc', { f: 20 });
      cut('M-30,-52 C-38,-30 -34,-12 -30,-10 L-4,-10 L0,-30 L4,-10 L30,-10 C34,-12 38,-30 30,-52Z', '#3b6fb3', { f: 0 });
      torso({ h: 114, b: 46, sw: 20, bw: 32, col: C.white, in: () => stitch(-7, -120, 14, 10) });
      cut('M-21,-115 C-36,-86 -38,-60 -35,-42 L-9,-44 L-11,-96Z', C.leaf, { f: -24, in: () => { flower(-23, -58, 8, C.yellow, C.red, C.white, 7); } });
      cut('M21,-115 C36,-86 38,-60 35,-42 L9,-44 L11,-96Z', C.leaf, { f: 24, in: () => { flower(23, -58, 8, C.yellow, C.red, C.white, 7); } });
      cut(box(-34, -56, 68, 9, 4), C.red, { f: 0 });
    }),
    head: art([-34, -62, 34, 8], () => {
      cut('M0,-58 C-26,-58 -32,-36 -30,-20 C-27,0 -12,6 0,6 C12,6 27,0 30,-20 C32,-36 26,-58 0,-58Z', '#ece9ee', { f: 0 });
      eye(-12, -34, 6); eye(12, -34, 6); cheek(-20, -20, 7); cheek(20, -20, 7);
      cut(ell(-6, -13, 9, 7.5), '#fff', { b: 2 }); cut(ell(6, -13, 9, 7.5), '#fff', { b: 2 });
      cut('M-5,-22 L5,-22 L0,-16Z', C.pink, { b: 1 });
      cut(box(-4, -8, 8, 9, 1.5), '#fff', { b: 2 }); c.fillStyle = 'rgba(40,20,40,.4)'; c.fillRect(-.5, -8, 1, 9);
      line('M-16,-14 L-32,-17 M-16,-11 L-32,-9 M16,-14 L32,-17 M16,-11 L32,-9', '#a49fae', 1.1);
    }),
    ear: art([-14, -78, 14, 6], () => { cut('M-9,4 C-18,-34 -10,-76 0,-76 C10,-76 18,-34 9,4Z', '#ece9ee', { f: 1 }); cut('M-4,0 C-9,-32 -5,-62 0,-62 C5,-62 9,-32 4,0Z', C.pink, { s: .15, b: 2 }); }),
    arm: arm(38, 9, C.white, '#ece9ee', { cuff: C.red }),
  }),
  wolf: () => ({
    body: art([-66, -168, 66, 0], () => {
      cut(ell(-23, -9, 27, 11), '#6e7687', { f: -23 }); cut(ell(23, -9, 27, 11), '#6e7687', { f: 23 });
      cut('M-34,-60 L-40,-12 L-6,-12 L0,-44 L6,-12 L40,-12 L34,-60Z', '#3c4356', { f: 0 });
      torso({ h: 162, b: 44, sw: 32, bw: 54, col: '#7a5238', in: () => {
        cut('M-14,-175 L0,-120 L14,-175Z', C.white, { s: .2 }); stitch(-6, -152, 12, 9); stitch(-6, -142, 12, 9);
        line('M0,-122 L0,-40', '#4c2f20', 2.5); line('M-50,-54 Q0,-46 50,-54', C.red, 4); line('M-50,-61 Q0,-53 50,-61', C.yellow, 2);
        flower(-32, -78, 10, C.red, C.yellow, C.white, 7); flower(32, -78, 10, C.red, C.yellow, C.white, 7);
      } });
      cut(box(-46, -104, 92, 14, 4), C.wine, { f: 0 }); cut('M-30,-92 L-15,-92 L-14,-52 L-32,-54Z', C.wine, { f: -22 });
    }),
    head: art([-60, -106, 60, 14], () => {
      cut('M-46,-58 L-42,-104 L-12,-76Z', '#5f677a', { b: 4 }); cut('M46,-58 L42,-104 L12,-76Z', '#4e566a', { b: 4 });
      cut('M-37,-70 L-37,-90 L-22,-76Z', '#c99aa0', { s: .1 }); cut('M37,-70 L37,-90 L22,-76Z', '#b3848c', { s: .1 });
      cut('M0,-84 C-26,-84 -44,-68 -48,-50 L-59,-32 L-46,-30 L-50,-14 L-34,-14 C-24,-4 -12,2 0,2 C12,2 24,-4 34,-14 L50,-14 L46,-30 L59,-32 L48,-50 C44,-68 26,-84 0,-84Z', '#7f889b', { f: 0 });
      cut('M0,-52 C-10,-52 -20,-42 -34,-38 C-36,-22 -18,-2 0,6 C18,-2 36,-22 34,-38 C20,-42 10,-52 0,-52Z', '#dfe2ea', { f: 0, b: 4 });
      c.fillStyle = '#ffd95c'; c.beginPath(); c.ellipse(-18, -52, 8, 7, .3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(18, -52, 8, 7, -.3, 0, TAU); c.fill(); eye(-16, -51, 4.4); eye(16, -51, 4.4);
      line('M-30,-64 L-10,-58 M30,-64 L10,-58', '#3c4356', 5);
      cut('M-11,-32 C-11,-40 11,-40 11,-32 C11,-25 4,-21 0,-21 C-4,-21 -11,-25 -11,-32Z', INK, { b: 3 });
      line('M0,-21 L0,-14 M-20,-17 Q-8,-6 0,-14 Q8,-6 20,-17', INK, 2.6);
      cut('M-13,-11 L-7,-10 L-11,-1Z', '#fff', { b: 1 }); cut('M13,-11 L7,-10 L11,-1Z', '#fff', { b: 1 });
    }),
    arm: arm(64, 16, '#7a5238', '#7f889b', { cuff: C.red }),
    tail: art([-6, -76, 60, 16], () => { cut('M0,8 C20,12 34,-6 34,-30 C34,-50 40,-66 54,-74 C62,-40 58,2 26,14 C12,16 2,14 0,8Z', '#6e7687', { f: 40, in: () => { c.fillStyle = '#dfe2ea'; c.fill(poly([[30, -52], [70, -40], [60, -90], [30, -90]])); } }); }),
  }),
  bear: () => ({
    body: art([-88, -186, 88, 0], () => {
      cut(ell(-34, -12, 36, 15), '#6b3f22', { f: -34 }); cut(ell(34, -12, 36, 15), '#6b3f22', { f: 34 });
      cut('M-52,-72 C-74,-46 -68,-18 -52,-14 L-8,-14 L0,-44 L8,-14 L52,-14 C68,-18 74,-46 52,-72Z', '#8d2436', { f: 0 });
      torso({ h: 180, b: 56, sw: 42, bw: 72, col: C.white, in: () => {
        for (let i = 0; i < 5; i++) stitch(-15, -186 + i * 17, 30, 15); stitch(-80, -72, 160, 13);
        flower(-46, -92, 11, C.red, C.orange); flower(46, -92, 11, C.red, C.orange);
      } });
      cut(box(-72, -106, 144, 18, 6), '#2f7a45', { f: 0, in: () => stitch(-72, -103, 144, 12, C.yellow, C.red) }); cut('M38,-92 L56,-92 L62,-50 L44,-52Z', '#2f7a45');
    }),
    head: art([-66, -112, 66, 14], () => {
      cut(ell(-42, -86, 20), '#7d4a28', { f: -42 }); cut(ell(42, -86, 20), '#6b3f22', { f: 42 });
      cut(ell(-41, -84, 10), '#d79a6b', { s: .15 }); cut(ell(41, -84, 10), '#c08657', { s: .15 });
      cut('M0,-104 C-42,-104 -60,-74 -58,-46 C-56,-12 -28,6 0,6 C28,6 56,-12 58,-46 C60,-74 42,-104 0,-104Z', '#8a532d', { f: 0 });
      cut(ell(0, -28, 29, 24), '#e3b083', { f: 0, b: 4 });
      eye(-23, -60, 6); eye(23, -60, 6); cheek(-40, -38, 10); cheek(40, -38, 10);
      line('M-32,-75 Q-23,-80 -15,-75 M32,-75 Q23,-80 15,-75', '#5a3218', 4);
      cut('M-13,-40 C-13,-49 13,-49 13,-40 C13,-32 5,-28 0,-28 C-5,-28 -13,-32 -13,-40Z', INK, { b: 3 }); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-4, -42, 4, 2.2, -.3, 0, TAU); c.fill();
      line('M0,-28 L0,-20 M-14,-20 Q-6,-10 0,-20 Q6,-10 14,-20', INK, 2.8);
    }),
    arm: arm(70, 21, C.white, '#7d4a28', { cuff: C.red }),
  }),
  fox: () => ({
    body: art([-62, -172, 62, 0], () => {
      cut(ell(-18, -7, 21, 9), '#4a2418', { f: -18 }); cut(ell(18, -7, 21, 9), '#4a2418', { f: 18 });
      cut('M-28,-100 C-52,-60 -58,-28 -59,-12 Q0,0 59,-12 C58,-28 52,-60 28,-100Z', '#1e4f8a', { f: 0, in: () => { c.lineWidth = 2; for (let i = -6; i < 7; i++) { c.strokeStyle = i % 2 ? C.red : C.yellow; c.beginPath(); c.moveTo(i * 5, -100); c.lineTo(i * 11, 0); c.stroke(); } for (let y = -86; y < 0; y += 15) { c.strokeStyle = C.red; c.beginPath(); c.moveTo(-70, y); c.quadraticCurveTo(0, y + 8, 70, y); c.stroke(); } } });
      torso({ h: 164, b: 94, sw: 25, bw: 35, col: C.white, in: () => { stitch(-9, -172, 18, 11); stitch(-9, -160, 18, 11); stitch(-9, -147, 18, 11); } });
      cut('M-26,-98 C-34,-66 -36,-42 -36,-24 Q0,-14 36,-24 C36,-42 34,-66 26,-98Z', C.white, { f: 0, in: () => { flower(0, -56, 15, C.red, C.orange); sprig(-4, -46, 2.5, 24, C.leaf, C.red); sprig(4, -46, .64, 24, C.leaf, C.red); stitch(-40, -34, 80, 10); } });
      cut(box(-33, -106, 66, 11, 4), C.red, { f: 0 });
      cut('M-20,-166 C-12,-150 12,-150 20,-166 L26,-160 C16,-138 -16,-138 -26,-160Z', '#f28a2e', { s: .2 });
      [[-17, -153], [-9, -148], [0, -146], [9, -148], [17, -153]].forEach(q => cut(ell(q[0], q[1], 5), C.red, { b: 2 }));
    }),
    // морда в профіль, носом ліворуч; шарнір — на шиї
    head: art([-122, -112, 66, 14], () => {
      cut('M20,-70 L44,-110 L58,-58Z', '#c9551a', { b: 3 });
      cut('M-119,-34 C-122,-42 -112,-47 -98,-48 C-72,-52 -52,-60 -34,-80 L-16,-111 C0,-96 12,-84 18,-72 C42,-66 60,-44 60,-20 L50,-18 L52,-4 L38,-4 L30,10 C10,12 -8,4 -20,-8 C-50,-16 -90,-18 -119,-34Z', '#ee7a26', { in: () => {
        facet([[-34, -80], [18, -72], [60, -20], [30, 10], [10, -30]], -.1); facet([[-119, -40], [-34, -80], [-20, -52]], .16);
      } });
      cut('M-112,-31 C-84,-26 -52,-32 -30,-42 C-8,-50 20,-40 28,-14 C18,-2 0,-2 -20,-10 C-52,-17 -90,-19 -112,-31Z', '#fff6ea', { b: 3, s: .2 });
      cut('M-18,-100 C-8,-90 0,-82 4,-72 L-20,-76Z', '#4a2418', { s: .1 });
      cut(ell(-115, -41, 8.5, 7), INK, { b: 3 }); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-118, -44, 2.2, 0, TAU); c.fill();
      line('M-46,-56 Q-32,-66 -20,-54', INK, 4); eye(-33, -53, 5.5); line('M-22,-54 L-14,-59', INK, 2.6); cheek(-8, -32, 9);
    }),
    jaw: art([-82, -8, 22, 26], () => { cut('M18,-6 C-10,2 -46,2 -78,0 C-70,16 -30,26 16,20Z', '#e8dccd', { b: 3 }); cut('M10,-2 C-20,4 -46,4 -66,2 C-52,11 -20,13 8,9Z', '#c43a44', { s: .1 }); [-60, -46, -32].forEach(x => cut(poly([[x, 3], [x + 7, 3], [x + 3, -5]]), '#fff', { b: 1 })); }),
    arm: arm(58, 12, C.white, '#4a2418', { cuff: C.red }),
    tail: art([-10, -122, 88, 20], () => { cut('M0,10 C30,18 34,-20 34,-50 C34,-84 54,-108 80,-120 C92,-70 86,14 30,18 C14,20 4,18 0,10Z', '#ee7a26', { f: 58, in: () => { c.fillStyle = '#fff6ea'; c.beginPath(); c.moveTo(30, -76); c.lineTo(46, -66); c.lineTo(54, -78); c.lineTo(66, -64); c.lineTo(76, -76); c.lineTo(100, -66); c.lineTo(100, -130); c.lineTo(30, -130); c.fill(); } }); }),
  }),
};

/* ══ КОЛОБОК ══ розгортка кулі: обличчя в центрі текстури ══ */
function kolobokSkin(mode) {
  const cv = mk(1024, 512), prevC = c, prevK = K; c = ctx2(cv); K = 1;
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#d9822b'); g.addColorStop(.28, '#f2ab3f'); g.addColorStop(.62, '#fbc75c'); g.addColorStop(1, '#d68a35');
  c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  srand(21);
  for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(172,84,20,${rnd(.05, .16)})`; c.beginPath(); c.ellipse(rnd(1024), rnd(20, 200), rnd(6, 30), rnd(4, 12), rnd(3), 0, TAU); c.fill(); }
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,248,225,${rnd(.2, .6)})`; c.beginPath(); c.arc(rnd(1024), rnd(40, 480), rnd(1, 3.4), 0, TAU); c.fill(); }
  c.lineCap = 'round';
  // насічки на скоринці, як колосок
  for (const x of [170, 854]) for (let i = 0; i < 5; i++) { petal(x, 150 + i * 34, 44, 11, -.7, 'rgba(178,88,24,.55)'); petal(x, 150 + i * 34, 44, 11, -2.44, 'rgba(178,88,24,.55)'); }
  const y = 226;
  cheek(396, y + 62, 34, 'rgba(236,84,62,.55)'); cheek(628, y + 62, 34, 'rgba(236,84,62,.55)');
  for (const s of [-1, 1]) {
    const x = 512 + s * 56;
    if (mode === 'blink' || mode === 'joy') { c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); mode === 'joy' ? c.arc(x, y + 14, 26, Math.PI * 1.12, Math.PI * 1.88) : c.arc(x, y - 6, 26, Math.PI * .15, Math.PI * .85); c.stroke(); }
    else {
      c.fillStyle = 'rgba(120,50,10,.3)'; c.beginPath(); c.ellipse(x + 2, y + 4, 34, 42, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, 32, 40, 0, 0, TAU); c.fill();
      c.fillStyle = '#5a2c12'; c.beginPath(); c.ellipse(x - s * 5, y + 4, 22, 28, 0, 0, TAU); c.fill();
      c.fillStyle = INK; c.beginPath(); c.ellipse(x - s * 5, y + 5, 14, 19, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x - s * 5 + 8, y - 8, 8, 0, TAU); c.arc(x - s * 5 - 7, y + 15, 4, 0, TAU); c.fill();
    }
    c.strokeStyle = '#8f4716'; c.lineWidth = 9; c.beginPath(); c.moveTo(x - 24, y - 56 - (s > 0 ? 7 : 0)); c.quadraticCurveTo(x, y - 72, x + 24, y - 56 - (s < 0 ? 7 : 0)); c.stroke();
  }
  if (mode === 'sing') {
    c.fillStyle = '#7c1626'; c.beginPath(); c.ellipse(512, y + 84, 27, 31, 0, 0, TAU); c.fill();
    c.fillStyle = '#f0686c'; c.beginPath(); c.ellipse(512, y + 100, 18, 12, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(498, y + 55, 28, 9, 3); c.fill();
  } else {
    c.fillStyle = '#7c1626'; c.beginPath(); c.moveTo(466, y + 66); c.quadraticCurveTo(512, y + 82, 558, y + 66); c.quadraticCurveTo(544, y + 114, 512, y + 114); c.quadraticCurveTo(480, y + 114, 466, y + 66); c.fill();
    c.save(); c.clip(); c.fillStyle = '#f0686c'; c.beginPath(); c.ellipse(512, y + 112, 24, 15, 0, 0, TAU); c.fill(); c.restore();
  }
  c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, 1024, 512);
  c = prevC; K = prevK; return cv;
}
