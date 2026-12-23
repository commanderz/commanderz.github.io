/* Розвороти: що саме стоїть на кожній сторінці. Спереду z>0, позаду z<0, корінець x=0. */
'use strict';

/* настрій розвороту: стіл/тло, ключове світло, розсіяне, лампа (часто — від самого Місяця); torch — ліхтарик читача */
const MOOD = [
  { bg: '#1d6f78', key: '#ffe9dc', ki: 2.5, sky: '#e4dcff', gr: '#5a4a86', hi: 1.55, lamp: 0 },
  { bg: '#e0708a', key: '#ffd6b8', ki: 2.4, sky: '#ffe0ee', gr: '#8a5a9a', hi: 1.45, lamp: 9, lc: '#fff0b0', lp: [1.7, 2.3, 0] },
  { bg: '#1f7f82', key: '#ffe2b8', ki: 2.05, sky: '#d6fff6', gr: '#4a6a7a', hi: 1.4, lamp: 9, lc: '#ffb04a', lp: [2.2, 1.7, .9] },
  { bg: '#3346a8', key: '#d8dcff', ki: 2.2, sky: '#cdd8ff', gr: '#5a5aa8', hi: 1.5, lamp: 10, lc: '#fff0b0', lp: [2, 2.4, .5] },
  { bg: '#5b3aa0', key: '#d9c8ff', ki: 1.9, sky: '#d8c4ff', gr: '#5a4090', hi: 1.45, lamp: 15, lc: '#fff0b0', lp: [1.3, 2, 1.6] },
  { bg: '#a5662c', key: '#ffdca0', ki: 1.9, sky: '#ffe6c4', gr: '#7a4a5a', hi: 1.35, lamp: 6, lc: '#cfd6ff', lp: [0, 1.6, 1.5] },
  { bg: '#0c1030', key: '#7f8fe0', ki: .62, sky: '#6070c8', gr: '#20204a', hi: .55, lamp: 30, lc: '#ffd58a', torch: true },
  { bg: '#2b3f9c', key: '#d0d4ff', ki: 2, sky: '#c4d0ff', gr: '#5a4a9a', hi: 1.45, lamp: 15, lc: '#fff0b0', lp: [.8, 2.6, .9] },
  { bg: '#7a5cc0', key: '#e8dcff', ki: 2.05, sky: '#e6d8ff', gr: '#5a4a9a', hi: 1.45, lamp: 17, lc: '#fff0b0', lp: [0, 2.5, .8] },
];

const EDGE = '#f6effc';
/* ── малюнок самої сторінки ── */
const groundArt = (k, fn) => art([-400, -260, 400, 260], () => {
  c.fillStyle = EDGE; c.fillRect(-400, -260, 800, 520);
  c.save(); const p = box(-386, -246, 772, 446, 10); c.clip(p); fn(); c.restore(); line(p, 'rgba(70,40,120,.4)', 1.5);
  phases(-380, 211, 200, 19); phases(180, 211, 200, 19);
  c.fillStyle = N.ink; c.textBaseline = 'middle'; c.textAlign = 'right'; c.font = '23px "Yeseva One", serif';
  c.save(); c.translate(-16, 221); const w = Math.min(1, 154 / c.measureText(STORY[k].title).width); c.scale(w, 1.2); c.fillText(STORY[k].title, 0, 0); c.restore();
  c.save(); c.translate(90, 221); c.scale(1, 1.2); c.textAlign = 'center'; c.fillText(k, 0, 0); c.restore();
  star(66, 221, 7, N.coral); star(114, 221, 7, N.coral);
}, { edge: 0, k: 2.2 });
const fill = (col, col2) => { const g = c.createLinearGradient(0, -260, 0, 210); g.addColorStop(0, col); g.addColorStop(1, col2 || col); c.fillStyle = g; c.fillRect(-400, -260, 800, 520); };
const lawn = (a, b, tint, s) => { fill(a, b); srand(s); for (let i = 0; i < 150; i++) petal(rnd(-390, 390), rnd(-240, 205), rnd(10, 20), rnd(2.5, 4.5), -Math.PI / 2 + rnd(-.7, .7), tint); };
const blooms = (list, r = 13) => list.forEach(([x, y, a, b]) => flower(x, y, r, a, b, N.gold, 7));
const road = (d, w, col, edge) => { line(d, edge, w + 9); line(d, col, w); line(d, 'rgba(255,255,255,.14)', w * .5); };
const vArt = (w, h, fn) => art([-w, -h, w, 4], fn, { k: 1.9 });
/* небо, вирізане хмаркою */
function skyShape(w, h, col, bot, inside) {
  const p = new Path2D(); p.moveTo(-w, 5); p.lineTo(-w, -h * .62); const n = 6;
  for (let i = 0; i < n; i++) { const x = -w + 2 * w * (i + 1) / n, m = -w + 2 * w * (i + .5) / n, y = -h * (.62 + .24 * Math.sin((i + 1) / n * Math.PI)); p.quadraticCurveTo(m, -h * (.88 + .28 * Math.sin((i + .5) / n * Math.PI)), x, y); }
  p.lineTo(w, 5); p.closePath();
  const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, col); g.addColorStop(1, bot || col); cut(p, g, { s: 0, in: inside });
}
const starry = (n, s, w = 360, lo = 90, hi = 295) => { srand(s); for (let i = 0; i < n; i++) star(rnd(-w, w), -rnd(lo, hi), rnd(1.6, 5.5), ['#fff6d8', '#ffe39a', '#c9f2e6'][i % 3], 4, .32); };
const grove = (list, kind) => list.forEach(([x, y, h, p]) => at(x, y, 1, () => tree(p?.kind || kind, h, p || {})));
const A1 = fn => { let v; return () => v || (v = fn()); };     // спільні деталі малюємо один раз
const T1 = { col: '#27506e', col2: '#35708a', col3: '#7fc7c0', bark: '#4a3560' }, T2 = { col: '#4b3b8a', col2: '#6a54b0', col3: '#b9a3e8', bark: '#3a2a5a' };

/* будиночок: стіни, дах, вікна, що світяться */
function cottage(w, h, wall, roof, lit = '#ffd76a', o = {}) {
  cut(box(-w / 2, -h, w, h + 3), wall, { f: 0, in: () => { c.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 9; i++) c.fillRect(-w / 2 + (i * 37 % w), -h + (i * 53 % h), 12, 4); } });
  if (o.chimney !== 0) cut(box(w * .18, -h - w * .62, w * .13, w * .4), '#8a4a5a', { b: 3 });
  cut(poly([[-w * .64, -h + 3], [0, -h - w * .62], [w * .64, -h + 3]]), roof, { f: 0, in: () => { for (let j = 1; j < 7; j++) { const y = -h - w * .62 + j * w * .1; for (let i = -7; i < 8; i++) { c.strokeStyle = 'rgba(30,10,50,.22)'; c.lineWidth = 1.6; c.beginPath(); c.arc(i * w * .1 + (j % 2) * w * .05, y, w * .05, 0, Math.PI); c.stroke(); } } } });
  const win = (x, y, s) => { cut(box(x - s / 2 - 3, y - s / 2 - 3, s + 6, s * 1.15 + 6, 3), '#fff3dc', { b: 3 }); cut(box(x - s / 2, y - s / 2, s, s * 1.15, 2), lit, { s: 0 }); line(`M${x},${y - s / 2} v${s * 1.15} M${x - s / 2},${y} h${s}`, '#fff3dc', 2.4); };
  win(-w * .22, -h * .62, w * .2); win(w * .22, -h * .62, w * .2); cut(ell(0, -h - w * .2, w * .09), lit, { b: 3 });
  cut(box(-w * .1, -h * .36, w * .2, h * .38, [w * .1, w * .1, 0, 0]), '#5a2f52', { f: 0, b: 3 });
}
const lampPost = (h = 150) => { line(`M0,0 V${-h}`, '#3a2a5a', 6); line(`M0,${-h} q0,-16 18,-16 q14,0 14,12`, '#3a2a5a', 5); cut(poly([[22, -h - 2], [42, -h - 2], [46, -h + 24], [18, -h + 24]]), '#ffe28a', { b: 3 }); cut(poly([[18, -h - 2], [46, -h - 2], [32, -h - 14]]), '#3a2a5a', { b: 3 }); cut(box(-9, -8, 18, 10, 3), '#3a2a5a', { b: 2 }); };

