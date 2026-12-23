/* Розвороти: що саме стоїть на кожній сторінці. Спереду z>0, позаду z<0, корінець x=0. */
'use strict';

/* настрій кожного розвороту: стіл/тло, ключове світло, розсіяне світло, тепла лампа */
const MOOD = [
  { bg: '#12706b', key: '#fff0d8', ki: 2.7, sky: '#d9fff4', gr: '#7a5a46', hi: 1.5, lamp: 0 },
  { bg: '#f2a92f', key: '#fff1d2', ki: 2.7, sky: '#fff6e0', gr: '#b98a4a', hi: 1.6, lamp: 0 },
  { bg: '#9c2f2c', key: '#ffe0b4', ki: 2.2, sky: '#ffe9d6', gr: '#8a4030', hi: 1.45, lamp: 8, lc: '#ff8a2a', lp: [-1.8, .75, .75] },
  { bg: '#2f9fc4', key: '#fff6dc', ki: 2.9, sky: '#e6f8ff', gr: '#a59a5a', hi: 1.6, lamp: 0 },
  { bg: '#6aa638', key: '#fff8d8', ki: 2.7, sky: '#f2ffe0', gr: '#6d8a3a', hi: 1.55, lamp: 0 },
  { bg: '#262a5e', key: '#a9bcff', ki: 1.75, sky: '#8fa0e8', gr: '#3a3560', hi: 1.25, lamp: 11, lc: '#ffcf7a', lp: [-.9, 1.7, 2.2] },
  { bg: '#c4692a', key: '#ffe2ac', ki: 2.7, sky: '#fff0d0', gr: '#8a5a2a', hi: 1.45, lamp: 0 },
  { bg: '#a82f2b', key: '#ffdcae', ki: 2.6, sky: '#ffeeda', gr: '#9a4a2a', hi: 1.5, lamp: 0 },
  { bg: '#4a2368', key: '#ffd9b8', ki: 1.95, sky: '#d9b8ff', gr: '#5a3060', hi: 1.3, lamp: 20, lc: '#ffb04a', lp: [0, 2.3, 1.9] },
];

/* ── малюнок самої сторінки ── */
const groundArt = (k, fn) => art([-400, -260, 400, 260], () => {
  c.fillStyle = PAPER; c.fillRect(-400, -260, 800, 520);
  c.save(); const p = box(-386, -246, 772, 446, 10); c.clip(p); fn(); c.restore();
  line(p, 'rgba(120,60,30,.35)', 1.5);
  stitch(-380, 212, 232, 17); stitch(148, 212, 232, 17);
  c.fillStyle = INK; c.textBaseline = 'middle'; c.textAlign = 'right'; c.font = '27px Kurale, serif';
  c.save(); c.translate(-18, 222); c.scale(1, 1.25); const w = Math.min(1, 118 / c.measureText(STORY[k].title).width); c.scale(w, w > .8 ? 1 : .86); c.fillText(STORY[k].title, 0, 0); c.restore();
  c.save(); c.translate(80, 222); c.scale(1, 1.25); c.textAlign = 'center'; c.fillText(k, 0, 0); c.restore();
  petal(66, 222, 26, 7, Math.PI, C.leaf); petal(94, 222, 26, 7, 0, C.leaf);
}, { edge: 0, k: 2.2 });
const fill = (col, col2) => { const g = c.createLinearGradient(0, -260, 0, 210); g.addColorStop(0, col); g.addColorStop(1, col2 || col); c.fillStyle = g; c.fillRect(-400, -260, 800, 520); };
const lawn = (a, b, tint, s) => { fill(a, b); srand(s); for (let i = 0; i < 150; i++) petal(rnd(-390, 390), rnd(-240, 205), rnd(10, 20), rnd(2.5, 4.5), -Math.PI / 2 + rnd(-.7, .7), tint); };
const blooms = (list, r = 15) => list.forEach(([x, y, a, b]) => { sprig(x, y, .4, r * 2, C.dark); sprig(x, y, 2.7, r * 2, C.dark); flower(x, y, r, a, b); });
const road = (d, w, col, edge) => { line(d, edge, w + 9); line(d, col, w); line(d, 'rgba(255,255,255,.16)', w * .5); };
const vArt = (w, h, fn) => art([-w, -h, w, 4], fn, { k: 1.9 });
/* небо, вирізане хмаркою */
function skyShape(w, h, col, bot, inside) {
  const p = new Path2D(); p.moveTo(-w, 5); p.lineTo(-w, -h * .62); const n = 8;
  for (let i = 0; i < n; i++) { const x = -w + 2 * w * (i + 1) / n, m = -w + 2 * w * (i + .5) / n, y = -h * (.62 + .24 * Math.sin((i + 1) / n * Math.PI)); p.quadraticCurveTo(m, -h * (.86 + .3 * Math.sin((i + .5) / n * Math.PI)), x, y); }
  p.lineTo(w, 5); p.closePath();
  const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, col); g.addColorStop(1, bot || col); cut(p, g, { s: 0, in: inside });
}
const grove = (list, kind) => list.forEach(([x, y, h, p]) => at(x, y, 1, () => tree(p?.kind || kind, h, p || {})));
const A1 = fn => { let v; return () => v || (v = fn()); };     // спільні деталі малюємо один раз

const shared = {
  grass: A1(() => art([-75, -34, 75, 4], () => grass(150, 34, C.leaf, C.green, 15), { edge: 2 })),
  grassDark: A1(() => art([-75, -34, 75, 4], () => grass(150, 34, '#1c4a4e', '#2a6a5c', 15), { edge: 2 })),
  grassGold: A1(() => art([-75, -34, 75, 4], () => grass(150, 34, '#a8621f', '#d08a2c', 15), { edge: 2 })),
  sun: A1(() => art([-28, -28, 28, 28], () => { cut(ell(0, 0, 26), C.yellow, { f: 0 }); eye(-9, -4, 3.6); eye(9, -4, 3.6); cheek(-15, 5, 5); cheek(15, 5, 5); line('M-8,6 Q0,14 8,6', C.wine, 2.6); }, { edge: 2, k: 3 })),
  sunflower: A1(() => art([-44, -170, 48, 4], () => sunflower(128, 24, 6))),
  mallowR: A1(() => art([-30, -165, 30, 4], () => mallow(150))),
  mallowY: A1(() => art([-30, -140, 30, 4], () => mallow(125, C.orange, C.yellow))),
  mush: A1(() => art([-34, -62, 46, 4], () => { mushroom(54); at(27, 0, .6, () => mushroom(50)); })),
  fence: A1(() => art([-80, -88, 80, 4], () => {
    for (const x of [-64, -22, 22, 64]) cut(box(x - 4, -72, 8, 76, 3), C.brown, { b: 3 });
    for (let j = 0; j < 5; j++) { const y = -12 - j * 11, s = j % 2 ? 1 : -1; let d = `M-80,${y}`; for (let i = 0; i < 4; i++) d += ` Q${-60 + i * 40},${y + s * (i % 2 ? 7 : -7)} ${-40 + i * 40},${y}`; line(d, j % 2 ? '#a06a3c' : '#c08a52', 8); }
    at(-64, -70, 1, () => cut('M-9,0 C-20,-6 -17,-18 -8,-20 L8,-20 C17,-18 20,-6 9,0Z', '#b4532a', { f: 0, b: 3 })); at(22, -70, 1, () => cut('M-7,0 C-15,-5 -13,-12 -6,-15 L6,-15 C13,-12 15,-5 7,0Z', '#2f7a45', { f: 0, b: 3 }));
  })),
  wing: A1(() => art([-20, -16, 20, 14], () => { for (const s of [-1, 1]) at(0, 0, s, () => { cut('M1,0 C4,-18 20,-18 19,-6 C18,2 8,3 1,0Z', C.orange, { b: 2, s: .2 }); cut('M1,0 C10,2 15,8 10,13 C5,14 1,6 1,0Z', C.yellow, { b: 2, s: .2 }); c.fillStyle = C.red; c.beginPath(); c.arc(13, -8, 2.6, 0, TAU); c.fill(); }); cut(ell(0, 0, 1.8, 9), INK, { s: 0 }); }, { edge: 1.6, k: 3 })),
  wingB: A1(() => art([-20, -16, 20, 14], () => { for (const s of [-1, 1]) at(0, 0, s, () => { cut('M1,0 C4,-18 20,-18 19,-6 C18,2 8,3 1,0Z', '#3d7fd0', { b: 2, s: .2 }); cut('M1,0 C10,2 15,8 10,13 C5,14 1,6 1,0Z', C.sky, { b: 2, s: .2 }); }); cut(ell(0, 0, 1.8, 9), INK, { s: 0 }); }, { edge: 1.6, k: 3 })),
  bee: A1(() => art([-14, -14, 14, 12], () => { cut(ell(-6, -7, 5, 7, -.4), '#eaf6ff', { b: 1 }); cut(ell(6, -7, 5, 7, .4), '#eaf6ff', { b: 1 }); cut(ell(0, 1, 10, 7), C.yellow, { b: 1, in: () => { c.fillStyle = INK; c.fillRect(-4, -8, 3, 20); c.fillRect(2, -8, 3, 20); } }); eye(-7, 0, 1.6); }, { edge: 1.4, k: 3 })),
  leaves: ['#d8432a', '#f0892a', '#f7bd33', '#a8341f'].map(col => A1(() => art([-13, -16, 13, 14], () => { cut('M0,-15 C10,-9 14,2 0,12 C-14,2 -10,-9 0,-15Z', col, { f: 0, b: 1 }); line('M0,-10 L0,13', 'rgba(80,20,10,.5)', 1.4); }, { edge: 1.2, k: 3 }))),
  bits: [C.red, C.yellow, '#3fa7c9', '#7fb23c', '#f08a8f'].map(col => A1(() => art([-6, -5, 6, 5], () => cut(box(-6, -5, 12, 10, 1), col, { s: 0, f: 0 }), { edge: 0, k: 2 }))),
  puff: A1(() => art([-20, -16, 20, 16], () => cut(blob(0, 0, 15, 12, 7), '#fffdf6', { s: .2, f: 0 }), { edge: 1 })),
};

