/* Паперова механіка. Кожен розворот знає лише два кути — своєї лівої та правої
   сторінки, — а все, що на ньому стоїть, розкладається з цих кутів:
     • V-складка: два полотна зі згином над корінцем, рахується точно;
     • коробка: стінки паралельні бісектрисі розвороту (паралелограмний механізм);
     • язичок: фігурка, що підводиться зі сторінки й догортає свої частини;
     • віяло: сонце, місяць, салюти;
     • куля з паперових часток: сам Колобок. */
'use strict';

const W = 4, HD = 2.6, T = .3;                 // ширина сторінки, пів глибини, товщина блока
const V3 = THREE.Vector3;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v, a = 0, b = 1) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const lerp = (a, b, t) => a + (b - a) * t;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const texOf = cv => {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
/* рівний край вирізки: прозорість піксельної ширини віддаємо згладжуванню MSAA */
const crisp = m => {
  m.alphaToCoverage = true;
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader
      .replace('#include <alphatest_fragment>', 'diffuseColor.a = clamp((diffuseColor.a - .42) / max(fwidth(diffuseColor.a), .0001) + .5, 0., 1.);\nif (diffuseColor.a < .02) discard;')
      .replace('#include <opaque_fragment>', 'gl_FragColor = vec4(outgoingLight, diffuseColor.a);');
  };
  return m;
};
const matOf = a => a.mat || (a.mat = crisp(new THREE.MeshStandardMaterial({
  map: texOf(a.cv), alphaTest: .42, side: THREE.DoubleSide, roughness: .94, flatShading: true,
})));
const plain = {};
const colorMat = col => plain[col] || (plain[col] = new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: .94, flatShading: true }));

const shadowed = m => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; };

/* ── аркуш зі згинами: center — згин по x=0, acc — гармошка, fold — горизонтальний перегин ── */
class Sheet {
  constructor(a, { acc = 0, fold = 0 } = {}) {
    const [x0, y0, x1, y1] = a.box;
    this.xs = acc ? Array.from({ length: acc + 1 }, (_, i) => lerp(x0, x1, i / acc)) : (x0 < 0 && x1 > 0 ? [x0, 0, x1] : [x0, x1]);
    this.mid = this.xs.reduce((b, x, i) => Math.abs(x) < Math.abs(this.xs[b]) ? i : b, 0);
    this.ys = fold ? [-y1, fold, -y0] : [-y1, -y0];
    this.fold = fold; this.acc = acc;
    const nx = this.xs.length, ny = this.ys.length, uv = [], idx = [];
    for (const y of this.ys) for (const x of this.xs) uv.push((x - x0) / (x1 - x0), (y + y1) / (y1 - y0));
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const p = j * nx + i; idx.push(p, p + 1, p + nx, p + 1, p + nx + 1, p + nx); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nx * ny * 3), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    this.g = g; this.mesh = shadowed(new THREE.Mesh(g, matOf(a)));
    this.set(0, 0);
  }
  set(bend, over = 0) {
    if (Math.abs(bend - this.b) < 1e-4 && Math.abs(over - this.o) < 1e-4) return;
    this.b = bend; this.o = over;
    const { xs, ys, mid } = this, pos = this.g.attributes.position, cb = Math.cos(bend), sb = Math.sin(bend), X = [], Z = [];
    X[mid] = xs[mid] * cb; Z[mid] = 0;
    for (let i = mid + 1, s = -1; i < xs.length; i++) { const d = xs[i] - xs[i - 1]; X[i] = X[i - 1] + d * cb; Z[i] = Z[i - 1] + s * d * sb; if (this.acc) s = -s; }
    for (let i = mid - 1, s = -1; i >= 0; i--) { const d = xs[i + 1] - xs[i]; X[i] = X[i + 1] - d * cb; Z[i] = Z[i + 1] + s * d * sb; if (this.acc) s = -s; }
    let n = 0;
    for (const y of ys) {
      const d = this.fold && y > this.fold ? y - this.fold : 0, yy = d ? this.fold + d * Math.cos(over) : y, zz = d ? d * Math.sin(over) : 0;
      for (let i = 0; i < xs.length; i++) pos.setXYZ(n++, X[i], yy, Z[i] + zz);
    }
    pos.needsUpdate = true;
  }
}