/* блискучий скарб */
const loot = {
  spoon: () => { cut('M-3,0 L-2.5,-46 L2.5,-46 L3,0Z', N.silver, { b: 2 }); cut(ell(0, -58, 10, 14), N.silver, { b: 2, f: 0 }); },
  key: () => { cut(box(-3, -50, 6, 50, 2), N.gold, { b: 2 }); cut(box(2, -10, 11, 5), N.gold, { b: 1 }); cut(box(2, -20, 8, 5), N.gold, { b: 1 }); line(ell(0, -60, 10), N.gold, 6); },
  bell: () => { cut(ell(0, -3, 6), '#a8761f', { b: 2 }); cut('M-24,-6 C-14,-14 -18,-46 0,-48 C18,-46 14,-14 24,-6Z', N.gold, { f: 0 }); line('M-19,-13 H19', 'rgba(120,70,10,.5)', 2.5); cut(ell(0, -50, 5), N.gold, { b: 2 }); },
  button: (col = N.coral, r = 16) => { cut(ell(0, -r, r), col, { f: 0, b: 3 }); line(ell(0, -r, r * .72), 'rgba(255,255,255,.5)', 1.8); c.fillStyle = N.ink; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(x * r * .24, -r + y * r * .24, r * .11, 0, TAU); c.fill(); } },
  teapot: () => { line('M26,-40 C50,-42 48,-12 26,-12', N.silver, 6); cut('M-24,-30 L-50,-46 L-46,-52 L-22,-40Z', N.silver, { b: 2 }); cut('M-30,-26 C-30,-56 30,-56 30,-26 C30,-6 16,0 0,0 C-16,0 -30,-6 -30,-26Z', N.silver, { f: 0, in: () => { flower(0, -25, 12, N.coral, N.rose, N.gold, 7); } }); cut('M-16,-48 C-12,-58 12,-58 16,-48Z', N.steel, { b: 2, f: 0 }); cut(ell(0, -60, 4.5), N.coral, { b: 2 }); },
  crown: () => cut('M-32,0 L-38,-36 L-18,-18 L0,-46 L18,-18 L38,-36 L32,0Z', N.gold, { f: 0, in: () => { [[-20, N.rose], [0, N.teal], [20, N.rose]].forEach(([x, q]) => { c.fillStyle = q; c.beginPath(); c.arc(x, -9, 5, 0, TAU); c.fill(); }); } }),
  mirror: () => { cut(box(-4, -30, 8, 30, 3), N.rose, { b: 2 }); cut(ell(0, -54, 26, 28), N.rose, { f: 0 }); cut(ell(0, -54, 19, 21), '#bfeaf2', { s: .2, in: () => { c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(poly([[-18, -44], [6, -78], [14, -78], [-10, -36]])); } }); },
};
const hang = (x, y, len, fn, s = .7) => { line(`M${x},${y} v${len}`, 'rgba(255,243,220,.75)', 1.6); at(x, y + len, s, () => { c.rotate(Math.PI); fn(); }); };

const shared = {
  grass: A1(() => art([-75, -34, 75, 4], () => grass(150, 34, '#24566a', '#35808a', 15), { edge: 2 })),
  cloudS: A1(() => art([-92, -66, 92, 4], () => { cut(blob(-38, -22, 34, 20, 7, .3), '#c9bdf0', { f: -36 }); cut(blob(40, -20, 32, 18, 7, .3), '#c9bdf0', { f: 42 }); cut(blob(0, -32, 40, 26, 8, .3), '#efe8ff', { f: 0 }); cut(box(-66, -14, 132, 16, 8), '#efe8ff', { s: 0 }); })),
  puff: A1(() => art([-20, -16, 20, 16], () => cut(blob(0, 0, 15, 12, 7), '#efe8ff', { s: .2, f: 0 }), { edge: 1 })),
  sparkle: [N.moon, N.mint, '#ffb8c8'].map(col => A1(() => art([-10, -10, 10, 10], () => star(0, 0, 9, col, 4, .3), { edge: .8, k: 4 }))),
  buttons: [N.coral, N.gold, N.mint, N.lilac, N.rose].map(col => A1(() => art([-13, -13, 13, 13], () => at(0, 12, 1, () => loot.button(col, 12)), { edge: 1.4, k: 4 }))),
  moth: A1(() => art([-20, -16, 20, 14], () => { for (const s of [-1, 1]) at(0, 0, s, () => { cut('M1,0 C4,-18 20,-18 19,-6 C18,2 8,3 1,0Z', N.lilac, { b: 2, s: .2 }); cut('M1,0 C10,2 15,8 10,13 C5,14 1,6 1,0Z', N.mint, { b: 2, s: .2 }); }); cut(ell(0, 0, 1.8, 9), N.ink, { s: 0 }); }, { edge: 1.6, k: 3 })),
  paperLamp: [N.coral, N.gold, N.mint].map(col => A1(() => art([-17, -24, 17, 20], () => { cut(box(-13, -20, 26, 32, 9), col, { f: 0, in: () => { c.fillStyle = 'rgba(255,248,200,.55)'; c.fill(ell(0, 0, 8, 13)); } }); cut(box(-9, -23, 18, 5, 2), '#7a4a2c', { b: 1 }); cut(box(-9, 10, 18, 5, 2), '#7a4a2c', { b: 1 }); }, { edge: 1.4, k: 3 }))),
};

/* ── дрібнота, що літає над сторінкою ── */
function flyers(sp, n, arts, size, move, bend = .35) {
  const list = [];
  for (let i = 0; i < n; i++) { const s = new Sheet(arts[i % arts.length]()); s.set(bend); s.mesh.scale.setScalar(.001); s.mesh.castShadow = n < 16; sp.root.add(s.mesh); list.push({ s, m: s.mesh, a: (i * .618) % 1, b: (i * .377 + .2) % 1, i }); }
  sp.ticks.push((dt, t, still) => { const on = smooth(sp.live, .1, .9); for (const f of list) { f.m.visible = on > 0; if (!on) continue; f.m.scale.setScalar(size); move(f, still ? 3 : t, dt); f.m.scale.multiplyScalar(on); } });
}
const sparkles = (sp, n = 16, y0 = 1.2, h = 2.2) => flyers(sp, n, shared.sparkle, 1, (f, t) => { f.m.position.set((f.a - .5) * 7.4, y0 + f.b * h + Math.sin(t * .6 + f.i) * .08, (f.b * 7.7 % 1 - .5) * 2.4 - .4); f.m.rotation.z = Math.sin(t + f.i) * .4; f.m.scale.setScalar(.25 + 1 * smooth(Math.sin(t * 1.5 + f.i * 1.7), -.4, 1)); }, .1);
const moths = (sp, n = 4) => flyers(sp, n, [shared.moth], 1.1, (f, t) => { const u = t * .35 + f.a * 9; f.m.position.set(Math.sin(u + f.b * 6) * 3, 1.1 + f.b * 1.2 + Math.sin(u * 2.7) * .3, .5 + Math.cos(u * 1.3)); f.s.set(.35 + Math.abs(Math.sin(t * 8 + f.i))); f.m.rotation.set(-.7, Math.sin(u) * .7, Math.cos(u) * .5); });

