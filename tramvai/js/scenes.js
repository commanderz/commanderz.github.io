/* Розвороти: що саме стоїть на кожній сторінці. Спереду z>0, позаду z<0, корінець x=0. */
'use strict';

/* настрій: стіл/тло, ключове світло, розсіяне, лампа; torch — читач світить фарою, steer — читач кермує */
const MOOD = [
  { bg: '#ff9d6b', key: '#fff0d8', ki: 2.6, sky: '#fff0e4', gr: '#b97a6a', hi: 1.5, lamp: 0 },
  { bg: '#35b9c0', key: '#fff6dc', ki: 2.8, sky: '#e6fbff', gr: '#b9a070', hi: 1.6, lamp: 0 },
  { bg: '#f2b23c', key: '#fff0cc', ki: 2.65, sky: '#fff4dc', gr: '#b98a5a', hi: 1.55, lamp: 0 },
  { bg: '#7a2f7f', key: '#ffc0d8', ki: 1.75, sky: '#e8b8ff', gr: '#6a3a7a', hi: 1.35, lamp: 13, lc: '#ffb45a', lp: [0, 2.3, 1.1] },
  { bg: '#3a3f9c', key: '#c8ccff', ki: 1.9, sky: '#c4c8ff', gr: '#5a4a8a', hi: 1.4, lamp: 14, lc: '#ffd98a', lp: [-1.3, 1.7, 1.7] },
  { bg: '#ff7a5c', key: '#ffe0b8', ki: 2.6, sky: '#ffe6e0', gr: '#a85a7a', hi: 1.5, lamp: 0, steer: true },
  { bg: '#e8557f', key: '#ffd2b0', ki: 2.45, sky: '#ffdcec', gr: '#8a4a8a', hi: 1.5, lamp: 0 },
  { bg: '#0c2430', key: '#7fc0c8', ki: .62, sky: '#5fa0a8', gr: '#1c3a38', hi: .6, lamp: 20, lc: '#fff0b8', torch: true },
  { bg: '#ffb27a', key: '#fff0d4', ki: 2.7, sky: '#fff0f4', gr: '#c08a6a', hi: 1.6, lamp: 0 },
];

/* ── малюнок самої сторінки ── */
const groundArt = (k, fn) => art([-400, -260, 400, 260], () => {
  c.fillStyle = PAPER; c.fillRect(-400, -260, 800, 520);
  c.save(); const p = box(-386, -246, 772, 446, 10); c.clip(p); fn(); c.restore(); line(p, 'rgba(60,30,80,.35)', 1.5);
  rails(-380, 211, 190, 19); rails(190, 211, 190, 19);
  c.fillStyle = N.ink; c.textBaseline = 'middle'; c.textAlign = 'right'; c.font = '27px Lobster, cursive';
  c.save(); c.translate(-14, 220); const w = Math.min(1, 162 / c.measureText(STORY[k].title).width); c.scale(w, 1.2); c.fillText(STORY[k].title, 0, 0); c.restore();
  cut(ell(94, 220, 19, 17), N.lemon, { b: 2 }); c.fillStyle = N.ink; c.textAlign = 'center'; c.save(); c.translate(94, 221); c.scale(1, 1.15); c.fillText(k, 0, 0); c.restore();
}, { edge: 0, k: 2.2 });
const fill = (col, col2) => { const g = c.createLinearGradient(0, -260, 0, 210); g.addColorStop(0, col); g.addColorStop(1, col2 || col); c.fillStyle = g; c.fillRect(-400, -260, 800, 520); };
const beach = (a = '#f9dfae', b = '#f0c987', s = 5) => { fill(a, b); srand(s); for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? 'rgba(190,120,50,.28)' : 'rgba(255,255,255,.5)'; c.fill(ell(rnd(-390, 390), rnd(-245, 205), rnd(1, 3), rnd(1, 2))); } };
const track = (y, h = 38) => { cut(box(-420, y - h * .75, 840, h * 1.5), 'rgba(120,90,110,.45)', { s: 0 }); for (let i = -22; i < 23; i++) cut(box(i * 19 - 5, y - h * .68, 10, h * 1.36, 2), N.wood, { s: .2, b: 1 }); for (const q of [-1, 1]) { line(`M-420,${y + q * h * .38} H420`, '#5a5470', 6); line(`M-420,${y + q * h * .38 - 1} H420`, N.silver, 2.4); } };
const tiles = (y0, y1, a, b) => { for (let y = y0, j = 0; y < y1; y += 18, j++) for (let i = -23; i < 24; i++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * 18, y, 18, 18); } };
const vArt = (w, h, fn) => art([-w, -h, w, 4], fn, { k: 1.9 });
/* небо, вирізане хвилями */
function skyShape(w, h, stops, inside) {
  const p = new Path2D(); p.moveTo(-w, 5); p.lineTo(-w, -h * .66); const n = 7;
  for (let i = 0; i < n; i++) { const x = -w + 2 * w * (i + 1) / n, m = -w + 2 * w * (i + .5) / n, y = -h * (.66 + .22 * Math.sin((i + 1) / n * Math.PI)); p.quadraticCurveTo(m, -h * (.88 + .28 * Math.sin((i + .5) / n * Math.PI)), x, y); }
  p.lineTo(w, 5); p.closePath(); const g = c.createLinearGradient(0, -h, 0, 0); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); cut(p, g, { s: 0, in: inside });
}
const starry = (n, s, lo = 100, hi = 295) => { srand(s); for (let i = 0; i < n; i++) star(rnd(-360, 360), -rnd(lo, hi), rnd(1.6, 5), ['#fff6d8', '#ffd0e0', '#c9f2e6'][i % 3], 4, .32); };
const A1 = fn => { let v; return () => v || (v = fn()); };
const stamp = (a, x, y, s = 1, r = 0) => at(x, y, s, () => { const b = a.box; c.drawImage(a.cv, b[0] * 100, b[1] * 100, (b[2] - b[0]) * 100, (b[3] - b[1]) * 100); }, r);