/* пружинка: папір трохи перелітає й погойдується */
class Spring {
  constructor(k = 95, d = 9.5) { this.x = 0; this.v = 0; this.k = k; this.d = d; }
  step(to, dt) {
    if (calm.matches) { this.x = to; this.v = 0; return to; }
    for (let i = 0; i < 2; i++) { const h = dt / 2; this.v += ((to - this.x) * this.k - this.v * this.d) * h; this.x += this.v * h; }
    return this.x;
  }
}

class Spread {
  constructor(k) {
    this.k = k; this.root = new THREE.Group(); this.root.visible = false;
    this.pageL = new THREE.Group(); this.pageR = new THREE.Group();   // тверді сторінки
    this.halfL = new THREE.Group(); this.halfR = new THREE.Group();   // паралелограмні половини
    for (const g of [this.pageL, this.pageR, this.halfL, this.halfR]) { g.matrixAutoUpdate = false; this.root.add(g); }
    this.vs = []; this.flaps = []; this.fans = []; this.ticks = []; this.heroes = []; this.ball = null; this.o = 0; this.live = 0;
  }
  page(x) { return x < 0 ? this.pageL : this.pageR; }
  half(x) { return x < 0 ? this.halfL : this.halfR; }

  ground(a) {
    for (const s of [-1, 1]) {
      const g = new THREE.PlaneGeometry(W, HD * 2); g.rotateX(-Math.PI / 2); g.translate(s * W / 2, .012, 0);
      const uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setX(i, uv.getX(i) * .5 + (s > 0 ? .5 : 0));
      const m = new THREE.Mesh(g, matOf(a)); m.receiveShadow = true; m.material.side = THREE.FrontSide; this.page(s).add(m);
    }
    return this;
  }
  /* V-складка: вершина на корінці в точці z, лінії клею під кутом deg до корінця */
  vfold(a, z, deg = 105) {
    const g = new THREE.BufferGeometry(), [x0, y0, x1, y1] = a.box, u = -x0 / (x1 - x0);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, u, 0, 1, 0, 0, 1, u, 1, 1, 1], 2));
    g.setIndex([0, 1, 3, 1, 4, 3, 1, 2, 4, 2, 5, 4]);
    const m = shadowed(new THREE.Mesh(g, matOf(a))); this.root.add(m);
    this.vs.push({ g, z, a: deg * Math.PI / 180, wl: -x0, wr: x1, h: -y0, b: -y1 }); return this;
  }
  /* площина коробки: точка малюнка (x,y) у сотих, y вгору → простір f(x,y); розрізається по корінцю */
  panel(a, f, side = 0, mat) {
    const [x0, y0, x1, y1] = a.box;
    for (const s of side ? [side] : [-1, 1]) {
      const l = side ? x0 : s < 0 ? x0 : Math.max(x0, 0), r = side ? x1 : s < 0 ? Math.min(x1, 0) : x1;
      if (r <= l) continue;
      const g = new THREE.BufferGeometry(), p = [], uv = [];
      for (const [x, y] of [[l, y1], [r, y1], [l, y0], [r, y0]]) { p.push(...f(x * 100, -y * 100)); uv.push((x - x0) / (x1 - x0), (y1 - y) / (y1 - y0)); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex([0, 1, 2, 1, 3, 2]);
      this.half(s).add(shadowed(new THREE.Mesh(g, mat || matOf(a))));
    }
    return this;
  }
  facet(side, pts, col) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
    g.setIndex(pts.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]);
    this.half(side).add(shadowed(new THREE.Mesh(g, colorMat(col)))); return this;
  }
  /* язичок: стоїть на сторінці в (x,z) */
  flap(a, x, z, o = {}) {
    const s = o.s || 1, g = new THREE.Group(), tilt = new THREE.Group();
    g.position.set(x, .014, z); g.rotation.y = o.yaw || 0; g.scale.setScalar(s); g.add(tilt); this.page(x).add(g);
    const f = { g, tilt, sheet: null, parts: [], bend: o.bend ?? .2, over: o.over || 0, s: new Spring(), delay: o.delay ?? this.flaps.length * .022 % .16, sway: o.sway ?? .014, ph: x * 2.1 + z, exc: 0, y: 0, h: 1 };
    if (a) { f.sheet = new Sheet(a, o); tilt.add(f.sheet.mesh); f.h = -a.box[1] * s; }
    f.dir = (o.h || f.h) > z + HD ? 1 : -1;
    this.flaps.push(f); return f;
  }
  /* рухома частина язичка: шарнір у (px,py) сотих, глибина pz */
  part(f, a, px, py, pz, o = {}) {
    const g = new THREE.Group(), sh = new Sheet(a, o); g.position.set(px / 100, py / 100, 0); g.add(sh.mesh); f.tilt.add(g);
    const p = { g, sh, pz, rest: o.rest || 0, hinge: o.hinge || 'x', bend: o.bend ?? .2, s: new Spring(o.k || 70, o.d || 7.5), at: o.at ?? .7, sway: o.sway || 0, ph: f.parts.length * 1.7, wave: o.wave || 0, spin: o.spin || 0, tuck: o.tuck ?? 0, add: 0 };
    f.parts.push(p); return p;
  }
  fan(x, y, z, r, cols, o = {}) {
    const n = o.n || 18, g = new THREE.BufferGeometry(), nv = n * 2;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 9), 3));
    const col = [], cc = cols.map(v => new THREE.Color(v)); for (let i = 0; i < nv; i++) { const q = cc[(o.stripe ? i >> 1 : i) % cc.length]; for (let j = 0; j < 3; j++) col.push(q.r, q.g, q.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = shadowed(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true, roughness: .9, emissive: o.glow || 0, emissiveIntensity: o.gi ?? .35 })));
    const h = new THREE.Group(); h.position.set(x, y, z); h.add(m); this.half(x).add(h);
    let face = null; if (o.face) { face = new Sheet(o.face); face.mesh.material = Object.assign(crisp(matOf(o.face).clone()), { emissive: new THREE.Color('#fff'), emissiveMap: matOf(o.face).map, emissiveIntensity: .38 }); face.mesh.position.z = r * .14; h.add(face.mesh); }
    const f = { g, h, r, nv, face, s: new Spring(60, 6.5), at: o.at ?? .75, spin: o.spin || 0, inner: o.inner || 0, tooth: o.tooth ?? .1, last: -1, pulse: o.pulse || 0, ph: x }; this.fans.push(f); return f;
  }
  hero(f, name) { f.tilt.traverse(m => { if (m.isMesh) m.userData.hero = f; }); f.name = name; this.heroes.push(f); return f; }

  pose(aL, aR) {
    this.aL = aL; this.aR = aR;
    const th = aL - aR, o = this.o = clamp(th / Math.PI), mid = (aL + aR) / 2, h = (Math.PI - th) / 2;
    const cl = Math.cos(aL), sl = Math.sin(aL), cr = Math.cos(aR), sr = Math.sin(aR), bx = Math.cos(mid), by = Math.sin(mid);
    const put = (g, x, y, a, b) => { g.matrix.set(x, a, 0, 0, y, b, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); g.matrixWorldNeedsUpdate = true; };
    put(this.pageR, cr, sr, -sr, cr); put(this.pageL, -cl, -sl, sl, -cl);
    put(this.halfR, cr, sr, bx, by); put(this.halfL, -cl, -sl, bx, by);
    this.dir = { cl, sl, cr, sr, bx, by };
    for (const v of this.vs) {
      const A = Math.sin(v.a) * Math.sin(h), B = Math.cos(v.a), f = Math.atan2(A, B) + (B < 0 ? -1 : 1) * Math.PI / 2;
      const cy = Math.sin(f), cz = Math.cos(f), sa = Math.sin(v.a), p = v.g.attributes.position;
      const L = [sa * cl * v.wl, sa * sl * v.wl, B * v.wl], R = [sa * cr * v.wr, sa * sr * v.wr, B * v.wr];
      [[L, v.b], [null, v.b], [R, v.b], [L, v.h], [null, v.h], [R, v.h]].forEach(([e, y], i) => p.setXYZ(i, (e ? e[0] : 0) + bx * cy * y, (e ? e[1] : 0) + by * cy * y + .01, v.z + (e ? e[2] : 0) + cz * y));
      p.needsUpdate = true;
    }
  }
  /* світове положення точки сцени (x,y,z) при поточному розкритті */
  spot(x, y, z, out) { const d = this.dir, l = x < 0, X = Math.abs(x); return out.set((l ? d.cl : d.cr) * X + d.bx * y, (l ? d.sl : d.sr) * X + d.by * y, z); }

  step(dt, t, still) {
    const o = this.o, cap = o > .96 ? 9 : smooth(o, 0, .72);
    this.live = o > .985 ? this.live + dt : 0;
    let pops = 0;
    for (const f of this.flaps) {
      const was = f.s.x, s = Math.min(f.s.step(smooth(o, .34 + f.delay, .8 + f.delay), dt), cap);
      if (was < .55 && f.s.x >= .55) pops++;
      f.exc = Math.max(0, f.exc - dt * .55);
      const e = smooth(f.exc, 0, .5), hop = e * Math.abs(Math.sin(t * 8.5));
      f.tilt.rotation.x = f.dir * (1 - s) * Math.PI / 2 + (still ? 0 : Math.sin(t * 1.3 + f.ph) * f.sway * s);
      const jam = view.rock * clamp(s);
      f.tilt.position.y = hop * .26 + f.y + (f.name ? jam * Math.abs(Math.sin(view.beats * Math.PI)) * .08 : 0); f.tilt.rotation.z = jam * Math.sin(view.beats * Math.PI + f.ph) * .045;
      if (f.sheet) f.sheet.set(f.bend * clamp(s, 0, 1.3), f.over ? f.over * (1 - smooth(s, .45, 1)) : 0);
      for (const p of f.parts) {
        const q = Math.min(p.s.step(smooth(o, p.at, Math.min(1, p.at + .28)), dt), cap), w = still ? 0 : Math.sin(t * 1.9 + p.ph) * p.sway;
        p.g.position.z = p.pz * clamp(q, 0, 1.2); p.sh.set(p.bend * clamp(q, 0, 1.3));
        if (p.hinge === 'x') { p.g.rotation.x = (1 - q) * 2.95 + (p === f.head ? jam * view.pulse * .5 : 0); p.g.rotation.z = p.rest + w + p.add; }
        else p.g.rotation.z = lerp(p.tuck, p.rest, q) + w + p.add + p.wave * e * (1.5 + .5 * Math.sin(t * 17));
        if (p.spin && !still) p.rest += p.spin * dt * (1 + e * 9);
      }
    }
    for (const f of this.fans) {
      const s = clamp(f.s.step(smooth(o, f.at, 1), dt), 0, 1.06); if (f.spin && !still) f.h.rotation.z += f.spin * dt;
      let q = Math.min(s, 1); if (f.pulse && !still && s > .9) q *= .62 + .38 * smooth(Math.sin(t * f.pulse + f.ph) * .5 + .5, .05, .55);
      if (Math.abs(q - f.last) > 1e-4) {
        f.last = q; f.h.visible = q > .02; const p = f.g.attributes.position, z = f.r * .13, R = f.r * lerp(.8, 1, q); let n = 0;
        const pt = i => { const a = Math.PI / 2 + (i / f.nv - .5) * TAU * q, up = i % 2, r = R * (up ? 1 : 1 - f.tooth); return [Math.cos(a) * r, Math.sin(a) * r, up ? z : -z * .2]; };
        for (let i = 0; i < f.nv; i++) { p.setXYZ(n++, 0, 0, z * .4); p.setXYZ(n++, ...pt(i)); p.setXYZ(n++, ...pt(i + 1)); }
        p.needsUpdate = true; if (f.face) f.face.mesh.scale.setScalar(Math.max(.001, smooth(q, .6, 1)));
      }
    }
    for (const fn of this.ticks) fn(dt, t, still);
    if (this.ball) this.ball.step(dt, t, still);
    return pops;
  }
}

