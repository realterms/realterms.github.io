/* Visita virtual 360° de un piso de ejemplo.
   Visor: Pannellum 2.5.7 © 2011-2026 Matthew Petroff, licencia MIT (vendor/pannellum/COPYING).
   Estructura copiada de su «tour» oficial (escenas enlazadas con puntos de salto); interfaz, textos e imágenes propios.
   Imágenes: render en Blender de un piso ficticio con muebles y texturas CC0 de Poly Haven. */
const ROOMS = {
  salon: { n: "Salón", m: "20 m² · ventanal de suelo a techo", yaw: -20, hot: [["comedor", -10.6, -17, "Cocina y comedor"], ["dormitorio", -89, -10, "Dormitorio"]], info: [[129, 4, "Ventanal de 3,6 m"]] },
  comedor: { n: "Cocina y comedor", m: "16 m² · cocina en L con isla", yaw: -14.5, hot: [["salon", 169.4, -17, "Salón"], ["dormitorio", -120.8, -9, "Dormitorio"]], info: [[-14.5, -4, "Isla con encimera de piedra"]] },
  dormitorio: { n: "Dormitorio", m: "15 m² · exterior", yaw: -138.5, hot: [["salon", 57.5, -24, "Salón"]], info: [[-163.7, 4, "Ventana a la calle"]] },
};
const PINS = { salon: [30.6, 45.5], comedor: [56.9, 70.1], dormitorio: [48.7, 29.4] };
const DAYS = ["Lun 8", "Mar 9", "Mié 10", "Jue 11", "Vie 12", "Sáb 13"], HOURS = ["10:00", "12:00", "17:00", "19:00"];
const css = `
.vt{background:#0f1214;color:#fff}
.vt .pano{position:absolute;inset:0}
.vt .pnlm-container{background:#0f1214;font-family:"Inter Tight",sans-serif}
.vt .pnlm-load-box{background:rgba(15,18,20,.8);border-radius:14px;font-family:"Inter Tight",sans-serif}
.vt .vt-top{position:absolute;left:0;right:0;top:0;z-index:3;padding:14px 16px 40px;background:linear-gradient(180deg,rgba(0,0,0,.55),transparent);pointer-events:none;display:flex;justify-content:space-between;gap:12px}
.vt .vt-top small{display:block;font-size:12px;font-weight:700;opacity:.8}
.vt .vt-top h3{font:800 24px/1.05 "Inter Tight"!important;letter-spacing:-.03em;margin-top:4px}
.vt .vt-top p{font-size:13px;font-weight:600;opacity:.85;margin-top:3px}
.vt .price{text-align:right;flex:none}
.vt .price b{display:block;font:800 20px/1 "Inter Tight"}
.vt .price span{font-size:11px;opacity:.75}
.vt .vt-bot{position:absolute;left:0;right:0;bottom:0;z-index:3;padding:40px 12px 12px;background:linear-gradient(0deg,rgba(0,0,0,.6),transparent);display:grid;gap:10px}
.vt .rooms{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}
#lab .vt .rooms button{flex:none;display:flex;align-items:center;gap:8px;min-height:52px;padding:5px 12px 5px 5px;border-radius:14px;border:0;background:rgba(255,255,255,.16);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#fff;font:700 14px "Inter Tight"!important;box-shadow:none}
.vt .rooms img{width:56px;height:42px;border-radius:10px;object-fit:cover}
.vt .rooms .plan{width:42px;height:42px;border-radius:10px;background:#fff;display:grid;place-items:center}
.vt .rooms .plan svg{width:22px;height:22px;fill:none;stroke:#111;stroke-width:2}
#lab .vt .rooms button[aria-pressed="true"]{background:#fff;color:#111}
#lab .vt .cta{background:#ffd60a;color:#111}
.vt .hs{width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 0 0 6px rgba(255,255,255,.28),0 8px 20px rgba(0,0,0,.35);cursor:pointer;display:grid;place-items:center;animation:vtp 2.2s ease-in-out infinite}
.vt .hs svg{width:22px;height:22px;fill:none;stroke:#111;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.vt .hs span{position:absolute;top:54px;left:50%;transform:translateX(-50%);white-space:nowrap;padding:5px 10px;border-radius:999px;background:rgba(0,0,0,.65);color:#fff;font:700 13px "Inter Tight"}
.vt .hi{width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:#ffd60a;color:#111;display:grid;place-items:center;font:900 16px "Inter Tight";cursor:default}
.vt .hi span{position:absolute;left:38px;top:50%;transform:translateY(-50%);white-space:nowrap;padding:5px 10px;border-radius:8px;background:rgba(255,255,255,.95);color:#111;font:700 13px "Inter Tight"}
@keyframes vtp{50%{box-shadow:0 0 0 12px rgba(255,255,255,.12),0 8px 20px rgba(0,0,0,.35)}}
.vt .planbox{position:absolute;inset:0;z-index:4;background:rgba(238,240,236,.97);color:#111;display:none;flex-direction:column;align-items:center;justify-content:center;padding:70px 14px 150px}
.vt .planbox.on{display:flex;animation:vtin .35s cubic-bezier(.2,.8,.2,1)}
@keyframes vtin{from{opacity:0;transform:scale(.97)}}
.vt .planbox h4{font:800 20px "Inter Tight";letter-spacing:-.02em}
.vt .planbox p{font-size:13.5px;color:#555;margin:4px 0 10px;text-align:center}
.vt .pl{position:relative;width:min(100%,560px)}
.vt .pl img{width:100%;height:auto;display:block}
#lab .vt .pl button{position:absolute;transform:translate(-50%,-50%);min-height:38px;padding:0 13px;border-radius:999px;border:0;background:#111;color:#fff;font:700 13px "Inter Tight"!important;box-shadow:0 6px 16px rgba(0,0,0,.3)}
#lab .vt .pl button::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#ffd60a;margin-right:7px;vertical-align:middle}
.vt .sheet .days{margin:12px 0 10px}
#lab .vt .sheet .chip{background:#f1f1f1;color:#111}
#lab .vt .sheet .chip[aria-pressed="true"]{background:#111;color:#fff}
#lab .vt .sheet .chip:disabled{opacity:.35;text-decoration:line-through}
.vt .sheet p{color:#555;font-size:14px;margin:4px 0 0}
`;
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
function loadPannellum() {
  if (window.pannellum) return Promise.resolve();
  if (!document.querySelector('link[href$="pannellum.css"]')) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "vendor/pannellum/pannellum.css"; document.head.append(l); }
  return new Promise((ok, ko) => { const s = document.createElement("script"); s.src = "vendor/pannellum/pannellum.js"; s.onload = ok; s.onerror = ko; document.head.append(s); });
}
export default async function ({ root, show, $, on, later, signal }) {
  const st = { room: "salon", day: -1, hour: -1 };
  show(`<style>${css}</style><div class="app vt">
  <div class="pano" id="vt-pano" aria-label="Visita virtual en 360 grados. Arrastra para mirar alrededor"></div>
  <div class="vt-top"><div><small>Piso de ejemplo · Calle Mayor 12</small><h3 class="rn">Salón</h3><p class="rm"></p></div><div class="price"><b>245.000 €</b><span>precio de ejemplo</span></div></div>
  <div class="planbox" aria-hidden="true"><h4>Plano del piso</h4><p>63 m² · 2 estancias + cocina y baño. Toca una estancia para entrar.</p><div class="pl"><img src="img/piso/maqueta.webp" alt="Maqueta 3D del piso sin techo" width="1400" height="1081">${Object.keys(PINS).map((k) => `<button data-do="go-${k}" style="left:${PINS[k][0]}%;top:${PINS[k][1]}%">${ROOMS[k].n}</button>`).join("")}</div></div>
  <div class="vt-bot">
    <div class="rooms" role="group" aria-label="Estancias">${Object.keys(ROOMS).map((k) => `<button data-do="go-${k}" aria-pressed="${k === "salon"}"><img src="img/piso/${k}-s.webp" alt="">${ROOMS[k].n}</button>`).join("")}<button data-do="plan" aria-pressed="false"><span class="plan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM12 5v8M12 13h9M7 19v-5"/></svg></span>Plano</button></div>
    <button class="cta" data-do="visit">Reservar visita</button>
  </div>
  <div class="sheet" aria-live="polite"></div>
</div>`);
  const sheet = $(".sheet"), planbox = $(".planbox"), lab = root.closest("#lab");
  lab?.classList.add("wide"); signal.addEventListener("abort", () => lab?.classList.remove("wide"), { once: true });
  let viewer;
  function ui() {
    $(".rn").textContent = ROOMS[st.room].n; $(".rm").textContent = ROOMS[st.room].m;
    const plan = planbox.classList.contains("on");
    root.querySelectorAll(".rooms button").forEach((b) => b.setAttribute("aria-pressed", plan ? b.dataset.do === "plan" : b.dataset.do === "go-" + st.room));
  }
  function go(k) {
    planbox.classList.remove("on"); planbox.setAttribute("aria-hidden", "true");
    if (viewer && viewer.getScene() !== k) viewer.loadScene(k, -4, ROOMS[k].yaw, small() ? 105 : 100);
    st.room = k; ui();
  }
  const small = () => Math.min(innerWidth, innerHeight) < 700;
  function book() {
    sheet.innerHTML = `<span class="grab"></span><h4>Reserva tu visita</h4><p>Elige día y hora. Te confirmamos al momento.</p>
      <div class="chips days">${DAYS.map((d, i) => `<button class="chip" data-do="d${i}" aria-pressed="${i === st.day}">${d}</button>`).join("")}</div>
      <div class="chips">${HOURS.map((h, i) => `<button class="chip" data-do="h${i}" aria-pressed="${i === st.hour}" ${st.day < 0 || (st.day === 2 && i === 0) ? "disabled" : ""}>${h}</button>`).join("")}</div>
      <button class="cta" data-do="ok" style="margin-top:14px" ${st.hour < 0 ? "disabled" : ""}>Confirmar visita</button>
      <button class="chip" data-do="close" style="width:100%;margin-top:8px;background:transparent">Seguir viendo el piso</button>`;
    sheet.classList.add("on");
  }
  on((id, b) => {
    if (id.startsWith("go-")) go(id.slice(3));
    else if (id === "plan") { const o = !planbox.classList.contains("on"); planbox.classList.toggle("on", o); planbox.setAttribute("aria-hidden", String(!o)); ui(); }
    else if (id === "visit") book();
    else if (/^d\d$/.test(id)) { st.day = +id[1]; st.hour = -1; book(); }
    else if (/^h\d$/.test(id)) { st.hour = +id[1]; book(); }
    else if (id === "close") sheet.classList.remove("on");
    else if (id === "ok") {
      b.disabled = true; b.innerHTML = '<span class="spin"></span>';
      later(() => (sheet.innerHTML = `<div class="ok"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path d="M19 33l9 9 17-19"/></svg><h4>Visita reservada</h4><p>${DAYS[st.day]} de marzo a las ${HOURS[st.hour]} · Calle Mayor 12 (ejemplo). Te llegará un recordatorio la víspera.</p></div><button class="cta" data-do="close">Volver al piso</button>`), 900);
    }
  });
  ui();
  try { await loadPannellum(); } catch { $("#vt-pano").innerHTML = '<p style="padding:120px 20px;text-align:center">No se pudo cargar el visor. Prueba a recargar la página.</p>'; return; }
  if (signal.aborted) return;
  const hot = (div, args) => {
    div.classList.add(args.k === "i" ? "hi" : "hs");
    div.innerHTML = args.k === "i" ? `i<span>${args.t}</span>` : `${ARROW}<span>${args.t}</span>`;
    if (args.k !== "i") { div.setAttribute("role", "button"); div.setAttribute("aria-label", "Ir a " + args.t); }
  };
  const scenes = {};
  for (const [k, r] of Object.entries(ROOMS)) {
    scenes[k] = {
      type: "equirectangular", panorama: `img/piso/${k}.webp`, preview: `img/piso/${k}-s.webp`, yaw: r.yaw, pitch: -4, hfov: small() ? 105 : 100,
      hotSpots: [
        ...r.hot.map(([to, yaw, pitch, t]) => ({ pitch, yaw, cssClass: "vt-hot", createTooltipFunc: hot, createTooltipArgs: { t, k: "s" }, clickHandlerFunc: () => go(to) })),
        ...r.info.map(([yaw, pitch, t]) => ({ pitch, yaw, cssClass: "vt-hot", createTooltipFunc: hot, createTooltipArgs: { t, k: "i" } })),
      ],
    };
  }
  viewer = window.pannellum.viewer("vt-pano", {
    default: { firstScene: "salon", sceneFadeDuration: 900, autoLoad: true, showControls: false, autoRotate: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : -1.5, autoRotateInactivityDelay: 6000, minHfov: 50, maxHfov: 120, friction: 0.12, compass: false },
    scenes,
  });
  viewer.on("scenechange", (k) => { st.room = k; ui(); });
  signal.addEventListener("abort", () => { try { viewer.destroy(); } catch {} }, { once: true });
  root.querySelector(".vt").dataset.ready = "true";
}
