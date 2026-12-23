/* Розвороти: що саме стоїть на кожній сторінці. Спереду z>0, позаду z<0, корінець x=0. */
'use strict';

/* настрій: стіл/тло, ключове світло, розсіяне, лампа; torch — читач світить, steer — читач кермує */
const MOOD = [
  { bg: '#d9a23a', key: '#fff0d8', ki: 2.6, sky: '#fff4e0', gr: '#a8855a', hi: 1.5, lamp: 0 },
  { bg: '#e0905a', key: '#ffe6c4', ki: 2.55, sky: '#ffeedd', gr: '#9a7a6a', hi: 1.5, lamp: 0 },
  { bg: '#3f5a48', key: '#ffd9a0', ki: 1.95, sky: '#e4f0d8', gr: '#6a5a4a', hi: 1.35, lamp: 12, lc: '#ffc060', lp: [.2, 2.4, 1.1] },
  { bg: '#c25a4a', key: '#ffd8b8', ki: 2.4, sky: '#ffe4dc', gr: '#8a5a6a', hi: 1.5, lamp: 0 },
  { bg: '#8a6fc0', key: '#f0e4ff', ki: 2.3, sky: '#ece0ff', gr: '#7a6a9a', hi: 1.5, lamp: 0 },
  { bg: '#16304f', key: '#a8c4f0', ki: 1.75, sky: '#9ab8e8', gr: '#2a4a6a', hi: 1.3, lamp: 10, lc: '#ffe08a', lp: [0, 2.2, 1.7], steer: true },
  { bg: '#07222e', key: '#6fc0d0', ki: .62, sky: '#58a8b8', gr: '#123a44', hi: .6, lamp: 21, lc: '#e8fff0', torch: true },
  { bg: '#7a2f3a', key: '#ffc8a0', ki: 1.95, sky: '#f0c0c8', gr: '#5a3a5a', hi: 1.4, lamp: 14, lc: '#ff9a3a', lp: [0, 1.8, .9] },
  { bg: '#e8b04a', key: '#ffe8c0', ki: 2.6, sky: '#fff0e0', gr: '#a87a6a', hi: 1.55, lamp: 0 },
];

/* ── малюнок самої сторінки ── */
const groundArt = (k, fn) => art([-400, -260, 400, 260], () => {
  c.fillStyle = PAPER; c.fillRect(-400, -260, 800, 520);
  c.save(); const p = box(-386, -246, 772, 446, 6); c.clip(p); fn(); c.restore(); line(p, 'rgba(20,40,70,.4)', 1.5);
  truss(-380, 211, 176, 18); truss(204, 211, 176, 18);
  c.fillStyle = N.ink; c.textBaseline = 'middle'; c.textAlign = 'right'; c.font = '800 17px Unbounded, sans-serif';
  c.save(); c.translate(-14, 221); const w = Math.min(1, 178 / c.measureText(STORY[k].title).width); c.scale(w, 1.25); c.fillText(STORY[k].title, 0, 0); c.restore();
  cut(box(74, 208, 42, 26, 4), N.yellow, { b: 2 }); c.fillStyle = N.ink; c.textAlign = 'center'; c.save(); c.translate(95, 222); c.scale(1, 1.2); c.fillText(k, 0, 0); c.restore();
}, { edge: 0, k: 2.2 });
const fill = (col, col2) => { const g = c.createLinearGradient(0, -260, 0, 210); g.addColorStop(0, col); g.addColorStop(1, col2 || col); c.fillStyle = g; c.fillRect(-400, -260, 800, 520); };
const water = (a, b, tint = 'rgba(255,255,255,.26)') => { fill(a, b); for (let i = 0; i < 25; i++) waves(-400 + (i % 3) * 11, -240 + i * 19, 820, tint, 2.4, 32); };
const meadow = (d, a = '#a9a85a', b = '#c9c070') => cut(d, a, { s: .3, in: () => { srand(5); for (let i = 0; i < 260; i++) petal(rnd(-400, 400), rnd(-260, 210), rnd(9, 18), rnd(2, 4), -Math.PI / 2 + rnd(-.6, .6), i % 3 ? b : '#8fa07a'); } });
const vArt = (w, h, fn) => art([-w, -h, w, 4], fn, { k: 1.9 });
function skyShape(w, h, stops, inside) { // небо зі зламаним, «кресленим» краєм
  const p = new Path2D(); p.moveTo(-w, 5); const n = 9; for (let i = 0; i <= n; i++) { const x = -w + 2 * w * i / n, y = -h * (.7 + .28 * Math.sin(i / n * Math.PI) - (i % 2 ? .0 : .07)); p.lineTo(x, y); } p.lineTo(w, 5); p.closePath();
  const g = c.createLinearGradient(0, -h, 0, 0); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); cut(p, g, { s: 0, in: inside });
}
const starry = (n, s, lo = 100, hi = 290) => { srand(s); for (let i = 0; i < n; i++) star(rnd(-360, 360), -rnd(lo, hi), rnd(1.6, 5), ['#fff6d8', '#ffe08a', '#cfeef2'][i % 3], 4, .32); };
const seaBand = (y, a, b) => cut(box(-374, -y, 748, y + 6), a, { s: .15, in: () => { for (let i = 0; i < 7; i++) waves(-374 + (i % 2) * 12, -y + 9 + i * 12, 760, b, 2, 26); } });
const A1 = fn => { let v; return () => v || (v = fn()); };
const stamp = (a, x, y, s = 1, r = 0) => at(x, y, s, () => { const b = a.box; c.drawImage(a.cv, b[0] * 100, b[1] * 100, (b[2] - b[0]) * 100, (b[3] - b[1]) * 100); }, r);
const cloudy = (x, y, w, col) => cut(blob(x, y, w * .5, w * .17, 9, .26), col, { s: .2 });