/* ══ КОЛОБОК ══ куля з паперових часток: складена — плаский півдиск, розкрита — кругла ══ */
let skins = null;
class Kolobok {
  constructor(r = .42) {
    if (!skins) { skins = {}; for (const m of ['open', 'blink', 'sing', 'joy']) skins[m] = texOf(kolobokSkin(m)); }
    this.nu = 26; this.nv = 15; this.r = r;
    const g = new THREE.BufferGeometry(), uv = [], idx = [], { nu, nv } = this;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) uv.push(i / nu, 1 - j / nv);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = j * (nu + 1) + i; idx.push(p, p + nu + 1, p + 1, p + 1, p + nu + 1, p + nu + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((nu + 1) * (nv + 1) * 3), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    this.g = g; this.mat = new THREE.MeshStandardMaterial({ map: skins.open, side: THREE.DoubleSide, roughness: .82, flatShading: true, emissive: '#b0561a', emissiveIntensity: .1 });
    this.mesh = shadowed(new THREE.Mesh(g, this.mat)); this.look = new THREE.Group(); this.roll = new THREE.Group(); this.root = new THREE.Group();
    const core = new THREE.CircleGeometry(r * .93, 20, -Math.PI / 2, Math.PI); core.rotateY(-Math.PI / 2);   // плаский півдиск, яким куля лежить складена
    this.look.add(this.mesh, shadowed(new THREE.Mesh(core, colorMat('#e9a03a')))); this.roll.add(this.look); this.root.add(this.roll); this.mesh.userData.ball = this;
    this.f = -1; this.mood = 'open'; this.hop = 0; this.sing = 0; this.blink = 2; this.yaw = this.pitch = 0; this.fanS = new Spring(80, 9); this.shape(1);
  }
  shape(f) {
    if (Math.abs(f - this.f) < 1e-4) return; this.f = f;
    const p = this.g.attributes.position, { nu, nv, r } = this; let n = 0;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = (i / nu - .5) * TAU * f, b = j / nv * Math.PI, back = smooth(Math.abs(i / nu - .5), .16, .24), q = r * (1 - (i % 2 ? .05 : 0) * back) * (1 + .012 * Math.sin(b * 2));
      p.setXYZ(n++, Math.sin(b) * Math.sin(a) * q, Math.cos(b) * q * .97, Math.sin(b) * Math.cos(a) * q);
    }
    p.needsUpdate = true;
  }
  face(m) { if (this.mood !== m) { this.mood = m; this.mat.map = skins[m]; } }
}

