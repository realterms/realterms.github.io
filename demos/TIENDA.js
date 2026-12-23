// Tienda de ejemplo: una taza 3D. Elegir el esmalte cambia la tienda entera. Añadir y pagar en tres toques.
const C = [
  { n: "Arena", bg: "#efe1c6", bg2: "#e2cba3", glaze: "#f1e6d0", ink: "#3d2b14", acc: "#8a6a3f" },
  { n: "Cielo", bg: "#cfe1f4", bg2: "#a9c6e8", glaze: "#5f93d6", ink: "#10284d", acc: "#24508c" },
  { n: "Musgo", bg: "#dbe6c7", bg2: "#bccfa0", glaze: "#668a45", ink: "#1e3210", acc: "#3c5a26" },
  { n: "Teja", bg: "#f7d0b8", bg2: "#eeae8c", glaze: "#c65b34", ink: "#4a1a08", acc: "#8a3416" },
];
const SZ = [{ n: "Taza · 250 ml", p: 18 }, { n: "Tazón · 450 ml", p: 24 }];
const css = `
.shop{background:radial-gradient(120% 70% at 50% 35%,var(--bg) 0%,var(--bg2) 100%);color:var(--ink);transition:background .6s,color .6s}
.shop{--bg:#efe1c6;--bg2:#e2cba3;--ink:#3d2b14;--acc:#8a6a3f}
.sh-top{display:flex;align-items:center;justify-content:space-between;padding:16px 18px 0;z-index:3}
.sh-top b{font:900 20px/1 "Inter Tight";letter-spacing:.18em}
.sh-top small{display:block;font-size:11.5px;font-weight:700;opacity:.65;letter-spacing:.04em;margin-top:3px}
#lab .shop .cartb{position:relative;width:46px;height:46px;min-height:0;padding:0;border-radius:50%;border:0;background:rgba(255,255,255,.55);color:var(--ink);display:grid;place-items:center;box-shadow:none}
.shop .cartb svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.shop .cartb i{position:absolute;right:-2px;top:-2px;min-width:20px;height:20px;border-radius:10px;background:var(--acc);color:#fff;font:800 12px/20px "Inter Tight";font-style:normal;transform:scale(0);transition:transform .3s cubic-bezier(.3,1.6,.5,1)}
.shop .cartb i.on{transform:scale(1)}
.sh-stage{position:relative;flex:1;min-height:0}
.sh-stage canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab}
.giant{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);font:400 clamp(110px,34vw,170px)/.8 Anton,Impact,sans-serif;color:var(--acc);opacity:.18;letter-spacing:-.01em;white-space:nowrap;pointer-events:none;transition:color .6s}
.giant.out{animation:gout .35s ease-in forwards}.giant.in{animation:gin .55s cubic-bezier(.2,.8,.2,1)}
@keyframes gout{to{transform:translate(-50%,-80%);opacity:0}}@keyframes gin{from{transform:translate(-50%,-10%);opacity:0}}
.peb{position:absolute;border-radius:46% 54% 50% 50%/55% 45% 55% 45%;background:var(--acc);opacity:.55;transition:background .6s;animation:bob 5s ease-in-out infinite;pointer-events:none}
.peb.a{width:22px;height:18px;left:12%;top:22%}.peb.b{width:14px;height:12px;right:14%;top:16%;animation-delay:-1.4s}.peb.c{width:30px;height:24px;right:10%;top:58%;animation-delay:-2.6s}.peb.d{width:16px;height:13px;left:16%;top:64%;animation-delay:-3.3s}.peb.e{width:10px;height:9px;left:46%;top:10%;animation-delay:-.7s}
@keyframes bob{50%{transform:translateY(-14px) rotate(14deg)}}
.sh-panel{position:relative;z-index:3;padding:0 18px 18px;display:grid;gap:12px}
.sh-name{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.sh-name h3{font:800 26px/1 "Inter Tight"!important;letter-spacing:-.03em}
.sh-name b{font:800 24px/1 "Inter Tight";transition:color .6s}
.sh-name small{display:block;font-size:11px;font-weight:700;opacity:.6;text-align:right}
.sw{display:flex;gap:12px;align-items:center}
#lab .shop .sw button{width:44px;height:44px;min-height:0;padding:0;border-radius:50%;border:3px solid rgba(255,255,255,.9);box-shadow:0 0 0 1.5px rgba(0,0,0,.15);transition:transform .25s cubic-bezier(.3,1.6,.5,1),box-shadow .25s}
#lab .shop .sw button[aria-pressed="true"]{transform:scale(1.15);box-shadow:0 0 0 2.5px var(--ink)}
.sw span{margin-left:auto;font-weight:800;font-size:15px}
.seg{display:grid;grid-template-columns:1fr 1fr 110px;gap:8px}
#lab .shop .seg button{min-height:44px;padding:6px;border-radius:12px;border:0;background:rgba(255,255,255,.5);color:var(--ink);font:700 13.5px/1.1 "Inter Tight"!important;box-shadow:none}
#lab .shop .seg button[aria-pressed="true"]{background:var(--ink);color:#fff}
.qty{display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,.5);border-radius:12px;padding:0 4px}
#lab .shop .qty button{width:34px;min-height:34px;height:34px;padding:0;border:0;border-radius:9px;background:transparent;color:var(--ink);font:800 20px/1 "Inter Tight"!important;box-shadow:none}
.qty output{font-weight:800}
#lab .shop .cta{background:var(--ink)}
.shop .sheet .line2{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #eee;font-weight:700}
.shop .sheet .dot{width:28px;height:28px;border-radius:50%;display:inline-block;vertical-align:middle;margin-right:10px;box-shadow:inset 0 0 0 2px rgba(0,0,0,.08)}
.shop .sheet .opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}
#lab .shop .sheet .opts button{min-height:56px;border-radius:14px;border:0;background:#f2f2f2;color:#111;font:700 14px/1.15 "Inter Tight"!important;box-shadow:none;text-align:left;padding:8px 12px}
#lab .shop .sheet .opts button[aria-pressed="true"]{background:#111;color:#fff}
.shop .sheet .tot{display:flex;justify-content:space-between;font:800 20px/1 "Inter Tight";margin:4px 0 14px}
.shop .sheet small{display:block;text-align:center;margin-top:10px;color:#777;font-size:12px}
`;
export default async function ({ root, show, $, on, later, signal }) {
  const s = { c: 0, z: 0, q: 1, del: 0, n: 0 };
  show(`<style>${css}</style><div class="app shop">
  <div class="sh-top"><div><b>BARRO</b><small>Taller de cerámica · tienda de ejemplo</small></div><button class="cartb" data-do="cart" aria-label="Carrito"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><i>0</i></button></div>
  <div class="sh-stage"><span class="giant">ARENA</span><i class="peb a"></i><i class="peb b"></i><i class="peb c"></i><i class="peb d"></i><i class="peb e"></i><canvas aria-label="Taza en 3D. Arrastra para girarla"></canvas></div>
  <div class="sh-panel">
    <div class="sh-name"><h3>Taza «<span class="cn">Arena</span>»</h3><div><b class="pr">18 €</b><small>precio de ejemplo</small></div></div>
    <div class="sw" role="group" aria-label="Esmalte">${C.map((c, i) => `<button data-do="c${i}" aria-label="Esmalte ${c.n}" aria-pressed="${i === 0}" style="background:${c.glaze}"></button>`).join("")}<span class="cn2">Arena</span></div>
    <div class="seg">${SZ.map((z, i) => `<button data-do="z${i}" aria-pressed="${i === 0}">${z.n}</button>`).join("")}<div class="qty"><button data-do="minus" aria-label="Quitar una">−</button><output aria-live="polite">1</output><button data-do="plus" aria-label="Añadir una">+</button></div></div>
    <button class="cta" data-do="add">Añadir al carrito</button>
  </div>
  <div class="sheet" aria-live="polite"></div>
</div>`);
  const app = $(".shop"), giant = $(".giant"), sheet = $(".sheet"), badge = $(".cartb i");
  const total = () => SZ[s.z].p * s.q;
  let mug = { glaze() {}, size() {} };
  function theme() {
    const c = C[s.c];
    app.style.setProperty("--bg", c.bg); app.style.setProperty("--bg2", c.bg2); app.style.setProperty("--ink", c.ink); app.style.setProperty("--acc", c.acc);
    $(".cn").textContent = c.n; $(".cn2").textContent = c.n; $(".pr").textContent = total() + " €";
    root.querySelectorAll(".sw button").forEach((b, i) => b.setAttribute("aria-pressed", i === s.c));
    root.querySelectorAll(".seg > button").forEach((b, i) => b.setAttribute("aria-pressed", i === s.z));
    $(".qty output").textContent = s.q;
  }
  function word() {
    giant.classList.remove("in"); giant.classList.add("out");
    later(() => { giant.textContent = C[s.c].n.toUpperCase(); giant.classList.remove("out"); void giant.offsetWidth; giant.classList.add("in"); }, 330);
  }
  function openSheet() {
    const c = C[s.c];
    sheet.innerHTML = `<span class="grab"></span><h4>Tu pedido</h4>
      <div class="line2"><span><i class="dot" style="background:${c.glaze}"></i>${SZ[s.z].n.split(" ·")[0]} «${c.n}» × ${s.q}</span><span>${total()} €</span></div>
      <div class="opts"><button data-do="d0" aria-pressed="${s.del === 0}">Recoger en el taller<br><small style="margin:0;text-align:left">Gratis</small></button><button data-do="d1" aria-pressed="${s.del === 1}">Envío a casa<br><small style="margin:0;text-align:left">4 € · ejemplo</small></button></div>
      <div class="tot"><span>Total</span><span>${total() + (s.del ? 4 : 0)} €</span></div>
      <button class="cta" data-do="pay">Pagar ${total() + (s.del ? 4 : 0)} €</button><small>Pago de ejemplo: no se cobra nada.</small>`;
    sheet.classList.add("on");
  }
  on((id, b) => {
    if (id[0] === "c" && id.length === 2) { if (+id[1] === s.c) return; s.c = +id[1]; theme(); word(); mug.glaze(C[s.c].glaze); }
    else if (id[0] === "z") { s.z = +id[1]; theme(); mug.size(s.z); }
    else if (id === "plus") { s.q = Math.min(9, s.q + 1); theme(); }
    else if (id === "minus") { s.q = Math.max(1, s.q - 1); theme(); }
    else if (id === "add") { s.n += s.q; badge.textContent = s.n; badge.classList.add("on"); badge.animate?.([{ transform: "scale(1.6)" }, { transform: "scale(1)" }], 400); openSheet(); }
    else if (id === "cart") { if (s.n) openSheet(); else b.animate?.([{ transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "none" }], 260); }
    else if (id === "d0" || id === "d1") { s.del = +id[1]; openSheet(); }
    else if (id === "pay") {
      b.disabled = true; b.innerHTML = '<span class="spin"></span>';
      later(() => { sheet.innerHTML = `<div class="ok"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path d="M19 33l9 9 17-19"/></svg><h4>Pedido de ejemplo recibido</h4><p>Te avisaremos cuando tu taza «${C[s.c].n}» esté lista para ${s.del ? "enviar" : "recoger"}.</p></div><button class="cta" data-do="again">Seguir mirando</button>`; }, 900);
    }
    else if (id === "again") { sheet.classList.remove("on"); }
  });
  try { mug = await mug3d($("canvas"), signal); } catch { $(".sh-stage canvas").outerHTML = '<p style="position:absolute;inset:auto 0 40%;text-align:center">Activa WebGL para ver la taza en 3D.</p>'; }
  app.dataset.ready = "true";
}