/* ══ МІСТ ══ нерухомі плечі — коробки на половинах розвороту, середня арка — дві рухомі частини */
const IRON = '#5f7388', IRON2 = '#465a70';
const shoulder = (s, rail) => art(s < 0 ? [-392, -104, -98, 0] : [98, -104, 392, 0], () => {
  const X = x => s * x, bx = (x, y, w, h, q, o) => cut(box(s > 0 ? x : -x - w, y, w, h, 2), q, o);
  for (const x of [118, 196, 274, 352]) { bx(x - 11, -82, 22, 84, '#b9c4cc', { s: .2, in: () => { c.fillStyle = 'rgba(20,40,70,.22)'; c.fillRect(X(x), -90, 14, 100); } }); bx(x - 19, -86, 38, 9, '#9fadb8', { s: .2 }); }
  bx(98, -94, 294, 12, rail ? IRON2 : IRON, { s: 0 }); c.fillStyle = N.yellow; for (let i = 0; i < 12; i++) c.fillRect(X(110 + i * 25) - 5, -90, 10, 3); line(`M${X(98)},-102 H${X(392)}`, rail ? N.ink : N.silver, 3); for (let i = 0; i < 19; i++) line(`M${X(102 + i * 16)},-102 v9`, rail ? N.ink : N.silver, 2);
}, { edge: 0, k: 2.6 });
const archHalf = (s, rail) => art(s < 0 ? [-6, -122, 104, 16] : [-104, -122, 6, 16], () => {
  const X = x => -s * x, col = rail ? IRON2 : '#8a9cae', col2 = rail ? '#34465a' : IRON; for (let i = 1; i < 6; i++) { const x = i * 19, y = -112 * Math.sin((x / 100) * Math.PI / 2); line(`M${X(x)},-4 V${y}`, col, 2.4); }
  line(`M${X(0)},0 C${X(22)},-62 ${X(62)},-110 ${X(101)},-112`, col2, 10); line(`M${X(4)},-4 C${X(26)},-50 ${X(64)},-94 ${X(101)},-96`, col, 4); for (let i = 0; i < 6; i++) { const x = 8 + i * 17, y = -112 * Math.sin(x / 100 * 1.57); line(`M${X(x)},${y + 3} L${X(x + 13)},${y + 6}`, col, 2.4); }
  cut(box(s < 0 ? 0 : -101, -9, 101, 13), col2, { s: .2 }); c.fillStyle = N.yellow; for (let i = 0; i < 4; i++) c.fillRect(X(14 + i * 25) - 5, -5, 10, 3);
}, { edge: 2.4, k: 3 });
const bridgeArt = {};
function bridge(sp, z, o = {}) {
  const key = o.rail ? 'r' : 'c', A = bridgeArt[key] ||= { L: shoulder(-1, o.rail), R: shoulder(1, o.rail), l: archHalf(-1, o.rail), r: archHalf(1, o.rail) }, D = o.d ?? .34, spans = [], S = o.s || 1;
  for (const s of [-1, 1]) {
    sp.panel(s < 0 ? A.L : A.R, (x, y) => [x / 100, y / 100 * S, z], s); sp.facet(s, [[s * .98, .94 * S, z], [s * 3.92, .94 * S, z], [s * 3.92, .94 * S, z - D], [s * .98, .94 * S, z - D]], o.rail ? '#3a4c60' : '#74889c');
    const g = new THREE.Group(); g.position.set(s * 1.0, .9 * S, z); sp.half(s).add(g); const sh = new Sheet(s < 0 ? A.l : A.r); sh.mesh.position.z = .01; g.add(sh.mesh); const back = new Sheet(s < 0 ? A.l : A.r); back.mesh.position.z = -D; g.add(back.mesh);
    const deck = shadowed(new THREE.Mesh(new THREE.PlaneGeometry(1.0, D), colorMat(o.rail ? '#3a4c60' : '#74889c'))); deck.rotation.x = -Math.PI / 2; deck.position.set(-s * .5, .05, -D / 2); g.add(deck); spans.push([s, g]);
  }
  const b = { fall: o.fall || 0, set(f) { b.fall = f; for (const [s, g] of spans) { g.rotation.z = s * f * (s < 0 ? .98 : .78); g.position.y = (.9 - f * (s < 0 ? .3 : .2)) * S; g.rotation.y = s * f * .16; } }, tag(h) { for (const [, g] of spans) g.traverse(m => { if (m.isMesh) m.userData.hero = h; }); }, spans }; b.set(b.fall); return b;
}
const pseudo = (sp, name, tilt, h, onTap) => { const f = { name, tilt, h, exc: 0, onTap }; sp.heroes.push(f); sp.ticks.push(dt => { f.exc = Math.max(0, f.exc - dt * .55); }); return f; };
/* об'ємна скриня */
function crate(sp, x0, x1, z0, z1, h, front, side, top) { const s = x0 < 0 ? -1 : 1; if (front) sp.panel(front, (x, y) => [x / 100, y / 100, z0], s); for (const X of [x0, x1]) sp.facet(s, [[X, 0, z0], [X, 0, z1], [X, h, z1], [X, h, z0]], side); sp.facet(s, [[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]], top); }
const stand = (sp, a, x, y, z, s = 1) => { const q = new Sheet(a); q.set(.3); q.mesh.position.set(x, y, z); q.mesh.scale.setScalar(s); sp.half(x).add(q.mesh); };

const shared = {
  worm: A1(() => art([-46, -58, 46, 4], () => { srand(4); for (let i = 0; i < 13; i++) { const x = -36 + i * 6, l = rnd(-9, 9), h = rnd(30, 54); line(`M${x},2 Q${x},${-h * .5} ${x + l},${-h}`, i % 2 ? '#8fa88a' : '#aebf9a', 3); for (let k = 1; k < 5; k++) petal(x + l * k / 5, -h * k / 5, 10, 3, -1.57 + (k % 2 ? .8 : -.8), i % 3 ? '#b9c8a0' : '#d8cf8a'); } })),
  wave: A1(() => art([-90, -34, 90, 4], () => { let d = 'M-90,4 V-14 '; for (let i = 0; i < 5; i++) d += 'q9,-24 18,-8 q9,14 18,2 '; cut(d + 'V4Z', '#4f9fc0', { b: 3 }); })),
  gull: A1(() => art([-24, -12, 24, 10], () => { for (const s of [-1, 1]) at(0, 0, s, () => cut('M0,3 C8,-10 16,-11 23,-4 C15,-4 9,0 0,7Z', '#fff', { b: 1, s: .2 })); cut(ell(0, 3, 4, 7), '#fff', { b: 1 }); }, { edge: 1, k: 3 })),
  spark: A1(() => art([-10, -10, 10, 10], () => star(0, 0, 9, N.yellow, 4, .3), { edge: .8, k: 4 })),
  bubble: A1(() => art([-10, -10, 10, 10], () => { cut(ell(0, 0, 8.5), '#bfeaf2', { s: 0 }); c.fillStyle = '#fff'; c.fill(ell(-3, -3, 2.6)); }, { edge: 1, k: 3 })),
  dart: A1(() => art([-26, -12, 26, 12], () => { cut('M-22,-3 L10,-5 L25,0 L10,5 L-22,3Z', N.iron, { b: 1 }); cut('M-6,-4 L-16,-12 L-2,-4Z', N.sea, { b: 1 }); cut('M-6,4 L-16,12 L-2,4Z', N.yellow, { b: 1 }); }, { edge: 1.2, k: 3 })),
  scrap: [N.iron, N.silver, N.yellow].map(q => A1(() => art([-8, -6, 8, 6], () => cut(poly([[-8, -3], [2, -6], [8, 2], [-3, 6]]), q, { s: 0 }), { edge: 0 }))),
  weed: A1(() => art([-30, -110, 30, 4], () => { for (const [x, h, q] of [[-14, 80, '#2f8f7a'], [2, 106, '#3fae8a'], [17, 66, '#2f8f7a']]) cut(`M${x - 6},2 C${x - 20},${-h * .35} ${x + 14},${-h * .6} ${x},${-h} C${x + 24},${-h * .6} ${x - 6},${-h * .3} ${x + 7},2Z`, q, { b: 3 }); })),
};
function flyers(sp, n, arts, size, move, bend = .35) {
  const list = []; for (let i = 0; i < n; i++) { const s = new Sheet(arts[i % arts.length]()); s.set(bend); s.mesh.scale.setScalar(.001); s.mesh.castShadow = n < 16; sp.root.add(s.mesh); list.push({ s, m: s.mesh, a: (i * .618) % 1, b: (i * .377 + .2) % 1, i }); }
  sp.ticks.push((dt, t, still) => { const on = smooth(sp.live, .1, .9); for (const f of list) { f.m.visible = on > 0; if (!on) continue; f.m.scale.setScalar(size); move(f, still ? 3 : t, dt); f.m.scale.multiplyScalar(on); } });
}
const birds = (sp, n = 4) => flyers(sp, n, [shared.gull], 1.1, (f, t) => { const u = t * .3 + f.a * 9; f.m.position.set(Math.sin(u + f.b * 6) * 3.3, 2.0 + f.b * .9 + Math.sin(u * 2.7) * .2, -.2 + Math.cos(u * 1.3) * .8); f.s.set(.1 + Math.abs(Math.sin(t * 5 + f.i)) * .8); f.m.rotation.set(-.5, Math.sin(u) * .5, Math.cos(u) * .35); });
const sparks = (sp, n = 10) => flyers(sp, n, [shared.spark], 1, (f, t) => { f.m.position.set((f.a - .5) * 7, 1.3 + f.b * 1.7 + Math.sin(t * .6 + f.i) * .08, (f.b * 7.7 % 1 - .5) * 2 - .3); f.m.rotation.z = Math.sin(t + f.i) * .4; f.m.scale.setScalar(.25 + .9 * smooth(Math.sin(t * 1.5 + f.i * 1.7), -.4, 1)); }, .1);