/* пальма від кореня: h — висота, l — нахил */
function palm(h = 200, l = 16, a = '#2f9a6a', b = '#4fbf7c', bark = '#a86a48') {
  const x = l, y = -h * .74, t = h * .035; cut(`M${-t * 1.5},0 C${-t},${-h * .3} ${l - t * 2.4},${-h * .5} ${x - t * .7},${y} L${x + t * .7},${y} C${l - t * .4},${-h * .5} ${t},${-h * .3} ${t * 1.7},0Z`, bark, { f: l * .4, in: () => { for (let i = 0; i < 16; i++) line(`M${-h * .2},${-i * h * .05} q${h * .2},${h * .025} ${h * .4 + l},0`, 'rgba(80,30,30,.32)', 2); } });
  [[-2.95, .36], [-.2, .36], [-2.5, .4], [-.64, .4], [-2.02, .37], [-1.12, .37], [-1.57, .33]].forEach(([q, k], i) => { const L = h * k, dx = Math.cos(q), dy = Math.sin(q), ex = x + dx * L, ey = y + dy * L + L * .3, mx = x + dx * L * .55, my = y + dy * L * .85 - L * .08; cut(`M${x},${y} Q${mx},${my - L * .16} ${ex},${ey} Q${mx - dy * L * .02},${my + L * .2} ${x},${y}Z`, i % 2 ? b : a, { b: 3 }); line(`M${x},${y} Q${mx},${my} ${ex},${ey}`, 'rgba(255,255,255,.35)', 1.6); });
  for (const [dx, dy] of [[-5, 4], [6, 5], [0, 9]]) cut(ell(x + dx, y + dy, h * .026), '#8a4a2c', { b: 2 });
}
/* курортний фасад: x0..x1 завширшки, h заввишки */
function facade(x0, x1, h, o) {
  const w = x1 - x0, m = (x0 + x1) / 2; c.fillStyle = o.wall; c.fillRect(x0, -h, w, h); c.fillStyle = 'rgba(60,20,90,.09)'; c.fillRect(m, -h, w / 2, h); c.fillStyle = o.trim; c.fillRect(x0, -h, w, 9); c.fillRect(x0, -13, w, 13);
  const n = Math.max(2, Math.round(w / 40)), rows = Math.floor((h - 74) / 36);
  for (let r = 0; r < rows; r++) { const y = -h + 28 + r * 36; c.fillStyle = o.trim; c.fillRect(x0, y + 23, w, 3.6); for (let i = 0; i < n; i++) { const x = x0 + w * (i + .5) / n; if (o.sign && Math.abs(x - m) < 15) continue; cut(box(x - 11, y - 3, 22, 23, [9, 9, 2, 2]), (i * 5 + r * 3) % 4 === 0 ? '#fff' : o.glass || '#8fdfea', { b: 2, in: () => { c.fillStyle = 'rgba(255,255,255,.45)'; c.fill(poly([[x - 11, y + 20], [x + 4, y - 3], [x + 11, y - 3], [x - 4, y + 20]])); } }); } }
  cut(box(m - w * .32, -42, w * .64, 32, 3), o.glass || '#8fdfea', { b: 2 }); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff' : o.awn || o.trim; c.beginPath(); c.moveTo(m - w * .38 + i * w * .0845, -52); c.lineTo(m - w * .38 + (i + 1) * w * .0845, -52); c.lineTo(m - w * .4 + (i + 1) * w * .089, -34); c.arc(m - w * .4 + (i + .5) * w * .089, -34, w * .0445, 0, Math.PI); c.fill(); }
  if (o.sign) { cut(box(m - 12, -h + 14, 24, h - 74, 6), o.fin || N.pink, { b: 4, f: m }); c.fillStyle = '#fff'; c.font = '700 17px Alegreya'; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = [...o.sign], st = Math.min(20, (h - 92) / L.length); L.forEach((t, i) => c.fillText(t, m, -h + 28 + (i + .5) * st)); }
}
function block(sp, x0, x1, z0, z1, h, o) { // об'ємний будинок
  const s = x0 < 0 ? -1 : 1, a = art([x0 * 100, -h * 100, x1 * 100, 0], () => facade(x0 * 100, x1 * 100, h * 100, o), { edge: 0, k: 2.6 });
  sp.panel(a, (x, y) => [x / 100, y / 100, z0], s); for (const X of [x0, x1]) sp.facet(s, [[X, 0, z0], [X, 0, z1], [X, h, z1], [X, h, z0]], o.side); sp.facet(s, [[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]], o.trim);
}
const skyline = (y, a, b, lit, s = 9) => { srand(s); for (let i = 0; i < 17; i++) { const x = -365 + i * 45, w = rnd(34, 48), h = rnd(46, 118) * (1 - .35 * Math.cos(i / 16 * TAU)); cut(box(x - w / 2, y - h, w, h + 40, [rnd(12), rnd(12), 0, 0]), i % 2 ? a : b, { b: 3, in: () => { for (let k = 0; k < 18; k++) { c.fillStyle = k % 4 ? lit : 'rgba(255,255,255,.35)'; c.fillRect(x - w / 2 + 6 + (k % 3) * 12, y - h + 10 + (k / 3 | 0) * 15, 6, 8); } } }); } };
const yacht = (x, y, s, col) => at(x, y, s, () => { cut('M-2,-8 L-2,-58 C22,-40 28,-22 28,-8Z', '#fff', { b: 3 }); cut('M-6,-8 L-6,-48 C-22,-34 -26,-20 -26,-8Z', col, { b: 3 }); cut('M-32,-5 H34 L22,8 H-22Z', N.wood, { b: 3 }); });
const car = col => { cut('M-66,-12 C-68,-30 -50,-34 -36,-35 L-20,-54 H18 L36,-36 C56,-34 68,-28 66,-12Z', col, { f: 0, in: () => { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-70, -22, 140, 4); } }); cut('M-29,-36 L-17,-50 H-3 V-36Z', '#c9f3ee', { b: 1 }); cut('M2,-50 H16 L28,-36 H2Z', '#c9f3ee', { b: 1 }); for (const x of [-38, 38]) { cut(ell(x, -11, 13), N.ink, { b: 2 }); cut(ell(x, -11, 6), N.silver, { b: 1 }); } cut(ell(62, -25, 5), N.lemon, { b: 1 }); };
const lampPost = (h = 150) => { cut(box(-4, -h, 8, h + 2, 3), N.deep, { b: 2 }); line(`M0,${-h + 4} q-24,-14 -30,8 M0,${-h + 4} q24,-14 30,8`, N.deep, 5); for (const s of [-1, 1]) cut(ell(s * 30, -h + 20, 11), '#fff2b0', { b: 3 }); cut(box(-10, -9, 20, 11, 3), N.deep, { b: 2 }); };
const umbrella = (a, b) => { line('M0,0 V-104', N.wood, 5); cut('M-66,-78 C-52,-132 52,-132 66,-78 Q55,-88 44,-78 Q33,-88 22,-78 Q11,-88 0,-78 Q-11,-88 -22,-78 Q-33,-88 -44,-78 Q-55,-88 -66,-78Z', a, { f: 0, in: () => { c.fillStyle = b; c.fill(P('M0,-122 C-24,-116 -40,-96 -44,-70 L-22,-70 C-20,-96 -10,-112 0,-122Z M0,-122 C10,-112 20,-96 22,-70 L44,-70 C40,-96 24,-116 0,-122Z')); } }); };

/* ── трамвай №6: бік, лоб, дах ── */
const parts3 = {}, parts = id => parts3[id] || (parts3[id] = cast[id]());
const tramSide = A1(() => art([-128, -124, 128, 0], () => {
  const body = 'M-122,-14 V-92 Q-120,-112 -98,-114 H98 Q120,-112 122,-92 V-14Z';
  cut(body, N.cream, { s: 0, in: () => {
    c.fillStyle = '#16a0aa'; c.fillRect(-128, -58, 256, 50); c.fillStyle = N.pink; c.fillRect(-128, -62, 256, 6); c.fillStyle = 'rgba(60,20,90,.08)'; c.fillRect(0, -124, 128, 124); c.fillStyle = 'rgba(60,20,90,.2)'; c.fillRect(-128, -20, 256, 14);
    for (let i = 0; i < 6; i++) { const x = -108 + i * 37 + (i > 2 ? 0 : 0); cut(box(x, -102, 30, 35, 5), '#9fe6ee', { s: .3, b: 2, in: () => { c.fillStyle = 'rgba(255,240,180,.55)'; c.fillRect(x, -102, 30, 35); if (i === 5) stamp(parts('ruta').head, x + 15, -66, .37); if (i === 3) stamp(parts('flamingo').head, x + 18, -62, .5); if (i === 1) stamp(parts('flamingo').head, x + 18, -64, .5); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(poly([[x, -67], [x + 14, -102], [x + 21, -102], [x + 7, -67]])); } }); }
    line('M-122,-50 H122 M-122,-25 H122', 'rgba(255,255,255,.4)', 1.6);
  } });
  cut(ell(0, -38, 16), N.lemon, { b: 2 }); c.fillStyle = N.ink; c.font = '27px Lobster'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('6', 0, -36);
  hibiscus(-60, -38, 11, N.pink, N.lemon); hibiscus(60, -38, 11, N.pink, N.lemon); cut(ell(117, -38, 6, 8), '#fff6c0', { b: 2 }); cut(ell(-117, -38, 5, 6), '#ff5a5a', { b: 2 });
  for (const x of [-82, -48, 48, 82]) { cut(ell(x, -12, 12), N.ink, { b: 2 }); cut(ell(x, -12, 6), N.steel, { b: 1 }); }
}, { edge: 0, k: 3 }));
const tramEnd = A1(() => art([-40, -124, 40, 0], () => { cut('M-39,-14 V-94 Q-36,-114 -18,-114 H18 Q36,-114 39,-94 V-14Z', N.cream, { s: 0, in: () => { c.fillStyle = '#16a0aa'; c.fillRect(-40, -58, 80, 50); c.fillStyle = N.pink; c.fillRect(-40, -62, 80, 6); } }); cut(box(-29, -103, 58, 37, 7), '#9fe6ee', { s: .3, b: 2 }); cut(ell(0, -38, 11), '#fff6c0', { b: 3 }); line(ell(0, -38, 11), N.lemon, 3); }, { edge: 0, k: 3 }));
const wheelA = A1(() => art([-13, -13, 13, 13], () => { cut(ell(0, 0, 12), N.ink, { b: 1 }); cut(ell(0, 0, 7.5), N.silver, { b: 1 }); for (let i = 0; i < 4; i++) at(0, 0, 1, () => line('M-7,0 H7', N.steel, 2), i * Math.PI / 4); }, { edge: 0, k: 4 }));
/* об'ємний трамвай; move(o) щокадру ставить {x,y,z,rot,speed} відносно базового місця */
function tram(sp, x, z, s, move) {
  const g = new THREE.Group(), D = .38, L = 1.25; g.position.set(x, .012, z); g.scale.setScalar(s); sp.half(x).add(g);
  const quad = (a, pts) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); q.setIndex([0, 1, 2, 0, 2, 3]); g.add(shadowed(new THREE.Mesh(q, a.cv ? matOf(a) : colorMat(a)))); };
  const X = 1.28, H = 1.24, side = tramSide(), end = tramEnd();
  for (const q of [D, -D]) quad(side, [[-X, 0, q], [X, 0, q], [X, H, q], [-X, H, q]]);
  for (const q of [L - .03, -L + .03]) quad(end, [[q, 0, -D - .02], [q, 0, D + .02], [q, H, D + .02], [q, H, -D - .02]]);
  const Y = 1.13; quad('#0f7f8c', [[-1, Y, D], [1, Y, D], [1, Y, -D], [-1, Y, -D]]); for (const q of [-1, 1]) quad('#16a0aa', [[q, Y, D], [q * 1.21, .95, D], [q * 1.21, .95, -D], [q, Y, -D]]);
  for (const q of [-1, 1]) { quad(N.pink, [[-.72, Y, q * .2], [.72, Y, q * .2], [.68, Y + .11, q * .17], [-.68, Y + .11, q * .17]]); } quad(N.pink, [[-.68, Y + .11, .17], [.68, Y + .11, .17], [.68, Y + .11, -.17], [-.68, Y + .11, -.17]]);
  const wheels = [-.82, -.48, .48, .82].map(q => { const w = new Sheet(wheelA()); w.mesh.position.set(q, .12, D + .016); g.add(w.mesh); return w.mesh; });
  const pole = new Sheet(A1(() => art([-46, -40, 8, 4], () => { line('M0,2 L-40,-34 M-46,-36 H-30', N.ink, 4); cut(ell(0, 0, 5), N.steel, { b: 1 }); }, { edge: 1.2 }))()); pole.mesh.position.set(-.25, Y + .11, 0); g.add(pole.mesh);
  const t = { g, tilt: g, h: 1.5, name: 'tram', exc: 0, s, k: 0, spin: 0 }; g.traverse(m => { if (m.isMesh) m.userData.hero = t; }); sp.heroes.push(t);
  const o = { x: 0, y: 0, z: 0, rot: 0, speed: 0 };
  sp.ticks.push((dt, time, still) => {
    t.exc = Math.max(0, t.exc - dt * .55); t.k += ((sp.o > .985 ? 1 : 0) - t.k) * (1 - Math.exp(-dt * (sp.o > .985 ? 3 : 14))); if (sp.o < .9) t.k = 0;
    o.x = o.y = o.z = o.rot = o.speed = 0; if (move) move(o, dt, time, still, t); const e = smooth(t.exc, 0, .4), k = t.k;
    g.position.set(x + o.x * k, .012 + o.y * k + e * Math.abs(Math.sin(time * 9)) * .16, z + o.z * k); g.rotation.z = o.rot * k + (still ? 0 : Math.sin(time * 9) * .035 * e + Math.sin(time * 15) * .004 * Math.min(1, Math.abs(o.speed))); wheels.forEach(w => { w.rotation.z -= (o.speed * 6 + e * 5) * dt; });
  });
  return t;
}
const riders = (sp, t, id, x, s, z = 0) => { const f = hero(sp, id, t.g.position.x < 0 ? -.1 : .1, 0, { s, yaw: 0, over: 0 }); f.g.removeFromParent(); t.g.add(f.g); f.g.position.set(x, 1.24, z); f.dir = -1; return f; };

