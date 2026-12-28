/* 3D view. It draws exactly the panels the engine returns: no separate model. */
(function () {
'use strict';
const T = window.THREE, M = window.Motor, MM = .001;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
const WALL = { oak: '#4f7280', walnut: '#b9a890', chalk: '#7d8fa3', ink: '#cdbf9f' };
const TONE = { oak: ['#d0b189', '#a07d55'], walnut: ['#7b5237', '#3d2517'] , chalk: ['#eceae3'], ink: ['#2c4460'], interior: ['#f1efe9'], back: ['#e6e3da'] };
const TEX = { w: 1.5, h: 3.1 };

function noise2(seed) {
  const g = (i, j) => rnd(i * 57.3 + j * 131.9 + seed);
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
    return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
}
const cvs = {};
function wood(k) {                                      // veneer grain, 1.5 x 3.1 m
  if (cvs[k]) return cvs[k];
  const c = document.createElement('canvas'), W = c.width = 640, H = c.height = 1320, g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  const A = new T.Color(TONE[k][0]).convertLinearToSRGB(), B = new T.Color(TONE[k][1]).convertLinearToSRGB(), n = noise2(k === 'oak' ? 1 : 9);
  const fib = new Float32Array(W * 4); for (let i = 0; i < fib.length; i++) fib[i] = rnd(i * 1.37);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const leaf = Math.floor(x / 128), lx = x / 128 - leaf, X = leaf % 2 ? 1 - lx : lx, yy = y / H;
    const f = (X * 1.7 + n(X * 1.5 + leaf * 7, yy * 1.3 + leaf * 3) * .95 + n(X * 5 + 40, yy * 7) * .07) * 9, r = f - Math.floor(f);
    const ring = Math.pow(r, 3) * .5, fine = (fib[(x * 3 + ((y >> 6) * 17)) % fib.length] - .5) * .16, pore = n(x * .9, y * .035 + 80) > .8 ? .13 : 0;
    const t = Math.min(1, Math.max(0, .1 + ring + fine + pore + n(x * .012, y * .003) * .14)), o = (y * W + x) * 4;
    d[o] = (A.r + (B.r - A.r) * t) * 255; d[o + 1] = (A.g + (B.g - A.g) * t) * 255; d[o + 2] = (A.b + (B.b - A.b) * t) * 255; d[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); return cvs[k] = c;
}
const mats = {}, toneOf = k => TONE[k] || [M.FINISH[k].tone];
function mat(id) {
  const k = id; id = TONE[k] ? k : k + toneOf(k)[0];
  if (mats[id]) return mats[id];
  const o = { roughness: k === 'ink' ? .5 : .58 };
  if (M.FINISH[k] && M.FINISH[k].grain) { const t = new T.CanvasTexture(wood(k)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = T.MirroredRepeatWrapping; o.map = t; }
  else o.color = toneOf(k)[0];
  return mats[id] = new T.MeshStandardMaterial(o);
}
const std = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .85, ...o });

class Escena {
  constructor() {
    const cv = this.cv = document.createElement('canvas'); cv.className = 'cv3d'; cv.tabIndex = 0;
    cv.setAttribute('role', 'img');
    this.ov = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.ov.setAttribute('class', 'ov3d'); this.ov.setAttribute('aria-hidden', 'true');
    const r = this.r = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: false });
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    const s = this.s = new T.Scene(); this.cam = new T.PerspectiveCamera(30, 1, .1, 60);
    const e = new T.Scene(), panel = (c, i, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new T.Color('#74767a'); panel('#fff3e0', 7, -5, 5, 4, 4, 4); panel('#e3edff', 3.4, 6, 2, 3, 3, 5); panel('#ffffff', 2.4, 0, 6, -1, 6, 3); panel('#d6dbe0', .9, 0, 0, 8, 16, 9); panel('#efe6d8', 1.5, 0, -5, .5, 12, 12);
    s.environment = new T.PMREMGenerator(r).fromScene(e, .05).texture; s.environmentIntensity = .6;
    const sun = this.sun = new T.DirectionalLight('#fff1dc', 2.5); sun.position.set(-3, 5, 5.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, far: 16 }); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; s.add(sun);
    this.wall = std('#4f7280', { roughness: .9 }); this.floor = std('#b9a78d', { roughness: .62 }); this.wallTo = new T.Color('#4f7280');
    const p = new T.Mesh(new T.PlaneGeometry(40, 16), this.wall); p.position.set(0, 8, -.002); p.receiveShadow = true; s.add(p);
    const f = new T.Mesh(new T.PlaneGeometry(40, 18), this.floor); f.rotation.x = -Math.PI / 2; f.position.z = 9; f.receiveShadow = true; s.add(f);
    this.skirt = new T.Mesh(new T.BoxGeometry(40, .12, .018), std('#efece4', { roughness: .6 })); this.skirt.position.set(0, .06, .009); this.skirt.receiveShadow = true; s.add(this.skirt);
    this.brass = std('#c39a4a', { metalness: 1, roughness: .28 }); this.steel = std('#c9ced3', { metalness: 1, roughness: .32 });
    this.led = new T.MeshBasicMaterial({ color: '#ffe6b8' }); this.pick = std('#ffc400', { roughness: .5, emissive: '#7a5600' }); this.pick.emissiveIntensity = .55;
    this.cloth = ['#31557a', '#b5523c', '#d6a441', '#5d6b52', '#d9d2c4', '#6d4a5c', '#262d38', '#8fa3b0'].map(c => std(c, { roughness: .95 }));
    this.yaw = this.yawT = -.4; this.pit = this.pitT = .1; this.o = this.oT = 0; this.x = this.xT = 0; this.fly = []; this.mode = 'shop'; this.dirty = 2; this.last = 0; this.key = null;
    let P = null;
    cv.addEventListener('pointerdown', ev => { P = { x: ev.clientX, y: ev.clientY, m: 0 }; cv.setPointerCapture(ev.pointerId); });
    cv.addEventListener('pointermove', ev => { if (!P) return; const dx = ev.clientX - P.x, dy = ev.clientY - P.y; P.x = ev.clientX; P.y = ev.clientY; P.m += Math.abs(dx) + Math.abs(dy); this.turn(-dx * .006, dy * .003); });
    cv.addEventListener('pointerup', () => { if (P && P.m < 6 && this.onTap) this.onTap(); P = null; });
    cv.addEventListener('pointercancel', () => P = null);
    cv.addEventListener('keydown', ev => { const k = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .05], ArrowDown: [0, -.05] }[ev.key]; if (k) { ev.preventDefault(); this.turn(...k); } });
    this.ro = new ResizeObserver(() => this.size());
    requestAnimationFrame(t => this.loop(t));
  }
  turn(a, b) { this.yawT = Math.max(-1.15, Math.min(1.15, this.yawT + a)); this.pitT = Math.max(-.02, Math.min(.5, this.pitT + b)); this.dirty = 1; }
  mount(el, mode) {
    this.mode = mode; this.host = el; el.append(this.cv, this.ov); this.ro.disconnect(); this.ro.observe(el);
    const shop = mode === 'shop';
    this.skirt.visible = shop; this.wallTo.set(shop ? WALL[this.cfg ? this.cfg.mat : 'oak'] || WALL.chalk : '#cfd6dd'); this.wall.color.copy(this.wallTo); this.floor.color.set(shop ? '#b9a78d' : '#c3cad1');
    this.yawT = this.yaw = shop ? -.27 : -.5; this.pitT = this.pit = shop ? .1 : .16; this.o = this.oT = 0; this.x = this.xT = 0; this.key = null; this.cfg = null; this.dirty = 2;
  }
  set(cfg, bayIn) {
    const b = M.make(cfg), first = !this.cfg; this.b = b; this.cfg = b.cfg;
    if (this.mode === 'shop') this.wallTo.set(WALL[b.cfg.mat] || WALL.chalk); if (first) this.wall.color.copy(this.wallTo);
    if (this.G) { this.s.remove(this.G); this.G.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isLight) o.dispose(); }); }
    const G = this.G = new T.Group(); this.fly = []; this.doors = []; this.drw = {}; this.mv = []; this.lamps = []; this.s.add(G);
    const D = b.cfg.d, H = b.cfg.h;
    b.solids.forEach((s, i) => {
      const g = new T.RoundedBoxGeometry(s.sx * MM, s.sy * MM, s.sz * MM, 1, .0012), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
      const oa = rnd(i + 2) * .7, ol = rnd(i + 7) * .3;
      for (let k = 0; k < p.count; k++) {               // grain runs along the length of every panel, at real scale
        const v = { x: p.getX(k), y: p.getY(k), z: p.getZ(k) }, N = { x: Math.abs(n.getX(k)), y: Math.abs(n.getY(k)), z: Math.abs(n.getZ(k)) };
        const nn = N.x > N.y && N.x > N.z ? 'x' : N.y > N.z ? 'y' : 'z', al = s.ax === nn ? (nn === 'y' ? 'x' : 'y') : s.ax, ac = ['x', 'y', 'z'].find(a => a !== nn && a !== al);
        uv.setXY(k, (v[ac] + .35 + oa) / TEX.w, (v[al] + 1.4 + ol) / TEX.h);
      }
      const m = new T.Mesh(g, mat(s.board === 'finish' ? b.cfg.mat : s.board)); m.castShadow = m.receiveShadow = true; m.userData = { key: s.key, mat: m.material };
      let node = m; const pos = new T.Vector3(s.x, s.y, s.z).multiplyScalar(MM);
      if (s.key === 'door') {
        node = new T.Group(); const hx = s.hinge * s.sx / 2 * MM; node.position.set(pos.x + hx, pos.y, pos.z - s.sz / 2 * MM); m.position.set(-hx, 0, s.sz / 2 * MM); node.add(m); this.handle(node, s, b.cfg.handle); node.userData.h = s.hinge; this.doors.push(node); G.add(node);
      } else if (s.drawer) {
        let dg = this.drw[s.drawer]; if (!dg) { dg = this.drw[s.drawer] = new T.Group(); dg.userData = { k: s.k, bay: s.bay }; G.add(dg); }
        m.position.copy(pos); dg.add(m); node = null;
      } else { m.position.copy(pos); G.add(m); }
      if (node) this.mv.push({ o: node, p: node.position.clone(), d: s.key === 'door' ? [.55, 0, 1] : s.key === 'side' ? [s.side * .38, 0, 0] : s.key === 'plinth' ? [0, 0, .42] : s.key === 'top' ? [0, s.up > 0 ? .3 : 0, 0] : s.key === 'back' ? [0, 0, 0] : s.key === 'shelf' ? [0, 0, .3] : [0, 0, 0], bay: s.inside ? s.bay : -1, y: s.y });
    });
    for (const k in this.drw) this.mv.push({ o: this.drw[k], p: new T.Vector3(), d: [0, 0, .5], bay: this.drw[k].userData.bay, y: 200 + this.drw[k].userData.k * 200, drawer: this.drw[k].userData.k });
    b.rods.forEach((r, i) => {
      const L = r.len * MM, x = r.x * MM, y = r.y * MM, z = r.z * MM, m = new T.Mesh(new T.CylinderGeometry(.0125, .0125, L, 16), this.steel); m.rotation.z = Math.PI / 2; m.position.set(x, y, z); m.castShadow = true; G.add(m); this.mv.push({ o: m, p: m.position.clone(), d: [0, 0, .3], bay: r.bay, y: r.y });
      if (this.mode === 'shop') this.clothes(r, i, x, y, z, L);
    });
    if (this.mode === 'shop') this.extras(b);
    if (b.cfg.light) b.cfg.bays.forEach((_, i) => { const x = b.solids.filter(s => s.key === 'back')[i].x * MM; const m = new T.Mesh(new T.BoxGeometry(b.bw * MM - .02, .008, .014), this.led); m.position.set(x, (H - 18 - 300 - 24) * MM, (D - 60) * MM); G.add(m); this.mv.push({ o: m, p: m.position.clone(), d: [0, 0, .3], bay: -1, y: 0 }); const l = new T.PointLight('#ffd9a0', .8, 2.2, 1.7); l.position.set(x, (H - 400) * MM, (D - 90) * MM); G.add(l); this.lamps.push(l); });
    if (bayIn != null && !calm) { const L = this.mv.filter(m => bayIn < 0 ? m.bay === -1 && m.y : m.bay === bayIn).sort((a, c) => a.y - c.y); L.forEach((m, i) => this.fly.push({ m, wait: bayIn >= 0, t: -i / L.length * (bayIn < 0 ? .5 : .22) })); }
    this.cv.setAttribute('aria-label', `3D view of a wardrobe ${b.cfg.w} by ${b.cfg.h} by ${b.cfg.d} mm. Drag or use the arrow keys to turn it.`);
    this.paint(); this.dirty = 2;
  }
  handle(node, s, kind) {
    const x = -s.hinge * (s.sx - 45) * MM, z = s.sz * MM, y = (1050 - s.y) * MM;
    const add = (g, px, py, pz, rx, m) => { const q = new T.Mesh(g, m || this.brass); q.position.set(px, py, pz); if (rx) q.rotation.x = rx; q.castShadow = true; node.add(q); };
    if (kind === 'bar') { add(new T.CylinderGeometry(.006, .006, .3, 14), x, y, z + .032); for (const k of [-1, 1]) add(new T.CylinderGeometry(.005, .005, .032, 10), x, y + k * .11, z + .016, Math.PI / 2); }
    if (kind === 'knob') { add(new T.SphereGeometry(.0165, 22, 16), x, y, z + .026); add(new T.CylinderGeometry(.006, .009, .02, 14), x, y, z + .01, Math.PI / 2); }
    if (kind === 'edge') add(new T.BoxGeometry(.03, .26, .003), -s.hinge * (s.sx - 16) * MM, y, z, 0, this.dark || (this.dark = std('#2a2622')));
  }
  clothes(r, i, x, y, z, L) {
    const b = this.b, low = Math.max(0, ...b.solids.filter(s => s.bay === r.bay && s.key === 'shelf' && s.y < r.y).map(s => s.y), M.PLINTH + 18, ...b.rods.filter(q => q.bay === r.bay && q.y < r.y - 50).map(q => q.y + 40)) * MM;
    const room = y - low - .12, max = Math.min(1.12, room), N = Math.max(3, Math.floor(L / .085));
    for (let k = 0; k < N; k++) {
      const q = rnd(k * 3 + i * 5 + 1), len = max * (.72 + .28 * rnd(k + i * 9)), th = .026 + rnd(k + i) * .02, px = x - L / 2 + L * (k + .7) / (N + .4), dw = .4 + rnd(k * 7 + i) * .06;
      const sh = new T.Shape(); sh.moveTo(-.05, 0); sh.lineTo(.05, 0); sh.quadraticCurveTo(dw / 2 - .02, -.04, dw / 2, -.1); sh.lineTo(dw / 2 + .015, -len); sh.lineTo(-dw / 2 - .015, -len); sh.lineTo(-dw / 2, -.1); sh.quadraticCurveTo(-dw / 2 + .02, -.04, -.05, 0);
      const g = new T.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelSize: .006, bevelThickness: .008, bevelSegments: 2, curveSegments: 6 }), m = new T.Mesh(g, this.cloth[Math.floor(q * 8)]);
      m.rotation.y = Math.PI / 2 + (rnd(k + 60) - .5) * .12; m.position.set(px - th / 2, y - .055, z); m.castShadow = m.receiveShadow = true; this.G.add(m);
      const h = new T.Mesh(new T.CylinderGeometry(.002, .002, .06, 6), this.steel); h.position.set(px, y - .03, z); this.G.add(h);
      this.mv.push({ o: m, p: m.position.clone(), d: [0, 0, .3], bay: r.bay, y: r.y + 60, soft: 1 }, { o: h, p: h.position.clone(), d: [0, 0, .3], bay: r.bay, y: r.y + 60 });
    }
  }
  extras(b) {
    b.solids.filter(s => s.key === 'shelf').forEach((s, i) => {
      const top = (s.y + 9) * MM, add = (w, h, d, dx, dy, c) => { const m = new T.Mesh(new T.RoundedBoxGeometry(w, h, d, 3, Math.min(.022, Math.min(w, h, d) * .32)), c); m.position.set(s.x * MM + dx, top + dy + h / 2, s.z * MM + .02); m.castShadow = m.receiveShadow = true; this.G.add(m); this.mv.push({ o: m, p: m.position.clone(), d: [0, 0, .3], bay: s.bay, y: s.y + 40 }); };
      const W = b.bw * MM, hat = s.y > b.cfg.h - 400;
      if (hat) { if (rnd(i + 3) > .25) add(W * .5, .17, .34, -W * .1, 0, this.cloth[[4, 7, 4, 2][i % 4]]); }
      else if (b.cfg.bays[s.bay] === 'shelves') { const n = 1 + Math.floor(rnd(i * 3 + 2) * 3); for (let q = 0; q < n; q++) add(W * .36, .045, .3, -W * .22, q * .046, this.cloth[Math.floor(rnd(i * 5 + q) * 8)]); if (rnd(i + 11) > .35) for (let q = 0; q < 2; q++) add(W * .32, .045, .28, W * .2, q * .046, this.cloth[Math.floor(rnd(i * 7 + q + 30) * 8)]); }
    });
  }
  open(v) { this.oT = v ? 1 : 0; this.dirty = 1; }
  explode(v) { this.xT = v; this.dirty = 1; }
  hi(key) { if (key === this.key) return; this.key = key; this.paint(); this.dirty = 1; }
  paint() { this.G && this.G.traverse(o => { if (o.isMesh && o.userData.mat) o.material = this.key && o.userData.key === this.key ? this.pick : o.userData.mat; }); }
  size() {
    const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return;
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.75 : 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.ov.setAttribute('viewBox', `0 0 ${w} ${h}`); this.dirty = 2;
  }
  loop(t) {
    requestAnimationFrame(q => this.loop(q));
    const dt = Math.min(.05, (t - this.last) / 1000); this.last = t;
    if (!this.G || !this.cv.isConnected || !this.cv.clientWidth) return;
    const K = k => calm ? 1 : 1 - Math.exp(-dt * k), near = (a, c) => Math.abs(a - c) < .0008;
    const wc = this.wall.color, moving = !near(this.yaw, this.yawT) || !near(this.pit, this.pitT) || !near(this.o, this.oT) || !near(this.x, this.xT) || this.fly.length || Math.abs(wc.r - this.wallTo.r) + Math.abs(wc.b - this.wallTo.b) > .004;
    if (!moving && !this.dirty) return; this.dirty = 0;
    this.yaw += (this.yawT - this.yaw) * K(9); this.pit += (this.pitT - this.pit) * K(9); this.o += (this.oT - this.o) * K(5); this.x += (this.xT - this.x) * K(7); wc.lerp(this.wallTo, K(5));
    for (const m of this.mv) m.o.position.set(m.p.x + m.d[0] * this.x, m.p.y + m.d[1] * this.x, m.p.z + m.d[2] * this.x + (m.drawer != null ? Math.max(0, this.o - .5) * 2 * [.24, .13, .05][m.drawer] * (1 - this.x) : 0)), m.o.visible = true;
    for (let i = this.fly.length - 1; i >= 0; i--) { const f = this.fly[i]; if (!f.wait || this.o > .55 || this.oT < .5) f.t += dt / .42; if (f.t >= 1) { this.fly.splice(i, 1); continue; } if (f.t < 0) { f.m.o.visible = false; continue; } const u = Math.pow(1 - f.t, 4); f.m.o.position.z += .55 * u; f.m.o.position.y += .06 * u; }
    for (const d of this.doors) d.rotation.y = d.userData.h * this.o * 1.78 * (1 - this.x);
    const c = this.cfg, W = c.w * MM, H = c.h * MM, D = c.d * MM, low = this.mode === 'shop' && this.host.clientHeight < 560 ? .42 : 0, tan = Math.tan(this.cam.fov * Math.PI / 360), ex = this.x;
    const hw = (W / 2 + .1 + ex * .62) * Math.cos(this.yaw) + (D + ex * .7) * .5 * Math.abs(Math.sin(this.yaw)) + (this.mode === 'shop' ? .22 : .2), hh = H / 2 + .2 + ex * .16 + low / 2;
    const dist = Math.max(hh / tan, (hw + this.o * .1) / tan / this.cam.aspect) + D * .5 + this.o * .28, cy = H / 2 + ex * .1, cx = ex * .3, cz = D / 2 + ex * .25;
    this.cam.position.set(Math.sin(this.yaw) * Math.cos(this.pit) * dist + cx, Math.max(.12, cy + Math.sin(this.pit) * dist), cz + Math.cos(this.yaw) * Math.cos(this.pit) * dist); this.cam.lookAt(cx, cy - .02 - low / 2, cz);
    for (const l of this.lamps) l.intensity = .8 * Math.max(this.o, this.x);
    this.sun.intensity = c.light && this.mode === 'shop' ? 1.9 : 2.5;
    this.r.render(this.s, this.cam); this.dims(W, H, D);
  }
  dims(W, H, D) {
    const w = this.host.clientWidth, h = this.host.clientHeight, v = new T.Vector3(), P = (x, y, z) => { v.set(x, y, z).project(this.cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
    if (this.x > .05 || this.o > .5) { this.ov.innerHTML = ''; return; }
    const s = this.yaw <= 0 ? 1 : -1, f = D + .1, L = [[P(-W / 2, 0, f), P(W / 2, 0, f), this.cfg.w], [P(s * (W / 2 + .1), 0, D), P(s * (W / 2 + .1), H, D), this.cfg.h], [P(-s * (W / 2 + .0), H + .06, 0), P(-s * (W / 2 + .0), H + .06, D), this.cfg.d]];
    this.ov.innerHTML = L.map(([a, b, t]) => { const dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, nx = -dy / q * 5, ny = dx / q * 5, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, tw = String(t).length * 8 + 14; if (q < 26) return ''; return `<path d="M${a}L${b}M${a[0] - nx} ${a[1] - ny}l${nx * 2} ${ny * 2}M${b[0] - nx} ${b[1] - ny}l${nx * 2} ${ny * 2}"/><rect x="${mx - tw / 2}" y="${my - 11}" width="${tw}" height="22"/><text x="${mx}" y="${my + 5}">${t}</text>`; }).join('');
  }
}
window.Escena = Escena;
window.finishSwatch = k => M.FINISH[k].grain ? `url(${wood(k).toDataURL('image/jpeg', .8)}) 20% 30%/420px auto` : toneOf(k)[0];
})();