/* ── персонажі ── */
const made = {}, parts = id => made[id] || (made[id] = cast[id]());
const JOINT = { gayka: { h: 102, ax: 19, ay: 92, top: 184 }, botsman: { h: 118, ax: 25, ay: 106, top: 204 }, byte: { h: 76, ax: 20, ay: 66, top: 158 }, eagle: { h: 122, ax: 40, ay: 108, top: 198 }, mole: { h: 94, ax: 40, ay: 80, top: 190 }, guard: { h: 84, ax: 28, ay: 72, top: 150 }, boat: { top: 66 }, goby: { top: 50 } };
function hero(sp, id, x, z, o = {}) {
  const d = parts(id), j = JOINT[id], f = sp.flap(d.body, x, z, { s: 1, yaw: -x * .05, h: j.top / 100 * (o.s || 1), sway: .008, ...o }); f.h = j.top / 100; if (o.flip) f.g.scale.x *= -1;
  if (d.tail) sp.part(f, d.tail, 18, 24, -.1, { hinge: 'z', tuck: .9, sway: .12, at: .72 });
  if (d.arm) for (const s of [-1, 1]) sp.part(f, d.arm, s * j.ax, j.ay, id === 'botsman' && o.axe ? (s < 0 ? -.05 : .17) : -.05, { hinge: 'z', rest: id === 'botsman' && o.axe ? (s < 0 ? -.4 : .55) : s * .35, wave: s * 1.3, at: .68, sway: .03 });
  if (d.head) f.head = sp.part(f, d.head, 0, j.h, .1, { at: .66, sway: .035 });
  if (id === 'botsman') {
    if (o.axe) f.axe = sp.part(f, d.axe, 0, 54, .14, { hinge: 'z', tuck: 1.6, rest: .3, at: .74 });
    d.mouth ||= catMouth(); f.jaw = sp.part(f, d.mouth, 0, j.h - 1, .118, { at: .66, bend: 0 }); const who = sp.singer = { f, hold: 0, beat: 0, at: v => f.head.g.getWorldPosition(v), jump: () => { f.exc = .7; } }; let open = 0;
    sp.ticks.push((dt, t, still) => { who.hold = Math.max(0, who.hold - dt); const to = who.hold > 0 ? 1 : f.exc > .35 ? smooth(Math.sin(t * 20), -.2, .5) : 0; open += (to - open) * (1 - Math.exp(-dt * 28)); f.jaw.g.scale.y = Math.max(.02, open); f.jaw.g.visible = open > .06; if (f.axe) f.axe.add = still ? 0 : view.rock * Math.sin(view.beats * TAU) * .08; });
  }
  if (id === 'guard') sp.ticks.push((dt, t, still) => { f.head.add = f.exc > 0 || still ? 0 : .16 + Math.sin(t * 1.3 + x) * .07; });
  return sp.hero(f, id);
}
const chalk = '#eaf6ff';