const shared = {
  palmA: A1(() => art([-92, -238, 112, 4], () => palm(215, 18))), palmB: A1(() => art([-104, -218, 84, 4], () => palm(195, -20, '#2a8f74', '#58c990'))),
  palmN: A1(() => art([-92, -238, 112, 4], () => palm(215, 18, '#3a4f9c', '#5a6fc0', '#6a3f7a'))),
  lamp: A1(() => art([-46, -162, 46, 4], () => lampPost(145))), bush: A1(() => art([-62, -56, 62, 4], () => { bush(110, 54, '#2a8f74', '#4fbf8a'); [[-26, -22], [4, -34], [30, -18], [-6, -12]].forEach(([x, y], i) => hibiscus(x, y, 9, i % 2 ? N.pink : '#fff', N.lemon)); })),
  umbA: A1(() => art([-70, -130, 70, 4], () => umbrella(N.pink, N.cream))), umbB: A1(() => art([-70, -130, 70, 4], () => umbrella(N.lemon, N.sea))),
  car1: A1(() => art([-72, -60, 72, 4], () => car(N.pink))), car2: A1(() => art([-72, -60, 72, 4], () => car(N.mint))), car3: A1(() => art([-72, -60, 72, 4], () => car(N.lemon))),
  buoy: A1(() => art([-18, -46, 18, 4], () => { cut('M-14,2 L-6,-42 H6 L14,2Z', N.orange, { f: 0, in: () => { c.fillStyle = '#fff'; c.fillRect(-20, -28, 40, 9); c.fillRect(-20, -11, 40, 7); } }); cut(box(-17, -3, 34, 6, 2), N.ink, { b: 1 }); })),
  dash: A1(() => art([-22, -5, 22, 5], () => { c.fillStyle = '#fff6dc'; c.fillRect(-22, -5, 44, 10); }, { edge: 0 })),
  gullfly: A1(() => art([-24, -12, 24, 10], () => { for (const s of [-1, 1]) at(0, 0, s, () => cut('M0,3 C8,-10 16,-11 23,-4 C15,-4 9,0 0,7Z', '#fff', { b: 1, s: .2 })); cut(ell(0, 3, 4, 7), '#fff', { b: 1 }); }, { edge: 1, k: 3 })),
  drop: ['#ffd84d', '#ff5f8f', '#8be0c4', '#fff3dc', '#ff8a3c'].map(q => A1(() => art([-6, -5, 6, 5], () => cut(box(-6, -5, 12, 10, 2), q, { s: 0, f: 0 }), { edge: 0 }))),
  zzz: A1(() => art([-12, -14, 12, 10], () => { line('M-7,-10 H7 L-7,6 H7', N.lemon, 5); }, { edge: 1.6, k: 3 })),
  note: A1(() => art([-10, -10, 10, 10], () => star(0, 0, 9, N.lemon, 4, .3), { edge: .8, k: 4 })),
  reed: A1(() => art([-34, -100, 34, 4], () => { for (const [x, h, l] of [[-18, 78, -6], [0, 96, 3], [17, 70, 8]]) { line(`M${x},2 Q${x},${-h * .5} ${x + l},${-h}`, '#3f8a60', 3.4); cut(box(x + l - 4, -h, 8, 26, 4), '#8a4f3c', { b: 2 }); } })),
};

/* ── дрібнота, що літає чи біжить повз ── */
function flyers(sp, n, arts, size, move, bend = .35) {
  const list = []; for (let i = 0; i < n; i++) { const s = new Sheet(arts[i % arts.length]()); s.set(bend); s.mesh.scale.setScalar(.001); s.mesh.castShadow = n < 16; sp.root.add(s.mesh); list.push({ s, m: s.mesh, a: (i * .618) % 1, b: (i * .377 + .2) % 1, i }); }
  sp.ticks.push((dt, t, still) => { const on = smooth(sp.live, .1, .9); for (const f of list) { f.m.visible = on > 0; if (!on) continue; f.m.scale.setScalar(size); move(f, still ? 3 : t, dt); f.m.scale.multiplyScalar(on); } });
}
const birds = (sp, n = 4) => flyers(sp, n, [shared.gullfly], 1.1, (f, t) => { const u = t * .3 + f.a * 9; f.m.position.set(Math.sin(u + f.b * 6) * 3.3, 2.1 + f.b * .9 + Math.sin(u * 2.7) * .2, -.3 + Math.cos(u * 1.3) * .8); f.s.set(.1 + Math.abs(Math.sin(t * 5 + f.i)) * .8); f.m.rotation.set(-.5, Math.sin(u) * .5, Math.cos(u) * .35); });
/* декорації, що підводяться праворуч, біжать повз трамвай і складаються ліворуч */
const conveyor = (sp, arts, n, z, size, speed) => flyers(sp, n, arts, size, (f, t) => { const u = ((f.i / n - t * speed) % 1 + 1) % 1, x = lerp(-3.85, 3.85, u), q = Math.min(1, u * 9, (1 - u) * 9); f.m.position.set(x, .015, z); f.m.rotation.set(-(1 - smooth(q)) * 1.5, 0, 0); }, .2);
const fireflies = (sp, n, col) => { const m = new THREE.MeshBasicMaterial({ color: col }), g = new THREE.OctahedronGeometry(.03), L = Array.from({ length: n }, (_, i) => { const q = new THREE.Mesh(g, m); sp.root.add(q); return { q, a: i * .618 % 1, b: i * .377 % 1 }; }); sp.ticks.push((dt, t) => { const on = smooth(sp.live, .1, 1); for (const { q, a, b } of L) { q.visible = on > 0; const u = t * .3 + a * 20; q.position.set((a - .5) * 7 + Math.sin(u) * .4, .4 + b * 2.2 + Math.sin(u * 1.7) * .25, (b * 7 % 1 - .4) * 3 + Math.cos(u) * .3); q.scale.setScalar(on * (.3 + smooth(Math.sin(u * 3 + b * 9), -.3, .8))); } }); };