/* паперова електрогітара — дістається лише на час пісні */
let axe = null;
const axeArt = () => axe || (axe = art([-52, -40, 92, 40], () => {
  cut(box(16, -4.5, 56, 9, 1), '#5d3823', { b: 3, in: () => { for (let x = 24; x < 72; x += 7) { c.fillStyle = '#f0dca0'; c.fillRect(x, -5, 1.3, 10); } } });
  cut('M70,-6 L90,-12 L88,9 L70,6Z', INK, { b: 3 }); c.fillStyle = C.yellow; [76, 82].forEach(x => { c.beginPath(); c.arc(x, -9, 2, 0, TAU); c.arc(x, 7, 2, 0, TAU); c.fill(); });
  cut('M-46,2 C-50,-26 -26,-32 -10,-22 C2,-16 14,-30 30,-35 C28,-22 20,-14 20,-6 L20,6 C20,14 28,22 28,34 C12,30 2,17 -10,23 C-28,33 -44,24 -46,2Z', C.red, { b: 4 });
  cut('M-14,-14 C0,-10 10,-16 18,-22 L16,20 C6,14 -2,12 -14,16Z', '#fffdf6', { s: .2, b: 2 }); flower(-29, -1, 11, C.yellow, '#fff3dc', C.wine, 8);
  for (const x of [-6, 5]) cut(box(x, -7, 5, 14, 1), INK, { s: 0 });
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .7; for (const y of [-2.7, -.9, .9, 2.7]) { c.beginPath(); c.moveTo(-14, y); c.lineTo(74, y); c.stroke(); }
}, { edge: 2.4, k: 3 }));