const SCENES = {
  /* 1 ── міст і два береги */
  1(sp) {
    sp.ground(groundArt(1, () => { water('#3a93b0', '#4fa8bc'); meadow('M-400,-262 V210 H-90 C-130,130 -210,120 -200,40 C-190,-40 -290,-60 -270,-262Z'); meadow('M400,-262 V210 H150 C170,140 240,110 220,30 C200,-60 300,-90 280,-262Z', '#a87a62', '#c99a7a'); }));
    sp.vfold(vArt(372, 288, () => { skyShape(372, 288, ['#e8705a', '#ffb870', '#ffe6a8']); cloudy(-180, -196, 130, '#ffd8c0'); cloudy(120, -214, 120, '#ffd8c0'); cut(poly([[90, -60], [180, -130], [230, -96], [290, -150], [374, -80], [374, 4], [90, 4]]), '#b9708a', { s: .2 }); seaBand(70, '#3a86a8', 'rgba(255,240,200,.5)'); }), -1.7, 99);
    sp.fan(-1.75, 2.5, -1.3, .5, [N.yellow, N.orange], { n: 20, glow: '#ff9a20', spin: .05 });
    bridge(sp, -.95, { rail: 1 }); bridge(sp, -.4);
    // бункер Царя-Крота
    crate(sp, 2.05, 3.55, -.02, -.3, .62, art([205, -62, 355, 0], () => { c.fillStyle = '#7d8a94'; c.fillRect(205, -62, 150, 62); for (let i = 0; i < 6; i++) line(`M205,${-10 - i * 10} H355`, 'rgba(20,30,50,.18)', 1.6); cut(box(250, -46, 60, 46, [28, 28, 0, 0]), N.ink); cut(box(262, -38, 36, 9, 2), N.yellow, { s: 0 }); }, { edge: 0, k: 3 }), '#5f6c78', '#94a2ac');
    const m = hero(sp, 'mole', 2.75, .4, { s: 1.02 }); void m; hero(sp, 'guard', 1.85, .95, { s: .86 }); hero(sp, 'guard', 3.5, 1.0, { s: .82 });
    hero(sp, 'gayka', -2.55, .55, { s: 1.0 }); hero(sp, 'botsman', -1.6, .75, { s: .95 }); hero(sp, 'byte', -3.2, 1.1, { s: .92 });
    for (const [x, z, s] of [[-3.55, .2, 1.2], [-2.05, 1.6, .9], [-3.1, 1.85, .8], [3.5, 1.75, .9], [2.4, 1.6, .8]]) sp.flap(shared.worm(), x, z, { s, sway: .04 }); sp.flap(shared.wave(), -.4, .85, { sway: .06, s: .9 }); sp.flap(shared.wave(), .6, 1.55, { sway: .06, s: .8 }); birds(sp, 5);
  },

  /* 2 ── майстерня */
  2(sp) {
    sp.ground(groundArt(2, () => { fill('#8a6a4a', '#9a7852'); for (let i = -7; i < 8; i++) line(`M${i * 56},-260 V210`, 'rgba(40,24,10,.35)', 2.5); srand(3); for (let i = 0; i < 34; i++) { const x = rnd(-370, 370), y = rnd(-40, 200); i % 3 ? cut(ell(x, y, 4, 3), N.silver, { b: 1 }) : line(`M${x},${y} q14,-10 26,2`, i % 2 ? N.red : N.sea, 2.6); } cut(blob(150, 140, 60, 20, 8, .2), 'rgba(30,30,50,.4)', { s: 0 }); }));
    sp.vfold(vArt(368, 288, () => {
      cut(poly([[-368, 5], [-368, -236], [0, -287], [368, -236], [368, 5]]), '#4f6f58', { s: 0, in: () => { for (let i = -10; i < 11; i++) line(`M${i * 38},-300 V10`, 'rgba(10,30,20,.28)', 2.4); c.fillStyle = 'rgba(10,30,20,.3)'; c.fillRect(-368, -28, 736, 34); } });
      // креслення на коробці з-під піци
      at(-190, -146, 1, () => { cut(box(-116, -84, 232, 166, 6), '#d3a870', { f: 0, in: () => { for (let i = 0; i < 60; i++) line(`M-120,${-84 + i * 5} H120`, 'rgba(120,70,20,.1)', 1); line('M-100,30 H100 M-70,30 V52 M-24,30 V52 M24,30 V52 M70,30 V52 M-46,30 C-24,-30 24,-30 46,30', '#26395a', 4); line('M-100,64 q10,-8 20,0 q10,8 20,0 q10,-8 20,0 q10,8 20,0 q10,-8 20,0 q10,8 20,0 q10,-8 20,0 q10,8 20,0', N.sea, 3); c.fillStyle = '#26395a'; c.font = '800 13px Unbounded'; c.textAlign = 'center'; c.fillText('ПІЦА «ЧОТИРИ ХВОСТИ»', 0, -62, 200); c.font = 'italic 19px Alegreya'; c.fillText('план А… план Є', 0, -38); line(ell(0, -4, 60, 30), N.red, 4); } }); });
      cut(box(56, -218, 124, 96, 4), N.wood); cut(box(64, -210, 108, 80, 2), '#1c2f4f', { in: () => { star(90, -188, 6, '#fff6d8', 4, .32); star(144, -194, 5, '#ffe08a', 4, .32); star(120, -170, 4, '#fff6d8', 4, .32); c.fillStyle = N.deep; c.fillRect(60, -152, 120, 30); } }); line('M118,-210 V-130 M64,-172 H172', N.wood, 5);
      cut(box(204, -204, 140, 8, 2), N.wood); for (let i = 0; i < 5; i++) at(218 + i * 27, -194, 1, () => { line('M0,0 V40', N.silver, 4); cut(i % 2 ? poly([[-8, 36], [8, 36], [6, 52], [-6, 52]]) : ell(0, 46, 8), i % 2 ? N.red : N.silver, { b: 1 }); }); cut(box(214, -118, 120, 60, 4), N.iron, { b: 3 }); for (let i = 0; i < 6; i++) cut(box(222 + (i % 3) * 37, -110 + (i / 3 | 0) * 25, 31, 19, 2), [N.yellow, N.red, N.sea][i % 3], { b: 1 });
      line('M-368,-222 Q0,-300 368,-222', N.ink, 2); for (let i = 0; i < 9; i++) { const x = -320 + i * 80; cut(ell(x, -238 - (4 - Math.abs(i - 4)) * 6, 7, 9), i % 2 ? N.yellow : '#fff2c0', { b: 2 }); }
    }), -1.35, 100);
    // верстак із Малюком
    crate(sp, .6, 3.1, .1, -.7, .72, art([60, -72, 310, 0], () => { cut(box(60, -72, 250, 13), '#c98f55', { s: 0 }); for (const x of [72, 286]) { c.fillStyle = N.wood; c.fillRect(x, -59, 14, 59); } line('M80,-20 H290', N.wood, 7); cut(box(150, -50, 74, 40, 3), N.red, { b: 3 }); cut(box(176, -36, 22, 6, 2), N.silver, { b: 1 }); }, { edge: 0, k: 3 }), '#8a5a35', '#d9a066'); stand(sp, parts('boat').body, 1.85, .84, -.3, 1.02);
    const rig = sp.flap(art([-34, -92, 34, 4], () => { cut(poly([[-26, 0], [-9, -50], [9, -50], [26, 0]]), N.iron, { f: 0 }); }), -3.25, .35, { s: 1.15 }); sp.part(rig, art([-38, -38, 38, 38], () => { const p = []; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, q = i % 4 < 2 ? 36 : 28; p.push([Math.cos(a) * q, Math.sin(a) * q]); } cut(poly(p), N.yellow, { b: 3 }); cut(ell(0, 0, 17), '#4f6f58', { b: 2 }); cut(ell(0, 0, 6), N.iron, { b: 1 }); }, { edge: 2 }), 0, 62, .08, { spin: 1.6, bend: 0 }); rig.h = 1.1; sp.hero(rig, 'gears');
    hero(sp, 'botsman', -1.3, .75, { s: 1.08, axe: 1, yaw: 0 }); hero(sp, 'gayka', .75, 1.0, { s: 1.04 }); hero(sp, 'byte', -2.4, 1.25, { s: 1 });
    const glue = art([-20, -50, 20, 4], () => { cut('M-13,0 V-30 L-5,-38 V-48 H5 V-38 L13,-30 V0Z', '#fff', { f: 0, in: () => { c.fillStyle = N.red; c.fillRect(-20, -26, 40, 16); c.fillStyle = '#fff'; c.font = '800 8px Unbounded'; c.textAlign = 'center'; c.fillText('КЛЕЙ', 0, -15); } }); }); sp.flap(glue, 1.75, 1.35); sp.flap(glue, 2.1, 1.55, { s: .8 }); sp.flap(art([-46, -26, 46, 4], () => { cut(box(-42, -10, 84, 11, 2), '#d3a870', { f: 0 }); cut('M-26,-10 L0,-24 L26,-10Z', N.yellow, { f: 0, in: () => { cut(ell(-6, -13, 4), N.red, { s: 0 }); cut(ell(8, -13, 4), N.red, { s: 0 }); } }); }), 2.85, 1.3, { s: 1.0 }); sparks(sp, 10);
  },

  /* 3 ── вантажівка з плівкою */
  3(sp) {
    sp.ground(groundArt(3, () => { water('#5a7a9a', '#6a86a0', 'rgba(255,210,190,.32)'); meadow('M-400,-60 C-200,-20 200,-30 400,-70 V210 H-400Z', '#9a8a6a', '#b9a880'); cut(box(-420, 18, 840, 112), '#55606c', { s: .3 }); line('M-420,24 H420 M-420,124 H420', '#e6dcc0', 4); c.setLineDash([34, 24]); line('M-420,74 H420', '#fff4dc', 5); c.setLineDash([]); }));
    sp.vfold(vArt(372, 290, () => { skyShape(372, 290, ['#4a5a9a', '#e07a6a', '#ffc98a']); cloudy(-210, -186, 130, '#f0a090'); cloudy(210, -200, 130, '#f0a090'); seaBand(62, '#4f7090', 'rgba(255,200,170,.5)'); }), -1.7, 99);
    // спалах над протокою
    sp.fan(.35, 1.95, -1.32, .78, [N.yellow, N.orange, '#fff2c0', N.red], { n: 15, tooth: .32, glow: '#ff7a20', gi: .6, pulse: 1.3, at: .86 }); sp.fan(-.3, 1.65, -1.2, .46, ['#fff2c0', N.yellow], { n: 11, tooth: .36, glow: '#ffb030', gi: .6, pulse: 1.7, at: .9 });
    bridge(sp, -1.15, { rail: 1 }); bridge(sp, -.72, { fall: .62 });
    // вантажівка та шлагбаум
    const tr = sp.flap(art([-150, -122, 150, 4], () => {
      cut(box(-142, -108, 190, 88, 4), '#eef2f4', { f: -46, in: () => { for (let i = -7; i < 8; i++) line(`M${-46 + i * 13},-110 V-18`, 'rgba(40,70,100,.12)', 2); } }); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { cut(ell(-114 + i * 44, -84 + j * 38, 17), '#cfeaf2', { b: 3 }); line(ell(-114 + i * 44, -84 + j * 38, 11), '#9cc8d8', 2.4); line(ell(-114 + i * 44, -84 + j * 38, 5), '#7fb0c4', 2.4); }
      cut('M52,-20 V-92 H92 C112,-90 120,-66 128,-52 L140,-44 V-20Z', N.sea, { f: 96 }); cut('M80,-82 H94 C104,-80 110,-66 115,-54 H80Z', '#cfeef2', { b: 2 }); eye(98, -66, 4.6); eye(110, -66, 4.6); line('M124,-34 q8,5 14,-1', '#fff', 2.6); cut(box(-146, -22, 290, 8, 2), N.ink, { b: 2 }); for (const x of [-112, -78, 8, 104]) { cut(ell(x, -12, 15), N.ink, { b: 2 }); cut(ell(x, -12, 7), N.silver, { b: 1 }); }
    }), -1.35, 1.0, { s: .98, sway: .004 }); tr.h = 1.25; sp.hero(tr, 'truck'); let go = 0; sp.ticks.push((dt, t, still) => { go += ((sp.o > .985 ? 1 : 0) - go) * (1 - Math.exp(-dt * (sp.o > .985 ? .9 : 16))); tr.g.position.x = -1.35 - (1 - go) * (sp.o > .985 ? .9 : 0); tr.y = still ? 0 : Math.abs(Math.sin(t * 10)) * .012; });
    const post = sp.flap(art([-30, -128, 30, 4], () => { cut(box(-26, -106, 52, 108, 3), N.khaki, { f: 0 }); cut(box(-18, -94, 36, 32, 3), '#cfeef2', { b: 2 }); cut(poly([[-32, -104], [0, -126], [32, -104]]), N.red, { f: 0 }); }), 2.75, .3, { s: 1.12 }); void post;
    const bar = sp.flap(art([-9, -62, 9, 4], () => cut(box(-7, -58, 14, 60, 2), N.silver, { f: 0 })), 1.35, .55, { s: 1 }); sp.part(bar, art([-160, -7, 12, 7], () => cut(box(-158, -5, 168, 10, 4), '#fff', { in: () => { for (let i = 0; i < 6; i++) { c.fillStyle = N.red; c.fillRect(-150 + i * 30, -8, 15, 16); } } }), { edge: 2 }), 0, 52, .06, { hinge: 'z', tuck: 0, rest: -1.0, at: .8, sway: .03 });
    hero(sp, 'guard', 1.95, .85, { s: 1.02 }); hero(sp, 'guard', 3.35, 1.1, { s: .9 }); const pk = sp.flap(art([-46, -46, 46, 4], () => { cut(blob(0, -14, 40, 18, 9, .2), '#7a6a50', { f: 0 }); cut(ell(0, -22, 17, 7), N.ink, { b: 2 }); }), 3.2, -.2, { s: 1 }); void pk; hero(sp, 'mole', 3.2, -.28, { s: .62 });
    for (const [x, z, s] of [[-3.4, 1.75, 1], [-2.3, 1.85, .8], [.4, 1.8, .9], [2.6, 1.8, .9], [-3.5, -.1, 1]]) sp.flap(shared.worm(), x, z, { s, sway: .04 });
    flyers(sp, 12, shared.scrap, 1, (f, t) => { const u = (t * .35 + f.a) % 1, a = f.b * 6.3; f.m.position.set(.25 + Math.cos(a) * u * 1.7, 1.5 + Math.sin(a) * u * .8 + u - u * u * 2.1, -.85 + f.a * .3); f.m.rotation.set(t * 3 + f.i, t * 2, f.i); f.m.scale.setScalar(Math.sin(u * Math.PI) * 1.1 + .01); }, .2); birds(sp, 3);
  },

  /* 4 ── Орел і Страх */
  4(sp) {
    sp.ground(groundArt(4, () => { fill('#6f86b0', '#7f94ba'); cut(box(-420, -262, 330, 480), '#a07a50', { s: .2, in: () => { for (let i = -8; i < 0; i++) line(`M${i * 50},-260 V210`, 'rgba(50,24,10,.3)', 2.4); } }); cut('M-90,-262 C-60,-160 -110,-60 -80,40 S-110,150 -80,210 H90 C60,130 110,40 80,-50 S110,-180 80,-262Z', '#2f86a8', { s: .3, in: () => { for (let i = 0; i < 25; i++) waves(-120, -240 + i * 19, 260, 'rgba(255,255,255,.35)', 2.4, 28); } }); cut(ell(258, 70, 130, 84), '#a8364a', { s: .2, in: () => { line(ell(258, 70, 116, 72), N.yellow, 5); for (let i = 0; i < 12; i++) star(258 + Math.cos(i * TAU / 12) * 96, 70 + Math.sin(i * TAU / 12) * 58, 6, '#fff'); } }); }));
    sp.vfold(vArt(370, 290, () => {
      cut(poly([[-370, 5], [-370, -238], [0, -288], [0, 5]]), '#54755e', { s: 0 }); cut(poly([[0, 5], [0, -288], [370, -238], [370, 5]]), '#d8cfe8', { s: 0, in: () => { for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(120,100,170,.14)'; c.fillRect(i * 32, -300, 15, 310); } c.fillStyle = '#7a5a48'; c.fillRect(0, -40, 372, 46); } });
      cut(box(-330, -206, 190, 120, 4), '#d3a870', { f: -235, in: () => { c.fillStyle = '#26395a'; c.font = 'italic 21px Alegreya'; c.textAlign = 'center'; c.fillText('Не забути:', -235, -178); c.fillText('1. клей  2. міст', -235, -150); c.fillText('3. молоко', -235, -122); } });
      // вікно з банею та графік відсотків
      cut(box(28, -228, 96, 124, 4), '#fff'); cut(box(36, -220, 80, 108, 2), '#bfe0f0', { in: () => { cut(box(48, -140, 56, 30), '#fff', { b: 2 }); cut('M56,-140 C56,-176 96,-176 96,-140Z', '#fff', { f: 76, b: 2 }); line('M76,-168 V-180', N.steel, 3); } }); line('M76,-220 V-112', '#fff', 5);
      cut(box(142, -226, 142, 124, 4), '#fff', { f: 213, in: () => { c.translate(-66, -12); [[226, 12, '5%', '#8fc08a'], [266, 24, '10%', N.yellow], [306, 74, '50%', N.red]].forEach(([x, h, t, q]) => { c.fillStyle = q; c.fillRect(x, -104 - h, 28, h); c.fillStyle = N.ink; c.font = '800 12px Unbounded'; c.textAlign = 'center'; c.fillText(t, x + 14, -110 - h); }); line('M216,-102 H342', N.ink, 3); } });
    }), -1.4, 99);
    const oc = shared.wave(); sp.flap(oc, -.2, -.5, { s: .7, sway: .07 }); sp.flap(oc, .15, .5, { s: .7, sway: .07 }); sp.flap(oc, -.15, 1.5, { s: .75, sway: .07 });
    // стіл Орла
    crate(sp, 1.55, 3.45, .35, -.35, .7, art([155, -70, 345, 0], () => { c.fillStyle = '#7a4a35'; c.fillRect(155, -70, 190, 70); c.fillStyle = '#96603f'; c.fillRect(155, -70, 190, 10); for (const x of [166, 256]) line(box(x, -52, 78, 42, 3), '#c99a5a', 2.6); star(250, -31, 13, N.yellow); }, { edge: 0, k: 3 }), '#5f3828', '#a86f4a');
    const pf = art([-26, -34, 26, 4], () => { cut('M-22,0 L-17,-18 H17 L22,0Z', N.red, { f: 0 }); cut(ell(0, -8, 7), '#fff', { b: 1 }); cut('M-25,-20 C-24,-32 24,-32 25,-20 L15,-20 C13,-25 -13,-25 -15,-20Z', '#c92f3a', { b: 2 }); }), ph = new Sheet(pf); ph.set(.3); ph.mesh.position.set(1.95, .7, .12); ph.mesh.scale.setScalar(1.15); const pg = new THREE.Group(); pg.add(ph.mesh); sp.halfR.add(pg); const P1 = pseudo(sp, 'phone', ph.mesh, .4); ph.mesh.userData.hero = P1; sp.ticks.push((dt, t, still) => { const r = still ? 0 : smooth(Math.sin(t * 1.2), .55, .7); ph.mesh.rotation.z = Math.sin(t * 46) * .09 * Math.max(r, P1.exc); });
    stand(sp, art([-32, -30, 32, 2], () => { cut(box(-28, -7, 56, 8, 1), '#d9b060', { b: 2 }); cut(box(-26, -15, 52, 8, 1), '#c99a48', { b: 2 }); c.fillStyle = N.red; c.font = '800 6px Unbounded'; c.textAlign = 'center'; c.fillText('ТАЄМНО', 0, -9); }), 2.95, .7, .14); const eg = hero(sp, 'eagle', 2.95, -.5, { s: 1.08 }); eg.sway = .012; eg.y = .1;
    // Страх: їсть чутки й росте, від дотику здувається
    let k = .85, vis = .85; new Actor(sp, { x: .72, y: 1.2, z: -.1, r: .68, float: .06, glow: .3, leap: .25, onTap: () => { k = Math.max(.34, k - .2); }, size: dt => { k = Math.min(1.12, k + dt * .022); vis += (k - vis) * (1 - Math.exp(-dt * 9)); return vis; } });
    hero(sp, 'botsman', -2.65, .35, { s: 1.0, axe: 1 }); hero(sp, 'byte', -1.6, .85, { s: 1.0 }); hero(sp, 'gayka', -3.3, 1.05, { s: .94 }); sp.flap(art([-20, -56, 20, 4], () => { cut('M-13,0 V-32 L-5,-40 V-52 H5 V-40 L13,-32 V0Z', '#7fb08a', { f: 0, in: () => { c.fillStyle = '#fff'; c.fillRect(-20, -28, 40, 17); paw(0, -20, 6, '#3f6a4a'); } }); }), -2.1, 1.5, { s: .95 });
    flyers(sp, 9, [A1(() => art([-13, -13, 13, 13], () => { cut(box(-11, -9, 22, 18, 2), '#fff', { b: 1 }); c.fillStyle = N.red; c.font = '800 15px Unbounded'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 0, 1); }, { edge: 1, k: 4 }))], 1, (f, t) => { const u = (t * .16 + f.a) % 1, a = f.b * 6.3; f.m.position.set(.95 + Math.cos(a) * 2.1 * (1 - u), 2.05 + Math.sin(a) * 1.0 * (1 - u), .2 - u * .3); f.m.rotation.z = Math.sin(t * 2 + f.i) * .4; f.m.scale.setScalar(Math.min(1, u * 6, (1 - u) * 4) * .95 + .01); }, .1);
  },

  /* 5 ── Малюк між прожекторами: читач кермує */
  5(sp) {
    sp.ground(groundArt(5, () => water('#123a5c', '#1c4f74', 'rgba(170,215,255,.24)')));
    sp.vfold(vArt(372, 294, () => { skyShape(372, 294, ['#0b1734', '#1f3f6a', '#3f6f94'], () => starry(80, 17)); cloudy(-200, -180, 140, '#34547f'); cloudy(190, -206, 130, '#34547f'); cut('M206,-236 A19,19 0 1 0 222,-206 A15,15 0 1 1 206,-236Z', '#fff3c4', { s: .2 }); seaBand(52, '#17456a', 'rgba(190,225,255,.35)'); }), -1.7, 99);
    bridge(sp, -1.2, { rail: 1 }); bridge(sp, -.78);
    // вежі з прожекторами
    const beamM = new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false }), beams = [];
    for (const [x, ph] of [[-2.45, 0], [2.45, 2]]) { const t = sp.flap(art([-30, -150, 30, 4], () => { line('M-20,2 L-9,-104 M20,2 L9,-104 M-17,-24 L14,-52 M17,-24 L-14,-52 M-13,-58 L11,-86 M13,-58 L-11,-86', N.steel, 5); cut(box(-22, -112, 44, 10, 2), N.iron, { b: 2 }); cut(ell(0, -126, 17), N.iron, { b: 3 }); cut(ell(0, -126, 11), '#fff6c8', { s: 0 }); }), x, -.42, { s: 1, sway: 0 }); void t; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -.52, -1.2, 2.55, .52, -1.2, 2.55], 3)); const m = new THREE.Mesh(g, beamM); m.position.set(x, 1.26, -.38); m.frustumCulled = false; sp.root.add(m); beams.push({ m, x, ph, a: 0 }); }
    const B = hero(sp, 'boat', -.9, .95, { s: .92, sway: .02 }); let px = -.9, pz = .95, dive = 0, k = 0;
    sp.ticks.push((dt, t, still) => {
      const on = smooth(sp.live, .1, .9); k += ((sp.o > .985 ? 1 : 0) - k) * (1 - Math.exp(-dt * (sp.o > .985 ? 4 : 18))); const tx = still ? -.4 : clamp((view.tx || 0) * 3.4, -2.75, 2.75), tz = still ? .95 : clamp(1.05 + (view.ty || 0) * .8, .35, 1.75), vx = tx - px; px += vx * (1 - Math.exp(-dt * 2.6)); pz += (tz - pz) * (1 - Math.exp(-dt * 2.6)); let seen = 0;
      for (const b of beams) { b.m.visible = on > 0; b.a = still ? b.x * -.12 : Math.sin(t * .55 + b.ph) * .85 - b.x * .1; b.m.rotation.y = b.a; const cx = b.x + Math.sin(b.a) * (pz + .38), w = .1 + (pz + .38) * .2; if (Math.abs(cx - px) < w + .55) seen = 1; }
      dive += (seen - dive) * (1 - Math.exp(-dt * 5)); B.g.position.x = lerp(-.9, px, k); B.g.position.z = lerp(.95, pz, k); B.g.scale.x = .92; B.y = k * ((still ? 0 : Math.sin(t * 2.6) * .035) - dive * .34); B.g.rotation.z = k * (still ? 0 : clamp(vx * .05, -.12, .12)); beamM.opacity = .2 + .08 * dive;
    });
    flyers(sp, 12, [shared.bubble], .9, (f, t) => { const u = (t * .7 + f.a) % 1; f.m.position.set(px - .95 - u * .9, .06 + Math.sin(u * 3.1) * .16, pz + (f.b - .5) * .22); f.m.scale.setScalar((1 - u) * 1.15 + .01); }, .1);
    hero(sp, 'botsman', -3.35, 1.45, { s: .82, axe: 1, yaw: 0 }); sp.flap(art([-70, -30, 70, 4], () => cut(blob(0, -8, 62, 18, 10, .18), '#6a7a80', { f: 0 })), -3.3, 1.72, { s: .9 }); hero(sp, 'guard', 1.55, -.45, { s: .52 }); hero(sp, 'guard', -1.6, -.45, { s: .52 });
    for (const [x, z, s] of [[-1.9, 1.95, .8], [.3, 1.95, .8], [2.5, 1.9, .9], [3.3, .55, .7], [-3.4, .3, .7]]) sp.flap(shared.wave(), x, z, { s, sway: .07 }); sparks(sp, 6);
  },

  /* 6 ── під водою: читач світить */
  6(sp) {
    sp.ground(groundArt(6, () => { fill('#6f8f80', '#8a9a78'); srand(9); for (let i = 0; i < 240; i++) { c.fillStyle = i % 2 ? 'rgba(20,60,60,.22)' : 'rgba(255,250,210,.3)'; c.fill(ell(rnd(-390, 390), rnd(-245, 205), rnd(1.5, 5), rnd(1, 3))); } for (let i = 0; i < 12; i++) waves(-400, -220 + i * 38, 820, 'rgba(30,80,80,.16)', 5, 60); [[-210, 120], [120, 160], [310, 60], [-60, 40]].forEach(([x, y]) => cut(blob(x, y, 26, 13, 7, .2), '#7a8a88', { b: 3 })); star(200, 120, 14, N.orange, 5, .5, .3); star(-300, 40, 12, N.red, 5, .5, 1); }));
    sp.vfold(vArt(372, 296, () => { skyShape(372, 296, ['#5fb4c4', '#2a7f98', '#1c5a72'], () => { for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(230,255,250,.1)'; c.fill(poly([[-300 + i * 100, -300], [-260 + i * 100, -300], [-190 + i * 100, 10], [-290 + i * 100, 10]])); } }); cut('M-374,-40 C-260,-90 -180,-30 -80,-60 S120,-90 220,-46 S330,-70 374,-50 V5 H-374Z', '#24586a', { s: .2 }); for (const x of [-300, -120, 130, 300]) stamp(shared.weed(), x, -8, .9); }), -1.6, 100);
    // опори — справжні коробки
    for (const s of [-1, 1]) for (const [x, w, z, h] of [[1.05, .62, -.35, 2.5], [2.75, .5, -.85, 2.35]]) { const a = Math.min(s * x, s * (x + w)), b = Math.max(s * x, s * (x + w)); crate(sp, a, b, z, z - .5, h, art([a * 100, -h * 100, b * 100, 0], () => { const W0 = (b - a) * 100; c.fillStyle = '#9fb0b4'; c.fillRect(a * 100, -h * 100, W0, h * 100); c.fillStyle = 'rgba(20,50,70,.16)'; c.fillRect(a * 100 + W0 / 2, -h * 100, W0, h * 100); srand(x * 90); for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? 'rgba(50,110,90,.45)' : 'rgba(255,255,255,.16)'; c.fill(ell(a * 100 + rnd(W0), -rnd(h * 100), rnd(3, 11), rnd(2, 7))); } for (let i = 1; i < 6; i++) line(`M${a * 100},${-i * 42} h${W0}`, 'rgba(20,50,70,.25)', 2); }, { edge: 0, k: 2.2 }), '#7a8c94', '#b4c2c4'); }
    const helm = art([-52, -86, 52, 16], () => { line(ell(0, -30, 47, 45), '#e8fbff', 5); line('M-30,-54 C-22,-64 -12,-68 -4,-69', '#fff', 6); cut(box(-26, 6, 52, 9, 4), N.yellow, { b: 2 }); }, { edge: 1.4 });
    for (const [id, x, z, s] of [['gayka', -.55, .7, 1.05], ['byte', .6, 1.05, 1.02], ['botsman', -2.35, .75, .98]]) { const f = hero(sp, id, x, z, { s }); sp.part(f, helm, 0, JOINT[id].h, .16, { at: .7 }); f.y = .06; sp.ticks.push((dt, t, still) => { f.y = still ? .06 : .09 + Math.sin(t * 1.2 + x * 2) * .06; }); }
    const gb = (x, z, s, o) => { const f = hero(sp, 'goby', x, z, { s, sway: .05, ...o }); sp.ticks.push((dt, t, still) => { f.y = still ? .3 : .35 + Math.sin(t * 1.5 + x) * .1; }); }; gb(2.15, .85, 1.05); gb(3.1, 1.3, .8, { flip: true }); gb(-3.2, 1.4, .85, { flip: true });
    const an = sp.flap(art([-46, -92, 46, 4], () => { line('M0,-8 V-70 M-20,-58 H20', '#8a6a50', 9); line(ell(0, -80, 9), '#8a6a50', 6); line('M-36,-30 C-34,2 34,2 36,-30', '#8a6a50', 9); }), 1.75, 1.6, { s: .8, yaw: .3 }); void an;
    for (const [x, z, s] of [[-3.55, .4, 1.1], [-1.4, 1.75, .9], [3.5, .3, 1.15], [2.7, 1.8, .8], [-2.9, 1.85, .7], [.05, -.55, 1]]) sp.flap(shared.weed(), x, z, { s, sway: .06 });
    flyers(sp, 26, [shared.bubble], 1, (f, t) => { const u = (t * (.1 + f.b * .1) + f.a) % 1; f.m.position.set((f.b * 9.7 % 1 - .5) * 7.4 + Math.sin(u * 14 + f.i) * .09, .1 + u * 3, (f.a * 7.3 % 1) * 2.6 - 1.0); f.m.scale.setScalar(Math.min(1, u * 8, (1 - u) * 6) * (.35 + f.b * .75) + .01); }, .1);
    const la = art([-24, -22, 40, 22], () => { cut(box(-22, -8, 34, 16, 4), N.yellow, { b: 2 }); cut('M10,-10 L24,-18 V18 L10,10Z', N.iron, { b: 2 }); cut(ell(26, 0, 6, 17), '#fffbe0', { s: 0 }); }, { edge: 1.6, k: 4 }), F = new Sheet(la); F.mesh.material = crisp(matOf(la).clone()); Object.assign(F.mesh.material, { emissive: new THREE.Color('#fff8d8'), emissiveMap: F.mesh.material.map, emissiveIntensity: .8 }); F.mesh.castShadow = false; F.set(.1); sp.root.add(F.mesh);
    sp.ticks.push((dt, t, still) => { const on = smooth(sp.live, 0, .5); F.mesh.visible = on > 0; F.mesh.scale.setScalar(Math.max(.001, on)); F.mesh.position.set(view.torch.x, view.torch.y, view.torch.z + .1); F.mesh.rotation.z = still ? 0 : Math.sin(t * 2) * .1; });
  },

  /* 7 ── падіння арки */
  7(sp) {
    sp.ground(groundArt(7, () => { water('#2a3f66', '#3a5478', 'rgba(255,170,120,.3)'); meadow('M-400,40 C-280,60 -200,110 -190,210 H-400Z', '#5a6a58', '#7a8a68'); meadow('M400,40 C300,70 230,120 220,210 H400Z', '#6a4a50', '#8a6468'); }));
    sp.vfold(vArt(372, 296, () => { skyShape(372, 296, ['#1a1638', '#7a2f50', '#f07a48'], () => starry(46, 23, 170, 290)); cloudy(-200, -160, 150, '#a84a58'); cloudy(170, -180, 150, '#a84a58'); seaBand(50, '#33466e', 'rgba(255,170,110,.5)'); }), -1.7, 99);
    sp.fan(-.55, 1.7, -1.3, .62, [N.yellow, N.orange, '#fff2c0'], { n: 13, tooth: .34, glow: '#ff7a20', gi: .6, pulse: 1.9, at: .84 }); sp.fan(.7, 1.95, -1.35, .74, [N.red, N.yellow, N.orange], { n: 15, tooth: .32, glow: '#ff5a20', gi: .55, pulse: 1.5, at: .88 }); sp.fan(2.5, 1.7, -1.3, .42, ['#fff2c0', N.yellow], { n: 11, tooth: .36, glow: '#ffb030', gi: .55, pulse: 2.2, at: .9 });
    bridge(sp, -.85, { rail: 1 }); const br = bridge(sp, -.2);
    let f = 0, v = 0, hit = false; const A = pseudo(sp, 'arch', br.spans[0][1], .8, () => { f = 0; v = 0; hit = false; fallAt = sp.live + .55; }); br.tag(A); let fallAt = 2;
    sp.ticks.push((dt, t, still) => { if (sp.o < .97) { f = 0; v = 0; hit = false; fallAt = 2; } else if (sp.live > fallAt || still) { v += dt * 2.6; f += v * dt; if (f >= 1) { f = 1; if (!hit) { hit = true; if (v > .5 && !still) Sound.voice('arch'); } v *= -.22; if (Math.abs(v) < .05) v = 0; } } const sh = !hit && sp.live > fallAt - .5 && !still ? Math.sin(t * 60) * .012 : 0; br.set(clamp(f + sh)); splash = hit ? splash + dt : 0; }); let splash = 0;
    const spl = [-.55, 0, .55].map((x, i) => { const s = new Sheet(art([-44, -84, 44, 4], () => { cut('M-40,2 C-34,-30 -30,-54 -38,-70 C-22,-58 -16,-44 -12,-30 C-10,-56 -4,-74 4,-82 C8,-60 10,-44 13,-28 C20,-44 28,-52 38,-58 C32,-38 38,-18 40,2Z', '#bfe6f2', { f: 0 }); })); s.set(.2); s.mesh.position.set(x, 0, .02 + (i % 2) * .16); sp.root.add(s.mesh); return s.mesh; }); sp.ticks.push(() => { spl.forEach((m, i) => { const q = splash > 0 ? Math.sin(clamp((splash - i * .05) / 1.5) * Math.PI) : 0; m.visible = q > .01; m.scale.set(1.25, Math.max(.01, q * 1.5), 1); }); });
    hero(sp, 'gayka', -3.15, .95, { s: 1.0 }); hero(sp, 'byte', -2.35, 1.35, { s: .98 }); hero(sp, 'botsman', -3.45, 1.6, { s: .8, axe: 1 }); hero(sp, 'mole', 3.05, .95, { s: .92 }); hero(sp, 'guard', 3.55, 1.5, { s: .72 });
    for (const [x, z, s] of [[-1.05, .75, .85], [.55, .95, .95], [1.7, 1.35, .9], [-.5, 1.65, .85], [.9, 1.85, .7]]) sp.flap(shared.wave(), x, z, { s, sway: .08 }); hero(sp, 'boat', .35, 1.35, { s: .72, sway: .05 });
    flyers(sp, 16, [shared.dart], 1, (q, t) => { const u = (t * (.14 + q.b * .07) + q.a) % 1; q.m.position.set(-4.1 + u * 4.6, 2.15 + q.b * 1.1 + Math.sin(u * 5 + q.i) * .16 - u * u * .75, -1.0 + (q.a * 7.3 % 1) * 1.5); q.m.rotation.set(-.35, 0, -.06 - u * .28); q.m.scale.setScalar(Math.min(1, u * 9, (1 - u) * 9) * .9 + .01); }, .3);
    flyers(sp, 14, shared.scrap, 1, (q, t) => { const u = splash > 0 ? clamp(splash * .55 - q.a * .18) : 0, a = q.b * 6.3; q.m.position.set(Math.cos(a) * u * 1.5, .7 + u * 1.9 - u * u * 2.7, .1 + Math.sin(a) * u * .8); q.m.rotation.set(u * 9, u * 7, q.i); q.m.scale.setScalar(Math.sin(u * Math.PI) * 1.15 + .001); }, .2);
  },

  /* 8 ── берег, чай, нове креслення */
  8(sp) {
    sp.ground(groundArt(8, () => { water('#4f9ab4', '#5faabc', 'rgba(255,250,220,.4)'); meadow('M-400,-120 C-240,-60 -60,-20 60,40 C180,90 300,60 400,20 V210 H-400Z', '#b0aa5e', '#d0c878'); cut(ell(-90, 120, 170, 58), '#c94a4a', { s: .3, in: () => { for (let i = -10; i < 11; i++) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-90 + i * 34, 50, 15, 140); c.fillRect(-270, 120 + i * 24, 360, 10); } } }); }));
    sp.vfold(vArt(372, 292, () => { skyShape(372, 292, ['#f08a5a', '#ffc878', '#fff0b8']); cloudy(-210, -190, 140, '#ffe4cc'); cloudy(200, -204, 130, '#ffe4cc'); cut(poly([[-374, -70], [-290, -120], [-220, -90], [-150, -138], [-60, -70], [-60, 4], [-374, 4]]), '#c98a8a', { s: .2 }); seaBand(64, '#4a94b0', 'rgba(255,250,210,.55)'); }), -1.7, 99);
    sp.fan(1.55, 2.35, -1.35, .56, [N.yellow, N.orange], { n: 20, glow: '#ff9a20', spin: .05 }); bridge(sp, -1.15, { rail: 1 }); bridge(sp, -.72, { fall: 1 });
    // холодильник із листівкою Орла
    crate(sp, -3.55, -2.75, -.1, -.7, 1.6, art([-355, -160, -275, 0], () => { c.fillStyle = '#e8f2f0'; c.fillRect(-355, -160, 80, 160); c.fillStyle = 'rgba(30,70,90,.1)'; c.fillRect(-315, -160, 40, 160); line('M-355,-108 H-275', N.steel, 3); line('M-285,-146 V-120 M-285,-96 V-54', N.steel, 5); cut(box(-345, -34, 34, 24, 1), '#fff', { b: 2 }); line('M-340,-27 h22 M-340,-21 h16', N.steel, 1.6); cut(ell(-328, -36, 3), N.red, { b: 1 }); }, { edge: 0, k: 3 }), '#b9ccd0', '#fff');
    const card = new Sheet(art([-30, -24, 30, 24], () => { cut(box(-28, -22, 56, 44, 2), '#fff', { b: 2 }); c.fillStyle = '#bfe0f0'; c.fillRect(-24, -18, 48, 36); stamp(parts('eagle').head, -3, 17, .4); cut(ell(0, -21, 3.4), N.red, { b: 1 }); }, { edge: 1, k: 5 })); card.mesh.position.set(-3.2, .82, -.08); card.mesh.scale.setScalar(1.05); sp.halfL.add(card.mesh); const cg = pseudo(sp, 'eagle', card.mesh, .32); card.mesh.userData.hero = cg; sp.ticks.push((dt, t) => { card.mesh.rotation.z = .08 + Math.sin(t * 16) * .14 * cg.exc; });
    hero(sp, 'gayka', -1.75, .55, { s: 1.04 }); hero(sp, 'byte', -.55, .85, { s: 1.04 }); hero(sp, 'botsman', .65, .5, { s: 1.06, axe: 1, yaw: 0 }); hero(sp, 'boat', 2.45, .05, { s: 1.02, sway: .05 });
    sp.flap(art([-58, -44, 58, 4], () => { cut(poly([[-54, 0], [-42, -36], [50, -36], [56, 0]]), '#d3a870', { f: 0, in: () => { line('M-34,-10 H34 M-24,-10 V-2 M0,-10 V-2 M24,-10 V-2 M-16,-10 C-8,-28 8,-28 16,-10', '#26395a', 3); c.fillStyle = N.red; c.font = 'italic 14px Alegreya'; c.fillText('план Ж?', 22, -22); } }); }), -1.15, 1.45, { s: 1.05 });
    const mug = q => art([-18, -34, 22, 4], () => { line('M11,-20 q12,0 9,9 q-3,6 -10,3', q, 4); cut(box(-13, -26, 26, 28, 4), q, { f: 0 }); paw(0, -12, 7, '#fff'); }); sp.flap(mug(N.red), -2.35, 1.35); sp.flap(mug(N.sea), .15, 1.45); sp.flap(mug(N.yellow), -.05, 1.75, { s: .85 });
    for (const [x, z, s] of [[-3.5, 1.1, 1.2], [-3.0, 1.75, 1], [1.7, 1.3, 1.15], [2.6, 1.55, 1], [3.4, 1.3, 1.2], [1.3, 1.85, .8]]) sp.flap(shared.worm(), x, z, { s, sway: .05 }); sp.flap(shared.wave(), 1.6, -.2, { s: .7, sway: .07 }); sp.flap(shared.wave(), 3.3, .4, { s: .7, sway: .07 });
    birds(sp, 6); flyers(sp, 6, [shared.bubble], .9, (f, t) => { const u = (t * .25 + f.a) % 1; f.m.position.set([-2.35, .15, -.05][f.i % 3] + Math.sin(u * 7 + f.i) * .06, .4 + u * .9, 1.4); f.m.scale.setScalar(Math.sin(u * Math.PI) * .6 + .01); }, .1);
  },
};