/* ── дрібнота, що літає над сторінкою ── */
function flyers(sp, n, arts, size, move, bend = .35) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const s = new Sheet(arts[i % arts.length]()); s.set(bend); s.mesh.scale.setScalar(.001); s.mesh.castShadow = n < 16;
    sp.root.add(s.mesh); list.push({ s, m: s.mesh, a: (i * .618) % 1, b: (i * .377 + .2) % 1, i });
  }
  sp.ticks.push((dt, t, still) => { const on = smooth(sp.live, .1, .9); for (const f of list) { f.m.visible = on > 0; if (!on) continue; f.m.scale.setScalar(size); move(f, still ? 3 : t, dt); f.m.scale.multiplyScalar(on); } });
}
const butterflies = (sp, n = 5) => flyers(sp, n, [shared.wing, shared.wingB], 1.25, (f, t) => {
  const u = t * .35 + f.a * 9; f.m.position.set(Math.sin(u + f.b * 6) * 3, 1.1 + f.b * 1.3 + Math.sin(u * 2.7) * .3, .4 + Math.cos(u * 1.3) * 1.1);
  f.s.set(.35 + Math.abs(Math.sin(t * 9 + f.i)) * 1); f.m.rotation.set(-.7, Math.sin(u) * .7, Math.cos(u) * .5);
});
const glow = (sp, n, col, area) => {
  const m = new THREE.MeshBasicMaterial({ color: col }), g = new THREE.OctahedronGeometry(.032), L = Array.from({ length: n }, (_, i) => { const q = new THREE.Mesh(g, m); sp.root.add(q); return { q, a: i * .618 % 1, b: i * .377 % 1 }; });
  sp.ticks.push((dt, t) => { const on = smooth(sp.live, .1, 1); for (const { q, a, b } of L) { q.visible = on > 0; const u = t * .3 + a * 20; q.position.set((a - .5) * area[0] + Math.sin(u) * .4, .4 + b * area[1] + Math.sin(u * 1.7) * .25, (b * 7 % 1 - .4) * 3.2 + Math.cos(u) * .3); q.scale.setScalar(on * (.35 + .95 * smooth(Math.sin(u * 3 + b * 9), -.3, .8))); } });
};

/* ── персонажі: збірка з деталей ── */
const JOINT = {
  did: { h: 132, ax: 25, ay: 122 }, baba: { h: 122, ax: 23, ay: 113 }, hare: { h: 112, ax: 19, ay: 103 },
  wolf: { h: 158, ax: 33, ay: 146 }, bear: { h: 176, ax: 45, ay: 162 }, fox: { h: 166, ax: 24, ay: 152 },
};
const made = {};
function hero(sp, id, x, z, o = {}) {
  const d = made[id] || (made[id] = cast[id]()), j = JOINT[id], top = { did: 235, baba: 205, hare: 250, wolf: 265, bear: 290, fox: 280 }[id] || 95;
  const f = sp.flap(d.body, x, z, { s: 1, yaw: -x * .07, h: top / 100 * (o.s || 1), sway: .008, ...o });
  f.h = top / 100;
  if (j) {
    if (d.tail) sp.part(f, d.tail, id === 'fox' ? 20 : 34, id === 'fox' ? 18 : 40, -.13, { hinge: 'z', tuck: .9, rest: 0, sway: .07, at: .72 });
    sp.part(f, d.arm, -j.ax, j.ay, -.06, { hinge: 'z', rest: -.35, wave: -1.35, at: .68, sway: .03 });
    sp.part(f, d.arm, j.ax, j.ay, -.06, { hinge: 'z', rest: .35, wave: 1.35, at: .68, sway: .03 });
    if (d.ear) { sp.part(f, d.ear, -14, j.h + 48, .05, { rest: .16, at: .8, sway: .06, d: 5 }); sp.part(f, d.ear, 14, j.h + 48, .05, { rest: -.16, at: .8, sway: .06, d: 5 }); }
    if (d.jaw) f.jaw = sp.part(f, d.jaw, -10, j.h + 4, .06, { rest: .16, at: .7 });
    f.head = sp.part(f, d.head, 0, j.h, .11, { at: .66, sway: id === 'fox' ? 0 : .035 });
  }
  return sp.hero(f, id);
}

