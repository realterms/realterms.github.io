// Visita 3D de ejemplo: maqueta que gira, entrar en cada estancia con la cámara, día/noche que cambia toda la escena y reserva de visita.
const ROOMS = [
  { n: "Maqueta", m: "63 m² · 2 hab.", cam: null },
  { n: "Salón", m: "5 × 4 m · 20 m²", cam: [-2, 0.8, -1.7, -0.14] },
  { n: "Cocina", m: "4 × 4 m · 16 m²", cam: [2.5, 0.9, -2, 0.2] },
  { n: "Dormitorio", m: "5 × 3 m · 15 m²", cam: [-2, 0.68, 2, 0.34] },
  { n: "Baño", m: "4 × 3 m · 12 m²", cam: [2.6, 0.65, 2, -0.37] },
];
const DAYS = ["Lun 8", "Mar 9", "Mié 10", "Jue 11", "Vie 12", "Sáb 13"], HOURS = ["10:00", "12:00", "17:00", "19:00"];
const css = `
.piso{background:linear-gradient(180deg,#f7e3c4 0%,#f2d2b0 60%,#e9c09c 100%);color:#2b2118;transition:color .8s}
.piso::before{content:"";position:absolute;inset:0;background:radial-gradient(1.5px 1.5px at 20% 18%,#fff 50%,transparent 51%),radial-gradient(1px 1px at 70% 12%,#fff 50%,transparent 51%),radial-gradient(1.5px 1.5px at 84% 30%,#fff 50%,transparent 51%),radial-gradient(1px 1px at 40% 8%,#fff 50%,transparent 51%),radial-gradient(1px 1px at 58% 26%,#fff 50%,transparent 51%),linear-gradient(180deg,#141a3a 0%,#232a55 55%,#3b3466 100%);opacity:0;transition:opacity .9s}
.piso.night{color:#fff}.piso.night::before{opacity:1}
.piso canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
.p-top{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:flex-start;padding:16px 16px 0;pointer-events:none}
.p-top h3{font:800 30px/1 "Inter Tight"!important;letter-spacing:-.035em}
.p-top small{display:block;margin-top:5px;font-weight:700;font-size:13px;opacity:.75}
.p-top .lbl{display:block;font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;opacity:.6;margin-bottom:6px}
#lab .piso .dn{pointer-events:auto;position:relative;width:96px;height:46px;min-height:0;padding:0;border-radius:999px;border:0;background:rgba(255,255,255,.6);box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);transition:background .6s}
.piso.night .dn{background:rgba(255,255,255,.14)!important}
.dn i{position:absolute;left:4px;top:4px;width:38px;height:38px;border-radius:50%;background:#ffc93c;box-shadow:0 0 18px #ffc93c;transition:transform .6s cubic-bezier(.6,-.3,.3,1.4),background .6s,box-shadow .6s}
.piso.night .dn i{transform:translateX(50px);background:#e8ecff;box-shadow:inset -9px -3px 0 #b9c1ec,0 0 18px rgba(200,210,255,.7)}
.dn span{position:absolute;right:12px;top:50%;transform:translateY(-50%);font:800 11px "Inter Tight";letter-spacing:.08em;color:#2b2118}
.piso.night .dn span{right:auto;left:12px;color:#fff}
.p-bot{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:14px 14px 16px;display:grid;gap:10px;background:linear-gradient(180deg,transparent,rgba(255,240,220,.55) 30%);transition:background .8s}
.piso.night .p-bot{background:linear-gradient(180deg,transparent,rgba(10,12,35,.65) 30%)}
#lab .piso .chip{background:rgba(255,255,255,.62);color:#2b2118}
.piso.night .chip{background:rgba(255,255,255,.12)!important;color:#fff!important}
#lab .piso .chip[aria-pressed="true"]{background:#2b2118;color:#fff}
.piso.night .chip[aria-pressed="true"]{background:#fff!important;color:#141a3a!important}
.p-row{display:flex;gap:8px;align-items:center}
.p-row .chips{flex:1}
.p-row b{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.7;flex:none}
#lab .piso .cta{background:#e4572e}
.piso .hint3d{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:1;pointer-events:none;font-weight:800;font-size:13px;padding:8px 14px;border-radius:999px;background:rgba(0,0,0,.45);color:#fff;transition:opacity .6s}
.piso .sheet .days{margin:12px 0 10px}
#lab .piso .sheet .chip{background:#f1f1f1;color:#111}
#lab .piso .sheet .chip[aria-pressed="true"]{background:#111;color:#fff}
#lab .piso .sheet .chip:disabled{opacity:.35;text-decoration:line-through}
.piso .sheet p{color:#555;font-size:14px;margin:4px 0 0}
`;
export default async function ({ root, show, $, on, later, signal }) {
  const s = { room: 0, night: false, oak: false, day: -1, hour: -1 };
  show(`<style>${css}</style><div class="app piso">
  <canvas aria-label="Maqueta 3D del piso. Arrastra para girar"></canvas>
  <div class="p-top"><div><span class="lbl">Piso de ejemplo · Calle Mayor</span><h3 class="rn">Maqueta</h3><small class="rm">63 m² · 2 hab.</small></div><button class="dn" data-do="dn" aria-label="Cambiar a vista de noche" aria-pressed="false"><i></i><span>DÍA</span></button></div>
  <span class="hint3d">Arrastra para girar</span>
  <div class="p-bot">
    <div class="chips" role="group" aria-label="Estancias">${ROOMS.map((r, i) => `<button class="chip" data-do="r${i}" aria-pressed="${i === 0}">${r.n}</button>`).join("")}</div>
    <div class="p-row"><b>Suelo</b><div class="chips" role="group" aria-label="Suelo"><button class="chip" data-do="f0" aria-pressed="true">Nogal</button><button class="chip" data-do="f1" aria-pressed="false">Roble claro</button></div></div>
    <button class="cta" data-do="visit">Reservar visita</button>
  </div>
  <div class="sheet" aria-live="polite"></div>
</div>`);
  const app = $(".piso"), sheet = $(".sheet");
  let v = { go() {}, night() {}, floor() {} };
  function ui() {
    $(".rn").textContent = ROOMS[s.room].n; $(".rm").textContent = ROOMS[s.room].m;
    root.querySelectorAll('[data-do^="r"]').forEach((b, i) => b.setAttribute("aria-pressed", i === s.room));
    root.querySelectorAll('[data-do^="f"]').forEach((b, i) => b.setAttribute("aria-pressed", i === +s.oak));
    const dn = $(".dn"); dn.setAttribute("aria-pressed", s.night); dn.setAttribute("aria-label", s.night ? "Cambiar a vista de día" : "Cambiar a vista de noche"); dn.querySelector("span").textContent = s.night ? "NOCHE" : "DÍA";
    app.classList.toggle("night", s.night);
  }
  function book() {
    sheet.innerHTML = `<span class="grab"></span><h4>Reserva tu visita</h4><p>Elige día y hora. Te confirmamos al momento.</p>
      <div class="chips days">${DAYS.map((d, i) => `<button class="chip" data-do="d${i}" aria-pressed="${i === s.day}">${d}</button>`).join("")}</div>
      <div class="chips">${HOURS.map((h, i) => `<button class="chip" data-do="h${i}" aria-pressed="${i === s.hour}" ${s.day < 0 || (s.day === 2 && i === 0) ? "disabled" : ""}>${h}</button>`).join("")}</div>
      <button class="cta" data-do="ok" style="margin-top:14px" ${s.hour < 0 ? "disabled" : ""}>Confirmar visita</button>
      <button class="chip" data-do="close" style="width:100%;margin-top:8px;background:transparent">Seguir viendo el piso</button>`;
    sheet.classList.add("on");
  }
  on((id, b) => {
    $(".hint3d").style.opacity = 0;
    if (id === "dn") { s.night = !s.night; ui(); v.night(s.night); }
    else if (/^r\d$/.test(id)) { s.room = +id[1]; ui(); v.go(s.room); }
    else if (/^f\d$/.test(id)) { s.oak = id === "f1"; ui(); v.floor(s.oak); }
    else if (id === "visit") book();
    else if (/^d\d$/.test(id)) { s.day = +id[1]; s.hour = -1; book(); }
    else if (/^h\d$/.test(id)) { s.hour = +id[1]; book(); $(`[data-do="ok"]`).focus(); }
    else if (id === "close") sheet.classList.remove("on");
    else if (id === "ok") {
      b.disabled = true; b.innerHTML = '<span class="spin"></span>';
      later(() => (sheet.innerHTML = `<div class="ok"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path d="M19 33l9 9 17-19"/></svg><h4>Visita reservada</h4><p>${DAYS[s.day]} de marzo a las ${HOURS[s.hour]} · Calle Mayor (ejemplo). Te llegará un recordatorio la víspera.</p></div><button class="cta" data-do="close">Volver al piso</button>`), 900);
    }
  });
  try { v = await piso3d($("canvas"), signal); } catch (e) { if (!signal.aborted) $("canvas").outerHTML = '<p style="position:absolute;top:40%;width:100%;text-align:center">Activa WebGL para ver el piso en 3D.</p>'; }
  app.dataset.ready = "true";
}