/* ── персонажі: збірка з деталей ── */
const TOP = { ruta: 188, zhora: 190, crab: 178, gull: 160, zoya: 124, flamingo: 144 };
function hero(sp, id, x, z, o = {}) {
  const d = parts(id), f = sp.flap(d.body, x, z, { s: 1, yaw: -x * .05, h: TOP[id] / 100 * (o.s || 1), sway: .008, ...o }); f.h = TOP[id] / 100; if (o.flip) f.g.scale.x *= -1;
  if (id === 'ruta') { sp.part(f, d.tail, 18, 24, -.1, { hinge: 'z', tuck: .9, sway: .12, at: .72 }); for (const s of [-1, 1]) sp.part(f, d.arm, s * 20, 104, -.05, { hinge: 'z', rest: s * .35, wave: s * 1.35, at: .68, sway: .03 }); f.head = sp.part(f, d.head, 0, 114, .1, { at: .66, sway: .035 }); }
  else if (id === 'zhora') {
    sp.part(f, d.tail, -38, 54, -.06, { hinge: 'z', tuck: -.6, sway: .08, at: .72 }); sp.part(f, d.arm, -8, 92, .08, { hinge: 'z', wave: -1.1, at: .7, sway: .04 }); f.jaw = sp.part(f, d.jaw, 4, 104, .07, { at: .66 }); f.head = sp.part(f, d.head, 4, 104, .11, { at: .66 });
    const who = sp.singer = { f, hold: 0, beat: 0, at: v => f.head.g.getWorldPosition(v), jump: () => { f.exc = .7; } };
    sp.ticks.push((dt, t, still) => { who.hold = Math.max(0, who.hold - dt); const talk = who.hold > 0 ? 1 : f.exc > .35 ? smooth(Math.sin(t * 22), -.2, .5) : 0; f.jaw.add += (-.2 * talk - f.jaw.add) * (1 - Math.exp(-dt * 26)); f.head.add = still ? 0 : Math.sin(t * .9) * .035 + talk * .04; });
  } else if (id === 'crab') { for (const s of [-1, 1]) { const p = sp.part(f, d.arm, s * 52, 44, .07, { hinge: 'z', rest: -s * .3, wave: s * .5, at: .7, sway: .1 }); p.g.scale.x = s; } f.head = sp.part(f, d.head, 0, 82, .08, { at: .68, sway: .03 }); }
  else if (id === 'gull') { f.wheels = [-44, 40].map(q => sp.part(f, d.wheel, q, 14, .06, { spin: o.spin || 0, at: .6, bend: 0 })); sp.part(f, d.lamp, 46, 54, .04, { at: .75 }); f.head = sp.part(f, d.head, 4, 100, .08, { at: .68, sway: .05 }); }
  else if (id === 'zoya') f.head = sp.part(f, d.head, -28, 64, .1, { at: .66, sway: .035 });
  else if (id === 'flamingo') f.head = sp.part(f, d.head, -18, 68, .06, { at: .7, sway: .07 });
  return sp.hero(f, id);
}
const crowd = (sp, L) => L.forEach(([id, x, z, s, o]) => hero(sp, id, x, z, { s, ...o }));
const DAY = ['#2f9fd0', '#8fd8e8', '#fff0cc'], DUSK = ['#4a2f8f', '#d9508a', '#ffb060'], NIGHT = ['#17134a', '#4a3a9c', '#c0609a'], DAWN = ['#5fb8d8', '#ffc0b0', '#ffe9b0'];
const seaBand = (y, a, b) => cut(box(-374, -y, 748, y + 6), a, { s: .15, in: () => { for (let i = 0; i < 6; i++) waves(-374 + (i % 2) * 12, -y + 9 + i * 12, 760, b, 2, 26); } });