/* Колобок на розвороті */
class Actor extends Kolobok {
  constructor(sp, o) { super(o.r || .42); this.sp = sp; this.p = o; this.x = o.from ? o.from[0] : o.x; this.t = 0; this.ang = 0; this.joy = 0; sp.root.add(this.root); sp.ball = this; this.hold = 0;
    if (STORY[sp.k].song) { this.axe = new Sheet(axeArt()); this.axe.set(.12); this.axe.mesh.position.set(-.04, -this.r * .73, this.r * 1.06); this.axe.mesh.scale.setScalar(.001); this.axeS = new Spring(120, 9); this.root.add(this.axe.mesh); }
  }
  step(dt, t, still) {
    const { sp, p, r } = this, o = sp.o, f = clamp(this.fanS.step(smooth(o, .78, .98), dt), .004, 1);
    this.shape(f);
    if (o < .97) { this.t = 0; } else this.t += dt * (calm.matches ? 9 : 1);
    const start = p.from || [p.x, p.z], go = smooth(this.t, .35, p.jump ? 1.7 : 2), px = this.x;
    let x = lerp(start[0], p.x, go), z = lerp(start[1], p.z, go), y = p.y || 0;
    if (p.from) y = p.y ? lerp(0, p.y, smooth(this.t, .9, 1.7)) + Math.sin(clamp((this.t - .9) / .9) * Math.PI) * .7 : Math.abs(Math.sin(go * Math.PI * 3)) * .3 * (1 - go);
    if (p.road && !still) { const u = Math.max(0, this.t - 2) * .55; x = p.x + Math.sin(u) * p.road; z = p.z + Math.sin(u * 2) * .22; y = Math.abs(Math.sin(u * 5)) * .07; }
    this.x = x; if (p.from || p.road) this.ang -= (x - px) / r;
    if (!p.road && go >= 1) this.ang = lerp(this.ang, Math.round(this.ang / TAU) * TAU, 1 - Math.exp(-dt * 7));
    this.hop = Math.max(0, this.hop - dt); this.joy = Math.max(0, this.joy - dt);
    const hh = this.hop > 0 ? Math.sin((1 - this.hop / .62) * Math.PI) : 0, beat = this.beat ? Math.max(0, this.beat -= dt * 3.2) : 0;
    y += hh * (p.leap || .75) + Math.sin(beat * Math.PI) * .13 + (p.bounce && !still ? Math.abs(Math.sin(t * 3.4)) * .16 : 0);
    sp.spot(x, y + r * (.35 + .65 * f), z, this.root.position);
    this.root.rotation.z = (x < 0 ? sp.aL - Math.PI : sp.aR) + (1 - f) * Math.PI / 2;
    this.roll.rotation.z = this.ang;
    const sq = 1 + (still ? 0 : Math.sin(t * 2.6) * .012) + hh * .08 - (hh === 0 && beat > .8 ? .07 : 0); this.roll.scale.set(2 - sq, sq, 2 - sq);
    const k = 1 - Math.exp(-dt * 5); this.yaw += (view.px * .55 + (p.yaw || 0) - this.yaw) * k; this.pitch += (view.py * .28 - .3 - this.pitch) * k;
    this.hold = Math.max(0, this.hold - dt);
    this.look.rotation.set((this.pitch + view.rock * (view.pulse * .4 - .3)) * f, this.yaw * f, view.rock * Math.sin(view.beats * Math.PI) * .12);
    if (this.axe) { const q = this.axeS.step(view.rock > .5 && f > .9 ? 1 : 0, dt), m = this.axe.mesh; m.visible = q > .01; m.scale.setScalar(Math.max(.001, q) * r / .46 * .86); m.rotation.z = .42 + (1 - q) * 2.4 + Math.sin(view.beats * TAU) * .09 * view.rock; }
    this.blink -= dt; if (this.blink < -.13) this.blink = rndLive(1.8, 5);
    this.face(this.hold > 0 ? 'sing' : this.joy > 0 || p.joy ? 'joy' : this.blink < 0 ? 'blink' : 'open');
  }
  jump() { if (this.hop <= 0) this.hop = .62; this.joy = 1.3; }
}
const rndLive = (a, b) => a + Math.random() * (b - a);
const view = { px: 0, py: 0, rock: 0, beats: 0, pulse: 0 };   // куди дивиться читач і чи грає рок