async function piso3d(canvas, signal) {
  const T = await import("../vendor/three.js");
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(2, devicePixelRatio)); R.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.04, 80);
  const sun = new T.DirectionalLight(0xffeed9, 2.4), sky = new T.HemisphereLight(0xfffaff, 0xffd9ba, 1.85);
  sun.position.set(-3, 6, 4); scene.add(sun, sky);
  const lamps = [[-2, 1.6, -1.6], [2.4, 1.6, -2], [-2, 1.5, 2], [2.5, 1.5, 2]].map(([x, y, z]) => { const l = new T.PointLight(0xffb45c, 0, 4.5, 1.6); l.position.set(x, y, z); scene.add(l); return l; });
  const gltf = await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).loadAsync("img/piso.glb");
  if (signal.aborted) return;
  const model = gltf.scene; scene.add(model);
  const floors = []; model.traverse((o) => { if (o.material?.name === "cb8653") floors.push(o.material); });
  const C = (h) => new T.Color(h);
  const st = { night: 0, tn: 0, floor: C(0xcb8653), tf: C(0xcb8653) };
  let room = 0, from = null, t = 1, angle = 0.42, pitch = 0.62, drag = null, raf, auto = true;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function pose(r, a, p) {
    if (!ROOMS[r].cam) { const d = 15 / Math.min(1, Math.max(0.5, cam.aspect * 1.05)); return { pos: new T.Vector3(Math.sin(a) * Math.cos(p) * d, Math.sin(p) * d, Math.cos(a) * Math.cos(p) * d), look: new T.Vector3(0, -0.3, 0), fov: 30 }; }
    const [x, y, z, a0] = ROOMS[r].cam, aa = a0 + (a - 0.42) * 0.6;
    return { pos: new T.Vector3(x + Math.sin(aa) * 1.12, 1.69, z + Math.cos(aa) * 1.17), look: new T.Vector3(x - Math.sin(aa) * 1.35, y + (p - 0.62) * 2, z - Math.cos(aa) * 1.35), fov: 70 };
  }
  let curP = pose(0, angle, pitch);
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; }
  const ro = new ResizeObserver(size); ro.observe(canvas); size();
  canvas.onpointerdown = (e) => { drag = [e.clientX, e.clientY, angle, pitch]; auto = false; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => { if (!drag) return; angle = drag[2] - (e.clientX - drag[0]) * 0.012; pitch = Math.max(0.2, Math.min(1.35, drag[3] + (e.clientY - drag[1]) * 0.008)); };
  canvas.onlostpointercapture = () => (drag = null);
  const ez = (x) => 1 - Math.pow(1 - x, 3);
  function loop() {
    raf = requestAnimationFrame(loop);
    if (auto && !room && !RM) angle += 0.0025;
    const target = pose(room, angle, pitch);
    if (from && t < 1) { t = Math.min(1, t + (RM ? 1 : 0.022)); const k = ez(t); curP = { pos: from.pos.clone().lerp(target.pos, k), look: from.look.clone().lerp(target.look, k), fov: from.fov + (target.fov - from.fov) * k }; }
    else curP = target;
    cam.position.copy(curP.pos); cam.lookAt(curP.look); if (cam.fov !== curP.fov) { cam.fov = curP.fov; } cam.updateProjectionMatrix();
    st.night += (st.tn - st.night) * (RM ? 1 : 0.06); const n = st.night;
    sun.intensity = 2.4 - 2.05 * n; sky.intensity = 1.85 - 1.1 * n; sky.color.copy(C(0xfffaff).lerp(C(0x7f97ff), n)); sky.groundColor.copy(C(0xffd9ba).lerp(C(0x2a2450), n));
    lamps.forEach((l) => (l.intensity = 3.2 * n));
    st.floor.lerp(st.tf, RM ? 1 : 0.08); floors.forEach((m) => m.color.copy(st.floor));
    R.render(scene, cam);
  }
  loop();
  signal.addEventListener("abort", () => { cancelAnimationFrame(raf); ro.disconnect(); R.dispose(); R.forceContextLoss(); }, { once: true });
  return {
    go(r) { from = curP; t = 0; room = r; angle = 0.42; pitch = 0.62; auto = !r; },
    night(on) { st.tn = on ? 1 : 0; },
    floor(oak) { st.tf = C(oak ? 0xeed4a4 : 0xcb8653); },
  };
}