const SCENES = {
  /* 1 ── місто */
  1(sp) {
    sp.ground(groundArt(1, () => { beach(); cut(box(-420, -262, 840, 236), '#f6c9b8', { s: 0, in: () => tiles(-262, -26, 'rgba(255,255,255,.3)', 'rgba(220,120,120,.12)') }); track(-4); [[-300, 90, N.sea], [-60, 150, N.pink], [250, 120, N.lemon]].forEach(([x, y, q]) => at(x, y, 1, () => cut(box(-52, -20, 104, 40, 5), q, { s: .25, in: () => { for (let i = -5; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(i * 20, -30, 9, 60); } } }), -.12)); for (const [x, y] of [[-180, 170], [120, 70], [330, 180], [20, 90]]) star(x, y, 11, N.orange, 5, .5, x); }));
    sp.vfold(vArt(372, 290, () => { skyShape(372, 290, DAY); cloud(-200, -200, 120); cloud(170, -214, 130); skyline(-72, '#ffb8b0', '#ffd9a8', '#7fd0dc'); seaBand(66, '#1f9fb4', 'rgba(255,255,255,.45)'); yacht(-120, -40, .8, N.pink); yacht(60, -50, .6, N.lemon); }), -1.6, 100);
    block(sp, -2.75, -1.35, -.55, -1.35, 1.95, { wall: '#ff9fb0', trim: '#fff3dc', side: '#d97a94', sign: 'ГОТЕЛЬ', fin: N.sea, awn: N.sea }); block(sp, 2.0, 3.2, -.6, -1.3, 1.6, { wall: '#ffd98a', trim: '#fff', side: '#d9b060', sign: 'КІНО', fin: N.pink, awn: N.pink });
    sp.flap(shared.palmA(), -3.35, -.45); sp.flap(shared.palmB(), -.75, -.75, { s: .95 }); sp.flap(shared.palmB(), 3.55, -.3, { s: .95 });
    new Actor(sp, { x: .75, y: 2.35, z: -1.0, r: .48, float: .04, glow: .55, leap: .3 });
    const T6 = tram(sp, 1.5, .3, .95, (o, dt, t, still) => { const u = still ? 0 : Math.sin(t * .5); o.x = u * .5; o.speed = still ? 0 : Math.cos(t * .5) * .3; }); riders(sp, T6, 'zhora', -.1, .72);
    hero(sp, 'ruta', -1.05, .95, { s: 1.02 }); crowd(sp, [['flamingo', -2.3, .75, .95], ['flamingo', -2.85, 1.05, .8, { flip: true }], ['flamingo', -1.85, 1.3, .7]]);
    sp.flap(shared.umbA(), -3.4, .8, { s: .85 }); sp.flap(shared.umbB(), 3.15, 1.35, { s: .85 }); sp.flap(shared.lamp(), -.05, 1.0, { s: .8 }); sp.flap(shared.bush(), .9, 1.7, { s: .8 }); sp.flap(shared.bush(), -3.25, 1.75, { s: .75 }); birds(sp, 5);
  },

  /* 2 ── площа, краб */
  2(sp) {
    sp.ground(groundArt(2, () => { fill('#ffdca0', '#f7c27c'); tiles(-262, 208, 'rgba(255,255,255,.28)', 'rgba(210,110,60,.13)'); cut(ell(0, 40, 250, 118), '#ff9f7a', { in: () => { for (const [q, w, col] of [[232, 7, '#fff3dc'], [170, 16, N.lemon], [110, 6, N.pink]]) line(ell(0, 40, q, q * .47), col, w); star(0, 40, 74, '#fff3dc', 8, .5); } }); }));
    sp.vfold(vArt(372, 292, () => { skyShape(372, 292, ['#ffb03c', '#ffdc90', '#fff4d0']); cloud(-60, -218, 110, '#fff4e0'); cloud(140, -200, 120, '#fff4e0'); skyline(-20, '#f08a6a', '#ffb07a', '#fff0b8', 14); }), -1.6, 100);
    // проєкт стоповерхової парковки
    const plan = sp.flap(art([-84, -236, 84, 4], () => { for (const x of [-58, 58]) cut(box(x - 5, -70, 10, 72), N.wood, { f: x }); cut(box(-80, -232, 160, 168, 4), '#fff', { f: 0, in: () => { c.fillStyle = '#cfe9f0'; c.fillRect(-80, -232, 160, 120); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#8d9ab5' : '#6d7a98'; c.fillRect(-34, -114 - i * 12, 68, 10); for (let k = 0; k < 4; k++) { c.fillStyle = [N.pink, N.lemon, N.sea][(i + k) % 3]; c.fillRect(-29 + k * 16, -111 - i * 12, 9, 5); } } c.fillStyle = N.ink; c.textAlign = 'center'; c.font = '25px Lobster'; c.fillText('ПАРКОВКА', 0, -86); c.font = '700 13px Alegreya'; c.fillText('сто поверхів, краєвид платний', 0, -71, 146); } }); }), 2.15, -.45, { s: 1.05 }); void plan;
    block(sp, -3.3, -1.75, -.7, -1.4, 1.75, { wall: '#c9b0e8', trim: '#fff3dc', side: '#9a80c0', sign: 'БАНК', fin: N.violet, awn: N.violet });
    // помост
    const st = art([-92, -40, 92, 0], () => { c.fillStyle = N.rose; c.fillRect(-92, -40, 184, 40); for (let i = -5; i < 6; i++) cut(`M${i * 18 - 9},-40 h18 v18 q-9,10 -18,0Z`, i % 2 ? N.lemon : '#fff3dc', { b: 2 }); }, { edge: 0, k: 3 });
    sp.panel(st, (x, y) => [x / 100, y / 100, .15]); for (const s of [-1, 1]) { sp.facet(s, [[0, .4, .15], [s * .92, .4, .15], [s * .92, .4, -.75], [0, .4, -.75]], '#ffe0b0'); sp.facet(s, [[s * .92, 0, .15], [s * .92, 0, -.75], [s * .92, .4, -.75], [s * .92, .4, .15]], '#a0245a'); }
    const cr = hero(sp, 'crab', .02, -.25, { s: 1.12, yaw: 0 }); cr.y = .37; cr.sway = .004;
    new Actor(sp, { x: -.95, y: 2.4, z: -1.05, r: .44, float: .03, glow: .5, mood: 'sad', leap: .3 });
    hero(sp, 'ruta', -1.75, .75, { s: 1.0 }); hero(sp, 'zhora', -2.75, .85, { s: .95 }); crowd(sp, [['flamingo', 1.45, .95, .95], ['flamingo', 2.05, 1.2, .82], ['flamingo', 2.7, .85, .9], ['gull', .55, 1.5, .62]]);
    sp.flap(shared.car3(), 3.1, .5, { s: .8 }); sp.flap(shared.palmA(), 3.5, -.55, { s: .9 }); sp.flap(shared.palmB(), -3.55, .1, { s: .85 }); sp.flap(shared.bush(), -3.1, 1.75, { s: .75 }); sp.flap(shared.bush(), 3.15, 1.75, { s: .75 }); birds(sp, 4);
    flyers(sp, 14, [shared.drop[1], shared.drop[0]], 1.1, (f, t) => { const u = (t * (.1 + f.b * .06) + f.a) % 1; f.m.position.set((f.b * 9.7 % 1 - .5) * 3, 2.6 * (1 - u), (f.a * 7.3 % 1) * 1.6 - .8); f.m.rotation.set(t * 3 + f.i, t * 2.2, f.i); f.m.scale.setScalar(Math.min(1, u * 9, (1 - u) * 9) * .9 + .01); }, .5);
  },

  /* 3 ── гараж */
  3(sp) {
    sp.ground(groundArt(3, () => { fill('#6a4a86', '#7a5694'); tiles(-262, 208, 'rgba(255,255,255,.07)', 'rgba(20,0,50,.12)'); cut(blob(-40, 100, 110, 34, 9, .2), '#19a7b0', { s: .2 }); cut(blob(120, 130, 50, 18, 8, .2), N.pink, { s: .2 }); track(-20, 32); srand(7); for (let i = 0; i < 16; i++) { c.fillStyle = [N.pink, N.lemon, N.sea][i % 3]; c.fill(ell(rnd(-360, 360), rnd(40, 200), rnd(3, 8), rnd(2, 5))); } }));
    sp.vfold(vArt(368, 288, () => {
      cut(poly([[-368, 5], [-368, -236], [0, -287], [368, -236], [368, 5]]), '#4a2f7a', { s: 0, in: () => { for (let y = 0; y < 22; y++) for (let x = -13; x < 14; x++) { c.fillStyle = `rgba(255,150,200,${(x * 7 + y * 5) % 3 ? .05 : .12})`; c.fillRect(x * 30 + (y % 2) * 15, -y * 14 - 12, 27, 11); } c.fillStyle = N.sea; c.fillRect(-368, -34, 736, 40); } });
      // мапа втечі
      at(-196, -138, 1, () => { cut(box(-120, -78, 240, 148, 4), '#f7e6c0', { f: 0, in: () => { c.fillStyle = '#8fd8e0'; c.fill(P('M40,-90 C70,-40 60,0 90,30 S110,80 130,90 V-90Z')); line('M-100,44 C-60,40 -70,-30 -20,-30 S20,30 52,20 S70,-40 92,-46', N.pink, 5); c.setLineDash([8, 7]); line('M-100,56 C-40,60 -40,0 0,0 S30,50 70,40', N.deep, 3); c.setLineDash([]); [[-100, 44], [-20, -30], [52, 20]].forEach(([x, y]) => { cut(ell(x, y, 8), '#fff', { b: 2 }); line(ell(x, y, 8), N.rose, 3); }); star(94, -48, 16, N.lemon); c.fillStyle = N.ink; c.font = 'italic 16px Alegreya'; c.textAlign = 'center'; c.fillText('депо', -92, 26); c.fillText('міст', -20, -46); c.fillText('болото', 40, 46); c.fillText('МОРЕ!', 92, -20); } }); for (const [x, y] of [[-112, -70], [112, -70]]) cut(ell(x, y, 5), N.pink, { b: 2 }); });
      // неон
      const neon = (t, x, y, z, col) => { c.save(); c.font = z + 'px Lobster'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = col; c.shadowBlur = 34; c.strokeStyle = col; c.lineWidth = 6; c.strokeText(t, x, y); c.shadowBlur = 0; c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.strokeText(t, x, y); c.restore(); }; neon('Дзьоб-ФМ', 190, -196, 52, N.pink); line('M96,-156 q24,-14 47,0 t47,0 t47,0 t47,0', '#5fe8f0', 4);
      cut(box(96, -132, 190, 8, 2), N.wood); [[118, N.lemon], [152, N.pink], [186, N.sea], [220, N.orange]].forEach(([x, q]) => { cut(box(x - 11, -160, 22, 28, 3), N.silver, { b: 3, in: () => { c.fillStyle = q; c.fillRect(x - 11, -152, 22, 12); } }); }); cut(ell(262, -152, 18), N.ink, { b: 3 }); cut(ell(262, -152, 8), N.steel, { b: 1 });
      for (let i = 0; i < 5; i++) at(104 + i * 26, -120, 1, () => { line('M0,0 V44', N.silver, 4); cut(i % 2 ? poly([[-7, 40], [7, 40], [5, 54], [-5, 54]]) : ell(0, 48, 7), i % 2 ? N.pink : N.silver, { b: 1 }); });
    }), -1.35, 100);
    const T6 = tram(sp, 1.75, -.15, .98); void T6;
    // радіорубка
    const desk = art([-258, -78, -112, 0], () => { cut(box(-258, -78, 146, 12), N.lemon, { s: 0 }); c.fillStyle = N.rose; c.fillRect(-252, -66, 134, 66); for (let i = 0; i < 3; i++) cut(ell(-226 + i * 41, -34, 16), N.ink, { b: 2, in: () => { for (let k = 14; k > 2; k -= 4) line(ell(-226 + i * 41, -34, k), N.steel, 1.4); } }); }, { edge: 0, k: 3 }); sp.panel(desk, (x, y) => [x / 100, y / 100, .3], -1); sp.facet(-1, [[-2.58, .78, .3], [-1.12, .78, .3], [-1.12, .78, -.4], [-2.58, .78, -.4]], '#ffe58a');
    const stand = (a, x, y, z, s = 1) => { const q = new Sheet(a); q.set(.3); q.mesh.position.set(x, y, z); q.mesh.scale.setScalar(s); sp.half(x).add(q.mesh); };
    stand(art([-46, -54, 46, 2], () => { line('M24,-40 L40,-54', N.silver, 3); cut(box(-44, -42, 88, 42, 8), N.sea, { f: 0 }); for (const s of [-1, 1]) { cut(ell(s * 27, -20, 13), N.ink, { b: 2 }); cut(ell(s * 27, -20, 6), N.pink, { b: 1 }); } cut(box(-10, -34, 20, 10, 2), N.lemon, { b: 1 }); for (let i = -1; i < 2; i++) cut(ell(i * 7, -12, 2.6), '#fff', { b: 1 }); }), -2.15, .78, -.05); stand(art([-14, -52, 14, 2], () => { line('M0,0 V-30', N.steel, 4); cut(box(-9, -50, 18, 24, 9), N.silver, { b: 2, f: 0 }); cut(box(-12, -4, 24, 5, 2), N.ink, { b: 1 }); }), -1.42, .78, .12);
    const fan1 = sp.flap(art([-36, -60, 36, 4], () => { cut(poly([[-20, 0], [-6, -34], [6, -34], [20, 0]]), N.deep, { f: 0 }); }), -3.35, .75, { s: 1.15 }); sp.part(fan1, art([-34, -34, 34, 34], () => { line(ell(0, 0, 31), N.silver, 3); for (let i = 0; i < 4; i++) at(0, 0, 1, () => cut('M0,0 C10,-8 14,-24 6,-29 C-6,-28 -8,-12 0,0Z', N.pink, { b: 2 }), i * TAU / 4); cut(ell(0, 0, 6), N.lemon, { b: 1 }); }), 0, 46, .08, { spin: 7, bend: 0 }); fan1.h = 1; sp.hero(fan1, 'gears');
    hero(sp, 'zhora', -1.05, .95, { s: 1.12, yaw: 0 }); hero(sp, 'ruta', .75, 1.05, { s: 1.06 });
    const can = q => art([-18, -40, 18, 4], () => { cut(box(-15, -32, 30, 34, 3), N.silver, { f: 0, in: () => { c.fillStyle = q; c.fillRect(-20, -23, 40, 16); } }); cut(`M-15,-32 h30 v8 q-4,8 -8,0 q-6,12 -10,1 q-6,6 -12,-3Z`, q, { b: 1 }); });
    [[1.6, 1.35, N.pink, 1], [2.0, 1.55, N.lemon, .85], [2.5, 1.3, N.sea, .95], [-2.5, 1.5, N.orange, .9]].forEach(([x, z, q, s]) => sp.flap(can(q), x, z, { s })); sp.flap(art([-40, -44, 40, 4], () => { cut(ell(0, -21, 21), N.ink, { f: 0 }); cut(ell(0, -21, 10), '#6a4a86', { s: 0 }); }), 3.25, 1.05, { s: 1.1 });
    paperGlow(sp, 10);
  },

  /* 4 ── депо, викрадення */
  4(sp) {
    sp.ground(groundArt(4, () => { fill('#4f4a94', '#443f86'); tiles(-262, 208, 'rgba(255,255,255,.05)', 'rgba(10,0,40,.1)'); track(62, 40); for (const [x, y] of [[-150, 130], [170, 150]]) { c.fillStyle = 'rgba(255,230,150,.16)'; c.fill(ell(x, y, 120, 40)); } }));
    sp.vfold(vArt(372, 296, () => { skyShape(372, 296, NIGHT, () => starry(70, 17)); cut(crescent2(210, -226, 24), '#fff3c4', { s: .2 }); skyline(-10, '#3a2f7a', '#4a3a90', '#ffd76a', 22); }), -1.55, 100);
    // депо: об'ємна брама
    const dp = art([-350, -200, -40, 0], () => { c.fillStyle = '#d9607a'; c.fillRect(-350, -170, 310, 170); srand(3); for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { c.fillStyle = `rgba(80,10,60,${rnd(.05, .18)})`; c.fillRect(-350 + x * 25 + (y % 2) * 12, -170 + y * 13, 23, 11); } cut(box(-300, -128, 212, 130, [60, 60, 0, 0]), '#1a1238', { in: () => { c.fillStyle = 'rgba(255,210,110,.28)'; c.fill(poly([[-194, -128], [-300, 0], [-88, 0]])); } }); line('M-300,0 V-68 Q-298,-126 -240,-128 H-148 Q-90,-126 -88,-68 V0', N.lemon, 6); cut(box(-262, -166, 136, 30, 6), N.deep, { b: 3 }); c.fillStyle = N.lemon; c.font = '25px Lobster'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Депо №1', -194, -150); }, { edge: 0, k: 2.8 });
    sp.panel(dp, (x, y) => [x / 100, y / 100, -.25], -1); sp.facet(-1, [[-3.5, 0, -.25], [-3.5, 0, -1.3], [-3.5, 1.7, -1.3], [-3.5, 1.7, -.25]], '#9a3a5a'); sp.facet(-1, [[-.4, 0, -.25], [-.4, 0, -1.3], [-.4, 1.7, -1.3], [-.4, 1.7, -.25]], '#9a3a5a'); sp.facet(-1, [[-3.6, 1.68, -.15], [-.3, 1.68, -.15], [-.45, 2.15, -.78], [-3.45, 2.15, -.78]], N.sea); sp.facet(-1, [[-3.6, 1.68, -1.4], [-.3, 1.68, -1.4], [-.45, 2.15, -.78], [-3.45, 2.15, -.78]], N.deep);
    const T6 = tram(sp, -1.45, .62, .98, (o, dt, t, still) => { const u = still ? 1 : smooth(sp.live, .6, 4.5); o.x = lerp(0, 2.55, u); o.speed = u < 1 ? .9 : 0; o.y = still ? 0 : Math.abs(Math.sin(sp.live * 7)) * .02 * (u < 1 ? 1 : 0); }); void T6;
    hero(sp, 'ruta', 2.95, .35, { s: .98 }); hero(sp, 'zhora', -2.75, 1.45, { s: .92, yaw: 0 });
    // сторож спить у будці
    sp.flap(art([-60, -178, 60, 4], () => { cut(box(-50, -140, 100, 142, 4), N.lemon, { f: 0, in: () => { c.fillStyle = 'rgba(200,110,20,.35)'; for (let i = -5; i < 6; i++) c.fillRect(i * 20 - 3, -140, 6, 150); } }); cut(box(-36, -116, 72, 66, 5), '#2a1f5c', { b: 3 }); cut(poly([[-60, -136], [0, -176], [60, -136]]), N.rose, { f: 0 }); }), 2.05, -.75, { s: 1.05 }); const g = hero(sp, 'gull', 1.55, -.35, { s: .72 }); g.sway = .03; sp.ticks.push((dt, t, still) => { if (g.head) g.head.add = g.exc > 0 || still ? 0 : .28 + Math.sin(t * 1.4) * .08; });
    flyers(sp, 4, [shared.zzz], 1, (f, t) => { const u = (t * .22 + f.i / 4) % 1; f.m.position.set(1.65 + u * .55 + Math.sin(u * 8) * .06, 1.15 + u * 1.1, -.25); f.m.rotation.z = Math.sin(u * 9) * .25; f.m.scale.setScalar(Math.sin(u * Math.PI) * (.6 + u * .7) + .01); }, .1);
    sp.flap(shared.lamp(), -.12, -.05, { s: .95 }); sp.flap(shared.palmN(), 3.5, -.6, { s: .95 }); sp.flap(shared.buoy(), -.4, 1.55); sp.flap(shared.buoy(), .3, 1.65); sp.flap(shared.buoy(), 1.0, 1.6); sp.flap(shared.bush(), 3.2, 1.7, { s: .8 }); paperGlow(sp, 8);
  },

  /* 5 ── гонитва: читач кермує */
  5(sp) {
    sp.ground(groundArt(5, () => { fill('#ffd2a0', '#f7b27c'); cut(box(-420, -262, 840, 176), '#e8859a', { s: 0, in: () => tiles(-262, -86, 'rgba(255,255,255,.2)', 'rgba(120,20,80,.12)') }); cut(box(-420, -86, 840, 240), '#6a5484', { s: .3 }); track(28, 44); line('M-420,-82 H420 M-420,150 H420', '#fff3dc', 7); }));
    sp.vfold(vArt(372, 290, () => { skyShape(372, 290, ['#ff6f7a', '#ffa86a', '#ffe08a']); cloud(-190, -196, 120, '#ffd0b8'); cloud(150, -218, 110, '#ffd0b8'); skyline(-62, '#c9508a', '#e86f8a', '#ffe08a', 31); seaBand(58, '#d9607f', 'rgba(255,230,170,.6)'); yacht(30, -36, .7, N.lemon); yacht(-240, -40, .55, '#fff'); }), -1.6, 100);
    new Actor(sp, { x: 1.7, y: 2.25, z: -1.1, r: .52, float: .04, glow: .6, leap: .3 });
    conveyor(sp, [shared.palmA, shared.lamp, shared.palmB, shared.umbA], 8, -.95, .92, .085); conveyor(sp, [shared.bush, shared.buoy, shared.bush, shared.umbB], 7, 1.82, .62, .15);
    flyers(sp, 8, [shared.dash], 1.2, (f, t) => { const u = ((f.i / 8 - t * .13) % 1 + 1) % 1; f.m.position.set(lerp(-3.8, 3.8, u), .035, 1.18); f.m.rotation.set(-Math.PI / 2, 0, 0); f.m.scale.setScalar(Math.min(1, u * 14, (1 - u) * 14) * 1.2 + .01); }, 0);
    let vx = 0; const T6 = tram(sp, .75, .25, .98, (o, dt, t, still, me) => { const to = still ? .35 : clamp((view.tx || 0) * 2.5, -1.3, 2.1) - .55; vx += (to - vx) * (1 - Math.exp(-dt * 3)); o.x = vx; o.speed = 2.2; o.rot = still ? 0 : (to - vx) * -.05 + Math.sin(t * 7) * .008; o.y = still ? 0 : Math.abs(Math.sin(t * 6)) * .025; me.x = .75 + vx; }); T6.x = .75; riders(sp, T6, 'zhora', -.1, .74);
    // патрульні тримаються позаду трамвая
    [[-2.05, .75, .82, 0], [-2.75, 1.25, .76, 1.7], [-3.2, .1, .72, 3.1]].forEach(([x, z, s, ph]) => { const f = hero(sp, 'gull', x, z, { s, flip: true, spin: 9 }); let k = 0; f.sway = .02; sp.ticks.push((dt, t, still) => { k += ((sp.o > .985 ? 1 : 0) - k) * (1 - Math.exp(-dt * (sp.o > .985 ? 3 : 16))); const near = (T6.x - .2) * .55; f.g.position.x = x + k * clamp(near + Math.sin(t * 1.3 + ph) * .22 + (still ? 0 : 0), -.55, 1.5); f.y = still ? 0 : Math.abs(Math.sin(t * 8 + ph)) * .04 * k; }); });
    flyers(sp, 9, [shared.drop[3]], .9, (f, t) => { const u = (t * .9 + f.a) % 1; f.m.position.set(T6.x - 1.3 - u * 1.1, .1 + f.b * .35 + u * .2, .62); f.m.rotation.z = u * 6; f.m.scale.setScalar((1 - u) * 1.1 + .01); }, .2); birds(sp, 3);
  },

  /* 6 ── розвідний міст */
  6(sp) {
    sp.ground(groundArt(6, () => { fill('#2f8fb8', '#3a7fb0'); for (let i = 0; i < 24; i++) waves(-400 + (i % 3) * 11, -238 + i * 19, 820, i % 2 ? 'rgba(255,255,255,.28)' : 'rgba(255,170,190,.4)', 2.6, 34); for (const s of [-1, 1]) cut(`M${s * 400},-262 L${s * 400},210 L${s * 330},210 C${s * 290},120 ${s * 330},40 ${s * 300},-40 S${s * 320},-180 ${s * 290},-262Z`, N.sand, { s: .25 }); }));
    sp.vfold(vArt(372, 296, () => { skyShape(372, 296, DUSK, () => starry(18, 5, 200, 290)); cloud(-200, -170, 130, '#ff9fb0'); cloud(210, -196, 120, '#ff9fb0'); skyline(-50, '#8a3a8a', '#a8488f', '#ffd76a', 41); seaBand(46, '#6a4aa0', 'rgba(255,190,150,.55)'); }), -1.55, 101);
    // дві половини мосту, крила підняті
    const gird = art([-390, -62, -122, 0], () => { c.fillStyle = N.rose; c.fillRect(-390, -62, 268, 14); for (let i = 0; i < 7; i++) { const x = -390 + i * 40; line(`M${x},-48 L${x + 20},-10 L${x + 40},-48`, N.rose, 6); } line('M-390,-10 H-122', N.rose, 6); for (const x of [-350, -170]) { c.fillStyle = '#c9b8a8'; c.fillRect(x - 14, -48, 28, 48); c.fillStyle = 'rgba(80,40,60,.2)'; c.fillRect(x, -48, 14, 48); } }, { edge: 0, k: 2.6 });
    for (const s of [-1, 1]) {
      for (const q of [.62, -.42]) sp.panel(s < 0 ? gird : girdR(gird), (x, y) => [x / 100, y / 100, q], s);
      sp.facet(s, [[s * 3.9, .62, .62], [s * 1.22, .62, .62], [s * 1.22, .62, -.42], [s * 3.9, .62, -.42]], '#8a6a94'); sp.facet(s, [[s * 1.22, .62, .62], [s * .42, 1.2, .62], [s * .42, 1.2, -.42], [s * 1.22, .62, -.42]], '#a07aa8'); sp.facet(s, [[s * 1.22, .5, .62], [s * .42, 1.08, .62], [s * .42, 1.2, .62], [s * 1.22, .62, .62]], N.lemon);
      const tw = sp.flap(art([-26, -192, 26, 4], () => { cut(box(-20, -158, 40, 160, 3), '#f7d9c0', { f: 0, in: () => { for (let y = -140; y < 0; y += 34) { cut(box(-8, y, 16, 20, [8, 8, 0, 0]), '#5a2f7a', { b: 1 }); } } }); cut(poly([[-26, -156], [0, -190], [26, -156]]), N.sea, { f: 0 }); }), s * 1.6, -.62, { s: 1.05, sway: 0 }); void tw;
    }
    new Actor(sp, { x: -.05, y: 2.35, z: -1.15, r: .46, float: .03, glow: .62, leap: .3 });
    // політ: туди й назад на бажання читача
    let u = 0, dir = 1, go = false, first = true; const hump = x => 1.22 * Math.exp(-((x / .95) ** 2)); const T6 = tram(sp, -2.5, .1, .66, (o, dt, t, still) => { if (sp.live > 1.1 && first) { first = false; go = true; } if (go) { u = clamp(u + dt * dir / (still ? .2 : 2.5)); if (u === 0 || u === 1) { go = false; dir = -dir; } } const w = u * u * (3 - 2 * u), x = lerp(-2.5, 2.45, w), v = (hump(x + .05) - hump(x - .05)) / .1; o.x = x + 2.5; o.y = .62 + hump(x); o.rot = Math.atan(v) * .62; o.speed = go ? 2.2 * dir : 0; });
    sp.ticks.push(() => { if (sp.o < .97) { u = 0; dir = 1; go = false; first = true; } T6.g.position.y = Math.max(T6.g.position.y, .632 * smooth(sp.o, .6, .985)); }); T6.onTap = () => { if (!go) go = true; };
    [[-3.45, .3, .66], [-3.0, .52, .6]].forEach(([x, z, s], i) => { const f = hero(sp, 'gull', x, z, { s, flip: true }); sp.ticks.push(() => { f.y = .62 / s * smooth(sp.o, .3, .95); }); void i; });
    const boat = art([-64, -84, 64, 6], () => { cut('M-2,-22 V-80 C26,-60 38,-40 40,-22Z', '#fff', { f: 14 }); cut('M-8,-22 V-66 C-26,-50 -32,-34 -34,-22Z', N.lemon, { b: 3 }); cut('M-56,-18 H58 L40,6 H-40Z', N.pink, { f: 0, in: () => { c.fillStyle = '#fff'; c.fillRect(-60, -10, 130, 4); } }); }); sp.flap(boat, -.75, 1.35, { sway: .05 }); sp.flap(boat, 1.5, 1.6, { s: .8, sway: .05 }); sp.flap(shared.palmB(), 3.6, 1.0, { s: .75 }); sp.flap(shared.bush(), -3.55, 1.6, { s: .7 });
    const wv = art([-90, -34, 90, 4], () => { let d = 'M-90,4 V-14 '; for (let i = 0; i < 5; i++) d += `q9,-24 18,-8 q9,14 18,2 `; cut(d + 'V4Z', '#5fc0dc', { b: 3 }); }); sp.flap(wv, -2.0, 1.75, { sway: .06 }); sp.flap(wv, .45, 1.85, { sway: .06 }); sp.flap(wv, 2.6, 1.8, { sway: .06, s: .9 }); birds(sp, 4);
  },

  /* 7 ── болото: читач світить фарою */
  7(sp) {
    sp.ground(groundArt(7, () => { fill('#4a7a5a', '#3f6a4f'); srand(5); for (let i = 0; i < 150; i++) petal(rnd(-390, 390), rnd(-240, 205), rnd(10, 20), rnd(2.5, 4.5), -Math.PI / 2 + rnd(-.7, .7), 'rgba(210,255,200,.22)'); cut('M-60,-262 C-140,-120 40,-60 -40,40 C-110,130 60,150 90,210 H400 V-262Z', '#3f8a94', { in: () => { for (let i = 0; i < 14; i++) waves(-60 + i * 12, -230 + i * 32, 420, 'rgba(255,255,255,.2)', 2.4, 30); } }); [[130, -20], [210, 80], [310, 10], [150, 150], [300, 160], [40, 60]].forEach(([x, y]) => { cut(ell(x, y, 30, 14), '#6fbf7a', { b: 3 }); }); hibiscus(218, 74, 12, '#ffd0e0', N.lemon); hibiscus(300, 6, 10, '#fff', N.lemon); }));
    sp.vfold(vArt(372, 296, () => { skyShape(372, 296, ['#1c3a50', '#2f5f68', '#4a7f70'], () => starry(24, 9, 180, 290)); srand(12); for (let i = 0; i < 9; i++) { const x = -340 + i * 85, h = rnd(190, 250); cut(`M${x - 16},4 C${x - 6},${-h * .4} ${x - 8},${-h * .6} ${x - 5},${-h} L${x + 6},${-h} C${x + 8},${-h * .6} ${x + 8},${-h * .4} ${x + 18},4Z`, '#3a5a58', { f: x }); cut(blob(x, -h, 58, 30, 9, .3), i % 2 ? '#2f6b5a' : '#3a7a62', { f: x }); for (let k = -2; k < 3; k++) line(`M${x + k * 19},${-h + 16} q4,${rnd(20, 34)} -2,${rnd(44, 74)}`, '#6f9a7a', 4); } cut(box(-374, -30, 748, 36), '#2f5f50', { s: 0 }); }), -1.4, 103);
    const T6 = tram(sp, -2.3, -.2, .86); void T6;
    const scarf = sp.flap(art([-134, -44, 134, 4], () => { cut('M-128,-30 C-80,-44 -30,-18 20,-32 S100,-40 128,-28 V-4 C90,-16 40,-6 0,-8 S-90,-18 -128,-6Z', N.lemon, { in: () => { for (let i = -9; i < 10; i++) { c.fillStyle = i % 2 ? N.pink : N.sea; c.fillRect(i * 28, -60, 9, 70); } } }); for (let i = 0; i < 6; i++) line(`M${-126 + i * 1},${-26 + i * 4} l-7,1`, N.pink, 2); }), -2.25, .3, { s: .92, sway: .01 }); void scarf;
    hero(sp, 'zoya', 1.45, .35, { s: 1.32, yaw: 0 }); hero(sp, 'ruta', -.75, .75, { s: .95 }); hero(sp, 'zhora', -3.15, 1.0, { s: .88 }); hero(sp, 'gull', 3.15, -.35, { s: .7 });
    const frog = art([-40, -66, 40, 4], () => { for (const s of [-1, 1]) { cut(`M${s * 34},0 C${s * 42},-22 ${s * 26},-26 ${s * 20},-10Z`, '#2f8f62', { b: 2 }); } cut('M0,-46 C-30,-46 -34,-14 -26,0 H26 C34,-14 30,-46 0,-46Z', '#5cc488', { f: 0 }); for (const s of [-1, 1]) { cut(ell(s * 14, -48, 11), '#5cc488', { b: 2 }); cut(ell(s * 14, -49, 7.6), '#fff', { b: 1 }); eye(s * 13, -48, 4.6); } line('M-16,-24 Q0,-12 16,-24', '#1f5a42', 3); }); [[2.1, 1.35, .8], [.45, 1.15, .7], [3.05, .75, .75], [1.45, 1.75, .62]].forEach(([x, z, s]) => { const f = sp.flap(frog, x, z, { s }); f.h = .7; sp.hero(f, 'frog'); });
    [[-3.6, .3, 1.1], [3.65, 1.2, 1], [.3, -.35, 1.15], [2.65, -.7, 1.1], [-1.3, 1.75, .8], [3.0, 1.8, .8], [-3.35, 1.85, .7]].forEach(([x, z, s]) => sp.flap(shared.reed(), x, z, { s, sway: .03 })); fireflies(sp, 24, '#d8ff9a');
    // паперова фара ходить за вказівником
    const la = art([-30, -30, 30, 34], () => { cut(box(-5, 14, 10, 20, 3), N.steel, { b: 2 }); cut(ell(0, 0, 26), N.steel, { f: 0 }); cut(ell(0, 0, 20), '#fffbd8', { s: .2 }); line('M-14,-6 H14 M-16,3 H16', 'rgba(200,160,60,.4)', 2); }, { edge: 1.6, k: 4 }), F = new Sheet(la); F.mesh.material = crisp(matOf(la).clone()); Object.assign(F.mesh.material, { emissive: new THREE.Color('#fff2c0'), emissiveMap: F.mesh.material.map, emissiveIntensity: .95 }); F.mesh.castShadow = false; F.set(.15); sp.root.add(F.mesh);
    sp.ticks.push((dt, t, still) => { const on = smooth(sp.live, 0, .5); F.mesh.visible = on > 0; F.mesh.scale.setScalar(Math.max(.001, on) * .8); F.mesh.position.set(view.torch.x, view.torch.y, view.torch.z + .1); F.mesh.rotation.z = still ? 0 : Math.sin(t * 2.2) * .08; });
  },

  /* 8 ── море */
  8(sp) {
    sp.ground(groundArt(8, () => { beach('#fbe3b4', '#f3cf90', 8); cut('M-420,-262 V-96 C-300,-60 -220,-120 -100,-92 S120,-50 220,-90 S360,-110 420,-84 V-262Z', '#3fb8c4', { in: () => { for (let i = 0; i < 9; i++) waves(-400 + (i % 2) * 14, -250 + i * 18, 830, 'rgba(255,255,255,.45)', 3, 34); } }); line('M-420,-92 C-300,-56 -220,-116 -100,-88 S120,-46 220,-86 S360,-106 420,-80', '#fff', 8); track(8, 38); [[-250, 110, N.pink], [30, 160, N.sea], [270, 130, N.orange]].forEach(([x, y, q], i) => at(x, y, 1, () => cut(box(-50, -19, 100, 38, 5), q, { s: .25, in: () => { for (let k = -5; k < 6; k++) { c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(k * 20, -30, 9, 60); } } }), (i - 1) * .14)); for (const [x, y] of [[-120, 175], [150, 90], [350, 185], [-340, 60]]) star(x, y, 11, N.orange, 5, .5, x); }));
    sp.vfold(vArt(372, 296, () => { skyShape(372, 296, DAWN); cloud(-210, -190, 130, '#fff4ea'); cloud(220, -206, 120, '#fff4ea'); for (const r of [150, 112, 78]) { c.fillStyle = 'rgba(255,240,170,.28)'; c.fill(ell(0, -112, r)); } seaBand(88, '#3fb0c4', 'rgba(255,255,255,.5)'); cut(poly([[-26, -88], [26, -88], [60, 4], [-60, 4]]), 'rgba(255,230,140,.55)', { s: 0 }); yacht(-190, -60, .9, N.pink); yacht(170, -66, .75, N.lemon); yacht(-90, -74, .5, N.sea); }), -1.6, 100);
    new Actor(sp, { x: 0, y: 1.0, z: -1.2, r: .74, joy: true, float: .02, glow: .62, leap: .35 });
    // гірлянда прапорців
    sp.vfold(vArt(352, 250, () => { for (const s of [-1, 1]) { cut(box(s * 344 - 5, -236, 10, 240, 3), N.wood); cut(ell(s * 344, -238, 9), N.lemon); line(`M${s * 344},-230 Q${s * 190},-190 0,-240`, '#fff', 3); for (let i = 0; i < 10; i++) { const t = (i + .6) / 10.4, x = s * ((1 - t) ** 2 * 344 + 2 * t * (1 - t) * 190), y = -((1 - t) ** 2 * 230 + 2 * t * (1 - t) * 190 + t * t * 240); cut(poly([[x - 12, y], [x + 12, y], [x, y + 26]]), [N.pink, N.lemon, N.sea, N.orange, '#fff'][i % 5], { b: 3 }); } } }), -.95, 99);
    const T6 = tram(sp, 1.55, .12, .98, (o, dt, t, still) => { const u = still ? 0 : 1 - smooth(sp.live, .3, 2.6); o.x = u * 1.0; o.speed = u > .01 ? -.5 : 0; }); riders(sp, T6, 'zhora', -.1, .76);
    crowd(sp, [['ruta', -.55, .95, 1.02], ['crab', -1.65, .55, .84], ['zoya', -2.75, 1.15, .92, { flip: true }], ['gull', 2.95, 1.2, .72], ['gull', 1.2, 1.5, .66], ['flamingo', -2.65, -.1, .92], ['flamingo', -3.2, .15, .8, { flip: true }], ['flamingo', 2.15, 1.65, .66]]);
    sp.flap(shared.umbA(), -3.5, .75, { s: .9 }); sp.flap(shared.umbB(), 3.55, .75, { s: .9 }); sp.flap(shared.palmA(), -3.5, -.65, { s: .95 }); sp.flap(shared.palmB(), 3.6, -.5, { s: .95 });
    sp.flap(art([-44, -52, 44, 4], () => { cut('M-40,0 L-40,-24 H-30 V-32 H-20 V-24 H-8 V-44 L0,-52 L8,-44 V-24 H20 V-32 H30 V-24 H40 V0Z', '#e8b86a', { f: 0, in: () => { cut(box(-7, -16, 14, 18, [7, 7, 0, 0]), '#a8703a', { s: 0 }); } }); cut(poly([[0, -52], [0, -66], [14, -60]]), N.pink, { b: 1 }); }), -1.35, 1.65, { s: .95 }); sp.flap(art([-24, -50, 24, 4], () => { cut(ell(0, -22, 22), '#fff', { f: 0, in: () => { [N.pink, N.lemon, N.sea].forEach((q, i) => { c.fillStyle = q; c.beginPath(); c.moveTo(0, -22); c.arc(0, -22, 26, i * 2.09, i * 2.09 + 1.05); c.fill(); }); } }); }), .3, 1.65, { s: .9 });
    flyers(sp, 34, shared.drop, 1, (f, t) => { const u = (t * (.09 + f.b * .06) + f.a) % 1; f.m.position.set((f.b * 9.7 % 1 - .5) * 8, 3.7 * (1 - u), (f.a * 7.3 % 1) * 3.6 - 1.6); f.m.rotation.set(t * 3 + f.i, t * 2.2 + f.i * 2, f.i); f.m.scale.setScalar(Math.min(1, u * 10, (1 - u) * 10) * .95 + .01); }, .5); birds(sp, 5);
  },
};
const crescent2 = (x, y, r) => `M${x + r * .3},${y - r} A${r},${r} 0 1 0 ${x + r * .3},${y + r} A${r * 1.15},${r * 1.15} 0 0 1 ${x + r * .3},${y - r}Z`;
/* права половина ферми мосту — той самий малюнок, віддзеркалений */
const girdR = a => a.mir || (a.mir = { cv: (() => { const e = mk(a.cv.width, a.cv.height), g = e.getContext('2d'); g.translate(e.width, 0); g.scale(-1, 1); g.drawImage(a.cv, 0, 0); return e; })(), box: [-a.box[2], a.box[1], -a.box[0], a.box[3]] });
const paperGlow = (sp, n) => flyers(sp, n, [shared.note], 1, (f, t) => { f.m.position.set((f.a - .5) * 7, 1.4 + f.b * 1.7 + Math.sin(t * .6 + f.i) * .08, (f.b * 7.7 % 1 - .5) * 2 - .3); f.m.rotation.z = Math.sin(t + f.i) * .4; f.m.scale.setScalar(.25 + .9 * smooth(Math.sin(t * 1.5 + f.i * 1.7), -.4, 1)); }, .1);