const SCENES = {
  /* 1 ── хата, дід, баба */
  1(sp) {
    sp.ground(groundArt(1, () => {
      lawn('#8cc152', '#6aa83c', 'rgba(255,255,190,.35)', 11);
      road('M40,-60 C30,20 -60,60 -40,260', 62, '#f0cf8a', '#d9ab5c');
      blooms([[-330, 160, C.red, C.orange], [320, 165, '#fff', C.pink], [-215, 20, C.yellow, '#fff'], [240, 40, C.red, C.pink]], 17);
    }));
    sp.vfold(vArt(372, 262, () => {
      skyShape(372, 262, '#7ccbe6', '#e2f4ea'); cloud(-210, -168, 110); cloud(190, -188, 130);
      hill([[-372, -92], [-220, -132], [-60, -88], [130, -140], [372, -96]], '#a8d06a', { f: 0 });
      grove([[-318, -92, 66], [-280, -100, 78], [300, -96, 82], [338, -90, 64], [196, -118, 58]], 'oak');
      hill([[-372, -58], [-190, -84], [0, -50], [200, -88], [372, -60]], C.yellow, { f: 0, in: () => { srand(4); for (let i = 0; i < 170; i++) { const x = rnd(-370, 370), y = -rnd(4, 78); c.fillStyle = i % 3 ? '#d9891f' : '#7a4316'; c.beginPath(); c.arc(x, y, rnd(1.5, 3.6), 0, TAU); c.fill(); } } });
      hill([[-372, -26], [-150, -40], [100, -22], [372, -34]], C.green, { f: 0 });
    }), -1.72, 98);
    // хата: справжня об'ємна коробка з чотирисхилою стріхою
    const Hx = 1.24, front = art([-124, -122, 124, 0], () => {
      c.fillStyle = '#fffdf5'; c.fillRect(-124, -122, 248, 122);
      c.fillStyle = 'rgba(150,130,190,.13)'; c.fillRect(0, -122, 124, 122); c.fillStyle = 'rgba(60,30,40,.18)'; c.fillRect(-124, -122, 248, 9);
      c.fillStyle = '#2f6fb0'; c.fillRect(-124, -17, 248, 17); stitch(-124, -27, 248, 9, C.red);
      cut(box(20, -92, 44, 92, 3), C.leaf, { f: 42, in: () => { flower(42, -58, 14, C.red, C.yellow); sprig(42, -40, 1.57, 26, C.cream); line('M20,-92 h44', C.cream, 4); } }); cut(ell(28, -42, 3), C.yellow, { b: 2 });
      for (const x of [-70, 98]) {
        const w = x > 0 ? 30 : 46, l = x - w / 2; cut(box(l - 5, -88, w + 10, 50, 3), '#2f6fb0', { b: 4 }); cut(box(l, -83, w, 40, 2), '#7fc4e4', { s: .2, in: () => { c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(poly([[l, -43], [l + 16, -83], [l + 26, -83], [l + 8, -43]])); } });
        line(`M${x},-83 v40 M${l},-64 h${w}`, '#fffdf5', 3.4);
        if (x < 0) for (const s of [-1, 1]) { cut(box(x + s * (w / 2 + 14) - 9, -88, 18, 50, 2), C.leaf, { b: 3, in: () => flower(x + s * (w / 2 + 14), -63, 8, C.red, C.yellow, '#fff', 7) }); }
      }
      flower(-16, -66, 15, C.red, C.orange); sprig(-16, -52, 2.2, 24, C.leaf, C.red); sprig(-16, -52, .9, 24, C.leaf, C.red);
    }, { edge: 0, k: 3 });
    sp.panel(front, (x, y) => [x / 100, y / 100, -.22]);
    for (const s of [-1, 1]) sp.facet(s, [[s * Hx, 0, -.22], [s * Hx, 0, -1.5], [s * Hx, 1.22, -1.5], [s * Hx, 1.22, -.22]], '#efe6dc');
    const thatch = art([-158, -128, 158, 8], () => {
      const p = new Path2D(); p.moveTo(-88, -126); p.lineTo(88, -126); p.lineTo(157, -2); for (let i = 0; i < 13; i++) { const x = 157 - i * 24.15; p.quadraticCurveTo(x - 12, 12, x - 24.15, -2); } p.closePath();
      cut(p, '#e2ab48', { s: 0, f: 0, in: () => { srand(8); for (let i = 0; i < 330; i++) { const t = rnd(), y = -126 + t * 130, x = rnd(-1, 1) * (90 + t * 70); line(`M${x},${y} l${x * .07},${rnd(9, 20)}`, ['#c98a2c', '#f6cf7c', '#b87622'][i % 3], 1.6); } for (const y of [-88, -46]) line(`M-170,${y} Q0,${y + 9} 170,${y}`, 'rgba(120,64,16,.38)', 5); c.fillStyle = '#c98a2c'; c.fillRect(-100, -128, 200, 9); } });
    }, { edge: 0, k: 3 });
    const E = [1.12, .08], Rg = [2.18, -.86];
    sp.panel(thatch, (x, y) => { const t = (y + .04 * 100) / 130; return [x / 100, lerp(E[0], Rg[0], t), lerp(E[1], Rg[1], t)]; });
    sp.panel(thatch, (x, y) => { const t = (y + 4) / 130; return [x / 100, lerp(E[0], Rg[0], t), lerp(-1.78, Rg[1], t)]; });
    for (const s of [-1, 1]) sp.facet(s, [[s * 1.56, 1.13, .08], [s * 1.56, 1.13, -1.78], [s * .87, 2.16, -.86]], '#cf9638');
    const zz = -.62, q = [[.52, .82], [zz, zz - .3]];
    for (const [a, b, col] of [[[.52, zz], [.82, zz], '#fff7ea'], [[.82, zz], [.82, zz - .3], '#dccfc4'], [[.52, zz], [.52, zz - .3], '#f3e6d8']]) sp.facet(1, [[a[0], 1.8, a[1]], [b[0], 1.8, b[1]], [b[0], 2.62, b[1]], [a[0], 2.62, a[1]]], col);
    sp.facet(1, [[.47, 2.62, zz + .05], [.87, 2.62, zz + .05], [.87, 2.62, zz - .35], [.47, 2.62, zz - .35]], '#b4532a');
    flyers(sp, 6, [shared.puff], 1, (f, t) => { const u = (t * .13 + f.a) % 1; f.m.position.set(.67 + Math.sin(u * 5 + f.b * 6) * .16 + u * .5, 2.65 + u * 1.25, -.77); f.m.rotation.set(-.3, Math.sin(u * 7 + f.i) * .5, u * 2); f.m.scale.setScalar(Math.sin(Math.min(1, u * 1.15) * Math.PI) * 1.5 + .01); });

    sp.fan(-2.55, 2.75, -1.35, .52, [C.yellow, C.orange], { face: shared.sun(), spin: 0, glow: '#ff9a20' });
    sp.flap(art([-90, -215, 90, 4], () => tree('oak', 205, { col: '#3b8a45', col2: '#5fae48', col3: '#b7d95a', fruit: C.red, seed: 12 })), -3.05, -.95);
    sp.flap(art([-90, -190, 90, 4], () => tree('oak', 180, { fruit: C.red, seed: 9 })), 3.05, -.85);
    sp.flap(shared.mallowR(), -1.78, -.35, { s: .9 }); sp.flap(shared.mallowY(), -2.15, -.12, { s: .9 }); sp.flap(shared.mallowR(), 1.85, -.4, { s: .85 });
    sp.flap(shared.sunflower(), 2.5, -.3, { s: 1.05 }); sp.flap(shared.sunflower(), 2.95, .05, { s: .85 });
    sp.flap(shared.fence(), -3.05, .5, { yaw: .15 }); sp.flap(shared.fence(), 3.05, .62, { yaw: -.15 });
    hero(sp, 'did', -1.5, .75); hero(sp, 'baba', 1.42, .72);
    hero(sp, 'cat', 2.55, 1.45, { s: .8 });
    const hen = sp.flap(art([-42, -62, 40, 4], () => {
      line('M-6,-14 L-8,0 M8,-14 L8,0', C.orange, 3.4); cut('M-18,-18 C-40,-28 -40,-54 -34,-60 C-24,-52 -20,-44 -8,-42 L14,-44 C34,-36 30,-10 4,-10 C-6,-10 -14,-12 -18,-18Z', '#fff6ea', { f: 6 }); petal(-8, -30, 28, 9, .15, '#e9b98a'); petal(-8, -26, 22, 7, .3, C.orange);
    }), -.35, 1.5, { s: 1 });
    sp.part(hen, art([-14, -34, 26, 6], () => { cut('M-8,-22 C-10,-34 -2,-34 0,-28 C2,-36 10,-34 8,-24Z', C.red, { b: 2 }); cut('M-10,2 C-12,-28 14,-32 14,-12 C14,0 6,6 -10,2Z', '#fff6ea', { b: 2 }); cut(poly([[13, -16], [25, -11], [13, -7]]), C.orange, { b: 1 }); eye(5, -15, 2.6); }), 16, 40, .06, { hinge: 'z', tuck: 2, sway: .3 });
    hen.h = .8; sp.hero(hen, 'hen');
    sp.flap(shared.grass(), -3.0, 1.75, {}); sp.flap(shared.grass(), 1.1, 1.85, { s: .8 });
    butterflies(sp, 3);
  },

  /* 2 ── коло печі */
  2(sp) {
    sp.ground(groundArt(2, () => {
      fill('#b9753f', '#c98650'); for (let i = -7; i < 8; i++) { line(`M${i * 56},-260 V210`, 'rgba(80,36,14,.45)', 2.5); }
      srand(6); for (let i = 0; i < 60; i++) { const x = rnd(-390, 390), y = rnd(-240, 200); line(`M${x},${y} v${rnd(14, 50)}`, 'rgba(90,44,18,.22)', 1.6); }
      const rug = box(-190, 26, 400, 128, 4); cut(rug, C.wine, { in: () => { [[26, C.red], [40, C.cream], [47, C.leaf], [62, C.yellow], [68, C.red], [108, C.yellow], [114, C.leaf], [130, C.cream], [138, C.red]].forEach(([y, q]) => { c.fillStyle = q; c.fillRect(-190, y, 400, q === C.cream || q === C.yellow ? 6 : 16); }); stitch(-190, 76, 400, 28, C.yellow, C.red); } });
    }));
    sp.vfold(vArt(368, 282, () => {
      cut(poly([[-368, 5], [-368, -250], [0, -281], [368, -250], [368, 5]]), '#8fcbd0', { s: 0, f: 0, in: () => {
        srand(3); for (let y = 0; y < 9; y++) for (let x = -9; x < 10; x++) { c.fillStyle = 'rgba(255,255,255,.36)'; const X = x * 40 + (y % 2) * 20, Y = -18 - y * 29; for (let i = 0; i < 4; i++) petal(X, Y, 7, 3, i * Math.PI / 2 + .78, 'rgba(255,255,255,.42)'); }
        c.fillStyle = '#7b4a2b'; c.fill(poly([[-368, -250], [0, -281], [368, -250], [368, -236], [0, -266], [-368, -236]])); c.fillStyle = '#fff6e2'; c.fillRect(-368, -30, 736, 35); stitch(-368, -40, 736, 13);
      } });
      cut(box(-76, -224, 152, 142, 4), '#fffaf0', { f: 0 }); cut(box(-64, -213, 128, 120, 2), '#9adcf0', { s: .25, in: () => { cloud(-28, -186, 50); hill([[-70, -140], [0, -152], [70, -136]], '#a8d06a'); at(38, -132, 1, () => tree('oak', 48)); c.save(); c.translate(0, -90); hill([[-70, -28], [10, -36], [70, -26]], C.yellow); c.restore(); } });
      line('M0,-213 V-93 M-64,-160 H64', '#fffaf0', 7);
      for (const s of [-1, 1]) cut(`M${s * 10},-236 C${s * 50},-222 ${s * 92},-226 ${s * 96},-236 L${s * 104},-98 L${s * 74},-98 C${s * 78},-150 ${s * 66},-196 ${s * 10},-212Z`, '#fffdf6', { f: s * 86, in: () => { stitch(s > 0 ? 70 : -110, -128, 40, 13); stitch(s > 0 ? 70 : -110, -113, 40, 11); flower(s * 90, -150, 12, C.red, C.orange); } });
      cut(box(-104, -242, 208, 9, 4), C.brown);
      cut(box(200, -176, 140, 9, 2), C.brown); [[222, C.red, '#fff'], [268, C.blue, C.yellow], [314, C.leaf, C.red]].forEach(([x, a, b]) => cut(ell(x, -196, 19), '#fffaf0', { in: () => flower(x, -196, 14, a, b) }));
      for (let i = 0; i < 4; i++) at(214 + i * 34, -165, 1, () => sprig(0, 0, 1.57, 38, i % 2 ? C.leaf : '#8a7a2a', i % 2 ? C.red : C.yellow));
    }), -1.3, 99);
    // піч
    const x0 = -278, x1 = -92, w = x1 - x0, cx = (x0 + x1) / 2, oven = art([x0, -140, x1, 0], () => {
      c.fillStyle = '#fffaf0'; c.fillRect(x0, -140, w, 140); c.fillStyle = 'rgba(90,40,60,.08)'; c.fillRect(cx, -140, w, 140);
      cut(box(x0, -142, w, 13), '#2f6fb0', { f: cx }); c.fillStyle = '#2f6fb0'; c.fillRect(x0, -12, w, 12); stitch(x0, -24, w, 11);
      cut(`M${cx - 46},-34 L${cx - 46},-72 C${cx - 46},-122 ${cx + 46},-122 ${cx + 46},-72 L${cx + 46},-34Z`, C.red, {}); cut(`M${cx - 37},-34 L${cx - 37},-70 C${cx - 37},-110 ${cx + 37},-110 ${cx + 37},-70 L${cx + 37},-34Z`, '#2a0f12', { s: 0, in: () => { const g = c.createRadialGradient(cx, -36, 4, cx, -44, 52); g.addColorStop(0, '#ffb02e'); g.addColorStop(1, 'rgba(200,40,10,0)'); c.fillStyle = g; c.fillRect(x0, -140, w, 140); } });
      for (const s of [-1, 1]) { sprig(cx + s * 70, -44, -1.57 + s * .1, 60, C.leaf, C.red); flower(cx + s * 70, -48, 15, C.red, C.orange); flower(cx + s * 67, -108, 9, C.yellow, C.red); }
    }, { edge: 0, k: 3 });
    const Z = [-.05, -1.3]; sp.panel(oven, (x, y) => [x / 100, y / 100, Z[0]], -1);
    const bx = (a, b, y, Y, z, zb, cf) => { for (const [X, col] of [[a, cf[0]], [b, cf[1]]]) sp.facet(X < 0 ? -1 : 1, [[X, y, z], [X, y, zb], [X, Y, zb], [X, Y, z]], col); sp.facet(a < 0 ? -1 : 1, [[a, Y, z], [b, Y, z], [b, Y, zb], [a, Y, zb]], cf[2]); };
    bx(-2.78, -.92, 0, 1.4, ...Z, ['#e6dcd2', '#d9cdc6', '#fff4e2']);
    const flue = art([-240, -275, -130, -138], () => { c.fillStyle = '#fffaf0'; c.fillRect(-240, -275, 110, 140); c.fillStyle = 'rgba(90,40,60,.08)'; c.fillRect(-185, -275, 60, 140); stitch(-240, -272, 110, 13); flower(-185, -208, 27, C.red, C.orange); for (const s of [-1, 1]) { sprig(-185, -182, 1.57 - s * 1.1, 42, C.leaf, C.red); sprig(-185, -234, -1.57 + s * 1.1, 36, C.leaf, C.yellow); } }, { edge: 0, k: 3 });
    sp.panel(flue, (x, y) => [x / 100, y / 100, -.45], -1); bx(-2.4, -1.3, 1.4, 2.75, -.45, -1.2, ['#e6dcd2', '#d9cdc6', '#fff4e2']);
    // вогонь
    const flames = [0, 1, 2].map(i => { const a = art([-13, -46, 13, 2], () => { cut('M0,-44 C4,-30 13,-22 11,-8 C9,2 -9,2 -11,-8 C-13,-20 -4,-26 0,-44Z', '#ff7a1a', { s: 0 }); cut('M1,-26 C3,-18 7,-14 6,-6 C4,1 -5,1 -6,-6 C-7,-14 0,-16 1,-26Z', '#ffe066', { s: 0 }); }, { edge: 0, k: 3 }), s = new Sheet(a), m = new THREE.MeshBasicMaterial({ map: texOf(a.cv), alphaTest: .4, side: THREE.DoubleSide }); s.mesh.material = m; s.mesh.castShadow = false; s.mesh.position.set(-1.85 + (i - 1) * .2, .33, .01 + (i % 2) * .03); sp.halfL.add(s.mesh); return s.mesh; });
    sp.ticks.push((dt, t, still) => { flames.forEach((m, i) => { const q = still ? 1 : 1 + Math.sin(t * 11 + i * 2) * .14 + Math.sin(t * 7.3 + i) * .12; m.scale.set(1.05, q * (i === 1 ? 1.25 : .95), 1); }); lamp.flick = still ? 1 : .85 + Math.sin(t * 12) * .1 + Math.sin(t * 7.7) * .1; });
    // підвіконня
    const sill = art([-74, -13, 74, 0], () => { c.fillStyle = '#fff6e2'; c.fillRect(-74, -13, 148, 13); stitch(-74, -11, 148, 9); }, { edge: 0, k: 3 });
    sp.panel(sill, (x, y) => [x / 100, .86 + y / 100, -.52]); for (const s of [-1, 1]) { sp.facet(s, [[0, .99, -.52], [s * .74, .99, -.52], [s * .74, .99, -1.4], [0, .99, -1.4]], '#fffaf0'); sp.facet(s, [[s * .5, .3, -1.2], [s * .5, .88, -.6], [s * .5, .88, -1.3]], '#b98050'); }
    new Actor(sp, { x: 0, y: .99, z: -.93, r: .4, leap: .6 });
    // стіл
    const cloth = art([165, -88, 335, 0], () => { cut('M165,-88 H335 V-20 L320,-30 L303,-14 L285,-30 L268,-14 L250,-30 L232,-14 L215,-30 L197,-14 L180,-30 L165,-20Z', '#fffdf6', { s: 0, in: () => { stitch(165, -52, 170, 14); flower(207, -68, 11, C.red, C.orange); flower(250, -68, 11, C.red, C.orange); flower(293, -68, 11, C.red, C.orange); } }); }, { edge: 0, k: 3 });
    sp.panel(cloth, (x, y) => [x / 100, y / 100, .42], 1); sp.facet(1, [[1.65, .88, .42], [3.35, .88, .42], [3.35, .88, -.45], [1.65, .88, -.45]], '#fffaf0');
    for (const X of [1.7, 3.3]) sp.facet(1, [[X, 0, .4], [X, 0, .28], [X, .88, .28], [X, .88, .4]], '#7b4a2b');
    const stand = (a, x, y, z, s = 1) => { const q = new Sheet(a); q.set(.3); q.mesh.position.set(x, y, z); q.mesh.scale.setScalar(s); sp.half(x).add(q.mesh); };
    stand(art([-30, -46, 30, 2], () => { cut('M-29,-32 L29,-32 C28,-10 16,0 10,0 L-10,0 C-16,0 -28,-10 -29,-32Z', '#b4532a', { f: 0, in: () => { line('M-30,-22 Q0,-14 30,-22', C.yellow, 3); } }); cut('M-25,-32 C-18,-46 18,-48 25,-32Z', '#fff3d6', { f: 0 }); }), 2.15, .88, .1);
    stand(art([-22, -66, 22, 2], () => { cut('M-10,-62 L10,-62 L8,-48 C24,-38 22,-6 13,0 L-13,0 C-22,-6 -24,-38 -8,-48Z', C.leaf, { f: 0, in: () => flower(0, -24, 12, C.yellow, C.red, '#fff') }); }), 3, .88, 0);
    stand(art([-34, -14, 34, 2], () => { cut(box(-24, -12, 48, 11, 5), '#d79a5a', { b: 3 }); cut(box(-34, -9, 11, 5, 2), C.brown, { b: 1 }); cut(box(23, -9, 11, 5, 2), C.brown, { b: 1 }); }), 2.62, .88, .3);
    hero(sp, 'baba', 1.05, .55, { yaw: 0 });
    hero(sp, 'cat', -3.25, .75, { s: .85 });
    sp.flap(art([-46, -104, 46, 4], () => { cut('M-32,-74 C-50,-40 -46,-6 -36,0 L36,0 C46,-6 50,-40 32,-74Z', '#e3cfa6', { f: 0, in: () => { c.fillStyle = INK; c.font = '20px Kurale'; c.textAlign = 'center'; c.fillText('борошно', 0, -28); stitch(-50, -20, 100, 11); } }); cut('M-32,-74 C-40,-92 40,-92 32,-74 C20,-64 -20,-64 -32,-74Z', '#fffdf6', { f: 0 }); }), -2.95, 1.55, { s: .9 });
    sp.flap(art([-26, -160, 26, 4], () => { cut(box(-3, -156, 6, 112, 3), C.brown); cut('M-8,-50 L8,-50 L24,0 L-24,0Z', C.straw, { f: 0, in: () => { for (let i = -5; i < 6; i++) line(`M${i * 1.4},-50 L${i * 4.4},2`, '#a8752a', 1.4); } }); cut(box(-10, -52, 20, 6, 2), C.red); }), 3.5, 1.05, { s: .95, yaw: -.3 });
    flyers(sp, 7, [shared.puff], .55, (f, t) => { const u = (t * .22 + f.a) % 1; f.m.position.set(-.25 + f.b * .5 + Math.sin(u * 6 + f.i) * .1, 1.85 + u * .85, -.8); f.m.rotation.set(0, u * 4, u * 3); f.m.scale.setScalar(Math.sin(u * Math.PI) * .5 + .01); });
  },

  /* 3 ── дорога, вітряк, лелека */
  3(sp) {
    sp.ground(groundArt(3, () => {
      fill('#f3c64e', '#e9ae35'); srand(12); for (let i = 0; i < 260; i++) petal(rnd(-390, 390), rnd(-240, 205), rnd(12, 24), 3.4, -Math.PI / 2 + rnd(-.4, .4), i % 2 ? 'rgba(190,112,20,.45)' : 'rgba(255,240,170,.6)');
      road('M-430,70 C-250,20 -160,140 0,86 C160,30 260,140 430,80', 104, '#f7e3b4', '#cf9338');
      blooms([[-340, 172, '#3d7fd0', '#9ccbf0'], [345, 175, C.red, C.orange], [40, 178, C.red, C.pink], [-130, -60, '#3d7fd0', '#9ccbf0'], [150, -90, C.red, C.orange]], 16);
    }));
    sp.vfold(vArt(372, 285, () => {
      skyShape(372, 285, '#54b7e4', '#dff3ee'); cloud(-120, -196, 140); cloud(130, -216, 110); cloud(300, -156, 100);
      hill([[-372, -96], [-200, -138], [0, -92], [170, -146], [372, -104]], '#8fc05a', { f: 0 });
      hill([[-372, -70], [-160, -108], [40, -66], [240, -104], [372, -74]], C.yellow, { f: 0, in: () => { for (let i = -9; i < 10; i++) line(`M${i * 26},-130 Q${i * 34},-60 ${i * 60},10`, 'rgba(196,120,20,.4)', 4); } });
      at(214, -98, .34, () => { cut(box(-60, -60, 120, 60), '#fffdf5'); cut(poly([[-84, -54], [-50, -120], [50, -120], [84, -54]]), C.straw, { f: 0 }); cut(box(-14, -42, 28, 42), C.blue, { s: 0 }); }); at(166, -92, 1, () => tree('oak', 52)); at(262, -96, 1, () => tree('oak', 46));
      hill([[-372, -34], [-180, -52], [20, -26], [210, -54], [372, -36]], C.green, { f: 0 });
    }), -1.35, 104);
    sp.vfold(vArt(362, 92, () => { // стіна жита
      srand(31); for (let k = 0; k < 2; k++) for (let i = 0; i < 46; i++) { const x = -356 + i * 15.8 + k * 6, h = rnd(58, 84) - k * 10, l = rnd(-7, 7); line(`M${x},2 Q${x},${-h * .6} ${x + l},${-h + 18}`, k ? '#e0a02c' : '#c07f1e', 3); for (let j = 0; j < 4; j++) { petal(x + l, -h + 22 - j * 6, 11, 4.4, -1, k ? '#f8cf5c' : '#e3a534'); petal(x + l, -h + 22 - j * 6, 11, 4.4, -2.14, k ? '#eab540' : '#cf8f28'); } }
      cut(box(-362, -20, 724, 24), '#d6932a', { s: 0 });
    }), -.5, 101);
    sp.fan(2.35, 2.85, -1.35, .55, [C.yellow, C.orange], { face: shared.sun(), glow: '#ff9a20' });
    // вітряк
    const mill = sp.flap(art([-66, -205, 66, 4], () => {
      cut('M-62,0 L-34,-138 L34,-138 L62,0Z', '#b4783f', { f: 0, in: () => { for (let y = -126; y < 0; y += 15) line(`M-70,${y} H70`, 'rgba(70,30,10,.35)', 2); } });
      cut('M-46,-132 C-34,-206 34,-206 46,-132 C20,-124 -20,-124 -46,-132Z', C.red, { f: 0, in: () => { for (let i = 0; i < 4; i++) line(`M-60,${-190 + i * 16} Q0,${-176 + i * 16} 60,${-190 + i * 16}`, 'rgba(90,10,20,.4)', 2.5); } });
      cut(box(-15, -54, 30, 54, [15, 15, 0, 0]), '#5d3823', { f: 0 }); cut(ell(0, -92, 13), '#ffe9a8', { in: () => line('M0,-110 v40 M-20,-92 h40', '#5d3823', 3) });
    }), -2.6, -.35, { s: 1.12, sway: .003 });
    sp.part(mill, art([-128, -128, 128, 128], () => {
      for (let i = 0; i < 4; i++) at(0, 0, 1, () => { cut(box(-3.5, -126, 7, 126, 2), C.brown, { b: 3 }); cut(poly([[4, -124], [38, -118], [32, -26], [4, -20]]), '#fffdf6', { b: 4, f: 20, in: () => { for (let y = -112; y < -20; y += 16) line(`M0,${y} H44`, 'rgba(120,70,40,.55)', 2); stitch(2, -124, 40, 10); } }); }, i * Math.PI / 2 + .3);
      flower(0, 0, 17, C.yellow, C.red, '#fff');
    }), 0, 150, .24, { spin: .55, at: .7, bend: 0 });
    mill.h = 2.3; sp.hero(mill, 'mill');
    // лелека на гнізді
    const st = sp.flap(art([-44, -190, 44, 4], () => { cut(box(-4, -160, 8, 164, 3), C.brown); at(0, 0, 1, () => { cut(ell(0, -162, 40, 13), '#8a5a30', {}); srand(5); for (let i = 0; i < 34; i++) { const x = rnd(-38, 30); line(`M${x},${-162 + rnd(-10, 9)} l${rnd(8, 20)},${rnd(-7, 7)}`, i % 2 ? '#c08a4e' : '#5d3823', 2); } }); }), 1.55, -.3, { s: 1.08, sway: .004 });
    sp.part(st, art([-58, -84, 50, 6], () => {
      line('M-4,-26 L-5,4 M8,-26 L9,4', C.red, 3.6); cut('M-20,-36 C-22,-54 0,-54 16,-48 L46,-40 C40,-26 6,-18 -8,-24Z', '#fffdf6', { f: 6 }); cut('M4,-44 L49,-42 C42,-28 26,-24 14,-28Z', INK, { b: 2 });
      cut('M-20,-36 C-26,-52 -20,-60 -24,-68 C-26,-82 -6,-82 -8,-68 C-8,-56 -2,-52 -4,-42Z', '#fffdf6', { b: 3 }); cut(poly([[-22, -75], [-57, -64], [-20, -67]]), C.red, { b: 2 }); eye(-15, -72, 2.6);
    }), 0, 168, .06, { sway: .05, at: .78 });
    st.h = 2.5; sp.hero(st, 'stork');
    for (const [x, z, s] of [[2.75, .1, 1.15], [3.3, .3, 1], [3.05, .62, .8], [-3.5, .5, .85], [-3.15, 1.5, .75], [3.35, 1.55, .72]]) sp.flap(shared.sunflower(), x, z, { s });
    sp.flap(shared.grassGold(), -1.35, 1.85, { s: .9 }); sp.flap(shared.grassGold(), 1.5, 1.88, { s: .9 });
    new Actor(sp, { x: 0, z: .88, r: .44, from: [-3.3, .7], road: 2.1 }); butterflies(sp, 5);
  },

  /* 4 ── березовий гай, зайчик */
  4(sp) {
    sp.ground(groundArt(4, () => {
      lawn('#a5cf5a', '#7db844', 'rgba(255,255,210,.4)', 5); road('M-430,120 C-260,150 -170,60 -30,110 C120,160 260,60 430,120', 70, '#f0dca0', '#c7a75a');
      blooms([[-320, 20, '#fff', C.yellow], [-60, 178, C.red, C.pink], [150, 175, '#fff', C.yellow], [330, 178, C.pink, '#fff'], [-250, 178, '#fff', C.pink], [40, -40, C.yellow, '#fff']], 15);
    }));
    sp.vfold(vArt(372, 288, () => {
      skyShape(372, 288, '#a9dfe6', '#f3f8d4'); cloud(-60, -212, 120); cloud(170, -196, 90);
      hill([[-372, -90], [-120, -130], [140, -96], [372, -128]], '#b9d96a', { f: 0 });
      grove([[-340, -60, 170], [-262, -72, 190, { seed: 2 }], [-178, -70, 150, { seed: 8 }], [186, -70, 160, { seed: 4 }], [262, -74, 194, { seed: 6 }], [342, -64, 168]], 'birch');
      grove([[-92, -84, 78], [-44, -84, 62], [60, -82, 70], [112, -86, 84]], 'oak');
      hill([[-372, -56], [-170, -78], [30, -48], [220, -78], [372, -54]], C.green, { f: 0 });
    }), -1.35, 104);
    sp.vfold(vArt(360, 78, () => { for (let i = -4; i < 5; i++) at(i * 82, 0, 1, () => bush(104, i % 2 ? 62 : 74, i % 2 ? '#3f8f46' : C.leaf, i % 2 ? '#8cc152' : C.green, i % 3 === 0 ? '#fff' : 0)); cut(box(-360, -10, 720, 14), C.leaf, { s: 0 }); }), -.55, 102);
    const B = (h, sd) => art([-62, -h - 4, 62, 4], () => tree('birch', h, { seed: sd }));
    sp.flap(B(272, 3), -3.2, -.3); sp.flap(B(240, 7), -2.35, -.1); sp.flap(B(280, 9), 3.3, -.3); sp.flap(B(220, 2), 2.55, -.05);
    sp.fan(-1.05, 2.72, -1.15, .46, [C.yellow, C.orange], { face: shared.sun(), glow: '#ff9a20' });
    hero(sp, 'hare', 1.35, .6, { s: 1.06 });
    const cab = art([-40, -52, 40, 4], () => { cut(blob(0, -22, 30, 22, 7), '#4f9a3f', { f: 0 }); cut(blob(0, -26, 21, 18, 7), '#8cc152', { f: 0 }); cut(ell(0, -28, 12, 13), '#cfe88a', { f: 0, in: () => line('M0,-44 V-10 M0,-28 L-10,-36 M0,-28 L10,-36', '#8cc152', 2) }); });
    sp.flap(cab, 2.35, 1.1); sp.flap(cab, 2.95, 1.3, { s: .85 }); sp.flap(cab, 3.4, .95, { s: .9 });
    const car = art([-26, -62, 26, 4], () => { for (const x of [-13, 0, 13]) { petal(x, -16, 40, 7, -1.57 + x * .02, C.leaf); petal(x, -16, 34, 6, -1.2 + x * .02, C.green); petal(x, -16, 34, 6, -1.95 + x * .02, C.green); } cut('M-22,0 C-22,-20 22,-20 22,0Z', C.orange, { f: 0 }); });
    sp.flap(car, 1.95, 1.65, { s: .9 }); sp.flap(car, .55, 1.72, { s: .8 });
    sp.flap(shared.mush(), -2.75, 1.05); sp.flap(shared.mush(), -3.4, .75, { s: .8 });
    sp.flap(shared.grass(), -3.05, 1.8); sp.flap(shared.grass(), -1.1, 1.9, { s: .85 }); sp.flap(shared.grass(), 3.0, 1.9, { s: .9 });
    new Actor(sp, { x: -1.0, z: .85, r: .46, from: [-3.4, 1.1], yaw: .35 }); butterflies(sp, 5);
  },

  /* 5 ── вечірній ліс, вовк */
  5(sp) {
    sp.ground(groundArt(5, () => {
      lawn('#2c5f6a', '#24505e', 'rgba(140,220,200,.28)', 15); road('M-430,140 C-250,90 -140,150 10,110 C170,70 280,140 430,110', 74, '#7f8fae', '#3c4a72');
      blooms([[-330, 40, '#b8c8ff', '#fff'], [-190, 178, '#d9a0ff', '#fff'], [70, 176, '#b8c8ff', '#fff'], [310, 178, '#d9a0ff', '#fff'], [250, 20, '#b8c8ff', '#fff']], 14);
    }));
    const S = (col, x) => ({ col, n: 4, snow: x });
    sp.vfold(vArt(372, 300, () => {
      skyShape(372, 300, '#2b2f74', '#8a62a8', () => { srand(17); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,244,200,${rnd(.4, 1)})`; c.beginPath(); c.arc(rnd(-350, 350), -rnd(130, 280), rnd(.8, 2.4), 0, TAU); c.fill(); } });
      grove([[-350, -40, 170, S('#4a4a8c')], [-292, -50, 200, S('#4a4a8c')], [-232, -44, 160, S('#4a4a8c')], [-170, -52, 186, S('#4a4a8c')], [-110, -48, 146, S('#4a4a8c')], [110, -48, 150, S('#4a4a8c')], [172, -50, 192, S('#4a4a8c')], [236, -44, 166, S('#4a4a8c')], [296, -48, 204, S('#4a4a8c')], [352, -40, 172, S('#4a4a8c')]], 'spruce');
      grove([[-322, -14, 160, S('#2c4f74')], [-250, -18, 178, S('#2c4f74')], [-186, -14, 140, S('#2c4f74')], [-62, -20, 100, S('#2c4f74')], [66, -20, 104, S('#2c4f74')], [196, -14, 150, S('#2c4f74')], [262, -18, 182, S('#2c4f74')], [330, -14, 158, S('#2c4f74')]], 'spruce');
      hill([[-372, -34], [-160, -56], [30, -30], [220, -54], [372, -32]], '#1f4a55', { f: 0 });
    }), -1.35, 104);
    sp.vfold(vArt(360, 66, () => { for (let i = -4; i < 5; i++) at(i * 82, 0, 1, () => bush(104, i % 2 ? 50 : 62, '#173c48', i % 2 ? '#245a5c' : '#2d6b62', i % 3 === 0 ? '#c05a8a' : 0)); cut(box(-360, -10, 720, 14), '#173c48', { s: 0 }); }), -.55, 102);
    sp.fan(-1.2, 2.78, -1.15, .5, ['#fff3c4', '#ffe08a'], { glow: '#ffe9a0', gi: .75, n: 16, tooth: .03, face: art([-26, -26, 26, 26], () => { cut(ell(0, 0, 25), '#fff6d6', { f: 0 }); line('M-14,-3 Q-9,2 -4,-3 M4,-3 Q9,2 14,-3 M-6,10 Q0,14 6,10', '#a88a4a', 2.4); cheek(-15, 6, 4); cheek(15, 6, 4); }, { edge: 1, k: 3 }) });
    const F = (h, col, sn) => art([-h * .28, -h - 4, h * .28, 4], () => tree('spruce', h, { col, n: 5, snow: sn }));
    sp.flap(F(285, '#1f5f58', '#5fae9a'), -3.3, -.35); sp.flap(F(235, '#2a7565', '#74c0a6'), -2.5, -.05); sp.flap(F(290, '#1f5f58', '#5fae9a'), 3.35, -.35); sp.flap(F(220, '#2a7565', '#74c0a6'), 2.85, .2); sp.flap(F(150, '#358672', '#8fd0b4'), -3.45, .75);
    // сова на пеньку
    const owl = sp.flap(art([-46, -58, 46, 4], () => { cut('M-34,0 L-28,-46 L28,-46 L36,0Z', '#6a4a52', { f: 0, in: () => line('M-16,-40 L-18,0 M6,-40 L8,0', 'rgba(30,10,30,.4)', 2) }); cut(ell(0, -47, 28, 8), '#d9b48c', { b: 2 }); line('M-14,-47 a14,4 0 1 0 28,0 a14,4 0 1 0 -28,0', '#a87a54', 1.6); }), -2.3, .72);
    sp.part(owl, art([-34, -76, 34, 4], () => { cut('M-26,-10 C-34,-50 -26,-62 -26,-74 L-10,-62 L10,-62 L26,-74 C26,-62 34,-50 26,-10 C18,4 -18,4 -26,-10Z', '#8a6a5a', { f: 0 }); cut(ell(0, -18, 15, 17), '#e8d2b4', { b: 2, in: () => { for (let y = -30; y < 0; y += 7) line(`M-12,${y} q4,5 8,0 q4,5 8,0 q4,5 8,0`, '#a87a54', 1.6); } }); for (const s of [-1, 1]) { cut(ell(s * 11, -46, 12), '#fff3d0', { b: 2 }); eye(s * 10, -46, 6.5); } cut(poly([[-4, -40], [4, -40], [0, -31]]), C.orange, { b: 1 }); }), 0, 46, .05, { at: .8, sway: .06 });
    owl.h = 1.25; sp.hero(owl, 'owl');
    hero(sp, 'wolf', 1.5, .55, { s: 1.02 });
    const mb = art([-34, -62, 46, 4], () => { mushroom(54, '#6d7be0'); at(27, 0, .6, () => mushroom(50, '#a06ae0')); });
    sp.flap(mb, 3.3, 1.35); sp.flap(mb, -1.85, 1.85, { s: .7 }); sp.flap(shared.grassDark(), -3.1, 1.85); sp.flap(shared.grassDark(), 2.4, 1.85, { s: .9 }); sp.flap(shared.grassDark(), .75, 1.92, { s: .7 });
    new Actor(sp, { x: -.85, z: .9, r: .46, from: [-3.4, 1.55], yaw: .35 }); glow(sp, 26, '#ffef9a', [7, 2.4]);
  },

  /* 6 ── малинник, ведмідь */
  6(sp) {
    sp.ground(groundArt(6, () => {
      lawn('#a8b84a', '#8aa23c', 'rgba(255,236,150,.4)', 25); road('M-430,130 C-260,90 -150,160 0,115 C160,70 280,150 430,120', 74, '#f0cf8a', '#b98a3e');
      blooms([[-330, 178, C.yellow, C.orange], [-200, 30, '#fff', C.yellow], [120, 178, C.red, C.orange], [330, 176, C.yellow, C.orange]], 16);
    }));
    sp.vfold(vArt(372, 295, () => {
      skyShape(372, 295, '#f7c766', '#fdeebc'); cloud(-60, -216, 110, '#fff7e0'); cloud(120, -230, 90, '#fff7e0');
      const o1 = { col: '#7c9a3a', col2: '#93b145', col3: '#cfd96a' }, o2 = { col: '#4d7f35', col2: '#6a9a3c', col3: '#b7c94a' };
      grove([[-330, -60, 190, o1], [-232, -70, 170, o1], [-140, -70, 130, o1], [146, -70, 136, o1], [236, -70, 176, o1], [332, -60, 196, o1]], 'oak'); grove([[-286, -24, 190, o2], [-184, -30, 140, o2], [190, -30, 146, o2], [288, -24, 194, o2]], 'oak');
      hill([[-372, -46], [-160, -70], [30, -40], [220, -70], [372, -44]], '#6f8f35', { f: 0 });
    }), -1.35, 104);
    sp.vfold(vArt(360, 92, () => { for (let i = -4; i < 5; i++) at(i * 82, 0, 1, () => bush(108, i % 2 ? 72 : 90, '#2f6b3a', i % 2 ? '#4f8f3c' : '#62a045', '#d8285a')); cut(box(-360, -12, 720, 16), '#2f6b3a', { s: 0 }); }), -.55, 102);
    // дуб із вуликом
    const oak = sp.flap(art([-120, -285, 120, 4], () => { tree('oak', 278, { tw: .075, col: '#3a6b2c', col2: '#588a34', col3: '#a9c24a', seed: 14 }); cut(ell(0, -58, 13, 17), '#3a1f12', { s: .1 }); line('M-46,-128 V-112', C.straw, 3); cut('M-46,-116 C-74,-112 -76,-70 -62,-60 L-30,-60 C-16,-70 -18,-112 -46,-116Z', '#e8b03c', { f: -46, in: () => { for (let y = -106; y < -60; y += 11) line(`M-80,${y} Q-46,${y + 7} -10,${y}`, 'rgba(140,80,10,.55)', 3); } }); cut(ell(-46, -74, 7), '#3a1f12', { s: 0 }); }), -2.75, -.15, { sway: .005 });
    oak.h = 1.6; sp.hero(oak, 'hive');
    sp.flap(art([-90, -250, 90, 4], () => tree('oak', 240, { col: '#5a7a2c', col2: '#7d9c38', col3: '#cfd05a', seed: 3 })), 3.35, -.4);
    hero(sp, 'bear', 1.6, .45, { s: .98 });
    const rb = art([-66, -84, 66, 4], () => bush(130, 84, '#2f7a45', '#4f9a3f', '#e02a5c')); sp.flap(rb, 3.15, 1.05); sp.flap(rb, -3.3, 1.25, { s: .85 }); sp.flap(rb, 2.75, 1.75, { s: .6 });
    sp.flap(art([-30, -62, 30, 4], () => { cut('M-24,-48 C-32,-20 -24,0 -18,0 L18,0 C24,0 32,-20 24,-48Z', '#b4532a', { f: 0, in: () => { c.fillStyle = C.yellow; c.beginPath(); c.moveTo(-40, -60); c.lineTo(40, -60); c.lineTo(40, -38); c.quadraticCurveTo(20, -20, 12, -36); c.quadraticCurveTo(2, -12, -8, -34); c.quadraticCurveTo(-20, -26, -40, -38); c.fill(); c.fillStyle = PAPER; c.font = '16px Kurale'; c.textAlign = 'center'; c.fillText('мед', 0, -7); } }); cut(box(-28, -58, 56, 11, 5), C.straw, { f: 0 }); }), .55, 1.6, { s: .95 });
    sp.flap(shared.mush(), -1.95, 1.7, { s: .9 }); sp.flap(shared.grass(), -3.0, 1.95, { s: .8 }); sp.flap(shared.grass(), 1.55, 1.95, { s: .8 });
    new Actor(sp, { x: -.95, z: .9, r: .46, from: [-3.4, 1.2], yaw: .35 });
    flyers(sp, 9, [shared.bee], .95, (f, t) => { const u = t * (1.1 + f.b * .7) + f.a * 20; f.m.position.set(-2.9 + Math.sin(u) * (.6 + f.b), 1.1 + Math.sin(u * 2.3) * .35 + f.a * .7, .45 + Math.cos(u) * .55); f.s.set(.15 + Math.abs(Math.sin(t * 30 + f.i)) * .5); f.m.rotation.y = Math.cos(u) > 0 ? Math.PI : 0; });
  },

  /* 7 ── осінь, лисичка */
  7(sp) {
    sp.ground(groundArt(7, () => {
      fill('#eda33c', '#dd8a2c'); srand(44); for (let i = 0; i < 210; i++) petal(rnd(-390, 390), rnd(-240, 205), rnd(9, 19), rnd(4, 7), rnd(TAU), ['rgba(200,60,30,.55)', 'rgba(255,215,90,.7)', 'rgba(160,60,20,.4)'][i % 3]);
      road('M-430,130 C-260,100 -150,160 0,120 C160,80 280,150 430,120', 74, '#f9e2ae', '#b8651f'); blooms([[-330, 178, C.red, C.yellow], [-60, 180, C.wine, C.orange], [330, 176, C.red, C.yellow]], 15);
    }));
    const a1 = { col: '#c3451f', col2: '#e0692a', col3: '#f7bd33' }, a2 = { col: '#d98a1f', col2: '#f0ad33', col3: '#fff0a0' }, a3 = { col: '#8f2430', col2: '#b8343a', col3: '#f08a5a' };
    sp.vfold(vArt(372, 295, () => {
      skyShape(372, 295, '#f4a98a', '#fde4bd'); cloud(-90, -220, 120, '#fff0e2'); cloud(130, -214, 100, '#fff0e2');
      hill([[-372, -100], [-140, -134], [120, -98], [372, -130]], '#e8a24a', { f: 0 });
      grove([[-330, -56, 200, a1], [-236, -66, 170, a2], [-146, -66, 132, a3], [-66, -72, 84, a2], [70, -72, 88, a1], [150, -66, 140, a2], [240, -66, 178, a3], [332, -56, 204, a1]], 'oak');
      hill([[-372, -46], [-160, -72], [30, -40], [220, -72], [372, -44]], '#c86a24', { f: 0 });
    }), -1.35, 104);
    sp.vfold(vArt(360, 82, () => { for (let i = -4; i < 5; i++) at(i * 82, 0, 1, () => bush(108, i % 2 ? 62 : 80, i % 2 ? '#a8341f' : '#b8701f', i % 2 ? '#d8542a' : '#e79a2e', i % 2 ? C.yellow : C.red)); cut(box(-360, -12, 720, 16), '#a8501f', { s: 0 }); }), -.55, 102);
    const Q = (h, p) => art([-h * .42, -h - 6, h * .42, 4], () => tree('oak', h, p));
    sp.flap(Q(272, { ...a1, seed: 5 }), -3.0, -.3); sp.flap(Q(215, { ...a2, seed: 8 }), -2.1, .0); sp.flap(Q(275, { ...a3, seed: 6, fruit: '#ff5a3a' }), 3.35, -.4);
    const fox = hero(sp, 'fox', 1.85, .5, { s: 1.12, yaw: 0 });
    sp.flap(shared.mush(), -3.3, 1.1); sp.flap(shared.mush(), 3.35, 1.45, { s: .9 }); sp.flap(shared.grassGold(), -2.7, 1.85); sp.flap(shared.grassGold(), 2.6, 1.9, { s: .9 }); sp.flap(shared.grassGold(), -.2, 1.95, { s: .75 });
    const K = new Actor(sp, { x: .72, y: 2.43, z: .62, r: .34, from: [-3.3, 1.2], jump: true, leap: .95 });
    // «гам!» — паща клацає, а Колобок щоразу встигає підстрибнути
    sp.ticks.push((dt, t, still) => { const e = fox.exc, b = Math.max(0, K.beat || 0), snap = e > 0 ? smooth(Math.sin(e * 9), -.2, .4) : still ? .5 : .5 + Math.sin(t * 1.4) * .22; fox.jaw.add = -.12 + (1 - snap) * .0 + snap * .3; fox.head.add = e > .05 ? -.10 * snap : -.02 * b; });
    fox.onTap = () => K.jump();
    flyers(sp, 22, shared.leaves, .95, (f, t) => { const u = (t * (.05 + f.b * .035) + f.a) % 1; f.m.position.set((f.b * 7.7 % 1 - .5) * 8 + Math.sin(u * 9 + f.i) * .5, 3.5 * (1 - u) + .06, (f.a * 5.3 % 1) * 3.6 - 1.7); const w = u < .97 ? 1 : 0; f.m.rotation.set(-.9 + Math.sin(u * 14 + f.i) * .8 * w, u * 11 * w, Math.sin(u * 8) * .9); f.m.scale.setScalar(Math.min(1, u * 12, (1 - u) * 12) + .01); }, .4);
  },

  /* 8 ── гостина */
  8(sp) {
    sp.ground(groundArt(8, () => {
      lawn('#5b8f5a', '#47794f', 'rgba(255,240,170,.35)', 35); cut(ell(0, 10, 330, 150), '#a8324a', { in: () => { line(ell(0, 10, 312, 134), C.yellow, 5); line(ell(0, 10, 292, 118), C.cream, 3); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; flower(Math.cos(a) * 304, 10 + Math.sin(a) * 128, 11, C.yellow, C.red, '#fff', 7); } } });
      blooms([[-350, 178, C.yellow, C.orange], [350, 178, C.yellow, C.orange]], 15);
    }));
    sp.vfold(vArt(372, 300, () => {
      skyShape(372, 300, '#3b2270', '#c8587e', () => { srand(27); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,240,190,${rnd(.4, 1)})`; c.beginPath(); c.arc(rnd(-350, 350), -rnd(110, 285), rnd(.8, 2.6), 0, TAU); c.fill(); } });
      hill([[-372, -90], [-180, -120], [0, -80], [200, -124], [372, -88]], '#4a3a78', { f: 0 });
      grove([[-330, -44, 150, { col: '#2f4a5c', col2: '#3f6a62', col3: '#8fc07a' }], [-250, -50, 120, { col: '#2f4a5c', col2: '#3f6a62', col3: '#8fc07a' }], [256, -50, 124, { col: '#2f4a5c', col2: '#3f6a62', col3: '#8fc07a' }], [334, -44, 156, { col: '#2f4a5c', col2: '#3f6a62', col3: '#8fc07a' }]], 'oak');
      at(0, -36, 1.18, () => { // хата ввечері
        cut(box(-104, -96, 208, 96), '#f3e4e8', { f: 0 }); c.fillStyle = '#4a4aa0'; c.fillRect(-104, -12, 208, 12);
        for (const x of [-60, 60]) { cut(box(x - 22, -72, 44, 42, 2), '#4a4aa0', { b: 3 }); cut(box(x - 17, -67, 34, 32, 1), '#ffd35c', { s: 0 }); line(`M${x},-67 v32 M${x - 17},-51 h34`, '#4a4aa0', 3); }
        cut('M-134,-88 C-110,-128 -92,-160 -76,-172 L76,-172 C92,-160 110,-128 134,-88 C90,-80 -90,-80 -134,-88Z', '#d99a3c', { f: 0, in: () => { srand(2); for (let i = 0; i < 120; i++) { const x = rnd(-130, 130); line(`M${x},${rnd(-170, -90)} l${x * .05},15`, i % 2 ? '#b87622' : '#f2c874', 2); } } });
      });
      hill([[-372, -34], [-160, -52], [30, -34], [220, -52], [372, -34]], '#3a6a50', { f: 0 });
    }), -1.35, 104);
    // салюти-віяла
    sp.fan(-2.5, 2.75, -1.1, .55, [C.red, C.yellow, '#ff7a5a', C.yellow], { glow: '#ff5a3a', gi: .5, tooth: .3, n: 14, pulse: 1.7 }); sp.fan(2.5, 2.8, -1.1, .55, ['#4fc3e8', '#fff'], { glow: '#3aa8ff', gi: .45, tooth: .3, n: 14, pulse: 1.4, at: .8 });
    sp.fan(-1.2, 3.15, -.85, .4, ['#8fe07a', '#fff6b0'], { glow: '#6ad05a', gi: .45, tooth: .3, n: 12, pulse: 2.1, at: .85 }); sp.fan(1.2, 3.2, -.85, .4, ['#ff8ac0', C.yellow], { glow: '#ff5aa0', gi: .45, tooth: .3, n: 12, pulse: 1.9, at: .82 });
    // гірлянда прапорців
    sp.vfold(vArt(352, 236, () => {
      for (const s of [-1, 1]) { cut(box(s * 344 - 5, -232, 10, 236, 3), C.brown); cut(ell(s * 344, -230, 8), C.yellow); line(`M${s * 344},-226 Q${s * 170},-150 0,-196`, '#fff6e2', 3); for (let i = 0; i < 9; i++) { const t = (i + .6) / 9.4, x = s * ((1 - t) ** 2 * 344 + 2 * t * (1 - t) * 170), y = -((1 - t) ** 2 * 226 + 2 * t * (1 - t) * 150 + t * t * 196); at(x, y, 1, () => cut(poly([[-13, 0], [13, 0], [0, 30]]), [C.red, C.yellow, '#3fa7c9', '#7fb23c', C.orange][i % 5], { f: 0, b: 3 })); } }
      cut('M-9,-206 H9 V-190 L0,-180 L-9,-190Z', C.red, { f: 0 });
    }), -.42, 99);
    hero(sp, 'wolf', -2.05, -.02, { s: .82 }); hero(sp, 'bear', 2.05, -.12, { s: .84 });
    hero(sp, 'did', -.98, .12, { s: .92 }); hero(sp, 'baba', .92, .12, { s: .95 });
    hero(sp, 'hare', -3.0, .75, { s: .84 }); hero(sp, 'fox', 3.05, .7, { s: .84 });
    // стіл
    const Y = .66, tc = art([-168, -66, 168, 0], () => { cut('M-168,-66 H168 V-14 ' + Array.from({ length: 14 }, (_, i) => `L${168 - (i + .5) * 24},${-2} L${168 - (i + 1) * 24},-14`).join(' ') + 'Z', '#fffdf6', { s: 0, f: 0, in: () => { stitch(-168, -36, 336, 16); for (let i = -3; i < 4; i++) flower(i * 46, -50, 11, C.red, C.orange); } }); }, { edge: 0, k: 3 });
    sp.panel(tc, (x, y) => [x / 100, y / 100, 1.32]); const top = art([-168, -80, 168, 0], () => { c.fillStyle = '#fffdf6'; c.fillRect(-168, -80, 336, 80); stitch(-168, -12, 336, 9); stitch(-168, -78, 336, 9); }, { edge: 0 }); sp.panel(top, (x, y) => [x / 100, Y, 1.32 - y / 100]);
    for (const s of [-1, 1]) sp.facet(s, [[s * 1.68, .12, 1.32], [s * 1.68, .12, .52], [s * 1.68, Y, .52], [s * 1.68, Y, 1.32]], '#efe4dc');
    const stand = (a, x, z, s = 1) => { const q = new Sheet(a); q.set(.3); q.mesh.position.set(x, Y, z); q.mesh.scale.setScalar(s); sp.half(x).add(q.mesh); };
    const bowl = (col, fn) => art([-34, -50, 34, 2], () => { fn(); cut('M-33,-26 H33 C30,-8 18,0 12,0 H-12 C-18,0 -30,-8 -33,-26Z', col, { f: 0, in: () => { for (let i = -2; i < 3; i++) flower(i * 14, -14, 6, C.yellow, '#fff', C.red, 6); } }); });
    stand(bowl(C.leaf, () => [[-16, -30], [14, -30], [-2, -36], [-10, -40], [10, -40]].forEach(([x, y]) => cut(`M${x - 13},${y + 8} C${x - 12},${y - 10} ${x + 12},${y - 10} ${x + 13},${y + 8}Z`, '#fff3d6', { b: 3, in: () => line(`M${x - 11},${y + 5} q5,-5 11,0 q6,-5 11,0`, '#d9b98a', 1.6) }))), -.78, 1.0);
    stand(bowl('#b4532a', () => { cut(ell(0, -27, 31, 9), '#b3202c', { b: 3 }); cut(ell(5, -31, 10, 5), '#fff', { b: 1 }); }), .8, 1.02);
    stand(art([-34, -40, 34, 2], () => { cut('M-33,0 C-36,-44 36,-44 33,0Z', '#c4742a', { f: 0, in: () => line('M-20,-24 Q0,-34 20,-24 M-24,-12 Q0,-24 24,-12', '#f4c878', 4) }); }), -1.36, .92, .9);
    stand(art([-24, -70, 28, 2], () => { line('M16,-46 C34,-44 32,-18 16,-16', C.blue, 6); cut('M-11,-66 H11 L9,-50 C23,-38 21,-6 13,0 H-13 C-21,-6 -23,-38 -9,-50Z', C.blue, { f: 0, in: () => { flower(0, -24, 13, '#fff', C.yellow, C.red); } }); }), 1.36, .85, .95);
    stand(art([-34, -34, 34, 2], () => { cut('M-33,-30 H33 C32,-8 16,0 0,0 C-16,0 -32,-8 -33,-30Z', C.leaf, { b: 3 }); cut('M-28,-30 H28 C26,-12 14,-6 0,-6 C-14,-6 -26,-12 -28,-30Z', '#e8364a', { s: 0, f: 0, in: () => { c.fillStyle = INK; [[-14, -22], [0, -18], [14, -22], [-7, -13], [8, -13]].forEach(q => { c.beginPath(); c.ellipse(q[0], q[1], 1.8, 2.8, 0, 0, TAU); c.fill(); }); } }); }), .42, 1.18, .72);
    new Actor(sp, { x: 0, y: Y, z: .85, r: .37, joy: true, bounce: true, leap: .8 });
    sp.flap(shared.mallowR(), -3.6, 1.3, { s: .7 }); sp.flap(shared.mallowY(), 3.65, 1.35, { s: .7 }); hero(sp, 'cat', -2.2, 1.5, { s: .72 }); sp.flap(shared.grass(), 2.6, 1.85, { s: .8 });
    flyers(sp, 40, shared.bits, 1, (f, t) => { const u = (t * (.09 + f.b * .06) + f.a) % 1; f.m.position.set((f.b * 9.7 % 1 - .5) * 8, 3.9 * (1 - u), (f.a * 7.3 % 1) * 3.8 - 1.6); f.m.rotation.set(t * 3 + f.i, t * 2.2 + f.i * 2, f.i); f.m.scale.setScalar(Math.min(1, u * 10, (1 - u) * 10) * .95 + .01); }, .5);
  },
};