/* ── персонажі: збірка з деталей ── */
const JOINT = { owl: { h: 92, ax: 38, ay: 80, top: 172 }, hedgehog: { h: 62, ax: 26, ay: 38, top: 118 }, frog: { h: 52, top: 98 }, mouse: { h: 50, ax: 16, ay: 40, top: 108 }, magpie: { top: 192 }, whale: { top: 160 } };
const made = {}, parts = id => made[id] || (made[id] = cast[id]());
/* деталі Сороки можна поставити і на сторінку, і в кошик: (ox,oy) — де в неї ноги */
function perch(sp, f, ox, oy, z = 0, bodyToo = false) {
  const d = parts('magpie');
  sp.part(f, d.tail, ox - 26, oy + 58, z - .1, { hinge: 'z', tuck: -.6, rest: .32, sway: .06, at: .72 });
  if (bodyToo) sp.part(f, d.body, ox, oy, z, { at: .55 });
  f.wing = sp.part(f, d.arm, ox - 4, oy + 98, z + .07, { hinge: 'z', rest: 0, wave: -1.05, at: .7, sway: .04 });
  f.jaw = sp.part(f, d.jaw, ox + 8, oy + 122, z + .08, { at: .66 }); f.head = sp.part(f, d.head, ox + 8, oy + 122, z + .12, { at: .66 });
  const who = sp.singer = { f, hold: 0, beat: 0, at: v => f.head.g.getWorldPosition(v), jump: () => { f.exc = .7; } };
  sp.ticks.push((dt, t, still) => { who.hold = Math.max(0, who.hold - dt); const talk = who.hold > 0 ? 1 : f.exc > .35 ? smooth(Math.sin(t * 22), -.2, .5) : 0; f.jaw.add += (-.17 * talk - f.jaw.add) * (1 - Math.exp(-dt * 26)); f.head.add = still ? 0 : Math.sin(t * .9) * .035; });
}
function hero(sp, id, x, z, o = {}) {
  const d = parts(id), j = JOINT[id], f = sp.flap(d.body, x, z, { s: 1, yaw: -x * .05, h: j.top / 100 * (o.s || 1), sway: .008, ...o }); f.h = j.top / 100;
  if (o.flip) f.g.scale.x *= -1;
  if (id === 'magpie') perch(sp, f, 0, 0);
  else if (id === 'whale') { sp.part(f, d.tail, 84, 18, -.05, { hinge: 'z', tuck: 1, sway: .12, at: .72 }); sp.part(f, d.spout, -30, 82, -.04, { at: .8, sway: .05, k: 90, d: 5 }); }
  else { if (d.arm) for (const s of [-1, 1]) sp.part(f, d.arm, s * j.ax, j.ay, id === 'owl' ? -.05 : .06, { hinge: 'z', rest: s * .35, wave: s * 1.35, at: .68, sway: .03 }); f.head = sp.part(f, d.head, 0, j.h, .1, { at: .66, sway: .035 }); }
  return sp.hero(f, id);
}
/* парасолькоплан на паперовій хмарі */
let dome1, dome2, dome3, basketA, propA, rodA;
function plane(sp, x, z, s, o = {}) {
  dome1 ||= craft.dome(N.coral, '#fff3dc'); dome2 ||= craft.dome(N.teal, N.mint); dome3 ||= craft.dome('#5b4aa8', N.moon); basketA ||= craft.basket(); propA ||= craft.prop();
  rodA ||= art([-6, -84, 128, 8], () => { line('M0,2 Q70,-26 122,-78', '#7a4a2c', 5); cut(ell(18, -6, 8), N.gold, { b: 2 }); });
  const base = art([-100, -112, 100, 4], () => { cut(blob(-46, -24, 38, 24, 7, .3), '#b9a9ea', { f: -44 }); cut(blob(48, -22, 36, 22, 7, .3), '#b9a9ea', { f: 50 }); cut(blob(0, -44, 40, 36, 8, .28), '#d9cdf8', { f: 0 }); cut(blob(4, -84, 25, 20, 7, .3), '#efe8ff', { f: 4 }); cut(box(-72, -14, 144, 17, 8), '#d9cdf8', { s: 0 }); });
  const f = sp.flap(base, x, z, { s, h: 3.9 * s, sway: .022, ...o }); f.h = 4.0;
  sp.part(f, dome2, -74, 262, -.16, { rest: .3, at: .74, sway: .04 }); sp.part(f, dome3, 74, 262, -.16, { rest: -.3, at: .74, sway: .04 }); sp.part(f, dome1, 0, 292, -.1, { at: .7, sway: .03 });
  perch(sp, f, -6, 104, 0, true); f.rod = sp.part(f, rodA, 40, 168, .16, { hinge: 'z', tuck: -1.2, at: .74, sway: .03 });
  sp.part(f, basketA, 0, 128, .2, { at: .6 }); sp.part(f, propA, 78, 142, .24, { spin: 9, at: .7 });
  return sp.hero(f, 'magpie');
}
/* мотузка від вудки до Місяця */
function rope(sp, f) {
  const m = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, 1, 5), new THREE.MeshStandardMaterial({ color: '#fff3dc' }))), a = new V3(), b = new V3(), up = new V3(0, 1, 0); sp.root.add(m);
  sp.ticks.push(() => { const on = smooth(sp.o, .9, .99) * (sp.ball.f > .5 ? 1 : 0); m.visible = on > .5; if (!m.visible) return; f.rod.g.updateWorldMatrix(true, false); a.set(1.22, .78, 0).applyMatrix4(f.rod.g.matrixWorld); b.copy(sp.ball.root.position); b.y += sp.ball.r; const L = a.distanceTo(b); m.position.copy(a).lerp(b, .5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(up, b.sub(a).normalize()); });
}
/* зірка-віяло; face — здивована чи всміхнена */
const starFace = [0, 1].map(k => A1(() => art([-15, -15, 15, 15], () => { cut(ell(0, 0, 13), '#fff0b8', { s: .15 }); eye(-5, -3, 2.6); eye(5, -3, 2.6); cheek(-8, 2, 2.6); cheek(8, 2, 2.6); if (k) { c.fillStyle = '#8f2f45'; c.fill(ell(0, 5, 2.8, 3.6)); } else line('M-4,3 Q0,8 4,3', '#8f2f45', 1.8); }, { edge: .8, k: 5 })));
function paperStar(sp, x, y, z, r, o = {}) {
  const f = sp.fan(x, y, z, r, o.cols || [N.moon, N.gold], { n: 5, tooth: .5, glow: '#ffcf5a', gi: .5, at: .72 + Math.abs(x) * .03, ...o, face: o.face != null ? starFace[o.face]() : null });
  if (o.face != null) { f.exc = 0; f.tilt = f.h; f.h.traverse(m => { if (m.isMesh) m.userData.hero = f; }); f.name = 'stars'; f.onTap = () => {}; sp.starTaps = f; }
  return f;
}
const stand = (sp, a, x, y, z, s = 1) => { const q = new Sheet(a); q.set(.3); q.mesh.position.set(x, y, z); q.mesh.scale.setScalar(s); sp.half(x).add(q.mesh); };
const cards = {}, card = (name, ...a) => cards[name + a] || (cards[name + a] = art({ spoon: [-14, -74, 14, 4], key: [-18, -74, 18, 4], bell: [-26, -58, 26, 4], button: [-20, -36, 20, 4], teapot: [-54, -68, 52, 4], crown: [-40, -50, 40, 4], mirror: [-30, -86, 30, 4] }[name], () => loot[name](...a)));

