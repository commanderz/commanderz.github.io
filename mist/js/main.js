/* Книжка як предмет, камера, світло, гортання, пісенька, підписи. */
'use strict';

const $ = id => document.getElementById(id);
const LAST = STORY.length - 1;
const lamp = { flick: 1 };

function boot() {
  const stage = $('stage'), canvas = $('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.debug.checkShaderErrors = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 1, 140);
  scene.background = new THREE.Color(); scene.fog = new THREE.Fog('#000', 20, 50);

  /* ── світло ── */
  const key = new THREE.DirectionalLight('#fff', 2.6), hemi = new THREE.HemisphereLight('#fff', '#888', 1.5), glowL = new THREE.PointLight('#fa0', 0, 9, 1.6);
  key.position.set(-4.2, 8, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 3.2; key.shadow.bias = -.0006; key.shadow.normalBias = .018;
  Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 5.5, bottom: -5, near: 2, far: 24 }); scene.add(key, hemi, glowL);

  /* ── стіл і зоряна скатертина ── */
  const table = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ roughness: 1 })); table.rotation.x = -Math.PI / 2; table.position.y = -T - .085; table.receiveShadow = true; scene.add(table);
  const towel = new THREE.Mesh(new THREE.PlaneGeometry(17, 5), matOf(art([-850, -250, 850, 250], () => { // морська карта з позначками
    c.fillStyle = '#e9e0c4'; c.fillRect(-850, -250, 1700, 500); srand(8);
    c.strokeStyle = 'rgba(40,90,120,.22)'; c.lineWidth = 1.4; for (let i = -17; i < 18; i++) { c.beginPath(); c.moveTo(i * 50, -250); c.lineTo(i * 50, 250); c.stroke(); } for (let i = -5; i < 6; i++) { c.beginPath(); c.moveTo(-850, i * 50); c.lineTo(850, i * 50); c.stroke(); }
    for (const s of [-1, 1]) {
      cut(blob(s * 770, s * -120, 130, 84, 11, .16), '#d3b981', { s: .2 }); cut(blob(s * 520, s * 170, 90, 50, 9, .16), '#d3b981', { s: .2 }); for (const r of [1.25, 1.5]) line(blob(s * 770, s * -120, 130 * r, 84 * r, 11, .12), 'rgba(40,90,120,.35)', 2);
      c.setLineDash([16, 12]); line(`M${s * 420},${s * 40} C${s * 520},${s * -80} ${s * 620},${s * 90} ${s * 830},${s * 70}`, N.red, 5); c.setLineDash([]); line(`M${s * 640},${s * 24} l22,22 m0,-22 l-22,22`, N.red, 7);
      line(ell(s * 480, s * -150, 52), N.deep, 3); for (let i = 0; i < 8; i++) petal(s * 480, s * -150, i % 2 ? 34 : 62, 8, i * Math.PI / 4, i % 2 ? N.sea : N.deep); paw(s * 700, s * 180, 26, 'rgba(120,70,30,.4)', .4); paw(s * 760, s * 150, 26, 'rgba(120,70,30,.4)', .5);
    }
    line('M-850,-238 H850 M-850,238 H850', N.deep, 5);
  }, { edge: 0, k: 1.2 }))); towel.rotation.x = -Math.PI / 2; towel.position.y = -T - .075; towel.receiveShadow = true; scene.add(towel);

  /* ── книжковий блок і палітурка ── */
  const bookRed = '#16406a', board = new THREE.MeshStandardMaterial({ color: bookRed, roughness: .8 });
  const edgeTex = (() => { const cv = mk(64, 128), g = cv.getContext('2d'); g.fillStyle = '#fdf3dd'; g.fillRect(0, 0, 64, 128); for (let y = 2; y < 128; y += 14) { g.fillStyle = 'rgba(120,70,40,.34)'; g.fillRect(0, y, 64, 2.4); g.fillStyle = '#fffdf6'; g.fillRect(0, y + 3, 64, 4); } return texOf(cv); })();
  const pages = new THREE.MeshStandardMaterial({ map: edgeTex, roughness: 1 });
  const slab = side => {
    const g = new THREE.Group(), b = shadowed(new THREE.Mesh(new THREE.BoxGeometry(W, T - .01, HD * 2), pages)), cv = shadowed(new THREE.Mesh(new THREE.BoxGeometry(W + .12, .06, HD * 2 + .24), board));
    b.position.set(side * W / 2, -T / 2 - .005, 0); cv.position.set(side * (W / 2 + .06), -T - .03, 0); g.add(b, cv); return g;
  };
  scene.add(slab(1)); const coverG = new THREE.Group(); coverG.matrixAutoUpdate = false; coverG.add(slab(-1)); scene.add(coverG);
  const spineG = new THREE.PlaneGeometry(1, 1, 1, 10), spine = shadowed(new THREE.Mesh(spineG, new THREE.MeshStandardMaterial({ color: '#0e2c4c', roughness: .8, side: THREE.DoubleSide }))); scene.add(spine);

  /* ── обкладинка ── */
  const coverArt = art([-206, -272, 206, 272], () => {
    const g = c.createLinearGradient(0, -270, 0, 180); g.addColorStop(0, '#0e2c50'); g.addColorStop(.55, '#1f6f98'); g.addColorStop(1, '#ffcf3f'); c.fillStyle = g; c.fillRect(-206, -272, 412, 544);
    for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(255,207,63,.1)'; c.beginPath(); c.moveTo(0, 40); c.arc(0, 40, 420, i / 18 * TAU, (i + 1) / 18 * TAU); c.fill(); }
    // міст за котом
    line('M-206,120 H206', '#2f4258', 13); truss(-206, 98, 412, 20, '#40566e', N.yellow); for (const x of [-176, -112, 112, 176]) cut(box(x - 9, 124, 18, 70), '#40566e', { f: x }); line('M-150,100 C-90,-10 90,-10 150,100', '#2f4258', 11);
    // вуха під об'ємною мордою
    for (const s of [-1, 1]) { cut(poly([[s * 104, -8], [s * 96, -98], [s * 26, -60]]), N.fur, { b: 6 }); c.fillStyle = '#f2a3a0'; c.fill(poly([[s * 88, -22], [s * 84, -76], [s * 44, -52]])); } cut(ell(0, 40, 110), N.ink); line(ell(0, 40, 110), N.yellow, 4);
    cut('M-206,176 C-150,156 -100,196 -50,176 S50,156 100,178 S170,192 206,170 V272 H-206Z', '#17587c', { in: () => { for (let i = 0; i < 6; i++) waves(-206 + (i % 2) * 12, 196 + i * 14, 430, 'rgba(255,255,255,.28)', 2.6, 32); } }); stamp(parts('boat').body, -18, 226, 1.3, -.05);
    line(box(-192, -258, 384, 516, 6), N.yellow, 3.4);
    c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [t, y, z] of [['КОТИ', -214, 60], ['ПРОТИ ЗАЛІЗНОГО', -164, 27], ['МОСТУ', -124, 41]]) { c.font = `800 ${z}px Unbounded, sans-serif`; c.fillStyle = N.ink; c.fillText(t, 3, y + 4); c.fillStyle = z === 27 ? '#fff' : N.yellow; c.fillText(t, 0, y); }
  }, { edge: 0, k: 2.6 });
  const face = new THREE.Group(); face.position.set(-(W / 2 + .06), -T - .062, 0); face.rotation.set(Math.PI / 2, Math.PI, 0, 'YXZ'); coverG.add(face);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(W + .12, HD * 2 + .24), matOf(coverArt)); plate.receiveShadow = true; face.add(plate);
  const bun = new Ball(.94, .32, 'cat'); bun.root.position.set(0, -.4, .02); face.add(bun.root); const bunS = new Spring(60, 7); bunS.x = 1; const lampC = new THREE.Color();

  /* ── розвороти ── */
  const spreads = []; for (let k = 1; k <= LAST; k++) { const s = new Spread(k); spreads[k] = s; scene.add(s.root); }
  const leaf = shadowed(new THREE.Mesh(new THREE.BoxGeometry(W, .018, HD * 2), new THREE.MeshStandardMaterial({ color: '#fff6e4', roughness: 1 }))); leaf.geometry.translate(W / 2, 0, 0); scene.add(leaf);
  /* підготовка розвороту: малюнки → текстури порціями → один прихований кадр, щоб шейдери були готові до гортання */
  function* prepare(s) {
    s.done = true; SCENES[s.k](s); s.pose(Math.PI, 0); yield;
    const maps = new Set(); s.root.traverse(m => { if (m.material?.map) maps.add(m.material.map); });
    let n = 0; for (const m of maps) { renderer.initTexture(m); if (++n % 3 === 0) yield; }
    yield;
    const on = spreads.filter(q => q.root.visible); for (const q of on) q.root.visible = false;
    s.root.visible = true; s.live = 2; s.step(.03, 0, true); s.live = 0; renderer.render(scene, camera);
    s.root.visible = false; for (const q of on) q.root.visible = true; renderer.render(scene, camera); s.warm = true;
  }
  const build = k => { const s = spreads[k]; if (!s || s.warm) return; s.job ||= prepare(s); while (!s.job.next().done); };

  /* ── стан книжки: p=0 закрита, p=k розкрита на k-му розвороті ── */
  let p = 0, target = 0, tween = null, drag = null, shown = -1, W_ = 1, H_ = 1, panelH = 0, popN = 0, still = calm.matches;
  calm.addEventListener('change', () => { still = calm.matches; });
  const near = x => Math.abs(x - Math.round(x)) < 1e-4;
  function go(n, { fast } = {}) {
    n = clamp(Math.round(n), 0, LAST); if (n === target && !drag && (tween || near(p))) return;
    const d = Math.abs(n - p); stopSong(); Sound.page();
    for (let i = Math.min(Math.floor(p), n); i <= Math.max(Math.ceil(p), n); i++) build(i);
    tween = { a: p, b: n, t: 0, dur: fast || still ? .35 : d > 1.2 ? .9 + d * .42 : 1.15 + .85 * Math.min(1, d), many: d > 1.2 }; target = n; caption(n);
  }
  const ease = (t, many) => many ? smooth(t) : (t => 1 - (1 - t) ** 2.4)(Math.pow(t, 1.65));

  function caption(n) {
    if (n === shown) return; shown = n; const s = STORY[n], txt = $('text');
    document.body.dataset.cover = n === 0 ? '1' : '';
    $('heading').textContent = s.title;
    const prose = document.createElement('div'); prose.className = 'prose';
    for (const q of n ? s.text : [BOOK.blurb]) { const e = document.createElement('p'); e.textContent = q; prose.append(e); }
    if (s.fact) { // перевірена довідка під казкою
      const d = document.createElement('details'), h = document.createElement('summary'), t = document.createElement('p'), l = document.createElement('p'); d.className = 'fact'; d.id = 'fact'; h.textContent = BOOK.fact; t.textContent = s.fact.text; l.className = 'src'; l.append('Джерела: ');
      s.fact.src.forEach(([name, url], i) => { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = name; l.append(i ? ', ' : '', a); }); d.append(h, t, l); d.ontoggle = () => { if (d.open) d.scrollIntoView({ block: 'nearest' }); }; prose.append(d);
    }
    const kids = [prose];
    if (s.song) {
      const b = document.createElement('button'); b.className = 'song'; b.id = 'song'; b.type = 'button'; b.setAttribute('aria-label', 'Послухати пісеньку');
      s.song.forEach(q => { const e = document.createElement('span'); e.textContent = q; b.append(e); });
      const h = document.createElement('em'); h.textContent = label(n); b.append(h); b.onclick = sing; kids.push(b);
    }
    txt.replaceChildren(...kids); txt.classList.remove('in'); void txt.offsetWidth; txt.classList.add('in'); txt.scrollTop = 0; txt.classList.toggle('duo', !!s.song);
    $('prev').disabled = n === 0; $('next').setAttribute('aria-label', n === LAST ? 'Спочатку' : 'Наступна сторінка'); $('next').classList.toggle('again', n === LAST);
    [...$('beads').children].forEach((b, i) => { b.classList.toggle('now', i === n); b.classList.toggle('was', i < n); i === n ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
    try { history.replaceState(null, '', n ? '#storinka-' + n : '#obkladynka'); } catch { /* рамка може не дозволити */ }
    requestAnimationFrame(size);
  }

  /* ── пісенька ── */
  let song = null;
  const label = k => BOOK.sing[STORY[k]?.style] || '';
  const songUI = (cls, text) => { const b = $('song'); if (!b) return; b.classList.toggle('on', cls === 'on'); b.querySelector('em').textContent = text; };
  function stopSong() { if (!song) return; song.audio?.stop(); song = null; songUI('', label(shown)); document.querySelectorAll('.song .lit').forEach(e => e.classList.remove('lit')); }
  async function sing() {
    if (song) { stopSong(); return; } const k = target, { song: lines, style } = STORY[k], sp = spreads[k], who = sp?.singer; if (!lines || !who || !$('song')) return;
    Sound.wake(); const me = song = { who, style, plan: Tunes.plan(lines, style), clock: 0, note: 0, shout: 0, line: -1, live: false }; songUI('on', BOOK.tune);
    const done = Sound.on ? await Tunes.prepare(k, lines, style) : null; if (song !== me) return;
    me.audio = done && Sound.play(done.buf); me.live = true; songUI('on', BOOK.stop);
  }
  /* хід пісні: рахуємо за годинником звуку, щоб рот, рядки й світло не розходилися з музикою */
  function jam(dt) {
    const on = song?.live; view.rock += ((on && !still ? 1 : 0) - view.rock) * (1 - Math.exp(-dt * 5));
    if (!on) { view.pulse *= Math.exp(-dt * 6); return; }
    const s = song, { plan, who } = s, t = s.audio ? Math.max(0, s.audio.now()) : (s.clock += dt);
    jam.style = s.style; view.beats = t / plan.beat; view.pulse = t < plan.end ? (1 - view.beats % 1) ** 2 : 0;
    while (s.note < plan.notes.length && plan.notes[s.note].t <= t) {
      const n = plan.notes[s.note++]; who.beat = 1; who.hold = Math.max(.11, n.len - .07); if (s.note % 2) note(who);
      if (n.line !== s.line) { s.line = n.line; document.querySelectorAll('.song span').forEach((e, i) => e.classList.toggle('lit', i === s.line)); }
    }
    if (s.shout < plan.shouts.length && plan.shouts[s.shout] <= t) { s.shout++; if (who.f) talk(BOOK.shout[s.style], who.f.tilt, who.f.h + .12, .8); }
    if (t >= plan.total) { stopSong(); who.jump(); }
  }
  /* паперові нотки над співаком */
  const noteArt = art([-14, -34, 18, 6], () => { cut('M-2,-2 L-2,-31 L15,-26 L15,-18 L3,-22 L3,0Z', C.red, { s: 0 }); cut(ell(-4, -1, 7, 5.4, -.3), C.red, { s: 0, f: -4 }); }, { edge: 1.5, k: 3 }), notes = [];
  for (let i = 0; i < 9; i++) { const s = new Sheet(noteArt); s.set(.2); s.mesh.visible = false; s.life = 0; scene.add(s.mesh); notes.push(s); }
  let nn = 0; const note = who => { const s = notes[nn++ % notes.length]; s.life = 1; who.at(s.mesh.position); s.vx = rndLive(-.6, .6); };

  /* ── дотик до героїв ── */
  const bubble = $('bubble'); let bub = null; const v = new V3();
  function talk(text, obj, h, t = 2.6) { if (!text) return; bubble.textContent = text; bubble.classList.remove('on'); void bubble.offsetWidth; bubble.classList.add('on'); bub = { obj, h, t }; }
  function poke(f) { f.exc = 1; Sound.voice(f.name); f.onTap?.(); talk(STORY[target].say?.[f.name], f.tilt, f.h + .12); }
  function pokeBall(b) { b.jump(); b.p?.onTap?.(); Sound.voice('ball'); talk(STORY[target].say?.ball, b.root, b.r + .12); }
  const ray = new THREE.Raycaster(), m2 = new THREE.Vector2();
  function hit(e) {
    const r = canvas.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(m2, camera);
    if (target === 0) return ray.intersectObjects([plate, bun.mesh], false)[0] ? { cover: 1 } : null;
    const list = []; const sp = spreads[target]; if (!sp.root.visible) return null; sp.root.traverse(q => { if (q.isMesh && (q.userData.hero || q.userData.ball)) list.push(q); });
    const ball = ray.intersectObjects(list.filter(q => q.userData.ball), false)[0], h = ray.intersectObjects(list, false)[0]; if (ball && ball.distance < (h?.distance ?? 1e9) + .9) return ball.object.userData; return h ? h.object.userData : null;
  }
  const bookPx = () => W_ * .5;
  canvas.addEventListener('pointerdown', e => { if (e.button) return; if (MOOD[target].torch) point(e); Sound.wake(); drag = { x: e.clientX, y: e.clientY, x0: e.clientX, on: false, base: Math.round(p), t: performance.now() }; try { canvas.setPointerCapture(e.pointerId); } catch { /* синтетична подія */ } });
  /* ліхтарик на темній сторінці: промінь від вказівника до площини перед героями */
  const beam = new V3(), aim = new V3(0, 1.2, 1.6);
  const point = e => { beam.set(e.clientX / W_ * 2 - 1, 1 - e.clientY / H_ * 2, .5).unproject(camera).sub(camera.position); const k = (1.55 - camera.position.z) / beam.z; aim.copy(camera.position).addScaledVector(beam, k); aim.set(clamp(aim.x, -3.7, 3.7), clamp(aim.y, .45, 2.9), 1.55); aim.used = true; };
  canvas.addEventListener('pointermove', e => {
    if (MOOD[target].torch) point(e);
    view.tx = e.clientX / W_ * 2 - 1; view.ty = clamp((e.clientY / (H_ - panelH)) * 2 - 1, -1, 1);
    if (!drag) { if (e.pointerType === 'mouse' && !tween) canvas.style.cursor = hit(e) ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - drag.x0;
    if (!drag.on && (MOOD[target].torch || MOOD[target].steer) && e.pointerType !== 'mouse' && Math.abs(drag.x0 / W_ - .5) < .36) return;   // на темній сторінці палець світить, на гонитві — кермує, а гортає лише від краю
    if (!drag.on && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) { drag.on = true; drag.x0 = e.clientX; drag.base = tween ? target : Math.round(p); drag.p0 = p; tween = null; stopSong(); Sound.page(); for (const i of [-1, 0, 1]) build(drag.base + i); canvas.style.cursor = 'grabbing'; }
    if (drag.on) { const q = clamp(drag.p0 - (e.clientX - drag.x0) / bookPx(), drag.base - 1, drag.base + 1); p = clamp(q, 0, LAST); drag.vx = (e.clientX - drag.x) / Math.max(1, performance.now() - drag.t); drag.x = e.clientX; drag.t = performance.now(); }
  });
  const drop = e => {
    const d = drag; drag = null; if (!d) return; canvas.style.cursor = 'grab';
    if (d.on) { const off = p - d.base, flick = performance.now() - d.t < 90 ? -(d.vx || 0) : 0, n = d.base + (off > .32 || (off > .04 && flick > .45) ? 1 : off < -.32 || (off < -.04 && flick < -.45) ? -1 : 0); target = -9; go(n); target = clamp(n, 0, LAST); return; }
    if (e.type !== 'pointerup' || tween) return; const h = hit(e); if (!h) return; if (h.cover) go(1); else if (h.ball) pokeBall(h.ball); else poke(h.hero);
  };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop); canvas.addEventListener('pointerleave', () => { view.tx = view.ty = 0; });

  /* ── кнопки й клавіші ── */
  const step = d => { Sound.wake(); target === LAST && d > 0 ? go(0) : go(target + d); };
  $('prev').onclick = () => step(-1); $('next').onclick = () => step(1); $('open').onclick = () => step(1);
  STORY.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.title = i ? `${i}. ${s.title}` : 'Обкладинка'; b.setAttribute('aria-label', b.title); b.onclick = () => { Sound.wake(); go(i); }; $('beads').append(b); });
  $('sound').onclick = () => { const on = Sound.toggle(); $('sound').setAttribute('aria-pressed', on); $('sound').setAttribute('aria-label', on ? 'Вимкнути звук' : 'Увімкнути звук'); };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); if (target < LAST) step(1); } else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); if (target > 0) step(-1); }
    else if (k === 'Home') go(0); else if (k === 'End') go(LAST); else if (k === ' ' && !/BUTTON|SUMMARY|A$/.test(document.activeElement?.tagName)) { e.preventDefault(); target ? sing() : step(1); }
  });
  const fromHash = () => { const h = location.hash, q = h.match(/^#storinka-(\d)$/); return q ? clamp(+q[1], 0, LAST) : 0; };
  addEventListener('hashchange', () => go(fromHash()));

  function size() {
    W_ = stage.clientWidth; H_ = stage.clientHeight; panelH = $('panel').offsetHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W_ > 1500 ? 1.5 : 2)); renderer.setSize(W_, H_, false);
  }
  new ResizeObserver(size).observe(stage); new ResizeObserver(size).observe($('panel'));

  /* ── настрій: плавно між розворотами ── */
  const cA = new THREE.Color(), cB = new THREE.Color(), mix = (o, a, b, t) => o.copy(cA.set(a).lerp(cB.set(b), t));
  function mood() {
    const i = Math.min(LAST - 1, Math.floor(p)), t = smooth(p - i, .15, .85), a = MOOD[i], b = MOOD[i + 1];
    mix(scene.background, a.bg, b.bg, t); mix(table.material.color, a.bg, b.bg, t); scene.fog.color.copy(scene.background);
    mix(key.color, a.key, b.key, t); key.intensity = lerp(a.ki, b.ki, t); mix(hemi.color, a.sky, b.sky, t); mix(hemi.groundColor, a.gr, b.gr, t).lerp(hemi.color, .45); towel.material.color.set('#ffffff').lerp(scene.background, .12); hemi.intensity = lerp(a.hi, b.hi, t);
    const l = t < .5 ? a : b, w = Math.abs(t - .5) * 2; glowL.intensity = l.lamp * w * lamp.flick; if (l.lamp) { glowL.color.set(l.lc); l.torch ? glowL.position.copy(view.torch) : glowL.position.set(...l.lp); }
    if (!l.lamp || l !== MOOD[2]) lamp.flick = 1;
    if (view.rock > .01) { const r = view.rock; const w = false; key.intensity *= 1 - (w ? .15 : .35) * r; hemi.intensity *= 1 - .2 * r; if (!w) { glowL.color.lerp(lampC.set(['#ff5a3a', '#ffd23f'][Math.floor(view.beats / 2) % 2]), r); glowL.position.set(Math.floor(view.beats / 2) % 2 ? 1.5 : -1.5, 2.3, 2.3); } glowL.intensity = lerp(glowL.intensity, w ? glowL.intensity * 1.25 + 3 : 8 + 14 * view.pulse, r); }
    const hex = '#' + scene.background.getHexString(); if (hex !== mood.h) { mood.h = hex; document.documentElement.style.setProperty('--mood', hex); }
  }

  /* ── камера: вписує книжку у вільне місце над підписом ── */
  let ph = 0, orb = { x: 0, y: 0 };
  function shoot(dt) {
    ph += (panelH - ph) * (ph ? 1 - Math.exp(-dt * 7) : 1);
    const open = smooth(p, 0, .9), free = Math.max(200, H_ - ph), asp = W_ / H_, tan = Math.tan(14 * Math.PI / 180), tall = clamp((free / W_ - .62) / .7);
    const kk = 1 - Math.exp(-dt * 4); orb.x += ((still ? 0 : view.tx || 0) - orb.x) * kk; orb.y += ((still ? 0 : view.ty || 0) - orb.y) * kk; view.px = orb.x; view.py = orb.y;
    const pitch = lerp(1.12, lerp(.6, .92, tall), open) - orb.y * .1, yaw = orb.x * -.2 * open - orb.x * .06;
    const hw = lerp(2.75, lerp(4.75, 4.3, tall), open), hh = lerp(2.95, 3.0, open), dW = hw / (tan * asp) + lerp(.6, 1.7, open), dH = hh / (tan * free / H_) + .8, D = Math.max(dW, dH);
    const cx = lerp(2.05, 0, open), cy = lerp(.1, 1.02, open), cz = lerp(.05, .1, open);
    camera.position.set(cx + Math.sin(yaw) * Math.cos(pitch) * D, cy + Math.sin(pitch) * D, cz + Math.cos(yaw) * Math.cos(pitch) * D); camera.lookAt(cx, cy, cz);
    camera.aspect = asp; camera.setViewOffset(W_, H_, 0, ph / 2, W_, H_); scene.fog.near = D + 5; scene.fog.far = D + 34;
  }

  /* ── кадр ── */
  let last = performance.now(), clock = 0, landed = true;
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) { last = now; return; }
    const dt = Math.min(.04, (now - last) / 1000); last = now; clock += dt; tick(dt);
  }
  function tick(dt) {
    if (!aim.used && !still) aim.set(Math.sin(clock * .45) * 2.7, 1.15 + Math.sin(clock * .8) * .3, 1.55); view.torch.lerp(aim, 1 - Math.exp(-dt * 9));
    if (tween) { tween.t += dt / tween.dur; const t = Math.min(1, tween.t); p = lerp(tween.a, tween.b, ease(t, tween.many)); landed = false; if (t >= 1) { p = tween.b; tween = null; } }
    if (!landed && Math.abs(p - target) < .02) { landed = true; Sound.land(); }
    if (Sound.on && !tween && !drag && STORY[target].song && spreads[target].live > 1.6) Tunes.prepare(target, STORY[target].song, STORY[target].style);   // готуємо пісню наперед
    jam(dt);
    // обкладинка
    const ca = Math.PI * clamp(p), cl = Math.cos(ca), sl = Math.sin(ca);
    coverG.matrix.set(-cl, sl, 0, 0, -sl, -cl, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); coverG.matrixWorldNeedsUpdate = true;
    { const q = spineG.attributes.position, R = T + .06, bx = -Math.cos(ca / 2), by = -Math.sin(ca / 2), B = [-sl * -1 * -R, cl * R]; for (let j = 0; j <= 10; j++) { const s = j / 10, w = 4 * s * (1 - s) * .2 * Math.cos(ca / 2), x = lerp(0, B[0], s) + bx * w, y = lerp(-R, B[1], s) + by * w; for (let i = 0; i < 2; i++) q.setXYZ(j * 2 + i, x, y, (i ? 1 : -1) * (HD + .12)); } q.needsUpdate = true; spineG.computeVertexNormals(); spine.visible = ca < 3; }
    const bs = bunS.step(1 - smooth(p, .02, .3), dt); bun.root.visible = p < .5; if (bun.root.visible) {
      bun.root.scale.set(1 + (1 - bs) * .12, 1 + (1 - bs) * .12, Math.max(.02, bs * .82)); const k = 1 - Math.exp(-dt * 5); bun.yaw += (view.px * .5 - bun.yaw) * k; bun.pitch += (view.py * .4 - .05 - bun.pitch) * k; bun.look.rotation.set(bun.pitch, bun.yaw, still ? 0 : Math.sin(clock * 1.1) * .07);
      bun.blink -= dt; if (bun.blink < -.13) bun.blink = rndLive(1.8, 4.5); bun.face(bun.blink < 0 ? 'blink' : 'open');
    }
    // розвороти
    let turning = null;
    for (let k = 1; k <= LAST; k++) {
      const s = spreads[k], vis = s.done && p > k - 1 + .004 && p < k + 1 - .004; s.root.visible = vis; if (!vis) { s.live = 0; continue; }
      s.pose(Math.PI * clamp(p - k + 1), Math.PI * clamp(p - k)); popN += s.step(dt, clock, still);
      if (p > k + .0005) turning = p - k;
    }
    if (popN) { for (let i = 0; i < Math.min(3, popN); i++) Sound.pop(i); popN = 0; }
    leaf.visible = turning !== null && turning < 1; if (leaf.visible) leaf.rotation.z = Math.PI * turning;
    for (const s of notes) { s.life -= dt * .7; s.mesh.visible = s.life > 0; if (s.life > 0) { s.mesh.position.y += dt * 1.5; s.mesh.position.x += s.vx * dt; s.mesh.position.z += dt * .3; s.mesh.rotation.z = Math.sin(clock * 5 + s.vx * 9) * .3; s.mesh.scale.setScalar(Math.min(1, s.life * 3, (1 - s.life) * 8 + .1) * 1.25); } }
    mood(); shoot(dt); renderer.render(scene, camera);
    if (bub) { bub.t -= dt; if (bub.t <= 0 || tween || drag?.on) { bub = null; bubble.classList.remove('on'); } else { v.set(0, bub.h, 0); if (bub.obj.parent && bub.obj.type === 'Group' && bub.obj !== spreads[target]?.ball?.root) bub.obj.localToWorld(v); else v.add(bub.obj.position); v.project(camera); const w = bubble.offsetWidth / 2 + 10; bubble.style.transform = `translate(${clamp((v.x + 1) / 2 * W_, w, W_ - w)}px,${Math.max(bubble.offsetHeight + 14, (1 - v.y) / 2 * H_ - 14)}px) translate(-50%,-100%)`; } }
  }

  /* ── старт ── */
  const start = fromHash(); build(start || 1); p = target = start; caption(start); size(); ph = panelH;
  document.body.classList.add('ready'); $('open').disabled = false; requestAnimationFrame(frame);
  const more = () => { // далі — найближчі сторінки наперед, поки ніхто не гортає
    const s = spreads.filter(q => q && !q.warm).sort((a, b) => Math.abs(a.k - target - .6) - Math.abs(b.k - target - .6))[0]; if (!s) return;
    if (tween || drag || song) return void setTimeout(more, 250);
    s.job ||= prepare(s); s.job.next(); setTimeout(more, 45);
  }; setTimeout(more, 700);
  window.kazka = { stories: STORY, go, sing, poke: n => poke(spreads[target].heroes.find(h => h.name === n)), set: x => { for (let i = Math.floor(x); i <= Math.ceil(x); i++) build(i); tween = null; target = Math.round(x); p = x; caption(target); }, run: s => { for (let i = 0; i < s * 30; i++) { clock += 1 / 30; tick(1 / 30); } }, get p() { return p; }, info: renderer.info };
}

/* без WebGL казку все одно можна прочитати */
function plainText() {
  document.body.classList.add('flat'); const t = $('text'); t.replaceChildren();
  STORY.slice(1).forEach(s => { const h = document.createElement('h2'); h.textContent = s.title; t.append(h); for (const q of [...s.text, ...(s.song ? [s.song.join(' / ')] : []), `${BOOK.fact}: ${s.fact.text}`]) { const e = document.createElement('p'); e.textContent = q; t.append(e); } });
}
(async () => {
  const faces = ['800 60px Unbounded', 'italic 21px Alegreya', '20px Alegreya'].map(f => document.fonts.load(f, 'Колобок їєґ 12'));
  await Promise.race([Promise.allSettled(faces), new Promise(r => setTimeout(r, 2500))]);
  await new Promise(r => setTimeout(r, 60));   // спершу хай намалюється заставка
  try { boot(); } catch (e) { console.error(e); plainText(); }
})();