async function mug3d(canvas, signal) {
  const T = await import("../vendor/three.js");
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(2, devicePixelRatio)); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 50);
  cam.position.set(0, 1.5, 8); cam.lookAt(0, 0.72, 0);
  const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
  const key = new T.DirectionalLight(0xffffff, 2.2); key.position.set(3, 6, 4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; scene.add(key, new T.AmbientLight(0xffffff, 0.35));
  const prof = [[0, 0], [0.82, 0], [0.9, 0.04], [0.93, 0.15], [0.95, 0.9], [0.98, 1.38], [1.01, 1.5], [0.97, 1.53], [0.9, 1.42], [0.87, 0.95], [0.84, 0.16], [0, 0.12]].map(([x, y]) => new T.Vector2(x, y));
  const glaze = new T.MeshPhysicalMaterial({ color: "#f1e6d0", roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 });
  const clay = new T.MeshStandardMaterial({ color: "#c8a27a", roughness: 0.95 });
  const g = new T.Group(), body = new T.Mesh(new T.LatheGeometry(prof, 96), glaze);
  const handle = new T.Mesh(new T.TorusGeometry(0.42, 0.1, 24, 64, Math.PI * 1.15), glaze);
  handle.position.set(0.95, 0.78, 0); handle.rotation.z = -Math.PI * 0.575;
  const foot = new T.Mesh(new T.CylinderGeometry(0.82, 0.8, 0.06, 64), clay); foot.position.y = 0.01;
  [body, handle, foot].forEach((m) => { m.castShadow = true; g.add(m); });
  const floor = new T.Mesh(new T.CircleGeometry(4, 48), new T.ShadowMaterial({ opacity: 0.22 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(g, floor);
  let target = new T.Color("#f1e6d0"), sx = 1, sy = 1, tsx = 1, tsy = 1, rot = -0.6, vel = 0.004, drag = null, spin = 0, raf;
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.8 ? 38 : 30; cam.updateProjectionMatrix(); }
  const ro = new ResizeObserver(size); ro.observe(canvas); size();
  canvas.onpointerdown = (e) => { drag = [e.clientX, rot]; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => { if (drag) rot = drag[1] + (e.clientX - drag[0]) * 0.012; };
  canvas.onlostpointercapture = () => (drag = null);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function loop() {
    raf = requestAnimationFrame(loop);
    if (!drag && !RM) rot += vel;
    if (spin > 0) { rot += spin * 0.12; spin *= 0.9; if (spin < 0.01) spin = 0; }
    glaze.color.lerp(target, 0.08);
    sx += (tsx - sx) * 0.12; sy += (tsy - sy) * 0.12;
    g.scale.set(sx, sy, sx); g.rotation.y = rot; g.position.y = RM ? 0 : Math.sin(performance.now() / 900) * 0.04;
    R.render(scene, cam);
  }
  loop();
  signal.addEventListener("abort", () => { cancelAnimationFrame(raf); ro.disconnect(); R.dispose(); R.forceContextLoss(); }, { once: true });
  return {
    glaze(c) { target = new T.Color(c); spin = 1; },
    size(i) { tsx = i ? 1.22 : 1; tsy = i ? 0.92 : 1; spin = 0.6; },
  };
}