const SCENES = {
  /* 1 ── містечко, вежа, Місяць над дахами */
  1(sp) {
    sp.ground(groundArt(1, () => {
      lawn('#5a62a8', '#4a4f96', 'rgba(200,210,255,.25)', 11); road('M10,-90 C-10,10 60,70 20,260', 78, '#c9a3c0', '#7a5a9a');
      srand(4); for (let i = 0; i < 46; i++) { const y = rnd(-60, 205), x = 14 + Math.sin(y / 60) * 16 + rnd(-32, 32); c.fillStyle = i % 2 ? 'rgba(90,60,130,.35)' : 'rgba(255,240,255,.35)'; c.fill(ell(x, y, rnd(5, 9), rnd(3.5, 6))); }
      blooms([[-330, 165, N.coral, '#fff'], [320, 170, N.lilac, '#fff'], [-190, 60, N.mint, '#fff'], [220, 40, N.coral, N.moon]], 15);
    }));
    sp.vfold(vArt(372, 280, () => {
      skyShape(372, 280, '#4a3f9c', '#ff9f8a', () => starry(40, 3, 360, 150, 290)); cloud(-220, -150, 130, '#ffc4c0'); cloud(70, -196, 110, '#e8b0d8');
      hill([[-372, -96], [-180, -130], [0, -92], [190, -136], [372, -98]], '#8a5fae', { f: 0 });
      [[-330, 48, 46, '#c98ac0', '#6a3f8a'], [-268, 58, 62, '#e8a3b0', '#4b3591'], [-200, 46, 50, '#b98ad0', '#8a3f7a'], [190, 50, 48, '#e8a3b0', '#4b3591'], [252, 60, 66, '#c98ac0', '#6a3f8a'], [326, 48, 50, '#b98ad0', '#8a3f7a']].forEach(([x, w, h, a, b]) => at(x, -56, 1, () => cottage(w, h, a, b)));
      hill([[-372, -58], [-160, -72], [40, -48], [220, -72], [372, -56]], '#4f4a9c', { f: 0 });
    }), -1.78, 98);
    // вежа — справжня коробка з гострим дахом
    const wall = art([-78, -178, 78, 0], () => {
      c.fillStyle = '#7a5cc0'; c.fillRect(-78, -178, 156, 178); srand(12); for (let y = 0; y < 13; y++) for (let x = -5; x < 6; x++) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '30,10,70'},${rnd(.04, .14)})`; c.beginPath(); c.roundRect(x * 17 + (y % 2) * 8, -178 + y * 14, 15, 12, 3); c.fill(); }
      cut(ell(0, -126, 31), '#fff3dc', { b: 4 }); cut(ell(0, -126, 25), '#ffd76a', { s: 0, in: () => { line('M0,-160 v70 M-30,-126 h60', '#fff3dc', 4); } });
      line('M-78,-84 Q-40,-66 0,-84 Q40,-66 78,-84', '#fff3dc', 1.8); [[-56, 'spoon'], [-20, 'key'], [20, 'bell'], [56, 'spoon']].forEach(([x, n]) => at(x, -76, .42, () => { c.rotate(Math.PI); loot[n](); }));
      cut(box(-19, -50, 38, 52, [19, 19, 0, 0]), N.teal, { f: 0, in: () => star(0, -28, 9, N.moon) }); cut(ell(12, -20, 2.6), N.gold, { b: 1 });
    }, { edge: 0, k: 3 });
    const zf = -.35, zb = -1.5; sp.panel(wall, (x, y) => [x / 100, y / 100, zf]); for (const s of [-1, 1]) sp.facet(s, [[s * .78, 0, zf], [s * .78, 0, zb], [s * .78, 1.78, zb], [s * .78, 1.78, zf]], '#5f46a0');
    const roof = art([-100, -150, 100, 0], () => cut(poly([[-100, 0], [0, -150], [100, 0]]), N.coral, { s: 0, f: 0, in: () => { for (let j = 0; j < 12; j++) for (let i = -9; i < 10; i++) { c.strokeStyle = 'rgba(120,20,50,.3)'; c.lineWidth = 2; c.beginPath(); c.arc(i * 14 + (j % 2) * 7, -150 + j * 13, 7, 0, Math.PI); c.stroke(); } } }), { edge: 0, k: 3 });
    sp.panel(roof, (x, y) => [x / 100, 1.74 + y / 100 * .92, lerp(-.12, -.92, y / 150)]); for (const s of [-1, 1]) sp.facet(s, [[s * 1, 1.74, -.12], [s * 1, 1.74, -1.72], [0, 3.12, -.92]], '#d9566a');
    paperStar(sp, .02, 3.3, -.9, .17);
    new Actor(sp, { x: 1.95, y: 1.85, z: -.75, r: .52, float: .05, glow: .62, leap: .3 });
    const H = (w, h, a, b) => art([-w * .66, -h - w * .7, w * .66, 4], () => cottage(w, h, a, b));
    sp.flap(H(104, 92, '#f0a8b0', '#4b3591'), -3.05, -.6); sp.flap(H(88, 76, '#d6a3dc', '#8a3f7a'), -2.15, -.95); sp.flap(H(108, 84, '#f6c0a8', '#6a3f8a'), 3.1, -.35);
    const lp = art([-14, -170, 50, 4], () => lampPost(145)); sp.flap(lp, -.85, .75, { s: .9 }); sp.flap(lp, 2.35, .75, { s: .85 });
    sp.flap(art([-70, -146, 70, 4], () => tree('oak', 140, { ...T2, seed: 6 })), -3.45, .35); sp.flap(art([-60, -122, 60, 4], () => tree('oak', 116, { ...T1, seed: 9 })), 3.5, .75);
    hero(sp, 'magpie', -1.85, .95, { s: 1.08 }); hero(sp, 'mouse', 1.45, 1.35, { s: .9 });
    sp.flap(shared.grass(), -3.1, 1.85); sp.flap(shared.grass(), 2.9, 1.85, { s: .9 }); sparkles(sp, 10, 2, 1.4); moths(sp, 3);
  },

  /* 2 ── майстерня у вежі */
  2(sp) {
    sp.ground(groundArt(2, () => {
      fill('#8a5a86', '#9c6a8e'); for (let i = -7; i < 8; i++) line(`M${i * 56},-260 V210`, 'rgba(50,20,70,.4)', 2.5); srand(6); for (let i = 0; i < 60; i++) line(`M${rnd(-390, 390)},${rnd(-240, 170)} v${rnd(14, 50)}`, 'rgba(50,20,70,.2)', 1.6);
      cut(ell(-30, 80, 190, 92), N.teal, { in: () => { for (const [q, w, col] of [[176, 5, N.mint], [150, 9, N.moon], [118, 4, N.coral]]) line(ell(-30, 80, q, q * .48), col, w); star(-30, 80, 46, N.moon, 8, .5); } });
      srand(8); for (let i = 0; i < 26; i++) { const x = rnd(-380, 380), y = rnd(-60, 200); c.fillStyle = [N.gold, N.silver, N.coral][i % 3]; c.fill(ell(x, y, 4, 3)); }
    }));
    sp.vfold(vArt(368, 288, () => {
      cut(poly([[-368, 5], [-368, -236], [0, -287], [368, -236], [368, 5]]), '#2a8a8a', { s: 0, in: () => { for (let i = -10; i < 11; i++) line(`M${i * 38},-300 V10`, 'rgba(10,50,70,.32)', 2.5); c.fillStyle = 'rgba(10,40,60,.35)'; c.fillRect(-368, -26, 736, 30); } });
      cut(ell(0, -172, 82), '#7a4a2c'); cut(ell(0, -172, 70), '#2c2470', { in: () => { starry(26, 8, 70, 110, 240); hill([[-80, -114], [0, -126], [80, -112]], '#4b3591'); } }); line('M0,-242 V-102 M-70,-172 H70', '#7a4a2c', 6);
      // креслення
      at(-222, -146, 1, () => { cut(box(-104, -76, 208, 150, 3), '#2b56b0', { f: 0, in: () => { c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; for (let i = -12; i < 13; i++) { c.beginPath(); c.moveTo(i * 14, -90); c.lineTo(i * 14, 90); c.moveTo(-120, i * 14); c.lineTo(120, i * 14); c.stroke(); } const W2 = '#eaf4ff'; line(ell(58, -34, 24), W2, 3); line('M50,-38 v3 M66,-38 v3 M50,-26 q8,7 16,0', W2, 2.6); line('M-86,-6 q28,-44 56,0z M-58,-6 v26 M-78,20 h40 l-7,24 h-26z', W2, 3); line('M-34,24 Q6,20 34,-14 M34,-14 l-13,3 M34,-14 l-1,13', '#ffd76a', 3); c.setLineDash([6, 5]); line('M-58,50 H70', W2, 1.6); c.setLineDash([]); c.fillStyle = W2; c.font = 'italic 17px Alegreya'; c.textAlign = 'center'; c.fillText('цілком таємно', 22, 60); } }); for (const [x, y] of [[-96, -68], [96, -68], [-96, 66], [96, 66]]) cut(ell(x, y, 4), N.coral, { b: 2 }); });
      // полиці зі скарбами
      for (const y of [-196, -112]) cut(box(150, y, 190, 9, 2), '#7a4a2c'); [[176, -196, 'bell', .8], [222, -196, 'crown', .75], [276, -196, 'mirror', .62], [318, -196, 'key', .7], [178, -112, 'teapot', .72], [246, -112, 'spoon', .8], [270, -112, 'spoon', .7], [314, -112, 'bell', .72]].forEach(([x, y, n, s]) => at(x, y, s, () => loot[n]()));
      line('M-368,-222 Q-184,-206 0,-268 Q184,-206 368,-222', '#fff3dc', 2); for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 1) at(-320 + i * 80, -226 - (4 - Math.abs(i - 4)) * 2, .55, () => { c.rotate(Math.PI); loot.button([N.coral, N.gold, N.mint][i % 3]); });
    }), -1.3, 99);
    new Actor(sp, { x: .0, y: 1.42, z: -.62, r: .34, float: .02, glow: .6, leap: .2 });
    // верстат із шестернями
    const gear = (r, n, col, hub) => art([-r * 1.2, -r * 1.2, r * 1.2, r * 1.2], () => { const p = []; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * TAU, q = i % 4 < 2 ? r * 1.16 : r * .93; p.push([Math.cos(a) * q, Math.sin(a) * q]); } cut(poly(p), col, { b: 4 }); cut(ell(0, 0, r * .62), hub, { b: 3 }); for (let i = 0; i < 4; i++) at(0, 0, 1, () => cut(box(-r * .07, -r * .62, r * .14, r * 1.24), col, { s: 0 }), i * Math.PI / 4); cut(ell(0, 0, r * .2), '#7a4a2c', { b: 2 }); }, { edge: 2.6 });
    const rig = sp.flap(art([-88, -152, 88, 4], () => { cut(box(-80, -148, 14, 150, 3), '#7a4a2c', { f: -73 }); cut(box(66, -148, 14, 150, 3), '#7a4a2c', { f: 73 }); cut(box(-86, -150, 172, 14, 4), '#b0683a'); cut(box(-86, -34, 172, 14, 4), '#b0683a'); cut(box(-70, -18, 140, 18, 3), '#7a4a2c'); }), -2.35, -.25, { s: 1.05, sway: .003 });
    sp.part(rig, gear(40, 10, N.gold, '#8a5a1f'), -24, 92, .1, { spin: .9, bend: 0 }); sp.part(rig, gear(26, 7, N.silver, N.steel), 38, 72, .13, { spin: -1.3, bend: 0 }); sp.part(rig, gear(20, 6, N.coral, '#a83a4a'), 28, 118, .1, { spin: 1.7, bend: 0 });
    rig.h = 1.6; sp.hero(rig, 'gears');
    // стіл
    const top = art([150, -92, 330, 0], () => { cut(box(150, -92, 180, 14), '#b0683a', { s: 0 }); cut(box(158, -78, 14, 78), '#7a4a2c', { s: 0 }); cut(box(308, -78, 14, 78), '#7a4a2c', { s: 0 }); cut('M196,-78 H290 V-34 L243,-20 L196,-34Z', '#2b56b0', { s: .2, in: () => { line('M210,-66 q14,-16 28,0z M224,-66 v20', '#eaf4ff', 2.4); line(ell(264, -52, 10), '#eaf4ff', 2.4); } }); }, { edge: 0, k: 3 });
    sp.panel(top, (x, y) => [x / 100, y / 100, .35], 1); sp.facet(1, [[1.5, .92, .35], [3.3, .92, .35], [3.3, .92, -.5], [1.5, .92, -.5]], '#c98148');
    stand(sp, art([-20, -74, 20, 2], () => { cut(box(-15, -6, 30, 7, 3), N.gold, { b: 2 }); cut(box(-6, -40, 12, 36, 2), '#fff6e2', { f: 0, b: 2 }); cut('M0,-72 C5,-60 9,-54 6,-46 C3,-40 -3,-40 -6,-46 C-9,-54 -3,-60 0,-72Z', '#ffb02e', { b: 2 }); cut(ell(0, -48, 3, 5), '#fff3a8', { s: 0 }); }), 2.95, .92, .05);
    stand(sp, art([-46, -32, 46, 2], () => { cut(box(-44, -10, 60, 9, 3), '#7a4a2c', { b: 2 }); cut(box(10, -24, 18, 26, 3), N.steel, { f: 18, b: 3 }); }), 2.35, .92, .12, .85); stand(sp, card('button'), 1.75, .92, .1, .8); stand(sp, card('button', N.mint), 1.98, .92, .2, .65);
    sp.ticks.push((dt, t, still) => { lamp.flick = still ? 1 : .88 + Math.sin(t * 11) * .07 + Math.sin(t * 6.7) * .08; });
    hero(sp, 'magpie', .75, .85, { s: 1.12, yaw: 0 }); hero(sp, 'mouse', -1.05, 1.5, { s: .9 });
    const um = art([-34, -146, 34, 4], () => { for (const [x, col, r] of [[-12, N.coral, -.16], [4, N.teal, .02], [18, '#5b4aa8', .2]]) at(x, -8, 1, () => { cut('M0,-126 C-12,-90 -11,-52 -5,-34 L5,-34 C11,-52 12,-90 0,-126Z', col, { f: 0, b: 3 }); line('M0,-34 V0', '#7a4a2c', 4); }, r); cut('M-27,-46 L27,-46 L21,0 L-21,0Z', '#d79a5a', { f: 0, in: () => { for (let y = -38; y < 0; y += 9) line(`M-30,${y} H30`, 'rgba(90,40,20,.4)', 2); } }); });
    sp.flap(um, -3.35, .95, { s: .95 }); sp.flap(basketA ||= craft.basket(), 3.3, 1.25, { s: .8 }); sp.flap(card('bell'), 1.9, 1.6, { s: .7 }); sparkles(sp, 6, 1.6, 1);
  },

  /* 3 ── політ */
  3(sp) {
    sp.ground(groundArt(3, () => { // земля з висоти
      fill('#3f5fa8', '#4a6ab0'); [[-300, -120, 130, 90, '#4f8f8a'], [-120, -150, 150, 80, '#6a7fc0'], [120, -140, 160, 90, '#4f8f8a'], [310, -110, 120, 110, '#7a6ac0'], [-290, 40, 150, 100, '#6a7fc0'], [-90, 40, 130, 90, '#5aa08a'], [260, 60, 170, 110, '#5a7fb8'], [-260, 170, 160, 60, '#4f8f8a'], [90, 170, 170, 60, '#7a6ac0']].forEach(([x, y, w, h, q], k) => cut(box(x - w / 2, y - h / 2, w, h, 12), q, { s: .15, in: () => { for (let i = -9; i < 10; i++) line(`M${x - w / 2},${y + i * 11} l${w},${k % 2 ? 16 : -10}`, 'rgba(255,255,255,.12)', 2); } }));
      line('M-400,-40 C-240,-90 -140,40 0,-20 C140,-80 200,60 400,-10', '#8fd0ea', 24); line('M-400,-40 C-240,-90 -140,40 0,-20 C140,-80 200,60 400,-10', 'rgba(255,255,255,.35)', 5);
      srand(6); for (let i = 0; i < 24; i++) { const x = rnd(-360, 360), y = rnd(40, 195); cut(poly([[x - 9, y], [x, y - 9], [x + 9, y]]), N.coral, { b: 2 }); c.fillStyle = '#ffe28a'; c.fillRect(x - 7, y, 14, 8); }
    }));
    sp.vfold(vArt(372, 300, () => { skyShape(372, 300, '#1c1f66', '#6f7fe0', () => { starry(90, 17); c.fillStyle = 'rgba(255,255,255,.09)'; c.fill(ell(-90, -190, 260, 30, -.35)); }); cloud(-250, -90, 170, '#a9a3ec'); cloud(-60, -66, 190, '#b9b3f4'); cloud(140, -80, 180, '#a9a3ec'); cloud(310, -96, 150, '#b9b3f4'); cut(box(-372, -58, 744, 62), '#a9a3ec', { s: 0 }); }), -1.35, 104);
    sp.vfold(vArt(362, 96, () => { for (let i = -4; i < 5; i++) cut(blob(i * 84, -36 - (i % 2 ? 0 : 14), 52, 32, 8, .28), i % 2 ? '#c9bdf6' : '#e2daff', { f: i * 84 }); cut(box(-362, -26, 724, 30), '#d6ccfb', { s: 0 }); }), -.55, 102);
    [[-1.0, 2.95, .2], [.55, 2.75, .16], [1.25, 3.1, .22], [3.2, 2.35, .16], [-3.1, 2.6, .18]].forEach(([x, y, r]) => paperStar(sp, x, y, -1.1, r, { spin: x > 0 ? .1 : -.1 }));
    new Actor(sp, { x: 2.25, y: 1.72, z: -.35, r: .56, float: .06, glow: .62, leap: .3 });
    plane(sp, -1.15, .45, .8);
    [[-3.25, .1, 1.15], [3.2, .55, 1.1], [1.15, 1.0, .85], [-3.0, 1.35, .95], [2.4, 1.6, .8], [.1, 1.75, .62]].forEach(([x, z, s]) => sp.flap(shared.cloudS(), x, z, { s, sway: .03 })); sparkles(sp, 18, 1, 2.4);
    flyers(sp, 7, [shared.puff], .8, (f, t) => { const u = (t * .1 + f.a) % 1; f.m.position.set(lerp(3.9, -3.9, u), .9 + f.b * 1.6, .5 + f.a * 1.1); f.m.scale.setScalar(Math.sin(u * Math.PI) * (.6 + f.b * .8) + .01); });
  },

  /* 4 ── пограбування */
  4(sp) {
    sp.ground(groundArt(4, () => { fill('#6a4fb8', '#8a6cd0'); srand(14); for (let i = 0; i < 26; i++) cut(blob(rnd(-380, 380), rnd(-230, 200), rnd(40, 90), rnd(16, 30), 8, .28), i % 2 ? '#a48ae0' : '#bda6ee', { s: .2 }); for (let i = 0; i < 40; i++) star(rnd(-380, 380), rnd(-230, 195), rnd(2, 5), N.moon, 4, .32); }));
    sp.vfold(vArt(372, 300, () => { skyShape(372, 300, '#160f45', '#8a4fc0', () => { starry(110, 27); for (const r of [150, 110, 76]) { c.fillStyle = 'rgba(255,238,176,.08)'; c.fill(ell(124, -150, r)); } }); cloud(-260, -70, 180, '#7a56b8'); cloud(-80, -50, 180, '#8c68cc'); cloud(100, -58, 190, '#7a56b8'); cloud(290, -74, 170, '#8c68cc'); cut(box(-372, -44, 744, 48), '#7a56b8', { s: 0 }); }), -1.35, 104);
    sp.vfold(vArt(362, 80, () => { for (let i = -4; i < 5; i++) cut(blob(i * 84, -28 - (i % 2 ? 0 : 12), 52, 28, 8, .28), i % 2 ? '#b39be8' : '#d3c2f8', { f: i * 84 }); cut(box(-362, -22, 724, 26), '#c3aff0', { s: 0 }); }), -.55, 102);
    const f = plane(sp, -1.55, .3, .8); const M = new Actor(sp, { x: 1.35, y: .95, z: .45, r: .66, float: .13, glow: .62, net: true, leap: .35 }); rope(sp, f); f.onTap = () => M.jump();
    [[-3.15, 2.45, .3], [.1, 3.05, .3], [2.75, 2.75, .34], [3.4, 1.75, .24]].forEach(([x, y, r]) => paperStar(sp, x, y, -.95, r, { face: 1 })); sparkles(sp, 18, 1, 2.4);
    [[-3.3, .75, 1.05], [3.25, .9, 1.1], [2.2, 1.65, .8], [-.35, 1.55, .8], [-2.4, 1.75, .75]].forEach(([x, z, s]) => sp.flap(shared.cloudS(), x, z, { s, sway: .03 }));
  },

  /* 5 ── гніздо скарбів */
  5(sp) {
    sp.ground(groundArt(5, () => {
      fill('#8a5236', '#9c6040'); srand(21); for (let i = 0; i < 420; i++) { const a = rnd(TAU), r = 90 + rnd(330), x = Math.cos(a) * r, y = Math.sin(a) * r * .62; line(`M${x},${y} q${-Math.sin(a) * 30},${Math.cos(a) * 18} ${-Math.sin(a) * 62 + rnd(-9, 9)},${Math.cos(a) * 38}`, ['#5d3423', '#b57a4a', '#d9a066', '#75452c'][i % 4], rnd(2, 4)); }
      for (let i = 0; i < 40; i++) { const x = rnd(-350, 350), y = rnd(-120, 190); star(x, y, rnd(4, 8), [N.gold, N.silver, N.coral][i % 3], 4, .35); }
    }));
    sp.vfold(vArt(372, 290, () => {
      const p = new Path2D(); p.moveTo(-372, 5); p.lineTo(-372, -200); p.bezierCurveTo(-300, -270, -140, -290, 0, -288); p.bezierCurveTo(140, -290, 300, -270, 372, -200); p.lineTo(372, 5); p.closePath();
      cut(p, '#6b3f5a', { s: 0, in: () => { srand(3); for (let i = 0; i < 26; i++) { const x = -372 + i * 30; line(`M${x},10 C${x + rnd(-20, 20)},-90 ${x + rnd(-20, 20)},-190 ${x + rnd(-14, 14)},-300`, i % 2 ? 'rgba(40,15,45,.4)' : 'rgba(255,200,170,.16)', rnd(3, 8)); } } });
      cut(ell(-232, -160, 52, 56), '#3d2340'); cut(ell(-232, -160, 42, 46), '#1c1f56', { in: () => { srand(1); for (let i = 0; i < 9; i++) star(-232 + rnd(-34, 34), -160 + rnd(-38, 30), rnd(2, 4), N.moon, 4, .32); } });
      for (const q of [-1, 1]) line(`M${q * 372},-196 Q${q * 190},-176 0,-262`, '#fff3dc', 2);
      [[-150, -204, 26, 'spoon'], [-110, -210, 44, 'key'], [-66, -226, 34, 'bell'], [66, -228, 40, 'crown'], [112, -214, 28, 'spoon'], [156, -204, 48, 'key'], [204, -200, 26, 'bell'], [252, -200, 40, 'spoon'], [300, -204, 24, 'mirror']].forEach(([x, y, l, n]) => hang(x, y, l, loot[n], .62));
      cut(box(-372, -34, 744, 40), '#5d3423', { s: 0 });
    }), -1.3, 101);
    const twig = (w, h, s) => vArt(w, h, () => { srand(s); cut(blob(0, -h * .38, w * .82, h * .3, 14, .14), '#75452c'); cut(box(-w, -h * .5, w * 2, h * .54, 10), '#75452c', { s: 0 }); for (let i = 0; i < w * .5; i++) { const x = rnd(-w, w - 40), y = -rnd(2, h * .8); line(`M${x},${y} q${rnd(20, 40)},${rnd(-12, 12)} ${rnd(50, 90)},${rnd(-8, 8)}`, ['#5d3423', '#b57a4a', '#d9a066', '#8a5236'][i % 4], rnd(2.5, 4.5)); } });
    sp.vfold(twig(352, 78, 5), -.5, 101); sp.vfold(twig(300, 50, 9), 1.62, 80);
    new Actor(sp, { x: .1, y: .12, z: .35, r: .78, mood: 'sad', glow: .3, leap: .15 });
    hero(sp, 'magpie', -1.8, .7, { s: 1.12 });
    [['teapot', 1.55, .15, 1.15], ['crown', 2.3, .5, 1.05], ['mirror', 2.75, -.1, 1.15], ['bell', 1.6, .95, .9], ['key', 3.3, .45, 1.1], ['spoon', -2.85, .15, 1.2], ['key', -3.2, .6, 1], ['bell', -2.75, 1.15, .85], ['spoon', 2.95, .95, 1], ['crown', -1.0, -.1, .8]].forEach(([n, x, z, s], i) => sp.flap(card(n), x, z, { s, yaw: (i % 3 - 1) * .2 }));
    [[1.0, 1.25, N.coral], [2.1, 1.35, N.mint], [-.9, 1.3, N.gold], [.35, 1.35, N.lilac], [-2.0, 1.5, N.rose]].forEach(([x, z, q]) => sp.flap(card('button', q), x, z, { s: .8 })); sparkles(sp, 12, .7, 2);
  },

  /* 6 ── темрява: світить тільки ліхтарик читача */
  6(sp) {
    sp.ground(groundArt(6, () => {
      lawn('#4f7f7a', '#417068', 'rgba(200,255,220,.25)', 15); cut('M400,-260 L400,210 L250,210 C130,190 60,110 120,20 C160,-50 90,-130 150,-260Z', '#d9c39a', { s: .2 }); cut('M400,-260 L400,210 L290,210 C180,190 110,110 164,24 C200,-46 140,-130 196,-260Z', '#3f86b8', { s: .2, in: () => { for (let i = 0; i < 9; i++) line(`M${190 + i % 2 * 24},${-220 + i * 48} q20,-12 40,0 q20,12 40,0 q20,-12 40,0 q20,12 40,0`, 'rgba(255,255,255,.35)', 3); } });
      road('M-430,40 C-300,120 -230,10 -140,70 C-60,130 -120,170 -190,260', 40, '#cfae7e', '#7a6a4a'); cut(ell(-20, 128, 96, 42), '#4a9ab0', { s: .2 }); for (const [x, y] of [[-70, 118], [10, 142], [40, 116]]) cut(ell(x, y, 20, 9), '#6fbf7a', { b: 2 });
    }));
    sp.vfold(vArt(372, 292, () => { skyShape(372, 292, '#262b66', '#3a3f86'); grove([[-340, -30, 190, T1], [-250, -36, 210, T2], [-160, -30, 170, T1], [-80, -34, 130, T2]], 'oak'); hill([[-372, -40], [-160, -58], [40, -30], [372, -22]], '#2f5f6a', { f: 0 }); cut('M60,-20 C140,-40 260,-34 372,-46 L372,5 L60,5Z', '#34709c', { s: .2 }); at(268, -36, 1, () => { cut(poly([[-20, 0], [-12, -112], [12, -112], [20, 0]]), '#f3e8ef', { f: 0, in: () => { c.fillStyle = N.coral; c.fillRect(-30, -40, 60, 18); c.fillRect(-30, -84, 60, 18); } }); cut(box(-15, -132, 30, 20, 2), '#2a2f50'); cut(poly([[-20, -131], [20, -131], [0, -150]]), N.coral, { f: 0 }); }); }), -1.35, 104);
    sp.vfold(vArt(360, 74, () => { for (let i = -4; i < 1; i++) at(i * 82, 0, 1, () => bush(108, i % 2 ? 56 : 70, '#2f6b60', i % 2 ? '#3f8a70' : '#52a080', i % 2 ? 0 : N.lilac)); for (let i = 1; i < 6; i++) cut(blob(i * 76, -14, 46, 16, 7, .3), '#3f86b8', { s: .2 }); cut(box(-360, -10, 720, 14), '#2f6b70', { s: 0 }); }), -.55, 102);
    const Tr = (h, p, s) => art([-h * .42, -h - 6, h * .42, 4], () => tree('oak', h, { ...p, seed: s })); sp.flap(Tr(255, { col: '#2f6b60', col2: '#3f8a70', col3: '#9fe0b0', bark: '#6a4a52' }, 4), -3.1, -.25); sp.flap(Tr(190, { col: '#4b3b8a', col2: '#6a54b0', col3: '#c9b8f0', bark: '#6a4a52' }, 8), -1.15, -.35);
    hero(sp, 'owl', -2.1, .1, { s: .95 }); hero(sp, 'hedgehog', -2.75, 1.1, { s: 1 }); hero(sp, 'frog', -.75, 1.25, { s: .8 }); hero(sp, 'frog', .05, 1.5, { s: .7 }); hero(sp, 'frog', .35, 1.05, { s: .75 }); hero(sp, 'whale', 2.5, .5, { s: 1.02 }); hero(sp, 'magpie', .75, -.15, { s: .92 });
    sp.flap(shared.grass(), -3.3, 1.9, { s: .8 }); sp.flap(shared.grass(), -1.75, 1.75, { s: .8 }); sp.flap(art([-34, -62, 46, 4], () => { mushroom(54, N.coral); at(27, 0, .6, () => mushroom(50, N.lilac)); }), -1.6, .95, { s: .75 });
    // паперовий ліхтарик ходить за вказівником
    const L = new Sheet(art([-24, -52, 24, 24], () => { line('M0,-26 V-46', '#fff3dc', 2.4); line(ell(0, -30, 11, 9), N.gold, 3); cut(box(-15, -24, 30, 38, 5), N.gold, { f: 0 }); cut(box(-10, -18, 20, 26, 3), '#fff8c8', { s: 0 }); cut(box(-19, -28, 38, 7, 3), '#a8761f', { b: 2 }); cut(box(-19, 12, 38, 8, 3), '#a8761f', { b: 2 }); }, { edge: 1.6, k: 4 }));
    L.mesh.material = crisp(matOf({ ...L, cv: L.mesh.material.map.image, box: [0, 0, 1, 1] }).clone()); L.mesh.material.emissive = new THREE.Color('#ffe9a8'); L.mesh.material.emissiveMap = L.mesh.material.map; L.mesh.material.emissiveIntensity = .95; L.mesh.castShadow = false; L.set(.15); sp.root.add(L.mesh);
    sp.ticks.push((dt, t, still) => { const on = smooth(sp.live, 0, .5); L.mesh.visible = on > 0; L.mesh.scale.setScalar(Math.max(.001, on) * .85); L.mesh.position.set(view.torch.x, view.torch.y + .02, view.torch.z + .1); L.mesh.rotation.z = still ? 0 : Math.sin(t * 2.2) * .1; });
  },

  /* 7 ── повернення на небо */
  7(sp) {
    sp.ground(groundArt(7, () => { lawn('#4a6fae', '#3f5f9e', 'rgba(210,225,255,.28)', 25); road('M-430,150 C-250,110 -140,170 0,120 C140,80 270,150 430,120', 66, '#a9a3e0', '#5a5aa0'); srand(3); for (let i = 0; i < 26; i++) { const x = rnd(-370, 370), y = rnd(-60, 195); at(x, y, .55, () => loot.button([N.coral, N.gold, N.mint, N.lilac][i % 4])); } }));
    sp.vfold(vArt(372, 304, () => { skyShape(372, 304, '#171a5e', '#7a6ae0', () => { starry(80, 31); srand(12); for (let i = 0; i < 22; i++) at(rnd(-340, 340), -rnd(140, 270), rnd(.28, .5), () => loot.button([N.moon, N.gold, N.mint, '#ffb8c8'][i % 4])); }); hill([[-372, -84], [-190, -116], [0, -78], [190, -118], [372, -82]], '#4b4aa8', { f: 0 }); grove([[-330, -44, 140, T1], [-250, -52, 110, T2], [250, -52, 116, T2], [330, -44, 146, T1]], 'oak'); hill([[-372, -44], [-160, -62], [40, -40], [220, -62], [372, -42]], '#3a5a9c', { f: 0 }); }), -1.35, 104);
    // драбина з трьох складень
    const lad = sp.flap(art([-34, -262, 34, 4], () => { cut(poly([[-30, 2], [-20, -260], [-13, -260], [-21, 2]]), '#b0683a'); cut(poly([[30, 2], [20, -260], [13, -260], [21, 2]]), '#8a4f2c'); for (let i = 0; i < 12; i++) cut(box(-24 + i * .5, -18 - i * 21, 48 - i, 6, 2), '#d79a5a', { b: 2 }); }), .95, -.2, { fold: 1.3, over: 2.9, sway: .006, bend: .05 });
    const M = new Actor(sp, { x: .95, y: 2.42, z: -.2, r: .56, from: [.95, .9], jump: true, joy: true, glow: .66, leap: .3 });
    const pl = plane(sp, -1.85, -.1, .7); rope(sp, pl); pl.onTap = () => M.jump();
    [[-3.3, 2.5, .26], [-.3, 3.15, .24], [2.4, 3.0, .3], [3.3, 2.2, .24]].forEach(([x, y, r]) => paperStar(sp, x, y, -1, r, { face: 0 }));
    hero(sp, 'owl', 1.75, .35, { s: .95 }); hero(sp, 'mouse', .15, .75, { s: .85 });
    const crank = sp.flap(art([-52, -92, 52, 4], () => { cut(poly([[-46, 0], [-30, -78], [-20, -78], [-34, 0]]), '#7a4a2c'); cut(poly([[46, 0], [30, -78], [20, -78], [34, 0]]), '#7a4a2c'); cut(box(-40, -74, 80, 22, 10), '#fff3dc', { in: () => { for (let x = -40; x < 40; x += 6) line(`M${x},-76 l4,26`, 'rgba(120,80,60,.45)', 1.8); } }); cut(box(-48, -8, 96, 10, 3), '#b0683a'); }), 2.95, .25, { s: .95 }); sp.part(crank, art([-9, -8, 9, 48], () => { cut(box(-4, -4, 8, 40, 3), N.steel, { b: 2 }); cut(ell(0, 38, 7), N.coral, { b: 2 }); cut(ell(0, 0, 6), N.gold, { b: 2 }); }), 40, 62, .1, { spin: 3, bend: 0 });
    hero(sp, 'hedgehog', 2.6, 1.05, { s: 1 }); hero(sp, 'frog', -.75, 1.3, { s: .85 }); hero(sp, 'frog', .05, 1.6, { s: .72 }); hero(sp, 'frog', -1.5, 1.6, { s: .78 });
    sp.flap(shared.grass(), -3.1, 1.75); sp.flap(shared.grass(), 1.5, 1.85, { s: .85 }); sp.flap(shared.grass(), 3.35, 1.8, { s: .7 });
    flyers(sp, 26, shared.buttons, 1, (f, t) => { const u = (t * (.09 + f.b * .05) + f.a) % 1; f.m.position.set((f.b * 9.7 % 1 - .5) * 7.4 + Math.sin(u * 7 + f.i) * .2, .2 + u * 3.3, (f.a * 7.3 % 1) * 2.2 - 1.1); f.m.rotation.set(Math.sin(t + f.i) * .6, u * 9, u * 5); f.m.scale.setScalar(Math.min(1, u * 8, (1 - u) * 5) * 1.05 + .01); }, .12); sparkles(sp, 14, 2, 1.4);
  },

  /* 8 ── світить усім */
  8(sp) {
    sp.ground(groundArt(8, () => {
      lawn('#6a7fc8', '#5a6cb8', 'rgba(230,235,255,.3)', 35); cut('M-90,-260 C-150,-120 -190,-60 -150,20 C-110,110 40,120 120,170 C200,215 330,190 400,170 L400,-260Z', '#3f78c4', { s: .25, in: () => { for (let i = 0; i < 22; i++) { const y = -230 + i * 19, w = 26 + Math.abs(Math.sin(i * 1.7)) * 46; c.fillStyle = `rgba(255,240,176,${.75 - i * .022})`; c.fill(ell(40 + Math.sin(i * 2.3) * 16, y, w, 4.6)); } for (let i = 0; i < 16; i++) line(`M${150 + (i * 67 % 210)},${-220 + i * 25} q12,-8 24,0 q12,8 24,0`, 'rgba(255,255,255,.35)', 2.6); } });
      [[40, 78], [118, 118], [-30, 60]].forEach(([x, y]) => { cut(ell(x, y, 34, 15), '#5fb98a', { b: 3 }); }); flower(150, 92, 13, '#ffd0dc', '#fff', N.gold, 8); blooms([[-340, 160, N.coral, '#fff'], [-230, 180, N.mint, '#fff'], [-330, 20, '#ffd0dc', '#fff'], [-90, 185, N.moon, '#fff']], 15);
    }));
    sp.vfold(vArt(372, 304, () => { skyShape(372, 304, '#2a1f78', '#c88ae0', () => { starry(110, 41); for (const r of [190, 140, 96]) { c.fillStyle = 'rgba(255,240,190,.1)'; c.fill(ell(0, -205, r)); } }); hill([[-372, -88], [-180, -118], [0, -76], [190, -114], [372, -86]], '#6a54b8', { f: 0 }); [[-330, 46, 44, '#f0a8b0', '#4b3591'], [-268, 56, 58, '#f6c0a8', '#6a3f8a'], [-204, 44, 44, '#d6a3dc', '#8a3f7a'], [212, 46, 46, '#f6c0a8', '#6a3f8a'], [276, 56, 58, '#f0a8b0', '#4b3591'], [336, 44, 42, '#d6a3dc', '#8a3f7a']].forEach(([x, w, h, a, b]) => at(x, -52, 1, () => cottage(w, h, a, b))); hill([[-372, -52], [-160, -66], [40, -34], [220, -60], [372, -50]], '#4a5cb0', { f: 0 }); }), -1.35, 104);
    // гірлянда фаз: повний місяць посередині — справжній
    sp.vfold(vArt(352, 268, () => { for (const s of [-1, 1]) { cut(box(s * 342 - 5, -224, 10, 228, 3), '#7a4a2c'); star(s * 342, -230, 15, N.gold); line(`M${s * 342},-216 Q${s * 180},-190 ${s * 40},-246`, '#fff3dc', 2.4); [[286, -203, .16], [216, -199, .42], [142, -210, .72]].forEach(([x, y, f]) => { cut(ell(s * x, y + 26, 27), '#2a1f5c', { b: 4 }); c.save(); c.clip(ell(s * x, y + 26, 22)); c.fillStyle = N.moon; c.fill(ell(s * x, y + 26, 22)); c.fillStyle = '#2a1f5c'; c.fill(ell(s * x + s * 44 * f, y + 26, 23)); c.restore(); }); } }), -.75, 100);
    new Actor(sp, { x: 0, y: 1.98, z: -.45, r: .62, joy: true, float: .03, glow: .68, leap: .3 });
    // чайний столик Сороки
    hero(sp, 'magpie', -2.75, .35, { s: 1.0 }); const tb = art([-46, -52, 46, 4], () => { cut(box(-5, -44, 10, 46), '#7a4a2c', { b: 2 }); cut(ell(0, 0, 22, 5), '#7a4a2c', { b: 2 }); cut('M-44,-50 H44 L38,-28 L26,-36 L13,-26 L0,-36 L-13,-26 L-26,-36 L-38,-28Z', '#fffdf6', { f: 0, in: () => phases(-44, -50, 88, 11) }); }); sp.flap(tb, -1.7, .85); sp.part(sp.flaps.at(-1), card('teapot'), -8, 50, .04, { at: .75 }); sp.part(sp.flaps.at(-1), art([-12, -18, 14, 2], () => { line('M7,-12 q8,0 6,6 q-2,4 -7,2', N.coral, 2.4); cut('M-9,-16 H9 C9,-4 5,0 0,0 C-5,0 -9,-4 -9,-16Z', N.coral, { f: 0, b: 2 }); }), 32, 50, .06, { at: .8 });
    hero(sp, 'owl', -1.45, -.1, { s: .9 }); hero(sp, 'hedgehog', -3.05, 1.35, { s: .9 }); hero(sp, 'mouse', -1.75, 1.6, { s: .8 });
    hero(sp, 'frog', .4, .82, { s: .74 }); hero(sp, 'frog', 1.18, 1.2, { s: .84 }); hero(sp, 'frog', -.32, .62, { s: .66 }); hero(sp, 'whale', 2.55, .15, { s: .98 });
    const reed = art([-34, -96, 34, 4], () => { for (const [x, h, l] of [[-18, 74, -6], [0, 92, 3], [17, 66, 8]]) { line(`M${x},2 Q${x},${-h * .5} ${x + l},${-h}`, '#3f8a70', 3.4); cut(box(x + l - 4, -h, 8, 24, 4), '#8a4f3c', { b: 2 }); } }); sp.flap(reed, 3.45, 1.15); sp.flap(reed, 1.95, 1.7, { s: .85 }); sp.flap(shared.grass(), -.65, 1.85, { s: .8 });
    flyers(sp, 12, shared.paperLamp, 1.1, (f, t) => { const u = (t * .035 + f.a) % 1; f.m.position.set((f.b * 9.7 % 1 - .5) * 7.6 + Math.sin(t * .5 + f.i) * .15, .5 + u * 3, -.9 + (f.a * 7.3 % 1) * 1.6); f.m.rotation.set(0, Math.sin(t * .6 + f.i) * .5, Math.sin(t + f.i) * .08); f.m.scale.setScalar(Math.min(1, u * 8, (1 - u) * 5) * .8 + .01); }, .3); sparkles(sp, 18, 1.4, 2);
  },
};
